import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { i as isAuthClaimError, n as ensureValidSession, r as hardSignOut } from "./session-guard-DRlqfnfN.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Dn as Earth, J as Search, Lt as Megaphone, Tt as Network, U as ShieldAlert, Wt as LoaderCircle, f as Users, kn as Download, kr as ArrowLeft, nt as RefreshCw, rr as Calendar, ur as Building2, ut as Plus, v as UserCheck, x as TriangleAlert, yr as Banknote, zt as Mail } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as probeServer } from "./serverConnectionManager-2jxVLoxK.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-hospitals-Cyk8ZVR7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Platform-wide hospital metrics for the super admin. Role verified with the caller's own client first. */
var getSuperAdminOverview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("3ea71a645b6827404a639566e2d673c9694581e2cfa760b3b2d8b687792eb920"));
/** Super admin: live connectivity of every cloud and local-server hospital node. */
function ServerTopology({ hospitals }) {
	const [cfgs, setCfgs] = (0, import_react.useState)({});
	const [live, setLive] = (0, import_react.useState)({});
	const [checking, setChecking] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.from("hospital_server_configs").select("hospital_id, sync_frequency_minutes, last_status, last_latency_ms, last_checked_at").then(({ data }) => {
			setCfgs(Object.fromEntries((data ?? []).map((c) => [c.hospital_id, c])));
		});
	}, []);
	const locals = hospitals.filter((h) => h.db_mode === "local" && h.local_server_url);
	const checkAll = (0, import_react.useCallback)(async () => {
		setChecking(true);
		await Promise.all(locals.map(async (h) => {
			const r = await probeServer(h.local_server_url);
			setLive((p) => ({
				...p,
				[h.id]: r.ok ? `Online · ${r.latencyMs}ms` : "Unreachable"
			}));
			await supabase.from("hospital_server_configs").upsert({
				hospital_id: h.id,
				last_status: r.ok ? "online" : "offline",
				last_latency_ms: r.latencyMs,
				last_checked_at: (/* @__PURE__ */ new Date()).toISOString(),
				sync_frequency_minutes: cfgs[h.id]?.sync_frequency_minutes ?? 15
			});
		}));
		setChecking(false);
	}, [locals, cfgs]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row flex-wrap items-center justify-between gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Network, { className: "h-4 w-4 text-primary" }), " Server topology"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "outline",
			disabled: checking || locals.length === 0,
			onClick: checkAll,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `mr-1 h-3 w-3 ${checking ? "animate-spin" : ""}` }), " Check all local servers"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "overflow-x-auto p-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Hospital" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Mode" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Server address" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last checked" })
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: hospitals.map((h) => {
			const c = cfgs[h.id];
			const isLocal = h.db_mode === "local" && !!h.local_server_url;
			const status = live[h.id] ?? (c?.last_status ? `${c.last_status === "online" ? "Online" : "Unreachable"}${c.last_latency_ms ? ` · ${c.last_latency_ms}ms` : ""}` : "Not checked");
			const online = status.startsWith("Online");
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: h.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: isLocal ? "Hybrid local" : "Cloud"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-xs",
					children: isLocal ? h.local_server_url : "—"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: isLocal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					className: online ? "border-blue-600/40 bg-blue-600/10 text-[#0056D2]" : status === "Not checked" ? "" : "border-destructive/40 bg-destructive/10 text-destructive",
					children: status
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					className: "border-blue-600/40 bg-blue-600/10 text-[#0056D2]",
					children: "Cloud · online"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-xs text-muted-foreground",
					children: c?.last_checked_at ? new Date(c.last_checked_at).toLocaleString() : "—"
				})
			] }, h.id);
		}) })] })
	})] });
}
var MODULES = [
	["has_private_emr", "Private EMR"],
	["has_hmo_emr", "HMO / NHIS"],
	["has_telemedicine", "Telemedicine"],
	["has_oxygen_management", "Oxygen"],
	["has_injection_portal", "Injection & IV"],
	["has_accounting_suite", "Accounting"]
];
var TABS = [
	{
		id: "hospitals",
		label: "Hospitals"
	},
	{
		id: "providers",
		label: "Independent Providers"
	},
	{
		id: "analytics",
		label: "Analytics"
	},
	{
		id: "broadcasts",
		label: "Broadcasts"
	},
	{
		id: "activity",
		label: "Activity"
	}
];
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG")}`;
var fmtDate = (v) => {
	if (!v) return "—";
	const d = new Date(v);
	return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-NG", {
		day: "numeric",
		month: "short",
		year: "numeric"
	});
};
var fmtDateTime = (v) => {
	if (!v) return "—";
	const d = new Date(v);
	return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("en-NG", {
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit"
	});
};
var isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
var isValidHttpUrl = (v) => {
	try {
		const u = new URL(v.trim());
		return u.protocol === "http:" || u.protocol === "https:";
	} catch {
		return false;
	}
};
var csvCell = (v) => `"${String(v ?? "").replace(/"/g, "\"\"")}"`;
function downloadCsv(filename, rows) {
	const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
	const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function providerStatus(p) {
	if (!p.is_approved) return "Pending";
	if (!p.is_active) return "Suspended";
	return "Active";
}
function kindBadge(kind) {
	if (kind === "urgent") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
	if (kind === "maintenance") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
	if (kind === "update") return "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]";
	return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
}
function MasterControl() {
	const { primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const fetchOverview = useServerFn(getSuperAdminOverview);
	const [hospitals, setHospitals] = (0, import_react.useState)([]);
	const [providers, setProviders] = (0, import_react.useState)([]);
	const [providersMissing, setProvidersMissing] = (0, import_react.useState)(false);
	const [modulesMissing, setModulesMissing] = (0, import_react.useState)(false);
	const [ov, setOv] = (0, import_react.useState)(null);
	const [anns, setAnns] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)("hospitals");
	const [q, setQ] = (0, import_react.useState)("");
	const [pq, setPq] = (0, import_react.useState)("");
	const [activityQ, setActivityQ] = (0, import_react.useState)("");
	const [hospStatus, setHospStatus] = (0, import_react.useState)("ALL");
	const [hospMode, setHospMode] = (0, import_react.useState)("ALL");
	const [hospSort, setHospSort] = (0, import_react.useState)("NEWEST");
	const [provStatus, setProvStatus] = (0, import_react.useState)("ALL");
	const [provSort, setProvSort] = (0, import_react.useState)("NEWEST");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("notice");
	const [hours, setHours] = (0, import_react.useState)("24");
	const [confirmBroadcast, setConfirmBroadcast] = (0, import_react.useState)(false);
	const [showAddHosp, setShowAddHosp] = (0, import_react.useState)(false);
	const [showAddProv, setShowAddProv] = (0, import_react.useState)(false);
	const [nhName, setNhName] = (0, import_react.useState)("");
	const [nhEmail, setNhEmail] = (0, import_react.useState)("");
	const [nhPhone, setNhPhone] = (0, import_react.useState)("");
	const [nhMode, setNhMode] = (0, import_react.useState)("cloud");
	const [nhUrl, setNhUrl] = (0, import_react.useState)("");
	const [nhError, setNhError] = (0, import_react.useState)("");
	const [npName, setNpName] = (0, import_react.useState)("");
	const [npEmail, setNpEmail] = (0, import_react.useState)("");
	const [npPhone, setNpPhone] = (0, import_react.useState)("");
	const [npSpecialty, setNpSpecialty] = (0, import_react.useState)("");
	const [npLicense, setNpLicense] = (0, import_react.useState)("");
	const [npError, setNpError] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	const [busyId, setBusyId] = (0, import_react.useState)(null);
	const [busyLabel, setBusyLabel] = (0, import_react.useState)("");
	const loadGuard = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/admin-login",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	const load = (0, import_react.useCallback)(async (showRefreshing = false) => {
		if (showRefreshing) setRefreshing(true);
		else setLoading(true);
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
		const HOSP_COLS = "id, name, email, phone, is_active, db_mode, local_server_url, created_at, has_private_emr, has_hmo_emr, has_telemedicine, has_oxygen_management, has_injection_portal, has_accounting_suite";
		const HOSP_MIN = "id, name, email, phone, is_active, db_mode, local_server_url, created_at";
		let hospRes = await supabase.from("hospitals").select(HOSP_COLS).order("created_at", { ascending: false });
		let usedFallback = false;
		if (hospRes.error) {
			usedFallback = true;
			hospRes = await supabase.from("hospitals").select(HOSP_MIN).order("created_at", { ascending: false });
		}
		if (hospRes.error) {
			setLoadError(hospRes.error.message);
			setLoading(false);
			setRefreshing(false);
			return;
		}
		setModulesMissing(usedFallback);
		setHospitals(hospRes.data ?? []);
		const provRes = await supabase.from("independent_providers").select("id, full_name, email, phone, specialty, license_number, is_active, is_approved, created_at").order("created_at", { ascending: false });
		if (provRes.error) {
			setProvidersMissing(true);
			setProviders([]);
		} else {
			setProvidersMissing(false);
			setProviders(provRes.data ?? []);
		}
		const annRes = await supabase.from("system_announcements").select("id, message, kind, starts_at, ends_at").order("created_at", { ascending: false }).limit(20);
		if (!annRes.error) setAnns(annRes.data ?? []);
		try {
			setOv(await fetchOverview());
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not load analytics");
		}
		setLoading(false);
		setRefreshing(false);
	}, [fetchOverview, nav]);
	(0, import_react.useEffect)(() => {
		if (primaryRole === "platform_admin" && !loadGuard.current) {
			loadGuard.current = true;
			load();
		}
	}, [primaryRole, load]);
	const filteredHospitals = (0, import_react.useMemo)(() => {
		const list = hospitals.filter((h) => {
			if (hospStatus === "ACTIVE" && !h.is_active) return false;
			if (hospStatus === "SUSPENDED" && h.is_active) return false;
			if (hospMode !== "ALL" && h.db_mode !== hospMode) return false;
			return `${h.name} ${h.email ?? ""} ${h.phone ?? ""}`.toLowerCase().includes(q.trim().toLowerCase());
		});
		const byPatients = (h) => ov?.patientsBy?.[h.id] ?? 0;
		const byRevenue = (h) => ov?.revenueBy?.[h.id] ?? 0;
		if (hospSort === "NAME") list.sort((a, b) => a.name.localeCompare(b.name));
		else if (hospSort === "PATIENTS") list.sort((a, b) => byPatients(b) - byPatients(a));
		else if (hospSort === "REVENUE") list.sort((a, b) => byRevenue(b) - byRevenue(a));
		else list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
		return list;
	}, [
		hospitals,
		hospStatus,
		hospMode,
		q,
		hospSort,
		ov
	]);
	const filteredProviders = (0, import_react.useMemo)(() => {
		const list = providers.filter((p) => {
			const st = providerStatus(p);
			if (provStatus !== "ALL" && st.toUpperCase() !== provStatus) return false;
			return `${p.full_name} ${p.email ?? ""} ${p.specialty ?? ""} ${p.license_number ?? ""}`.toLowerCase().includes(pq.trim().toLowerCase());
		});
		if (provSort === "NAME") list.sort((a, b) => a.full_name.localeCompare(b.full_name));
		else if (provSort === "SPECIALTY") list.sort((a, b) => (a.specialty ?? "").localeCompare(b.specialty ?? ""));
		else list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
		return list;
	}, [
		providers,
		provStatus,
		pq,
		provSort
	]);
	const filteredLogs = (0, import_react.useMemo)(() => {
		const logs = ov?.logs ?? [];
		const s = activityQ.trim().toLowerCase();
		if (!s) return logs;
		return logs.filter((l) => `${l.action ?? ""} ${l.table ?? ""} ${l.at ?? ""}`.toLowerCase().includes(s));
	}, [ov, activityQ]);
	const pendingProviders = providers.filter((p) => !p.is_approved).length;
	const approvedProviders = providers.filter((p) => p.is_approved && p.is_active).length;
	const suspendedProviders = providers.filter((p) => p.is_approved && !p.is_active).length;
	const activeHospitals = hospitals.filter((h) => h.is_active).length;
	const cloudHospitals = hospitals.filter((h) => h.db_mode !== "local").length;
	const localHospitals = hospitals.filter((h) => h.db_mode === "local").length;
	const totalPatients = ov ? ov.totalPatients : hospitals.reduce((s, h) => s + (ov?.patientsBy?.[h.id] ?? 0), 0);
	const totalRevenueToday = ov ? ov.revenueTodayKobo : 0;
	const avgModules = hospitals.length ? hospitals.reduce((s, h) => s + MODULES.filter(([k]) => h[k]).length, 0) / hospitals.length : 0;
	const liveAnns = anns.filter((a) => !a.ends_at || new Date(a.ends_at) > /* @__PURE__ */ new Date());
	async function updateHospital(id, patch, label = "Hospital updated") {
		if (busyId) return;
		const prev = hospitals.find((h) => h.id === id);
		if (!prev) return;
		setBusyId(id);
		setBusyLabel(label);
		setHospitals((list) => list.map((h) => h.id === id ? {
			...h,
			...patch
		} : h));
		const { error } = await supabase.from("hospitals").update(patch).eq("id", id);
		setBusyId(null);
		setBusyLabel("");
		if (error) {
			setHospitals((list) => list.map((h) => h.id === id ? prev : h));
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			toast.error(error.message);
			return;
		}
		toast.success(label);
	}
	async function addHospital() {
		setNhError("");
		if (!nhName.trim()) {
			setNhError("Enter the hospital name.");
			return;
		}
		if (nhEmail.trim() && !isValidEmail(nhEmail)) {
			setNhError("Enter a valid email or leave it blank.");
			return;
		}
		if (nhMode === "local" && !nhUrl.trim()) {
			setNhError("Local server needs an address, e.g. http://192.168.1.100:8000");
			return;
		}
		if (nhMode === "local" && !isValidHttpUrl(nhUrl)) {
			setNhError("Server address must start with http:// or https://");
			return;
		}
		if (hospitals.some((h) => h.name.trim().toLowerCase() === nhName.trim().toLowerCase())) {
			setNhError("A hospital with this name already exists.");
			return;
		}
		if (busyId) return;
		setBusyId("new-hospital");
		setBusyLabel("Adding hospital…");
		const { data, error } = await supabase.from("hospitals").insert({
			name: nhName.trim(),
			email: nhEmail.trim() || null,
			phone: nhPhone.trim() || null,
			is_active: true,
			db_mode: nhMode,
			local_server_url: nhMode === "local" ? nhUrl.trim() : null
		}).select("id, name, email, phone, is_active, db_mode, local_server_url, created_at").single();
		setBusyId(null);
		setBusyLabel("");
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			setNhError(error.message);
			toast.error(error.message);
			return;
		}
		if (data) setHospitals((list) => [data, ...list]);
		setNhName("");
		setNhEmail("");
		setNhPhone("");
		setNhMode("cloud");
		setNhUrl("");
		setShowAddHosp(false);
		toast.success("Hospital added");
	}
	async function updateProvider(id, patch, label = "Provider updated") {
		if (busyId) return;
		const prev = providers.find((p) => p.id === id);
		if (!prev) return;
		setBusyId(id);
		setBusyLabel(label);
		setProviders((list) => list.map((p) => p.id === id ? {
			...p,
			...patch
		} : p));
		const { error } = await supabase.from("independent_providers").update(patch).eq("id", id);
		setBusyId(null);
		setBusyLabel("");
		if (error) {
			setProviders((list) => list.map((p) => p.id === id ? prev : p));
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			toast.error(error.message);
			return;
		}
		toast.success(label);
	}
	async function addProvider() {
		setNpError("");
		if (!npName.trim()) {
			setNpError("Enter the provider name.");
			return;
		}
		if (npEmail.trim() && !isValidEmail(npEmail)) {
			setNpError("Enter a valid email or leave it blank.");
			return;
		}
		if (busyId) return;
		setBusyId("new-provider");
		setBusyLabel("Adding provider…");
		const { data, error } = await supabase.from("independent_providers").insert({
			full_name: npName.trim(),
			email: npEmail.trim() || null,
			phone: npPhone.trim() || null,
			specialty: npSpecialty.trim() || null,
			license_number: npLicense.trim() || null,
			is_active: true,
			is_approved: false
		}).select("id, full_name, email, phone, specialty, license_number, is_active, is_approved, created_at").single();
		setBusyId(null);
		setBusyLabel("");
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			setNpError(error.message);
			toast.error(error.message);
			return;
		}
		if (data) setProviders((list) => [data, ...list]);
		setNpName("");
		setNpEmail("");
		setNpPhone("");
		setNpSpecialty("");
		setNpLicense("");
		setShowAddProv(false);
		toast.success("Provider added — awaiting approval");
	}
	async function broadcast() {
		if (!msg.trim()) {
			toast.error("Write a message");
			return;
		}
		if (msg.trim().length > 500) {
			toast.error("Message must be 500 characters or less.");
			return;
		}
		const h = Number(hours);
		if (!Number.isInteger(h) || h < 0 || h > 720) {
			toast.error("Hours must be a whole number from 0 to 720.");
			return;
		}
		if (!confirmBroadcast) {
			setConfirmBroadcast(true);
			return;
		}
		if (busyId) return;
		setBusyId("broadcast");
		setBusyLabel("Broadcasting…");
		const ends_at = h > 0 ? new Date(Date.now() + h * 36e5).toISOString() : null;
		const { data, error } = await supabase.from("system_announcements").insert({
			message: msg.trim(),
			kind,
			ends_at
		}).select("id, message, kind, starts_at, ends_at").single();
		setBusyId(null);
		setBusyLabel("");
		setConfirmBroadcast(false);
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			toast.error(error.message);
			return;
		}
		if (data) setAnns((list) => [data, ...list]);
		setMsg("");
		setHours("24");
		toast.success("Broadcast is live on every hospital's news bar");
	}
	async function stop(id) {
		const prev = anns.find((a) => a.id === id);
		const now = (/* @__PURE__ */ new Date()).toISOString();
		setAnns((list) => list.map((a) => a.id === id ? {
			...a,
			ends_at: now
		} : a));
		const { error } = await supabase.from("system_announcements").update({ ends_at: now }).eq("id", id);
		if (error) {
			if (prev) setAnns((list) => list.map((a) => a.id === id ? prev : a));
			toast.error(error.message);
		} else toast.success("Broadcast stopped");
	}
	async function removeAnn(id) {
		const prev = anns;
		setAnns((list) => list.filter((a) => a.id !== id));
		const { error } = await supabase.from("system_announcements").delete().eq("id", id);
		if (error) {
			setAnns(prev);
			toast.error(error.message);
		} else toast.success("Broadcast deleted");
	}
	function exportHospitals() {
		downloadCsv(`dcoramed-hospitals-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, [[
			"Hospital",
			"Email",
			"Phone",
			"Status",
			"Server",
			"Server URL",
			"Patients",
			"Revenue today (NGN)",
			"Modules on",
			"Joined"
		], ...filteredHospitals.map((h) => [
			h.name,
			h.email,
			h.phone,
			h.is_active ? "Active" : "Suspended",
			h.db_mode,
			h.local_server_url,
			ov?.patientsBy?.[h.id] ?? 0,
			(ov?.revenueBy?.[h.id] ?? 0) / 100,
			MODULES.filter(([k]) => h[k]).length,
			fmtDate(h.created_at)
		])]);
		toast.success("Hospitals exported as CSV");
	}
	function exportProviders() {
		downloadCsv(`dcoramed-providers-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`, [[
			"Provider",
			"Specialty",
			"Email",
			"Phone",
			"License",
			"Status",
			"Joined"
		], ...filteredProviders.map((p) => [
			p.full_name,
			p.specialty,
			p.email,
			p.phone,
			p.license_number,
			providerStatus(p),
			fmtDate(p.created_at)
		])]);
		toast.success("Providers exported as CSV");
	}
	if (authLoading || primaryRole !== "platform_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-[#0F766E]" }), " Confirming your super admin session…"]
		})
	});
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-[#0F766E]" }), " Loading master control…"]
		})
	});
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-8 w-8 text-[#DC2626] mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-bold text-[#0F172A]",
					children: "Master control didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#64748B]",
					children: "Hospitals could not be reached. Your session is still valid — try again."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-[#64748B] break-words bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2",
					children: loadError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void load(),
						className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-2" }), " Retry"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void hardSignOut("/admin-login"),
						className: "bg-white border-[#CBD5E1] text-[#334155]",
						children: "Sign out"
					})]
				})
			]
		})
	});
	const stats = [
		{
			label: "Hospitals onboarded",
			value: `${hospitals.length} (${activeHospitals} active)`,
			sub: `${cloudHospitals} cloud · ${localHospitals} local`,
			icon: Building2,
			box: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
		},
		{
			label: "Independent providers",
			value: `${providers.length} (${approvedProviders} approved, ${pendingProviders} pending)`,
			sub: `${suspendedProviders} suspended`,
			icon: UserCheck,
			box: "bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]"
		},
		{
			label: "Registered patients",
			value: totalPatients.toLocaleString("en-NG"),
			sub: `Avg ${hospitals.length ? Math.round(totalPatients / hospitals.length) : 0} per hospital`,
			icon: Users,
			box: "bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]"
		},
		{
			label: "Revenue today (all hospitals)",
			value: naira(totalRevenueToday),
			sub: `${liveAnns.length} live broadcast${liveAnns.length === 1 ? "" : "s"}`,
			icon: Banknote,
			box: "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: Earth,
		eyebrow: "Super admin",
		title: "Master control panel",
		description: "Every hospital and independent provider on D-CORAMED in one place.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				modulesMissing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-[#92400E] flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }), " Module columns are missing on hospitals"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[#92400E] mt-1",
							children: "Module toggles are disabled until the columns exist. Run this in Supabase SQL Editor, then Refresh:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
							className: "mt-2 bg-white border border-[#FDE68A] rounded-lg p-2 text-[11px] text-[#0F172A] overflow-x-auto",
							children: "alter table public.hospitals add column if not exists has_private_emr boolean not null default true, add column if not exists has_hmo_emr boolean not null default true, add column if not exists has_telemedicine boolean not null default false, add column if not exists has_oxygen_management boolean not null default false, add column if not exists has_injection_portal boolean not null default false, add column if not exists has_accounting_suite boolean not null default false;"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin",
							className: "inline-flex items-center gap-1 text-sm font-bold text-[#0F766E] hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back to Admin Console"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin-emails",
							className: "inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }), " Email templates"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-auto text-xs text-[#64748B]",
							children: busyId ? `${busyLabel}…` : "All changes save instantly"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "bg-white border-[#E2E8F0] shadow-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "flex items-center gap-3 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `h-11 w-11 shrink-0 rounded-xl grid place-items-center border ${s.box}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-6 w-6" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#64748B] font-semibold",
										children: s.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-extrabold text-[#0F172A] leading-tight truncate",
										children: s.value
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-[#64748B]",
										children: s.sub
									})
								]
							})]
						})
					}, s.label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => setTab(t.id),
						className: tab === t.id ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold" : "bg-white text-[#334155] border border-[#E2E8F0] hover:border-[#0F766E] font-bold",
						children: [
							t.label,
							t.id === "hospitals" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-xs bg-[#F1F5F9] text-[#334155] rounded-full px-2 py-0.5",
								children: hospitals.length
							}),
							t.id === "providers" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-xs bg-[#F1F5F9] text-[#334155] rounded-full px-2 py-0.5",
								children: providers.length
							}),
							t.id === "broadcasts" && liveAnns.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-1 text-xs bg-[#DC2626] text-white rounded-full px-2 py-0.5",
								children: [liveAnns.length, " live"]
							})
						]
					}, t.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						className: "ml-auto bg-white border border-[#E2E8F0] text-[#334155] font-bold",
						onClick: () => void load(true),
						disabled: refreshing,
						children: [
							refreshing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-4 w-4" }),
							" ",
							refreshing ? "Refreshing…" : "Refresh"
						]
					})]
				}),
				tab === "hospitals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "bg-white border-[#E2E8F0] shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "flex flex-row flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-base text-[#0F172A]",
									children: ["Hospitals ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-[#64748B]",
										children: [
											"· Showing ",
											filteredHospitals.length,
											" of ",
											hospitals.length
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												className: "w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]",
												placeholder: "Search hospitals…",
												value: q,
												onChange: (e) => setQ(e.target.value),
												"aria-label": "Search hospitals"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Hospital status filter",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
											value: hospStatus,
											onChange: (e) => setHospStatus(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ALL",
													children: "All statuses"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ACTIVE",
													children: "Active only"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "SUSPENDED",
													children: "Suspended only"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Server mode filter",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
											value: hospMode,
											onChange: (e) => setHospMode(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ALL",
													children: "All servers"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "cloud",
													children: "Cloud"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "local",
													children: "Local server"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Hospital sort",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
											value: hospSort,
											onChange: (e) => setHospSort(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "NEWEST",
													children: "Newest first"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "NAME",
													children: "Name A–Z"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "PATIENTS",
													children: "Most patients"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "REVENUE",
													children: "Most revenue today"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: exportHospitals,
											className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-4 w-4" }), " Export CSV"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											onClick: () => setShowAddHosp(true),
											className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " Add hospital"]
										})
									]
								})]
							}),
							showAddHosp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-3 border-t border-[#E2E8F0] pt-4 bg-[#F8FAFC]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-[#0F172A]",
										children: "Add a new hospital"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Hospital name *",
												value: nhName,
												onChange: (e) => setNhName(e.target.value),
												"aria-label": "New hospital name",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Email",
												value: nhEmail,
												onChange: (e) => setNhEmail(e.target.value),
												"aria-label": "New hospital email",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Phone",
												value: nhPhone,
												onChange: (e) => setNhPhone(e.target.value),
												"aria-label": "New hospital phone",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												"aria-label": "New hospital server mode",
												className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
												value: nhMode,
												onChange: (e) => setNhMode(e.target.value),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "cloud",
													children: "Cloud"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "local",
													children: "Local server"
												})]
											}),
											nhMode === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "http://192.168.1.100:8000",
												value: nhUrl,
												onChange: (e) => setNhUrl(e.target.value),
												"aria-label": "New hospital server address",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}) : null
										]
									}),
									nhError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2",
										children: nhError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											onClick: addHospital,
											disabled: busyId === "new-hospital",
											className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
											children: [busyId === "new-hospital" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-1" }) : null, " Save hospital"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => {
												setShowAddHosp(false);
												setNhError("");
											},
											className: "bg-white border border-[#E2E8F0] text-[#334155]",
											children: "Cancel"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto p-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-[#F8FAFC]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Hospital"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Contact"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Patients"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Today"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Server"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Modules (tap to switch)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Joined"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { className: "text-[#334155]" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [filteredHospitals.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalRow, {
									h,
									patients: ov?.patientsBy?.[h.id] ?? 0,
									revenue: ov?.revenueBy?.[h.id] ?? 0,
									modulesMissing,
									busy: busyId === h.id,
									onUpdate: updateHospital
								}, h.id)), filteredHospitals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
									colSpan: 9,
									className: "text-[#64748B] text-center py-8",
									children: ["No hospitals found. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "font-bold text-[#0F766E] underline",
										onClick: () => {
											setQ("");
											setHospStatus("ALL");
											setHospMode("ALL");
										},
										children: "Clear filters"
									})]
								}) }) : null] })] })
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServerTopology, { hospitals })]
				}),
				tab === "providers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [providersMissing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "bg-[#FFFBEB] border-[#FDE68A]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 text-sm text-[#92400E]",
							children: ["Independent providers table not found. Run the SQL in the setup note below to create it, then press Refresh.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
								className: "mt-2 bg-white border border-[#FDE68A] rounded-lg p-2 text-[11px] text-[#0F172A] overflow-x-auto",
								children: "create table if not exists public.independent_providers ( id uuid primary key default gen_random_uuid(), full_name text not null, email text, phone text, specialty text, license_number text, is_active boolean not null default true, is_approved boolean not null default false, created_at timestamptz not null default now() );"
							})]
						})
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "bg-white border-[#E2E8F0] shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "flex flex-row flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-base text-[#0F172A]",
									children: ["Independent Providers ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-[#64748B]",
										children: [
											"· Showing ",
											filteredProviders.length,
											" of ",
											providers.length
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												className: "w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]",
												placeholder: "Search providers…",
												value: pq,
												onChange: (e) => setPq(e.target.value),
												"aria-label": "Search providers"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Provider status filter",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
											value: provStatus,
											onChange: (e) => setProvStatus(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ALL",
													children: "All statuses"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "PENDING",
													children: "Pending approval"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ACTIVE",
													children: "Active only"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "SUSPENDED",
													children: "Suspended only"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Provider sort",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
											value: provSort,
											onChange: (e) => setProvSort(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "NEWEST",
													children: "Newest first"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "NAME",
													children: "Name A–Z"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "SPECIALTY",
													children: "Specialty A–Z"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: exportProviders,
											className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-4 w-4" }), " Export CSV"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											onClick: () => setShowAddProv(true),
											disabled: providersMissing,
											className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), " Add provider"]
										})
									]
								})]
							}),
							showAddProv && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-3 border-t border-[#E2E8F0] pt-4 bg-[#F8FAFC]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-[#0F172A]",
										children: "Add a new independent provider"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Full name *",
												value: npName,
												onChange: (e) => setNpName(e.target.value),
												"aria-label": "New provider name",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Specialty (e.g. General Practice)",
												value: npSpecialty,
												onChange: (e) => setNpSpecialty(e.target.value),
												"aria-label": "New provider specialty",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Email",
												value: npEmail,
												onChange: (e) => setNpEmail(e.target.value),
												"aria-label": "New provider email",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "Phone",
												value: npPhone,
												onChange: (e) => setNpPhone(e.target.value),
												"aria-label": "New provider phone",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												placeholder: "License number",
												value: npLicense,
												onChange: (e) => setNpLicense(e.target.value),
												"aria-label": "New provider license",
												className: "bg-white border-[#E2E8F0] text-[#0F172A]"
											})
										]
									}),
									npError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2",
										children: npError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											onClick: addProvider,
											disabled: busyId === "new-provider",
											className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
											children: [busyId === "new-provider" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-1" }) : null, " Save provider"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => {
												setShowAddProv(false);
												setNpError("");
											},
											className: "bg-white border border-[#E2E8F0] text-[#334155]",
											children: "Cancel"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto p-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-[#F8FAFC]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Provider"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Specialty"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Contact"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "License"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Joined"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Status"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { className: "text-[#334155]" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [filteredProviders.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderRow, {
									p,
									busy: busyId === p.id,
									onUpdate: updateProvider
								}, p.id)), filteredProviders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
									colSpan: 7,
									className: "text-[#64748B] text-center py-8",
									children: ["No providers found. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "font-bold text-[#0F766E] underline",
										onClick: () => {
											setPq("");
											setProvStatus("ALL");
										},
										children: "Clear filters"
									})]
								}) }) : null] })] })
							})
						]
					})]
				}),
				tab === "analytics" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "bg-[#F0FDF4] border-[#BBF7D0]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#166534] font-semibold",
											children: "Approved providers"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-2xl font-extrabold text-[#0F172A]",
											children: approvedProviders
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "bg-[#FFFBEB] border-[#FDE68A]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#92400E] font-semibold",
											children: "Pending approval"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-2xl font-extrabold text-[#0F172A]",
											children: pendingProviders
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "bg-[#FEF2F2] border-[#FECACA]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#991B1B] font-semibold",
											children: "Suspended providers"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-2xl font-extrabold text-[#0F172A]",
											children: suspendedProviders
										})]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "bg-white border-[#E2E8F0] shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-base text-[#0F172A]",
								children: [
									"Module adoption — avg ",
									avgModules.toFixed(1),
									" of ",
									MODULES.length,
									" modules per hospital"
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "space-y-2",
								children: MODULES.map(([k, label]) => {
									const on = hospitals.filter((h) => h[k]).length;
									const pct = hospitals.length ? Math.round(on / hospitals.length * 100) : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-32 font-semibold text-[#0F172A]",
												children: label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex-1 h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-full bg-[#0F766E]",
													style: { width: `${pct}%` }
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-[#64748B] w-16 text-right",
												children: [
													on,
													"/",
													hospitals.length,
													" · ",
													pct,
													"%"
												]
											})
										]
									}, k);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "bg-white border-[#E2E8F0] shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base text-[#0F172A]",
								children: "Hospital performance"
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "overflow-x-auto p-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-[#F8FAFC]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Hospital"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Patients"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Revenue today"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Modules on"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-[#334155]",
											children: "Status"
										})
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [hospitals.map((h) => {
									const onCount = MODULES.filter(([k]) => h[k]).length;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "font-semibold text-[#0F172A]",
											children: h.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-[#334155]",
											children: ov?.patientsBy?.[h.id] ?? 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-[#334155]",
											children: naira(ov?.revenueBy?.[h.id] ?? 0)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
											className: "text-[#334155]",
											children: [
												onCount,
												" / ",
												MODULES.length
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: h.is_active ? "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]",
											children: h.is_active ? "Active" : "Suspended"
										}) })
									] }, h.id);
								}), hospitals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 5,
									className: "text-[#64748B]",
									children: "No hospitals yet."
								}) }) : null] })] })
							})]
						})
					]
				}),
				tab === "broadcasts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "bg-white border-[#E2E8F0] shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "flex items-center gap-2 text-base text-[#0F172A]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "h-4 w-4 text-[#0F766E]" }), " Global broadcast"]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-bold text-[#0F172A]",
										htmlFor: "broadcast-msg",
										children: "Message — shown on every hospital's news bar"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-xs font-bold ${msg.length > 500 ? "text-[#DC2626]" : "text-[#64748B]"}`,
										children: [msg.length, " / 500"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "broadcast-msg",
									rows: 3,
									maxLength: 500,
									placeholder: "e.g. Scheduled maintenance tonight 11pm–12am. Please save your work.",
									value: msg,
									onChange: (e) => {
										setMsg(e.target.value);
										setConfirmBroadcast(false);
									},
									className: "bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											"aria-label": "Type",
											className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-[#0F172A]",
											value: kind,
											onChange: (e) => setKind(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "notice",
													children: "Notice"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "update",
													children: "Update"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "maintenance",
													children: "Maintenance"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "urgent",
													children: "Urgent"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-1 text-[#334155]",
											children: [
												"Show for ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													className: "w-20 bg-white border-[#E2E8F0] text-[#0F172A]",
													inputMode: "numeric",
													value: hours,
													onChange: (e) => {
														setHours(e.target.value);
														setConfirmBroadcast(false);
													},
													"aria-label": "Hours to show broadcast"
												}),
												" hours (0 = until stopped, max 720)"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-[#64748B]",
											children: ["Ends: ", Number(hours) > 0 && Number.isInteger(Number(hours)) ? fmtDateTime(new Date(Date.now() + Number(hours) * 36e5).toISOString()) : "When you stop it"]
										})
									]
								}),
								confirmBroadcast && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-bold text-[#92400E]",
											children: "Send this to every hospital?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-[#334155]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: `${kindBadge(kind)} mr-2`,
												children: kind
											}), msg.trim()]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												onClick: broadcast,
												disabled: busyId === "broadcast",
												className: "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold",
												children: [busyId === "broadcast" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-1" }) : null, " Yes, broadcast now"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												onClick: () => setConfirmBroadcast(false),
												className: "bg-white border border-[#E2E8F0] text-[#334155]",
												children: "Keep editing"
											})]
										})
									]
								}),
								!confirmBroadcast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: broadcast,
									disabled: !msg.trim() || busyId === "broadcast",
									className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
									children: "Broadcast to all hospitals"
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "bg-white border-[#E2E8F0] shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base text-[#0F172A]",
							children: ["Broadcast history ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-[#64748B]",
								children: [
									"· ",
									liveAnns.length,
									" live"
								]
							})]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "divide-y divide-[#F1F5F9]",
								children: [anns.map((a) => {
									const live = !a.ends_at || new Date(a.ends_at) > /* @__PURE__ */ new Date();
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start justify-between gap-3 px-4 py-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-2 items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: kindBadge(a.kind),
														children: a.kind
													}), live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]",
														children: "Live"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														className: "bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]",
														children: ["Ended ", fmtDateTime(a.ends_at)]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-[#0F172A] mt-1 break-words",
													children: a.message
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-[#64748B] mt-0.5",
													children: [
														"Started ",
														fmtDateTime(a.starts_at),
														a.ends_at ? ` · Ends ${fmtDateTime(a.ends_at)}` : " · No end date"
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex gap-1 shrink-0",
											children: live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => stop(a.id),
												className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
												children: "Stop"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "ghost",
												onClick: () => removeAnn(a.id),
												className: "text-[#DC2626] font-bold",
												children: "Delete"
											})
										})]
									}, a.id);
								}), anns.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "px-4 py-6 text-sm text-[#64748B] text-center",
									children: "No broadcasts yet."
								})]
							})
						})]
					})]
				}),
				tab === "activity" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "bg-white border-[#E2E8F0] shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex flex-row flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base text-[#0F172A] flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-4 w-4 text-[#0F766E]" }),
								" Recent system activity ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-bold text-[#64748B]",
									children: [
										"· ",
										filteredLogs.length,
										" rows"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]",
								placeholder: "Search activity…",
								value: activityQ,
								onChange: (e) => setActivityQ(e.target.value),
								"aria-label": "Search activity"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "p-0 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
							className: "bg-[#F8FAFC]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-[#334155]",
									children: "Time"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-[#334155]",
									children: "Action"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
									className: "text-[#334155]",
									children: "Record"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [filteredLogs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "whitespace-nowrap text-[#334155]",
								children: l.at ? new Date(l.at).toLocaleString("en-NG") : ""
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-[#0F172A] font-medium",
								children: l.action
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-[#64748B]",
								children: l.table
							})
						] }, l.id)), filteredLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 3,
							className: "text-[#64748B] text-center py-6",
							children: "No activity matches your search."
						}) }) : null] })] })
					})]
				})
			]
		})
	});
}
function HospitalRow({ h, patients, revenue, modulesMissing, busy, onUpdate }) {
	const [edit, setEdit] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)(h.name);
	const [mode, setMode] = (0, import_react.useState)(h.db_mode);
	const [url, setUrl] = (0, import_react.useState)(h.local_server_url ?? "");
	const [editError, setEditError] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [moduleBusy, setModuleBusy] = (0, import_react.useState)(null);
	function openEdit() {
		setName(h.name);
		setMode(h.db_mode);
		setUrl(h.local_server_url ?? "");
		setEditError("");
		setEdit(true);
	}
	async function saveEdit() {
		if (!name.trim()) {
			setEditError("Hospital name is required.");
			return;
		}
		if (mode === "local" && !url.trim()) {
			setEditError("Local server needs an address.");
			return;
		}
		if (mode === "local" && !isValidHttpUrl(url)) {
			setEditError("Server address must start with http:// or https://");
			return;
		}
		await onUpdate(h.id, {
			name: name.trim(),
			db_mode: mode,
			local_server_url: mode === "local" ? url.trim() : null
		}, "Hospital updated");
		setEdit(false);
	}
	async function toggleModule(k, label) {
		if (modulesMissing) {
			toast.error("Module columns are missing — run the SQL in the banner first.");
			return;
		}
		setModuleBusy(k);
		await onUpdate(h.id, { [k]: !h[k] }, `${label} ${!h[k] ? "turned on" : "turned off"}`);
		setModuleBusy(null);
	}
	if (edit) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
		colSpan: 9,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-56 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: name,
						onChange: (e) => setName(e.target.value),
						"aria-label": "Hospital name"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Server mode",
						className: "h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]",
						value: mode,
						onChange: (e) => setMode(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "cloud",
							children: "Cloud"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "local",
							children: "Local server"
						})]
					}),
					mode === "local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-72 bg-white border-[#E2E8F0] text-[#0F172A]",
						placeholder: "http://192.168.1.100:8000",
						value: url,
						onChange: (e) => setUrl(e.target.value),
						"aria-label": "Server address"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: saveEdit,
						disabled: busy,
						className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
						children: "Save"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => setEdit(false),
						className: "bg-white border border-[#E2E8F0] text-[#334155]",
						children: "Cancel"
					})
				]
			}), editError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold text-[#DC2626]",
				children: editError
			})]
		})
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "font-semibold text-[#0F172A]",
			children: h.name
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs text-[#334155]",
			children: [h.email, h.phone].filter(Boolean).join(" · ") || "—"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-[#334155]",
			children: patients
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-[#334155]",
			children: naira(revenue)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs text-[#334155]",
			children: h.db_mode === "local" ? h.local_server_url ?? "Local (no address)" : "Cloud"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex max-w-xs flex-wrap gap-1",
			children: MODULES.map(([k, label]) => {
				const val = h[k];
				if (val === void 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#94A3B8]",
					children: [label, " · N/A"]
				}, k);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: !!moduleBusy || busy,
					"aria-pressed": val,
					title: val ? `${label} is ON — tap to switch off` : `${label} is OFF — tap to switch on`,
					onClick: () => toggleModule(k, label),
					className: `rounded-full border px-2 py-0.5 text-[11px] font-bold disabled:opacity-50 ${val ? "border-[#0F766E] bg-[#0F766E] text-white" : "bg-white text-[#64748B] border-[#E2E8F0] line-through"}`,
					children: moduleBusy === k ? "Saving…" : label
				}, k);
			})
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			className: h.is_active ? "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]",
			children: h.is_active ? "Active" : "Suspended"
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs whitespace-nowrap text-[#64748B]",
			children: fmtDate(h.created_at)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "whitespace-nowrap",
			children: confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1 min-w-[180px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold text-[#991B1B]",
						children: confirm === "suspend" ? `Suspend ${h.name}?` : `Activate ${h.name}?`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#64748B]",
						children: confirm === "suspend" ? "Staff cannot sign in until you reactivate." : "Staff can sign in again."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: async () => {
								await onUpdate(h.id, { is_active: confirm === "activate" }, confirm === "suspend" ? "Hospital suspended" : "Hospital activated");
								setConfirm(null);
							},
							disabled: busy,
							className: confirm === "suspend" ? "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold" : "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
							children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : "Confirm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => setConfirm(null),
							className: "bg-white border border-[#E2E8F0] text-[#334155]",
							children: "Cancel"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: openEdit,
					className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
					children: "Edit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: () => setConfirm(h.is_active ? "suspend" : "activate"),
					className: h.is_active ? "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold" : "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
					children: h.is_active ? "Suspend" : "Activate"
				})]
			})
		})
	] });
}
function ProviderRow({ p, busy, onUpdate }) {
	const [edit, setEdit] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)(p.full_name);
	const [specialty, setSpecialty] = (0, import_react.useState)(p.specialty ?? "");
	const [email, setEmail] = (0, import_react.useState)(p.email ?? "");
	const [phone, setPhone] = (0, import_react.useState)(p.phone ?? "");
	const [license, setLicense] = (0, import_react.useState)(p.license_number ?? "");
	const [editError, setEditError] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const st = providerStatus(p);
	function openEdit() {
		setName(p.full_name);
		setSpecialty(p.specialty ?? "");
		setEmail(p.email ?? "");
		setPhone(p.phone ?? "");
		setLicense(p.license_number ?? "");
		setEditError("");
		setEdit(true);
	}
	async function saveEdit() {
		if (!name.trim()) {
			setEditError("Provider name is required.");
			return;
		}
		if (email.trim() && !isValidEmail(email)) {
			setEditError("Enter a valid email or leave it blank.");
			return;
		}
		await onUpdate(p.id, {
			full_name: name.trim(),
			specialty: specialty.trim() || null,
			email: email.trim() || null,
			phone: phone.trim() || null,
			license_number: license.trim() || null
		}, "Provider updated");
		setEdit(false);
	}
	if (edit) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
		colSpan: 7,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-52 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: name,
						onChange: (e) => setName(e.target.value),
						"aria-label": "Provider name"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-52 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: specialty,
						onChange: (e) => setSpecialty(e.target.value),
						"aria-label": "Provider specialty"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-52 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						"aria-label": "Provider email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-40 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						"aria-label": "Provider phone"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "w-40 bg-white border-[#E2E8F0] text-[#0F172A]",
						value: license,
						onChange: (e) => setLicense(e.target.value),
						"aria-label": "Provider license"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: saveEdit,
						disabled: busy,
						className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
						children: "Save"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => setEdit(false),
						className: "bg-white border border-[#E2E8F0] text-[#334155]",
						children: "Cancel"
					})
				]
			}), editError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold text-[#DC2626]",
				children: editError
			})]
		})
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "font-semibold text-[#0F172A]",
			children: p.full_name
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs text-[#334155]",
			children: p.specialty || "—"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs text-[#334155]",
			children: [p.email, p.phone].filter(Boolean).join(" · ") || "—"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs text-[#334155]",
			children: p.license_number || "—"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-xs whitespace-nowrap text-[#64748B]",
			children: fmtDate(p.created_at)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			className: st === "Suspended" ? "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]" : st === "Pending" ? "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]" : "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]",
			children: st
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "whitespace-nowrap",
			children: confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1 min-w-[180px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold text-[#0F172A]",
						children: confirm === "approve" ? `Approve ${p.full_name}?` : confirm === "suspend" ? `Suspend ${p.full_name}?` : `Activate ${p.full_name}?`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#64748B]",
						children: confirm === "approve" ? "They can take bookings after approval." : confirm === "suspend" ? "They cannot take bookings until reactivated." : "They can take bookings again."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: async () => {
								if (confirm === "approve") await onUpdate(p.id, {
									is_approved: true,
									is_active: true
								}, "Provider approved");
								if (confirm === "suspend") await onUpdate(p.id, { is_active: false }, "Provider suspended");
								if (confirm === "activate") await onUpdate(p.id, { is_active: true }, "Provider activated");
								setConfirm(null);
							},
							disabled: busy,
							className: "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
							children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : "Confirm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => setConfirm(null),
							className: "bg-white border border-[#E2E8F0] text-[#334155]",
							children: "Cancel"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: openEdit,
						className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
						children: "Edit"
					}),
					st === "Pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => setConfirm("approve"),
						className: "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
						children: "Approve"
					}) : null,
					st === "Active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => setConfirm("suspend"),
						className: "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold",
						children: "Suspend"
					}) : null,
					st === "Suspended" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => setConfirm("activate"),
						className: "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
						children: "Activate"
					}) : null
				]
			})
		})
	] });
}
//#endregion
export { MasterControl as component };
