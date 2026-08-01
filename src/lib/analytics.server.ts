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
