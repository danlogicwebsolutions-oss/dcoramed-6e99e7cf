import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { Ln as Clock, S as TrendingUp, s as Wallet, yr as Banknote } from "../_libs/lucide-react.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/earnings-B_oWVPP0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Earnings() {
	const { user } = useAuth();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("payments").select("id, amount_ngn, provider_amount_ngn, platform_amount_ngn, status, paid_at, created_at").order("created_at", { ascending: false }).limit(50);
			if (!cancelled) {
				setRows(data ?? []);
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	const paid = rows.filter((r) => ["success", "successful"].includes(String(r.status).toLowerCase()));
	const gross = paid.reduce((s, r) => s + Number(r.provider_amount_ngn ?? 0), 0);
	const pending = rows.filter((r) => r.status !== "success").reduce((s, r) => s + Number(r.provider_amount_ngn ?? 0), 0);
	const byMonth = /* @__PURE__ */ new Map();
	for (const r of paid) {
		const key = new Date(r.paid_at ?? r.created_at).toLocaleDateString(void 0, {
			month: "long",
			year: "numeric"
		});
		byMonth.set(key, (byMonth.get(key) ?? 0) + Number(r.provider_amount_ngn ?? 0));
	}
	const months = [...byMonth.entries()];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Wallet,
		eyebrow: "Business",
		title: "Earnings & Payouts",
		description: "Automated Paystack split payouts settle directly to your verified NUBAN account after every successful consultation.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: TrendingUp,
						label: "Lifetime Earnings",
						value: `₦${gross.toLocaleString()}`,
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Clock,
						label: "Pending Settlement",
						value: `₦${pending.toLocaleString()}`,
						tone: "accent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: Banknote,
						label: "Successful Payments",
						value: String(paid.length),
						tone: "primary"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-border/40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-semibold text-primary",
						children: "Payout history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Payouts are automatic — your share of every successful payment is split by Paystack straight to your verified NUBAN account, so there is no manual withdrawal step."
					})]
				}), months.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 text-sm text-muted-foreground",
					children: "No payouts settled yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border/40",
					children: months.map(([month, total]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-3 flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: month
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-primary",
							children: ["₦", total.toLocaleString()]
						})]
					}, month))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-4 border-b border-border/40 font-semibold text-primary",
					children: "Recent settlements"
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 text-sm text-muted-foreground",
					children: "Loading…"
				}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					icon: Wallet,
					title: "No settlements yet",
					description: "Once patients pay for consultations, your provider share appears here in real time."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border/40",
					children: rows.slice(0, 12).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-3 flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-medium text-primary",
							children: ["₦", Number(r.provider_amount_ngn ?? 0).toLocaleString()]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: new Date(r.paid_at ?? r.created_at).toLocaleString()
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[11px] uppercase tracking-widest font-semibold px-2 py-1 rounded-md ${["success", "successful"].includes(String(r.status).toLowerCase()) ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`,
							children: r.status
						})]
					}, r.id))
				})]
			})
		]
	});
}
function StatCard({ icon: Icon, label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${tone === "primary" ? "bg-primary/10 text-primary" : "bg-accent/15 text-accent"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] uppercase tracking-widest text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-2xl font-bold text-primary mt-1",
				children: value
			})
		]
	});
}
//#endregion
export { Earnings as component };
