import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { 
  Building2, 
  Phone, 
  Mail, 
  Pencil, 
  Trash2, 
  Search, 
  Plus, 
  Filter, 
  Download,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  CheckCircle,
  HelpCircle,
  Users
} from "lucide-react";

type Client = Tables<"clients">;

export default function ClientsPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", gstin: "", pan: "", address: "", notes: "" });

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["clients", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select(`
          *,
          cases:cases(count)
        `)
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!tenantId,
  });

  const saveMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      if (editingClient) {
        const { error } = await supabase.from("clients").update(values).eq("id", editingClient.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("clients").insert({ ...values, tenant_id: tenantId! });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success(editingClient ? "Client updated!" : "Client added!");
      closeDialog();
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Client deleted!");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const openAdd = () => {
    setEditingClient(null);
    setForm({ name: "", phone: "", email: "", gstin: "", pan: "", address: "", notes: "" });
    setDialogOpen(true);
  };

  const openEdit = (c: Client) => {
    setEditingClient(c);
    setForm({ 
      name: c.name, 
      phone: c.phone || "", 
      email: c.email || "", 
      gstin: c.gstin || "", 
      pan: c.pan || "", 
      address: c.address || "", 
      notes: c.notes || "" 
    });
    setDialogOpen(true);
  };

  const closeDialog = () => { setDialogOpen(false); setEditingClient(null); };

  const filtered = clients.filter((c: any) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
    (c.phone && c.phone.includes(search))
  );

  // Stats calculation
  const totalActive = clients.length;
  const avgCases = clients.length > 0 
    ? (clients.reduce((acc: number, c: any) => acc + (c.cases?.[0]?.count || 0), 0) / clients.length).toFixed(1)
    : "0";

  return (
    <DashboardLayout>
      <div className="flex flex-col min-w-0 font-display space-y-8 p-1 md:p-8 animate-in fade-in duration-500">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Client Management</h2>
            <p className="text-slate-500 text-sm font-medium mt-1">View and manage all law firm clients and their active legal cases.</p>
          </div>
          <Button onClick={openAdd} className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/20 border-none h-11">
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            <span>Add New Client</span>
          </Button>
        </div>

        {/* Filters & Search */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-primary/5 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none transition-all" 
              placeholder="Search by name, email, or client ID..." 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-95">
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              Filter
            </button>
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-95">
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-primary/5">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Client Name</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Primary Email</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-center">Total Cases</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Last Activity</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-8 py-6 animate-pulse"><div className="h-8 bg-slate-50 dark:bg-slate-800 rounded-xl w-full"></div></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-8 py-20 text-center text-xs font-bold uppercase tracking-widest text-slate-400">No clients matching your search</td></tr>
                ) : filtered.map((client: any) => (
                  <tr key={client.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-xs shadow-sm shadow-primary/5">
                          {client.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 dark:text-slate-100 leading-none group-hover:text-primary transition-colors">{client.name}</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1.5 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">pin</span> 
                            CL-{client.id.substring(0, 4).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-slate-600 dark:text-slate-400">{client.email || "—"}</td>
                    <td className="px-8 py-5 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100 text-center font-black tabular-nums">{client.cases?.[0]?.count || 0}</td>
                    <td className="px-8 py-5 whitespace-nowrap text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {new Date(client.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        client.status === 'active' 
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' 
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(client)} className="p-2 text-slate-400 hover:text-primary transition-colors hover:bg-primary/5 rounded-lg active:scale-90">
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button onClick={() => { if (confirm("Delete this client?")) deleteMutation.mutate(client.id); }} className="p-2 text-slate-400 hover:text-rose-600 transition-colors hover:bg-rose-50 rounded-lg active:scale-90">
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-8 py-5 bg-slate-50/50 dark:bg-slate-800/50 border-t border-primary/5 flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              Showing {filtered.length} of {clients.length} clients
            </p>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-white dark:bg-slate-900 border border-primary/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all disabled:opacity-50 h-9" disabled>Previous</button>
              <button className="px-4 py-2 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest h-9 shadow-sm">1</button>
              <button className="px-4 py-2 bg-white dark:bg-slate-900 border border-primary/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all h-9">2</button>
              <button className="px-4 py-2 bg-white dark:bg-slate-900 border border-primary/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all h-9">Next</button>
            </div>
          </div>
        </div>

        {/* Footer Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-8">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm">
            <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Active Clients</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{totalActive}</h3>
            <p className="text-emerald-600 dark:text-emerald-400 text-[11px] mt-3 flex items-center gap-1 font-bold">
              <span className="material-symbols-outlined text-[16px]">trending_up</span> +12% from last month
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm">
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mb-2">Pending Onboarding</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">14</h3>
            <p className="text-slate-400 text-[11px] mt-3 flex items-center gap-1 font-bold italic tracking-wider">
              <span className="material-symbols-outlined text-[16px]">info</span> ACTION REQUIRED
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm">
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mb-2">Cases per Client</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{avgCases}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-3 flex items-center gap-1 font-bold uppercase tracking-widest opacity-60">
              AVERAGE WORKLOAD
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm">
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mb-2">Retention Rate</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100 tabular-nums">94%</h3>
            <p className="text-emerald-600 dark:text-emerald-400 text-[11px] mt-3 flex items-center gap-1 font-bold uppercase tracking-widest">
              <span className="material-symbols-outlined text-[16px]">check_circle</span> Industry Leading
            </p>
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl rounded-3xl border-none p-0 overflow-hidden shadow-2xl">
          <div className="bg-primary p-8 text-white relative">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black tracking-tight">{editingClient ? "Edit Client Profile" : "Add New Client"}</DialogTitle>
              <p className="text-white/70 text-sm font-medium">Please enter the details for this firm client.</p>
            </DialogHeader>
            <span className="material-symbols-outlined text-8xl absolute -right-4 -bottom-4 opacity-10">person_add</span>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(form); }} className="p-8 bg-white dark:bg-slate-900 space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Client Full Name *</label>
              <Input 
                className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 text-foreground font-bold" 
                placeholder="e.g. Johnathan Doe" 
                value={form.name} 
                onChange={(e) => setForm({ ...form, name: e.target.value })} 
                required 
              />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                <Input className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 font-bold" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                <Input className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 font-bold" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">GSTIN Number</label>
                <Input className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 font-bold" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PAN Account</label>
                <Input className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 font-bold" value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Office Address</label>
              <Input className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl h-12 font-bold" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            
            <DialogFooter className="pt-6">
              <Button type="button" variant="ghost" onClick={closeDialog} className="font-bold uppercase tracking-widest text-[10px]">Discard Changes</Button>
              <Button type="submit" disabled={saveMutation.isPending} className="bg-primary text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 h-12 border-none">
                {saveMutation.isPending ? "PROCESING..." : editingClient ? "UPDATE CLIENT" : "CREATE CLIENT"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
