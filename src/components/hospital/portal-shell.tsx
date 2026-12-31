// @ts-nocheck
// FIX 2026-12-12: SITE-WIDE AUTO-REFRESH EVERY 5 SECONDS - SILENT, BANNER HIDDEN. NO SQL CAN DO THIS, SQL lives in the database and cannot reload a browser.
// 2026-12-12: Banner REMOVED from render. Interval below still dispatches dcoramed-auto-refresh every 5s, still skips hidden tab + typing, so pages keep refreshing without any writeup.
// This shell wraps EVERY Dcoramed hospital page, so this ONE file covers all pages.
// Every 5s it dispatches window event "dcoramed-auto-refresh". Each page listens and silently re-fetches its own lists (queue, Seen Today, results) WITHOUT full page reload, WITHOUT wiping typing / forms.
// It SKIPS a tick while the tab is hidden or while the user is typing in an input / textarea / select, so typing is never lost.
// Dept notifications polling also changed from 10s to 5s.
import { AnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { OrderAlerts } from "@/components/hospital/order-alerts";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantServerUrl } from "@/services/hospitalSync";
import { Link, useLocation } from "@tanstack/react-router";
import { Loader2, Building2, Wallet, Bell, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JOB_ROLE_LABEL, type JobRole, type HospitalContext } from "@/hooks/use-hospital";
import dcoramedLogo from "@/assets/dcoramed-logo.png";
import { useHospitalLogo } from "@/hooks/use-hospital-logo";
import { LocalServerStatus } from "@/components/local-server-status";
import { useServerConnection } from "@/services/serverConnectionManager";
import { useAuth } from "@/hooks/use-auth";
import { ProfileAvatar } from "@/components/profile-avatar";
export type HospitalModule = "private_emr" | "hmo_emr" | "telemedicine" | "oxygen_management" | "injection_portal" | "accounting_suite";
type Props = {
  ctx: HospitalContext;
  title: string;
  description?: string;
  allowed: JobRole[];
  module?: HospitalModule;
  children: ReactNode;
  referenceLayout?: "reception" | "doctor";
};
/**
 * Shared frame for every hospital workflow portal: resolves the staff member's
 * hospital, blocks staff whose job role does not cover this station, and
 * renders the department workspace.
 */
