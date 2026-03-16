import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Building2, Palette, Shield, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function SettingsPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", contact_email: "", contact_phone: "", address: "" });

  const { data: tenant, isLoading } = useQuery({
    queryKey: ["tenant", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase.from("tenants").select("*").eq("id", tenantId!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!tenantId,
  });

  useEffect(() => {
    if (tenant) {
      setForm({
        name: tenant.name,
        contact_email: tenant.contact_email || "",
        contact_phone: tenant.contact_phone || "",
        address: tenant.address || "",
      });
    }
  }, [tenant]);

  const updateMutation = useMutation({
    mutationFn: async (values: typeof form) => {
      const { error } = await supabase.from("tenants").update(values).eq("id", tenantId!);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenant"] });
      toast.success("Firm profile updated!");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <DashboardLayout>
      <PageHeader title="Settings" description="Manage your firm profile, branding, and preferences." />

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading settings...</p>
      ) : (
        <div className="max-w-2xl space-y-8">
          {/* Firm Profile */}
          <section className="stat-card space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold">Firm Profile</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Firm Name</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Contact Email</label>
                <Input value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone</label>
                <Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Address</label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
            </div>
            <Button size="sm" onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}>
              <Save className="h-4 w-4 mr-1.5" /> {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </section>

          {/* Branding */}
          <section className="stat-card space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Palette className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold">White-Label Branding</h2>
            </div>
            <p className="text-sm text-muted-foreground">Customize your client-facing portal with your firm's branding. (Pro Feature)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 opacity-70 pointer-events-none">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Primary Color</label><Input type="color" defaultValue="#6B2639" className="h-10 w-20" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Logo URL</label><Input placeholder="https://..." /></div>
            </div>
            <Button variant="outline" size="sm" disabled>Upgrade to Pro</Button>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
