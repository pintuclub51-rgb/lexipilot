import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { Shield, Users, TrendingUp, Ban } from "lucide-react";

const adminStats = [
  { title: "Total Tenants", value: 52, icon: <Users className="h-5 w-5" />, trend: { value: "+5 this month", positive: true } },
  { title: "Active Tenants", value: 45, icon: <Shield className="h-5 w-5" /> },
  { title: "Platform Revenue", value: "₹4.8L", icon: <TrendingUp className="h-5 w-5" />, trend: { value: "+18%", positive: true } },
  { title: "Suspended", value: 2, icon: <Ban className="h-5 w-5" />, subtitle: "Payment issues" },
];

const tenants = [
  { name: "Sharma Legal Associates", plan: "Pro", clients: 28, status: "Active", revenue: "₹1,999" },
  { name: "Verma & Partners", plan: "Enterprise", clients: 64, status: "Active", revenue: "₹2,999" },
  { name: "Advocate Sunita Patel", plan: "Basic", clients: 8, status: "Active", revenue: "₹999" },
  { name: "Gupta Law Chamber", plan: "Pro", clients: 42, status: "Suspended", revenue: "₹0" },
  { name: "Meena Legal Services", plan: "Basic", clients: 12, status: "Active", revenue: "₹999" },
];

export default function AdminPage() {
  return (
    <DashboardLayout>
      <PageHeader title="Super Admin Panel" description="Platform-wide tenant management, revenue metrics, and controls." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {adminStats.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </div>

      <h2 className="font-display text-lg font-semibold mb-4">All Tenants</h2>
      <div className="bg-card rounded-lg border border-border overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Tenant</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Plan</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Clients</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Revenue</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((t, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 text-sm font-medium text-foreground">{t.name}</td>
                <td className="px-4 py-3"><span className="gold-badge">{t.plan}</span></td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{t.clients}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{t.revenue}</td>
                <td className="px-4 py-3">
                  <span className={t.status === "Active" ? "gold-badge" : "bg-destructive/10 text-destructive px-2.5 py-0.5 rounded-full text-xs font-semibold"}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
