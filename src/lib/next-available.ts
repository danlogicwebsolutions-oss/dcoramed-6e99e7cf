/**
 * Directory availability helpers: turn a provider's weekly availability rows
 * into a human-readable "next available consultation" preview so patients can
 * see who can see them soonest before committing to a provider.
 */
export type AvailabilityRow = {
  provider_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
};

export type NextAvailable = {
  iso: string;
  date: string; // yyyy-mm-dd, local
  label: string; // e.g. "Today · 14:30"
  time: string;
};

const DAY_LABEL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function localDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Weekly pattern summary, e.g. "Mon, Wed, Fri". */
export function weeklyDays(rows: AvailabilityRow[]): string[] {
  const days = [...new Set(rows.map((r) => r.day_of_week))].sort((a, b) => a - b);
  return days.map((d) => DAY_LABEL[d] ?? "");
}

/**
 * First bookable slot from `now` within `horizonDays`, skipping slots already
 * booked (`taken`, ISO strings) and slots inside a blackout window.
 */
export function findNextAvailable(
  rows: AvailabilityRow[],
  taken: Set<string>,
  blackouts: { starts_at: string; ends_at: string }[] = [],
  now: Date = new Date(),
  horizonDays = 14,
): NextAvailable | null {
  if (rows.length === 0) return null;
  const blocked = blackouts.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()] as const);

  for (let offset = 0; offset < horizonDays; offset++) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    day.setHours(0, 0, 0, 0);
    const dow = day.getDay();
    for (const r of rows.filter((x) => x.day_of_week === dow)) {
      const [sh, sm] = r.start_time.split(":").map(Number);
      const [eh, em] = r.end_time.split(":").map(Number);
      const start = new Date(day); start.setHours(sh ?? 0, sm ?? 0, 0, 0);
      const end = new Date(day); end.setHours(eh ?? 0, em ?? 0, 0, 0);
      const step = (r.slot_minutes || 30) * 60000;
      for (let t = new Date(start); t < end; t = new Date(t.getTime() + step)) {
        if (t <= now) continue;
        const iso = t.toISOString();
        if (taken.has(iso)) continue;
        if (blocked.some(([s, e]) => t.getTime() < e && t.getTime() + step > s)) continue;
        const isToday = offset === 0;
        const isTomorrow = offset === 1;
        const time = t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const dayLabel = isToday ? "Today" : isTomorrow ? "Tomorrow" : t.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });
        return { iso, date: localDateStr(t), label: `${dayLabel} · ${time}`, time };
      }
    }
  }
  return null;
}
