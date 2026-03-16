import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Bell, Calendar, CreditCard, FileSpreadsheet, Briefcase, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const icons: Record<string, any> = {
  hearing_reminder: Briefcase,
  gst_due: FileSpreadsheet,
  payment_due: CreditCard,
  system: Bell,
};

export default function NotificationsPage() {
  const { tenantId } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("tenant_id", tenantId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!tenantId,
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllRead = async () => {
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("tenant_id", tenantId!).eq("is_read", false);
    if (error) toast.error(error.message);
    else {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        toast.success("All marked as read");
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Notifications"
        description="Stay updated with hearing reminders, GST deadlines, and system alerts."
        actions={notifications.some(n => !n.is_read) && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCircle2 className="h-4 w-4 mr-1.5" /> Mark all read
          </Button>
        )}
      />

      <div className="space-y-3 max-w-3xl">
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="bg-card rounded-lg border border-border p-8 text-center">
            <Bell className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">You're all caught up!</p>
          </div>
        ) : notifications.map((n) => {
          const Icon = icons[n.type] || Bell;
          return (
            <div
              key={n.id}
              onClick={() => !n.is_read && markReadMutation.mutate(n.id)}
              className={`flex items-start gap-4 rounded-lg border px-5 py-4 transition-colors cursor-pointer ${
                n.is_read ? "border-border bg-card hover:bg-muted/30" : "border-primary/20 bg-primary/5 hover:bg-primary/10"
              }`}
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.is_read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${n.is_read ? "text-muted-foreground" : "text-foreground"}`}>{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(n.created_at).toLocaleDateString()}</span>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
