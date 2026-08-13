import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "@/hooks/use-auth";
import {
  CalendarDays, Pill, FlaskConical, FileText, Users, Wallet, ShieldCheck, Activity,
} from "lucide-react";

type Tone = "green" | "yellow" | "blue" | "purple";

type Stat = { label: string; value: number; hint: string; tone: Tone; icon: any };

const TONE: Record<Tone, { wrap: string; chip: string; value: string; bar: string }> = {
  green: {
    wrap: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/30",
    chip: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300",
    value: "text-emerald-600 dark:text-emerald-300",
    bar: "bg-emerald-500",
  },
  yellow: {
    wrap: "from-amber-400/20 to-amber-400/5 border-amber-400/40",
    chip: "bg-amber-400/25 text-amber-600 dark:text-amber-300",
    value: "text-amber-600 dark:text-amber-300",
    bar: "bg-amber-400",
  },
  blue: {
    wrap: "from-sky-500/15 to-sky-500/5 border-sky-500/30",
    chip: "bg-sky-500/20 text-sky-600 dark:text-sky-300",
    value: "text-sky-600 dark:text-sky-300",
    bar: "bg-sky-500",
  },
  purple: {
    wrap: "from-violet-500/15 to-violet-500/5 border-violet-500/30",
    chip: "bg-violet-500/20 text-violet-600 dark:text-violet-300",
    value: "text-violet-600 dark:text-violet-300",
    bar: "bg-violet-500",
  },
};

async function countOf(
  table: any,
  build: (q: any) => any = (q) => q,
): Promise<number> {
  try {
    const { count } = await build(supabase.from(table).select("id", { head: true, count: "exact" }));
    return count ?? 0;
  } catch {
    return 0;
  }
}

