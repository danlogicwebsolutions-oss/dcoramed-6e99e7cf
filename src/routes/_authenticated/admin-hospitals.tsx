// @ts-nocheck -- Super Admin Master Control: hospitals + independent providers
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getSuperAdminOverview } from "@/lib/super-admin.functions";
import { useAuth } from "@/hooks/use-auth";
import { ensureValidSession, isAuthClaimError, hardSignOut } from "@/lib/session-guard";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import {
  Globe2, Building2, Users, Banknote, Megaphone, UserCheck, RefreshCw, Plus,
  Loader2, ShieldAlert, Search, Download, CheckCircle2, XCircle, AlertTriangle,
  ArrowLeft, Mail, Calendar,
} from "lucide-react";
import { ServerTopology } from "@/components/hospital/server-topology";

export const Route = createFileRoute("/_authenticated/admin-hospitals")({
  head: () => ({
    meta: [
      { title: "Super Admin Master Control — D-Coramed" },
      { name: "description", content: "Manage every hospital and independent provider on D-Coramed: activate or suspend, server mode, system analytics and global broadcasts." },
      { property: "og:title", content: "Super Admin Master Control — D-Coramed" },
      { property: "og:description", content: "Platform-wide hospital and provider management and broadcasts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MasterControl,
});

export interface TenantHospital {
  id: string; name: string; email: string | null; phone: string | null; is_active: boolean;
  db_mode: string; local_server_url: string | null; created_at: string;
  has_private_emr: boolean; has_hmo_emr: boolean; has_telemedicine: boolean;
  has_oxygen_management: boolean; has_injection_portal: boolean; has_accounting_suite: boolean;
}

export interface Provider {
  id: string; full_name: string; email: string | null; phone: string | null;
  specialty: string | null; license_number: string | null;
  is_active: boolean; is_approved: boolean; created_at: string;
}

const MODULES = [
  ["has_private_emr", "Private EMR"], ["has_hmo_emr", "HMO / NHIS"], ["has_telemedicine", "Telemedicine"],
  ["has_oxygen_management", "Oxygen"], ["has_injection_portal", "Injection & IV"], ["has_accounting_suite", "Accounting"],
] as const;

const TABS = [
  { id: "hospitals", label: "Hospitals" },
  { id: "providers", label: "Independent Providers" },
  { id: "analytics", label: "Analytics" },
  { id: "broadcasts", label: "Broadcasts" },
  { id: "activity", label: "Activity" },
] as const;

type Overview = Awaited<ReturnType<typeof getSuperAdminOverview>>;
type SysAnn = { id: string; message: string; kind: string; starts_at: string; ends_at: string | null };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;
const fmtDate = (v: string | null | undefined) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
};
const fmtDateTime = (v: string | null | undefined) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};
const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isValidHttpUrl = (v: string) => {
  try { const u = new URL(v.trim()); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
};
const csvCell = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function providerStatus(p: Provider) {
  if (!p.is_approved) return "Pending";
  if (!p.is_active) return "Suspended";
  return "Active";
}

function kindBadge(kind: string) {
  if (kind === "urgent") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
  if (kind === "maintenance") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
  if (kind === "update") return "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]";
  return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
}

function MasterControl() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const fetchOverview = useServerFn(getSuperAdminOverview);
  const [hospitals, setHospitals] = useState<TenantHospital[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providersMissing, setProvidersMissing] = useState(false);
  const [modulesMissing, setModulesMissing] = useState(false);
  const [ov, setOv] = useState<Overview | null>(null);
  const [anns, setAnns] = useState<SysAnn[]>([]);
  const [tab, setTab] = useState("hospitals");
  const [q, setQ] = useState("");
  const [pq, setPq] = useState("");
  const [activityQ, setActivityQ] = useState("");
  const [hospStatus, setHospStatus] = useState("ALL");
  const [hospMode, setHospMode] = useState("ALL");
  const [hospSort, setHospSort] = useState("NEWEST");
  const [provStatus, setProvStatus] = useState("ALL");
  const [provSort, setProvSort] = useState("NEWEST");
  const [msg, setMsg] = useState("");
  const [kind, setKind] = useState("notice");
  const [hours, setHours] = useState("24");
  const [confirmBroadcast, setConfirmBroadcast] = useState(false);
  const [showAddHosp, setShowAddHosp] = useState(false);
  const [showAddProv, setShowAddProv] = useState(false);
  const [nhName, setNhName] = useState("");
  const [nhEmail, setNhEmail] = useState("");
  const [nhPhone, setNhPhone] = useState("");
  const [nhMode, setNhMode] = useState("cloud");
  const [nhUrl, setNhUrl] = useState("");
  const [nhError, setNhError] = useState("");
  const [npName, setNpName] = useState("");
  const [npEmail, setNpEmail] = useState("");
  const [npPhone, setNpPhone] = useState("");
  const [npSpecialty, setNpSpecialty] = useState("");
  const [npLicense, setNpLicense] = useState("");
  const [npError, setNpError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyLabel, setBusyLabel] = useState("");
  const loadGuard = useRef(false);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") {
      nav({ to: "/admin-login", replace: true });
    }
  }, [authLoading, primaryRole, nav]);

  const load = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);
    setLoadError(null);
    const check = await ensureValidSession();
    if (check.status === "expired") { await hardSignOut("/admin-login", "session-expired"); return; }
    if (check.status === "anonymous") { nav({ to: "/admin-login", replace: true }); return; }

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
      setLoading(false); setRefreshing(false);
      return;
    }
    setModulesMissing(usedFallback);
    setHospitals((hospRes.data ?? []) as TenantHospital[]);

    const provRes = await supabase.from("independent_providers").select("id, full_name, email, phone, specialty, license_number, is_active, is_approved, created_at").order("created_at", { ascending: false });
    if (provRes.error) { setProvidersMissing(true); setProviders([]); }
    else { setProvidersMissing(false); setProviders((provRes.data ?? []) as Provider[]); }

    const annRes = await supabase.from("system_announcements").select("id, message, kind, starts_at, ends_at").order("created_at", { ascending: false }).limit(20);
    if (!annRes.error) setAnns((annRes.data ?? []) as SysAnn[]);
    try { setOv(await fetchOverview()); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not load analytics"); }
    setLoading(false); setRefreshing(false);
  }, [fetchOverview, nav]);

  useEffect(() => {
    if (primaryRole === "platform_admin" && !loadGuard.current) {
      loadGuard.current = true;
      void load();
    }
  }, [primaryRole, load]);

  const filteredHospitals = useMemo(() => {
    const list = hospitals.filter((h) => {
      if (hospStatus === "ACTIVE" && !h.is_active) return false;
      if (hospStatus === "SUSPENDED" && h.is_active) return false;
      if (hospMode !== "ALL" && h.db_mode !== hospMode) return false;
      const hay = `${h.name} ${h.email ?? ""} ${h.phone ?? ""}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    });
    const byPatients = (h: TenantHospital) => ov?.patientsBy?.[h.id] ?? 0;
    const byRevenue = (h: TenantHospital) => ov?.revenueBy?.[h.id] ?? 0;
    if (hospSort === "NAME") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (hospSort === "PATIENTS") list.sort((a, b) => byPatients(b) - byPatients(a));
    else if (hospSort === "REVENUE") list.sort((a, b) => byRevenue(b) - byRevenue(a));
    else list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return list;
  }, [hospitals, hospStatus, hospMode, q, hospSort, ov]);

  const filteredProviders = useMemo(() => {
    const list = providers.filter((p) => {
      const st = providerStatus(p);
      if (provStatus !== "ALL" && st.toUpperCase() !== provStatus) return false;
      const hay = `${p.full_name} ${p.email ?? ""} ${p.specialty ?? ""} ${p.license_number ?? ""}`.toLowerCase();
      return hay.includes(pq.trim().toLowerCase());
    });
    if (provSort === "NAME") list.sort((a, b) => a.full_name.localeCompare(b.full_name));
    else if (provSort === "SPECIALTY") list.sort((a, b) => (a.specialty ?? "").localeCompare(b.specialty ?? ""));
    else list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return list;
  }, [providers, provStatus, pq, provSort]);

  const filteredLogs = useMemo(() => {
    const logs = ov?.logs ?? [];
    const s = activityQ.trim().toLowerCase();
    if (!s) return logs;
    return logs.filter((l: any) => `${l.action ?? ""} ${l.table ?? ""} ${l.at ?? ""}`.toLowerCase().includes(s));
  }, [ov, activityQ]);

  const pendingProviders = providers.filter((p) => !p.is_approved).length;
  const approvedProviders = providers.filter((p) => p.is_approved && p.is_active).length;
  const suspendedProviders = providers.filter((p) => p.is_approved && !p.is_active).length;
  const activeHospitals = hospitals.filter((h) => h.is_active).length;
  const cloudHospitals = hospitals.filter((h) => h.db_mode !== "local").length;
  const localHospitals = hospitals.filter((h) => h.db_mode === "local").length;
  const totalPatients = ov ? ov.totalPatients : hospitals.reduce((s, h) => s + (ov?.patientsBy?.[h.id] ?? 0), 0);
  const totalRevenueToday = ov ? ov.revenueTodayKobo : 0;
  const avgModules = hospitals.length ? (hospitals.reduce((s, h) => s + MODULES.filter(([k]) => (h as any)[k]).length, 0) / hospitals.length) : 0;
  const liveAnns = anns.filter((a) => !a.ends_at || new Date(a.ends_at) > new Date());

  async function updateHospital(id: string, patch: Partial<TenantHospital>, label = "Hospital updated") {
    if (busyId) return;
    const prev = hospitals.find((h) => h.id === id);
    if (!prev) return;
    setBusyId(id); setBusyLabel(label);
    setHospitals((list) => list.map((h) => (h.id === id ? { ...h, ...patch } : h)));
    const { error } = await supabase.from("hospitals").update(patch).eq("id", id);
    setBusyId(null); setBusyLabel("");
    if (error) {
      setHospitals((list) => list.map((h) => (h.id === id ? prev : h)));
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      toast.error(error.message);
      return;
    }
    toast.success(label);
  }

  async function addHospital() {
    setNhError("");
    if (!nhName.trim()) { setNhError("Enter the hospital name."); return; }
    if (nhEmail.trim() && !isValidEmail(nhEmail)) { setNhError("Enter a valid email or leave it blank."); return; }
    if (nhMode === "local" && !nhUrl.trim()) { setNhError("Local server needs an address, e.g. http://192.168.1.100:8000"); return; }
    if (nhMode === "local" && !isValidHttpUrl(nhUrl)) { setNhError("Server address must start with http:// or https://"); return; }
    if (hospitals.some((h) => h.name.trim().toLowerCase() === nhName.trim().toLowerCase())) { setNhError("A hospital with this name already exists."); return; }
    if (busyId) return;
    setBusyId("new-hospital"); setBusyLabel("Adding hospital…");
    const { data, error } = await supabase.from("hospitals").insert({
      name: nhName.trim(), email: nhEmail.trim() || null, phone: nhPhone.trim() || null,
      is_active: true, db_mode: nhMode, local_server_url: nhMode === "local" ? nhUrl.trim() : null,
    }).select("id, name, email, phone, is_active, db_mode, local_server_url, created_at").single();
    setBusyId(null); setBusyLabel("");
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      setNhError(error.message); toast.error(error.message); return;
    }
    if (data) setHospitals((list) => [data as TenantHospital, ...list]);
    setNhName(""); setNhEmail(""); setNhPhone(""); setNhMode("cloud"); setNhUrl("");
    setShowAddHosp(false);
    toast.success("Hospital added");
  }

  async function updateProvider(id: string, patch: Partial<Provider>, label = "Provider updated") {
    if (busyId) return;
    const prev = providers.find((p) => p.id === id);
    if (!prev) return;
    setBusyId(id); setBusyLabel(label);
    setProviders((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    const { error } = await supabase.from("independent_providers").update(patch).eq("id", id);
    setBusyId(null); setBusyLabel("");
    if (error) {
      setProviders((list) => list.map((p) => (p.id === id ? prev : p)));
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      toast.error(error.message); return;
    }
    toast.success(label);
  }

  async function addProvider() {
    setNpError("");
    if (!npName.trim()) { setNpError("Enter the provider name."); return; }
    if (npEmail.trim() && !isValidEmail(npEmail)) { setNpError("Enter a valid email or leave it blank."); return; }
    if (busyId) return;
    setBusyId("new-provider"); setBusyLabel("Adding provider…");
    const { data, error } = await supabase.from("independent_providers").insert({
      full_name: npName.trim(), email: npEmail.trim() || null, phone: npPhone.trim() || null,
      specialty: npSpecialty.trim() || null, license_number: npLicense.trim() || null,
      is_active: true, is_approved: false,
    }).select("id, full_name, email, phone, specialty, license_number, is_active, is_approved, created_at").single();
    setBusyId(null); setBusyLabel("");
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      setNpError(error.message); toast.error(error.message); return;
    }
    if (data) setProviders((list) => [data as Provider, ...list]);
    setNpName(""); setNpEmail(""); setNpPhone(""); setNpSpecialty(""); setNpLicense("");
    setShowAddProv(false);
    toast.success("Provider added — awaiting approval");
  }

  async function broadcast() {
    if (!msg.trim()) { toast.error("Write a message"); return; }
    if (msg.trim().length > 500) { toast.error("Message must be 500 characters or less."); return; }
    const h = Number(hours);
    if (!Number.isInteger(h) || h < 0 || h > 720) { toast.error("Hours must be a whole number from 0 to 720."); return; }
    if (!confirmBroadcast) { setConfirmBroadcast(true); return; }
    if (busyId) return;
    setBusyId("broadcast"); setBusyLabel("Broadcasting…");
    const ends_at = h > 0 ? new Date(Date.now() + h * 3600_000).toISOString() : null;
    const { data, error } = await supabase.from("system_announcements").insert({ message: msg.trim(), kind, ends_at }).select("id, message, kind, starts_at, ends_at").single();
    setBusyId(null); setBusyLabel(""); setConfirmBroadcast(false);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      toast.error(error.message); return;
    }
    if (data) setAnns((list) => [data as SysAnn, ...list]);
    setMsg(""); setHours("24");
    toast.success("Broadcast is live on every hospital's news bar");
  }

  async function stop(id: string) {
    const prev = anns.find((a) => a.id === id);
    const now = new Date().toISOString();
    setAnns((list) => list.map((a) => (a.id === id ? { ...a, ends_at: now } : a)));
    const { error } = await supabase.from("system_announcements").update({ ends_at: now }).eq("id", id);
    if (error) {
      if (prev) setAnns((list) => list.map((a) => (a.id === id ? prev : a)));
      toast.error(error.message);
    } else toast.success("Broadcast stopped");
  }

  async function removeAnn(id: string) {
    const prev = anns;
    setAnns((list) => list.filter((a) => a.id !== id));
    const { error } = await supabase.from("system_announcements").delete().eq("id", id);
    if (error) { setAnns(prev); toast.error(error.message); } else toast.success("Broadcast deleted");
  }

  function exportHospitals() {
    downloadCsv(`dcoramed-hospitals-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Hospital", "Email", "Phone", "Status", "Server", "Server URL", "Patients", "Revenue today (NGN)", "Modules on", "Joined"],
      ...filteredHospitals.map((h) => [h.name, h.email, h.phone, h.is_active ? "Active" : "Suspended", h.db_mode, h.local_server_url, ov?.patientsBy?.[h.id] ?? 0, ((ov?.revenueBy?.[h.id] ?? 0) / 100), MODULES.filter(([k]) => (h as any)[k]).length, fmtDate(h.created_at)]),
    ]);
    toast.success("Hospitals exported as CSV");
  }
  function exportProviders() {
    downloadCsv(`dcoramed-providers-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Provider", "Specialty", "Email", "Phone", "License", "Status", "Joined"],
      ...filteredProviders.map((p) => [p.full_name, p.specialty, p.email, p.phone, p.license_number, providerStatus(p), fmtDate(p.created_at)]),
    ]);
    toast.success("Providers exported as CSV");
  }

  if (authLoading || primaryRole !== "platform_admin") {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" /> Confirming your super admin session…
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" /> Loading master control…
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <ShieldAlert className="h-8 w-8 text-[#DC2626] mx-auto" />
          <h1 className="text-lg font-bold text-[#0F172A]">Master control didn&apos;t load</h1>
          <p className="text-sm text-[#64748B]">Hospitals could not be reached. Your session is still valid — try again.</p>
          <p className="text-[11px] text-[#64748B] break-words bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2">{loadError}</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => void load()} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
            <Button variant="outline" onClick={() => void hardSignOut("/admin-login")} className="bg-white border-[#CBD5E1] text-[#334155]">Sign out</Button>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Hospitals onboarded", value: `${hospitals.length} (${activeHospitals} active)`, sub: `${cloudHospitals} cloud · ${localHospitals} local`, icon: Building2, box: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]" },
    { label: "Independent providers", value: `${providers.length} (${approvedProviders} approved, ${pendingProviders} pending)`, sub: `${suspendedProviders} suspended`, icon: UserCheck, box: "bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]" },
    { label: "Registered patients", value: totalPatients.toLocaleString("en-NG"), sub: `Avg ${hospitals.length ? Math.round(totalPatients / hospitals.length) : 0} per hospital`, icon: Users, box: "bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]" },
    { label: "Revenue today (all hospitals)", value: naira(totalRevenueToday), sub: `${liveAnns.length} live broadcast${liveAnns.length === 1 ? "" : "s"}`, icon: Banknote, box: "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]" },
  ];

  return (
    <PageShell icon={Globe2} eyebrow="Super admin" title="Master control panel" description="Every hospital and independent provider on D-CORAMED in one place.">
      <div className="space-y-4">
        {modulesMissing && (
          <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 text-sm">
            <p className="font-bold text-[#92400E] flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Module columns are missing on hospitals</p>
            <p className="text-[#92400E] mt-1">Module toggles are disabled until the columns exist. Run this in Supabase SQL Editor, then Refresh:</p>
            <pre className="mt-2 bg-white border border-[#FDE68A] rounded-lg p-2 text-[11px] text-[#0F172A] overflow-x-auto">alter table public.hospitals
add column if not exists has_private_emr boolean not null default true,
add column if not exists has_hmo_emr boolean not null default true,
add column if not exists has_telemedicine boolean not null default false,
add column if not exists has_oxygen_management boolean not null default false,
add column if not exists has_injection_portal boolean not null default false,
add column if not exists has_accounting_suite boolean not null default false;</pre>
          </div>
        )}

        <div className="flex flex-wrap gap-2 items-center">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-[#0F766E] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Admin Console</Link>
          <Link to="/admin-emails" className="inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline"><Mail className="h-4 w-4" /> Email templates</Link>
          <span className="ml-auto text-xs text-[#64748B]">{busyId ? `${busyLabel}…` : "All changes save instantly"}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="bg-white border-[#E2E8F0] shadow-sm"><CardContent className="flex items-center gap-3 p-4">
              <span className={`h-11 w-11 shrink-0 rounded-xl grid place-items-center border ${s.box}`}><s.icon className="h-6 w-6" /></span>
              <div className="min-w-0"><p className="text-xs text-[#64748B] font-semibold">{s.label}</p><p className="text-lg font-extrabold text-[#0F172A] leading-tight truncate">{s.value}</p><p className="text-[11px] text-[#64748B]">{s.sub}</p></div>
            </CardContent></Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Button key={t.id} size="sm" onClick={() => setTab(t.id)} className={tab === t.id ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold" : "bg-white text-[#334155] border border-[#E2E8F0] hover:border-[#0F766E] font-bold"}>{t.label}
              {t.id === "hospitals" && <span className="ml-1 text-xs bg-[#F1F5F9] text-[#334155] rounded-full px-2 py-0.5">{hospitals.length}</span>}
              {t.id === "providers" && <span className="ml-1 text-xs bg-[#F1F5F9] text-[#334155] rounded-full px-2 py-0.5">{providers.length}</span>}
              {t.id === "broadcasts" && liveAnns.length > 0 && <span className="ml-1 text-xs bg-[#DC2626] text-white rounded-full px-2 py-0.5">{liveAnns.length} live</span>}
            </Button>
          ))}
          <Button size="sm" variant="ghost" className="ml-auto bg-white border border-[#E2E8F0] text-[#334155] font-bold" onClick={() => void load(true)} disabled={refreshing}>{refreshing ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1 h-4 w-4" />} {refreshing ? "Refreshing…" : "Refresh"}</Button>
        </div>

        {tab === "hospitals" && (
          <div className="space-y-4">
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base text-[#0F172A]">Hospitals <span className="text-xs font-bold text-[#64748B]">· Showing {filteredHospitals.length} of {hospitals.length}</span></CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative"><Search className="h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" /><Input className="w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]" placeholder="Search hospitals…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search hospitals" /></div>
                  <select aria-label="Hospital status filter" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={hospStatus} onChange={(e) => setHospStatus(e.target.value)}><option value="ALL">All statuses</option><option value="ACTIVE">Active only</option><option value="SUSPENDED">Suspended only</option></select>
                  <select aria-label="Server mode filter" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={hospMode} onChange={(e) => setHospMode(e.target.value)}><option value="ALL">All servers</option><option value="cloud">Cloud</option><option value="local">Local server</option></select>
                  <select aria-label="Hospital sort" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={hospSort} onChange={(e) => setHospSort(e.target.value)}><option value="NEWEST">Newest first</option><option value="NAME">Name A–Z</option><option value="PATIENTS">Most patients</option><option value="REVENUE">Most revenue today</option></select>
                  <Button size="sm" variant="outline" onClick={exportHospitals} className="bg-white border-[#E2E8F0] text-[#334155] font-bold"><Download className="mr-1 h-4 w-4" /> Export CSV</Button>
                  <Button size="sm" onClick={() => setShowAddHosp(true)} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold"><Plus className="mr-1 h-4 w-4" /> Add hospital</Button>
                </div>
              </CardHeader>
              {showAddHosp && (
                <CardContent className="space-y-3 border-t border-[#E2E8F0] pt-4 bg-[#F8FAFC]">
                  <p className="text-sm font-bold text-[#0F172A]">Add a new hospital</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    <Input placeholder="Hospital name *" value={nhName} onChange={(e) => setNhName(e.target.value)} aria-label="New hospital name" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="Email" value={nhEmail} onChange={(e) => setNhEmail(e.target.value)} aria-label="New hospital email" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="Phone" value={nhPhone} onChange={(e) => setNhPhone(e.target.value)} aria-label="New hospital phone" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <select aria-label="New hospital server mode" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={nhMode} onChange={(e) => setNhMode(e.target.value)}><option value="cloud">Cloud</option><option value="local">Local server</option></select>
                    {nhMode === "local" ? <Input placeholder="http://192.168.1.100:8000" value={nhUrl} onChange={(e) => setNhUrl(e.target.value)} aria-label="New hospital server address" className="bg-white border-[#E2E8F0] text-[#0F172A]" /> : null}
                  </div>
                  {nhError && <p className="text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2">{nhError}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addHospital} disabled={busyId === "new-hospital"} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">{busyId === "new-hospital" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Save hospital</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setShowAddHosp(false); setNhError(""); }} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
                  </div>
                </CardContent>
              )}
              <CardContent className="overflow-x-auto p-0">
                <Table>
                  <TableHeader><TableRow className="bg-[#F8FAFC]"><TableHead className="text-[#334155]">Hospital</TableHead><TableHead className="text-[#334155]">Contact</TableHead><TableHead className="text-[#334155]">Patients</TableHead><TableHead className="text-[#334155]">Today</TableHead><TableHead className="text-[#334155]">Server</TableHead><TableHead className="text-[#334155]">Modules (tap to switch)</TableHead><TableHead className="text-[#334155]">Status</TableHead><TableHead className="text-[#334155]">Joined</TableHead><TableHead className="text-[#334155]" /></TableRow></TableHeader>
                  <TableBody>
                    {filteredHospitals.map((h) => <HospitalRow key={h.id} h={h} patients={ov?.patientsBy?.[h.id] ?? 0} revenue={ov?.revenueBy?.[h.id] ?? 0} modulesMissing={modulesMissing} busy={busyId === h.id} onUpdate={updateHospital} />)}
                    {filteredHospitals.length === 0 ? <TableRow><TableCell colSpan={9} className="text-[#64748B] text-center py-8">No hospitals found. <button className="font-bold text-[#0F766E] underline" onClick={() => { setQ(""); setHospStatus("ALL"); setHospMode("ALL"); }}>Clear filters</button></TableCell></TableRow> : null}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <ServerTopology hospitals={hospitals} />
          </div>
        )}

        {tab === "providers" && (
          <div className="space-y-4">
            {providersMissing ? (
              <Card className="bg-[#FFFBEB] border-[#FDE68A]"><CardContent className="p-4 text-sm text-[#92400E]">Independent providers table not found. Run the SQL in the setup note below to create it, then press Refresh.<pre className="mt-2 bg-white border border-[#FDE68A] rounded-lg p-2 text-[11px] text-[#0F172A] overflow-x-auto">create table if not exists public.independent_providers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null, email text, phone text,
  specialty text, license_number text,
  is_active boolean not null default true,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);</pre></CardContent></Card>
            ) : null}
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base text-[#0F172A]">Independent Providers <span className="text-xs font-bold text-[#64748B]">· Showing {filteredProviders.length} of {providers.length}</span></CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative"><Search className="h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" /><Input className="w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]" placeholder="Search providers…" value={pq} onChange={(e) => setPq(e.target.value)} aria-label="Search providers" /></div>
                  <select aria-label="Provider status filter" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={provStatus} onChange={(e) => setProvStatus(e.target.value)}><option value="ALL">All statuses</option><option value="PENDING">Pending approval</option><option value="ACTIVE">Active only</option><option value="SUSPENDED">Suspended only</option></select>
                  <select aria-label="Provider sort" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={provSort} onChange={(e) => setProvSort(e.target.value)}><option value="NEWEST">Newest first</option><option value="NAME">Name A–Z</option><option value="SPECIALTY">Specialty A–Z</option></select>
                  <Button size="sm" variant="outline" onClick={exportProviders} className="bg-white border-[#E2E8F0] text-[#334155] font-bold"><Download className="mr-1 h-4 w-4" /> Export CSV</Button>
                  <Button size="sm" onClick={() => setShowAddProv(true)} disabled={providersMissing} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold"><Plus className="mr-1 h-4 w-4" /> Add provider</Button>
                </div>
              </CardHeader>
              {showAddProv && (
                <CardContent className="space-y-3 border-t border-[#E2E8F0] pt-4 bg-[#F8FAFC]">
                  <p className="text-sm font-bold text-[#0F172A]">Add a new independent provider</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    <Input placeholder="Full name *" value={npName} onChange={(e) => setNpName(e.target.value)} aria-label="New provider name" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="Specialty (e.g. General Practice)" value={npSpecialty} onChange={(e) => setNpSpecialty(e.target.value)} aria-label="New provider specialty" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="Email" value={npEmail} onChange={(e) => setNpEmail(e.target.value)} aria-label="New provider email" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="Phone" value={npPhone} onChange={(e) => setNpPhone(e.target.value)} aria-label="New provider phone" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                    <Input placeholder="License number" value={npLicense} onChange={(e) => setNpLicense(e.target.value)} aria-label="New provider license" className="bg-white border-[#E2E8F0] text-[#0F172A]" />
                  </div>
                  {npError && <p className="text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2">{npError}</p>}
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addProvider} disabled={busyId === "new-provider"} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">{busyId === "new-provider" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Save provider</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setShowAddProv(false); setNpError(""); }} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
                  </div>
                </CardContent>
              )}
              <CardContent className="overflow-x-auto p-0">
                <Table>
                  <TableHeader><TableRow className="bg-[#F8FAFC]"><TableHead className="text-[#334155]">Provider</TableHead><TableHead className="text-[#334155]">Specialty</TableHead><TableHead className="text-[#334155]">Contact</TableHead><TableHead className="text-[#334155]">License</TableHead><TableHead className="text-[#334155]">Joined</TableHead><TableHead className="text-[#334155]">Status</TableHead><TableHead className="text-[#334155]" /></TableRow></TableHeader>
                  <TableBody>
                    {filteredProviders.map((p) => <ProviderRow key={p.id} p={p} busy={busyId === p.id} onUpdate={updateProvider} />)}
                    {filteredProviders.length === 0 ? <TableRow><TableCell colSpan={7} className="text-[#64748B] text-center py-8">No providers found. <button className="font-bold text-[#0F766E] underline" onClick={() => { setPq(""); setProvStatus("ALL"); }}>Clear filters</button></TableCell></TableRow> : null}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "analytics" && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-[#F0FDF4] border-[#BBF7D0]"><CardContent className="p-4"><p className="text-xs text-[#166534] font-semibold">Approved providers</p><p className="text-2xl font-extrabold text-[#0F172A]">{approvedProviders}</p></CardContent></Card>
              <Card className="bg-[#FFFBEB] border-[#FDE68A]"><CardContent className="p-4"><p className="text-xs text-[#92400E] font-semibold">Pending approval</p><p className="text-2xl font-extrabold text-[#0F172A]">{pendingProviders}</p></CardContent></Card>
              <Card className="bg-[#FEF2F2] border-[#FECACA]"><CardContent className="p-4"><p className="text-xs text-[#991B1B] font-semibold">Suspended providers</p><p className="text-2xl font-extrabold text-[#0F172A]">{suspendedProviders}</p></CardContent></Card>
            </div>
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader><CardTitle className="text-base text-[#0F172A]">Module adoption — avg {avgModules.toFixed(1)} of {MODULES.length} modules per hospital</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {MODULES.map(([k, label]) => {
                  const on = hospitals.filter((h) => (h as any)[k]).length;
                  const pct = hospitals.length ? Math.round((on / hospitals.length) * 100) : 0;
                  return (
                    <div key={k} className="flex items-center gap-3 text-sm">
                      <span className="w-32 font-semibold text-[#0F172A]">{label}</span>
                      <div className="flex-1 h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full bg-[#0F766E]" style={{ width: `${pct}%` }} /></div>
                      <span className="text-xs text-[#64748B] w-16 text-right">{on}/{hospitals.length} · {pct}%</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader><CardTitle className="text-base text-[#0F172A]">Hospital performance</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto p-0">
                <Table>
                  <TableHeader><TableRow className="bg-[#F8FAFC]"><TableHead className="text-[#334155]">Hospital</TableHead><TableHead className="text-[#334155]">Patients</TableHead><TableHead className="text-[#334155]">Revenue today</TableHead><TableHead className="text-[#334155]">Modules on</TableHead><TableHead className="text-[#334155]">Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {hospitals.map((h) => {
                      const onCount = MODULES.filter(([k]) => (h as any)[k]).length;
                      return (
                        <TableRow key={h.id}>
                          <TableCell className="font-semibold text-[#0F172A]">{h.name}</TableCell>
                          <TableCell className="text-[#334155]">{ov?.patientsBy?.[h.id] ?? 0}</TableCell>
                          <TableCell className="text-[#334155]">{naira(ov?.revenueBy?.[h.id] ?? 0)}</TableCell>
                          <TableCell className="text-[#334155]">{onCount} / {MODULES.length}</TableCell>
                          <TableCell><Badge className={h.is_active ? "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]"}>{h.is_active ? "Active" : "Suspended"}</Badge></TableCell>
                        </TableRow>
                      );
                    })}
                    {hospitals.length === 0 ? <TableRow><TableCell colSpan={5} className="text-[#64748B]">No hospitals yet.</TableCell></TableRow> : null}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "broadcasts" && (
          <div className="space-y-4">
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base text-[#0F172A]"><Megaphone className="h-4 w-4 text-[#0F766E]" /> Global broadcast</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><label className="font-bold text-[#0F172A]" htmlFor="broadcast-msg">Message — shown on every hospital&apos;s news bar</label><span className={`text-xs font-bold ${msg.length > 500 ? "text-[#DC2626]" : "text-[#64748B]"}`}>{msg.length} / 500</span></div>
                <Textarea id="broadcast-msg" rows={3} maxLength={500} placeholder="e.g. Scheduled maintenance tonight 11pm–12am. Please save your work." value={msg} onChange={(e) => { setMsg(e.target.value); setConfirmBroadcast(false); }} className="bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]" />
                <div className="flex flex-wrap items-center gap-2">
                  <select aria-label="Type" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-[#0F172A]" value={kind} onChange={(e) => setKind(e.target.value)}><option value="notice">Notice</option><option value="update">Update</option><option value="maintenance">Maintenance</option><option value="urgent">Urgent</option></select>
                  <label className="flex items-center gap-1 text-[#334155]">Show for <Input className="w-20 bg-white border-[#E2E8F0] text-[#0F172A]" inputMode="numeric" value={hours} onChange={(e) => { setHours(e.target.value); setConfirmBroadcast(false); }} aria-label="Hours to show broadcast" /> hours (0 = until stopped, max 720)</label>
                  <span className="text-xs text-[#64748B]">Ends: {Number(hours) > 0 && Number.isInteger(Number(hours)) ? fmtDateTime(new Date(Date.now() + Number(hours) * 3600_000).toISOString()) : "When you stop it"}</span>
                </div>
                {confirmBroadcast && (
                  <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
                    <p className="font-bold text-[#92400E]">Send this to every hospital?</p>
                    <p className="mt-1 text-[#334155]"><Badge className={`${kindBadge(kind)} mr-2`}>{kind}</Badge>{msg.trim()}</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={broadcast} disabled={busyId === "broadcast"} className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold">{busyId === "broadcast" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Yes, broadcast now</Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmBroadcast(false)} className="bg-white border border-[#E2E8F0] text-[#334155]">Keep editing</Button>
                    </div>
                  </div>
                )}
                {!confirmBroadcast && <Button size="sm" onClick={broadcast} disabled={!msg.trim() || busyId === "broadcast"} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">Broadcast to all hospitals</Button>}
              </CardContent>
            </Card>
            <Card className="bg-white border-[#E2E8F0] shadow-sm">
              <CardHeader><CardTitle className="text-base text-[#0F172A]">Broadcast history <span className="text-xs font-bold text-[#64748B]">· {liveAnns.length} live</span></CardTitle></CardHeader>
              <CardContent className="p-0">
                <ul className="divide-y divide-[#F1F5F9]">
                  {anns.map((a) => {
                    const live = !a.ends_at || new Date(a.ends_at) > new Date();
                    return (
                      <li key={a.id} className="flex items-start justify-between gap-3 px-4 py-3">
                        <div className="min-w-0"><div className="flex flex-wrap gap-2 items-center"><Badge className={kindBadge(a.kind)}>{a.kind}</Badge>{live ? <Badge className="bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]">Live</Badge> : <Badge className="bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]">Ended {fmtDateTime(a.ends_at)}</Badge>}</div><p className="text-sm text-[#0F172A] mt-1 break-words">{a.message}</p><p className="text-[11px] text-[#64748B] mt-0.5">Started {fmtDateTime(a.starts_at)}{a.ends_at ? ` · Ends ${fmtDateTime(a.ends_at)}` : " · No end date"}</p></div>
                        <div className="flex gap-1 shrink-0">{live ? <Button size="sm" variant="outline" onClick={() => stop(a.id)} className="bg-white border-[#E2E8F0] text-[#334155] font-bold">Stop</Button> : <Button size="sm" variant="ghost" onClick={() => removeAnn(a.id)} className="text-[#DC2626] font-bold">Delete</Button>}</div>
                      </li>
                    );
                  })}
                  {anns.length === 0 && <li className="px-4 py-6 text-sm text-[#64748B] text-center">No broadcasts yet.</li>}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "activity" && (
          <Card className="bg-white border-[#E2E8F0] shadow-sm">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2"><CardTitle className="text-base text-[#0F172A] flex items-center gap-2"><Calendar className="h-4 w-4 text-[#0F766E]" /> Recent system activity <span className="text-xs font-bold text-[#64748B]">· {filteredLogs.length} rows</span></CardTitle><div className="relative"><Search className="h-4 w-4 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" /><Input className="w-56 pl-8 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]" placeholder="Search activity…" value={activityQ} onChange={(e) => setActivityQ(e.target.value)} aria-label="Search activity" /></div></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="bg-[#F8FAFC]"><TableHead className="text-[#334155]">Time</TableHead><TableHead className="text-[#334155]">Action</TableHead><TableHead className="text-[#334155]">Record</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredLogs.map((l: any) => (
                    <TableRow key={l.id}><TableCell className="whitespace-nowrap text-[#334155]">{l.at ? new Date(l.at).toLocaleString("en-NG") : ""}</TableCell><TableCell className="text-[#0F172A] font-medium">{l.action}</TableCell><TableCell className="text-[#64748B]">{l.table}</TableCell></TableRow>
                  ))}
                  {filteredLogs.length === 0 ? <TableRow><TableCell colSpan={3} className="text-[#64748B] text-center py-6">No activity matches your search.</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </PageShell>
  );
}

function HospitalRow({ h, patients, revenue, modulesMissing, busy, onUpdate }: { h: TenantHospital; patients: number; revenue: number; modulesMissing: boolean; busy: boolean; onUpdate: (id: string, p: Partial<TenantHospital>, label?: string) => Promise<void> }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(h.name);
  const [mode, setMode] = useState(h.db_mode);
  const [url, setUrl] = useState(h.local_server_url ?? "");
  const [editError, setEditError] = useState("");
  const [confirm, setConfirm] = useState<null | "suspend" | "activate">(null);
  const [moduleBusy, setModuleBusy] = useState<string | null>(null);
  function openEdit() { setName(h.name); setMode(h.db_mode); setUrl(h.local_server_url ?? ""); setEditError(""); setEdit(true); }
  async function saveEdit() {
    if (!name.trim()) { setEditError("Hospital name is required."); return; }
    if (mode === "local" && !url.trim()) { setEditError("Local server needs an address."); return; }
    if (mode === "local" && !isValidHttpUrl(url)) { setEditError("Server address must start with http:// or https://"); return; }
    await onUpdate(h.id, { name: name.trim(), db_mode: mode, local_server_url: mode === "local" ? url.trim() : null }, "Hospital updated");
    setEdit(false);
  }
  async function toggleModule(k: string, label: string) {
    if (modulesMissing) { toast.error("Module columns are missing — run the SQL in the banner first."); return; }
    setModuleBusy(k);
    await onUpdate(h.id, { [k]: !(h as any)[k] }, `${label} ${!(h as any)[k] ? "turned on" : "turned off"}`);
    setModuleBusy(null);
  }
  if (edit) {
    return (
      <TableRow><TableCell colSpan={9}>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Input className="w-56 bg-white border-[#E2E8F0] text-[#0F172A]" value={name} onChange={(e) => setName(e.target.value)} aria-label="Hospital name" />
            <select aria-label="Server mode" className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm text-[#0F172A]" value={mode} onChange={(e) => setMode(e.target.value)}><option value="cloud">Cloud</option><option value="local">Local server</option></select>
            {mode === "local" ? <Input className="w-72 bg-white border-[#E2E8F0] text-[#0F172A]" placeholder="http://192.168.1.100:8000" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Server address" /> : null}
            <Button size="sm" onClick={saveEdit} disabled={busy} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEdit(false)} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
          </div>
          {editError && <p className="text-xs font-semibold text-[#DC2626]">{editError}</p>}
        </div>
      </TableCell></TableRow>
    );
  }
  return (
    <TableRow>
      <TableCell className="font-semibold text-[#0F172A]">{h.name}</TableCell>
      <TableCell className="text-xs text-[#334155]">{[h.email, h.phone].filter(Boolean).join(" · ") || "—"}</TableCell>
      <TableCell className="text-[#334155]">{patients}</TableCell>
      <TableCell className="text-[#334155]">{naira(revenue)}</TableCell>
      <TableCell className="text-xs text-[#334155]">{h.db_mode === "local" ? (h.local_server_url ?? "Local (no address)") : "Cloud"}</TableCell>
      <TableCell>
        <div className="flex max-w-xs flex-wrap gap-1">
          {MODULES.map(([k, label]) => {
            const val = (h as any)[k];
            if (val === undefined) return <span key={k} className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#94A3B8]">{label} · N/A</span>;
            return (
              <button key={k} type="button" disabled={!!moduleBusy || busy} aria-pressed={val} title={val ? `${label} is ON — tap to switch off` : `${label} is OFF — tap to switch on`} onClick={() => toggleModule(k, label)}
                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold disabled:opacity-50 ${val ? "border-[#0F766E] bg-[#0F766E] text-white" : "bg-white text-[#64748B] border-[#E2E8F0] line-through"}`}>
                {moduleBusy === k ? "Saving…" : label}
              </button>
            );
          })}
        </div>
      </TableCell>
      <TableCell><Badge className={h.is_active ? "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]"}>{h.is_active ? "Active" : "Suspended"}</Badge></TableCell>
      <TableCell className="text-xs whitespace-nowrap text-[#64748B]">{fmtDate(h.created_at)}</TableCell>
      <TableCell className="whitespace-nowrap">
        {confirm ? (
          <div className="flex flex-col gap-1 min-w-[180px]">
            <p className="text-xs font-bold text-[#991B1B]">{confirm === "suspend" ? `Suspend ${h.name}?` : `Activate ${h.name}?`}</p>
            <p className="text-[11px] text-[#64748B]">{confirm === "suspend" ? "Staff cannot sign in until you reactivate." : "Staff can sign in again."}</p>
            <div className="flex gap-1">
              <Button size="sm" onClick={async () => { await onUpdate(h.id, { is_active: confirm === "activate" }, confirm === "suspend" ? "Hospital suspended" : "Hospital activated"); setConfirm(null); }} disabled={busy} className={confirm === "suspend" ? "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold" : "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold"}>{busy ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(null)} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={openEdit} className="bg-white border-[#E2E8F0] text-[#334155] font-bold">Edit</Button>
            <Button size="sm" onClick={() => setConfirm(h.is_active ? "suspend" : "activate")} className={h.is_active ? "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold" : "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold"}>{h.is_active ? "Suspend" : "Activate"}</Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}

function ProviderRow({ p, busy, onUpdate }: { p: Provider; busy: boolean; onUpdate: (id: string, patch: Partial<Provider>, label?: string) => Promise<void> }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(p.full_name);
  const [specialty, setSpecialty] = useState(p.specialty ?? "");
  const [email, setEmail] = useState(p.email ?? "");
  const [phone, setPhone] = useState(p.phone ?? "");
  const [license, setLicense] = useState(p.license_number ?? "");
  const [editError, setEditError] = useState("");
  const [confirm, setConfirm] = useState<null | "approve" | "suspend" | "activate">(null);
  const st = providerStatus(p);
  function openEdit() { setName(p.full_name); setSpecialty(p.specialty ?? ""); setEmail(p.email ?? ""); setPhone(p.phone ?? ""); setLicense(p.license_number ?? ""); setEditError(""); setEdit(true); }
  async function saveEdit() {
    if (!name.trim()) { setEditError("Provider name is required."); return; }
    if (email.trim() && !isValidEmail(email)) { setEditError("Enter a valid email or leave it blank."); return; }
    await onUpdate(p.id, { full_name: name.trim(), specialty: specialty.trim() || null, email: email.trim() || null, phone: phone.trim() || null, license_number: license.trim() || null }, "Provider updated");
    setEdit(false);
  }
  if (edit) {
    return (
      <TableRow><TableCell colSpan={7}>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Input className="w-52 bg-white border-[#E2E8F0] text-[#0F172A]" value={name} onChange={(e) => setName(e.target.value)} aria-label="Provider name" />
            <Input className="w-52 bg-white border-[#E2E8F0] text-[#0F172A]" value={specialty} onChange={(e) => setSpecialty(e.target.value)} aria-label="Provider specialty" />
            <Input className="w-52 bg-white border-[#E2E8F0] text-[#0F172A]" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Provider email" />
            <Input className="w-40 bg-white border-[#E2E8F0] text-[#0F172A]" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Provider phone" />
            <Input className="w-40 bg-white border-[#E2E8F0] text-[#0F172A]" value={license} onChange={(e) => setLicense(e.target.value)} aria-label="Provider license" />
            <Button size="sm" onClick={saveEdit} disabled={busy} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEdit(false)} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
          </div>
          {editError && <p className="text-xs font-semibold text-[#DC2626]">{editError}</p>}
        </div>
      </TableCell></TableRow>
    );
  }
  return (
    <TableRow>
      <TableCell className="font-semibold text-[#0F172A]">{p.full_name}</TableCell>
      <TableCell className="text-xs text-[#334155]">{p.specialty || "—"}</TableCell>
      <TableCell className="text-xs text-[#334155]">{[p.email, p.phone].filter(Boolean).join(" · ") || "—"}</TableCell>
      <TableCell className="text-xs text-[#334155]">{p.license_number || "—"}</TableCell>
      <TableCell className="text-xs whitespace-nowrap text-[#64748B]">{fmtDate(p.created_at)}</TableCell>
      <TableCell><Badge className={st === "Suspended" ? "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]" : st === "Pending" ? "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]" : "bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]"}>{st}</Badge></TableCell>
      <TableCell className="whitespace-nowrap">
        {confirm ? (
          <div className="flex flex-col gap-1 min-w-[180px]">
            <p className="text-xs font-bold text-[#0F172A]">{confirm === "approve" ? `Approve ${p.full_name}?` : confirm === "suspend" ? `Suspend ${p.full_name}?` : `Activate ${p.full_name}?`}</p>
            <p className="text-[11px] text-[#64748B]">{confirm === "approve" ? "They can take bookings after approval." : confirm === "suspend" ? "They cannot take bookings until reactivated." : "They can take bookings again."}</p>
            <div className="flex gap-1">
              <Button size="sm" onClick={async () => {
                if (confirm === "approve") await onUpdate(p.id, { is_approved: true, is_active: true }, "Provider approved");
                if (confirm === "suspend") await onUpdate(p.id, { is_active: false }, "Provider suspended");
                if (confirm === "activate") await onUpdate(p.id, { is_active: true }, "Provider activated");
                setConfirm(null);
              }} disabled={busy} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold">{busy ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(null)} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={openEdit} className="bg-white border-[#E2E8F0] text-[#334155] font-bold">Edit</Button>
            {st === "Pending" ? <Button size="sm" onClick={() => setConfirm("approve")} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold">Approve</Button> : null}
            {st === "Active" ? <Button size="sm" onClick={() => setConfirm("suspend")} className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold">Suspend</Button> : null}
            {st === "Suspended" ? <Button size="sm" onClick={() => setConfirm("activate")} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold">Activate</Button> : null}
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}
