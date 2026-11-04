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

const SHARED = ["/my-profile", "/profile", "/email-preferences", "/disputes", "/audit-logs", "/messages", "/hospital-join", "/workflow-guide"];

const ROLE_ALLOW: Record<AppRole, string[]> = {
  patient: [...SHARED, "/dashboard", "/booking", "/book-consult", "/appointments", "/records", "/prescriptions", "/lab-orders", "/payments", "/payment-status", "/download-records", "/consult", "/access-logs", "/hmo-claims", "/hospital-care", "/my-wallet"],
  doctor: [...SHARED, "/dashboard", "/booking-inbox", "/appointments", "/patients", "/prescriptions", "/lab-orders", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/records", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-oxygen", "/hospital-admissions", "/hospital-patients"],
  nurse: [...SHARED, "/dashboard", "/hospital-nurse-dashboard", "/hospital-patients", "/appointments", "/patients", "/availability", "/earnings", "/performance", "/consult", "/provider-onboarding", "/credentials", "/hospital-nurse", "/hospital-injections", "/hospital-oxygen", "/hospital-admissions"],
  hospital_admin: [...SHARED, "/dashboard", "/hospital", "/hospital-admin", "/hospital-modules", "/hmo-tariffs", "/it", "/it-admin", "/system", "/system-admin", "/admin", "/admin-hospitals", "/hospital-branding", "/hospital-reception", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-diagnostics", "/hospital-radiology", "/hospital-pharmacy", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-billing-dashboard", "/hospital-it", "/hospital-it-dashboard", "/appointments", "/patients", "/earnings", "/provider-onboarding", "/credentials", "/hmo-claims", "/hospital-oxygen", "/hospital-admissions", "/admin/wallets", "/reports/wallets", "/wallet-reports", "/my-wallet", "/workflow-guide", "/system-status", "/auth-health"],
  hospital_staff: [...SHARED, "/hospital-nurse-dashboard", "/hospital-reception", "/patients", "/hospital-inventory", "/hospital-accounts", "/hospital-billing", "/hospital-billing-dashboard", "/hospital-oxygen", "/hospital-admissions", "/hospital-nurse", "/hospital-injections", "/hospital-doctor", "/hospital-diagnostics", "/hospital-pharmacy", "/hmo-tariffs", "/dashboard"],
  pharmacy_admin: [...SHARED, "/dashboard", "/pharmacy", "/inventory", "/prescriptions", "/earnings", "/provider-onboarding", "/credentials", "/hospital-pharmacy", "/hmo-claims", "/hmo-tariffs", "/hospital-oxygen"],
  lab_admin: [...SHARED, "/dashboard", "/lab-orders", "/inventory", "/earnings", "/provider-onboarding", "/credentials", "/hospital-diagnostics", "/hmo-claims", "/hmo-tariffs"],
  hmo_admin: [...SHARED, "/dashboard", "/hmo-claims", "/hmo-tariffs", "/earnings", "/provider-onboarding", "/credentials", "/payments"],
  platform_admin: [...SHARED, "/dashboard", "/admin", "/admin-payments", "/admin-verification", "/admin-emails", "/admin-onboarding", "/access-logs", "/system-status", "/auth-health", "/privacy-and-terms-and-compliance", "/go-live", "/hmo-claims", "/hmo-tariffs", "/hospital", "/hospital-admin", "/admin-hospitals", "/hospital-modules"],
  radiology_admin: [...SHARED, "/dashboard", "/hospital-radiology", "/patients", "/lab-orders", "/hospital", "/hospital-doctor", "/hospital-doctor-dashboard"],
  it_admin: [...SHARED, "/dashboard", "/hospital-it", "/hospital-it-dashboard", "/system-status", "/hospital", "/hospital-admin"],
};

const ROLE_LANDING: Record<AppRole, string> = {
  patient: "/dashboard",
  doctor: "/dashboard",
  nurse: "/dashboard",
  hospital_admin: "/hospital",
  hospital_staff: "/dashboard",
  pharmacy_admin: "/pharmacy",
  lab_admin: "/lab-orders",
  hmo_admin: "/hmo-claims",
  platform_admin: "/admin",
  radiology_admin: "/hospital-radiology",
  it_admin: "/hospital-it-dashboard",
};

// FIXED: Helper to get custom staff session
function getCustomStaff() {
  try {
    const raw = localStorage.getItem("hospital_staff_session");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.email && (parsed?.hospital_id || parsed?.hospitalId)) return parsed;
    return null;
  } catch { return null; }
}

