import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { $ as Save, Ot as Minus, nt as RefreshCw, ut as Plus, vr as BedDouble } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-wards-DVI0foGQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function WardsPage() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const isAdmin = ctx.jobRole === "hospital_admin";
	const [wards, setWards] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)({});
	const [name, setName] = (0, import_react.useState)("");
	const [beds, setBeds] = (0, import_react.useState)("");
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data, error } = await supabase.from("hospital_wards").select("id, ward_name, ward_type, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name");
		if (error) return toast.error("Could not load wards");
		setWards(data ?? []);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const update = async (id, patch) => {
		const { error } = await supabase.from("hospital_wards").update(patch).eq("id", id);
		if (error) return toast.error(error.message);
		load();
	};
	const addWard = async () => {
		const total = Number(beds);
		if (!name.trim() || !Number.isInteger(total) || total < 0) return toast.error("Enter a ward name and bed number");
		const { error } = await supabase.from("hospital_wards").insert({
			hospital_id: hospitalId,
			ward_name: name.trim(),
			total_beds: total,
			occupied_beds: 0
		});
		if (error) return toast.error(error.message);
		setName("");
		setBeds("");
		toast.success("Ward added");
		load();
	};
	const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
	const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Bed management",
		description: isAdmin ? "Set up your wards and bed numbers. Doctors and nurses see the remaining beds here." : "Remaining bed spaces per ward — choose where to admit a patient.",
		allowed: ["doctor", "nurse"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-3",
					children: [
						["Total beds", total],
						["Occupied", used],
						["Available", total - used]
					].map(([l, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border bg-card p-5 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs uppercase tracking-wider text-muted-foreground",
							children: l
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-3xl font-bold text-foreground",
							children: v
						})]
					}, l))
				}),
				isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2 rounded-2xl border bg-card p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-48",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 text-xs text-muted-foreground",
								children: "Ward name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "e.g. Male General"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-32",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 text-xs text-muted-foreground",
								children: "Bed spaces"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								min: 0,
								value: beds,
								onChange: (e) => setBeds(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => void addWard(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "Add ward"]
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => void load(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-4 w-4" }), "Refresh"]
					})
				}),
				wards.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BedDouble, { className: "mx-auto mb-2 h-8 w-8 text-primary" }), isAdmin ? "No wards yet. Add your first ward above." : "No beds set up yet. The hospital administrator needs to add wards and bed numbers."]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3",
					children: wards.map((w) => {
						const free = Math.max(0, w.total_beds - w.occupied_beds);
						const pct = w.total_beds ? Math.round(w.occupied_beds / w.total_beds * 100) : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-card p-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-foreground",
										children: w.ward_name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: free === 0 ? "destructive" : "secondary",
										className: "rounded-full",
										children: free === 0 ? "Full" : `${free} free`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: [
										w.occupied_beds,
										"/",
										w.total_beds,
										" beds occupied"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 h-2 rounded-full bg-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-primary",
										style: { width: `${pct}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: "Occupied"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "outline",
											className: "h-8 w-8",
											disabled: w.occupied_beds <= 0,
											onClick: () => void update(w.id, { occupied_beds: w.occupied_beds - 1 }),
											"aria-label": "Discharge one",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-4 w-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "outline",
											className: "h-8 w-8",
											disabled: free === 0,
											onClick: () => void update(w.id, { occupied_beds: w.occupied_beds + 1 }),
											"aria-label": "Admit one",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" })
										})
									]
								}),
								isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										min: 0,
										className: "h-8 w-24",
										value: draft[w.id] ?? String(w.total_beds),
										onChange: (e) => setDraft({
											...draft,
											[w.id]: e.target.value
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => void update(w.id, { total_beds: Number(draft[w.id] ?? w.total_beds) }),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "mr-1 h-4 w-4" }), "Save beds"]
									})]
								}) : null
							]
						}, w.id);
					})
				})
			]
		})
	});
}
//#endregion
export { WardsPage as component };
