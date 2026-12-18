// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { Loader2, Search } from "lucide-react";
import { NotificationBell } from "@/components/notification-bell";
import logo from "@/assets/dcoramed-logo.png";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ensureValidSession, hardSignOut } from "@/lib/session-guard";
import { verifyAuthSession } from "@/lib/auth-verify.functions";
import { AccountPhotoDialog } from "@/components/account-photo-dialog";
import { ProfileAvatar } from "@/components/profile-avatar";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { WorkspaceNavigationProvider } from "@/components/workspace-navigation";
import { useHospital } from "@/hooks/use-hospital";
import { canAccessHospitalStation, HOSPITAL_STATIONS } from "@/lib/hospital-access";

const HOSPITAL_BLOCKED = ["/provider-onboarding", "/credentials", "/earnings", "/email-preferences", "/audit-logs", "/availability", "/booking-inbox", "/appointments", "/performance"];

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

// Shared routes accessible across all signed-in sessions
const SHARED = ["/my-profile", "/profile", "/email-preferences", "/disputes", "/audit-logs", "/messages", "/hospital-join", "/workflow-guide"];

// STAFF CHAT IS FOR ALL HOSPITAL STAFF - NOT JUST ADMIN / DOCTOR.
// BUG: "/hospital-staff-chat" was missing from EVERY ROLE_ALLOW list below, so the guard below
// did toast.error("Unauthorized route access redirected.") + redirect for every role that clicked it.
// FIX: it + Completed Injections are added to every non-patient role below, AND they get an explicit bypass in the guard
// (see isStaffChatForStaff) so a future role / job_role can never bounce on it again.
// Patient is deliberately NOT given Staff Chat - patient is not hospital staff.
const STAFF_CHAT = "/hospital-staff-chat";
const COMPLETED_INJECTIONS = "/hospital-injections-completed";
const CSSD = "/hospital-cssd";
// OXYGEN + ADMISSIONS + SURGICAL OT — same class of bug as Staff Chat / CSSD:
// these pages do their OWN role gating inside (HospitalPortalShell allowed=[...] + per-tab
// has("doctor") / has("nurse") / has("cashier") checks), so the route guard must NOT
// bounce them. They get the same bypass as Staff Chat / CSSD below, AND they are
// added to every non-patient ROLE_ALLOW list so the guard passes even if the
// bypass is ever removed. Patient is deliberately NOT given any of them.
const OXYGEN = "/hospital-oxygen";
const ADMISSIONS = "/hospital-admissions";
const SURGICAL_OT = "/hospital-surgical-ot";
const SURGICAL_OT_ALT = "/hospital-ot";
// ADDED 2026-12-18: DOCTOR WORKSTATION + ONLINE DOCTOR routes — same bug class again.
// The Doctor Workstation buttons open NHIS Desk, Patients Seen Today and Diagnosis
// Records, and the ICU page opens /hospital-icu, but NONE of these were in any
// ROLE_ALLOW list, so every click did "Unauthorized route access redirected."
// FIX: same treatment as Staff Chat / Oxygen / Admissions / OT — added to every
// non-patient ROLE_ALLOW list below AND given the explicit bypass in the guard
// (see isWorkstationForStaff). Each page does its OWN gating inside
// (HospitalPortalShell allowed=[...]), so the route guard must not bounce them.
// Patient is deliberately NOT given any of them.
const NHIS_DESK = "/hospital-nhis-desk";
const DOCTOR_SEEN_TODAY = "/hospital-doctor-seen-today";
const DIAGNOSIS_RECORDS = "/hospital-diagnosis-records";
const ICU = "/hospital-icu";
const ANALYTICS = "/hospital-analytics";

