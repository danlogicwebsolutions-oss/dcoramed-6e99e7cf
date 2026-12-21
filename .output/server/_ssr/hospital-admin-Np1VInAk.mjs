import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { A as Sparkles, At as MailQuestionMark, Dn as Clock, Kt as KeyRound, L as ShieldCheck, Mn as CircleX, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, S as Trash2, Sn as CreditCard, V as Server, Vt as LayoutDashboard, Y as Save, at as Plus, cr as Banknote, d as Users, et as ReceiptText, h as UserPlus, hn as EyeOff, kt as Mail, mn as Eye, nr as BookOpen, s as Wallet, sn as FileSpreadsheet, v as Upload, w as Tag, wn as Copy } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as setTenantApiKey, i as probeServer, n as isValidServerUrl, o as setTenantServerUrl } from "./serverConnectionManager-CR2M7EWN.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital, i as STAGE_LABEL, n as JOB_ROLE_LABEL, t as JOB_ROLES } from "./use-hospital-BZOZAwVE.mjs";
import { n as createHospitalStaffAccount, r as resetHospitalStaffPassword } from "./hospital-staff.functions-DxYRMEAK.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { t as listNigerianBanks } from "./bank.functions-DvRxy-FS.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
import { t as HospitalBrandingSettings } from "./hospital-branding-settings-B13LZMTH.mjs";
import { n as resendHospitalInvite, r as sendHospitalInvite } from "./hospital-invite.functions-BSH8MBYl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-admin-Np1VInAk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Fixed price list for registration and consultation. Only hospital admins can change it (enforced in the database). */
function ServicePriceEditor({ hospitalId }) {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)({});
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [newCat, setNewCat] = (0, import_react.useState)("consultation");
	const [newName, setNewName] = (0, import_react.useState)("");
	const [newPrice, setNewPrice] = (0, import_react.useState)("");
	const load = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.from("hospital_service_prices").select("id, code, name, category, amount_kobo, is_active").eq("hospital_id", hospitalId).order("sort_order");
		if (error) {
			toast.error("Could not load hospital service prices");
			return;
		}
		setRows(data ?? []);
		setDraft({});
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function save(p) {
		const naira = Number(draft[p.id]);
		if (!Number.isFinite(naira) || naira < 0) return toast.error("Enter a valid amount");
		setSaving(p.id);
		const { error } = await supabase.from("hospital_service_prices").update({ amount_kobo: Math.round(naira * 100) }).eq("id", p.id).eq("hospital_id", hospitalId);
		setSaving(null);
		if (error) return toast.error(error.message);
		toast.success(`${p.name} price updated`);
		load();
	}
	async function add() {
		const naira = Number(newPrice);
		if (!newName.trim()) return toast.error("Enter a name");
		if (!Number.isFinite(naira) || naira < 0) return toast.error("Enter a valid amount");
		setSaving("new");
		const code = `${newCat}_${newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString(36)}`;
		const { error } = await supabase.from("hospital_service_prices").insert({
			hospital_id: hospitalId,
			code,
			name: newName.trim(),
			category: newCat,
			amount_kobo: Math.round(naira * 100),
			sort_order: 100 + rows.length
		});
		setSaving(null);
		if (error) return toast.error(error.message);
		toast.success(`${newName.trim()} added`);
		setNewName("");
		setNewPrice("");
		load();
	}
	async function remove(p) {
		if (!confirm(`Remove ${p.name}?`)) return;
		const { error } = await supabase.from("hospital_service_prices").delete().eq("id", p.id).eq("hospital_id", hospitalId);
		if (error) return toast.error(error.message);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-4 w-4 text-primary" }), " Registration & consultation fees"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Reception charges these fixed amounts before a patient goes to vitals."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-2 rounded-lg border p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Type",
					className: "h-9 rounded-md border bg-background px-2 text-sm",
					value: newCat,
					onChange: (e) => setNewCat(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "consultation",
							children: "Consultation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "specialist",
							children: "Specialist consultation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "registration",
							children: "Registration"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "extra",
							children: "Extra registration"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-56",
					placeholder: "Name, e.g. Dental consultation",
					value: newName,
					onChange: (e) => setNewName(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "w-28",
					inputMode: "decimal",
					placeholder: "Price ₦",
					value: newPrice,
					onChange: (e) => setNewPrice(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					disabled: saving === "new",
					onClick: () => void add(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "divide-y rounded-lg border",
			children: [rows.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-center justify-between gap-2 p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: p.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs capitalize text-muted-foreground",
					children: p.category
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "₦"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "w-32",
							inputMode: "decimal",
							"aria-label": `${p.name} price in naira`,
							value: draft[p.id] ?? String(p.amount_kobo / 100),
							onChange: (e) => setDraft({
								...draft,
								[p.id]: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: draft[p.id] === void 0 || saving === p.id,
							onClick: () => void save(p),
							children: "Save"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							"aria-label": `Remove ${p.name}`,
							onClick: () => void remove(p),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})
					]
				})]
			}, p.id)), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "p-3 text-sm text-muted-foreground",
				children: "No prices set up yet."
			}) : null]
		})]
	})] });
}
function tariffCode(name) {
	return `tariff_${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}
function splitLine(line) {
	const out = [];
	let cur = "";
	let q = false;
	for (const ch of line) if (ch === "\"") q = !q;
	else if (ch === "," && !q) {
		out.push(cur);
		cur = "";
	} else cur += ch;
	out.push(cur);
	return out.map((s) => s.trim());
}
/** Parses "name,price[,category]" CSV (header optional). Prices are in naira. */
function parseTariffCsv(text) {
	const lines = text.split(/\r?\n/).filter((l) => l.trim());
	const rows = /* @__PURE__ */ new Map();
	let skipped = 0;
	lines.forEach((line, i) => {
		const [name, price, category] = splitLine(line);
		const naira = Number((price ?? "").replace(/[₦,\s]/g, ""));
		if (!name || !Number.isFinite(naira) || naira < 0 || (price ?? "").trim() === "") {
			if (i > 0) skipped++;
			return;
		}
		rows.set(tariffCode(name), {
			name,
			amount_kobo: Math.round(naira * 100),
			category: category?.trim() || "tariff"
		});
	});
	return {
		rows: [...rows.values()],
		skipped
	};
}
var naira$1 = (k) => `₦${(k / 100).toLocaleString("en-NG")}`;
var FIXED = [
	"consultation",
	"specialist",
	"registration",
	"extra"
];
/** Private-patient tariff: CSV upload (adds/updates, never wipes) plus single-service add. */
function PrivateTariffEditor({ hospitalId }) {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("");
	const [q, setQ] = (0, import_react.useState)("");
	const load = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.from("hospital_service_prices").select("id, name, category, amount_kobo").eq("hospital_id", hospitalId).order("name");
		if (error) return toast.error("Could not load tariff");
		setRows((data ?? []).filter((r) => !FIXED.includes(r.category)));
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function upsert(list) {
		const payload = list.map((r) => ({
			hospital_id: hospitalId,
			code: tariffCode(r.name),
			name: r.name,
			category: r.category,
			amount_kobo: r.amount_kobo,
			is_active: true
		}));
		for (let i = 0; i < payload.length; i += 500) {
			const { error } = await supabase.from("hospital_service_prices").upsert(payload.slice(i, i + 500), { onConflict: "hospital_id,code" });
			if (error) throw error;
		}
	}
	async function onFile(file) {
		const { rows: parsed, skipped } = parseTariffCsv(await file.text());
		if (!parsed.length) return toast.error("No valid rows. Use columns: service name, price");
		setBusy(true);
		try {
			await upsert(parsed);
			toast.success(`${parsed.length} services saved${skipped ? `, ${skipped} skipped` : ""}`);
			load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	}
	async function addOne() {
		const n = Number(price);
		if (!name.trim() || !Number.isFinite(n) || n < 0) return toast.error("Enter service name and price");
		setBusy(true);
		try {
			await upsert([{
				name: name.trim(),
				amount_kobo: Math.round(n * 100),
				category: "tariff"
			}]);
			toast.success(`${name.trim()} added`);
			setName("");
			setPrice("");
			load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	}
	async function remove(r) {
		if (!confirm(`Remove ${r.name}?`)) return;
		const { error } = await supabase.from("hospital_service_prices").delete().eq("id", r.id).eq("hospital_id", hospitalId);
		if (error) return toast.error(error.message);
		load();
	}
	const shown = rows.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "h-4 w-4 text-primary" }),
			" Private patient tariff (",
			rows.length,
			")"
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Upload a CSV with two columns: service name, price (₦). Uploading again updates prices and adds new services without removing the existing list. Private patients' lab and scan bills use these prices automatically."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2 rounded-lg border p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
							" ",
							busy ? "Saving…" : "Upload CSV",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: ".csv,text/csv",
								className: "hidden",
								disabled: busy,
								onChange: (e) => {
									const f = e.target.files?.[0];
									e.target.value = "";
									if (f) onFile(f);
								}
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-2 text-xs text-muted-foreground",
						children: "or add one service:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-56",
						placeholder: "Service name, e.g. Lipid profile",
						value: name,
						onChange: (e) => setName(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-28",
						inputMode: "decimal",
						placeholder: "Price ₦",
						value: price,
						onChange: (e) => setPrice(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						disabled: busy,
						onClick: () => void addOne(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				placeholder: "Search tariff…",
				value: q,
				onChange: (e) => setQ(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "max-h-[480px] divide-y overflow-y-auto rounded-lg border",
				children: [shown.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 p-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: r.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: naira$1(r.amount_kobo) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							"aria-label": `Remove ${r.name}`,
							onClick: () => void remove(r),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})]
					})]
				}, r.id)), !shown.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "p-3 text-sm text-muted-foreground",
					children: "No tariff services yet."
				})]
			})
		]
	})] });
}
var CATS = [
	"DIAGNOSIS",
	"PROCEDURE",
	"IMAGING",
	"LAB",
	"DRUG"
];
/** Hospital-specific price list built from the master medical catalog (ICD-10 etc.) plus custom local items. Admin-only writes enforced in the database. */
function MedicalCatalogEditor({ hospitalId }) {
	const [cat, setCat] = (0, import_react.useState)("DIAGNOSIS");
	const [q, setQ] = (0, import_react.useState)("");
	const [results, setResults] = (0, import_react.useState)([]);
	const [items, setItems] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)({});
	const [custom, setCustom] = (0, import_react.useState)({
		code: "",
		name: "",
		price: ""
	});
	const [showAll, setShowAll] = (0, import_react.useState)(false);
	const [all, setAll] = (0, import_react.useState)([]);
	const [allFilter, setAllFilter] = (0, import_react.useState)("");
	const [loadingAll, setLoadingAll] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!showAll) return;
		let cancel = false;
		(async () => {
			setLoadingAll(true);
			const rows = [];
			for (let from = 0; from < 1e4; from += 1e3) {
				const { data } = await supabase.from("master_medical_items").select("id, code, name, category").eq("category", cat).order("name").range(from, from + 999);
				rows.push(...data ?? []);
				if (!data || data.length < 1e3) break;
			}
			if (!cancel) {
				setAll(rows);
				setLoadingAll(false);
			}
		})();
		return () => {
			cancel = true;
		};
	}, [showAll, cat]);
	async function savePrice(m, raw) {
		if (raw.trim() === "") return;
		const price = Number(raw);
		if (!Number.isFinite(price) || price < 0) return toast.error("Invalid price");
		const existing = items.find((i) => i.master_item_id === m.id);
		if (existing) {
			if (Number(existing.price) === price) return;
			const { error } = await supabase.from("hospital_catalog_items").update({ price }).eq("id", existing.id);
			if (error) return toast.error(error.message);
		} else {
			const { error } = await supabase.from("hospital_catalog_items").insert({
				hospital_id: hospitalId,
				master_item_id: m.id,
				category: cat,
				price
			});
			if (error) return toast.error(error.message);
		}
		toast.success(`${m.code} priced at ₦${price.toLocaleString()}`);
		load();
	}
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("hospital_catalog_items").select("id, master_item_id, custom_code, custom_name, category, price, is_active, master_medical_items(code, name)").eq("hospital_id", hospitalId).eq("category", cat).order("created_at", { ascending: false }).limit(5e3);
		setItems(data ?? []);
	}, [hospitalId, cat]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (q.trim().length < 3) {
			setResults([]);
			return;
		}
		const t = setTimeout(async () => {
			const s = q.trim().replace(/[%,()]/g, "");
			const { data } = await supabase.from("master_medical_items").select("id, code, name, category").eq("category", cat).or(`name.ilike.%${s}%,code.ilike.${s}%`).limit(12);
			setResults(data ?? []);
		}, 300);
		return () => clearTimeout(t);
	}, [q, cat]);
	async function addMaster(m) {
		const { error } = await supabase.from("hospital_catalog_items").insert({
			hospital_id: hospitalId,
			master_item_id: m.id,
			category: cat,
			price: 0
		});
		if (error) return toast.error(error.code === "23505" ? "Already in your price list" : error.message);
		toast.success(`${m.code} added — set its price below`);
		setQ("");
		load();
	}
	async function addCustom() {
		const price = Number(custom.price || 0);
		if (!custom.name.trim() || !Number.isFinite(price) || price < 0) return toast.error("Enter a name and valid price");
		const { error } = await supabase.from("hospital_catalog_items").insert({
			hospital_id: hospitalId,
			custom_code: custom.code.trim() || null,
			custom_name: custom.name.trim(),
			category: cat,
			price
		});
		if (error) return toast.error(error.message);
		setCustom({
			code: "",
			name: "",
			price: ""
		});
		toast.success("Custom item added");
		load();
	}
	async function update(it, patch) {
		const { error } = await supabase.from("hospital_catalog_items").update(patch).eq("id", it.id);
		if (error) return toast.error(error.message);
		load();
	}
	async function remove(it) {
		const { error } = await supabase.from("hospital_catalog_items").delete().eq("id", it.id);
		if (error) return toast.error(error.message);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "h-5 w-5 text-primary" }), "Medical catalog & prices"]
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [CATS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: c === cat ? "default" : "outline",
					onClick: () => {
						setCat(c);
						setQ("");
					},
					children: c.charAt(0) + c.slice(1).toLowerCase()
				}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: showAll ? "default" : "secondary",
					className: "ml-auto",
					onClick: () => setShowAll((v) => !v),
					children: showAll ? "Hide full list" : "Show all"
				})]
			}),
			showAll && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 rounded-md border p-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Filter this list (optional)",
							value: allFilter,
							onChange: (e) => setAllFilter(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "whitespace-nowrap text-xs text-muted-foreground",
							children: loadingAll ? "Loading…" : `${all.length} items`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Type a price beside any item and press Enter or click away — it saves automatically."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-h-[32rem] divide-y overflow-auto",
						children: all.filter((m) => !allFilter.trim() || `${m.code} ${m.name}`.toLowerCase().includes(allFilter.trim().toLowerCase())).map((m) => {
							const it = items.find((i) => i.master_item_id === m.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 p-1.5 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "secondary",
										className: "font-bold",
										children: m.code
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "min-w-0 flex-1 truncate",
										children: m.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "w-28",
										type: "number",
										min: 0,
										placeholder: "₦ price",
										defaultValue: it ? it.price : "",
										onBlur: (e) => void savePrice(m, e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter") e.target.blur();
										}
									}, `${m.id}-${it?.price ?? ""}`)
								]
							}, m.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search the master list (3+ letters, name or code)",
						value: q,
						onChange: (e) => setQ(e.target.value)
					}),
					results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute z-20 mt-1 w-full rounded-md border bg-popover shadow-md max-h-72 overflow-auto",
						children: results.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => addMaster(r),
							className: "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								className: "font-bold",
								children: r.code
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.name })]
						}, r.id))
					}),
					q.trim().length >= 3 && results.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "No master match — add it as a custom item below."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-[120px_1fr_140px_auto]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Code",
						value: custom.code,
						onChange: (e) => setCustom({
							...custom,
							code: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Custom item name",
						value: custom.name,
						onChange: (e) => setCustom({
							...custom,
							name: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						min: 0,
						placeholder: "Price ₦",
						value: custom.price,
						onChange: (e) => setCustom({
							...custom,
							price: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: addCustom,
						children: "Add custom"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "divide-y rounded-md border",
				children: [items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-3 text-sm text-muted-foreground",
					children: "No priced items in this category yet."
				}), items.map((it) => {
					const code = it.master_medical_items?.code ?? it.custom_code ?? "—";
					const name = it.master_medical_items?.name ?? it.custom_name ?? "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 p-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "font-bold",
								children: code
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `flex-1 min-w-[160px] ${it.is_active ? "" : "line-through text-muted-foreground"}`,
								children: [name, !it.master_item_id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 text-xs text-muted-foreground",
									children: "(custom)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-28",
								type: "number",
								min: 0,
								defaultValue: it.price,
								onChange: (e) => setDraft({
									...draft,
									[it.id]: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: draft[it.id] === void 0,
								onClick: () => {
									const p = Number(draft[it.id]);
									if (!Number.isFinite(p) || p < 0) return toast.error("Invalid price");
									update(it, { price: p }).then(() => toast.success("Price saved"));
								},
								children: "Save"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => update(it, { is_active: !it.is_active }),
								children: it.is_active ? "Disable" : "Enable"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								"aria-label": "Remove",
								onClick: () => remove(it),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
							})
						]
					}, it.id);
				})]
			})
		]
	})] });
}
function parseHospitalPrice(value) {
	if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
	const amount = Number(value);
	return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
function pendingStaffInvites(rows, now = Date.now()) {
	return rows.filter((row) => row.status === "pending" && new Date(row.expires_at).getTime() > now);
}
var categories = [
	"consultation",
	"lab",
	"radiology",
	"pharmacy",
	"procedure",
	"oxygen",
	"other"
];
function NhisPriceEditor({ hospitalId, onSaved }) {
	const [prices, setPrices] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("lab");
	const [nhis, setNhis] = (0, import_react.useState)("");
	const [privatePrice, setPrivate] = (0, import_react.useState)("");
	const [covered, setCovered] = (0, import_react.useState)(true);
	const [adding, setAdding] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const result = await supabase.from("hospital_nhis_price_list").select("id, code, service_name, category, nhis_price, private_price, is_nhis_covered, requires_approval").eq("hospital_id", hospitalId).order("service_name");
		setError(!!result.error);
		if (!result.error) setPrices(result.data ?? []);
		setLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function saved() {
		await load();
		await onSaved?.();
	}
	async function add(e) {
		e.preventDefault();
		const nhisAmount = parseHospitalPrice(nhis);
		const privateAmount = parseHospitalPrice(privatePrice);
		if (!code.trim() || !name.trim() || nhisAmount === null || privateAmount === null) return toast.error("Enter a tariff code, service name and valid prices with up to two decimal places");
		setAdding(true);
		const { error } = await supabase.from("hospital_nhis_price_list").insert({
			hospital_id: hospitalId,
			code: code.trim().toUpperCase(),
			service_name: name.trim(),
			category,
			nhis_price: nhisAmount,
			private_price: privateAmount,
			is_nhis_covered: covered,
			requires_approval: false
		});
		setAdding(false);
		if (error) return toast.error(error.message);
		toast.success("Hospital service price added");
		setCode("");
		setName("");
		setNhis("");
		setPrivate("");
		await saved();
	}
	const visible = prices.filter((p) => `${p.service_name} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "NHIS & private price list"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "outline",
					children: [
						prices.length,
						" services · ",
						prices.filter((p) => p.requires_approval).length,
						" awaiting approval"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: add,
				className: "grid items-end gap-3 border-b pb-5 sm:grid-cols-2 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-code",
							children: "Tariff code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-code",
							required: true,
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "LAB-001"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-name",
							children: "Service name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-name",
							required: true,
							value: name,
							onChange: (e) => setName(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-category",
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: category,
							onValueChange: setCategory,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "tariff-category",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c,
								children: c
							}, c)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-nhis",
							children: "NHIS price (₦)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-nhis",
							required: true,
							inputMode: "decimal",
							value: nhis,
							onChange: (e) => setNhis(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-private",
							children: "Private price (₦)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-private",
							required: true,
							inputMode: "decimal",
							value: privatePrice,
							onChange: (e) => setPrivate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						className: "flex min-h-10 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							checked: covered,
							onCheckedChange: (v) => setCovered(v === true)
						}), "NHIS covered"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						disabled: adding,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), adding ? "Saving…" : "Add service"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Search service prices",
				placeholder: "Search service or category",
				value: search,
				onChange: (e) => setSearch(e.target.value)
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Could not load hospital prices." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), "Retry"]
				})]
			}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Loading prices…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "NHIS (₦)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Private (₦)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "NHIS covered" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Approval" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [visible.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceRow, {
				price: p,
				hospitalId,
				onSaved: saved
			}, `${hospitalId}-${p.id}-${p.nhis_price}-${p.private_price}-${p.is_nhis_covered}-${p.requires_approval}`)), !visible.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				colSpan: 5,
				children: "No services found."
			}) })] })] })
		]
	});
}
function PriceRow({ price, hospitalId, onSaved }) {
	const [nhis, setNhis] = (0, import_react.useState)(String(price.nhis_price));
	const [privatePrice, setPrivate] = (0, import_react.useState)(String(price.private_price));
	const [covered, setCovered] = (0, import_react.useState)(price.is_nhis_covered);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save() {
		const nhisAmount = parseHospitalPrice(nhis);
		const privateAmount = parseHospitalPrice(privatePrice);
		if (nhisAmount === null || privateAmount === null) return toast.error("Enter valid prices with up to two decimal places");
		setBusy(true);
		const { data, error } = await supabase.from("hospital_nhis_price_list").update({
			nhis_price: nhisAmount,
			private_price: privateAmount,
			is_nhis_covered: covered,
			requires_approval: false
		}).eq("id", price.id).eq("hospital_id", hospitalId).select("id").maybeSingle();
		setBusy(false);
		if (error || !data) return toast.error(error?.message ?? "Price was not saved. Reload and try again.");
		toast.success("Hospital price saved and approved");
		await onSaved();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: price.service_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs capitalize text-muted-foreground",
				children: [
					price.code,
					" · ",
					price.category
				]
			}),
			price.requires_approval && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "outline",
				children: "Suggested · approval required"
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			className: "w-28",
			inputMode: "decimal",
			"aria-label": `${price.service_name} NHIS price`,
			value: nhis,
			onChange: (e) => setNhis(e.target.value),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			className: "w-28",
			inputMode: "decimal",
			"aria-label": `${price.service_name} private price`,
			value: privatePrice,
			onChange: (e) => setPrivate(e.target.value),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
			"aria-label": `${price.service_name} NHIS covered`,
			checked: covered,
			onCheckedChange: (v) => setCovered(v === true),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "outline",
			onClick: () => void save(),
			disabled: busy,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), busy ? "Saving…" : price.requires_approval ? "Approve" : "Save"]
		}) })
	] });
}
var hospitalInput = objectType({ hospitalId: stringType().uuid() });
var getHospitalAiBalance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.parse(d)).handler(createSsrRpc("f7ca7364e2df21c3fe8f72ed47e95b9323124855859f2ad749b7e19adb55e449"));
var startHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({
	credits: numberType().int().min(1).max(1e4),
	origin: stringType()
}).parse(d)).handler(createSsrRpc("11f24459a83648cf36fe3cee206863c0631b848e2f26e92339799e76552db4fb"));
var verifyHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({ reference: stringType().regex(/^DCAI-[a-f0-9-]{36}$/) }).parse(d)).handler(createSsrRpc("d0f00cf9cad445af6e47e35df19f62bb2020486ecbca384427c42a33cf4ee521"));
async function resolveHospitalAiId(hospitalId) {
	const { data: hospital, error: lookupError } = await supabase.from("hospitals").select("id").eq("id", hospitalId).maybeSingle();
	if (lookupError) throw lookupError;
	if (hospital) return hospital.id;
	const { data: { user }, error: authError } = await supabase.auth.getUser();
	if (authError) throw authError;
	if (!user) throw new Error("Sign in to load hospital AI credits.");
	const { data: owned, error: ownerError } = await supabase.from("hospitals").select("id").eq("owner_user_id", user.id).maybeSingle();
	if (ownerError) throw ownerError;
	if (!owned) throw new Error("No hospital linked to your account.");
	return owned.id;
}
function useHospitalAiCredits(hospitalId) {
	const getBalance = useServerFn(getHospitalAiBalance);
	const [balance, setBalance] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [resolvedId, setResolvedId] = (0, import_react.useState)(hospitalId);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			const realId = await resolveHospitalAiId(hospitalId);
			setResolvedId(realId);
			setBalance(await getBalance({ data: { hospitalId: realId } }));
			setError(null);
		} catch {
			setBalance(null);
			setError("Could not load AI credits.");
		}
	}, [hospitalId, getBalance]);
	(0, import_react.useEffect)(() => {
		setBalance(null);
		refresh();
		const channel = supabase.channel(`ai-credits-${resolvedId}-${crypto.randomUUID()}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_ai_accounts",
			filter: `hospital_id=eq.${resolvedId}`
		}, () => void refresh()).subscribe();
		const interval = window.setInterval(() => void refresh(), 3e4);
		return () => {
			window.clearInterval(interval);
			supabase.removeChannel(channel);
		};
	}, [resolvedId, refresh]);
	return {
		balance,
		error,
		refresh,
		resolvedId
	};
}
function HospitalAiCredits({ hospitalId, compact = false }) {
	const { balance, error, refresh, resolvedId } = useHospitalAiCredits(hospitalId);
	const start = useServerFn(startHospitalAiTopup);
	const verify = useServerFn(verifyHospitalAiTopup);
	const [credits, setCredits] = (0, import_react.useState)("10");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [pending, setPending] = (0, import_react.useState)([]);
	const [historyError, setHistoryError] = (0, import_react.useState)(false);
	const loadHistory = (0, import_react.useCallback)(async () => {
		const result = await supabase.from("hospital_ai_topups").select("reference,units,amount_kobo,status").eq("hospital_id", resolvedId).order("created_at", { ascending: false }).limit(10);
		setHistoryError(Boolean(result.error));
		if (!result.error) setPending(result.data ?? []);
	}, [resolvedId]);
	const confirm = (0, import_react.useCallback)(async (reference) => {
		setBusy(true);
		try {
			await verify({ data: {
				hospitalId: resolvedId,
				reference
			} });
			await Promise.all([refresh(), loadHistory()]);
			toast.success("Payment verified. Hospital AI credits updated.");
			const url = new URL(window.location.href);
			url.searchParams.delete("ai_reference");
			window.history.replaceState(null, "", url);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Payment verification failed. Please retry.");
		} finally {
			setBusy(false);
		}
	}, [
		resolvedId,
		verify,
		refresh,
		loadHistory
	]);
	(0, import_react.useEffect)(() => {
		if (compact) return;
		loadHistory();
		const reference = new URL(window.location.href).searchParams.get("ai_reference");
		if (reference?.startsWith("DCAI-")) confirm(reference);
	}, [
		compact,
		loadHistory,
		confirm
	]);
	const checkout = async () => {
		setBusy(true);
		try {
			const result = await start({ data: {
				hospitalId: resolvedId,
				credits: Number(credits),
				origin: window.location.origin
			} });
			window.location.assign(result.url);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not start payment.");
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-6 space-y-4 border-y border-border py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 text-lg font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary" }), "Hospital AI credits"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					"aria-label": "Refresh AI credits",
					onClick: () => void refresh(),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: error
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Available credits",
						value: balance?.balance
					},
					{
						label: "Total funded",
						value: balance?.funded
					},
					{
						label: "Credits used",
						value: balance?.used
					}
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: item.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-semibold",
					children: item.value ?? "—"
				})] }, item.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "₦500 per credit · 0.5 credits per successful review · No charge for unsuccessful reviews"
			}),
			balance?.blockedReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: balance.blockedReason
			}),
			!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ai-credit-quantity",
							children: "Credits to purchase"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ai-credit-quantity",
							type: "number",
							min: 1,
							max: 1e4,
							step: 1,
							value: credits,
							onChange: (e) => setCredits(e.target.value)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: busy || !Number.isInteger(Number(credits)) || Number(credits) < 1 || Number(credits) > 1e4,
						onClick: () => void checkout(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), busy ? "Processing…" : `Pay ₦${(Number(credits) * 500).toLocaleString("en-NG")} with Paystack`]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Paid directly to D-Coramed. Separate from patient and hospital treatment wallets."
				}),
				historyError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-destructive",
					children: "Could not load credit purchases."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: pending.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-3 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							row.units / 2,
							" credits · ₦",
							(row.amount_kobo / 100).toLocaleString("en-NG"),
							" · ",
							row.status === "paid" ? "Paid" : "Awaiting payment"
						] }), row.status !== "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							disabled: busy,
							onClick: () => void confirm(row.reference),
							children: "Verify payment"
						})]
					}, row.reference))
				})
			] })
		]
	});
}
/**
* Hospital admin → message every registered patient by SMS, email and in-app notification.
* Authority is proven by inserting the announcement as the caller (RLS: hospital admin only).
*/
var broadcastToPatients = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	hospitalId: stringType().uuid(),
	title: stringType().trim().min(2).max(120),
	message: stringType().trim().min(2).max(480),
	channels: objectType({
		sms: booleanType(),
		email: booleanType(),
		inApp: booleanType()
	})
}).parse(d)).handler(createSsrRpc("42825b67886e6749c9f979034ec412bd69f14846124bf32dde397c350fb1a5ae"));
/** Admin: manage news-bar announcements and send one-click messages to every patient. */
function BroadcastManager({ hospitalId }) {
	const send = useServerFn(broadcastToPatients);
	const [list, setList] = (0, import_react.useState)([]);
	const [f, setF] = (0, import_react.useState)({
		message: "",
		kind: "notice",
		audience: "all",
		starts: "",
		ends: ""
	});
	const [b, setB] = (0, import_react.useState)({
		title: "",
		message: "",
		sms: true,
		email: true,
		inApp: true
	});
	const [sending, setSending] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("hospital_announcements").select("id, message, kind, audience, starts_at, ends_at").eq("hospital_id", hospitalId).order("starts_at", { ascending: false }).limit(30);
		setList(data ?? []);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function add() {
		if (!f.message.trim()) return;
		const { error } = await supabase.from("hospital_announcements").insert({
			hospital_id: hospitalId,
			message: f.message.trim(),
			kind: f.kind,
			audience: f.audience,
			starts_at: f.starts ? new Date(f.starts).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
			ends_at: f.ends ? new Date(f.ends).toISOString() : null
		});
		if (error) return toast.error(error.message);
		setF({
			...f,
			message: "",
			starts: "",
			ends: ""
		});
		toast.success("Added to the news bar");
		load();
	}
	async function remove(id) {
		const { error } = await supabase.from("hospital_announcements").delete().eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	async function broadcast() {
		if (b.title.trim().length < 2 || b.message.trim().length < 2) return toast.error("Add a title and a message");
		if (!confirm("Send this message to every registered patient?")) return;
		setSending(true);
		try {
			const r = await send({ data: {
				hospitalId,
				title: b.title,
				message: b.message,
				channels: {
					sms: b.sms,
					email: b.email,
					inApp: b.inApp
				}
			} });
			toast.success(`Sent to ${r.total} patients — ${r.texted} SMS, ${r.emailed} emails, ${r.notified} in-app. ${r.skippedNoUserId || 0} have no login, they see it on news bar.`, { duration: 8e3 });
			if (r.smsErrors?.length) toast.error("SMS issue: " + r.smsErrors.join(", "));
			if (r.emailErrors?.length) toast.error("Email issue: " + r.emailErrors.join(", "));
			setB({
				...b,
				title: "",
				message: ""
			});
			load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not send");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "News bar & patient messages"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "grid gap-6 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Add to the scrolling news bar"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					maxLength: 500,
					placeholder: "e.g. Happy birthday Nurse Ada! / Lab closes 4pm on Friday",
					value: f.message,
					onChange: (e) => setF({
						...f,
						message: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Type",
						className: "h-9 rounded-md border bg-background px-2 text-sm",
						value: f.kind,
						onChange: (e) => setF({
							...f,
							kind: e.target.value
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "notice",
								children: "Notice"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "birthday",
								children: "Birthday"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "update",
								children: "Update"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "urgent",
								children: "Urgent"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Who sees it",
						className: "h-9 rounded-md border bg-background px-2 text-sm",
						value: f.audience,
						onChange: (e) => setF({
							...f,
							audience: e.target.value
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Staff & patients"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "staff",
								children: "Staff only"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "patients",
								children: "Patients only"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs",
						children: "Starts"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "datetime-local",
						value: f.starts,
						onChange: (e) => setF({
							...f,
							starts: e.target.value
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs",
						children: "Ends (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "datetime-local",
						value: f.ends,
						onChange: (e) => setF({
							...f,
							ends: e.target.value
						})
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					className: "h-9 px-4 font-black bg-[#0056D2] hover:bg-[#0056D2] text-white shadow",
					onClick: () => void add(),
					children: "Add announcement"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y text-xs",
					children: list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start justify-between gap-2 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium capitalize",
								children: a.kind
							}),
							" · ",
							a.audience,
							" · ",
							a.message,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-muted-foreground",
								children: [new Date(a.starts_at).toLocaleString(), a.ends_at ? ` → ${new Date(a.ends_at).toLocaleString()}` : ""]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							className: "h-6 w-6",
							"aria-label": "Remove announcement",
							onClick: () => void remove(a.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
						})]
					}, a.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Message all patients"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					maxLength: 120,
					placeholder: "Title, e.g. Free BP check this Saturday",
					value: b.title,
					onChange: (e) => setB({
						...b,
						title: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					maxLength: 480,
					placeholder: "Your message",
					value: b.message,
					onChange: (e) => setB({
						...b,
						message: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-4 text-sm",
					children: [
						"sms",
						"email",
						"inApp"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: b[k],
							onChange: (e) => setB({
								...b,
								[k]: e.target.checked
							})
						}), k === "sms" ? "Text (SMS)" : k === "email" ? "Email" : "In-app"]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: sending,
					className: "h-10 px-5 font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow",
					onClick: () => void broadcast(),
					children: sending ? "Sending…" : "📣 Send to all patients"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "It also appears on patients' news bar for 7 days."
				})
			]
		})]
	})] });
}
/** Hospital admin: connect this hospital to its own on-premise server, with cloud fallback. */
function ServerUrlSettings({ hospitalId }) {
	const [mode, setMode] = (0, import_react.useState)("cloud");
	const [url, setUrl] = (0, import_react.useState)("");
	const [apiKey, setApiKey] = (0, import_react.useState)("");
	const [freq, setFreq] = (0, import_react.useState)("15");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [testing, setTesting] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		supabase.from("hospitals").select("db_mode, local_server_url").eq("id", hospitalId).maybeSingle().then(({ data }) => {
			if (!data) return;
			setMode(data.db_mode ?? "cloud");
			setUrl(data.local_server_url ?? "");
		});
		supabase.from("hospital_server_configs").select("api_key, sync_frequency_minutes").eq("hospital_id", hospitalId).maybeSingle().then(({ data }) => {
			if (!data) return;
			setApiKey(data.api_key ?? "");
			setFreq(String(data.sync_frequency_minutes ?? 15));
		});
	}, [hospitalId]);
	const valid = isValidServerUrl(url);
	async function save() {
		if (mode === "local" && !valid) {
			toast.error("Enter a full address starting with http:// or https://");
			return;
		}
		const minutes = Math.min(1440, Math.max(1, Number(freq) || 15));
		setBusy(true);
		const clean = url.trim().replace(/\/+$/, "") || null;
		const { error } = await supabase.from("hospitals").update({
			db_mode: mode,
			local_server_url: clean
		}).eq("id", hospitalId);
		const { error: e2 } = await supabase.from("hospital_server_configs").upsert({
			hospital_id: hospitalId,
			api_key: apiKey.trim() || null,
			sync_frequency_minutes: minutes,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		});
		setBusy(false);
		if (error || e2) {
			toast.error((error ?? e2).message);
			return;
		}
		setTenantServerUrl(mode === "local" ? clean : null);
		setTenantApiKey(apiKey);
		toast.success(mode === "local" ? "Local server saved — records will go there first" : "Using D-CORAMED cloud only");
	}
	async function test() {
		setTesting(true);
		const r = await probeServer(url, apiKey);
		setResult(r);
		setTesting(false);
		await supabase.from("hospital_server_configs").upsert({
			hospital_id: hospitalId,
			api_key: apiKey.trim() || null,
			sync_frequency_minutes: Math.max(1, Number(freq) || 15),
			last_status: r.ok ? "online" : "offline",
			last_latency_ms: r.latencyMs,
			last_checked_at: (/* @__PURE__ */ new Date()).toISOString()
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Server, { className: "h-4 w-4 text-primary" }), " Hospital server connection"]
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						checked: mode === "cloud",
						onChange: () => setMode("cloud")
					}), " Cloud hosted (D-CORAMED)"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						checked: mode === "local",
						onChange: () => setMode("local")
					}), " Local on-premises server (cloud as backup)"]
				})]
			}),
			mode === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "srv-url",
							children: "Local server base address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "srv-url",
							placeholder: "http://192.168.1.100:8000 or https://dcoramed-api.hospital.com",
							value: url,
							onChange: (e) => setUrl(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "srv-key",
							children: "Local API key"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "srv-key",
							type: "password",
							autoComplete: "off",
							value: apiKey,
							onChange: (e) => setApiKey(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "srv-freq",
							children: "Sync / check every (minutes)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "srv-freq",
							type: "number",
							min: 1,
							max: 1440,
							value: freq,
							onChange: (e) => setFreq(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground sm:col-span-2",
						children: [
							"Your server needs ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/health" }),
							" (or ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/api/health" }),
							") and ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/api/sync/patient" }),
							". If it's offline, records are kept in the cloud and sent later."
						]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: busy,
					onClick: save,
					children: "Save"
				}), mode === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					disabled: !valid || testing,
					onClick: test,
					children: [testing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-3 w-3 animate-spin" }) : null, " Test Connection to Local Server"]
				}) : null]
			}),
			result ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-lg border p-3 ${result.ok ? "border-blue-600/40 bg-blue-600/10 text-[#0056D2]" : "border-destructive/40 bg-destructive/10 text-destructive"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 font-medium",
					children: [result.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), result.message]
				}), result.tips?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 list-disc pl-6 text-xs",
					children: result.tips.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t }, t))
				}) : null]
			}) : null
		]
	})] });
}
var getHospitalWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ hospitalId: stringType().uuid() }).parse(data)).handler(createSsrRpc("e4608b7a63f6cf5e6551a295fbf2d1f5fe9e29f3e5bed05d8d0d52f76e7224be"));
var saveHospitalBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	bank_code: stringType().trim().min(2).max(10),
	bank_name: stringType().trim().max(120).optional(),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
}).parse(data)).handler(createSsrRpc("d2d0de34bf7251867bbcb1f7b399281dbc269de40c2d836281423d2b634b164c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	invoiceId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("46ee5b9b739d35fa9a32655a9cf0026d0ce8c040c4352b955ac31f1095a0a5cd"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType().min(6).max(80) }).parse(data)).handler(createSsrRpc("2a18e2a54730af0a93b6c0be91ee6281fbdc30439bc2b91c2ffbc1aa9cf22220"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid(),
	amountNaira: numberType().min(100).max(1e6),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(createSsrRpc("4185c3546ff15c8ddbbfd8087f12968a76c0a3466da6151759f280d6baad415c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid()
}).parse(data)).handler(createSsrRpc("e596d4e6b94472176a4570057d569d78fefc9aaf15ebd1022048b210f3018d6d"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType() }).parse(data)).handler(createSsrRpc("cea8cf110cdcecfb33f8fbd213005727d8eb607a56fddae698e9427e3d597b09"));
var naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
var STAGE_MINUTES = {
	reception: 10,
	triage: 15,
	doctor: 25,
	diagnostics: 45,
	review: 15,
	pharmacy: 15,
	billing: 10,
	completed: 0
};
function nextSlot(row, aheadInQueue) {
	const wait = (STAGE_MINUTES[row.stage] ?? 15) * (aheadInQueue + 1);
	return new Date(Date.now() + wait * 6e4).toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
var ALL_TOOLS = [
	{
		key: "reception_dashboard",
		label: "Reception Dashboard",
		dept: "Reception"
	},
	{
		key: "new_registration",
		label: "New Registration",
		dept: "Reception"
	},
	{
		key: "patients",
		label: "Patients",
		dept: "Reception"
	},
	{
		key: "visits",
		label: "Today Queue",
		dept: "Reception"
	},
	{
		key: "cashier_dashboard",
		label: "Cashier Dashboard",
		dept: "Cashier"
	},
	{
		key: "billing_queue",
		label: "Billing Queue",
		dept: "Cashier"
	},
	{
		key: "payment_history",
		label: "Payment History",
		dept: "Cashier"
	},
	{
		key: "hmo_tariffs",
		label: "HMO Tariffs Ultimate",
		dept: "NHIS"
	},
	{
		key: "nhis_vetting_queue",
		label: "NHIS Vetting",
		dept: "NHIS"
	},
	{
		key: "nhis_dashboard",
		label: "NHIS Dashboard",
		dept: "NHIS"
	},
	{
		key: "lab_dashboard",
		label: "Lab Dashboard",
		dept: "Lab"
	},
	{
		key: "lab_queue",
		label: "Lab Queue",
		dept: "Lab"
	},
	{
		key: "blood_bank",
		label: "Blood Bank",
		dept: "Lab"
	},
	{
		key: "radiology_dashboard",
		label: "Radiology",
		dept: "Radiology"
	},
	{
		key: "wards_dashboard",
		label: "Wards",
		dept: "Wards"
	},
	{
		key: "icu_dashboard",
		label: "ICU",
		dept: "ICU"
	},
	{
		key: "pharmacy_dashboard",
		label: "Pharmacy",
		dept: "Pharmacy"
	},
	{
		key: "doctor_dashboard",
		label: "Doctor Dashboard",
		dept: "Doctor"
	}
];
function HospitalAdmin() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const [section, setSection] = (0, import_react.useState)("team");
	const createStaffAccount = useServerFn(createHospitalStaffAccount);
	const resetStaffPassword = useServerFn(resetHospitalStaffPassword);
	const [depts, setDepts] = (0, import_react.useState)([]);
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [invites, setInvites] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [wallet, setWallet] = (0, import_react.useState)(null);
	const [banks, setBanks] = (0, import_react.useState)([]);
	const [invoiceStats, setInvoiceStats] = (0, import_react.useState)({
		pending: 0,
		pendingKobo: 0,
		paidKobo: 0
	});
	const [bankCode, setBankCode] = (0, import_react.useState)("");
	const [nuban, setNuban] = (0, import_react.useState)("");
	const [rolePerms, setRolePerms] = (0, import_react.useState)([]);
	const loadWallet = useServerFn(getHospitalWallet);
	const saveWallet = useServerFn(saveHospitalBankAccount);
	const loadBanks = useServerFn(listNigerianBanks);
	const createInvite = useServerFn(sendHospitalInvite);
	const resendInvite = useServerFn(resendHospitalInvite);
	const [resending, setResending] = (0, import_react.useState)(null);
	const [cooldown, setCooldown] = (0, import_react.useState)({});
	const [tick, setTick] = (0, import_react.useState)(0);
	const [deptName, setDeptName] = (0, import_react.useState)("");
	const [deptCode, setDeptCode] = (0, import_react.useState)("");
	const [staffName, setStaffName] = (0, import_react.useState)("");
	const [staffEmail, setStaffEmail] = (0, import_react.useState)("");
	const [staffPhone, setStaffPhone] = (0, import_react.useState)("");
	const [staffRole, setStaffRole] = (0, import_react.useState)("receptionist");
	const [staffDept, setStaffDept] = (0, import_react.useState)("none");
	const [credential, setCredential] = (0, import_react.useState)(null);
	const [resetTarget, setResetTarget] = (0, import_react.useState)(null);
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [showPass, setShowPass] = (0, import_react.useState)({});
	const [inviteName, setInviteName] = (0, import_react.useState)("");
	const [inviteEmail, setInviteEmail] = (0, import_react.useState)("");
	const [inviteRole, setInviteRole] = (0, import_react.useState)("receptionist");
	const [inviteDept, setInviteDept] = (0, import_react.useState)("none");
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const [d, s, i, rp] = await Promise.all([
			supabase.from("hospital_departments").select("*").eq("hospital_id", hospitalId).order("name"),
			supabase.from("hospital_staff").select("*").eq("hospital_id", hospitalId).order("created_at"),
			supabase.from("hospital_staff_invites").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }),
			supabase.from("hospital_role_permissions").select("*").eq("hospital_id", hospitalId).order("role")
		]);
		if (d.error) console.error("depts", d.error);
		if (s.error) console.error("staff", s.error);
		setDepts(d.data ?? []);
		setStaff(s.data ?? []);
		setInvites(i.data ?? []);
		setRolePerms(rp.data ?? []);
		const { data: enc } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).neq("stage", "completed").order("created_at", { ascending: true });
		const ids = [...new Set((enc ?? []).map((e) => e.hospital_patient_id))];
		const { data: pats } = ids.length ? await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).in("id", ids) : { data: [] };
		const byId = new Map((pats ?? []).map((p) => [p.id, p]));
		setQueue((enc ?? []).map((e) => ({
			id: e.id,
			stage: e.stage,
			created_at: e.created_at,
			chief_complaint: e.chief_complaint,
			patient: byId.get(e.hospital_patient_id)?.full_name ?? "Patient",
			mrn: byId.get(e.hospital_patient_id)?.hospital_file_number || byId.get(e.hospital_patient_id)?.mrn || ""
		})));
		const { data: inv } = await supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId);
		const rows = inv ?? [];
		setInvoiceStats({
			pending: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").length,
			pendingKobo: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").reduce((sum, r) => sum + Math.max((r.total_kobo ?? 0) - (r.amount_paid_kobo ?? 0), 0), 0),
			paidKobo: rows.reduce((sum, r) => sum + (r.amount_paid_kobo ?? 0), 0)
		});
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		(async () => {
			try {
				setWallet(await loadWallet({ data: { hospitalId } }));
			} catch {}
		})();
	}, [hospitalId, loadWallet]);
	async function openBankPicker() {
		if (banks.length) return;
		try {
			setBanks(await loadBanks());
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not load bank list");
		}
	}
	async function saveBank(e) {
		e.preventDefault();
		if (!hospitalId) return;
		setBusy(true);
		try {
			const bank = banks.find((b) => b.code === bankCode);
			const res = await saveWallet({ data: {
				hospitalId,
				bank_code: bankCode,
				bank_name: bank?.name,
				account_number: nuban.trim()
			} });
			toast.success(`Wallet linked to ${res.accountName}`);
			setWallet(await loadWallet({ data: { hospitalId } }));
			setNuban("");
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not save bank");
		} finally {
			setBusy(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
		if (!hospitalId) return;
		const channel = supabase.channel(`hospital-admin-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_staff_invites",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_staff",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_role_permissions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [load, hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!Object.keys(cooldown).length) return;
		const t = setInterval(() => setTick((n) => n + 1), 1e3);
		return () => clearInterval(t);
	}, [cooldown]);
	async function addDepartment(e) {
		e.preventDefault();
		if (!hospitalId || !deptName.trim()) return;
		setBusy(true);
		try {
			const name = deptName.trim();
			const { data: existing } = await supabase.from("hospital_departments").select("id, name").eq("hospital_id", hospitalId).ilike("name", name).maybeSingle();
			if (existing) {
				toast.info(`Department "${existing.name}" already exists`);
				setDeptName("");
				setDeptCode("");
				setBusy(false);
				return;
			}
			let { error } = await supabase.from("hospital_departments").insert({
				hospital_id: hospitalId,
				name,
				code: deptCode.trim() || name.substring(0, 4).toUpperCase(),
				is_active: true
			});
			if (error && error.message.toLowerCase().includes("is_active")) error = (await supabase.from("hospital_departments").insert({
				hospital_id: hospitalId,
				name,
				code: deptCode.trim() || null
			})).error;
			if (error && error.message.toLowerCase().includes("code")) error = (await supabase.from("hospital_departments").insert({
				hospital_id: hospitalId,
				name
			})).error;
			if (error) throw error;
			setDeptName("");
			setDeptCode("");
			toast.success(`Department "${name}" added`);
			await load();
		} catch (err) {
			toast.error(err.message);
		} finally {
			setBusy(false);
		}
	}
	async function registerStaff(e) {
		e.preventDefault();
		if (!hospitalId) return;
		if (!staffPhone.trim() || staffDept === "none") {
			toast.error("Enter phone and select department");
			return;
		}
		setBusy(true);
		try {
			const email = staffEmail.trim().toLowerCase();
			const res = await createStaffAccount({ data: {
				hospitalId,
				email,
				fullName: staffName.trim(),
				phone: staffPhone.trim(),
				jobRole: staffRole,
				departmentId: staffDept === "none" ? null : staffDept
			} });
			setCredential({
				email: res.email,
				password: res.password,
				workstation: res.workstation
			});
			toast.success(`✅ Staff created: ${email}`);
			setStaffName("");
			setStaffEmail("");
			setStaffPhone("");
			setStaffDept("none");
			await load();
		} catch (err) {
			toast.error(err?.message || "Could not create staff");
		} finally {
			setBusy(false);
		}
	}
	async function resetPassword(row) {
		if (!newPassword || newPassword.length < 12) {
			toast.error("Use at least 12 characters");
			return;
		}
		setBusy(true);
		try {
			const res = await resetStaffPassword({ data: {
				staffId: row.id,
				password: newPassword
			} });
			setCredential({
				email: res.email,
				password: res.password,
				workstation: res.workstation
			});
			setResetTarget(null);
			setNewPassword("");
			toast.success("Password reset. Share the new login with the staff member.");
		} catch (err) {
			toast.error(err?.message || "Could not reset password");
		} finally {
			setBusy(false);
		}
	}
	async function updateRole(row, jobRole) {
		try {
			const { error } = await supabase.from("hospital_staff").update({ job_role: jobRole }).eq("id", row.id);
			if (error) throw error;
			toast.success(`${row.full_name} now ${JOB_ROLE_LABEL[jobRole]}.`);
			await load();
		} catch (err) {
			toast.error(err.message);
		}
	}
	async function deleteStaff(row) {
		if (!confirm(`DELETE staff ${row.full_name} (${row.email})? They will lose access immediately.`)) return;
		setBusy(true);
		const { error } = await supabase.from("hospital_staff").delete().eq("id", row.id).eq("hospital_id", hospitalId ?? "");
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`${row.full_name} removed`);
		await load();
	}
	async function sendInvite(e) {
		e.preventDefault();
		if (!hospitalId) return;
		setBusy(true);
		try {
			const res = await createInvite({ data: {
				hospitalId,
				email: inviteEmail.trim().toLowerCase(),
				fullName: inviteName.trim() || void 0,
				jobRole: inviteRole,
				departmentId: inviteDept === "none" ? null : inviteDept
			} });
			setInviteEmail("");
			setInviteName("");
			toast.success(res.emailed ? "Invitation emailed." : "Created, email failed — copy link.");
			await load();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not invite");
		} finally {
			setBusy(false);
		}
	}
	async function resend(id) {
		setResending(id);
		try {
			const res = await resendInvite({ data: { inviteId: id } });
			setCooldown((c) => ({
				...c,
				[id]: Date.now() + 12e4
			}));
			toast.success(res.remaining > 0 ? `Resent. ${res.remaining} left.` : "Resent. Last resend.");
			await load();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not resend");
		} finally {
			setResending(null);
		}
	}
	async function toggleStaff(row) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active }).eq("id", row.id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(row.is_active ? "Deactivated" : "Reactivated");
		await load();
	}
	async function revokeInvite(id) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		await load();
	}
	function copyLink(token) {
		const url = `${window.location.origin}/hospital-join?token=${token}`;
		navigator.clipboard.writeText(url);
		toast.success("Join link copied");
	}
	function copyLoginDetails(s) {
		const pwd = s.temp_password || credential?.password || "Check reset";
		const text = `DCORAMED HOSPITAL LOGIN\nHospital: ${ctx.hospital?.name || hospitalId}\nName: ${s.full_name}\nEmail: ${s.email}\nPassword: ${pwd}\nRole: ${JOB_ROLE_LABEL[s.job_role] || s.job_role}\nLogin URL: https://www.dcoramed.com/auth`;
		navigator.clipboard.writeText(text);
		toast.success("Login details copied");
	}
	async function toggleToolPermission(roleRow, toolKey) {
		const has = roleRow.allowed_tools.includes(toolKey) || roleRow.allowed_tools.includes("*");
		let newTools;
		if (roleRow.allowed_tools.includes("*")) newTools = ALL_TOOLS.map((t) => t.key).filter((k) => k !== toolKey);
		else newTools = has ? roleRow.allowed_tools.filter((t) => t !== toolKey) : [...roleRow.allowed_tools, toolKey];
		if (newTools.length === 0) {
			toast.error("Role must have at least 1 tool");
			return;
		}
		const { error } = await supabase.from("hospital_role_permissions").update({ allowed_tools: newTools }).eq("id", roleRow.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`${toolKey} ${has ? "REMOVED from" : "ADDED to"} ${roleRow.role}`);
		setRolePerms(rolePerms.map((r) => r.id === roleRow.id ? {
			...r,
			allowed_tools: newTools
		} : r));
	}
	async function createMissingRolePerm(role) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_role_permissions").insert({
			hospital_id: hospitalId,
			role,
			allowed_tools: ["reception_dashboard"]
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`Created permissions for ${role}`);
		await load();
	}
	const pendingInvites = pendingStaffInvites(invites);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Hospital administration",
		description: "Hospital Admin + Catalog + Prices + Broadcast + Server + AI - Core 26 removed",
		allowed: ["hospital_admin", "hospital_it"],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
				value: section,
				onValueChange: setSection,
				className: "mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "flex flex-wrap h-auto gap-1 bg-slate-900 p-1 rounded-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "overview",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "w-4 h-4 mr-1" }), " Overview"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "role_perms",
							className: "bg-blue-600 text-white data-[state=active]:bg-[#0056D2]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 mr-1" }), " Role Permissions"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "team",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 mr-1" }),
								" Staff (",
								staff.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "requests",
							children: [
								"Pending (",
								pendingInvites.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "settings",
							children: "Branding & Server"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "catalog",
							children: "Catalog"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "prices",
							children: "Private & Registration Price"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "tariffs",
							children: "NHIS / HMO Tariffs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "broadcasts",
							children: "Broadcast"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "ai",
							children: "AI Credits"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "wallet",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 mr-1" }), " Bank"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "payroll",
							className: "bg-amber-500 text-black data-[state=active]:bg-amber-600",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 mr-1" }), " Payroll"]
						})
					]
				})
			}),
			section === "role_perms" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "border-blue-200 bg-blue-50",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-[#0056D2]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5" }), " Role Isolation - Admin Only"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "text-sm text-[#0056D2]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Each role sees ONLY checked tools." }) })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-6",
					children: [rolePerms.map((rp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
							className: "bg-slate-50 border-b flex flex-row justify-between items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-sm flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "w-4 h-4" }),
									" ",
									rp.role,
									" - ",
									rp.allowed_tools.length,
									" tools"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: rp.allowed_tools.includes("*") ? "ADMIN SEES ALL" : `${rp.allowed_tools.length} active`
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
								children: ALL_TOOLS.map((tool) => {
									const checked = rp.allowed_tools.includes("*") || rp.allowed_tools.includes(tool.key);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: `flex items-start gap-2 p-3 rounded-xl border cursor-pointer ${checked ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-slate-50"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											checked,
											onCheckedChange: () => toggleToolPermission(rp, tool.key),
											className: "mt-0.5"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-bold leading-tight",
												children: tool.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[10px] text-slate-500",
												children: [
													tool.dept,
													" • ",
													tool.key
												]
											})]
										})]
									}, tool.key);
								})
							})
						})]
					}, rp.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-sm",
						children: "Create missing role"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "flex gap-2 flex-wrap",
						children: JOB_ROLES.map((j) => !rolePerms.find((r) => r.role === j.value) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => createMissingRolePerm(j.value),
							children: ["+ Add ", j.label]
						}, j.value))
					})] })]
				})]
			}),
			section === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: "bg-gradient-to-br from-amber-100 to-teal-200 border-amber-300 text-amber-900",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailQuestionMark, { className: "h-5 w-5 text-amber-700" }),
						label: "Pending requests",
						value: pendingInvites.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: "bg-gradient-to-br from-blue-100 to-indigo-200 border-blue-300 text-blue-900",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-5 w-5 text-blue-700" }),
						label: "Active staff",
						value: staff.filter((s) => s.is_active).length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 text-[#0056D2]",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 text-[#0056D2]" }),
						label: "Patients in building",
						value: queue.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: "bg-gradient-to-br from-rose-100 to-red-200 border-rose-300 text-rose-900",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptText, { className: "h-5 w-5 text-rose-700" }),
						label: "Unpaid bills",
						value: invoiceStats.pending
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: "bg-gradient-to-br from-violet-100 to-blue-100 border-violet-300 text-violet-900",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "h-5 w-5 text-violet-700" }),
						label: "Payments received",
						value: naira(invoiceStats.paidKobo)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
						color: wallet?.ready ? "bg-gradient-to-br from-cyan-100 to-sky-200 border-cyan-300 text-cyan-900" : "bg-gradient-to-br from-slate-100 to-gray-200 border-slate-300 text-slate-800",
						tone: "",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: `h-5 w-5 ${wallet?.ready ? "text-cyan-700" : "text-slate-600"}` }),
						label: "Hospital wallet",
						value: wallet?.ready ? "Linked" : "Not set up"
					})
				]
			}),
			hospitalId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				section === "catalog" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MedicalCatalogEditor, { hospitalId }),
				section === "prices" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServicePriceEditor, { hospitalId }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateTariffEditor, { hospitalId })]
				}),
				section === "tariffs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NhisPriceEditor, { hospitalId }),
				section === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalBrandingSettings, { ctx }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServerUrlSettings, { hospitalId })]
				}),
				section === "broadcasts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BroadcastManager, { hospitalId }),
				section === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalAiCredits, { hospitalId })
			] }),
			section === "overview" && invoiceStats.pendingKobo > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-6 text-sm text-muted-foreground",
				children: [
					naira(invoiceStats.pendingKobo),
					" outstanding across ",
					invoiceStats.pending,
					" bills."
				]
			}) : null,
			section === "requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Pending staff requests"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => setSection("team"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4" }), "Invite staff"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expires" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [pendingInvites.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: inv.email }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: JOB_ROLE_LABEL[inv.job_role] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: new Date(inv.expires_at).toLocaleDateString("en-NG") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: "Awaiting"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => copyLink(inv.token),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), "Link"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								disabled: resending === inv.id || (inv.send_count ?? 1) >= 5 || (cooldown[inv.id] ?? 0) > Date.now(),
								onClick: () => void resend(inv.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }), "Resend"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => void revokeInvite(inv.id),
								children: "Revoke"
							})
						]
					}) })
				] }, inv.id)), !pendingInvites.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 5,
					className: "py-8 text-muted-foreground",
					children: "No pending invitations."
				}) })] })] })]
			}),
			(section === "overview" || section === "wallet") && section !== "payroll" && section !== "role_perms" && section !== "requests" && section !== "team" && section !== "catalog" && section !== "prices" && section !== "tariffs" && section !== "broadcasts" && section !== "settings" && section !== "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 grid gap-6 lg:grid-cols-2",
				children: [section === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Live queue" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "divide-y rounded-lg border",
					children: [queue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "p-4 text-sm text-muted-foreground",
						children: "Nobody waiting."
					}) : null, queue.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								row.patient,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: row.mrn
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Arrived ",
								new Date(row.created_at).toLocaleTimeString("en-NG", {
									hour: "2-digit",
									minute: "2-digit"
								}),
								" · ",
								row.chief_complaint ?? "No complaint"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: STAGE_LABEL[row.stage]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: ["Seen by ~", nextSlot(row, idx)]
							})]
						})]
					}, row.id))]
				}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Staff by role" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-2 sm:grid-cols-2",
						children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: staff.filter((s) => s.job_role === r.value && s.is_active).length
							})]
						}, r.value))
					}) })] })
				})] }), section === "wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5" }), " Hospital wallet"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [wallet?.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								"Settles into ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: wallet.accountName
								}),
								" · ",
								wallet.bankName,
								" · ****",
								(wallet.accountNumber ?? "").slice(-4)
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Add bank account so payments reach hospital directly."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "flex flex-wrap items-end gap-3",
							onSubmit: saveBank,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-[12rem] flex-1 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bank" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: bankCode,
										onValueChange: setBankCode,
										onOpenChange: (o) => {
											if (o) openBankPicker();
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select bank" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: b.code,
											children: b.name
										}, b.code)) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-40 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "nuban",
										children: "Account number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "nuban",
										inputMode: "numeric",
										maxLength: 10,
										value: nuban,
										onChange: (e) => setNuban(e.target.value.replace(/\D/g, ""))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: busy || !bankCode || nuban.length !== 10,
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Verify & link"]
								})
							]
						})]
					})] })
				})]
			}),
			section === "team" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Departments" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "flex flex-wrap items-end gap-3",
							onSubmit: addDepartment,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-[12rem] flex-1 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "d-name",
										children: "Department name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "d-name",
										required: true,
										value: deptName,
										onChange: (e) => setDeptName(e.target.value),
										placeholder: "e.g. GOPD"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-28 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "d-code",
										children: "Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "d-code",
										value: deptCode,
										onChange: (e) => setDeptCode(e.target.value),
										placeholder: "GOPD"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									disabled: busy || !deptName.trim(),
									children: "Add"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "divide-y rounded-lg border",
							children: [depts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "p-4 text-sm text-muted-foreground",
								children: "No departments yet."
							}) : null, depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: d.name
								}), d.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: d.code
								}) : null]
							}, d.id))]
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-5 w-5" }), " Register staff account - Shows Login"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Creates login immediately. Password shown below and saved for admin."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "space-y-3",
								onSubmit: registerStaff,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "s-name",
												children: "Full name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "s-name",
												required: true,
												value: staffName,
												onChange: (e) => setStaffName(e.target.value)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "s-email",
												children: "Work email (login)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "s-email",
												type: "email",
												required: true,
												value: staffEmail,
												onChange: (e) => setStaffEmail(e.target.value)
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: "s-phone",
													children: "Phone *"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													id: "s-phone",
													type: "tel",
													required: true,
													value: staffPhone,
													onChange: (e) => setStaffPhone(e.target.value)
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Job role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: staffRole,
													onValueChange: (v) => setStaffRole(v),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: r.value,
														children: r.label
													}, r.value)) })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: staffDept,
													onValueChange: setStaffDept,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "none",
														disabled: true,
														children: "Select"
													}), depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: d.id,
														children: d.name
													}, d.id))] })]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "submit",
										disabled: busy || !staffEmail.trim() || !staffName.trim() || !staffPhone.trim() || staffDept === "none",
										children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4" }), " Create staff"]
									})
								]
							}),
							credential ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-blue-600 bg-[#00A69C] p-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-[#0056D2]",
										children: "✅ Staff Created - LOGIN DETAILS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2",
										children: ["Email: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono font-bold",
											children: credential.email
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Password: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono font-bold",
										children: credential.password
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs mt-1",
										children: ["Workstation: ", credential.workstation]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-2 mt-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => {
												navigator.clipboard.writeText(`Email: ${credential.email}\nPassword: ${credential.password}\nRole: ${staffRole}\nLogin: https://www.dcoramed.com/auth`);
												toast.success("Login copied - share with staff");
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Copy Login"]
										})
									})
								]
							}) : null
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Or invite by email" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "space-y-3",
							onSubmit: sendInvite,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "i-name",
											children: "Full name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "i-name",
											value: inviteName,
											onChange: (e) => setInviteName(e.target.value)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "i-email",
											children: "Work email"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "i-email",
											type: "email",
											required: true,
											value: inviteEmail,
											onChange: (e) => setInviteEmail(e.target.value)
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Job role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: inviteRole,
											onValueChange: (v) => setInviteRole(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: r.value,
												children: r.label
											}, r.value)) })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: inviteDept,
											onValueChange: setInviteDept,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Optional" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "none",
												children: "No department"
											}), depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: d.id,
												children: d.name
											}, d.id))] })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: busy || !inviteEmail.trim(),
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Send invitation"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "divide-y rounded-lg border",
							children: [invites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "p-4 text-sm text-muted-foreground",
								children: "No invitations."
							}) : null, invites.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 p-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: inv.email
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										JOB_ROLE_LABEL[inv.job_role],
										" · ",
										inv.status
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => copyLink(inv.token),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Link"]
									}), inv.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										disabled: (cooldown[inv.id] ?? 0) > Date.now() || (inv.send_count ?? 1) >= 5 || resending === inv.id,
										onClick: () => resend(inv.id),
										children: [resending === inv.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-3.5 w-3.5" }), (() => {
											const waitMs = (cooldown[inv.id] ?? 0) - Date.now();
											return waitMs > 0 ? `Wait ${Math.ceil(waitMs / 1e3)}s` : "Resend";
										})()]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => revokeInvite(inv.id),
										children: "Revoke"
									})] }) : null]
								})]
							}, inv.id))]
						})]
					})] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Staff accounts - Login Details & Delete" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Login Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Password / Login" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dept" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [staff.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 7,
					className: "text-sm text-muted-foreground",
					children: "No staff yet."
				}) }) : null, staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-medium",
						children: s.full_name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs",
						children: s.email
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-xs bg-muted px-2 py-1 rounded",
								children: showPass[s.id] ? s.temp_password || "••••••••" : "••••••••"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								className: "h-6 w-6 p-0",
								onClick: () => setShowPass((p) => ({
									...p,
									[s.id]: !p[s.id]
								})),
								children: showPass[s.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								className: "h-6 px-1",
								onClick: () => copyLoginDetails(s),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3 w-3" })
							})
						]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: s.job_role,
						onValueChange: (v) => updateRole(s, v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "h-8 w-[160px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: r.value,
							children: r.label
						}, r.value)) })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: depts.find((d) => d.id === s.department_id)?.name ?? "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: s.is_active ? "secondary" : "destructive",
						children: s.is_active ? "Active" : "Inactive"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-end gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										setResetTarget(s);
										setNewPassword("");
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-3 w-3" }), " Reset"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => toggleStaff(s),
									children: s.is_active ? "Deactivate" : "Activate"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "destructive",
									onClick: () => deleteStaff(s),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" }), " Delete"]
								})
							]
						})
					})
				] }, s.id))] })] }) })]
			})] }),
			section === "payroll" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "border-amber-300 bg-amber-50",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-5 h-5" }), " Payroll PAYE - Hospital Admin Only"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Payroll is isolated as its own module." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							className: "mt-3 bg-amber-500 hover:bg-amber-600 text-black",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "/hospital-payroll",
								children: "Open Payroll Dashboard →"
							})
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!resetTarget,
				onOpenChange: (open) => {
					if (!busy && !open) {
						setResetTarget(null);
						setNewPassword("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					onInteractOutside: (e) => {
						if (busy) e.preventDefault();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Reset password for ", resetTarget?.full_name] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-4",
						onSubmit: (e) => {
							e.preventDefault();
							if (resetTarget) resetPassword(resetTarget);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "staff-reset-password",
								children: "New password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "staff-reset-password",
								type: "password",
								autoComplete: "new-password",
								required: true,
								minLength: 12,
								maxLength: 128,
								value: newPassword,
								onChange: (e) => setNewPassword(e.target.value),
								disabled: busy,
								placeholder: "Min 12 characters"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: busy || newPassword.length < 12,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-4 w-4" }), busy ? "Saving…" : "Reset & Show Login"]
							})
						]
					})]
				})
			})
		]
	});
}
function StatTile({ color, tone, icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-3 rounded-2xl border p-4 shadow-sm hover:shadow-md transition-shadow ${color}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl bg-white/80 backdrop-blur p-2.5 shadow-sm",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-bold uppercase tracking-wider opacity-70 leading-none mb-1",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-black leading-tight truncate",
				children: value
			})]
		})]
	});
}
//#endregion
export { HospitalAdmin as component };
