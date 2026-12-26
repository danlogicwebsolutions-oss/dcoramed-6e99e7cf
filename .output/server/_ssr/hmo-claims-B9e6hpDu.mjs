import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Hn as CircleX, Wn as CircleCheck, vn as FileText } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hmo-claims-B9e6hpDu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NGN = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
function HMOClaims() {
	const { user, hasRole } = useAuth();
	const isHMO = hasRole("hmo_admin");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [bookings, setBookings] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({
		booking_id: "",
		hmo_provider: "",
		member_number: "",
		amount_ngn: 0,
		diagnosis_code: ""
	});
	async function load() {
		const { data } = await supabase.from("hmo_claims").select("*").order("created_at", { ascending: false });
		setRows(data ?? []);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	(0, import_react.useEffect)(() => {
		if (isHMO || !user) return;
		(async () => {
			const { data: p } = await supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle();
			if (!p) return;
			const { data: b } = await supabase.from("bookings").select("id, provider_id, scheduled_at, session_fee_kobo").eq("patient_id", p.id);
			setBookings(b ?? []);
		})();
	}, [user?.id, isHMO]);
	async function submit() {
		if (!user || !form.booking_id || !form.hmo_provider || !form.member_number || form.amount_ngn <= 0) return;
		const { data: b } = await supabase.from("bookings").select("provider_id, patient_id, patients!inner(user_id), providers!inner(user_id)").eq("id", form.booking_id).maybeSingle();
		const { error } = await supabase.from("hmo_claims").insert({
			booking_id: form.booking_id,
			patient_user_id: user.id,
			provider_user_id: b?.providers?.user_id ?? null,
			hmo_provider: form.hmo_provider,
			member_number: form.member_number,
			amount_ngn: form.amount_ngn,
			diagnosis_code: form.diagnosis_code || null
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Claim submitted to HMO");
		setForm({
			booking_id: "",
			hmo_provider: "",
			member_number: "",
			amount_ngn: 0,
			diagnosis_code: ""
		});
		load();
	}
	async function decide(id, status) {
		const { error } = await supabase.from("hmo_claims").update({ status }).eq("id", id);
		if (error) toast.error(error.message);
		else {
			toast.success(`Claim ${status}`);
			load();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 max-w-4xl mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-2xl font-bold text-primary flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-6 w-6" }), " HMO Claims"]
			}),
			!isHMO && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card rounded-xl border border-border p-5 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-primary",
						children: "Submit a new claim"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid md:grid-cols-2 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Booking" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: form.booking_id,
								onValueChange: (v) => setForm({
									...form,
									booking_id: v
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choose a completed booking" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: bookings.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
									value: b.id,
									children: [
										"#",
										b.id.slice(0, 8),
										" · ",
										new Date(b.scheduled_at || Date.now()).toLocaleDateString()
									]
								}, b.id)) })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "HMO Provider" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.hmo_provider,
								onChange: (e) => setForm({
									...form,
									hmo_provider: e.target.value
								}),
								placeholder: "e.g. Hygeia, AXA Mansard, Avon"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Member Number" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.member_number,
								onChange: (e) => setForm({
									...form,
									member_number: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Claim Amount (₦)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								value: form.amount_ngn || "",
								onChange: (e) => setForm({
									...form,
									amount_ngn: Number(e.target.value)
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "md:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "ICD-10 / Diagnosis Code (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: form.diagnosis_code,
									onChange: (e) => setForm({
										...form,
										diagnosis_code: e.target.value
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: submit,
						className: "w-full",
						children: "Submit Claim"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-card rounded-xl border border-border overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 border-b border-border font-semibold text-primary",
					children: isHMO ? "Claims queue" : "Your claims"
				}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-4 text-sm text-muted-foreground",
					children: "No claims yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[36rem] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-secondary text-xs uppercase text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left p-3",
									children: "HMO"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left p-3",
									children: "Member #"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left p-3",
									children: "Amount"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left p-3",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-3" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: r.hmo_provider
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-mono text-xs",
									children: r.member_number
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 font-semibold",
									children: NGN.format(r.amount_ngn)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: r.status === "approved" ? "default" : r.status === "rejected" ? "destructive" : "outline",
										children: r.status
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "p-3 text-right",
									children: isHMO && r.status === "submitted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1 justify-end",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => decide(r.id, "approved"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => decide(r.id, "rejected"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject"]
										})]
									})
								})
							]
						}, r.id)) })]
					})
				})]
			})
		]
	});
}
//#endregion
export { HMOClaims as component };
