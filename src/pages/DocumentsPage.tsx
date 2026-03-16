import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Upload, Download, Eye, Search, Trash2, Briefcase } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Document = Tables<"documents"> & { cases?: { title: string } | null; clients?: { name: string } | null };

export default function DocumentsPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: "", case_id: "", client_id: "" });

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("documents")
        .select("*, cases(title), clients(name)")
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Document[];
    },
    enabled: !!tenantId,
  });

  const { data: cases = [] } = useQuery({
    queryKey: ["cases-list", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("cases").select("id, title, client_id").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("documents").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  // Mock upload for now, but creates entry in DB
  const saveDocument = async () => {
    if (!form.name || !form.case_id) {
        toast.error("Please fill required fields");
        return;
    }
    setUploading(true);
    try {
        const selectedCase = cases.find(c => c.id === form.case_id);
        const { error } = await supabase.from("documents").insert({
            name: form.name,
            case_id: form.case_id,
            client_id: selectedCase?.client_id,
            tenant_id: tenantId!,
            file_path: "mock-path", // Placeholder for storage
        });
        if (error) throw error;
        toast.success("Document entry created!");
        queryClient.invalidateQueries({ queryKey: ["documents"] });
        setDialogOpen(false);
    } catch (e: any) {
        toast.error(e.message);
    } finally {
        setUploading(false);
    }
  };

  const filtered = documents.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    (d.cases?.title && d.cases.title.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="Documents"
        description="Securely upload, organize, and manage legal documents."
        actions={
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Upload className="h-4 w-4 mr-1.5" /> Upload Document
          </Button>
        }
      />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search documents..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading documents...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <FileText className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No documents found.</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Document</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Client</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Case</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Uploaded</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm font-medium text-foreground">{d.name}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.clients?.name || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.cases?.title || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.mime_type || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 flex items-center justify-end gap-2">
                    <button className="text-primary hover:text-primary/80"><Eye className="h-4 w-4" /></button>
                    <button className="text-muted-foreground hover:text-foreground"><Download className="h-4 w-4" /></button>
                    <button onClick={() => { if(confirm("Delete doc?")) deleteMutation.mutate(d.id); }} className="text-destructive hover:text-destructive/80"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Document Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Select value={form.case_id} onValueChange={(v) => setForm({ ...form, case_id: v })}>
              <SelectTrigger><SelectValue placeholder="Link to Case *" /></SelectTrigger>
              <SelectContent>
                {cases.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to browse or drag and drop file</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={saveDocument} disabled={uploading}>{uploading ? "Uploading..." : "Save Entry"}</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
