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
import { Calendar, Pencil, Trash2, Scale, Clock } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Hearing = Tables<"hearings"> & { cases?: { title: string } | null };

export default function HearingsPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHearing, setEditingHearing] = useState<Hearing | null>(null);
  const [form, setForm] = useState({ case_id: "", hearing_date: "", court: "", judge: "", purpose: "", status: "scheduled", notes: "" });

  const { data: hearings = [], isLoading } = useQuery({
    queryKey: ["hearings", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase.from("hearings").select("*, cases(title)").eq("tenant_id", tenantId!).order("hearing_date", { ascending: true });
      if (error) throw error;
      return data as Hearing[];
    },
    enabled: !!tenantId,
  });

  const { data: cases = [] } = useQuery({
    queryKey: ["cases-list", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("cases").select("id, title").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = { ...values, tenant_id: tenantId! };
      if (editingHearing) {
        const { error } = await supabase.from("hearings").update(values).eq("id", editingHearing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("hearings").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hearings"] });
      toast.success(editingHearing ? "Hearing updated!" : "Hearing scheduled!");
      closeDialog();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("hearings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hearings"] });
      toast.success("Hearing deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const openAdd = () => {
    setEditingHearing(null);
    setForm({ case_id: "", hearing_date: "", court: "", judge: "", purpose: "", status: "scheduled", notes: "" });
    setDialogOpen(true);
  };

  const openEdit = (h: Hearing) => {
    setEditingHearing(h);
    setForm({ 
      case_id: h.case_id, 
      hearing_date: h.hearing_date.split('T')[0], 
      court: h.court || "", 
      judge: h.judge || "", 
      purpose: h.purpose || "", 
      status: h.status || "scheduled", 
      notes: h.notes || "" 
    });
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingHearing(null); };

  return (
    <DashboardLayout>
      <PageHeader
        title="Hearings"
        description="Monitor and manage all upcoming court hearings."
        actions={<Button size="sm" onClick={openAdd}>+ Schedule Hearing</Button>}
      />

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading hearings...</p>
      ) : hearings.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <Clock className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No hearings scheduled. Add one to stay on top of your cases!</p>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border overflow-x-auto" style={{ boxShadow: "var(--shadow-card)" }}>
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Case</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Court & Judge</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Purpose</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {hearings.map((h) => (
                <tr key={h.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-foreground">{new Date(h.hearing_date).toLocaleDateString()}</div>
                    <div className="text-xs text-muted-foreground">{new Date(h.hearing_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground font-medium">{h.cases?.title || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-muted-foreground">{h.court || "—"}</div>
                    <div className="text-xs text-muted-foreground/70">{h.judge ? `Judge: ${h.judge}` : ""}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{h.purpose || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={h.status === "scheduled" ? "gold-badge" : "bg-muted text-muted-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold"}>
                      {h.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => openEdit(h)} className="p-1.5 rounded hover:bg-muted"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                      <button onClick={() => { if (confirm("Delete hearing?")) deleteMutation.mutate(h.id); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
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
            <DialogTitle>{editingHearing ? "Edit Hearing" : "Schedule Hearing"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-3">
            <Select value={form.case_id} onValueChange={(v) => setForm({ ...form, case_id: v })} required>
              <SelectTrigger><SelectValue placeholder="Select Case *" /></SelectTrigger>
              <SelectContent>
                {cases.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
              </SelectContent>
            </Select>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Date *</label>
              <Input type="date" value={form.hearing_date} onChange={(e) => setForm({ ...form, hearing_date: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Court" value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} />
              <Input placeholder="Judge" value={form.judge} onChange={(e) => setForm({ ...form, judge: e.target.value })} />
            </div>
            <Input placeholder="Purpose (e.g., Final Argument)" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="adjourned">Adjourned</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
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
