import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calendar, Pencil, Trash2, Briefcase } from "lucide-react";
import { toast } from "sonner";
import type { Tables, Enums } from "@/integrations/supabase/types";

type Case = Tables<"cases"> & { clients?: { name: string } | null };

const statusColor: Record<string, string> = {
  active: "gold-badge",
  pending: "maroon-badge",
  closed: "bg-muted text-muted-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold",
  archived: "bg-muted text-muted-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold",
};

export default function CasesPage() {
  const { user, tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [form, setForm] = useState({ title: "", case_type: "", court: "", case_number: "", description: "", client_id: "", status: "active" as Enums<"case_status">, next_hearing_date: "" });

  const { data: cases = [], isLoading } = useQuery({
    queryKey: ["cases", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase.from("cases").select("*, clients(name)").eq("tenant_id", tenantId!).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Case[];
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

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = { ...values, next_hearing_date: values.next_hearing_date || null, tenant_id: tenantId! };
      if (editingCase) {
        const { tenant_id, ...rest } = payload;
        const { error } = await supabase.from("cases").update(rest).eq("id", editingCase.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("cases").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success(editingCase ? "Case updated!" : "Case created!");
      closeDialog();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cases").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success("Case deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const openAdd = () => {
    setEditingCase(null);
    setForm({ title: "", case_type: "", court: "", case_number: "", description: "", client_id: "", status: "active", next_hearing_date: "" });
    setDialogOpen(true);
  };

  const openEdit = (c: Case) => {
    setEditingCase(c);
    setForm({ title: c.title, case_type: c.case_type || "", court: c.court || "", case_number: c.case_number || "", description: c.description || "", client_id: c.client_id, status: c.status, next_hearing_date: c.next_hearing_date || "" });
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingCase(null); };

  return (
    <DashboardLayout>
      <PageHeader
        title="Case Management"
        description="Track cases, hearings, tasks, and court proceedings."
        actions={<Button size="sm" onClick={openAdd}>+ New Case</Button>}
      />

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading cases...</p>
      ) : !tenantId ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Your account is not linked to any firm yet.</p>
        </div>
      ) : cases.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No cases yet. Create your first case!</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-x-auto" style={{ boxShadow: "var(--shadow-card)" }}>
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Case</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Client</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Court</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Next Hearing</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-foreground">{c.title}</div>
                    <div className="text-xs text-muted-foreground">{c.case_number || "—"} • {c.case_type || "General"}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{c.clients?.name || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{c.court || "—"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {c.next_hearing_date ? <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{c.next_hearing_date}</span> : "—"}
                  </td>
                  <td className="px-4 py-3"><span className={statusColor[c.status]}>{c.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(c)} className="p-1.5 rounded hover:bg-muted"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                      <button onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(c.id); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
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
            <DialogTitle>{editingCase ? "Edit Case" : "New Case"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-3">
            <Input placeholder="Case Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Select value={form.client_id} onValueChange={(v) => setForm({ ...form, client_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select Client *" /></SelectTrigger>
              <SelectContent>
                {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Case Type" value={form.case_type} onChange={(e) => setForm({ ...form, case_type: e.target.value })} />
              <Input placeholder="Case Number" value={form.case_number} onChange={(e) => setForm({ ...form, case_number: e.target.value })} />
            </div>
            <Input placeholder="Court" value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Next Hearing</label>
                <Input type="date" value={form.next_hearing_date} onChange={(e) => setForm({ ...form, next_hearing_date: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as Enums<"case_status"> })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
