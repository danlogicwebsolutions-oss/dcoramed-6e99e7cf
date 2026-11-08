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

// Strict role → allowed URL prefixes.
const ROLE_ALLOW: Record<AppRole, string[]> = {
  patient: [...SHARED, "/dashboard", "/booking", "/book-consult", "/appointments", "/records", "/prescriptions", "/lab-orders", "/payments", "/payment-status", "/download-records", "/consult", "/access-logs", "/hmo-claims", "/hospital-care", "/my-wallet"],
  doctor: [...SHARED, "/dashboard", "/booking-inbox", "/appointments", "/patients", "/prescriptions", "/lab-orders", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/records", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-oxygen", "/hospital-admissions", "/hospital-patients"],
  nurse: [...SHARED, "/dashboard", "/hospital-nurse-dashboard", "/hospital-patients", "/appointments", "/patients", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/hospital-nurse", "/hospital-injections", "/hospital-oxygen", "/hospital-admissions"],
  hospital_admin: [...SHARED, "/dashboard", "/hospital", "/hospital-admin", "/hospital-modules", "/hmo-tariffs", "/it", "/it-admin", "/system", "/system-admin", "/admin", "/admin-hospitals", "/hospital-branding", "/hospital-reception", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-diagnostics", "/hospital-radiology", "/hospital-pharmacy", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-it", "/hospital-it-dashboard", "/appointments", "/patients", "/earnings", "/provider-onboarding", "/credentials", "/hmo-claims", "/hospital-oxygen", "/hospital-admissions", "/admin/wallets", "/reports/wallets", "/wallet-reports", "/my-wallet", "/workflow-guide", "/system-status", "/auth-health"],
  hospital_staff: [...SHARED, "/hospital-nurse-dashboard", "/hospital-reception", "/patients", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-cashier", "/hospital-oxygen", "/hospital-admissions", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-diagnostics", "/hospital-pharmacy", "/hmo-tariffs"],
  pharmacy_admin: [...SHARED, "/dashboard", "/pharmacy", "/inventory", "/prescriptions", "/earnings", "/provider-onboarding", "/credentials", "/hospital-pharmacy", "/hmo-claims", "/hmo-tariffs", "/hospital-oxygen"],
  lab_admin: [...SHARED, "/dashboard", "/lab-orders", "/inventory", "/earnings", "/provider-onboarding", "/credentials", "/hospital-diagnostics", "/hmo-claims", "/hmo-tariffs"],
  hmo_admin: [...SHARED, "/dashboard", "/hmo-claims", "/hmo-tariffs", "/earnings", "/provider-onboarding", "/credentials", "/payments"],
  platform_admin: [...SHARED, "/dashboard", "/admin", "/admin-payments", "/admin-verification", "/admin-emails", "/admin-onboarding", "/access-logs", "/system-status", "/auth-health", "/privacy-and-terms-and-compliance", "/go-live", "/hmo-claims", "/hmo-tariffs", "/hospital", "/hospital-admin", "/admin-hospitals", "/hospital-modules"],
  radiology_admin: [...SHARED, "/dashboard", "/hospital-radiology", "/patients", "/lab-orders", "/hospital", "/hospital-doctor", "/hospital-doctor-dashboard"],
  it_admin: [...SHARED, "/dashboard", "/hospital-it", "/hospital-it-dashboard", "/system-status", "/hospital", "/hospital-admin"],
};

const ROLE_LANDING: Record<AppRole, string> = {
  patient: "/dashboard",
  doctor: "/hospital-doctor",
  nurse: "/hospital-nurse-dashboard",
  hospital_admin: "/hospital",
  hospital_staff: "/hospital-reception",
  pharmacy_admin: "/hospital-pharmacy",
  lab_admin: "/hospital-lab",
  hmo_admin: "/hmo-claims",
  platform_admin: "/admin",
  radiology_admin: "/hospital-radiology",
  it_admin: "/hospital-it-dashboard",
};
// Job-role landing - wins over ROLE_LANDING for hospital staff.
// Because cashier / receptionist / records are ALL hospital_staff in user_roles,
// we must land by hospital_staff.job_role, not by AppRole.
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
  pharmacist: "/hospital-pharmacy",
};


function AuthenticatedLayout() {
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [adminVerify, setAdminVerify] = useState<"idle" | "pending" | "ok" | "failed">("idle");
  const isAdmin = primaryRole === "platform_admin";
  const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor" || pathname === "/hospital-doctor-dashboard" || (pathname === "/dashboard" && primaryRole === "doctor");
  const gatedAdminRoute = isAdmin && pathname !== "/auth-health";

  useEffect(() => {
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav]);

  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospitalContext = useHospital();
  const hospitalStation = pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const stationAllowed = primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole);

  useEffect(() => {
    if (loading || !session || !primaryRole) return;
    // Wait for membership before applying app-role fallbacks; hospital stations
    // remain guarded by stationAllowed once the active job role is available.
    if (hospitalStation && (hospitalContext.loading || hospitalContext.hospital)) return;

    // Full access for super hospital admin and platform admin to prevent bouncing on any portal subroute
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
  }, [loading, session, primaryRole, pathname, nav, hLoading, isHospital, hospitalStation, hospitalContext.loading, hospitalContext.hospital, hospitalContext.jobRole]);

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
        <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
          <header className="sticky top-0 z-20 h-14 flex items-center border-b border-border/60 bg-[color-mix(in_oklab,var(--sidebar)_92%,transparent)] backdrop-blur px-3 gap-3 text-sidebar-foreground">
            <SidebarTrigger className="text-sidebar-foreground hover:bg-sidebar-accent" />
            <div className="flex items-center gap-2 min-w-0">
              <img src={logo} alt="" className="h-7 w-7 shrink-0 rounded" />
              <div className="leading-tight min-w-0">
                <div className="text-sm font-bold tracking-wide truncate">D-CORAMED</div>
                <div className="text-[10px] uppercase tracking-widest text-sidebar-primary/90 truncate">
                  {primaryRole ? ROLE_LABEL[primaryRole] : "Console"}
                </div>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 rounded-md border border-sidebar-border/60 bg-sidebar-accent/40 px-2 py-1 text-xs text-sidebar-foreground/70">
                <Search className="h-3.5 w-3.5" />
                <input
                  placeholder="Search patients, orders, claims…"
                  className="bg-transparent outline-none placeholder:text-sidebar-foreground/50 w-64"
                />
              </div>
              <NotificationBell />
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-sidebar-border/60">
                <AccountPhotoDialog>
                  <button type="button" aria-label="Change your profile picture" className="rounded-full">
                    <ProfileAvatar path={profile?.avatar_url} name={profile?.full_name ?? user?.email} className="h-8 w-8 text-[11px]" />
                  </button>
                </AccountPhotoDialog>
                <div className="hidden lg:block leading-tight">
                  <div className="text-xs font-medium truncate max-w-[140px]">{profile?.full_name ?? user?.email}</div>
                  {profile?.profile_number && (
                    <div className="text-[10px] text-sidebar-foreground/60">{profile.profile_number}</div>
                  )}
                </div>
              </div>
            </div>
          </header>
          <main className={`flex-1 min-w-0 ${referencePage ? "bg-background" : "premium-backdrop"}`}>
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