/** Colourful, role-aware key numbers shown at the top of every dashboard. */
export function DashboardStats({ role, userId }: { role: AppRole | null; userId: string | null }) {
  const [stats, setStats] = useState<Stat[] | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const now = new Date().toISOString();
      let next: Stat[] = [];

      if (role === "platform_admin") {
        const [providers, pending, bookings, paid] = await Promise.all([
          countOf("providers"),
          countOf("providers", (q) => q.eq("verification_status", "pending")),
          countOf("bookings"),
          countOf("payments", (q) => q.eq("status", "success")),
        ]);
        next = [
          { label: "Providers", value: providers, hint: "Registered practitioners", tone: "blue", icon: Users },
          { label: "Awaiting vetting", value: pending, hint: "In the verification queue", tone: "yellow", icon: ShieldCheck },
          { label: "Consultations", value: bookings, hint: "All time", tone: "green", icon: CalendarDays },
          { label: "Settled payments", value: paid, hint: "Successful transactions", tone: "purple", icon: Wallet },
        ];
      } else if (role === "doctor" || role === "nurse" || role === "hospital_admin") {
        const [upcoming, requests, slots, rx] = await Promise.all([
          countOf("bookings", (q) => q.eq("provider_id", userId).gte("scheduled_at", now)),
          countOf("bookings", (q) => q.eq("provider_id", userId).eq("status", "requested")),
          countOf("provider_availability", (q) => q.eq("provider_id", userId).eq("active", true)),
          countOf("prescriptions", (q) => q.eq("provider_user_id", userId)),
        ]);
        next = [
          { label: "Upcoming consults", value: upcoming, hint: "Scheduled ahead", tone: "blue", icon: CalendarDays },
          { label: "New requests", value: requests, hint: "Waiting for your response", tone: "yellow", icon: Activity },
          { label: "Active slots", value: slots, hint: "Weekly availability", tone: "green", icon: CalendarDays },
          { label: "Prescriptions issued", value: rx, hint: "All time", tone: "purple", icon: Pill },
        ];
      } else if (role === "pharmacy_admin") {
        const [pending, done, stock, low] = await Promise.all([
          countOf("pharmacy_orders", (q) => q.in("status", ["pending", "accepted", "dispatched"])),
          countOf("pharmacy_orders", (q) => q.eq("status", "delivered")),
          countOf("inventory_items", (q) => q.eq("owner_user_id", userId)),
          countOf("inventory_items", (q) => q.eq("owner_user_id", userId).lte("stock", 5)),
        ]);
        next = [
          { label: "Open orders", value: pending, hint: "To fulfil", tone: "yellow", icon: Pill },
          { label: "Delivered", value: done, hint: "Completed orders", tone: "green", icon: ShieldCheck },
          { label: "Inventory lines", value: stock, hint: "Items on your shelf", tone: "blue", icon: FileText },
          { label: "Low stock", value: low, hint: "At or below 5 units", tone: "purple", icon: Activity },
        ];
      } else if (role === "lab_admin") {
        const [open, collected, done, all] = await Promise.all([
          countOf("lab_orders", (q) => q.eq("status", "ordered")),
          countOf("lab_orders", (q) => q.eq("status", "accepted")),
          countOf("lab_orders", (q) => q.eq("status", "completed")),
          countOf("lab_orders"),
        ]);
        next = [
          { label: "New orders", value: open, hint: "Awaiting acceptance", tone: "yellow", icon: FlaskConical },
          { label: "In progress", value: collected, hint: "Samples in the lab", tone: "blue", icon: Activity },
          { label: "Results published", value: done, hint: "Completed tests", tone: "green", icon: ShieldCheck },
          { label: "Total orders", value: all, hint: "All time", tone: "purple", icon: FileText },
        ];
      } else if (role === "hmo_admin") {
        const [submitted, approved, rejected, all] = await Promise.all([
          countOf("hmo_claims", (q) => q.eq("status", "submitted")),
          countOf("hmo_claims", (q) => q.eq("status", "approved")),
          countOf("hmo_claims", (q) => q.eq("status", "rejected")),
          countOf("hmo_claims"),
        ]);
        next = [
          { label: "Pending claims", value: submitted, hint: "Awaiting adjudication", tone: "yellow", icon: FileText },
          { label: "Approved", value: approved, hint: "Cleared for payment", tone: "green", icon: ShieldCheck },
          { label: "Rejected", value: rejected, hint: "Declined claims", tone: "purple", icon: Activity },
          { label: "Total claims", value: all, hint: "All time", tone: "blue", icon: FileText },
        ];
      } else {
        const [upcoming, past, rx, records] = await Promise.all([
          countOf("bookings", (q) => q.gte("scheduled_at", now)),
          countOf("bookings", (q) => q.lt("scheduled_at", now)),
          countOf("prescriptions", (q) => q.eq("patient_user_id", userId)),
          countOf("ehr_records"),
        ]);
        next = [
          { label: "Upcoming visits", value: upcoming, hint: "Booked consultations", tone: "blue", icon: CalendarDays },
          { label: "Past visits", value: past, hint: "Completed consultations", tone: "green", icon: ShieldCheck },
          { label: "Prescriptions", value: rx, hint: "Issued to you", tone: "purple", icon: Pill },
          { label: "Health records", value: records, hint: "In your secure file", tone: "yellow", icon: FileText },
        ];
      }

      if (!cancelled) setStats(next);
    })();
    return () => { cancelled = true; };
  }, [role, userId]);

  const items = stats ?? [
    { label: "Loading", value: 0, hint: "Fetching your numbers", tone: "blue" as Tone, icon: Activity },
    { label: "Loading", value: 0, hint: "Fetching your numbers", tone: "green" as Tone, icon: Activity },
    { label: "Loading", value: 0, hint: "Fetching your numbers", tone: "yellow" as Tone, icon: Activity },
    { label: "Loading", value: 0, hint: "Fetching your numbers", tone: "purple" as Tone, icon: Activity },
  ];
  const max = Math.max(1, ...items.map((s) => s.value));

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {items.map((s, i) => {
        const tone = TONE[s.tone];
        return (
          <div
            key={`${s.label}-${i}`}
            className={`rounded-2xl border bg-gradient-to-br p-4 sm:p-5 shadow-soft ${tone.wrap}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">{s.label}</span>
              <span className={`h-8 w-8 rounded-xl grid place-items-center ${tone.chip}`}>
                <s.icon className="h-4 w-4" />
              </span>
            </div>
            <div className={`mt-2 text-3xl font-extrabold tabular-nums ${tone.value}`}>
              {stats ? s.value.toLocaleString() : "—"}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">{s.hint}</p>
            <div className="mt-3 h-1.5 rounded-full bg-foreground/10 overflow-hidden">
              <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${Math.round((s.value / max) * 100)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
