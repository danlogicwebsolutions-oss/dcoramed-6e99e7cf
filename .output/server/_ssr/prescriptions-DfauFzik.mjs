import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Ct as Package, Ln as Clock, U as ShieldAlert, Wn as CircleCheck, b as Truck, ct as Printer, ft as Pill, or as CalendarClock } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as logMedicalAccess } from "./access-log.functions-D_YWHbtp.mjs";
import { i as downloadPrescriptionsPdf } from "./pdf-C-44_IUe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/prescriptions-DfauFzik.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STAGES = [
	{
		key: "pending",
		label: "Order placed",
		icon: Clock
	},
	{
		key: "accepted",
		label: "Accepted by pharmacy",
		icon: Package
	},
	{
		key: "dispatched",
		label: "Out for delivery",
		icon: Truck
	},
	{
		key: "delivered",
		label: "Delivered",
		icon: CircleCheck
	}
];
/** Item 26 — patient-facing delivery status tracking for pharmacy orders. */
function DeliveryTracker({ userId }) {
	const [orders, setOrders] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("pharmacy_orders").select("id, status, delivery_address, courier_note, accepted_at, dispatched_at, delivered_at, created_at, prescriptions(medication)").eq("patient_user_id", userId).order("created_at", { ascending: false }).limit(10);
			if (!cancelled) setOrders(data ?? []);
		})();
		return () => {
			cancelled = true;
		};
	}, [userId]);
	if (orders.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "font-semibold text-primary flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "h-5 w-5 text-accent" }), " Medication delivery"]
		}), orders.map((o) => {
			const idx = Math.max(0, STAGES.findIndex((s) => s.key === o.status));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border/40 p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 flex-wrap text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-primary",
							children: o.prescriptions?.medication ?? "Prescription order"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: new Date(o.created_at).toLocaleDateString()
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center",
						children: STAGES.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center flex-1 last:flex-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `grid h-8 w-8 shrink-0 place-items-center rounded-full ${i <= idx ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4" })
							}), i < STAGES.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-0.5 flex-1 ${i < idx ? "bg-accent" : "bg-border"}` })]
						}, s.key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							STAGES[idx]?.label ?? o.status,
							o.delivery_address ? ` · ${o.delivery_address}` : "",
							o.courier_note ? ` · ${o.courier_note}` : ""
						]
					})
				]
			}, o.id);
		})]
	});
}
function Prescriptions() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [prescribers, setPrescribers] = (0, import_react.useState)([]);
	const { user, primaryRole } = useAuth();
	const logAccess = useServerFn(logMedicalAccess);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("prescriptions").select("*, providers(id, full_name, mdcn_folio, signature_url, user_id), patients(full_name)").order("created_at", { ascending: false });
			setRows(data ?? []);
			logAccess({ data: {
				resource: "prescriptions",
				purpose: "Opened prescription list"
			} }).catch(() => {});
			loadPrescribers(data ?? []);
		})();
	}, []);
	async function loadPrescribers(list) {
		const unique = /* @__PURE__ */ new Map();
		for (const r of list) if (r.providers?.id) unique.set(r.providers.id, r.providers);
		if (!unique.size) return;
		const userIds = [...unique.values()].map((p) => p.user_id).filter(Boolean);
		const numbers = /* @__PURE__ */ new Map();
		if (userIds.length) {
			const { data: profs } = await supabase.from("profiles").select("id, profile_number").in("id", userIds);
			for (const p of profs ?? []) if (p.profile_number) numbers.set(p.id, p.profile_number);
		}
		const out = [];
		for (const p of unique.values()) out.push({
			name: p.full_name ?? "—",
			folio: p.mdcn_folio ?? null,
			profileNumber: p.user_id ? numbers.get(p.user_id) ?? null : null,
			signatureDataUrl: await signatureDataUrl(p.signature_url)
		});
		setPrescribers(out);
	}
	/** Signature files live in the private `credentials` bucket. */
	async function signatureDataUrl(path) {
		if (!path) return null;
		try {
			const key = path.startsWith("credentials/") ? path.slice(12) : path;
			const { data } = await supabase.storage.from("credentials").createSignedUrl(key, 120);
			if (!data?.signedUrl) return null;
			const blob = await (await fetch(data.signedUrl)).blob();
			return await new Promise((resolve) => {
				const fr = new FileReader();
				fr.onload = () => resolve(typeof fr.result === "string" ? fr.result : null);
				fr.onerror = () => resolve(null);
				fr.readAsDataURL(blob);
			});
		} catch {
			return null;
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-6 max-w-4xl mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
							children: "Clinical"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl md:text-3xl font-bold gradient-text",
							children: "Prescriptions"
						})] }),
						rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "ml-auto gap-2",
							onClick: () => downloadPrescriptionsPdf(rows[0]?.patients?.full_name ?? "Patient", rows, [], prescribers),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), " All prescriptions (one PDF)"]
						})
					]
				}),
				user?.id && primaryRole === "patient" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeliveryTracker, { userId: user.id }),
				rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "glass-panel rounded-2xl p-8 text-sm text-muted-foreground text-center",
					children: "No prescriptions yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold text-primary",
									children: r.medication
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground",
									children: [
										r.dosage,
										" · ",
										r.frequency,
										" · ",
										r.duration
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [r.valid_until && new Date(r.valid_until).getTime() < Date.now() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
										variant: "destructive",
										className: "gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: "h-3 w-3" }), " Expired"]
									}) : r.valid_until && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
										variant: "outline",
										className: "gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: "h-3 w-3" }),
											" Valid to ",
											new Date(r.valid_until).toLocaleDateString()
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: r.status === "active" ? "default" : "outline",
										children: r.status
									})]
								})]
							}),
							r.instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm mt-2",
								children: r.instructions
							}),
							r.is_controlled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex items-center gap-1 text-xs text-destructive",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-3 w-3" }), " Controlled"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 text-xs text-muted-foreground",
								children: [
									"By ",
									r.providers?.full_name ?? "—",
									r.providers?.mdcn_folio ? ` (MDCN ${r.providers.mdcn_folio})` : "",
									r.providers?.user_id && prescribers.find((p) => p.name === r.providers?.full_name)?.profileNumber ? ` · ${prescribers.find((p) => p.name === r.providers?.full_name)?.profileNumber}` : "",
									" · ",
									"For ",
									r.patients?.full_name ?? "—",
									" · ",
									new Date(r.created_at).toLocaleString()
								]
							})
						]
					}, r.id))
				})
			]
		})
	});
}
//#endregion
export { Prescriptions as component };
