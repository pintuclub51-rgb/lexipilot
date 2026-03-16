import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";

export default function ClientDashboard() {
  return (
    <DashboardLayout>
      <PageHeader title="Client Portal" description="Welcome to your legal dashboard." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="p-4 bg-card border rounded-xl">
            <p className="text-sm text-muted-foreground font-medium">Active Cases</p>
            <h3 className="text-2xl font-bold">0</h3>
        </div>
      </div>
    </DashboardLayout>
  );
}
