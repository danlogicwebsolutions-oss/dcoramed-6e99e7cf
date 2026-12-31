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
// FIX: it is added to every non-patient role below, AND it gets an explicit bypass in the guard
// (see isStaffChatForStaff) so a future role / job_role can never bounce on it again.
// Patient is deliberately NOT given Staff Chat - patient is not hospital staff.
const STAFF_CHAT = "/hospital-staff-chat";

// Strict role -> allowed URL prefixes.
const ROLE_ALLOW: Record<AppRole, string[]> = {
  patient: [...SHARED, "/dashboard", "/booking", "/book-consult", "/appointments", "/records", "/prescriptions", "/lab-orders", "/payments", "/payment-success", "/download-records", "/consult", "/access-logs", "/hmo-claims", "/hospital-care", "/my-wallet"],
  doctor: [...SHARED, "/dashboard", "/booking-inbox", "/appointments", "/patients", "/prescriptions", "/lab-orders", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/records", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-oxygen", "/hospital-admissions", "/hospital-patients", STAFF_CHAT],
  nurse: [...SHARED, "/dashboard", "/hospital-nurse-dashboard", "/hospital-patients", "/appointments", "/patients", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/hospital-nurse", "/hospital-injections", "/hospital-oxygen", "/hospital-admissions", STAFF_CHAT],
  hospital_admin: [...SHARED, "/dashboard", "/hospital", "/hospital-admin", "/hospital-modules", "/hmo-tariffs", "/it", "/it-admin", "/system", "/system-admin", "/admin", "/admin-hospitals", "/hospital-branding", "/hospital-reception", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-diagnostics", "/hospital-radiology", "/hospital-pharmacy", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-it", "/hospital-it-dashboard", "/appointments", "/patients", "/earnings", "/provider-onboarding", "/credentials", "/hmo-claims", "/hospital-oxygen", "/hospital-admissions", "/admin/wallets", "/reports/wallets", "/wallet-reports", "/my-wallet", "/workflow-guide", "/system-status", "/auth-health", STAFF_CHAT],
  hospital_staff: [...SHARED, "/dashboard", "/hospital-nurse-dashboard", "/hospital-reception", "/patients", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-oxygen", "/hospital-admissions", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-diagnostics", "/hospital-pharmacy", "/hospital-radiology", "/hospital-nhis-desk", "/hospital-it", "/hospital-lab", "/hmo-tariffs", STAFF_CHAT],
  pharmacy_admin: [...SHARED, "/dashboard", "/pharmacy", "/inventory", "/prescriptions", "/earnings", "/provider-onboarding", "/credentials", "/hospital-pharmacy", "/hmo-claims", "/hmo-tariffs", "/hospital-oxygen", STAFF_CHAT],
  lab_admin: [...SHARED, "/dashboard", "/hospital-lab", "/lab-orders", "/inventory", "/earnings", "/provider-onboarding", "/credentials", "/hospital-diagnostics", "/hmo-claims", "/hmo-tariffs", STAFF_CHAT],
  hmo_admin: [...SHARED, "/dashboard", "/hospital-nhis-desk", "/hmo-claims", "/hmo-tariffs", "/earnings", "/provider-onboarding", "/credentials", "/payments", STAFF_CHAT],
  platform_admin: [...SHARED, "/dashboard", "/admin", "/admin-payments", "/admin-verification", "/admin-emails", "/admin-onboarding", "/access-logs", "/system-status", "/auth-health", "/privacy-and-terms-and-compliance", "/go-live", "/hmo-claims", "/hmo-tariffs", "/hospital", "/hospital-admin", "/admin-hospitals", "/hospital-modules", STAFF_CHAT],
  radiology_admin: [...SHARED, "/dashboard", "/hospital-radiology", "/patients", "/lab-orders", "/hospital", "/hospital-doctor", "/hospital-doctor-dashboard", STAFF_CHAT],
  it_admin: [...SHARED, "/dashboard", "/hospital-it", "/hospital-it-dashboard", "/system-status", "/hospital", "/hospital-admin", STAFF_CHAT],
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
  hospital_admin: "/hospital-admin", admin: "/hospital-admin", super_admin: "/hospital-admin", hospital_administrator: "/hospital-admin",
  doctor: "/hospital-doctor-dashboard", hospital_doctor: "/hospital-doctor-dashboard", hospitaldoctor: "/hospital-doctor-dashboard",
  nurse: "/hospital-nurse", ward_nurse: "/hospital-nurse", matron: "/hospital-nurse", midwife: "/hospital-nurse", ward: "/hospital-nurse",
  front_desk: "/hospital-reception", receptionist: "/hospital-reception", reception: "/hospital-reception", records: "/hospital-reception", records_officer: "/hospital-reception", medical_records: "/hospital-reception", medical_records_officer: "/hospital-reception", nhis_front_desk: "/hospital-reception", reception_cashier: "/hospital-reception",
  cashier: "/hospital-cashier",
  billing: "/hospital-billing", biller: "/hospital-billing", billing_officer: "/hospital-billing",
  accountant: "/hospital-accounts",
  nhis_billing_officer: "/hospital-nhis-desk", hmo_officer: "/hospital-nhis-desk", hmo: "/hospital-nhis-desk", hmo_admin: "/hospital-nhis-desk",
  lab: "/hospital-lab", lab_scientist: "/hospital-lab", lab_admin: "/hospital-lab", lab_technician: "/hospital-lab", laboratory: "/hospital-lab", lab_tech: "/hospital-lab",
  radiographer: "/hospital-radiology", radiology: "/hospital-radiology", radiology_admin: "/hospital-radiology",
  pharmacy: "/hospital-pharmacy", pharmacist: "/hospital-pharmacy", pharmacy_admin: "/hospital-pharmacy",
  it: "/hospital-it", it_staff: "/hospital-it", it_admin: "/hospital-it",
  hospital_staff: "/dashboard", staff: "/dashboard", hospitalstaff: "/dashboard", hospital_staff_login: "/dashboard", general_staff: "/dashboard", support_staff: "/dashboard", clerk: "/dashboard", admin_staff: "/dashboard", physiotherapist: "/dashboard", dietitian: "/dashboard", social_worker: "/dashboard", cleaner: "/dashboard", security: "/dashboard", driver: "/dashboard",
};

function AuthenticatedLayout() {
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [adminVerify, setAdminVerify] = useState<"idle" | "pending" | "ok" | "failed">("idle");
  const isAdmin = primaryRole === "platform_admin";
  const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor" || pathname === "/hospital-doctor-dashboard" || (pathname === "/dashboard" && primaryRole === "doctor");
  const gatedAdminRoute = isAdmin && pathname !== "/auth-health";

  // Staff Chat bypass - checked BEFORE any role / station gate below.
  // Any signed-in non-patient role may open Staff Chat. The Staff Chat page itself
  // still checks that the user has a hospital_staff row / hospital link.
  const isStaffChat = pathname === STAFF_CHAT || pathname.startsWith(`${STAFF_CHAT}/`);
  const isStaffChatForStaff = isStaffChat && primaryRole !== "patient";

  useEffect(() => {
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav]);

  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospitalContext = useHospital();
  // Staff Chat is NOT a hospital station for the station gate - otherwise canAccessHospitalStation
  // (which only knows a fixed station list) would block it with "Hospital access required".
  const hospitalStation = !isStaffChatForStaff && (pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`)));
  const stationAllowed = isStaffChatForStaff || primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole);

  useEffect(() => {
    if (loading || !session || !primaryRole) return;
    // STAFF CHAT: never role-gate here. Return before the ROLE_ALLOW check below.
    if (isStaffChatForStaff) return;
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
  }, [loading, session, primaryRole, pathname, nav, hLoading, isHospital, hospitalStation, hospitalContext.loading, hospitalContext.hospital, hospitalContext.jobRole, isStaffChatForStaff]);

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
