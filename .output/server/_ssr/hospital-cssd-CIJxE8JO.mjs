import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Ct as Package, Fr as Activity, J as Search, N as Sparkles, P as Snowflake, Wn as CircleCheck, b as Truck, fr as Boxes, hn as Flame, nt as RefreshCw, ut as Plus, w as Trash2, wt as PackageCheck, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-cssd-CIJxE8JO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEPARTMENTS = [
	"Theatre / OT",
	"Labour Ward",
	"Maternity Ward",
	"Male Ward",
	"Female Ward",
	"Children Ward",
	"ICU",
	"Emergency / A&E",
	"OPD",
	"Dental",
	"Eye Clinic",
	"Physiotherapy",
	"CSSD"
];
var METHODS = [
	"Steam Autoclave 121°C",
	"Steam Autoclave 134°C",
	"Dry Heat",
	"Chemical / Cold Sterilization",
	"Plasma / Gas"
];
var MACHINES = [
	"Autoclave 1",
	"Autoclave 2",
	"Dry Heat Oven",
	"Plasma Sterilizer"
];
var PRIORITIES = [
	"Routine",
	"Urgent",
	"Emergency"
];
var CONDITIONS = [
	"Good",
	"Soiled",
	"Damaged",
	"Incomplete"
];
var REQUEST_FLOW = {
	requested: {
		next: "received",
		label: "Mark Received"
	},
	received: {
		next: "washing",
		label: "Start Washing"
	},
	washing: {
		next: "packing",
		label: "Send to Packing"
	},
	packing: {
		next: "sterilizing",
		label: "Send to Sterilization"
	},
	sterilizing: {
		next: "ready",
		label: "Mark Ready"
	},
	ready: {
		next: "issued",
		label: "Mark Issued"
	}
};
var RETURN_FLOW = {
	received: {
		next: "washing",
		label: "Start Washing"
	},
	washing: {
		next: "reprocessed",
		label: "Mark Reprocessed"
	}
};
var DEFAULT_SETS = [
	{
		set_code: "CSSD-SURG-01",
		set_name: "Major Surgical Set",
		department: "Theatre / OT",
		sterilization_method: "Steam Autoclave 134°C",
		shelf_life_days: 30,
		contents: [
			"Scalpel handle",
			"Artery forceps x4",
			"Tissue forceps x2",
			"Needle holder",
			"Scissors (Mayo + Metzenbaum)",
			"Sponge forceps",
			"Towel clips x4",
			"Kidney tray",
			"Gallipot"
		]
	},
	{
		set_code: "CSSD-DEL-01",
		set_name: "Delivery Set",
		department: "Labour Ward",
		sterilization_method: "Steam Autoclave 121°C",
		shelf_life_days: 30,
		contents: [
			"Cord scissors",
			"Cord clamp",
			"Artery forceps x2",
			"Episiotomy scissors",
			"Needle holder",
			"Sponge forceps",
			"Kidney tray",
			"Sterile drapes x2"
		]
	},
	{
		set_code: "CSSD-DRESS-01",
		set_name: "Dressing Set",
		department: "Male Ward",
		sterilization_method: "Steam Autoclave 121°C",
		shelf_life_days: 30,
		contents: [
			"Dressing forceps x2",
			"Scissors",
			"Gallipot",
			"Kidney tray",
			"Gauze pack",
			"Cotton wool pack"
		]
	},
	{
		set_code: "CSSD-SUT-01",
		set_name: "Suture / Minor Surgery Set",
		department: "Emergency / A&E",
		sterilization_method: "Steam Autoclave 134°C",
		shelf_life_days: 30,
		contents: [
			"Needle holder",
			"Toothed forceps",
			"Non-toothed forceps",
			"Scissors",
			"Sponge forceps",
			"Towel clips x2",
			"Kidney tray"
		]
	},
	{
		set_code: "CSSD-DENT-01",
		set_name: "Dental Examination Set",
		department: "Dental",
		sterilization_method: "Steam Autoclave 134°C",
		shelf_life_days: 30,
		contents: [
			"Mouth mirror",
			"Probe",
			"Tweezers",
			"Excavator",
			"Kidney tray",
			"Cotton roll pack"
		]
	},
	{
		set_code: "CSSD-CATH-01",
		set_name: "Catheterization Set",
		department: "ICU",
		sterilization_method: "Steam Autoclave 121°C",
		shelf_life_days: 30,
		contents: [
			"Sterile drapes",
			"Sponge forceps",
			"Gallipot",
			"Kidney tray",
			"Cotton balls pack",
			"Forceps"
		]
	},
	{
		set_code: "CSSD-WOUND-01",
		set_name: "Wound Care Pack",
		department: "OPD",
		sterilization_method: "Steam Autoclave 121°C",
		shelf_life_days: 30,
		contents: [
			"Dressing forceps",
			"Scissors",
			"Gauze pack",
			"Cotton wool",
			"Kidney tray",
			"Adhesive tape"
		]
	},
	{
		set_code: "CSSD-EYE-01",
		set_name: "Eye Examination Set",
		department: "Eye Clinic",
		sterilization_method: "Steam Autoclave 121°C",
		shelf_life_days: 30,
		contents: [
			"Lid retractor",
			"Forceps x2",
			"Scissors",
			"Kidney tray",
			"Gauze pack"
		]
	}
];
function fmtDay(iso) {
	if (!iso) return "—";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	});
}
function fmtTime(iso) {
	if (!iso) return "—";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short"
	}) + " " + d.toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function daysLeft(expiry) {
	if (!expiry) return null;
	const d = new Date(expiry).getTime();
	if (Number.isNaN(d)) return null;
	return Math.ceil((d - Date.now()) / 864e5);
}
function todayKey() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function randCode(prefix) {
	return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}
