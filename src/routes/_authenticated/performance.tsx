import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Star, Activity, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/performance")({
  head: () => ({ meta: [{ title: "Performance & Ratings — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Performance,
});

function Performance() {
  const { user } = useAuth();
  const [ratings, setRatings] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const [{ data: r }, { data: b }] = await Promise.all([
        supabase.from("provider_ratings").select("rating, comment, created_at").eq("provider_user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("bookings").select("id, status").limit(500),
      ]);
      if (cancelled) return;
      setRatings(r ?? []);
      setBookings(b ?? []);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const avg = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0;
  const completed = bookings.filter((b) => b.status === "completed").length;
  const cancelled = bookings.filter((b) => b.status === "cancelled").length;
  const completionRate = bookings.length ? Math.round((completed / bookings.length) * 100) : 0;

  return (
    <PageShell
      icon={Activity}
      eyebrow="Practice"
      title="Performance & Ratings"
      description="How patients rate your care, and how reliably you complete the consultations booked with you."
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat icon={Star} label="Average rating" value={ratings.length ? `${avg.toFixed(1)} / 5` : "—"} />
        <Stat icon={Star} label="Ratings received" value={String(ratings.length)} />
        <Stat icon={CheckCircle2} label="Completed consults" value={String(completed)} />
        <Stat icon={XCircle} label="Completion rate" value={`${completionRate}%`} />
      </div>
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 font-semibold text-primary">Patient feedback</div>
        {ratings.length === 0 ? (
          <EmptyState icon={Star} title="No ratings yet" description="Patients can rate each completed consultation from their appointments page." />
        ) : (
          <div className="divide-y divide-border/40">
            {ratings.map((r, i) => (
              <div key={i} className="px-5 py-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-4 w-4 ${n <= r.rating ? "fill-current text-accent" : "text-muted-foreground"}`} />
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                {r.comment && <p className="text-sm mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 bg-accent/15 text-accent"><Icon className="h-5 w-5" /></div>
      <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold text-primary mt-1">{value}</div>
    </div>
  );
}