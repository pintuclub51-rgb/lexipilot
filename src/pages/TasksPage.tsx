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
import { CheckSquare, Square, Pencil, Trash2, User, Briefcase, Calendar } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Task = Tables<"case_tasks"> & { cases?: { title: string } | null; profiles?: { display_name: string } | null };

export default function TasksPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState({ case_id: "", title: "", is_completed: false, due_date: "", assigned_to: "" });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", tenantId],
    queryFn: async () => {
      // Note: profiles link in case_tasks is to auth.users(id), which profiles also links to.
      // We'll join through profiles to get the display name of the assigned user.
      const { data, error } = await supabase
        .from("case_tasks")
        .select("*, cases(title)")
        .eq("tenant_id", tenantId!)
        .order("due_date", { ascending: true });
        
      if (error) throw error;

      // Fetch assigned user names separately if needed, or join if schema allows.
      // For now, let's just get the tasks and cases.
      return data as Task[];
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

  const { data: members = [] } = useQuery({
    queryKey: ["members", tenantId],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const payload = { 
        ...values, 
        tenant_id: tenantId!, 
        assigned_to: values.assigned_to || null,
        due_date: values.due_date || null
      };
      if (editingTask) {
        const { error } = await supabase.from("case_tasks").update(values).eq("id", editingTask.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("case_tasks").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(editingTask ? "Task updated!" : "Task created!");
      closeDialog();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string, completed: boolean }) => {
      const { error } = await supabase.from("case_tasks").update({ is_completed: completed }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("case_tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted!");
    },
    onError: (e) => toast.error(e.message),
  });

  const openAdd = () => {
    setEditingTask(null);
    setForm({ case_id: "", title: "", is_completed: false, due_date: "", assigned_to: "" });
    setDialogOpen(true);
  };

  const openEdit = (t: Task) => {
    setEditingTask(t);
    setForm({ 
      case_id: t.case_id, 
      title: t.title, 
      is_completed: t.is_completed, 
      due_date: t.due_date || "", 
      assigned_to: t.assigned_to || "" 
    });
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingTask(null); };

  return (
    <DashboardLayout>
      <PageHeader
        title="Tasks"
        description="Stay organized with case-specific tasks and deadlines."
        actions={<Button size="sm" onClick={openAdd}>+ New Task</Button>}
      />

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <CheckSquare className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No tasks found. Create one to keep track of your work!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="stat-card flex items-center gap-4 transition-all hover:border-primary/20">
              <button 
                onClick={() => toggleMutation.mutate({ id: task.id, completed: !task.is_completed })}
                className="text-primary hover:scale-110 transition-transform"
              >
                {task.is_completed ? <CheckSquare className="h-5 w-5" /> : <Square className="h-5 w-5" />}
              </button>
              <div className="flex-1 min-w-0">
                <h3 className={`font-medium text-sm truncate ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {task.title}
                </h3>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  {task.cases && (
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Briefcase className="h-3 w-3" /> {task.cases.title}
                    </div>
                  )}
                  {task.due_date && (
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="h-3 w-3" /> Due: {new Date(task.due_date).toLocaleDateString()}
                    </div>
                  )}
                  {task.assigned_to && (
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <User className="h-3 w-3" /> {members.find(m => m.user_id === task.assigned_to)?.display_name || "Assigned"}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(task)} className="p-1.5 rounded hover:bg-muted"><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></button>
                <button onClick={() => { if (confirm("Delete task?")) deleteMutation.mutate(task.id); }} className="p-1.5 rounded hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "New Task"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="space-y-3">
            <Input placeholder="Task Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Select value={form.case_id} onValueChange={(v) => setForm({ ...form, case_id: v })} required>
              <SelectTrigger><SelectValue placeholder="Select Case *" /></SelectTrigger>
              <SelectContent>
                {cases.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Due Date</label>
                <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Assign To</label>
                <Select value={form.assigned_to} onValueChange={(v) => setForm({ ...form, assigned_to: v })}>
                  <SelectTrigger><SelectValue placeholder="Select Member" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {members.map((m) => <SelectItem key={m.user_id} value={m.user_id}>{m.display_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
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
