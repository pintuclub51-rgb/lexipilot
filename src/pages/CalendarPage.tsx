import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import PageHeader from "@/components/PageHeader";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { Scale, CheckSquare, Clock } from "lucide-react";

export default function CalendarPage() {
  const { tenantId } = useAuth();
  const [date, setDate] = useState<Date | undefined>(new Date());

  const { data: hearings = [] } = useQuery({
    queryKey: ["hearings-cal", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("hearings").select("*, cases(title)").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks-cal", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("case_tasks").select("*, cases(title)").eq("tenant_id", tenantId!);
      return data || [];
    },
    enabled: !!tenantId,
  });

  const selectedDateStr = date?.toISOString().split('T')[0];
  const dayHearings = hearings.filter(h => h.hearing_date.startsWith(selectedDateStr || ''));
  const dayTasks = tasks.filter(t => t.due_date && t.due_date.startsWith(selectedDateStr || ''));

  return (
    <DashboardLayout>
      <PageHeader 
        title="Calendar" 
        description="View your practice schedule at a glance." 
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 lg:sticky lg:top-8 h-fit">
          <div className="stat-card p-4">
            <CalendarUI
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border-0"
            />
          </div>
        </div>
        
        <div className="lg:col-span-8 space-y-6">
          <section>
            <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" /> 
              Hearings on {date?.toDateString()}
            </h2>
            {dayHearings.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No hearings scheduled for this day.</p>
            ) : (
              <div className="space-y-3">
                {dayHearings.map(h => (
                  <div key={h.id} className="stat-card flex items-center gap-4 transition-all hover:border-primary/20">
                    <div className="flex flex-col items-center justify-center h-10 w-10 rounded bg-primary/10 text-primary">
                       <Clock className="h-4 w-4" />
                       <span className="text-[10px] font-bold mt-0.5">
                         {new Date(h.hearing_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                       </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate text-foreground">{h.cases?.title || "Unnamed Case"}</h3>
                      <p className="text-xs text-muted-foreground">{h.court} • {h.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-accent" />
              Tasks Due
            </h2>
            {dayTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No tasks due for this day.</p>
            ) : (
              <div className="space-y-3">
                {dayTasks.map(t => (
                  <div key={t.id} className="stat-card flex items-center gap-4 transition-all hover:border-accent/20">
                    <div className={`h-2 w-2 rounded-full ${t.is_completed ? "bg-muted" : "bg-accent"}`} />
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-medium text-sm truncate ${t.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {t.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">{t.cases?.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
