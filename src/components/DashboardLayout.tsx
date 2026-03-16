import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileSpreadsheet,
  FileText,
  CreditCard,
  Shield,
  Bell,
  Bot,
  Settings,
  ChevronLeft,
  Scale,
  Menu,
  X,
  LogOut,
  HelpCircle,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const navItems: Record<string, { path: string; label: string; material?: string; icon?: any }[]> = {
  super_admin: [
    { path: "/super-admin/dashboard", label: "Dashboard", material: "dashboard" },
    { path: "/super-admin/tenants", label: "Tenants", material: "corporate_fare" },
    { path: "/super-admin/subscriptions", label: "Subscriptions", material: "payments" },
    { path: "/super-admin/revenue", label: "Revenue", material: "account_balance_wallet" },
    { path: "/super-admin/users", label: "System Users", material: "group" },
    { path: "/super-admin/settings", label: "Settings", material: "settings" },
    { path: "/super-admin/help", label: "Help Center", material: "help" },
  ],
  admin: [
    { path: "/dashboard", label: "Dashboard", material: "dashboard" },
    { path: "/clients", label: "Clients", material: "group" },
    { path: "/cases", label: "Cases", material: "work" },
    { path: "/hearings", label: "Hearings", material: "balance" },
    { path: "/accounting", label: "Accounting", material: "account_balance" },
    { path: "/documents", label: "Documents", material: "description" },
    { path: "/tasks", label: "Tasks", material: "task_alt" },
    { path: "/billing", label: "Billing", material: "credit_card" },
  ],
  staff: [
    { path: "/dashboard", label: "Dashboard", material: "dashboard" },
    { path: "/clients", label: "Clients", material: "group" },
    { path: "/cases", label: "Cases", material: "work" },
    { path: "/hearings", label: "Hearings", material: "balance" },
    { path: "/documents", label: "Documents", material: "description" },
    { path: "/tasks", label: "Tasks", material: "task_alt" },
  ],
  client: [
    { path: "/client-portal", label: "Portal Home", material: "dashboard" },
    { path: "/client-portal/cases", label: "My Cases", material: "work" },
    { path: "/client-portal/hearings", label: "My Hearings", material: "balance" },
    { path: "/client-portal/documents", label: "Documents", material: "description" },
    { path: "/client-portal/notifications", label: "Alerts", material: "notifications" },
  ]
};

import { Building2, TrendingUp } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { signOut, user, role, tenantId } = useAuth();

  const { data: tenant } = useQuery({
    queryKey: ["tenant-status", tenantId],
    queryFn: async () => {
      if (!tenantId) return null;
      const { data } = await supabase
        .from("tenants")
        .select("trial_end_date, plan")
        .eq("id", tenantId)
        .single();
      return data;
    },
    enabled: !!tenantId,
  });

  const isTrialExpired = tenant?.trial_end_date ? new Date(tenant.trial_end_date) < new Date() : false;

  const currentNav = navItems[role as keyof typeof navItems] || navItems.staff;

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile nav is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile top bar */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 bg-sidebar text-sidebar-foreground px-4 py-3 border-b border-sidebar-border">
          <button onClick={() => setMobileOpen(true)} className="p-1">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
            <Scale className="h-4 w-4 text-sidebar-primary-foreground" />
          </div>
          <h1 className="font-display text-base font-bold truncate">SoluGrow</h1>
        </header>
      )}

      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen bg-sidebar text-sidebar-foreground transition-all duration-300 flex flex-col ${
          isMobile
            ? `w-[280px] ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`
            : collapsed ? "w-[68px]" : "w-[260px]"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary">
            <span className="material-symbols-outlined text-white text-xl">gavel</span>
          </div>
          {(!collapsed || isMobile) && (
            <div className="overflow-hidden flex-1">
              <h1 className="text-sidebar-foreground text-lg font-bold leading-none truncate">
                LegalSuite
              </h1>
              <p className="text-[11px] text-sidebar-foreground/60 font-medium truncate mt-0.5">Firm Management</p>
            </div>
          )}
          {isMobile && (
            <button onClick={() => setMobileOpen(false)} className="p-1 ml-auto">
              <X className="h-5 w-5 text-sidebar-foreground/70" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {currentNav.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
                title={collapsed && !isMobile ? item.label : undefined}
              >
                {item.material ? (
                  <span className={`material-symbols-outlined text-[20px] shrink-0 ${isActive ? "text-sidebar-primary" : ""}`}>
                    {item.material}
                  </span>
                ) : (
                  <item.icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? "text-sidebar-primary" : ""}`} />
                )}
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User & Logout */}
        <div className="border-t border-sidebar-border px-3 py-3 space-y-2">
          {(!collapsed || isMobile) && user && (
            <p className="text-xs text-sidebar-foreground/60 truncate px-2">{user.email}</p>
          )}
          <button
            onClick={async () => { await signOut(); navigate("/auth"); }}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors w-full"
            title={collapsed && !isMobile ? "Logout" : undefined}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {(!collapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>

        {/* Collapse toggle (desktop only) */}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center border-t border-sidebar-border py-3 text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
        )}
      </aside>

      {/* Main */}
      <main
        className={`flex-1 transition-all duration-300 ${
          isMobile ? "ml-0 pt-14" : collapsed ? "ml-[68px]" : "ml-[260px]"
        }`}
      >
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>

      {/* Trial Expired Overlay */}
      {isTrialExpired && role === "admin" && (
        <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-md flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-card p-10 rounded-3xl border border-primary/20 shadow-2xl">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-primary text-4xl">warning</span>
            </div>
            <h2 className="text-3xl font-black text-foreground mb-4 leading-tight">Your Trial Has Expired</h2>
            <p className="text-slate-500 mb-8 font-medium">Your 3-day free trial of LexPilot has ended. Please upgrade your plan to continue managing your firm efficiently.</p>
            <div className="flex flex-col gap-3">
              <Button asChild className="w-full py-6 rounded-xl font-black uppercase tracking-widest bg-primary text-white border-none shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
                <Link to="/billing">Upgrade Now</Link>
              </Button>
              <button onClick={() => signOut()} className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-foreground transition-colors mt-4">Log Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
