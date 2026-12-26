import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics.functions-CzLZQBMk.js
function dayKey(d) {
	return d.toISOString().slice(0, 10);
}
async function computePlatformAnalytics(db) {
	const [{ data: bookings }, { data: payments }, { data: providers }, { count: patientCount }] = await Promise.all([
		db.from("bookings").select("id, payment_status, status, scheduled_at, created_at, session_fee_kobo, platform_commission_kobo, provider_share_kobo"),
		db.from("payments").select("amount_ngn, status, paid_at, created_at"),
		db.from("providers").select("id, verification_status"),
		db.from("patients").select("id", {
			count: "exact",
			head: true
		})
	]);
	const bk = bookings ?? [];
	const pay = payments ?? [];
	const prov = providers ?? [];
	const now = /* @__PURE__ */ new Date();
	const today = dayKey(now);
	const paidBookings = bk.filter((b) => b.payment_status === "successful");
	const grossKobo = paidBookings.reduce((s, b) => s + (b.session_fee_kobo ?? 0), 0);
	const platformKobo = paidBookings.reduce((s, b) => s + (b.platform_commission_kobo ?? 0), 0);
	const providerKobo = paidBookings.reduce((s, b) => s + (b.provider_share_kobo ?? 0), 0);
	const days = [];
	for (let i = 6; i >= 0; i--) {
		const d = new Date(now);
		d.setDate(d.getDate() - i);
		days.push(dayKey(d));
	}
	const recent = days.map((day) => ({
		day,
		bookings: bk.filter((b) => (b.created_at ?? "").slice(0, 10) === day).length,
		grossNgn: pay.filter((p) => p.status === "successful" && (p.paid_at ?? p.created_at ?? "").slice(0, 10) === day).reduce((s, p) => s + Number(p.amount_ngn ?? 0), 0)
	}));
	return {
		bookings: {
			total: bk.length,
			paid: paidBookings.length,
			pending: bk.filter((b) => b.payment_status === "pending").length,
			upcoming: bk.filter((b) => b.scheduled_at && new Date(b.scheduled_at) > now).length,
			today: bk.filter((b) => (b.scheduled_at ?? "").slice(0, 10) === today).length
		},
		revenue: {
			grossNgn: Math.round(grossKobo / 100),
			platformNgn: Math.round(platformKobo / 100),
			providerNgn: Math.round(providerKobo / 100)
		},
		providers: {
			total: prov.length,
			active: prov.filter((p) => p.verification_status === "active").length,
			pending: prov.filter((p) => p.verification_status === "pending").length
		},
		patients: patientCount ?? 0,
		recent
	};
}
async function computeAdminReport(db, range) {
	const fromIso = `${range.from}T00:00:00.000Z`;
	const toIso = `${range.to}T23:59:59.999Z`;
	const [{ data: bookings }, { data: payments }, { data: providers }] = await Promise.all([
		db.from("bookings").select("id, provider_id, status, payment_status, created_at, session_fee_kobo, platform_commission_kobo, provider_share_kobo").gte("created_at", fromIso).lte("created_at", toIso),
		db.from("payments").select("amount_ngn, status, channel, paid_at, created_at").gte("created_at", fromIso).lte("created_at", toIso),
		db.from("providers").select("id, full_name")
	]);
	const bk = bookings ?? [];
	const pay = payments ?? [];
	const nameOf = new Map((providers ?? []).map((p) => [p.id, p.full_name]));
	const tally = (rows, key) => {
		const m = /* @__PURE__ */ new Map();
		for (const r of rows) m.set(r[key] ?? "unknown", (m.get(r[key] ?? "unknown") ?? 0) + 1);
		return [...m.entries()].map(([status, count]) => ({
			status,
			count
		})).sort((a, b) => b.count - a.count);
	};
	const days = [];
	for (let d = new Date(fromIso); d <= new Date(toIso); d.setDate(d.getDate() + 1)) days.push(dayKey(d));
	const isPaid = (b) => b.payment_status === "successful" || b.payment_status === "paid";
	const daily = days.map((day) => {
		const rows = bk.filter((b) => (b.created_at ?? "").slice(0, 10) === day);
		return {
			day,
			bookings: rows.length,
			completed: rows.filter((b) => b.status === "completed").length,
			grossNgn: Math.round(rows.filter(isPaid).reduce((s, b) => s + (b.session_fee_kobo ?? 0), 0) / 100)
		};
	});
	const doctorMap = /* @__PURE__ */ new Map();
	for (const b of bk) {
		const id = b.provider_id;
		const row = doctorMap.get(id) ?? {
			providerId: id,
			name: nameOf.get(id) ?? "Unknown provider",
			bookings: 0,
			completed: 0,
			cancelled: 0,
			paid: 0,
			grossNgn: 0,
			payoutNgn: 0
		};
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
	const settleBy = (key) => {
		const m = /* @__PURE__ */ new Map();
		for (const p of pay) {
			const k = p[key] ?? "unknown";
			const cur = m.get(k) ?? {
				count: 0,
				amountNgn: 0
			};
			cur.count += 1;
			cur.amountNgn += Number(p.amount_ngn ?? 0);
			m.set(k, cur);
		}
		return [...m.entries()].map(([k, v]) => ({
			[key]: k,
			...v
		}));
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
			successRate: pay.length ? Math.round(successful.length / pay.length * 100) : 0
		}
	};
}
/**
* Platform-wide booking / earnings analytics. Admin-only: the caller's
* platform_admin role is verified with their own RLS-scoped client before
* any privileged aggregation runs.
*/
var getPlatformAnalytics_createServerFn_handler = createServerRpc({
	id: "e128828feb6dff2ce5f26fd841cc5c53621d6cdfb9b8f0a16f439736d0cd76de",
	name: "getPlatformAnalytics",
	filename: "src/lib/analytics.functions.ts"
}, (opts) => getPlatformAnalytics.__executeServer(opts));
var getPlatformAnalytics = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getPlatformAnalytics_createServerFn_handler, async ({ context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Forbidden");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	return computePlatformAnalytics(supabaseAdmin);
});
var getAdminReport_createServerFn_handler = createServerRpc({
	id: "3ade6318a44c3e0c68340fc6c9ad88a8c7b032b23fb0645d2325367fd6fd7d97",
	name: "getAdminReport",
	filename: "src/lib/analytics.functions.ts"
}, (opts) => getAdminReport.__executeServer(opts));
var getAdminReport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => {
	const ok = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
	if (!ok(data?.from) || !ok(data?.to)) throw new Error("Invalid date range");
	return {
		from: data.from,
		to: data.to
	};
}).handler(getAdminReport_createServerFn_handler, async ({ data, context }) => {
	const { data: adminRow } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
	if (!adminRow) throw new Error("Forbidden");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { computeAdminReport } = await import("./analytics.server-C4yXOdpk.mjs");
	return computeAdminReport(supabaseAdmin, data);
});
//#endregion
export { getAdminReport_createServerFn_handler, getPlatformAnalytics_createServerFn_handler, computePlatformAnalytics as n, computeAdminReport as t };
