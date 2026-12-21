import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-Cmlz_mk1.mjs";
import { Ft as List, Ln as ChevronsUpDown, Pt as LoaderCircle, Un as Check, W as Search, Wt as Keyboard } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clinical-search-19uyLMGG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CUSTOM = "__custom__";
/** Dropdown of preset values that also allows free-typing a custom value. */
function SelectOrCustom({ items, value, onChange, placeholder, ariaLabel, inputMode = "text", className }) {
	const presetValues = items.map((i) => i.value);
	const [override, setOverride] = (0, import_react.useState)(null);
	if (override ?? (Boolean(value) && !presetValues.includes(value))) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-w-0 gap-1 ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			"aria-label": `${ariaLabel} (custom)`,
			inputMode,
			value,
			placeholder: "Custom value",
			className: "min-w-0 flex-1",
			onChange: (e) => onChange(e.target.value)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "ghost",
			size: "sm",
			className: "shrink-0 px-2",
			"aria-label": `Choose ${ariaLabel} from the list instead`,
			onClick: () => {
				setOverride(false);
				if (!presetValues.includes(value)) onChange("");
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "h-4 w-4" })
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-w-0 gap-1 ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value: presetValues.includes(value) ? value : "",
			onValueChange: (v) => {
				if (v === CUSTOM) {
					setOverride(true);
					onChange("");
					return;
				}
				setOverride(null);
				onChange(v);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
				"aria-label": ariaLabel,
				className: "min-w-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: i.value,
				children: i.label
			}, i.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: CUSTOM,
				children: "Custom…"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "ghost",
			size: "sm",
			className: "shrink-0 px-2",
			"aria-label": `Type a custom ${ariaLabel}`,
			onClick: () => setOverride(true),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, { className: "h-4 w-4" })
		})]
	});
}
function escapeLike(term) {
	return term.replace(/[%,_]/gu, " ").trim();
}
function useDebounced(value, delay = 200) {
	const [debounced, setDebounced] = (0, import_react.useState)(value);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(t);
	}, [value, delay]);
	return debounced;
}
function ClinicalCombobox({ value, onSelect, placeholder, emptyLabel, disabled, fetcher }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [term, setTerm] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [options, setOptions] = (0, import_react.useState)([]);
	const debounced = useDebounced(term);
	const reqId = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const current = ++reqId.current;
		setLoading(true);
		fetcher(escapeLike(debounced)).then((rows) => {
			if (reqId.current === current) setOptions(rows);
		}).catch(() => {
			if (reqId.current === current) setOptions([]);
		}).finally(() => {
			if (reqId.current === current) setLoading(false);
		});
	}, [debounced, open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				disabled,
				className: "w-full justify-between font-normal",
				"aria-expanded": open,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("truncate", !value && "text-muted-foreground"),
					children: value || placeholder
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsUpDown, { className: "h-4 w-4 shrink-0 opacity-50" })]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			align: "start",
			className: "w-[min(30rem,90vw)] p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 border-b border-border px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						autoFocus: true,
						value: term,
						onChange: (e) => setTerm(e.target.value),
						placeholder,
						className: "h-8 border-0 px-0 shadow-none focus-visible:ring-0"
					}),
					loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin text-muted-foreground" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-72 overflow-y-auto py-1",
				children: [options.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 py-6 text-center text-sm text-muted-foreground",
					children: emptyLabel
				}), options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onSelect(o);
						setOpen(false);
					},
					className: "flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-accent/10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: cn("mt-0.5 h-4 w-4 shrink-0", value === o.primary ? "opacity-100 text-accent" : "opacity-0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm font-medium",
								children: o.primary
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-xs text-muted-foreground",
								children: o.secondary
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: "shrink-0 text-[10px]",
							children: o.tag
						})
					]
				}, o.id))]
			})]
		})]
	});
}
function DiagnosisSearch({ value, onSelect, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClinicalCombobox, {
		value,
		disabled,
		placeholder: "Search diagnosis or ICD-10 code…",
		emptyLabel: "No matching diagnosis",
		fetcher: (0, import_react.useMemo)(() => async (term) => {
			let q = supabase.from("diagnoses").select("id, code, title, category").order("title").limit(40);
			if (term) q = q.or(`title.ilike.%${term}%,code.ilike.%${term}%`);
			const { data } = await q;
			return (data ?? []).map((d) => ({
				id: d.id,
				primary: d.title,
				secondary: `ICD-10 ${d.code}`,
				tag: d.category
			}));
		}, []),
		onSelect: (o) => onSelect({
			code: o.secondary.replace("ICD-10 ", ""),
			title: o.primary,
			category: o.tag
		})
	});
}
function MedicationSearch({ value, onSelect, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClinicalCombobox, {
		value,
		disabled,
		placeholder: "Search medication…",
		emptyLabel: "No matching medication",
		fetcher: (0, import_react.useMemo)(() => async (term) => {
			let q = supabase.from("medications").select("id, drug_name, generic_name, form, category").order("drug_name").limit(40);
			if (term) q = q.or(`drug_name.ilike.%${term}%,generic_name.ilike.%${term}%`);
			const { data } = await q;
			return (data ?? []).map((m) => ({
				id: m.id,
				primary: m.drug_name,
				secondary: `${m.generic_name} · ${m.form}`,
				tag: m.category
			}));
		}, []),
		onSelect: (o) => {
			const [generic, form] = o.secondary.split(" · ");
			onSelect({
				drugName: o.primary,
				genericName: generic ?? o.primary,
				form: form ?? "",
				category: o.tag
			});
		}
	});
}
var DOSE_UNITS = [
	"mg",
	"g",
	"mcg",
	"ml",
	"IU",
	"drops",
	"puffs",
	"tablet(s)",
	"capsule(s)",
	"sachet(s)",
	"spoonful(s)",
	"application(s)"
];
var FREQUENCIES = [
	"Once daily (OD)",
	"Twice daily (BID)",
	"Three times daily (TID)",
	"Four times daily (QID)",
	"Every 4 hours",
	"Every 6 hours",
	"Every 8 hours",
	"Every 12 hours",
	"At night (NOCTE)",
	"In the morning (MANE)",
	"As needed (PRN)",
	"Stat (single dose)",
	"Weekly",
	"Alternate days"
];
var DURATIONS = [
	"3 days",
	"5 days",
	"7 days",
	"10 days",
	"14 days",
	"1 week",
	"2 weeks",
	"3 weeks",
	"1 month",
	"2 months",
	"3 months",
	"6 months",
	"Ongoing",
	"Single dose"
];
/** Common dose amounts shown in the prescription dose picker (labelled with the selected unit). */
var DOSE_AMOUNTS = [
	"0.5",
	"1",
	"1.25",
	"2",
	"2.5",
	"5",
	"10",
	"12.5",
	"15",
	"20",
	"25",
	"30",
	"40",
	"50",
	"75",
	"100",
	"150",
	"200",
	"250",
	"300",
	"400",
	"500",
	"600",
	"750",
	"800",
	"850",
	"1000",
	"1500",
	"2000"
];
/** Common pack quantities shown in the prescription quantity picker. */
var QUANTITY_OPTIONS = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"6",
	"7",
	"8",
	"10",
	"14",
	"20",
	"21",
	"24",
	"28",
	"30",
	"35",
	"42",
	"50",
	"56",
	"60",
	"84",
	"90",
	"100"
];
//#endregion
export { FREQUENCIES as a, SelectOrCustom as c, DiagnosisSearch as i, DOSE_UNITS as n, MedicationSearch as o, DURATIONS as r, QUANTITY_OPTIONS as s, DOSE_AMOUNTS as t };
