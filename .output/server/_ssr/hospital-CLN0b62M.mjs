import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Dr as ArrowRight, H as ShieldCheck, Wt as LoaderCircle, s as Wallet, ur as Building2 } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital, i as STAGE_LABEL, n as JOB_ROLE_LABEL, r as STAGES } from "./use-hospital-D5MGPrJt.mjs";
import { n as isInsuranceDesk } from "./hospital-payer-access-uXe0JnuA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-CLN0b62M.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PORTALS = [{
	to: "/hospital-admin",
	label: "Hospital Admin",
	icon: ShieldCheck,
	blurb: "Departments, staff accounts, invites, role permissions, announcements",
	cat: "Admin"
}, {
	to: "/hospital-payroll",
	label: "Payroll / HR",
	icon: Wallet,
	blurb: "Staff payroll, PAYE, pension, deductions, payslips, HR",
	cat: "Finance"
}];
function HospitalHub() {
	const { user, hasRole } = useAuth();
	const ctx = useHospital();
	const [counts, setCounts] = (0, import_react.useState)({});
	const [revenue, setRevenue] = (0, import_react.useState)({
		nhis: 0,
		private: 0
	});
	const [nhisQueues, setNhisQueues] = (0, import_react.useState)({
		triage: 0,
		billing: 0
	});
	const [name, setName] = (0, import_react.useState)("");
	const [address, setAddress] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [prefix, setPrefix] = (0, import_react.useState)("MRN");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const hospitalId = ctx.hospital?.id ?? null;
	const loadCounts = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		let q = supabase.from("hospital_encounters").select("stage, payer_type").eq("hospital_id", hospitalId).eq("status", "open");
		if (isInsuranceDesk(ctx.jobRole)) q = q.in("payer_type", ["nhis", "hmo"]);
		const { data } = await q;
		const next = {};
		for (const row of data ?? []) next[row.stage] = (next[row.stage] ?? 0) + 1;
		setCounts(next);
		setNhisQueues({
			triage: (data ?? []).filter((r) => r.payer_type === "nhis" && r.stage === "triage").length,
			billing: (data ?? []).filter((r) => r.payer_type === "nhis" && r.stage === "billing").length
		});
		if (ctx.jobRole === "hospital_admin") {
			const { data: inv } = await supabase.from("hospital_invoices").select("payer_type, amount_paid_kobo").eq("hospital_id", hospitalId).eq("status", "paid");
			setRevenue({
				nhis: (inv ?? []).filter((i) => i.payer_type === "nhis").reduce((s, i) => s + i.amount_paid_kobo, 0),
				private: (inv ?? []).filter((i) => i.payer_type === "private").reduce((s, i) => s + i.amount_paid_kobo, 0)
			});
		}
	}, [hospitalId, ctx.jobRole]);
	(0, import_react.useEffect)(() => {
		loadCounts();
	}, [loadCounts]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`hospital-display-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void loadCounts()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void loadCounts()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, loadCounts]);
	async function createHospital(e) {
		e.preventDefault();
		if (!user) return;
		setSaving(true);
		const { error } = await supabase.from("hospitals").insert({
			owner_user_id: user.id,
			name: name.trim(),
			address: address.trim() || null,
			phone: phone.trim() || null,
			email: user.email ?? null,
			mrn_prefix: (prefix.trim() || "MRN").toUpperCase().slice(0, 8)
		});
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Hospital created.");
		await ctx.refresh();
	}
	if (ctx.loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[50vh] items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
	});
	if (!ctx.hospital) {
		const mayCreate = hasRole("platform_admin");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Hospital admin hub"
			}), mayCreate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-5 w-5" }), " Set up your hospital"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-4",
					onSubmit: createHospital,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Hospital name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "e.g. Vicar Specialist Hospital"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Address" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: address,
								onChange: (e) => setAddress(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: phone,
									onChange: (e) => setPhone(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Prefix" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: prefix,
									onChange: (e) => setPrefix(e.target.value)
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							disabled: saving,
							children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Create hospital"]
						})
					]
				}) })]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "No hospital linked" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "text-sm text-muted-foreground",
					children: "Ask admin to invite you."
				})]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-7xl px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground",
						children: "Hospital Admin Hub - VICAR Specialist Hospital - 2 Modules"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 text-2xl font-bold sm:text-3xl",
						children: ctx.hospital.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: [
							"Signed in as ",
							ctx.jobRole ? JOB_ROLE_LABEL[ctx.jobRole] : "staff",
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "bg-blue-600 text-white ml-2",
								children: "2 MODULES ACTIVE - ADMIN ONLY"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8",
				children: STAGES.map((stage, idx) => {
					const tones = [
						"bg-blue-500/10",
						"bg-blue-600/10",
						"bg-amber-500/10",
						"bg-blue-500/10"
					];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-xl p-4 ${tones[idx % tones.length]}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-extrabold",
							children: counts[stage] ?? 0
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs font-semibold",
							children: STAGE_LABEL[stage]
						})]
					}, stage);
				})
			}),
			ctx.jobRole === "hospital_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mt-5 grid gap-4 sm:grid-cols-4",
				children: [
					{
						label: "Doctor review queue",
						value: counts.review ?? 0
					},
					{
						label: "Pharmacy pending",
						value: counts.pharmacy ?? 0
					},
					{
						label: "NHIS collected",
						value: `₦${(revenue.nhis / 100).toLocaleString()}`
					},
					{
						label: "Private revenue",
						value: `₦${(revenue.private / 100).toLocaleString()}`
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-border py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: s.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-2xl font-semibold text-primary",
						children: s.value
					})]
				}, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-2",
				children: PORTALS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "hover:shadow-md transition border-blue-600 border-2 bg-gradient-to-br from-blue-50 to-blue-50 dark:from-[#0056D2]/30 dark:to-[#0056D2]/30 hover:border-blue-600",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-[15px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(p.icon, { className: "h-5 w-5 text-blue-600" }),
							p.label,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "ml-auto text-[10px] bg-blue-600 text-white border-blue-600",
								children: p.cat
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: p.blurb
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "rounded-full bg-blue-600 hover:bg-[#0056D2] text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: p.to,
								children: [
									"Open ",
									p.label,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
								]
							})
						})]
					})]
				}, p.to))
			})
		]
	});
}
//#endregion
export { HospitalHub as component };
