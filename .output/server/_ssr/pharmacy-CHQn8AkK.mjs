import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Hn as CircleX, Wn as CircleCheck, b as Truck, ft as Pill } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pharmacy-CHQn8AkK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUS_TONE = {
	pending: "outline",
	accepted: "default",
	dispatched: "default",
	delivered: "default",
	rejected: "destructive"
};
function isExpired(p) {
	return p?.valid_until ? new Date(p.valid_until).getTime() < Date.now() : false;
}
function Pharmacy() {
	const { user, hasRole } = useAuth();
	const isPharm = hasRole("pharmacy_admin") || hasRole("hospital_admin");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [scripts, setScripts] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({
		prescription_id: "",
		delivery_address: ""
	});
	const [reject, setReject] = (0, import_react.useState)({});
	async function load() {
		const { data } = await supabase.from("pharmacy_orders").select("*, prescriptions(medication, dosage, frequency, duration, valid_until, status, is_controlled)").order("created_at", { ascending: false });
		setRows(data ?? []);
		if (!isPharm && user) {
			const { data: s } = await supabase.from("prescriptions").select("id, medication, valid_until, status").eq("patient_user_id", user.id).eq("status", "active");
			setScripts((s ?? []).filter((p) => !isExpired(p)));
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [user?.id, isPharm]);
	async function order() {
		if (!user || !form.prescription_id || !form.delivery_address) return;
		const script = scripts.find((s) => s.id === form.prescription_id);
		if (!script || isExpired(script)) {
			toast.error("That prescription has expired. Ask your doctor to reissue it.");
			return;
		}
		const { error } = await supabase.from("pharmacy_orders").insert({
			prescription_id: form.prescription_id,
			patient_user_id: user.id,
			delivery_address: form.delivery_address
		});
		if (error) toast.error(error.message);
		else {
			toast.success("Sent to pharmacy for review");
			setForm({
				prescription_id: "",
				delivery_address: ""
			});
			load();
		}
	}
	async function accept(row) {
		if (isExpired(row.prescriptions)) {
			toast.error("Prescription has expired — reject this order.");
			return;
		}
		const { error } = await supabase.from("pharmacy_orders").update({
			status: "accepted",
			accepted_at: (/* @__PURE__ */ new Date()).toISOString(),
			pharmacy_user_id: user?.id ?? null
		}).eq("id", row.id);
		if (error) toast.error(error.message);
		else {
			toast.success("Order accepted");
			load();
		}
	}
	async function rejectOrder(row) {
		const reason = (reject[row.id] ?? "").trim();
		if (!reason) {
			toast.error("Add a reason so the patient knows what to do next.");
			return;
		}
		const { error } = await supabase.from("pharmacy_orders").update({
			status: "rejected",
			rejection_reason: reason,
			pharmacy_user_id: user?.id ?? null
		}).eq("id", row.id);
		if (error) toast.error(error.message);
		else {
			toast.success("Order rejected");
			load();
		}
	}
	async function advance(row) {
		const next = row.status === "accepted" ? "dispatched" : "delivered";
		const stamp = next === "dispatched" ? { dispatched_at: (/* @__PURE__ */ new Date()).toISOString() } : { delivered_at: (/* @__PURE__ */ new Date()).toISOString() };
		const { error } = await supabase.from("pharmacy_orders").update({
			status: next,
			...stamp
		}).eq("id", row.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (next === "delivered" && row.prescription_id) await supabase.from("prescriptions").update({
			dispensed_at: (/* @__PURE__ */ new Date()).toISOString(),
			status: "dispensed"
		}).eq("id", row.prescription_id);
		toast.success(`Marked ${next}`);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-6 max-w-4xl mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "h-6 w-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
						children: "Fulfilment"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl md:text-3xl font-bold gradient-text",
						children: "Pharmacy Orders"
					})] })]
				}),
				!isPharm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Send a prescription to a pharmacy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "w-full border rounded-md p-2 text-sm bg-background",
							"aria-label": "Select an active prescription",
							value: form.prescription_id,
							onChange: (e) => setForm({
								...form,
								prescription_id: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select a valid prescription…"
							}), scripts.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s.id,
								children: s.medication
							}, s.id))]
						}),
						scripts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "No valid prescriptions. Expired scripts must be reissued by your doctor."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Delivery address",
							value: form.delivery_address,
							onChange: (e) => setForm({
								...form,
								delivery_address: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: order,
							className: "w-full",
							disabled: !form.prescription_id || !form.delivery_address,
							children: "Request Delivery"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground",
						children: "No pharmacy orders yet."
					}), rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-primary",
										children: r.prescriptions?.medication ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted-foreground",
										children: [
											r.prescriptions?.dosage,
											" · ",
											r.prescriptions?.frequency,
											" · ",
											r.prescriptions?.duration
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground mt-1",
										children: r.delivery_address
									}),
									r.rejection_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-destructive mt-1",
										children: ["Rejected: ", r.rejection_reason]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [isExpired(r.prescriptions) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "destructive",
										children: "Expired script"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: STATUS_TONE[r.status] ?? "outline",
										children: r.status
									})]
								})]
							}),
							isPharm && r.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2 items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										onClick: () => accept(r),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Accept"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "max-w-xs h-9",
										placeholder: "Rejection reason",
										"aria-label": "Rejection reason",
										value: reject[r.id] ?? "",
										onChange: (e) => setReject({
											...reject,
											[r.id]: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "destructive",
										onClick: () => rejectOrder(r),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject"]
									})
								]
							}),
							isPharm && (r.status === "accepted" || r.status === "dispatched") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => advance(r),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "h-4 w-4" }),
									" Mark ",
									r.status === "accepted" ? "Dispatched" : "Delivered"
								]
							})
						]
					}, r.id))]
				})
			]
		})
	});
}
//#endregion
export { Pharmacy as component };