// --- Department notifications: pathname -> department value used in hospital_department_notifications ---
function getDeptFromPath(pathname: string): string | null {
  const p = String(pathname || "").toLowerCase();
  if (p.includes("hospital-lab")) return "lab";
  if (p.includes("hospital-pharmacy")) return "pharmacy";
  if (p.includes("hospital-cashier") || p.includes("hospital-billing") || p.includes("/billing")) return "billing";
  if (p.includes("hospital-reception")) return "reception";
  if (p.includes("hospital-doctor")) return "doctor";
  if (p.includes("hospital-nurse")) return "nurse";
  if (p.includes("hospital-nhia")) return "nhia";
  if (p.includes("hospital-radiology") || p.includes("hospital-scan")) return "radiology";
  if (p.includes("hospital-injection")) return "injections";
  if (p.includes("hospital-antenatal") || p.includes("antenatal")) return "antenatal";
  if (p.includes("hospital-admin")) return "admin";
  if (p.includes("hospital-triage")) return "triage";
  if (p.includes("hospital-staff-chat") || p.includes("staff-chat")) return "staff";
  // ADDED 2026-12-18: Doctor Workstation + big-hospital departments. These pages
  // had NO department mapping, so their department notifications never polled.
  if (p.includes("hospital-diagnosis-records") || p.includes("diagnosis-records")) return "doctor";
  if (p.includes("hospital-icu") || p.includes("/icu")) return "icu";
  if (p.includes("hospital-admissions") || p.includes("hospital-admission")) return "admissions";
  if (p.includes("hospital-oxygen")) return "oxygen";
  if (p.includes("hospital-surgical-ot") || p.includes("hospital-ot") || p.includes("theatre")) return "theatre";
  if (p.includes("hospital-cssd")) return "cssd";
  if (p.includes("hospital-accounts") || p.includes("hospital-accountant")) return "accounts";
  if (p.includes("hospital-inventory") || p.includes("hospital-store")) return "store";
  if (p.includes("hospital-analytics")) return "admin";
  return null;
}
export function HospitalPortalShell({ ctx, title, description, allowed, module, children, referenceLayout }: Props) {
  const { loading, hospital, jobRole } = ctx;
  const { profile } = useAuth();
  const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
  const [serverKey, setServerKey] = useState("cloud");
  const [moduleOn, setModuleOn] = useState(true);
  const hid = hospital?.id;
  const conn = useServerConnection(hid);
  const location = useLocation();
  const pathname = location?.pathname ?? "";
  // --- Department notifications (poll every 10s) ---
  const dept = getDeptFromPath(pathname);
  const [deptNotifs, setDeptNotifs] = useState<any[]>([]);
  const [autoRefreshOn, setAutoRefreshOn] = useState(true);
  const [autoTick, setAutoTick] = useState(0);
  const [lastAutoRefreshAt, setLastAutoRefreshAt] = useState("");
  useEffect(() => {
    if (!dept) {
      setDeptNotifs([]);
      return;
    }
    let cancelled = false;
    const fetchNotifs = async () => {
      try {
        // Exact query requested: department + is_read=false + is_dismissed=false, newest first
        // Cashier polls both "billing" and "cashier", "reception_cashier" so either naming works.
        let q: any = supabase.from("hospital_department_notifications").select("*").eq("is_read", false).eq("is_dismissed", false).order("created_at", { ascending: false });
        if (dept === "billing") {
          q = q.in("department", ["billing", "cashier", "reception_cashier"]);
        // ADDED 2026-12-18: department name aliases, same idea as billing/cashier above,
        // so notifications inserted under either naming still reach the department.
        } else if (dept === "doctor") {
          q = q.in("department", ["doctor", "hospital_doctor"]);
        } else if (dept === "nhia") {
          q = q.in("department", ["nhia", "nhis_desk", "hmo"]);
        } else if (dept === "admissions") {
          q = q.in("department", ["admissions", "admission", "ward"]);
        } else if (dept === "theatre") {
          q = q.in("department", ["theatre", "surgical_ot", "surgical-ot", "ot"]);
        } else if (dept === "accounts") {
          q = q.in("department", ["accounts", "accountant", "billing"]);
        } else if (dept === "store") {
          q = q.in("department", ["store", "inventory"]);
        } else {
          q = q.eq("department", dept);
        }
        const { data, error } = await q;
        if (!cancelled && !error) setDeptNotifs(data || []);
      } catch {}
    };
    void fetchNotifs();
    const t = setInterval(() => {
      void fetchNotifs();
    }, 5000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [dept]);
  // --- SITE-WIDE AUTO-REFRESH EVERY 5 SECONDS (all Dcoramed pages) ---
  useEffect(() => {
    if (!autoRefreshOn) return;
    const tick = () => {
      if (document.hidden) return;
      const el = document.activeElement as any;
      const tag = String(el?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || el?.isContentEditable) return;
      const now = new Date().toLocaleTimeString();
      setLastAutoRefreshAt(now);
      setAutoTick((v) => v + 1);
      window.dispatchEvent(new CustomEvent("dcoramed-auto-refresh", { detail: { at: now, tick: Date.now() } }));
    };
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, [autoRefreshOn]);
  const dismissDeptNotif = async (id: string) => {
    // Optimistic: popup disappears immediately, then mark read+dismissed in DB
    setDeptNotifs((cur: any[]) => cur.filter((n: any) => n.id !== id));
    try {
      await supabase.from("hospital_department_notifications").update({ is_read: true, is_dismissed: true }).eq("id", id);
    } catch {}
  };
  useEffect(() => {
    if (!hid) return;
    void supabase.from("hospitals").select("*").eq("id", hid).maybeSingle().then(({ data }) => {
      const row = data as Record<string, unknown> | null;
      const url = row?.["db_mode"] === "local" ? (row["local_server_url"] as string | null) : null;
      setTenantServerUrl(url);
      setServerKey(url ?? "cloud");
      if (module && row) setModuleOn(row[`has_${module}`] !== false);
    });
  }, [hid, module]);
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!hospital) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" /> No hospital linked to your account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              You are not registered as staff of any hospital yet. A hospital administrator
              must invite you, or you can set up your hospital from the hospital hub.
            </p>
            <Button asChild>
              <Link to="/hospital">Go to hospital hub</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  // ADDED 2026-12-18: job-role aliases. Pages list allowed roles with mixed naming
  // ("doctor" on one page, "hospital_doctor" on another), so the same person got
  // "This station is not part of your job role" on some pages. Same person, same
  // job: either naming now passes. No role gains a new department.
  // UPDATED 2026-12-24: aligned with auth.tsx SAFE_WORKSTATION. Every role that
  // login sends to a workstation must pass here on that workstation, even if the
  // page's allowed list uses a different naming for the same job.
  const roleKey = String(jobRole || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  const ROLE_GROUPS: string[][] = [
    ["hospital_admin", "admin", "super_admin", "hospital_administrator"],
    ["doctor", "hospital_doctor", "hospitaldoctor"],
    ["nurse", "hospital_nurse", "ward_nurse", "matron", "midwife", "ward"],
    ["front_desk", "receptionist", "reception", "records", "records_officer", "medical_records", "medical_records_officer", "nhis_front_desk"],
    ["cashier", "reception_cashier"],
    ["billing", "biller", "billing_officer"],
    ["accountant", "accounts"],
    ["nhis_billing_officer", "hmo_officer", "hmo", "hmo_admin", "nhia", "nhis_desk"],
    ["lab", "lab_scientist", "lab_admin", "lab_technician", "laboratory", "lab_tech"],
    ["radiographer", "radiology", "radiology_admin"],
    ["pharmacy", "pharmacist", "pharmacy_admin"],
    ["it", "it_staff", "it_admin", "hospital_it"],
    ["hospital_staff", "staff", "hospitalstaff", "hospital_staff_login", "general_staff", "support_staff", "clerk", "admin_staff"],
  ];
  const jobRoleAliases: string[] = ROLE_GROUPS.find((g) => g.includes(roleKey)) ?? (roleKey ? [roleKey] : []);
  const allowedKeys = (allowed || []).map((r: any) => String(r || "").toLowerCase().trim().replace(/[\s-]+/g, "_"));
  // Own workstation from auth.tsx mapping: never block a person on their landing page.
  const OWN_WORKSTATION: Record<string, string> = {
    hospital_admin: "/hospital-admin", admin: "/hospital-admin", super_admin: "/hospital-admin", hospital_administrator: "/hospital-admin",
    doctor: "/hospital-doctor-dashboard", hospital_doctor: "/hospital-doctor-dashboard", hospitaldoctor: "/hospital-doctor-dashboard",
    nurse: "/hospital-nurse", ward_nurse: "/hospital-nurse", matron: "/hospital-nurse", midwife: "/hospital-nurse", ward: "/hospital-nurse",
    front_desk: "/hospital-reception", receptionist: "/hospital-reception", reception: "/hospital-reception", records: "/hospital-reception", records_officer: "/hospital-reception", medical_records: "/hospital-reception", medical_records_officer: "/hospital-reception", nhis_front_desk: "/hospital-reception",
    cashier: "/hospital-cashier",
    billing: "/hospital-billing", biller: "/hospital-billing", billing_officer: "/hospital-billing",
    accountant: "/hospital-accounts",
    nhis_billing_officer: "/hospital-nhis-desk", hmo_officer: "/hospital-nhis-desk", hmo: "/hospital-nhis-desk", hmo_admin: "/hospital-nhis-desk",
    lab: "/hospital-lab", lab_scientist: "/hospital-lab", lab_admin: "/hospital-lab", lab_technician: "/hospital-lab", laboratory: "/hospital-lab", lab_tech: "/hospital-lab",
    radiographer: "/hospital-radiology", radiology: "/hospital-radiology", radiology_admin: "/hospital-radiology",
    pharmacy: "/hospital-pharmacy", pharmacist: "/hospital-pharmacy", pharmacy_admin: "/hospital-pharmacy",
    it: "/hospital-it", it_staff: "/hospital-it", it_admin: "/hospital-it", hospital_it: "/hospital-it",
  };
  const ownStation = OWN_WORKSTATION[roleKey];
  const onOwnStation = !!ownStation && (pathname === ownStation || pathname.startsWith(ownStation + "/") || pathname.startsWith(ownStation + "-"));
  const permitted = roleKey === "hospital_admin" || roleKey === "platform_admin" || onOwnStation || jobRoleAliases.some((r) => allowedKeys.includes(r));
  const canSeeCashierMenu = roleKey === "hospital_admin" || ["cashier", "reception_cashier"].includes(roleKey) || ["front_desk", "receptionist", "reception", "records", "records_officer", "medical_records", "medical_records_officer", "nhis_front_desk"].includes(roleKey);
  // ADDED 2026-12-18: Doctor Workstation menu, same pattern as the Cashier menu below.
  const canSeeDoctorMenu = (jobRole === "hospital_admin" || (jobRole as string) === "platform_admin" || (jobRole as string) === "doctor" || (jobRole as string) === "hospital_doctor") && pathname !== "/hospital-doctor-dashboard" && pathname !== "/hospital-doctor";
  const isOnCashier = pathname === "/hospital-cashier" || pathname.startsWith("/hospital-cashier");
  return (
    <div className={`mx-auto max-w-7xl px-4 py-4 sm:px-6 ${referenceLayout ? `reference-workspace reference-${referenceLayout}` : ""}`}>
      <AnnouncementTicker hospitalId={hospital.id} audience="staff" />
      {/* Auto-refresh banner HIDDEN 2026-12-12: 5s silent refresh below still runs - no writeup, no Pause button, typing never wiped. */}
      {jobRole === "hospital_admin" && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? (
        <div role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          Local Server Unreachable. Re-connect local router network. Records are being kept in the cloud and will be sent once it&apos;s back.
        </div>
      ) : null}
      <OrderAlerts hospitalId={hospital.id} jobRole={jobRole} />
      {canSeeCashierMenu ? (
        <nav className="mb-6 rounded-2xl p-2 shadow-md" style={{ background: "linear-gradient(135deg, #0056D2 0%, #003A8C 60%, #00A69C 100%)" }}>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-white/90 text-xs font-black px-2 whitespace-nowrap">🏥 MENU:</span>
            <Link to="/hospital-cashier" className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-black whitespace-nowrap transition-all ${isOnCashier ? "bg-white text-black shadow" : "bg-amber-400 text-black hover:bg-amber-300"}`}>
              <Wallet className="h-4 w-4" /> 💰 Cashier
              <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">PAY HERE</span>
            </Link>
            <span className="text-white/90 text-[11px] font-bold hidden sm:block">NHIA pays 10% here • Private pays 100% here • Then Pharmacy</span>
          </div>
        </nav>
      ) : null}
      {/* ADDED 2026-12-18: Doctor Workstation menu - hidden on the doctor page itself, where these buttons already are. */}
      {canSeeDoctorMenu ? (
        <nav className="mb-6 rounded-2xl p-2 shadow-md" style={{ background: "linear-gradient(135deg, #065F46 0%, #047857 55%, #0F766E 100%)" }}>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-white text-xs font-black px-2 whitespace-nowrap">🩺 DOCTOR:</span>
            <Link to="/hospital-doctor-dashboard" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#FFFFFF", color: "#065F46" }}>Workstation</Link>
            <Link to="/hospital-doctor-seen-today" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#F59E0B", color: "#000000" }}>Patients Seen Today</Link>
            <Link to="/hospital-nhis-desk" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#0D9488", color: "#FFFFFF" }}>NHIA / HMO Desk</Link>
            <Link to="/hospital-diagnosis-records" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#7C3AED", color: "#FFFFFF" }}>Diagnosis Records</Link>
            <Link to="/hospital-admissions" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#2563EB", color: "#FFFFFF" }}>Admissions / Ward</Link>
            <Link to="/hospital-icu" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#DC2626", color: "#FFFFFF" }}>ICU</Link>
            <Link to="/hospital-staff-chat" className="rounded-full px-4 py-2 text-sm font-black whitespace-nowrap" style={{ background: "#111827", color: "#FFFFFF" }}>D-Coramed Team Chat</Link>
          </div>
        </nav>
      ) : null}
      {!moduleOn ? (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader><CardTitle>Module inactive</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            This module is not active for your hospital. Contact the D-CORAMED admin on +234 913 130 8414 or providers@dcoramed.com to activate it.
          </CardContent>
        </Card>
      ) : permitted ? (
        children
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>This station is not part of your job role</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Ask your hospital administrator to update your job role if you should be working here.
          </CardContent>
        </Card>
      )}
      {deptNotifs.length > 0 ? (
        <div className="fixed bottom-4 right-4 z-50 flex w-[min(92vw,380px)] flex-col gap-2">
          {deptNotifs.map((n: any) => {
            const nTitle = n.title || n.heading || n.subject || n.type || "New department notification";
            const nBody = n.message || n.body || n.description || n.text || n.content || "";
            const nTime = n.created_at ? new Date(n.created_at).toLocaleString() : "";
            return (
              <div key={n.id} onClick={() => void dismissDeptNotif(n.id)} className="cursor-pointer rounded-2xl border-2 p-3 shadow-2xl" style={{ background: "#FFFFFF", borderColor: "#F59E0B" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: "#FEF3C7" }}>
                      <Bell className="h-4 w-4" style={{ color: "#B45309" }} />
                    </span>
                    <p className="text-sm font-black" style={{ color: "#000000" }}>{nTitle}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      void dismissDeptNotif(n.id);
                    }}
                    className="rounded-full px-2 py-1 text-sm font-black"
                    style={{ background: "#F3F4F6", color: "#000000" }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {nBody ? <p className="mt-2 text-sm font-bold" style={{ color: "#111827" }}>{nBody}</p> : null}
                <p className="mt-2 text-[11px] font-bold" style={{ color: "#6B7280" }}>
                  {dept ? dept.toUpperCase() : ""} {nTime ? "• " + nTime : ""} • Tap to dismiss
                </p>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
