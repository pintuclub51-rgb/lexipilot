import DashboardLayout from "@/components/DashboardLayout";
import { 
  Search, 
  Bell, 
  Plus, 
  TrendingUp, 
  Building2,
  CreditCard,
  Users,
  LayoutDashboard
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function SuperAdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");

  const stats = [
    { label: "Total Tenants", value: "1,284", change: "12%", icon: Building2, color: "text-primary", bg: "bg-primary/10", material: "domain" },
    { label: "Active Subscriptions", value: "1,150", change: "8%", icon: CreditCard, color: "text-blue-600", bg: "bg-blue-100", material: "subscriptions" },
    { label: "Monthly Revenue", value: "$425,000", change: "15%", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100", material: "payments" },
    { label: "Total Users", value: "12,480", change: "20%", icon: Users, color: "text-violet-600", bg: "bg-violet-100", material: "groups" },
  ];

  const tenants = [
    { id: 1, name: "Hamilton & Sons LLP", domain: "hamilton-legal.com", plan: "Enterprise", users: 156, status: "Active", initials: "HS", usage: 75 },
    { id: 2, name: "Pacific Coast Accounting", domain: "pacific-tax.io", plan: "Professional", users: 42, status: "Active", initials: "PC", usage: 40 },
    { id: 3, name: "Sterling Law Group", domain: "sterling.legal", plan: "Starter", users: 8, status: "Inactive", initials: "SL", usage: 80 },
    { id: 4, name: "North Mountain Advisors", domain: "nma-cpa.com", plan: "Professional", users: 24, status: "Active", initials: "NM", usage: 65 },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-col min-w-0 font-display">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="relative max-w-md w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</span>
            <input 
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm shadow-sm outline-none" 
              placeholder="Search tenants, firms, or invoices..." 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-colors shadow-sm bg-white dark:bg-slate-900">
              <span className="material-symbols-outlined text-2xl">notifications</span>
              <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>
            <Button className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors h-10 shadow-sm border-none">
              <span className="material-symbols-outlined text-sm">add</span>
              <span>New Tenant</span>
            </Button>
          </div>
        </div>

        <div className="space-y-8">
          {/* Page Title */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h2>
            <p className="text-slate-500 text-sm">Monitor your multi-tenant legal and accounting ecosystem.</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-primary/5 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center`}>
                    <span className="material-symbols-outlined text-2xl">{stat.material}</span>
                  </div>
                  <span className="text-emerald-500 text-xs font-bold flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-xs">trending_up</span> {stat.change}
                  </span>
                </div>
                <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                <p className="text-2xl font-bold mt-1 tracking-tight text-slate-900 dark:text-white">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Tenants Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-primary/5 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-primary/5 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Recent Tenants
                <span className="bg-primary/10 text-primary text-[10px] uppercase px-2 py-0.5 rounded-full font-bold">Real-time</span>
              </h3>
              <div className="flex gap-2">
                <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <span className="material-symbols-outlined text-xl">filter_list</span>
                </button>
                <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  <span className="material-symbols-outlined text-xl">download</span>
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Firm Name</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Users</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {tenants.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                            {tenant.initials}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-none">{tenant.name}</p>
                            <p className="text-xs text-slate-500 mt-1">{tenant.domain}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          tenant.plan === 'Enterprise' ? 'bg-violet-100 text-violet-700' : 
                          tenant.plan === 'Professional' ? 'bg-blue-100 text-blue-700' : 
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {tenant.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-slate-900 dark:text-white w-8">{tenant.users}</span>
                          <div className="w-16 h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${tenant.usage}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`size-2 rounded-full ${tenant.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                          <span className={`text-xs font-semibold ${tenant.status === 'Active' ? 'text-emerald-600' : 'text-slate-500'}`}>{tenant.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 text-slate-400 hover:text-primary transition-colors">
                            <span className="material-symbols-outlined text-xl leading-none">edit</span>
                          </button>
                          <button className="p-1.5 text-slate-400 hover:text-primary transition-colors">
                            <span className="material-symbols-outlined text-xl leading-none">more_vert</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-primary/5 bg-slate-50 dark:bg-slate-800/30 flex items-center justify-between">
              <p className="text-xs text-slate-500 font-medium">Showing {tenants.length} of 1,284 tenants</p>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-primary/10 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors disabled:opacity-50 h-8">Previous</button>
                <button className="px-3 py-1 bg-white dark:bg-slate-900 border border-primary/10 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors h-8">Next</button>
              </div>
            </div>
          </div>

          {/* Footer/Help Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
            <div className="bg-gradient-to-br from-[#137fec] to-blue-600 rounded-xl p-6 text-white flex justify-between items-center shadow-lg shadow-primary/20 relative overflow-hidden group border-none">
              <div className="relative z-10">
                <h4 className="font-bold text-lg mb-1">Scale your platform</h4>
                <p className="text-white/80 text-sm max-w-xs leading-relaxed">System performance is at 99.9%. Check system logs for detailed architecture insights.</p>
                <button className="mt-4 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-xs font-bold transition-colors">View System Status</button>
              </div>
              <span className="material-symbols-outlined text-6xl opacity-20 absolute -right-4 -bottom-4 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700">rocket_launch</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-primary/5 shadow-sm">
              <h4 className="font-bold text-slate-900 dark:text-white mb-4">Quick Shortcuts</h4>
              <div className="grid grid-cols-2 gap-3">
                <a className="flex items-center gap-2 p-3 rounded-lg border border-primary/5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 group" href="#">
                  <div className="p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg leading-none">analytics</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Growth Report</span>
                </a>
                <a className="flex items-center gap-2 p-3 rounded-lg border border-primary/5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 group" href="#">
                  <div className="p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg leading-none">security</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Audit Logs</span>
                </a>
                <a className="flex items-center gap-2 p-3 rounded-lg border border-primary/5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 group" href="#">
                  <div className="p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg leading-none">support_agent</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Support Tickets</span>
                </a>
                <a className="flex items-center gap-2 p-3 rounded-lg border border-primary/5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 group" href="#">
                  <div className="p-1.5 rounded-md bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg leading-none">database</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">DB Health</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