function contentsOf(row) {
	if (Array.isArray(row.contents)) return row.contents.map((x) => String(x));
	if (typeof row.contents === "string" && row.contents.trim()) {
		try {
			const p = JSON.parse(row.contents);
			if (Array.isArray(p)) return p.map((x) => String(x));
		} catch {}
		return row.contents.split("\n").map((s) => s.trim()).filter(Boolean);
	}
	return [];
}
function itemsOf(row) {
	if (Array.isArray(row.items)) return row.items;
	if (typeof row.items === "string" && row.items.trim()) try {
		const p = JSON.parse(row.items);
		if (Array.isArray(p)) return p;
	} catch {}
	return [];
}
function itemsLabel(row) {
	const parts = itemsOf(row).map((i) => (i.set_name || i.name || "Set") + " × " + (i.qty || 1));
	if (row.custom_items) parts.push(String(row.custom_items));
	return parts.length ? parts.join(" · ") : "—";
}
var BADGE = {
	requested: "bg-blue-600 text-white",
	received: "bg-indigo-600 text-white",
	washing: "bg-cyan-600 text-white",
	packing: "bg-violet-600 text-white",
	sterilizing: "bg-amber-500 text-white",
	ready: "bg-emerald-600 text-white",
	issued: "bg-teal-600 text-white",
	cancelled: "bg-slate-400 text-white",
	running: "bg-amber-500 text-white",
	passed: "bg-emerald-600 text-white",
	failed: "bg-red-600 text-white",
	in_stock: "bg-emerald-600 text-white",
	expired: "bg-rose-600 text-white",
	recalled: "bg-red-600 text-white",
	used: "bg-slate-500 text-white",
	in_reprocessing: "bg-orange-500 text-white",
	reprocessed: "bg-emerald-600 text-white",
	Routine: "bg-slate-200 text-slate-700",
	Urgent: "bg-amber-200 text-amber-900",
	Emergency: "bg-red-600 text-white",
	Good: "bg-emerald-100 text-emerald-800",
	Soiled: "bg-amber-100 text-amber-800",
	Damaged: "bg-red-100 text-red-800",
	Incomplete: "bg-orange-100 text-orange-800"
};
function StatusBadge({ value }) {
	const v = String(value || "—");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-black " + (BADGE[v] || "bg-slate-200 text-slate-700"),
		children: v
	});
}
function HospitalCssd() {
	const { user, profile } = useAuth();
	const hosp = useHospital();
	const hospitalId = hosp?.hospital?.id ?? null;
	const hospitalName = hosp?.hospital?.name || "Hospital";
	const operatorName = profile?.full_name || user?.email || "CSSD Officer";
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [sets, setSets] = (0, import_react.useState)([]);
	const [requests, setRequests] = (0, import_react.useState)([]);
	const [cycles, setCycles] = (0, import_react.useState)([]);
	const [packs, setPacks] = (0, import_react.useState)([]);
	const [returnsList, setReturnsList] = (0, import_react.useState)([]);
	const [showReqForm, setShowReqForm] = (0, import_react.useState)(false);
	const [reqDept, setReqDept] = (0, import_react.useState)("Theatre / OT");
	const [reqBy, setReqBy] = (0, import_react.useState)(operatorName);
	const [reqPriority, setReqPriority] = (0, import_react.useState)("Routine");
	const [reqPatient, setReqPatient] = (0, import_react.useState)("");
	const [reqCustom, setReqCustom] = (0, import_react.useState)("");
	const [reqNotes, setReqNotes] = (0, import_react.useState)("");
	const [reqItems, setReqItems] = (0, import_react.useState)([{
		set_id: "",
		set_name: "",
		qty: 1
	}]);
	const [savingReq, setSavingReq] = (0, import_react.useState)(false);
	const [showCycleForm, setShowCycleForm] = (0, import_react.useState)(false);
	const [cycMachine, setCycMachine] = (0, import_react.useState)("Autoclave 1");
	const [cycMethod, setCycMethod] = (0, import_react.useState)("Steam Autoclave 121°C");
	const [cycTemp, setCycTemp] = (0, import_react.useState)("121");
	const [cycPressure, setCycPressure] = (0, import_react.useState)("15");
	const [cycDuration, setCycDuration] = (0, import_react.useState)("30");
	const [cycOperator, setCycOperator] = (0, import_react.useState)(operatorName);
	const [cycItems, setCycItems] = (0, import_react.useState)([{
		set_id: "",
		set_name: "",
		qty: 1
	}]);
	const [savingCycle, setSavingCycle] = (0, import_react.useState)(false);
	const [showSetForm, setShowSetForm] = (0, import_react.useState)(false);
	const [setName, setSetName] = (0, import_react.useState)("");
	const [setCode, setSetCode] = (0, import_react.useState)("");
	const [setDept, setSetDept] = (0, import_react.useState)("Theatre / OT");
	const [setMethod, setSetMethod] = (0, import_react.useState)("Steam Autoclave 121°C");
	const [setShelf, setSetShelf] = (0, import_react.useState)("30");
	const [setContents, setSetContents] = (0, import_react.useState)("");
	const [savingSet, setSavingSet] = (0, import_react.useState)(false);
	const [seedingSets, setSeedingSets] = (0, import_react.useState)(false);
	const [showReturnForm, setShowReturnForm] = (0, import_react.useState)(false);
	const [retDept, setRetDept] = (0, import_react.useState)("Theatre / OT");
	const [retBy, setRetBy] = (0, import_react.useState)("");
	const [retItems, setRetItems] = (0, import_react.useState)("");
	const [retQty, setRetQty] = (0, import_react.useState)("1");
	const [retCondition, setRetCondition] = (0, import_react.useState)("Soiled");
	const [retNotes, setRetNotes] = (0, import_react.useState)("");
	const [savingReturn, setSavingReturn] = (0, import_react.useState)(false);
	const [issuePack, setIssuePack] = (0, import_react.useState)(null);
	const [issueDept, setIssueDept] = (0, import_react.useState)("Theatre / OT");
	const [issueTo, setIssueTo] = (0, import_react.useState)("");
	const [issuing, setIssuing] = (0, import_react.useState)(false);
	const [completeCycle, setCompleteCycle] = (0, import_react.useState)(null);
	const [chemResult, setChemResult] = (0, import_react.useState)("Pass");
	const [bioResult, setBioResult] = (0, import_react.useState)("Pass");
	const [failReason, setFailReason] = (0, import_react.useState)("");
	const [completing, setCompleting] = (0, import_react.useState)(false);
	const loadAll = async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const [s, r, c, p, rt] = await Promise.all([
				supabase.from("hospital_cssd_sets").select("*").eq("hospital_id", hospitalId).order("set_name", { ascending: true }),
				supabase.from("hospital_cssd_requests").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
				supabase.from("hospital_cssd_cycles").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
				supabase.from("hospital_cssd_packs").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
				supabase.from("hospital_cssd_returns").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500)
			]);
			if (s.error) throw s.error;
			setSets(s.data || []);
			setRequests(r.data || []);
			setCycles(c.data || []);
			setPacks(p.data || []);
			setReturnsList(rt.data || []);
		} catch (e) {
			toast.error(e?.message || "Could not load CSSD records. Run hospital-cssd.sql first.");
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		loadAll();
	}, [hospitalId]);
	const q = search.trim().toLowerCase();
	const matchQ = (hay) => !q || hay.toLowerCase().includes(q);
	const byStatus = (rows, field = "status") => statusFilter === "all" ? rows : rows.filter((r) => String(r[field] || "") === statusFilter);
	const requestsToday = (0, import_react.useMemo)(() => requests.filter((r) => String(r.created_at || "").slice(0, 10) === todayKey()).length, [requests]);
	const washingCount = (0, import_react.useMemo)(() => requests.filter((r) => r.status === "washing").length + returnsList.filter((r) => r.status === "washing").length, [requests, returnsList]);
	const sterilizingCount = (0, import_react.useMemo)(() => cycles.filter((c) => c.status === "running").length, [cycles]);
	const readyPacks = (0, import_react.useMemo)(() => packs.filter((p) => p.status === "in_stock"), [packs]);
	const expiringSoon = (0, import_react.useMemo)(() => readyPacks.filter((p) => {
		const d = daysLeft(p.expiry_at);
		return d !== null && d >= 0 && d <= 7;
	}), [readyPacks]);
	const expiredPacks = (0, import_react.useMemo)(() => packs.filter((p) => p.status === "in_stock" && (daysLeft(p.expiry_at) ?? 999) < 0), [packs]);
	const failedCycles = (0, import_react.useMemo)(() => cycles.filter((c) => c.status === "failed"), [cycles]);
	const urgentOpen = (0, import_react.useMemo)(() => requests.filter((r) => (r.priority === "Urgent" || r.priority === "Emergency") && !["issued", "cancelled"].includes(String(r.status || ""))), [requests]);
	const pipeline = (0, import_react.useMemo)(() => {
		return [
			"requested",
			"received",
			"washing",
			"packing",
			"sterilizing",
			"ready",
			"issued"
		].map((s) => ({
			stage: s,
			count: requests.filter((r) => r.status === s).length
		}));
	}, [requests]);
	const fRequests = (0, import_react.useMemo)(() => byStatus(requests.filter((r) => matchQ([
		r.request_no,
		r.department,
		r.requested_by_name,
		r.patient_name,
		itemsLabel(r)
	].join(" ")))), [
		requests,
		q,
		statusFilter
	]);
	const fCycles = (0, import_react.useMemo)(() => byStatus(cycles.filter((c) => matchQ([
		c.cycle_no,
		c.machine,
		c.method,
		c.operator_name
	].join(" ")))), [
		cycles,
		q,
		statusFilter
	]);
	const fPacks = (0, import_react.useMemo)(() => byStatus(packs.filter((p) => matchQ([
		p.pack_code,
		p.set_name,
		p.cycle_no,
		p.issued_to_department,
		p.issued_to_name
	].join(" ")))), [
		packs,
		q,
		statusFilter
	]);
	const fSets = (0, import_react.useMemo)(() => sets.filter((s) => matchQ([
		s.set_code,
		s.set_name,
		s.department,
		s.sterilization_method
	].join(" "))), [sets, q]);
	const fReturns = (0, import_react.useMemo)(() => byStatus(returnsList.filter((r) => matchQ([
		r.department,
		r.returned_by_name,
		r.items_description,
		r.condition
	].join(" ")))), [
		returnsList,
		q,
		statusFilter
	]);
	const seedDefaultSets = async () => {
		if (!hospitalId) return;
		setSeedingSets(true);
		try {
			const rows = DEFAULT_SETS.map((s) => ({
				hospital_id: hospitalId,
				set_code: s.set_code,
				set_name: s.set_name,
				department: s.department,
				description: "Standard " + s.set_name,
				contents: s.contents,
				sterilization_method: s.sterilization_method,
				shelf_life_days: s.shelf_life_days,
				is_active: true,
				created_by: operatorName
			}));
			const { error } = await supabase.from("hospital_cssd_sets").upsert(rows, { onConflict: "hospital_id,set_code" });
			if (error) throw error;
			toast.success("Default sets loaded.");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not load default sets.");
		} finally {
			setSeedingSets(false);
		}
	};
	const createSet = async () => {
		if (!hospitalId) return;
		if (!setName.trim()) {
			toast.error("Enter the set name.");
			return;
		}
		setSavingSet(true);
		try {
			const code = (setCode.trim() || "CSSD-" + setName.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "")).slice(0, 40);
			const contents = setContents.split("\n").map((s) => s.trim()).filter(Boolean);
			const { error } = await supabase.from("hospital_cssd_sets").insert({
				hospital_id: hospitalId,
				set_code: code,
				set_name: setName.trim(),
				department: setDept,
				description: "",
				contents,
				sterilization_method: setMethod,
				shelf_life_days: Number(setShelf) || 30,
				is_active: true,
				created_by: operatorName
			});
			if (error) throw error;
			toast.success(setName.trim() + " added to the catalog.");
			setSetName("");
			setSetCode("");
			setSetContents("");
			setSetShelf("30");
			setShowSetForm(false);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not save set.");
		} finally {
			setSavingSet(false);
		}
	};
	const toggleSetActive = async (row) => {
		try {
			const { error } = await supabase.from("hospital_cssd_sets").update({ is_active: !row.is_active }).eq("id", row.id);
			if (error) throw error;
			toast.success(row.set_name + (row.is_active ? " deactivated." : " activated."));
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update set.");
		}
	};
	const createRequest = async () => {
		if (!hospitalId) return;
		const items = reqItems.filter((i) => i.set_id).map((i) => ({
			set_id: i.set_id,
			set_name: i.set_name,
			qty: Number(i.qty) || 1
		}));
		if (!items.length && !reqCustom.trim()) {
			toast.error("Pick at least one set or describe the items needed.");
			return;
		}
		setSavingReq(true);
		try {
			const { error } = await supabase.from("hospital_cssd_requests").insert({
				hospital_id: hospitalId,
				request_no: randCode("REQ"),
				department: reqDept,
				requested_by: reqBy.trim() || operatorName,
				requested_by_name: reqBy.trim() || operatorName,
				priority: reqPriority,
				patient_name: reqPatient.trim() || null,
				items,
				custom_items: reqCustom.trim() || null,
				notes: reqNotes.trim() || null,
				status: "requested",
				created_by: operatorName
			});
			if (error) throw error;
			toast.success("Request sent to CSSD.");
			setReqItems([{
				set_id: "",
				set_name: "",
				qty: 1
			}]);
			setReqCustom("");
			setReqNotes("");
			setReqPatient("");
			setShowReqForm(false);
			setTab("requests");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not save request.");
		} finally {
			setSavingReq(false);
		}
	};
	const advanceRequest = async (row) => {
		const step = REQUEST_FLOW[String(row.status || "")];
		if (!step) return;
		try {
			const patch = { status: step.next };
			if (step.next === "received") patch.received_at = (/* @__PURE__ */ new Date()).toISOString();
			if (step.next === "issued") patch.issued_at = (/* @__PURE__ */ new Date()).toISOString();
			const { error } = await supabase.from("hospital_cssd_requests").update(patch).eq("id", row.id);
			if (error) throw error;
			toast.success("Request " + row.request_no + " → " + step.next);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update request.");
		}
	};
	const cancelRequest = async (row) => {
		try {
			const { error } = await supabase.from("hospital_cssd_requests").update({ status: "cancelled" }).eq("id", row.id);
			if (error) throw error;
			toast.success("Request cancelled.");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not cancel request.");
		}
	};
	const startCycle = async () => {
		if (!hospitalId) return;
		const items = cycItems.filter((i) => i.set_id).map((i) => ({
			set_id: i.set_id,
			set_name: i.set_name,
			qty: Number(i.qty) || 1
		}));
		if (!items.length) {
			toast.error("Pick at least one set to sterilize.");
			return;
		}
		setSavingCycle(true);
		try {
			const total = items.reduce((n, i) => n + (i.qty || 0), 0);
			const { error } = await supabase.from("hospital_cssd_cycles").insert({
				hospital_id: hospitalId,
				cycle_no: "CYC-" + todayKey().replace(/-/g, "") + "-" + String(cycles.length + 1).padStart(3, "0"),
				machine: cycMachine,
				method: cycMethod,
				temperature_c: Number(cycTemp) || null,
				pressure_kpa: Number(cycPressure) || null,
				duration_min: Number(cycDuration) || null,
				operator_name: cycOperator.trim() || operatorName,
				started_at: (/* @__PURE__ */ new Date()).toISOString(),
				status: "running",
				packs_count: total,
				created_by: operatorName,
				failure_reason: JSON.stringify(items)
			});
			if (error) throw error;
			toast.success("Sterilization cycle started.");
			setCycItems([{
				set_id: "",
				set_name: "",
				qty: 1
			}]);
			setShowCycleForm(false);
			setTab("cycles");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not start cycle.");
		} finally {
			setSavingCycle(false);
		}
	};
	const cycleManifest = (row) => {
		try {
			const p = JSON.parse(String(row.failure_reason || ""));
			if (Array.isArray(p)) return p;
		} catch {}
		return [];
	};
	const completeCycleNow = async () => {
		const row = completeCycle;
		if (!row) return;
		setCompleting(true);
		try {
			const passed = chemResult === "Pass" && bioResult === "Pass";
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const { error } = await supabase.from("hospital_cssd_cycles").update({
				completed_at: now,
				chemical_indicator: chemResult,
				biological_indicator: bioResult,
				status: passed ? "passed" : "failed",
				failure_reason: passed ? null : failReason.trim() || "Indicator failed - reprocess all packs"
			}).eq("id", row.id);
			if (error) throw error;
			const manifest = cycleManifest(row);
			if (manifest.length) {
				const packRows = [];
				for (const item of manifest) {
					const setRow = sets.find((s) => s.id === item.set_id);
					const shelf = Number(setRow?.shelf_life_days || 30);
					for (let k = 0; k < (Number(item.qty) || 1); k++) {
						const sterilized = new Date(now);
						const expiry = new Date(sterilized.getTime() + shelf * 864e5);
						packRows.push({
							hospital_id: hospitalId,
							pack_code: randCode("PK"),
							set_id: item.set_id || null,
							set_name: item.set_name || setRow?.set_name || "Set",
							cycle_id: row.id,
							cycle_no: row.cycle_no,
							packed_by: row.operator_name || operatorName,
							sterilized_at: now,
							expiry_at: passed ? expiry.toISOString() : null,
							status: passed ? "in_stock" : "in_reprocessing",
							notes: passed ? "" : "Cycle failed - reprocess",
							created_by: operatorName
						});
					}
				}
				if (packRows.length) {
					const { error: pErr } = await supabase.from("hospital_cssd_packs").insert(packRows);
					if (pErr) throw pErr;
				}
			}
			toast.success(passed ? "Cycle PASSED - packs are now in stock." : "Cycle FAILED - packs sent to reprocessing.");
			setCompleteCycle(null);
			setFailReason("");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not complete cycle.");
		} finally {
			setCompleting(false);
		}
	};
	const issuePackNow = async () => {
		const row = issuePack;
		if (!row) return;
		setIssuing(true);
		try {
			const { error } = await supabase.from("hospital_cssd_packs").update({
				status: "issued",
				issued_to_department: issueDept,
				issued_to_name: issueTo.trim() || operatorName,
				issued_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", row.id);
			if (error) throw error;
			toast.success(row.pack_code + " issued to " + issueDept + ".");
			setIssuePack(null);
			setIssueTo("");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not issue pack.");
		} finally {
			setIssuing(false);
		}
	};
	const setPackStatus = async (row, status, note = "") => {
		try {
			const { error } = await supabase.from("hospital_cssd_packs").update({
				status,
				notes: note || row.notes || ""
			}).eq("id", row.id);
			if (error) throw error;
			toast.success(row.pack_code + " → " + status);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update pack.");
		}
	};
	const logReturn = async () => {
		if (!hospitalId) return;
		if (!retItems.trim()) {
			toast.error("Describe the returned instruments.");
			return;
		}
		setSavingReturn(true);
		try {
			const { error } = await supabase.from("hospital_cssd_returns").insert({
				hospital_id: hospitalId,
				department: retDept,
				returned_by_name: retBy.trim() || "Department",
				items_description: retItems.trim(),
				quantity: Number(retQty) || 1,
				condition: retCondition,
				notes: retNotes.trim() || null,
				status: "received",
				received_at: (/* @__PURE__ */ new Date()).toISOString(),
				created_by: operatorName
			});
			if (error) throw error;
			toast.success("Used instruments received from " + retDept + ".");
			setRetItems("");
			setRetQty("1");
			setRetNotes("");
			setRetBy("");
			setShowReturnForm(false);
			setTab("returns");
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not log return.");
		} finally {
			setSavingReturn(false);
		}
	};
	const advanceReturn = async (row) => {
		const step = RETURN_FLOW[String(row.status || "")];
		if (!step) return;
		try {
			const { error } = await supabase.from("hospital_cssd_returns").update({ status: step.next }).eq("id", row.id);
			if (error) throw error;
			toast.success("Return → " + step.next);
			await loadAll();
		} catch (e) {
			toast.error(e?.message || "Could not update return.");
		}
	};
	const setRowPicker = (items, idx, setId) => {
		const found = sets.find((s) => s.id === setId);
		return items.map((it, i) => i === idx ? {
			...it,
			set_id: setId,
			set_name: found?.set_name || ""
		} : it);
	};
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-black",
			children: "CSSD Sterile"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-slate-500",
			children: "No hospital selected. Open this page from a hospital account."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-gradient-to-br from-sky-50 via-violet-50 to-rose-50 p-3 sm:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-rose-500 p-5 sm:p-6 text-white shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-black uppercase tracking-widest text-white/80",
								children: "Central Sterile Services Department"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-1 text-3xl sm:text-4xl font-black flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowflake, { className: "h-9 w-9" }), " CSSD Sterile"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-white/85",
								children: [hospitalName, " · Wash · Pack · Sterilize · Issue · Track"]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => void loadAll(),
									disabled: loading,
									className: "rounded-full bg-white text-violet-700 hover:bg-violet-100 font-black",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-4 w-4" }),
										" ",
										loading ? "Loading…" : "Refresh"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => {
										setShowReqForm(true);
										setTab("requests");
									},
									className: "rounded-full bg-emerald-400 text-emerald-950 hover:bg-emerald-300 font-black",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " New Request"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => {
										setShowCycleForm(true);
										setTab("cycles");
									},
									className: "rounded-full bg-amber-300 text-amber-950 hover:bg-amber-200 font-black",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "mr-1 h-4 w-4" }), " Start Cycle"]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3",
						children: [
							{
								label: "Requests Today",
								value: requestsToday,
								cls: "bg-blue-500"
							},
							{
								label: "In Washing",
								value: washingCount,
								cls: "bg-cyan-500"
							},
							{
								label: "Cycles Running",
								value: sterilizingCount,
								cls: "bg-amber-500"
							},
							{
								label: "Ready Packs",
								value: readyPacks.length,
								cls: "bg-emerald-500"
							},
							{
								label: "Expiring ≤ 7 Days",
								value: expiringSoon.length,
								cls: "bg-orange-500"
							},
							{
								label: "Failed Cycles",
								value: failedCycles.length,
								cls: "bg-red-500"
							}
						].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl p-3 text-white shadow " + c.cls,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-black uppercase tracking-wide text-white/85",
								children: c.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-3xl font-black",
								children: c.value
							})]
						}, c.label))
					}),
					(expiredPacks.length > 0 || expiringSoon.length > 0 || urgentOpen.length > 0 || failedCycles.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [
							expiredPacks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-white px-3 py-1 text-xs font-black text-rose-700",
								children: [
									"⚠ ",
									expiredPacks.length,
									" pack(s) EXPIRED — do not issue"
								]
							}),
							expiringSoon.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-white px-3 py-1 text-xs font-black text-orange-700",
								children: [
									"⏰ ",
									expiringSoon.length,
									" pack(s) expire within 7 days"
								]
							}),
							urgentOpen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-white px-3 py-1 text-xs font-black text-red-700",
								children: [
									"🚨 ",
									urgentOpen.length,
									" urgent / emergency request(s) open"
								]
							}),
							failedCycles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-white px-3 py-1 text-xs font-black text-red-700",
								children: [
									"❌ ",
									failedCycles.length,
									" failed cycle(s) — packs in reprocessing"
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[220px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search pack code, set, department, request no…",
							className: "pl-10 h-11 rounded-full bg-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: statusFilter,
						onChange: (e) => setStatusFilter(e.target.value),
						className: "h-11 rounded-full border bg-white px-3 text-sm font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All statuses"
						}), [
							"requested",
							"received",
							"washing",
							"packing",
							"sterilizing",
							"ready",
							"issued",
							"running",
							"passed",
							"failed",
							"in_stock",
							"expired",
							"recalled",
							"used",
							"in_reprocessing",
							"reprocessed",
							"cancelled"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s,
							children: s
						}, s))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						className: "bg-violet-600 text-white rounded-full px-3 py-1.5",
						children: ["Operator: ", operatorName]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: tab,
				onValueChange: setTab,
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "flex flex-wrap h-auto gap-1 rounded-2xl bg-white p-1.5 shadow",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "overview",
								className: "rounded-full data-[state=active]:bg-violet-600 data-[state=active]:text-white font-black",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "mr-1 h-4 w-4" }), " Overview"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "requests",
								className: "rounded-full data-[state=active]:bg-pink-600 data-[state=active]:text-white font-black",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "mr-1 h-4 w-4" }),
									" Requests (",
									requests.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "cycles",
								className: "rounded-full data-[state=active]:bg-amber-500 data-[state=active]:text-white font-black",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "mr-1 h-4 w-4" }),
									" Sterilization (",
									cycles.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "packs",
								className: "rounded-full data-[state=active]:bg-emerald-600 data-[state=active]:text-white font-black",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "mr-1 h-4 w-4" }),
									" Packs & Stock (",
									packs.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "sets",
								className: "rounded-full data-[state=active]:bg-cyan-600 data-[state=active]:text-white font-black",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boxes, { className: "mr-1 h-4 w-4" }),
									" Sets Catalog (",
									sets.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "returns",
								className: "rounded-full data-[state=active]:bg-slate-600 data-[state=active]:text-white font-black",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "mr-1 h-4 w-4" }),
									" Returns (",
									returnsList.length,
									")"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "overview",
						className: "mt-4 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-white p-5 shadow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-black text-violet-700 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-5 w-5" }), " Live Pipeline — where every request sits now"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4 grid grid-cols-2 md:grid-cols-7 gap-2",
									children: pipeline.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border-2 border-violet-100 bg-violet-50 p-3 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] font-black uppercase text-violet-600",
											children: [
												i + 1,
												". ",
												p.stage
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-3xl font-black text-slate-800",
											children: p.count
										})]
									}, p.stage))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid gap-3 md:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 p-4 text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-black uppercase",
												children: "How CSSD works"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed",
												children: "Department requests a set → used instruments come back → wash → inspect & pack → sterilize in the autoclave → pass indicators → pack sits in stock → issue to the department."
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-black uppercase",
												children: "Never issue a failed pack"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed",
												children: "If chemical OR biological indicator fails, the whole cycle fails. Packs go to reprocessing — they never enter stock."
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-4 text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-black uppercase",
												children: "Expiry is automatic"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed",
												children: "Every pack expires after its set shelf-life (default 30 days). Expired packs are flagged red and must not be issued."
											})]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 md:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-white p-5 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-pink-600",
									children: "Latest Requests"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 space-y-2",
									children: [requests.slice(0, 5).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 rounded-xl bg-pink-50 px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm font-black truncate",
												children: [
													r.request_no,
													" · ",
													r.department
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500 truncate",
												children: itemsLabel(r)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: r.status })]
									}, r.id)), !requests.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "No requests yet — create the first one above."
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-white p-5 shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-emerald-600",
									children: "Ready Packs — issue in one tap"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 space-y-2",
									children: [readyPacks.slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm font-black truncate",
												children: [
													p.pack_code,
													" · ",
													p.set_name
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-slate-500",
												children: [
													"Expires ",
													fmtDay(p.expiry_at),
													(daysLeft(p.expiry_at) ?? 999) <= 7 ? " · ⚠ expiring soon" : ""
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "rounded-full bg-emerald-600 font-black",
											onClick: () => {
												setIssuePack(p);
												setIssueDept("Theatre / OT");
											},
											children: "Issue"
										})]
									}, p.id)), !readyPacks.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "No packs in stock. Run a sterilization cycle to create packs."
									})]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "requests",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => setShowReqForm((v) => !v),
									className: "rounded-full bg-pink-600 font-black",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }),
										" ",
										showReqForm ? "Hide Form" : "New Request"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "self-center text-xs font-bold text-slate-500",
									children: "Departments request sterile sets here. CSSD moves each request: Received → Washing → Packing → Sterilization → Ready → Issued."
								})]
							}),
							showReqForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200 p-5 shadow",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-pink-700",
										children: "New Sterile Request"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid gap-3 md:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: reqDept,
												onChange: (e) => setReqDept(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: DEPARTMENTS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: d,
													children: d
												}, d))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Requested by" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: reqBy,
												onChange: (e) => setReqBy(e.target.value),
												className: "mt-1 bg-white",
												placeholder: "Name of requester"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Priority" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: reqPriority,
												onChange: (e) => setReqPriority(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: PRIORITIES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: p,
													children: p
												}, p))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Patient (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: reqPatient,
												onChange: (e) => setReqPatient(e.target.value),
												className: "mt-1 bg-white",
												placeholder: "Patient name / theatre list"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: reqNotes,
													onChange: (e) => setReqNotes(e.target.value),
													className: "mt-1 bg-white",
													placeholder: "e.g. Needed before 10am theatre list"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Sets needed" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-1 space-y-2",
												children: reqItems.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: it.set_id,
															onChange: (e) => setReqItems(setRowPicker(reqItems, idx, e.target.value)),
															className: "h-10 flex-1 rounded-lg border bg-white px-2 text-sm font-bold",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: "",
																children: "— Pick a set —"
															}), sets.filter((s) => s.is_active).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: s.id,
																children: [
																	s.set_name,
																	" (",
																	s.set_code,
																	")"
																]
															}, s.id))]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															type: "number",
															min: 1,
															value: it.qty,
															onChange: (e) => setReqItems(reqItems.map((x, i) => i === idx ? {
																...x,
																qty: e.target.value
															} : x)),
															className: "w-20 bg-white"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															variant: "outline",
															size: "sm",
															className: "rounded-full",
															onClick: () => setReqItems(reqItems.filter((_, i) => i !== idx)),
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
														})
													]
												}, idx))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												size: "sm",
												className: "mt-2 rounded-full font-black",
												onClick: () => setReqItems([...reqItems, {
													set_id: "",
													set_name: "",
													qty: 1
												}]),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " Add another set"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Other items (free text)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: reqCustom,
											onChange: (e) => setReqCustom(e.target.value),
											className: "mt-1 bg-white",
											placeholder: "e.g. 2 extra kidney trays, 1 instrument tray"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void createRequest(),
										disabled: savingReq,
										className: "mt-4 rounded-full bg-pink-600 font-black",
										children: savingReq ? "Sending…" : "Send Request to CSSD"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-3xl bg-white p-4 shadow overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Request" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Department" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Items" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Priority" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Created" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [fRequests.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "font-black",
										children: [r.request_no, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-normal text-slate-500",
											children: [r.requested_by_name || "", r.patient_name ? " · " + r.patient_name : ""]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.department }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "max-w-[260px] text-xs",
										children: itemsLabel(r)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: r.priority }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: r.status }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs",
										children: fmtTime(r.created_at)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1",
										children: [REQUEST_FLOW[String(r.status || "")] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: "rounded-full bg-pink-600 font-black",
											onClick: () => void advanceRequest(r),
											children: REQUEST_FLOW[String(r.status)].label
										}), !["issued", "cancelled"].includes(String(r.status || "")) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full",
											onClick: () => void cancelRequest(r),
											children: "Cancel"
										})]
									}) })
								] }, r.id)), !fRequests.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 7,
									className: "py-8 text-center text-slate-500",
									children: "No requests match. Create one with “New Request”."
								}) })] })] })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "cycles",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => setShowCycleForm((v) => !v),
									className: "rounded-full bg-amber-500 font-black text-amber-950",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "mr-1 h-4 w-4" }),
										" ",
										showCycleForm ? "Hide Form" : "Start Sterilization Cycle"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "self-center text-xs font-bold text-slate-500",
									children: "Complete a cycle with chemical + biological indicators. Both must PASS or the packs go to reprocessing."
								})]
							}),
							showCycleForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 p-5 shadow",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-amber-700",
										children: "Start Sterilization Cycle"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid gap-3 md:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Machine" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: cycMachine,
												onChange: (e) => setCycMachine(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: MACHINES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: m,
													children: m
												}, m))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Method" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: cycMethod,
												onChange: (e) => setCycMethod(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: METHODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: m,
													children: m
												}, m))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Operator" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: cycOperator,
												onChange: (e) => setCycOperator(e.target.value),
												className: "mt-1 bg-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Temperature (°C)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: cycTemp,
												onChange: (e) => setCycTemp(e.target.value),
												className: "mt-1 bg-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Pressure (kPa)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: cycPressure,
												onChange: (e) => setCycPressure(e.target.value),
												className: "mt-1 bg-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Duration (minutes)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: cycDuration,
												onChange: (e) => setCycDuration(e.target.value),
												className: "mt-1 bg-white"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Sets inside this cycle" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-1 space-y-2",
												children: cycItems.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
															value: it.set_id,
															onChange: (e) => setCycItems(setRowPicker(cycItems, idx, e.target.value)),
															className: "h-10 flex-1 rounded-lg border bg-white px-2 text-sm font-bold",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																value: "",
																children: "— Pick a set —"
															}), sets.filter((s) => s.is_active).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																value: s.id,
																children: [
																	s.set_name,
																	" (",
																	s.set_code,
																	")"
																]
															}, s.id))]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															type: "number",
															min: 1,
															value: it.qty,
															onChange: (e) => setCycItems(cycItems.map((x, i) => i === idx ? {
																...x,
																qty: e.target.value
															} : x)),
															className: "w-20 bg-white"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															variant: "outline",
															size: "sm",
															className: "rounded-full",
															onClick: () => setCycItems(cycItems.filter((_, i) => i !== idx)),
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
														})
													]
												}, idx))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												size: "sm",
												className: "mt-2 rounded-full font-black",
												onClick: () => setCycItems([...cycItems, {
													set_id: "",
													set_name: "",
													qty: 1
												}]),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " Add another set"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void startCycle(),
										disabled: savingCycle,
										className: "mt-4 rounded-full bg-amber-500 font-black text-amber-950",
										children: savingCycle ? "Starting…" : "Start Cycle"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-3xl bg-white p-4 shadow overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Cycle" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Machine / Method" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Temp · Pressure · Time" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Packs" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Indicators" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [fCycles.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "font-black",
										children: [c.cycle_no, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] font-normal text-slate-500",
											children: [
												c.operator_name || "",
												" · ",
												fmtTime(c.started_at)
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [c.machine, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-500",
										children: c.method
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-xs",
										children: [
											c.temperature_c ?? "—",
											"°C · ",
											c.pressure_kpa ?? "—",
											" kPa · ",
											c.duration_min ?? "—",
											" min"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-xs",
										children: [
											c.packs_count || 0,
											" pack(s)",
											cycleManifest(c).length > 0 && c.status === "running" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-slate-500",
												children: cycleManifest(c).map((m) => (m.set_name || "Set") + " × " + (m.qty || 1)).join(", ")
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-xs",
										children: [
											"Chem: ",
											c.chemical_indicator || "—",
											" · Bio: ",
											c.biological_indicator || "—",
											c.status === "failed" && c.failure_reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-red-600 font-bold",
												children: c.failure_reason
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: c.status }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: c.status === "running" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										className: "rounded-full bg-amber-500 font-black text-amber-950",
										onClick: () => {
											setCompleteCycle(c);
											setChemResult("Pass");
											setBioResult("Pass");
											setFailReason("");
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mr-1 h-4 w-4" }), " Complete"]
									}) })
								] }, c.id)), !fCycles.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 7,
									className: "py-8 text-center text-slate-500",
									children: "No cycles yet. Start the first one above."
								}) })] })] })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "packs",
						className: "mt-4 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "self-center text-xs font-bold text-slate-500",
								children: "Packs are created automatically when a cycle PASSES. Issue only in-stock packs. Expired packs are red — never issue them."
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-3xl bg-white p-4 shadow overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Pack Code" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Set" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Cycle" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Sterilized" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expiry" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Issued To" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [fPacks.map((p) => {
								const d = daysLeft(p.expiry_at);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: p.status === "in_stock" && d !== null && d < 0 ? "bg-rose-50" : p.status === "in_stock" && d !== null && d <= 7 ? "bg-amber-50" : "",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "font-black",
											children: p.pack_code
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: p.set_name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-xs",
											children: p.cycle_no || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-xs",
											children: fmtDay(p.sterilized_at)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
											className: "text-xs font-black",
											children: [fmtDay(p.expiry_at), d !== null && p.status === "in_stock" ? d < 0 ? " · EXPIRED" : d <= 7 ? " · " + d + " day(s) left" : "" : ""]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: p.status }) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-xs",
											children: p.issued_to_department ? p.issued_to_department + (p.issued_to_name ? " · " + p.issued_to_name : "") : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-1",
											children: [
												p.status === "in_stock" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													className: "rounded-full bg-emerald-600 font-black",
													onClick: () => {
														setIssuePack(p);
														setIssueDept("Theatre / OT");
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageCheck, { className: "mr-1 h-4 w-4" }), " Issue"]
												}),
												p.status === "issued" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full",
													onClick: () => void setPackStatus(p, "used"),
													children: "Mark Used"
												}),
												["in_stock", "issued"].includes(String(p.status)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full text-red-600",
													onClick: () => void setPackStatus(p, "recalled", "Recalled by CSSD"),
													children: "Recall"
												}),
												p.status === "recalled" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full",
													onClick: () => void setPackStatus(p, "in_reprocessing", "Recalled - reprocess"),
													children: "Reprocess"
												})
											]
										}) })
									]
								}, p.id);
							}), !fPacks.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								colSpan: 8,
								className: "py-8 text-center text-slate-500",
								children: "No packs yet. Packs appear here when a cycle passes."
							}) })] })] })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "sets",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: () => setShowSetForm((v) => !v),
										className: "rounded-full bg-cyan-600 font-black",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }),
											" ",
											showSetForm ? "Hide Form" : "Add Set"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: () => void seedDefaultSets(),
										disabled: seedingSets,
										variant: "outline",
										className: "rounded-full font-black",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1 h-4 w-4" }),
											" ",
											seedingSets ? "Loading…" : "Load Default Sets"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "self-center text-xs font-bold text-slate-500",
										children: "A set is one sterile pack: its instruments, its method, its shelf-life. The default 8 cover theatre, delivery, dressing, dental, eye and more."
									})
								]
							}),
							showSetForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-cyan-200 p-5 shadow",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-cyan-700",
										children: "Add Instrument Set"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid gap-3 md:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Set name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: setName,
												onChange: (e) => setSetName(e.target.value),
												className: "mt-1 bg-white",
												placeholder: "e.g. Minor Surgery Set"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Set code (auto if empty)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: setCode,
												onChange: (e) => setSetCode(e.target.value),
												className: "mt-1 bg-white",
												placeholder: "e.g. CSSD-MIN-01"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: setDept,
												onChange: (e) => setSetDept(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: DEPARTMENTS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: d,
													children: d
												}, d))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Sterilization method" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: setMethod,
												onChange: (e) => setSetMethod(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: METHODS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: m,
													children: m
												}, m))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Shelf-life (days)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: setShelf,
												onChange: (e) => setSetShelf(e.target.value),
												className: "mt-1 bg-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Contents — one instrument per line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													value: setContents,
													onChange: (e) => setSetContents(e.target.value),
													className: "mt-1 bg-white",
													placeholder: "Scalpel handle\nArtery forceps x2\nKidney tray"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void createSet(),
										disabled: savingSet,
										className: "mt-4 rounded-full bg-cyan-600 font-black",
										children: savingSet ? "Saving…" : "Save Set"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-3xl bg-white p-4 shadow overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Code" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Set" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Department" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Method" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Shelf-life" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contents" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Active" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [fSets.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "font-black",
										children: s.set_code
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.set_name }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.department }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs",
										children: s.sterilization_method
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [s.shelf_life_days, " days"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "max-w-[280px] text-xs",
										children: contentsOf(s).join(", ") || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.is_active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-emerald-600",
										children: "Active"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "secondary",
										children: "Inactive"
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full",
										onClick: () => void toggleSetActive(s),
										children: s.is_active ? "Deactivate" : "Activate"
									}) })
								] }, s.id)), !fSets.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 8,
									className: "py-8 text-center text-slate-500",
									children: "No sets yet. Tap “Load Default Sets” to load the standard 8."
								}) })] })] })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "returns",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => setShowReturnForm((v) => !v),
									className: "rounded-full bg-slate-700 font-black",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }),
										" ",
										showReturnForm ? "Hide Form" : "Log Used Instruments"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "self-center text-xs font-bold text-slate-500",
									children: "When a department returns used instruments, log them here so CSSD can wash and reprocess them."
								})]
							}),
							showReturnForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 p-5 shadow",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-black text-slate-700",
										children: "Receive Used Instruments"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid gap-3 md:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "From department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: retDept,
												onChange: (e) => setRetDept(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: DEPARTMENTS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: d,
													children: d
												}, d))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Returned by" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: retBy,
												onChange: (e) => setRetBy(e.target.value),
												className: "mt-1 bg-white",
												placeholder: "Name of person returning"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Quantity" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: retQty,
												onChange: (e) => setRetQty(e.target.value),
												className: "mt-1 bg-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Condition" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: retCondition,
												onChange: (e) => setRetCondition(e.target.value),
												className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
												children: CONDITIONS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: c,
													children: c
												}, c))
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: retNotes,
													onChange: (e) => setRetNotes(e.target.value),
													className: "mt-1 bg-white",
													placeholder: "e.g. One forceps tip bent"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Instruments returned" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
													value: retItems,
													onChange: (e) => setRetItems(e.target.value),
													className: "mt-1 bg-white",
													placeholder: "e.g. Delivery set - cord scissors, 2 artery forceps, kidney tray"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void logReturn(),
										disabled: savingReturn,
										className: "mt-4 rounded-full bg-slate-700 font-black",
										children: savingReturn ? "Logging…" : "Receive Instruments"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-3xl bg-white p-4 shadow overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "From" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Instruments" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Qty" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Condition" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Received" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [fReturns.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "font-black",
										children: [r.department, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] font-normal text-slate-500",
											children: r.returned_by_name || ""
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "max-w-[280px] text-xs",
										children: [r.items_description, r.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-slate-500",
											children: ["Note: ", r.notes]
										}) : null]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.quantity }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: r.condition }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { value: r.status }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs",
										children: fmtTime(r.received_at || r.created_at)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: RETURN_FLOW[String(r.status || "")] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										className: "rounded-full bg-slate-700 font-black",
										onClick: () => void advanceReturn(r),
										children: RETURN_FLOW[String(r.status)].label
									}) })
								] }, r.id)), !fReturns.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 7,
									className: "py-8 text-center text-slate-500",
									children: "No returns logged yet."
								}) })] })] })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!issuePack,
				onOpenChange: (v) => {
					if (!v) setIssuePack(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Issue Pack ", issuePack?.pack_code] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-slate-600",
									children: [
										issuePack?.set_name,
										" · Expires ",
										fmtDay(issuePack?.expiry_at)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Issue to department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: issueDept,
									onChange: (e) => setIssueDept(e.target.value),
									className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
									children: DEPARTMENTS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: d,
										children: d
									}, d))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Received by (name)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: issueTo,
									onChange: (e) => setIssueTo(e.target.value),
									placeholder: "Name of person collecting"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "rounded-full",
							onClick: () => setIssuePack(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: issuing,
							className: "rounded-full bg-emerald-600 font-black",
							onClick: () => void issuePackNow(),
							children: issuing ? "Issuing…" : "Issue Pack"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!completeCycle,
				onOpenChange: (v) => {
					if (!v) setCompleteCycle(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md rounded-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Complete Cycle ", completeCycle?.cycle_no] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-slate-600",
									children: [
										completeCycle?.machine,
										" · ",
										completeCycle?.method,
										" · ",
										completeCycle?.packs_count || 0,
										" pack(s) inside"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Chemical indicator" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: chemResult,
									onChange: (e) => setChemResult(e.target.value),
									className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Pass" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Fail" })]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Biological indicator" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: bioResult,
									onChange: (e) => setBioResult(e.target.value),
									className: "mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Pass" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Fail" })]
								})] }),
								(chemResult === "Fail" || bioResult === "Fail") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Failure reason" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: failReason,
									onChange: (e) => setFailReason(e.target.value),
									placeholder: "e.g. Temperature dropped mid-cycle"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-amber-700",
									children: "If either indicator fails, the cycle FAILS and all packs go to reprocessing — they will NOT enter stock."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "rounded-full",
							onClick: () => setCompleteCycle(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: completing,
							className: "rounded-full bg-amber-500 font-black text-amber-950",
							onClick: () => void completeCycleNow(),
							children: completing ? "Saving…" : "Complete Cycle"
						})] })
					]
				})
			})
		]
	});
}
//#endregion
export { HospitalCssd as component };