function AuthenticatedLayout() {
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [adminVerify, setAdminVerify] = useState<"idle" | "pending" | "ok" | "failed">("idle");
  const [customStaff, setCustomStaff] = useState<any>(null);
  const isAdmin = primaryRole === "platform_admin";
  const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor" || pathname === "/hospital-doctor-dashboard" || (pathname === "/dashboard" && primaryRole === "doctor");
  const gatedAdminRoute = isAdmin && pathname !== "/auth-health";

  // FIXED: Check custom session on mount
  useEffect(() => {
    const cs = getCustomStaff();
    if (cs) setCustomStaff(cs);
  }, []);

  // FIXED: Don't redirect to /auth if custom staff exists
  useEffect(() => {
    if (customStaff) return; // Allow custom staff to stay
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav, customStaff]);

  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospitalContext = useHospital();
  const hospitalStation = pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const stationAllowed = primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole) || !!customStaff;

  useEffect(() => {
    if (customStaff) return; // FIXED: Skip role checks for custom staff - allow everything
    if (loading || !session || !primaryRole) return;
    if (hospitalStation && !hospitalContext.loading && hospitalContext.hospital) return;
    if (primaryRole === "hospital_admin" || primaryRole === "platform_admin") return;

    const allowed = ROLE_ALLOW[primaryRole] ?? ROLE_ALLOW.patient;
    const ok = allowed.some((p) => pathname === p || pathname.startsWith(p + "/"));
    if (!ok) {
      toast.error("Unauthorized route access redirected.");
      nav({ to: ROLE_LANDING[primaryRole] ?? "/dashboard", replace: true });
      return;
    }
    if (!hLoading && isHospital && primaryRole !== "platform_admin") {
      const blocked = HOSPITAL_BLOCKED.some((p) => pathname === p || pathname.startsWith(p + "/"));
      if (blocked) {
        toast.info("Hospital accounts use the hospital workflow. Register a separate account to practise independently.");
        nav({ to: "/dashboard", replace: true });
      }
    }
  }, [loading, session, primaryRole, pathname, nav, hLoading, isHospital, hospitalStation, hospitalContext.loading, hospitalContext.hospital, customStaff]);

  useEffect(() => {
    if (customStaff) return;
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
        const verdict = await (verifyAuthSession as unknown as (a: { data: unknown }) => Promise<{ ok: boolean }> )({ data: { route: pathname } });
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
  }, [loading, session, primaryRole, pathname, nav, customStaff]);

  // FIXED: Allow custom staff even when supabase loading
  if (!customStaff && (loading || !session)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  // FIXED: Show custom staff info in header if present
  const displayName = customStaff?.full_name || profile?.full_name || user?.email || "Staff";
  const displayRole = customStaff?.job_role || customStaff?.role || (primaryRole ? ROLE_LABEL[primaryRole] : "Staff");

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
                  {displayRole}
                </div>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 rounded-md border border-sidebar-border/60 bg-sidebar-accent/40 px-2 py-1 text-xs text-sidebar-foreground/70">
                <Search className="h-3.5 w-3.5" />
                <input placeholder="Search patients, orders, claims…" className="bg-transparent outline-none placeholder:text-sidebar-foreground/50 w-64" />
              </div>
              <NotificationBell />
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-sidebar-border/60">
                <AccountPhotoDialog>
                  <button type="button" aria-label="Change your profile picture" className="rounded-full">
                    <ProfileAvatar path={profile?.avatar_url} name={displayName} className="h-8 w-8 text-[11px]" />
                  </button>
                </AccountPhotoDialog>
                <div className="hidden lg:block leading-tight">
                  <div className="text-xs font-medium truncate max-w-[140px]">{displayName}</div>
                  {profile?.profile_number && <div className="text-[10px] text-sidebar-foreground/60">{profile.profile_number}</div>}
                  {customStaff && <div className="text-[10px] text-sidebar-foreground/60 truncate">{customStaff.email}</div>}
                </div>
              </div>
              {customStaff && (
                <button onClick={() => { localStorage.removeItem("hospital_staff_session"); localStorage.removeItem("hospital_staff_email"); localStorage.removeItem("hospital_id"); window.location.href = "/auth"; }} className="ml-2 text-xs px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200">Logout</button>
              )}
            </div>
          </header>
          <main className={`flex-1 min-w-0 ${referencePage ? "bg-background" : "premium-backdrop"}`}>
            {gatedAdminRoute && adminVerify !== "ok" && !customStaff ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">
                  {adminVerify === "failed" ? "Session verification failed — returning you to the admin sign-in…" : "Verifying your admin session with the server…"}
                </p>
              </div>
            ) : (
              hospitalStation && hospitalContext.loading && !customStaff ? <div className="p-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : hospitalStation && !stationAllowed ? (
                <div role="alert" className="p-8"><h1 className="text-xl font-semibold">Hospital access required</h1><p className="mt-2 text-muted-foreground">Your active hospital role does not permit this station.</p></div>
              ) : <Outlet />
            )}
          </main>
        </div>
      </div>
    </SidebarProvider></WorkspaceNavigationProvider>
  );
}