// Strict role -> allowed URL prefixes.
const ROLE_ALLOW: Record<AppRole, string[]> = {
  patient: [...SHARED, "/dashboard", "/booking", "/book-consult", "/appointments", "/records", "/prescriptions", "/lab-orders", "/payments", "/payment-success", "/download-records", "/consult", "/access-logs", "/hmo-claims", "/hospital-care", "/my-wallet"],
  doctor: [...SHARED, "/dashboard", "/booking-inbox", "/appointments", "/patients", "/prescriptions", "/lab-orders", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/records", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-patients", "/hospital-lab", "/hospital-radiology", "/hospital-pharmacy", "/hospital-billing", "/hospital-cashier", "/hospital-injections", "/hospital-nurse-dashboard", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  nurse: [...SHARED, "/dashboard", "/hospital-nurse-dashboard", "/hospital-patients", "/appointments", "/patients", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/hospital-nurse", "/hospital-injections", "/hospital-lab", "/hospital-billing", "/hospital-cashier", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  hospital_admin: [...SHARED, "/dashboard", "/hospital", "/hospital-admin", "/hospital-modules", "/hmo-tariffs", "/it", "/it-admin", "/system", "/system-admin", "/admin", "/admin-hospitals", "/hospital-branding", "/hospital-reception", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-diagnostics", "/hospital-radiology", "/hospital-pharmacy", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-it", "/hospital-it-dashboard", "/hospital-lab", "/hospital-patients", "/hospital-nurse-dashboard", "/appointments", "/patients", "/earnings", "/provider-onboarding", "/credentials", "/hmo-claims", "/admin/wallets", "/reports/wallets", "/wallet-reports", "/my-wallet", "/workflow-guide", "/system-status", "/auth-health", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  hospital_staff: [...SHARED, "/hospital-nurse-dashboard", "/hospital-reception", "/patients", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-diagnostics", "/hospital-pharmacy", "/hospital-lab", "/hospital-radiology", "/hospital-patients", "/hmo-tariffs", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  pharmacy_admin: [...SHARED, "/dashboard", "/pharmacy", "/inventory", "/prescriptions", "/earnings", "/provider-onboarding", "/credentials", "/hospital-pharmacy", "/hmo-claims", "/hmo-tariffs", "/hospital-patients", "/hospital-billing", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  lab_admin: [...SHARED, "/dashboard", "/lab-orders", "/inventory", "/earnings", "/provider-onboarding", "/credentials", "/hospital-diagnostics", "/hospital-lab", "/hospital-patients", "/hmo-claims", "/hmo-tariffs", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  hmo_admin: [...SHARED, "/dashboard", "/hmo-claims", "/hmo-tariffs", "/earnings", "/provider-onboarding", "/credentials", "/payments", "/hospital-billing", "/hospital-cashier", "/hospital-patients", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  platform_admin: [...SHARED, "/dashboard", "/admin", "/admin-payments", "/admin-verification", "/admin-emails", "/admin-onboarding", "/access-logs", "/system-status", "/auth-health", "/privacy-and-terms-and-compliance", "/go-live", "/hmo-claims", "/hmo-tariffs", "/hospital", "/hospital-admin", "/admin-hospitals", "/hospital-modules", "/hospital-patients", "/hospital-billing", "/hospital-cashier", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  radiology_admin: [...SHARED, "/dashboard", "/hospital-radiology", "/patients", "/lab-orders", "/hospital", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-patients", "/hospital-lab", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
  it_admin: [...SHARED, "/dashboard", "/hospital-it", "/hospital-it-dashboard", "/system-status", "/hospital", "/hospital-admin", STAFF_CHAT, COMPLETED_INJECTIONS, CSSD, OXYGEN, ADMISSIONS, SURGICAL_OT, SURGICAL_OT_ALT, NHIS_DESK, DOCTOR_SEEN_TODAY, DIAGNOSIS_RECORDS, ICU, ANALYTICS],
};

const ROLE_LANDING: Record<AppRole, string> = {
  patient: "/dashboard",
  doctor: "/dashboard",
  nurse: "/dashboard",
  hospital_admin: "/hospital",
  hospital_staff: "/hospital-reception",
  pharmacy_admin: "/dashboard",
  lab_admin: "/dashboard",
  hmo_admin: "/hmo-claims",
  platform_admin: "/admin",
  radiology_admin: "/dashboard",
  it_admin: "/dashboard",
};
const HOSPITAL_JOB_LANDING: Record<string, string> = {
  hospital_admin: "/hospital-admin",
  receptionist: "/hospital-reception",
  cashier: "/hospital-cashier",
  records_officer: "/hospital-reception",
  accountant: "/hospital-accounts",
  nhis_front_desk: "/hospital-billing",
  billing_officer: "/hospital-billing",
  nhis_billing_officer: "/hospital-billing",
  hmo_officer: "/hospital-billing",
  it_staff: "/hospital-it",
  nurse: "/hospital-nurse-dashboard",
  doctor: "/hospital-doctor",
  lab_scientist: "/hospital-lab",
  radiographer: "/hospital-radiology",
  cssd_technician: "/hospital-cssd",
  pharmacist: "/hospital-pharmacy",
  pharmacy_technician: "/hospital-pharmacy",
  store_officer: "/hospital-inventory",
  store_keeper: "/hospital-inventory",
  oxygen_officer: "/hospital-oxygen",
  oxygen_technician: "/hospital-oxygen",
  ot_nurse: "/hospital-surgical-ot",
  theatre_nurse: "/hospital-surgical-ot",
  surgeon: "/hospital-surgical-ot",
  anaesthetist: "/hospital-surgical-ot",
  admission_officer: "/hospital-admissions",
  front_desk: "/hospital-reception",
  // ADDED 2026-12-18: workstation / ICU / NHIS job landings (additions only)
  nhis_officer: "/hospital-nhis-desk",
  nhis_desk_officer: "/hospital-nhis-desk",
  icu_nurse: "/hospital-icu",
  icu_doctor: "/hospital-icu",
  intensivist: "/hospital-icu",
};

function AuthenticatedLayout() {
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [adminVerify, setAdminVerify] = useState<"idle" | "pending" | "ok" | "failed">("idle");
  const isAdmin = primaryRole === "platform_admin";
  const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor" || pathname === "/hospital-doctor-dashboard" || (pathname === "/dashboard" && primaryRole === "doctor");
  const gatedAdminRoute = isAdmin && pathname !== "/auth-health";

  // Staff Chat + Completed Injections + CSSD + Oxygen + Admissions + Surgical OT bypass - checked BEFORE any role / station gate below.
  // Any signed-in non-patient role may open these. Each of these pages does its OWN
  // role gating inside (HospitalPortalShell allowed + per-tab has() checks), so the
  // route guard must never bounce them with "Unauthorized route access redirected."
  // BUG FIX: "/hospital-injections-completed" was missing from every ROLE_ALLOW list, so
  // View Completed in the nurse page did toast.error("Unauthorized route access redirected.").
  // Same bug class hit "/hospital-oxygen", "/hospital-admissions" and "/hospital-surgical-ot"
  // for roles that were not in ROLE_ALLOW (e.g. lab / pharmacy / hmo / radiology / it).
  const isStaffChat = pathname === STAFF_CHAT || pathname.startsWith(`${STAFF_CHAT}/`);
  const isStaffChatForStaff = isStaffChat && primaryRole !== "patient";
  const isCompletedInjections = pathname === COMPLETED_INJECTIONS || pathname.startsWith(`${COMPLETED_INJECTIONS}/`);
  const isCompletedForStaff = isCompletedInjections && primaryRole !== "patient";
  const isCssd = pathname === CSSD || pathname.startsWith(`${CSSD}/`);
  const isCssdForStaff = isCssd && primaryRole !== "patient";
  const isOxygen = pathname === OXYGEN || pathname.startsWith(`${OXYGEN}/`);
  const isOxygenForStaff = isOxygen && primaryRole !== "patient";
  const isAdmissions = pathname === ADMISSIONS || pathname.startsWith(`${ADMISSIONS}/`);
  const isAdmissionsForStaff = isAdmissions && primaryRole !== "patient";
  const isSurgicalOT = pathname === SURGICAL_OT || pathname.startsWith(`${SURGICAL_OT}/`) || pathname === SURGICAL_OT_ALT || pathname.startsWith(`${SURGICAL_OT_ALT}/`);
  const isSurgicalOTForStaff = isSurgicalOT && primaryRole !== "patient";
  // ADDED 2026-12-18: Doctor Workstation routes bypass - NHIS Desk, Patients Seen
  // Today, Diagnosis Records, ICU and Analytics. Same rule as above: any signed-in
  // non-patient role may open them, each page gates itself inside, so the route
  // guard and the hospital-station gate below must never bounce them.
  const isNhisDesk = pathname === NHIS_DESK || pathname.startsWith(`${NHIS_DESK}/`);
  const isNhisDeskForStaff = isNhisDesk && primaryRole !== "patient";
  const isDoctorSeenToday = pathname === DOCTOR_SEEN_TODAY || pathname.startsWith(`${DOCTOR_SEEN_TODAY}/`);
  const isDoctorSeenTodayForStaff = isDoctorSeenToday && primaryRole !== "patient";
  const isDiagnosisRecords = pathname === DIAGNOSIS_RECORDS || pathname.startsWith(`${DIAGNOSIS_RECORDS}/`);
  const isDiagnosisRecordsForStaff = isDiagnosisRecords && primaryRole !== "patient";
  const isIcu = pathname === ICU || pathname.startsWith(`${ICU}/`);
  const isIcuForStaff = isIcu && primaryRole !== "patient";
  const isAnalytics = pathname === ANALYTICS || pathname.startsWith(`${ANALYTICS}/`);
  const isAnalyticsForStaff = isAnalytics && primaryRole !== "patient";
  const isWorkstationForStaff = isNhisDeskForStaff || isDoctorSeenTodayForStaff || isDiagnosisRecordsForStaff || isIcuForStaff || isAnalyticsForStaff;
  const isStaffChatForStaffCombined = isStaffChatForStaff || isCompletedForStaff || isCssdForStaff || isOxygenForStaff || isAdmissionsForStaff || isSurgicalOTForStaff || isWorkstationForStaff;

  useEffect(() => {
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav]);

  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospitalContext = useHospital();
  // Staff Chat / Oxygen / Admissions / OT are NOT hospital stations for the station gate - otherwise canAccessHospitalStation
  // (which only knows a fixed station list) would block them with "Hospital access required".
  const hospitalStation = !isStaffChatForStaffCombined && (pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`)));
  const stationAllowed = isStaffChatForStaffCombined || primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole);

  useEffect(() => {
    if (loading || !session || !primaryRole) return;
    // STAFF CHAT / OXYGEN / ADMISSIONS / OT / CSSD / COMPLETED: never role-gate here. Return before the ROLE_ALLOW check below.
    if (isStaffChatForStaffCombined) return;
    if (hospitalStation && (hospitalContext.loading || hospitalContext.hospital)) return;

    if (primaryRole === "hospital_admin" || primaryRole === "platform_admin") return;

    const allowed = ROLE_ALLOW[primaryRole] ?? ROLE_ALLOW.patient;
    const ok = allowed.some((p) => pathname === p || pathname.startsWith(p + "/"));
    if (!ok) {
      toast.error("Unauthorized route access redirected.");
      const jobLanding = (hospitalContext as any)?.jobRole ? HOSPITAL_JOB_LANDING[(hospitalContext as any).jobRole] : undefined;
      nav({ to: jobLanding ?? ROLE_LANDING[primaryRole] ?? "/dashboard", replace: true });
      return;
    }
    if (!hLoading && isHospital && primaryRole !== "platform_admin") {
      const blocked = HOSPITAL_BLOCKED.some((p) => pathname === p || pathname.startsWith(p + "/"));
      if (blocked) {
        toast.info("Hospital accounts use the hospital workflow. Register a separate account to practise independently.");
        nav({ to: "/dashboard", replace: true });
      }
    }
  }, [loading, session, primaryRole, pathname, nav, hLoading, isHospital, hospitalStation, hospitalContext.loading, hospitalContext.hospital, hospitalContext.jobRole, isStaffChatForStaffCombined]);

  useEffect(() => {
    if (loading || !session || primaryRole !== "platform_admin") return;
    let cancelled = false;
    setAdminVerify("pending");
    void (async () => {
      const sessionCheck = await ensureValidSession();
      if (cancelled) return;
      if (sessionCheck.status !== "authenticated") {
        setAdminVerify("failed");
        await hardSignOut("/admin-login", "session-expired");
        return;
      }
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (cancelled || !data) return;
      if (error) {
        setAdminVerify("failed");
        await hardSignOut("/admin-login", "session-expired");
        return;
      }
      if (data.nextLevel === "aal2" && data.currentLevel !== "aal2") {
        setAdminVerify("failed");
        toast.error("Two-factor verification required to open the admin console.");
        nav({ to: "/admin-login", replace: true });
        return;
      }

      try {
        const verdict = await (verifyAuthSession as unknown as (a: { data: unknown }) => Promise<{ ok: boolean }> )({
          data: { route: pathname },
        });
        if (cancelled) return;
        if (!verdict.ok) {
          setAdminVerify("failed");
          await hardSignOut("/admin-login", "invalid-claims");
          return;
        }
        setAdminVerify("ok");
      } catch {
        if (!cancelled) {
          setAdminVerify("failed");
          await hardSignOut("/admin-login", "invalid-claims");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [loading, session, primaryRole, pathname, nav]);

  if (loading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <WorkspaceNavigationProvider><SidebarProvider>
      <div className={`min-h-screen flex w-full bg-background ${referencePage ? "reference-app" : ""}`}>
        <AppSidebar />
        <div className="flex-1 min-w-0 w-full max-w-full flex flex-col overflow-x-clip">
          <div className="sticky top-0 z-20 p-2"><SidebarTrigger className="rounded-md border bg-background shadow-sm" /></div>
          <main className={`flex-1 min-w-0 w-full max-w-full overflow-x-clip px-3 py-4 sm:px-4 sm:py-6 lg:px-6 ${referencePage ? "bg-background" : "premium-backdrop"}`}>
            {gatedAdminRoute && adminVerify !== "ok" ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">
                  {adminVerify === "failed"
                    ? "Session verification failed — returning you to the admin sign-in…"
                    : "Verifying your admin session with the server…"}
                </p>
              </div>
            ) : (
              hospitalStation && hospitalContext.loading ? <div className="p-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : hospitalStation && !stationAllowed ? (
                <div role="alert" className="p-8"><h1 className="text-xl font-semibold">Hospital access required</h1><p className="mt-2 text-muted-foreground">Your active hospital role does not permit this station.</p></div>
              ) : <Outlet />
            )}
          </main>
        </div>
      </div>
    </SidebarProvider></WorkspaceNavigationProvider>
  );
}
