/**
 * Server-only aggregation helpers for the admin analytics panel.
 * Kept out of the *.functions.ts wrapper so the server-fn splitter cannot
 * strip these declarations away from the handler.
 */

export type PlatformAnalytics = {
  bookings: { total: number; paid: number; pending: number; upcoming: number; today: number };
  revenue: { grossNgn: number; platformNgn: number; providerNgn: number };
  providers: { total: number; active: number; pending: number };
  patients: number;
  recent: Array<{ day: string; bookings: number; grossNgn: number }>;
};

type Db = { from: (t: string) => any };

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function computePlatformAnalytics(db: Db): Promise<PlatformAnalytics> {
  const [{ data: bookings }, { data: payments }, { data: providers }, { count: patientCount }] =
    await Promise.all([
      db.from("bookings").select("id, payment_status, status, scheduled_at, created_at, session_fee_kobo, platform_commission_kobo, provider_share_kobo"),
      db.from("payments").select("amount_ngn, status, paid_at, created_at"),
      db.from("providers").select("id, verification_status"),
      db.from("patients").select("id", { count: "exact", head: true }),
    ]);

  const bk = (bookings ?? []) as any[];
  const pay = (payments ?? []) as any[];
  const prov = (providers ?? []) as any[];

  const now = new Date();
  const today = dayKey(now);

  const paidBookings = bk.filter((b) => b.payment_status === "successful");
  const grossKobo = paidBookings.reduce((s, b) => s + (b.session_fee_kobo ?? 0), 0);
  const platformKobo = paidBookings.reduce((s, b) => s + (b.platform_commission_kobo ?? 0), 0);
  const providerKobo = paidBookings.reduce((s, b) => s + (b.provider_share_kobo ?? 0), 0);

  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(dayKey(d));
  }

  const recent = days.map((day) => ({
    day,
    bookings: bk.filter((b) => (b.created_at ?? "").slice(0, 10) === day).length,
    grossNgn: pay
      .filter((p) => p.status === "successful" && ((p.paid_at ?? p.created_at) ?? "").slice(0, 10) === day)
      .reduce((s, p) => s + Number(p.amount_ngn ?? 0), 0),
  }));

  return {
    bookings: {
      total: bk.length,
      paid: paidBookings.length,
      pending: bk.filter((b) => b.payment_status === "pending").length,
      upcoming: bk.filter((b) => b.scheduled_at && new Date(b.scheduled_at) > now).length,
      today: bk.filter((b) => (b.scheduled_at ?? "").slice(0, 10) === today).length,
    },
    revenue: {
      grossNgn: Math.round(grossKobo / 100),
      platformNgn: Math.round(platformKobo / 100),
      providerNgn: Math.round(providerKobo / 100),
    },
    providers: {
      total: prov.length,
      active: prov.filter((p) => p.verification_status === "active").length,
      pending: prov.filter((p) => p.verification_status === "pending").length,
    },
    patients: patientCount ?? 0,
    recent,
  };
}

/* ------------------------------------------------------------------ */
/* Date-ranged admin report: bookings by status, doctor performance,   */
/* and Paystack settlement outcomes.                                   */
/* ------------------------------------------------------------------ */

export type AdminReport = {
  range: { from: string; to: string };
  byStatus: Array<{ status: string; count: number }>;
  byPaymentStatus: Array<{ status: string; count: number }>;
  daily: Array<{ day: string; bookings: number; completed: number; grossNgn: number }>;
  doctors: Array<{
    providerId: string;
    name: string;
    bookings: number;
    completed: number;
    cancelled: number;
    paid: number;
    grossNgn: number;
    payoutNgn: number;
  }>;
  settlements: {
    byStatus: Array<{ status: string; count: number; amountNgn: number }>;
    byChannel: Array<{ channel: string; count: number; amountNgn: number }>;
    totalNgn: number;
    successRate: number;
  };
};

export async function computeAdminReport(
  db: Db,
  range: { from: string; to: string },
): Promise<AdminReport> {
  const fromIso = `${range.from}T00:00:00.000Z`;
  const toIso = `${range.to}T23:59:59.999Z`;

  const [{ data: bookings }, { data: payments }, { data: providers }] = await Promise.all([
    db
      .from("bookings")
      .select("id, provider_id, status, payment_status, created_at, session_fee_kobo, platform_commission_kobo, provider_share_kobo")
      .gte("created_at", fromIso)
      .lte("created_at", toIso),
    db
      .from("payments")
      .select("amount_ngn, status, channel, paid_at, created_at")
      .gte("created_at", fromIso)
      .lte("created_at", toIso),
    db.from("providers").select("id, full_name"),
  ]);

  const bk = (bookings ?? []) as any[];
  const pay = (payments ?? []) as any[];
  const nameOf = new Map<string, string>(((providers ?? []) as any[]).map((p) => [p.id, p.full_name]));

  const tally = (rows: any[], key: string) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r[key] ?? "unknown", (m.get(r[key] ?? "unknown") ?? 0) + 1);
    return [...m.entries()].map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count);
  };

  const days: string[] = [];
  for (let d = new Date(fromIso); d <= new Date(toIso); d.setDate(d.getDate() + 1)) days.push(dayKey(d));

  const isPaid = (b: any) => b.payment_status === "successful" || b.payment_status === "paid";

  const daily = days.map((day) => {
    const rows = bk.filter((b) => (b.created_at ?? "").slice(0, 10) === day);
    return {
      day,
      bookings: rows.length,
      completed: rows.filter((b) => b.status === "completed").length,
      grossNgn: Math.round(rows.filter(isPaid).reduce((s, b) => s + (b.session_fee_kobo ?? 0), 0) / 100),
    };
  });

  const doctorMap = new Map<string, AdminReport["doctors"][number]>();
  for (const b of bk) {
    const id = b.provider_id as string;
    const row =
      doctorMap.get(id) ??
      { providerId: id, name: nameOf.get(id) ?? "Unknown provider", bookings: 0, completed: 0, cancelled: 0, paid: 0, grossNgn: 0, payoutNgn: 0 };
    row.bookings += 1;
    if (b.status === "completed") row.completed += 1;
    if (b.status === "cancelled") row.cancelled += 1;
    if (isPaid(b)) {
      row.paid += 1;
      row.grossNgn += Math.round((b.session_fee_kobo ?? 0) / 100);
      row.payoutNgn += Math.round((b.provider_share_kobo ?? 0) / 100);
    }
    doctorMap.set(id, row);
  }

  const settleBy = (key: "status" | "channel") => {
    const m = new Map<string, { count: number; amountNgn: number }>();
    for (const p of pay) {
      const k = (p[key] as string) ?? "unknown";
      const cur = m.get(k) ?? { count: 0, amountNgn: 0 };
      cur.count += 1;
      cur.amountNgn += Number(p.amount_ngn ?? 0);
      m.set(k, cur);
    }
    return [...m.entries()].map(([k, v]) => ({ [key]: k, ...v })) as any[];
  };

  const successful = pay.filter((p) => p.status === "successful" || p.status === "paid");

  return {
    range,
    byStatus: tally(bk, "status"),
    byPaymentStatus: tally(bk, "payment_status"),
    daily,
    doctors: [...doctorMap.values()].sort((a, b) => b.grossNgn - a.grossNgn),
    settlements: {
      byStatus: settleBy("status"),
      byChannel: settleBy("channel"),
      totalNgn: Math.round(successful.reduce((s, p) => s + Number(p.amount_ngn ?? 0), 0)),
      successRate: pay.length ? Math.round((successful.length / pay.length) * 100) : 0,
    },
  };
}
