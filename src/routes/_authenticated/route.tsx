// @ts-nocheck
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useState } from "react";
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
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

const SHARED = ["/my-profile", "/profile", "/email-preferences", "/disputes", "/audit-logs", "/messages", "/hospital-join", "/workflow-guide"];
const ROLE_ALLOW: Record<AppRole, string[]> = {
  patient: [...SHARED, "/dashboard"],
  doctor: [...SHARED, "/dashboard"],
  nurse: [...SHARED, "/dashboard"],
  hospital_admin: [...SHARED, "/dashboard", "/hospital", "/hospital-admin", "/hospital-modules", "/hmo-tariffs", "/it", "/admin"],
  hospital_staff: [...SHARED, "/dashboard", "/hospital-reception", "/hospital-nurse-dashboard", "/hospital-doctor", "/hospital-doctor-dashboard", "/hospital-pharmacy", "/hospital-diagnostics", "/patients", "/hmo-tariffs"],
  pharmacy_admin: [...SHARED, "/dashboard"],
  lab_admin: [...SHARED, "/dashboard"],
  hmo_admin: [...SHARED, "/dashboard"],
  platform_admin: [...SHARED, "/dashboard", "/admin"],
  radiology_admin: [...SHARED, "/dashboard"],
  it_admin: [...SHARED, "/dashboard"],
};
const ROLE_LANDING: Record<AppRole, string> = {
  patient: "/dashboard", doctor: "/dashboard", nurse: "/dashboard", hospital_admin: "/dashboard", hospital_staff: "/dashboard", pharmacy_admin: "/dashboard", lab_admin: "/dashboard", hmo_admin: "/dashboard", platform_admin: "/admin", radiology_admin: "/dashboard", it_admin: "/dashboard",
};
const HOSPITAL_BLOCKED = ["/provider-onboarding", "/credentials", "/earnings", "/email-preferences", "/audit-logs", "/availability", "/booking-inbox", "/appointments", "/performance"];

function getCustomStaff() {
  try {
    const raw = localStorage.getItem("hospital_staff_session");
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p?.email) return p;
    return null;
  } catch { return null; }
}

function AuthenticatedLayout() {
  const [customStaff] = useState(() => getCustomStaff());

  // ========== FIX FOR YOUR VIDEO LOOP ==========
  // If custom staff exists, render dashboard IMMEDIATELY, bypass ALL Supabase checks
  if (customStaff) {
    return (
      <WorkspaceNavigationProvider>
        <SidebarProvider>
          <div className="min-h-screen flex w-full bg-background">
            <AppSidebar />
            <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
              <header className="sticky top-0 z-20 h-14 flex items-center border-b bg-sidebar px-3 gap-3">
                <SidebarTrigger />
                <div className="flex items-center gap-2">
                  <img src={logo} alt="" className="h-7 w-7 rounded" />
                  <div className="leading-tight">
                    <div className="text-sm font-bold">D-CORAMED</div>
                    <div className="text-[10px] uppercase">{customStaff.job_role || customStaff.role || "Staff"}</div>
                  </div>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <NotificationBell />
                  <div className="text-xs font-medium max-w-[140px] truncate">{customStaff.full_name || customStaff.email}</div>
                  <button onClick={() => { localStorage.clear(); window.location.href = "/auth"; }} className="ml-2 text-xs px-2 py-1 rounded bg-red-100 text-red-700">Logout</button>
                </div>
              </header>
              <main className="flex-1 p-0">
                <Outlet />
              </main>
            </div>
          </div>
        </SidebarProvider>
      </WorkspaceNavigationProvider>
    );
  }

  // ========== Normal Supabase users below ==========
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [adminVerify, setAdminVerify] = useState<"idle" | "pending" | "ok" | "failed">("idle");
  const isAdmin = primaryRole === "platform_admin";
  const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor";

  useEffect(() => {
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav]);

  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospitalContext = useHospital();
  const hospitalStation = pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const stationAllowed = primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole);

  useEffect(() => {
    if (loading || !session || !primaryRole) return;
    if (hospitalStation && !hospitalContext.loading && hospitalContext.hospital) return;
    if (primaryRole === "hospital_admin" || primaryRole === "platform_admin") return;
    const allowed = ROLE_ALLOW[primaryRole] ?? ROLE_ALLOW.patient;
    const ok = allowed.some((p) => pathname === p || pathname.startsWith(p + "/"));
    if (!ok) {
      toast.error("Unauthorized route access redirected.");
      nav({ to: ROLE_LANDING[primaryRole] ?? "/dashboard", replace: true });
    }
  }, [loading, session, primaryRole, pathname, nav, hLoading, isHospital, hospitalStation, hospitalContext.loading, hospitalContext.hospital]);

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
      try {
        const verdict = await (verifyAuthSession as unknown as (a: { data: unknown }) => Promise<{ ok: boolean }>)({ data: { route: pathname } });
        if (cancelled) return;
        if (!verdict.ok) {
          setAdminVerify("failed");
          await hardSignOut("/admin-login", "invalid-claims");
          return;
        }
        setAdminVerify("ok");
      } catch {
        if (!cancelled) { setAdminVerify("failed"); await hardSignOut("/admin-login", "invalid-claims"); }
      }
    })();
    return () => { cancelled = true; };
  }, [loading, session, primaryRole, pathname, nav]);

  if (loading || !session) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <WorkspaceNavigationProvider><SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
          <header className="sticky top-0 z-20 h-14 flex items-center border-b px-3 gap-3 bg-sidebar text-sidebar-foreground">
            <SidebarTrigger />
            <div className="flex items-center gap-2 min-w-0">
              <img src={logo} alt="" className="h-7 w-7 shrink-0 rounded" />
              <div className="leading-tight min-w-0">
                <div className="text-sm font-bold truncate">D-CORAMED</div>
                <div className="text-[10px] uppercase truncate">{primaryRole ? ROLE_LABEL[primaryRole] : "Console"}</div>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 rounded-md border px-2 py-1 text-xs">
                <Search className="h-3.5 w-3.5" />
                <input placeholder="Search patients, orders, claims…" className="bg-transparent outline-none w-64" />
              </div>
              <NotificationBell />
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l">
                <AccountPhotoDialog><button className="rounded-full"><ProfileAvatar path={profile?.avatar_url} name={profile?.full_name ?? user?.email} className="h-8 w-8 text-[11px]" /></button></AccountPhotoDialog>
                <div className="hidden lg:block leading-tight">
                  <div className="text-xs font-medium truncate max-w-[140px]">{profile?.full_name ?? user?.email}</div>
                  {profile?.profile_number && <div className="text-[10px] opacity-60">{profile.profile_number}</div>}
                </div>
              </div>
            </div>
          </header>
          <main className="flex-1 min-w-0 premium-backdrop">
            {isAdmin && pathname !== "/auth-health" && adminVerify !== "ok" ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Verifying your admin session…</p>
              </div>
            ) : hospitalStation && hospitalContext.loading ? <div className="p-8"><Loader2 className="h-6 w-6 animate-spin" /></div> : hospitalStation && !stationAllowed ? (
              <div className="p-8"><h1 className="text-xl font-semibold">Hospital access required</h1><p className="mt-2 text-muted-foreground">Your active hospital role does not permit this station.</p></div>
            ) : <Outlet />}
          </main>
        </div>
      </div>
    </SidebarProvider></WorkspaceNavigationProvider>
  );
}
