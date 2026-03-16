import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { FileSpreadsheet, AlertTriangle, CheckCircle2, Clock, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Tables, Enums } from "@/integrations/supabase/types";

type GSTReturn = Tables<"gst_returns"> & { clients?: { name: string } | null };

const statusStyle: Record<string, string> = {
  pending: "gold-badge",
  filed: "bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-semibold",
  overdue: "bg-destructive/10 text-destructive px-2.5 py-0.5 rounded-full text-xs font-semibold",
  na: "bg-muted text-muted-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold",
};

const returnTypeLabels: Record<string, string> = { gstr1: "GSTR-1", gstr3b: "GSTR-3B", annual: "Annual", other: "Other" };

export default function GSTPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<GSTReturn | null>(null);
  const [form, setForm] = useState({ client_id: "", return_type: "gstr3b" as Enums<"gst_return_type">, period: "", due_date: "", filing_status: "pending" as Enums<"gst_filing_status">, filed_date: "", notes: "" });

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("tenant_id").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const tenantId = profile?.tenant_id;

  const { data: returns = [], isLoading } = useQuery({
    queryKey: ["gst_returns", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase.from("gst_returns").select("*, clients(name)").eq("tenant_id", tenantId!).order("due_date", { ascending: false });
      if (error) throw error;
      return data as GSTReturn[];
    },
    enabled: !!tenantId,
  });

  const { data: clients = [] } = useQuery({
    queryKey: ["clients-list", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("clients").select("id, name").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const pending = returns.filter((r) => r.filing_status === "pending").length;
  const filed = returns.filter((r) => r.filing_status === "filed").length;
  const overdue = returns.filter((r) => r.filing_status === "overdue").length;

  const gstStats = [
    { title: "Returns Due", value: pending, icon: <AlertTriangle className="h-5 w-5" /> },
    { title: "Filed", value: filed, icon: <CheckCircle2 className="h-5 w-5" />, trend: filed > 0 ? { value: `${Math.round((filed / (returns.length || 1)) * 100)}% compliance`, positive: true } : undefined },
    { title: "Overdue", value: overdue, icon: <Clock className="h-5 w-5" />, subtitle: overdue > 0 ? "Action needed" : "All clear" },
    { title: "Total Returns", value: returns.length, icon: <FileSpreadsheet className="h-5 w-5" /> },
  ];

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = { ...values, filed_date: values.filed_date || null, tenant_id: tenantId! };
      if (editingReturn) {
        const { tenant_id, ...rest } = payload;
        const { error } = await supabase.from("gst_returns").update(rest).eq("id", editingReturn.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("gst_returns").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gst_returns"] });
      toast.success(editingReturn ? "Return updated!" : "Return scheduled!");
      closeDialog();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("gst_returns").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gst_returns"] });
      toast.success("Return deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const openAdd = () => {
    setEditingReturn(null);
    setForm({ client_id: "", return_type: "gstr3b", period: "", due_date: "", filing_status: "pending", filed_date: "", notes: "" });
    setDialogOpen(true);
  };

  const openEdit = (r: GSTReturn) => {
    setEditingReturn(r);
    setForm({ client_id: r.client_id, return_type: r.return_type, period: r.period, due_date: r.due_date, filing_status: r.filing_status, filed_date: r.filed_date || "", notes: r.notes || "" });
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingReturn(null); };

  return (
    <DashboardLayout>
      <PageHeader
        title="GST & Compliance"
        description="Track GST returns, due dates, compliance checklists, and filing status."
        actions={<Button size="sm" onClick={openAdd}>+ Schedule Return</Button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {gstStats.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </div>

      <h2 className="font-display text-lg font-semibold mb-4">GST Returns Tracker</h2>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading...</p>
      ) : returns.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <FileSpreadsheet className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No GST returns tracked yet.</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-x-auto" style={{ boxShadow: "var(--shadow-card)" }}>
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Client</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Period</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Due Date</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {returns.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{r.clients?.name || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{returnTypeLabels[r.return_type]}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{r.period}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{r.due_date}</td>
                  <td className="px-4 py-3"><span className={statusStyle[r.filing_status]}>{r.filing_status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(r)} className="p-1.5 rounded hover:bg-muted"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                      <button onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(r.id); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
                    </div>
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
            <DialogTitle>{editingReturn ? "Edit GST Return" : "Schedule GST Return"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-3">
            <Select value={form.client_id} onValueChange={(v) => setForm({ ...form, client_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select Client *" /></SelectTrigger>
              <SelectContent>
                {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.return_type} onValueChange={(v) => setForm({ ...form, return_type: v as Enums<"gst_return_type"> })}>
                <SelectTrigger><SelectValue placeholder="Return Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gstr1">GSTR-1</SelectItem>
                  <SelectItem value="gstr3b">GSTR-3B</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Input placeholder="Period (e.g. Jan 2026)" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Due Date *</label>
                <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
              </div>
              <Select value={form.filing_status} onValueChange={(v) => setForm({ ...form, filing_status: v as Enums<"gst_filing_status"> })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="filed">Filed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="na">N/A</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Filed Date</label>
              <Input type="date" value={form.filed_date} onChange={(e) => setForm({ ...form, filed_date: e.target.value })} />
            </div>
            <Input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={saveMutation.isPending}>{saveMutation.isPending ? "Saving..." : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
