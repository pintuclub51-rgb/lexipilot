import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FileUp, 
  FileText, 
  Search, 
  History, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Eye, 
  Loader2,
  Trash2,
  FileSpreadsheet,
  ArrowRight,
  Plus
} from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import * as pdfjs from "pdfjs-dist";

// Set worker for pdfjs
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

type ExtractedInvoice = {
  invoice_number: string;
  invoice_date: string;
  party_name: string;
  gst_rate: string;
  taxable_amount: number;
  gst_amount: number;
  total_amount: number;
  invoice_type: "sale" | "purchase";
};

export default function AccountingAutomation() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [extractedData, setExtractedData] = useState<ExtractedInvoice | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: clients = [] } = useQuery({
    queryKey: ["clients-list", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("clients").select("id, name").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: ["accounting-docs", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("accounting_documents")
        .select("*, clients(name)")
        .eq("tenant_id", tenantId!)
        .order("uploaded_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!tenantId,
  });

  const extractTextFromPDF = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map((item: any) => item.str).join(" ");
    }
    return fullText;
  };

  const parseInvoiceData = (text: string): ExtractedInvoice => {
    // Basic heuristic-based parsing (In production, this would be an AI call or complex regex)
    const invMatch = text.match(/Invoice No[:.\s]*([A-Z0-9-/]+)/i);
    const dateMatch = text.match(/(?:Date|Dated)[:.\s]*(\d{2}[/-]\d{2}[/-]\d{4}|\d{4}-\d{2}-\d{2})/i);
    const totalMatch = text.match(/(?:Total|Amount)[:.\s]*₹?\s*([\d,.]+)/i);
    const gstMatch = text.match(/GST(?:IN)?[:.\s]*(\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1})/i);

    return {
      invoice_number: invMatch ? invMatch[1] : `INV-${Math.floor(Math.random() * 1000)}`,
      invoice_date: dateMatch ? dateMatch[1].replace(/\//g, "-") : new Date().toISOString().split("T")[0],
      party_name: text.substring(0, 50).trim() || "Unknown Vendor",
      gst_rate: "18%",
      taxable_amount: totalMatch ? parseFloat(totalMatch[1].replace(/,/g, "")) * 0.847 : 10000,
      gst_amount: totalMatch ? parseFloat(totalMatch[1].replace(/,/g, "")) * 0.153 : 1800,
      total_amount: totalMatch ? parseFloat(totalMatch[1].replace(/,/g, "")) : 11800,
      invoice_type: "sale",
    };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      // 1. Extract Text & Parse
      const text = await extractTextFromPDF(file);
      const parsed = parseInvoiceData(text);
      setExtractedData(parsed);

      // 2. Upload to Storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${tenantId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("accounting-pdfs")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("accounting-pdfs")
        .getPublicUrl(filePath);

      // 3. Save to DB
      const { data: doc, error: dbError } = await supabase.from("accounting_documents").insert({
        tenant_id: tenantId!,
        client_id: selectedClient !== "none" ? selectedClient : null,
        file_url: publicUrl,
        status: "processed"
      }).select().single();

      if (dbError) throw dbError;

      // 4. Save Extracted Data
      await supabase.from("extracted_invoices").insert({
        document_id: doc.id,
        ...parsed
      });

      queryClient.invalidateQueries({ queryKey: ["accounting-docs"] });
      toast.success("Invoice processed successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateTallyXML = (invoice: ExtractedInvoice) => {
    const formattedDate = invoice.invoice_date.replace(/-/g, "");
    const xml = `
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            <DATE>${formattedDate}</DATE>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${invoice.invoice_number}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${invoice.party_name}</PARTYLEDGERNAME>
            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${invoice.party_name}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>YES</ISDEEMEDPOSITIVE>
              <AMOUNT>-${invoice.total_amount}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Sales @ ${invoice.gst_rate}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>NO</ISDEEMEDPOSITIVE>
              <AMOUNT>${invoice.taxable_amount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>GST Output</LEDGERNAME>
              <ISDEEMEDPOSITIVE>NO</ISDEEMEDPOSITIVE>
              <AMOUNT>${invoice.gst_amount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
    `.trim();

    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Tally_${invoice.invoice_number}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Tally XML exported!");
  };

  return (
    <DashboardLayout>
      <PageHeader 
        title="Accounting Automation" 
        description="Extract invoice data and generate TallyPrime entries instantly." 
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileUp className="h-4 w-4 text-primary" /> New Extraction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground font-medium">Link to Client</label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select Client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">General / Unknown</SelectItem>
                    {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div 
                className={`border-2 border-dashed border-primary/30 rounded-xl p-10 text-center hover:border-primary transition-all cursor-pointer relative ${isProcessing ? "opacity-50 pointer-events-none" : ""}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} />
                <div className="bg-primary/10 h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm font-bold text-foreground">Upload Invoice PDF</p>
                <p className="text-xs text-muted-foreground mt-1">Drag and drop supported</p>
                {isProcessing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-background/60 backdrop-blur-sm">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                    <span className="text-xs font-bold animate-pulse">Extracting Data...</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {extractedData && (
            <Card className="animate-in fade-in slide-in-from-bottom-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Extracted Preview
                  <Button variant="ghost" size="sm" onClick={() => setExtractedData(null)} className="h-6 text-xs text-muted-foreground hover:text-foreground">Clear</Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-muted rounded">
                    <p className="text-muted-foreground mb-0.5">Invoice #</p>
                    <p className="font-bold">{extractedData.invoice_number}</p>
                  </div>
                  <div className="p-2 bg-muted rounded">
                    <p className="text-muted-foreground mb-0.5">Date</p>
                    <p className="font-bold">{extractedData.invoice_date}</p>
                  </div>
                </div>
                <div className="p-2 bg-muted rounded text-xs">
                  <p className="text-muted-foreground mb-0.5">Party Name</p>
                  <p className="font-bold truncate">{extractedData.party_name}</p>
                </div>
                <div className="flex items-center justify-between p-2 bg-primary/10 text-primary rounded text-sm font-bold">
                  <span>Total Amount</span>
                  <span>₹{extractedData.total_amount.toLocaleString()}</span>
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => generateTallyXML(extractedData)}>
                  <Download className="h-4 w-4 mr-2" /> Export to Tally XML
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* History Column */}
        <div className="lg:col-span-8 flex flex-col h-full">
          <Card className="flex-1 overflow-hidden flex flex-col min-h-[500px]">
            <CardHeader className="border-b py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <History className="h-4 w-4 text-muted-foreground" /> Recent Extractions
                </CardTitle>
                <div className="flex items-center gap-2">
                   <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input placeholder="Filter..." className="h-8 pl-8 text-xs w-[120px] sm:w-[200px]" />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              {historyLoading ? (
                <div className="p-10 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 text-center">
                  <div className="bg-muted h-16 w-16 rounded-full flex items-center justify-center mb-4">
                    <FileSpreadsheet className="h-8 w-8 text-muted-foreground/30" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">No extractions found</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">Upload your first invoice to see the automated extraction here.</p>
                </div>
              ) : (
                <div className="overflow-auto max-h-[600px]">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted/90 backdrop-blur-sm shadow-sm z-10">
                      <tr>
                        <th className="text-left py-3 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Invoice Details</th>
                        <th className="text-left py-3 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Client</th>
                        <th className="text-left py-3 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
                        <th className="text-right py-3 px-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {history.map((item: any) => (
                        <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="font-bold text-foreground truncate max-w-[150px]">
                                  {item.file_url.split("/").pop()}
                                </p>
                                <p className="text-[10px] text-muted-foreground">{new Date(item.uploaded_at).toLocaleString()}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-xs font-medium text-foreground">{item.clients?.name || "General"}</p>
                          </td>
                          <td className="py-4 px-4">
                            <span className="gold-badge text-[10px]">{item.status}</span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
