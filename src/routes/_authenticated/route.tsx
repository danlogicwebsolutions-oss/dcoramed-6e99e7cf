import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth, ROLE_LABEL } from "@/hooks/use-auth";
import { Loader2, Bell, Search } from "lucide-react";
import logo from "@/assets/polycare-logo.png";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { session, loading, profile, user, primaryRole } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!loading && !session) nav({ to: "/auth", replace: true });
  }, [loading, session, nav]);

  if (loading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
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
              <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-sidebar-accent/60" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </button>
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-sidebar-border/60">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground text-[11px] font-bold">
                  {(profile?.full_name ?? user?.email ?? "U").slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden lg:block leading-tight">
                  <div className="text-xs font-medium truncate max-w-[140px]">{profile?.full_name ?? user?.email}</div>
                  {profile?.profile_number && (
                    <div className="text-[10px] text-sidebar-foreground/60">{profile.profile_number}</div>
                  )}
                </div>
              </div>
            </div>
          </header>
          <main className="flex-1 premium-backdrop"><Outlet /></main>
        </div>
      </div>
    </SidebarProvider>
  );
}