import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  Users, 
  Briefcase, 
  Scale, 
  TrendingUp, 
  Search, 
  Bell, 
  Plus, 
  User, 
  Calendar, 
  CreditCard, 
  MoreVertical, 
  Clock, 
  BarChart, 
  Shield, 
  Headphones, 
  LayoutDashboard,
  Rocket
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

const FirmDashboard = () => {
  const { tenantId, user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: tenant } = useQuery({
    queryKey: ["tenant-details", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenants")
        .select("plan, trial_end_date")
        .eq("id", tenantId!)
        .single();
      if (error) throw error;
      return data as any;
    },
    enabled: !!tenantId,
  });

  const { data: stats = { clients: 0, cases: 0, hearings: 0 }, isLoading: statsLoading } = useQuery({
    queryKey: ["firm-dashboard-stats", tenantId],
    queryFn: async () => {
      const [clients, cases, hearings] = await Promise.all([
        supabase.from("clients").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId!),
        supabase.from("cases").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId!).eq("status", "active"),
        supabase.from("hearings").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId!).gte("hearing_date", new Date().toISOString()),
      ]);

      return {
        clients: clients.count || 0,
        cases: cases.count || 0,
        hearings: hearings.count || 0,
        revenue: "₹142.5k" // Mocked for now
      };
    },
    enabled: !!tenantId,
  });

  const { data: upcomingHearings = [], isLoading: hearingsLoading } = useQuery({
    queryKey: ["firm-upcoming-hearings", tenantId],
    queryFn: async () => {
      const { data } = await supabase
        .from("hearings")
        .select("*, cases(title)")
        .eq("tenant_id", tenantId!)
        .gte("hearing_date", new Date().toISOString())
        .order("hearing_date", { ascending: true })
        .limit(3);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const { data: recentCases = [], isLoading: casesLoading } = useQuery({
    queryKey: ["firm-recent-cases", tenantId],
    queryFn: async () => {
      const { data } = await supabase
        .from("cases")
        .select("*, clients(name)")
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false })
        .limit(3);
      return data || [];
    },
    enabled: !!tenantId,
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col min-w-0 font-display space-y-8 animate-in fade-in duration-500">
        {/* Header/Search Area */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative max-w-xl w-full flex items-center gap-4">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
              <input 
                className="w-full bg-white dark:bg-slate-800 border-none rounded-lg py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-slate-100 shadow-sm outline-none" 
                placeholder="Search cases, documents, or clients..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Plan Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full shrink-0">
              <span className="material-symbols-outlined text-primary text-sm">workspace_premium</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                {tenant?.plan || 'Starter'} {tenant?.trial_end_date ? `(Trial: ${Math.max(0, Math.ceil((new Date(tenant.trial_end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days left)` : ''}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg relative shadow-sm bg-white dark:bg-slate-900 border-none">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2.5 block size-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900 border-none"></span>
            </button>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden md:block"></div>
            <div className="flex items-center gap-3 pl-2 hidden md:flex">
              <div className="text-right">
                <p className="text-sm font-semibold leading-none text-foreground">{user?.email?.split('@')[0] || "User"}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Associate Partner</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shadow-sm">
                {user?.email?.[0].toUpperCase() || "U"}
              </div>
            </div>
          </div>
        </div>

        {/* Title Section */}
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Firm Overview</h2>
            <p className="text-slate-500 text-sm font-medium">Welcome back, here's what's happening today.</p>
          </div>
          <Button asChild className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:-translate-y-0.5 border-none h-11">
            <Link to="/cases">
              <span className="material-symbols-outlined text-[20px]">add</span>
              New Case
            </Link>
          </Button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl">
                <span className="material-symbols-outlined">person</span>
              </div>
              <span className="text-emerald-500 text-[10px] font-black flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full uppercase tracking-tighter">
                <span className="material-symbols-outlined text-[14px] mr-1">trending_up</span> 5.2%
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-widest">Active Clients</p>
            <h3 className="text-3xl font-black mt-1 text-foreground tabular-nums">{stats.clients}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-xl">
                <span className="material-symbols-outlined">work</span>
              </div>
              <span className="text-emerald-500 text-[10px] font-black flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full uppercase tracking-tighter">
                <span className="material-symbols-outlined text-[14px] mr-1">trending_up</span> 2.1%
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-widest">Open Cases</p>
            <h3 className="text-3xl font-black mt-1 text-foreground tabular-nums">{stats.cases}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-xl">
                <span className="material-symbols-outlined">event</span>
              </div>
              <span className="text-amber-500 text-[10px] font-black flex items-center bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1 rounded-full uppercase tracking-tighter">
                Upcoming
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-widest">Hearings</p>
            <h3 className="text-3xl font-black mt-1 text-foreground tabular-nums">{stats.hearings}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-primary/5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl">
                <span className="material-symbols-outlined">payments</span>
              </div>
              <span className="text-emerald-500 text-[10px] font-black flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full uppercase tracking-tighter">
                <span className="material-symbols-outlined text-[14px] mr-1">trending_up</span> 12.5%
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-widest">MTD Revenue</p>
            <h3 className="text-3xl font-black mt-1 text-foreground tabular-nums">{(stats as any).revenue}</h3>
          </div>
        </div>

        {/* Charts & Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart Widget */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-primary/5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-lg font-black tracking-tight text-foreground">Revenue Trends</h4>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-1">Net firm billing</p>
              </div>
              <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-xs font-bold px-4 py-2 focus:ring-2 focus:ring-primary/50 text-foreground shadow-sm">
                <option>Last 7 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="flex-1 min-h-[250px] w-full mt-4 flex flex-col justify-end">
              <div className="relative h-full w-full">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 150">
                  <defs>
                    <linearGradient id="gradient-firm" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#137fec" stopOpacity="0.2"></stop>
                      <stop offset="100%" stopColor="#137fec" stopOpacity="0"></stop>
                    </linearGradient>
                  </defs>
                  <path d="M0,120 Q50,110 80,60 T160,80 T240,40 T320,70 T400,30 L400,150 L0,150 Z" fill="url(#gradient-firm)"></path>
                  <path d="M0,120 Q50,110 80,60 T160,80 T240,40 T320,70 T400,30" fill="none" stroke="#137fec" strokeLinecap="round" strokeWidth="4" className="drop-shadow-sm"></path>
                </svg>
              </div>
              <div className="flex justify-between mt-6 px-1 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
              </div>
            </div>
          </div>

          {/* Sidebar Widget: Next Hearings */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-primary/5 shadow-sm flex flex-col">
            <h4 className="text-lg font-black tracking-tight mb-8 text-foreground">Next Hearings</h4>
            <div className="space-y-6 flex-1">
              {hearingsLoading ? (
                Array(3).fill(0).map((_, i) => <div key={i} className="h-16 bg-slate-50 dark:bg-slate-800 animate-pulse rounded-xl" />)
              ) : upcomingHearings.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-2 opacity-50 py-10">
                  <span className="material-symbols-outlined text-4xl">event_busy</span>
                  <p className="text-xs font-bold uppercase tracking-widest">No hearings</p>
                </div>
              ) : upcomingHearings.map((h: any, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer">
                  <div className="flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2.5 h-fit shrink-0 border border-primary/5 transition-colors group-hover:bg-primary/5 group-hover:border-primary/20">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                      {new Date(h.hearing_date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-xl font-black text-primary leading-none">
                      {new Date(h.hearing_date).getDate()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate text-foreground group-hover:text-primary transition-colors">{h.cases?.title || "Hearing"}</p>
                    <p className="text-[11px] text-slate-500 font-medium mb-1 truncate">{h.court || "Local Court"}</p>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <span className="material-symbols-outlined text-[14px]">schedule</span> 
                      {new Date(h.hearing_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild variant="outline" className="w-full mt-8 py-5 border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary hover:text-white hover:border-primary transition-all">
              <Link to="/hearings">View Calendar</Link>
            </Button>
          </div>
        </div>

        {/* Bottom Section: Active Cases */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-primary/5 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-primary/5 flex items-center justify-between bg-white dark:bg-slate-900">
            <h4 className="text-lg font-black tracking-tight text-foreground">Recent Active Cases</h4>
            <Link className="text-primary text-[11px] font-black uppercase tracking-widest hover:underline flex items-center gap-1" to="/cases">
              View all cases <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.15em] border-b border-primary/5">
                  <th className="px-8 py-5 font-bold">Case Reference</th>
                  <th className="px-8 py-5 font-bold">Primary Client</th>
                  <th className="px-8 py-5 font-bold">Matter Description</th>
                  <th className="px-8 py-5 font-bold">Process State</th>
                  <th className="px-8 py-5 text-right font-bold">Est. Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {casesLoading ? (
                   Array(3).fill(0).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="px-8 py-5 animate-pulse"><div className="h-6 bg-slate-50 dark:bg-slate-800 rounded"></div></td></tr>
                   ))
                ) : recentCases.length === 0 ? (
                   <tr><td colSpan={5} className="px-8 py-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">No active cases found</td></tr>
                ) : recentCases.map((c: any, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                    <td className="px-8 py-5 text-[11px] font-black font-mono text-slate-400 group-hover:text-primary transition-colors uppercase">
                      REF-{c.id.substring(0, 8).toUpperCase()}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-black shadow-sm">
                          {c.clients?.name?.[0] || "C"}
                        </div>
                        <span className="text-sm font-bold text-foreground">{c.clients?.name || "Private Client"}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-slate-600 dark:text-slate-300 max-w-xs truncate">{c.title}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        c.status === 'active' ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300' : 
                        c.status === 'closed' ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300' : 
                        'bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm text-right font-black text-foreground tabular-nums tracking-tight">₹0.00</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FirmDashboard;
