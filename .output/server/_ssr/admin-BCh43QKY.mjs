import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { i as isAuthClaimError, n as ensureValidSession, r as hardSignOut } from "./session-guard-C1wSKLgt.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { D as Stethoscope, Jn as CalendarClock, L as ShieldCheck, Mn as CircleX, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, R as ShieldAlert, W as Search, Wn as ChartColumn, Zn as Building2, d as Users, gn as ExternalLink, kt as Mail, lt as Percent, mn as Eye, on as FileText, s as Wallet, x as TrendingUp, yn as Download } from "../_libs/lucide-react.mjs";
import { n as SiteHeader, t as SiteFooter } from "./site-header-DI9Piwuu.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as getSignedFileUrl } from "./file-upload-JPws5g5E.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { t as PaymentAuditLog } from "./payment-audit-log-B5XK7mW2.mjs";
import { t as PaymentAlertBanner } from "./payment-alert-banner-OtM5G7zt.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/radix-ui__react-slider.mjs";
import { a as YAxis, c as Line, d as Pie, f as Cell, h as Legend, i as LineChart, l as CartesianGrid, m as Tooltip, n as PieChart, o as XAxis, p as ResponsiveContainer, r as BarChart, u as Bar } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BCh43QKY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Slider = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider$1, {
	ref,
	className: cn("relative flex w-full touch-none select-none items-center", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
		className: "relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full bg-primary" })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { className: "block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50" })]
}));
Slider.displayName = Slider$1.displayName;
var schema = objectType({
	providerId: stringType().uuid(),
	decision: enumType(["approved", "rejected"]),
	reason: stringType().max(500).optional()
});
/**
* Admin-only. Sends a branded provider approval / rejection email via the
* project's Lovable Emails queue. Also writes an audit row so admins can
* see the notification lifecycle.
*/
var sendProviderApprovalEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => schema.parse(d)).handler(createSsrRpc("bcd695826a501de510ac8590eadf713a8e7e4fae0b062d2227eb4bdb406c0c47"));
/**
* Platform-wide booking / earnings analytics. Admin-only: the caller's
* platform_admin role is verified with their own RLS-scoped client before
* any privileged aggregation runs.
*/
var getPlatformAnalytics = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("e128828feb6dff2ce5f26fd841cc5c53621d6cdfb9b8f0a16f439736d0cd76de"));
/** Date-ranged admin report (bookings by status, doctor performance, settlements). */
var getAdminReport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => {
	const ok = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
	if (!ok(data?.from) || !ok(data?.to)) throw new Error("Invalid date range");
	return {
		from: data.from,
		to: data.to
	};
}).handler(createSsrRpc("3ade6318a44c3e0c68340fc6c9ad88a8c7b032b23fb0645d2325367fd6fd7d97"));
var ngn$1 = (n) => `₦${n.toLocaleString("en-NG")}`;
function AdminAnalytics() {
	const fetchAnalytics = useServerFn(getPlatformAnalytics);
	const [data, setData] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	async function load() {
		setBusy(true);
		try {
			setData(await fetchAnalytics({ data: {} }));
			setError(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load analytics");
		} finally {
			setBusy(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
		const t = setInterval(load, 6e4);
		return () => clearInterval(t);
	}, []);
	const peak = Math.max(1, ...(data?.recent ?? []).map((d) => d.bookings));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4 text-blue-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-white",
						children: "Live platform analytics"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: load,
					disabled: busy,
					className: "border-white/20 bg-transparent text-slate-200 hover:bg-white/10",
					children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" })
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-rose-300",
				children: error
			}),
			!error && !data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-400",
				children: "Loading platform metrics…"
			}),
			data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: CalendarClock,
						label: "Total bookings",
						value: data.bookings.total.toString(),
						sub: `${data.bookings.paid} paid · ${data.bookings.pending} pending`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: CalendarClock,
						label: "Appointments today",
						value: data.bookings.today.toString(),
						sub: `${data.bookings.upcoming} upcoming`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Wallet,
						label: "Gross earnings",
						value: ngn$1(data.revenue.grossNgn),
						sub: `Platform ${ngn$1(data.revenue.platformNgn)} · Providers ${ngn$1(data.revenue.providerNgn)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						icon: Users,
						label: "Community",
						value: `${data.patients} patients`,
						sub: `${data.providers.active} active · ${data.providers.pending} pending providers`
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs uppercase tracking-widest text-slate-400 mb-3",
					children: "Last 7 days"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-end gap-3 h-28",
					children: data.recent.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 flex flex-col items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full rounded-t-md bg-gradient-to-t from-blue-600 to-blue-500",
							style: {
								height: `${d.bookings / peak * 88}px`,
								minHeight: 3
							},
							title: `${d.bookings} bookings · ${ngn$1(d.grossNgn)}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-slate-500",
							children: d.day.slice(5)
						})]
					}, d.day))
				})]
			})] })
		]
	});
}
function Stat({ icon: Icon, label, value, sub }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-white/10 bg-black/30 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-[11px] uppercase tracking-widest text-slate-400",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-3.5 w-3.5 text-blue-500" }),
					" ",
					label
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 text-2xl font-semibold text-white",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-xs text-slate-400",
				children: sub
			})
		]
	});
}
var ngn = (n) => `₦${n.toLocaleString("en-NG")}`;
var COLORS = [
	"#14B8A6",
	"#0EA5E9",
	"#A78BFA",
	"#F59E0B",
	"#F43F5E",
	"#22C55E"
];
function toCsv(rows) {
	if (!rows.length) return "";
	const cols = Object.keys(rows[0]);
	const esc = csvSafe;
	return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function download(name, csv) {
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
function AdminReport() {
	const fetchReport = useServerFn(getAdminReport);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [from, setFrom] = (0, import_react.useState)((/* @__PURE__ */ new Date(Date.now() - 29 * 864e5)).toISOString().slice(0, 10));
	const [to, setTo] = (0, import_react.useState)(today);
	const [data, setData] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	async function load() {
		setBusy(true);
		try {
			setData(await fetchReport({ data: {
				from,
				to
			} }));
			setError(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load report");
		} finally {
			setBusy(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-4 w-4 text-blue-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-white",
						children: "Booking, doctor & settlement report"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-[11px] uppercase tracking-widest text-slate-400",
							children: "From"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "date",
							value: from,
							max: to,
							onChange: (e) => setFrom(e.target.value),
							className: "h-9 bg-black/30 border-white/15 text-slate-100"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-[11px] uppercase tracking-widest text-slate-400",
							children: "To"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "date",
							value: to,
							min: from,
							max: today,
							onChange: (e) => setTo(e.target.value),
							className: "h-9 bg-black/30 border-white/15 text-slate-100"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: load,
							disabled: busy,
							className: "bg-blue-600 text-[#0056D2] hover:bg-blue-500",
							children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : "Apply"
						})
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-rose-300",
				children: error
			}),
			!data && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-400",
				children: "Loading report…"
			}),
			data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Bookings by status",
						onExport: () => download(`bookings-by-status_${from}_${to}.csv`, toCsv(data.byStatus)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: 220,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: data.byStatus,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "rgba(255,255,255,.08)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "status",
										stroke: "#94a3b8",
										fontSize: 11
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										stroke: "#94a3b8",
										fontSize: 11,
										allowDecimals: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "#0F172A",
										border: "1px solid rgba(255,255,255,.15)",
										borderRadius: 12,
										color: "#fff"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "count",
										radius: [
											6,
											6,
											0,
											0
										],
										fill: "#14B8A6"
									})
								]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Daily bookings & gross revenue",
						onExport: () => download(`daily_${from}_${to}.csv`, toCsv(data.daily)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: 220,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
								data: data.daily,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "rgba(255,255,255,.08)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "day",
										stroke: "#94a3b8",
										fontSize: 10,
										tickFormatter: (d) => d.slice(5)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										stroke: "#94a3b8",
										fontSize: 11,
										allowDecimals: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "#0F172A",
										border: "1px solid rgba(255,255,255,.15)",
										borderRadius: 12,
										color: "#fff"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, { wrapperStyle: {
										fontSize: 11,
										color: "#94a3b8"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "bookings",
										stroke: "#14B8A6",
										strokeWidth: 2,
										dot: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
										type: "monotone",
										dataKey: "completed",
										stroke: "#A78BFA",
										strokeWidth: 2,
										dot: false
									})
								]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: `Paystack settlements · ${data.settlements.successRate}% success · ${ngn(data.settlements.totalNgn)} settled`,
						onExport: () => download(`settlements_${from}_${to}.csv`, toCsv(data.settlements.byStatus)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: 220,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
									data: data.settlements.byStatus,
									dataKey: "count",
									nameKey: "status",
									outerRadius: 80,
									label: true,
									children: data.settlements.byStatus.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: COLORS[i % COLORS.length] }, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
									background: "#0F172A",
									border: "1px solid rgba(255,255,255,.15)",
									borderRadius: 12,
									color: "#fff"
								} }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, { wrapperStyle: {
									fontSize: 11,
									color: "#94a3b8"
								} })
							] })
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
						title: "Payment status of bookings",
						onExport: () => download(`booking-payment-status_${from}_${to}.csv`, toCsv(data.byPaymentStatus)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: 220,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: data.byPaymentStatus,
								layout: "vertical",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										strokeDasharray: "3 3",
										stroke: "rgba(255,255,255,.08)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										type: "number",
										stroke: "#94a3b8",
										fontSize: 11,
										allowDecimals: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										type: "category",
										dataKey: "status",
										stroke: "#94a3b8",
										fontSize: 11,
										width: 110
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "#0F172A",
										border: "1px solid rgba(255,255,255,.15)",
										borderRadius: 12,
										color: "#fff"
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "count",
										radius: [
											0,
											6,
											6,
											0
										],
										fill: "#0EA5E9"
									})
								]
							})
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-white/10 bg-black/30 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold text-white",
						children: "Doctor performance"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => download(`doctor-performance_${from}_${to}.csv`, toCsv(data.doctors)),
						className: "border-white/20 bg-transparent text-slate-200 hover:bg-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), " CSV"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "text-[11px] uppercase tracking-widest text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left py-2",
									children: "Doctor"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Bookings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Completed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Cancelled"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Paid"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Gross"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right",
									children: "Payout"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [data.doctors.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 7,
							className: "py-4 text-slate-400",
							children: "No bookings in this range."
						}) }), data.doctors.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-white/5 text-slate-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2",
									children: d.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: d.bookings
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: d.completed
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: d.cancelled
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: d.paid
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: ngn(d.grossNgn)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: ngn(d.payoutNgn)
								})
							]
						}, d.providerId))] })]
					})
				})]
			})] })
		]
	});
}
function Panel({ title, onExport, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-white/10 bg-black/30 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between mb-2 gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold text-white",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "sm",
				onClick: onExport,
				className: "text-slate-300 hover:bg-white/10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" })
			})]
		}), children]
	});
}
var GROUPS = [
	{
		key: "patients",
		label: "Patients",
		roles: ["patient"]
	},
	{
		key: "doctors",
		label: "Doctors",
		roles: ["doctor"]
	},
	{
		key: "nurses",
		label: "Nurses",
		roles: ["nurse"]
	},
	{
		key: "hospitals",
		label: "Hospitals",
		roles: ["hospital_admin"]
	},
	{
		key: "pharmacies",
		label: "Pharmacies",
		roles: ["pharmacy_admin"]
	},
	{
		key: "labs",
		label: "Labs",
		roles: ["lab_admin"]
	},
	{
		key: "hmos",
		label: "HMOs",
		roles: ["hmo_admin"]
	}
];
/** Platform-admin directory of every registered account, grouped by role. */
function AdminUserDirectory() {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [q, setQ] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("patients");
	(0, import_react.useEffect)(() => {
		(async () => {
			const [{ data: roles }, { data: profiles }, { data: patients }, { data: providers }] = await Promise.all([
				supabase.from("user_roles").select("user_id, role, created_at"),
				supabase.from("profiles").select("id, full_name, phone, profile_number, created_at"),
				supabase.from("patients").select("user_id, full_name, email"),
				supabase.from("providers").select("user_id, full_name, email, verification_status, is_active")
			]);
			const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
			const patientByUser = new Map((patients ?? []).filter((p) => p.user_id).map((p) => [p.user_id, p]));
			const providerByUser = new Map((providers ?? []).filter((p) => p.user_id).map((p) => [p.user_id, p]));
			const list = (roles ?? []).map((r) => {
				const prof = profileById.get(r.user_id);
				const pat = patientByUser.get(r.user_id);
				const prov = providerByUser.get(r.user_id);
				return {
					userId: r.user_id,
					name: prov?.full_name || pat?.full_name || prof?.full_name || "—",
					email: prov?.email || pat?.email || "—",
					profileNumber: prof?.profile_number ?? null,
					phone: prof?.phone ?? null,
					role: r.role,
					status: prov ? prov.is_active === false ? "deactivated" : prov.verification_status ?? null : null,
					createdAt: prof?.created_at ?? r.created_at ?? null
				};
			});
			setRows(list);
		})();
	}, []);
	const filtered = (0, import_react.useMemo)(() => {
		const group = GROUPS.find((g) => g.key === tab);
		const needle = q.trim().toLowerCase();
		return (rows ?? []).filter((r) => group.roles.includes(r.role)).filter((r) => !needle || [
			r.name,
			r.email,
			r.profileNumber,
			r.phone
		].some((v) => String(v ?? "").toLowerCase().includes(needle))).sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
	}, [
		rows,
		tab,
		q
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold text-primary flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }), " Registered accounts"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full sm:w-72",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search name, email, profile no.",
						className: "pl-9"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: GROUPS.map((g) => {
					const count = (rows ?? []).filter((r) => g.roles.includes(r.role)).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setTab(g.key),
						className: `rounded-full border px-3 py-1.5 text-xs font-semibold transition ${tab === g.key ? "border-accent/50 bg-accent/15 text-accent" : "border-border text-muted-foreground hover:bg-secondary"}`,
						children: [
							g.label,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "opacity-70",
								children: [
									"(",
									count,
									")"
								]
							})
						]
					}, g.key);
				})
			}),
			rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-sm text-muted-foreground flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Loading accounts…"]
			}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No accounts in this category yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[42rem] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-white/5 text-xs uppercase text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Profile no."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Phone"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left p-3",
								children: "Joined"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 font-medium text-primary",
								children: r.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 text-muted-foreground",
								children: r.email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 font-mono text-xs",
								children: r.profileNumber ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 text-muted-foreground",
								children: r.phone ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: r.status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									className: "capitalize",
									children: r.status.replace(/_/g, " ")
								}) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3 text-muted-foreground text-xs",
								children: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"
							})
						]
					}, `${r.userId}-${r.role}`)) })]
				})
			})
		]
	});
}
/** Pending/approved institutional (pharmacy, lab, HMO) access requests. */
var listInstitutionAccessRequests = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("58f80aae12803b53c997e1f040e77a8507fbd9c042547b9e2651433495f7d195"));
/** Approve or reject an institutional access request. Approval grants the role. */
var decideInstitutionAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	id: stringType().uuid(),
	decision: enumType(["approved", "rejected"]),
	note: stringType().trim().max(500).optional()
}).parse(data)).handler(createSsrRpc("c98f5a26d0e9a2c4f3e1898a8826bfc1252c762ef2a80817f181d589cf2f1d5c"));
var LABEL = {
	pharmacy_admin: "Pharmacy",
	lab_admin: "Laboratory",
	hmo_admin: "HMO"
};
/**
* Platform-admin queue for institutional portal access. Pharmacy, lab and HMO
* accounts hold no platform-wide data access until approved here.
*/
function InstitutionAccessQueue() {
	const list = useServerFn(listInstitutionAccessRequests);
	const decide = useServerFn(decideInstitutionAccess);
	const [rows, setRows] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const load = async () => {
		try {
			setRows(await list({ data: void 0 }));
		} catch {
			setRows([]);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const act = async (id, decision) => {
		setBusy(id);
		try {
			await decide({ data: {
				id,
				decision
			} });
			toast.success(decision === "approved" ? "Institution access granted" : "Request rejected");
			await load();
		} catch (e) {
			toast.error(e?.message ?? "Could not update this request");
		} finally {
			setBusy(null);
		}
	};
	const pending = (rows ?? []).filter((r) => r.status === "pending");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-card/60 p-6 backdrop-blur",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-accent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-primary",
						children: "Institution access requests"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "secondary",
						className: "ml-auto",
						children: [pending.length, " pending"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: "Pharmacy, laboratory and HMO sign-ups receive no patient data until you verify the organisation and approve them here."
			}),
			rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center gap-2 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Loading requests…"]
			}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "No institutional requests yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 space-y-3",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 text-accent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-primary",
								children: r.organisation_name || r.full_name || "Unnamed account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: LABEL[r.requested_role] ?? r.requested_role
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: r.status === "approved" ? "default" : "secondary",
								children: r.status
							}),
							r.profile_number ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: r.profile_number
							}) : null
						]
					}), r.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							disabled: busy === r.id,
							onClick: () => act(r.id, "approved"),
							children: "Approve access"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: busy === r.id,
							onClick: () => act(r.id, "rejected"),
							children: "Reject"
						})]
					}) : null]
				}, r.id))
			})
		]
	});
}
function Admin() {
	const { primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const [pending, setPending] = (0, import_react.useState)([]);
	const [active, setActive] = (0, import_react.useState)([]);
	const [commission, setCommission] = (0, import_react.useState)(20);
	const [settingsId, setSettingsId] = (0, import_react.useState)(null);
	const notifyDecision = useServerFn(sendProviderApprovalEmail);
	const [dataState, setDataState] = (0, import_react.useState)("checking");
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/dashboard",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	async function load() {
		setDataState("checking");
		setLoadError(null);
		const check = await ensureValidSession();
		if (check.status === "expired") {
			await hardSignOut("/admin-login", "session-expired");
			return;
		}
		if (check.status === "anonymous") {
			nav({
				to: "/admin-login",
				replace: true
			});
			return;
		}
		const { data: prov, error: provError } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
		if (provError) {
			if (isAuthClaimError(provError)) {
				await hardSignOut("/admin-login", "session-expired");
				return;
			}
			setLoadError(provError.message);
			setDataState("error");
			return;
		}
		setPending((prov ?? []).filter((p) => p.verification_status === "pending"));
		setActive((prov ?? []).filter((p) => p.verification_status === "active"));
		const { data: settings, error: settingsError } = await supabase.from("system_settings").select("*").limit(1).maybeSingle();
		if (settingsError && isAuthClaimError(settingsError)) {
			await hardSignOut("/admin-login", "session-expired");
			return;
		}
		if (settings) {
			setCommission(settings.platform_commission_percent);
			setSettingsId(settings.id);
		}
		setDataState("ready");
	}
	(0, import_react.useEffect)(() => {
		if (primaryRole === "platform_admin") load();
	}, [primaryRole]);
	if (authLoading || primaryRole !== "platform_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen premium-backdrop grid place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-muted-foreground text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-accent" }), "Confirming your administrator session…"]
		})
	});
	if (dataState === "checking") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen premium-backdrop grid place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-muted-foreground text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-accent" }), "Loading the command console…"]
		})
	});
	if (dataState === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen premium-backdrop grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-8 max-w-md w-full text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-8 w-8 text-accent mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-semibold text-primary",
					children: "Console data didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "We couldn't reach the platform records just now. Your session is still valid — try again."
				}),
				loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-muted-foreground/70 break-words",
					children: loadError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void load(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-2" }), " Retry"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void hardSignOut("/admin-login"),
						children: "Sign out"
					})]
				})
			]
		})
	});
	async function approve(p) {
		const { error } = await supabase.from("providers").update({ verification_status: "active" }).eq("id", p.id);
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			return toast.error(error.message);
		}
		toast.success(p.paystack_subaccount_code ? `Provider approved. Payouts split to ${p.paystack_subaccount_code}.` : "Provider approved. They must verify their bank account to enable payouts.");
		try {
			await notifyDecision({ data: {
				providerId: p.id,
				decision: "approved"
			} });
			toast.success(`Approval email queued to ${p.email}`);
		} catch (e) {
			toast.error(`Approval email failed: ${e.message}`);
		}
		load();
	}
	async function reject(p) {
		const reason = window.prompt("Reason (optional, shown to provider):") ?? "";
		const { error } = await supabase.from("providers").update({ verification_status: "rejected" }).eq("id", p.id);
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			return toast.error(error.message);
		}
		try {
			await notifyDecision({ data: {
				providerId: p.id,
				decision: "rejected",
				reason
			} });
			toast.success(`Rejection email queued to ${p.email}`);
		} catch (e) {
			toast.error(`Rejection email failed: ${e.message}`);
		}
		load();
	}
	async function updateCommission(v) {
		setCommission(v);
		if (!settingsId) return;
		const { error } = await supabase.from("system_settings").update({
			platform_commission_percent: v,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", settingsId);
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			toast.error(`Commission not saved: ${error.message}`);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen premium-backdrop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-4 py-10 space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentAlertBanner, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-7 w-7" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
									children: "Platform Operations"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-3xl md:text-4xl font-bold gradient-text tracking-tight",
									children: "Administrator Command Console"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground mt-1 text-sm",
									children: "Dan Logic Web Solutions"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/admin-emails",
								className: "ml-auto inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm hover:bg-secondary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 text-accent" }), " Email templates"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Percent, { className: "h-5 w-5 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-primary",
									children: "Global Commission Controller"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-6xl font-bold gradient-text",
									children: [commission, "%"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Platform commission on every booking"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 max-w-lg mx-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
									value: [commission],
									min: 5,
									max: 40,
									step: 1,
									onValueChange: (v) => updateCommission(v[0])
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs text-muted-foreground mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "5%" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "40%" })]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-semibold text-primary mb-4 flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-accent" }),
								" Provider Vetting Queue",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "secondary",
									children: [pending.length, " pending"]
								})
							]
						}), pending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No pending applications."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: pending.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderRow, {
								p,
								onApprove: () => approve(p),
								onReject: () => reject(p)
							}, p.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-semibold text-primary mb-4",
							children: ["Active Providers ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "bg-accent text-accent-foreground",
								children: active.length
							})]
						}), active.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No active providers yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid md:grid-cols-2 gap-3",
							children: active.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-border p-4 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										p.provider_type === "hospital_facility" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 text-accent" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-primary",
											children: p.full_name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent ml-auto" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground mt-1",
									children: ["Paystack: ", p.paystack_subaccount_code]
								})]
							}, p.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAnalytics, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminReport, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstitutionAccessQueue, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminUserDirectory, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentAuditLog, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function ProviderRow({ p, onApprove, onReject }) {
	const [checks, setChecks] = (0, import_react.useState)({
		mdcn: false,
		license: false,
		cac: false,
		ndpc: false,
		photo: false,
		bank: false
	});
	const allChecked = Object.values(checks).every(Boolean);
	async function openSigned(path, label) {
		const url = await getSignedFileUrl(path, 300);
		if (!url) return toast.error(`${label} not uploaded.`);
		window.open(url, "_blank", "noopener,noreferrer");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap justify-between items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							p.provider_type === "hospital_facility" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 text-accent" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-primary",
								children: p.full_name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: p.provider_type === "hospital_facility" ? "Hospital" : "Doctor"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground mt-1",
						children: p.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs mt-2 grid grid-cols-2 gap-x-6 gap-y-0.5",
						children: [
							p.mdcn_folio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "MDCN:"
								}),
								" ",
								p.mdcn_folio
							] }),
							p.smoh_license_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "SMOH:"
								}),
								" ",
								p.smoh_license_number
							] }),
							p.cac_rc_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "CAC RC:"
								}),
								" ",
								p.cac_rc_number
							] }),
							p.ndpc_registration_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "NDPC:"
								}),
								" ",
								p.ndpc_registration_number
							] }),
							p.medical_director_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Med. Director:"
								}),
								" ",
								p.medical_director_name
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Bank:"
								}),
								" ",
								p.bank_name ?? p.bank_code
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Account:"
								}),
								" ",
								p.nuban_account_number
							] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
								ok: !!p.license_document_url,
								label: "MDCN License",
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
								onClick: () => openSigned(p.license_document_url, "MDCN license")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
								ok: !!p.cac_document_url,
								label: "CAC Certificate",
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
								onClick: () => openSigned(p.cac_document_url, "CAC certificate")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
								ok: !!p.ndpc_document_url,
								label: "NDPC Cert",
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
								onClick: () => openSigned(p.ndpc_document_url, "NDPC document")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
								ok: !!p.photo_url,
								label: "Profile Photo",
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" }),
								onClick: () => openSigned(p.photo_url, "Profile photo")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
								ok: !!p.signature_url,
								label: "Signature",
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" }),
								onClick: () => openSigned(p.signature_url, "Signature")
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 min-w-[220px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "https://portal.mdcn.gov.ng",
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " MDCN Portal"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "https://search.cac.gov.ng",
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " CAC Registry"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "https://ndpc.gov.ng",
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " NDPC Portal"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: onApprove,
						disabled: !allChecked,
						title: allChecked ? "" : "Complete the vetting checklist first",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve & Activate"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: onReject,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject"]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 pt-3 border-t border-border",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold text-primary mb-2",
				children: "Credential Vetting Checklist (all required)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `mdcn-${p.id}`,
						checked: checks.mdcn,
						onChange: (v) => setChecks({
							...checks,
							mdcn: v
						}),
						label: "MDCN folio verified on portal.mdcn.gov.ng"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `lic-${p.id}`,
						checked: checks.license,
						onChange: (v) => setChecks({
							...checks,
							license: v
						}),
						label: "Practicing license document reviewed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `cac-${p.id}`,
						checked: checks.cac,
						onChange: (v) => setChecks({
							...checks,
							cac: v
						}),
						label: "CAC RC confirmed active on search.cac.gov.ng"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `ndpc-${p.id}`,
						checked: checks.ndpc,
						onChange: (v) => setChecks({
							...checks,
							ndpc: v
						}),
						label: "NDPC registration verified (or exemption noted)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `photo-${p.id}`,
						checked: checks.photo,
						onChange: (v) => setChecks({
							...checks,
							photo: v
						}),
						label: "Profile photo matches license identity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						id: `bank-${p.id}`,
						checked: checks.bank,
						onChange: (v) => setChecks({
							...checks,
							bank: v
						}),
						label: "NUBAN account validated with bank"
					})
				]
			})]
		})]
	});
}
function DocBtn({ ok, label, icon, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick,
		disabled: !ok,
		className: "inline-flex items-center gap-1 text-[11px] rounded border border-border px-2 py-1 hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed",
		children: [
			icon,
			" ",
			label,
			" ",
			!ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted-foreground",
				children: "(missing)"
			})
		]
	});
}
function CheckRow({ id, checked, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		htmlFor: id,
		className: "flex items-start gap-2 cursor-pointer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
			id,
			checked,
			onCheckedChange: (v) => onChange(Boolean(v)),
			className: "mt-0.5"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: checked ? "text-primary" : "text-muted-foreground",
			children: label
		})]
	});
}
//#endregion
export { Admin as component };
