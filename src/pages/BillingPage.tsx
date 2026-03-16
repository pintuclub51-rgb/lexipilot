import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { CreditCard, TrendingUp, Users, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function BillingPage() {
  const { tenantId } = useAuth();

  const { data: subscription } = useQuery({
    queryKey: ["subscription", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*, plans(*)")
        .eq("tenant_id", tenantId!)
        .eq("status", "active")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!tenantId,
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const { data } = await supabase.from("plans").select("*").eq("is_active", true).order("price_inr", { ascending: true });
      return data || [];
    },
  });

  const billingStats = [
    { title: "Current Plan", value: subscription?.plans?.name || "Free Trial", icon: <CreditCard className="h-5 w-5" />, subtitle: subscription ? `Renews on ${new Date(subscription.ends_at!).toLocaleDateString()}` : "Upgrade for more features" },
    { title: "Storage Used", value: "0.2 / 5 GB", icon: <TrendingUp className="h-5 w-5" />, trend: { value: "4% used", positive: true } },
    { title: "Active Cases", value: "8 / 10", icon: <Briefcase className="h-5 w-5" />, trend: { value: "Near limit", positive: false } }, // Mocked based on plan
    { title: "Payment Status", value: subscription?.status === "active" ? "Paid" : "Review", icon: <CheckCircle2 className="h-5 w-5" />, subtitle: "All invoices cleared" },
  ];

  return (
    <DashboardLayout>
      <PageHeader title="Billing & Subscriptions" description="Manage plans, payments, and subscription lifecycle." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in">
        {billingStats.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </div>

      <h2 className="font-display text-lg font-semibold mb-4">Choose Your Plan</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.length === 0 ? (
            Array(3).fill(0).map((_, i) => <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />)
        ) : plans.map((plan, i) => (
          <div
            key={plan.id}
            className={`stat-card p-6 space-y-4 transition-all relative ${
              plan.tier === "pro"
                ? "border-primary bg-primary/5 shadow-lg ring-1 ring-primary/20"
                : "border-border bg-card"
            }`}
          >
            {plan.tier === "pro" && <span className="gold-badge absolute -top-2.5 right-4">Most Popular</span>}
            <h3 className="font-display text-xl font-bold text-foreground capitalize">{plan.name}</h3>
            <p className="text-2xl font-bold text-foreground">₹{plan.price_inr}<span className="text-sm font-normal text-muted-foreground">/month</span></p>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> {plan.max_clients ? `${plan.max_clients} Clients` : "Unlimited Clients"}</li>
              <li className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> {plan.max_cases ? `${plan.max_cases} Active Cases` : "Unlimited Cases"}</li>
              <li className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> {plan.storage_gb} GB Cloud Storage</li>
              {plan.tier !== "basic" && <li className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> AI Legal Assistant</li>}
            </ul>
            <Button 
                variant={subscription?.plan_id === plan.id ? "outline" : "default"} 
                className="w-full"
                onClick={() => toast.info("Payment integration coming soon!")}
                disabled={subscription?.plan_id === plan.id}
            >
              {subscription?.plan_id === plan.id ? "Current Plan" : "Upgrade Now"}
            </Button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

import { Briefcase } from "lucide-react";
