import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageShell, EmptyState } from "@/components/page-shell";
import { MessageSquare } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/messages")({
  head: () => ({ meta: [{ title: "Messages — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Messages,
});

function Messages() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("bookings")
        .select("id, status, scheduled_at, patient_id, provider_id, profiles!bookings_patient_id_fkey(full_name)")
        .order("scheduled_at", { ascending: false })
        .limit(30);
      if (!cancelled) { setThreads(data ?? []); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  return (
    <PageShell
      icon={MessageSquare}
      eyebrow="Communication"
      title="Messages"
      description="Every conversation is encrypted end-to-end inside its consultation room. Open a booking below to continue chatting."
    >
      {loading ? (
        <div className="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">Loading…</div>
      ) : threads.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No conversations yet" description="Chat threads appear here as soon as you have an appointment on the calendar." />
      ) : (
        <div className="glass-panel rounded-2xl divide-y divide-border/40 overflow-hidden">
          {threads.map((t) => (
            <Link key={t.id} to="/consult/$bookingId" params={{ bookingId: t.id }} search={{ reference: undefined, trxref: undefined }} className="flex items-center justify-between px-5 py-4 hover:bg-accent/5 transition-colors">
              <div>
                <div className="font-medium text-primary">Consultation · {t.status}</div>
                <div className="text-xs text-muted-foreground">{t.scheduled_at ? new Date(t.scheduled_at).toLocaleString() : "Unscheduled"}</div>
              </div>
              <span className="text-[11px] uppercase tracking-widest text-accent font-semibold">Open room →</span>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}