import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/polycare-logo.png";
import {
  LayoutDashboard, CalendarDays, Stethoscope, Users, ClipboardList, FlaskConical,
  Pill, ShieldCheck, Settings, LogOut, FileText, Building2,
} from "lucide-react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

type Item = { title: string; to: string; icon: React.ComponentType<{ className?: string }>; roles?: AppRole[] };

const ALL_ITEMS: { label: string; items: Item[] }[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Care",
    items: [
      { title: "Book a consult", to: "/booking", icon: CalendarDays, roles: ["patient"] },
      { title: "My appointments", to: "/appointments", icon: CalendarDays, roles: ["patient"] },
      { title: "My records", to: "/records", icon: FileText, roles: ["patient"] },
      { title: "Prescriptions", to: "/prescriptions", icon: Pill, roles: ["patient", "doctor", "nurse"] },
      { title: "Lab orders", to: "/lab-orders", icon: FlaskConical, roles: ["patient", "doctor", "nurse"] },
      { title: "Pharmacy", to: "/pharmacy", icon: Pill, roles: ["patient"] },
      { title: "Payments", to: "/payments", icon: FileText, roles: ["patient"] },
      { title: "HMO claims", to: "/hmo-claims", icon: FileText, roles: ["patient"] },
      { title: "Download records", to: "/download-records", icon: FileText, roles: ["patient"] },
      { title: "My schedule", to: "/appointments", icon: CalendarDays, roles: ["doctor", "nurse", "hospital_admin"] },
      { title: "Availability", to: "/availability", icon: CalendarDays, roles: ["doctor", "nurse"] },
      { title: "My patients", to: "/patients", icon: Users, roles: ["doctor", "nurse", "hospital_admin"] },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Staff", to: "/dashboard", icon: Users, roles: ["hospital_admin"] },
      { title: "Consultations", to: "/dashboard", icon: Stethoscope, roles: ["hospital_admin"] },
      { title: "Pharmacy queue", to: "/pharmacy", icon: Pill, roles: ["pharmacy_admin"] },
      { title: "Lab queue", to: "/lab-orders", icon: FlaskConical, roles: ["lab_admin"] },
      { title: "Claims queue", to: "/hmo-claims", icon: FileText, roles: ["hmo_admin"] },
      { title: "Members", to: "/dashboard", icon: Users, roles: ["hmo_admin"] },
      { title: "Payments", to: "/payments", icon: FileText, roles: ["platform_admin"] },
    ],
  },
  {
    label: "Admin",
    items: [
      { title: "Vetting queue", to: "/admin", icon: ShieldCheck, roles: ["platform_admin"] },
      { title: "Institutions", to: "/admin", icon: Building2, roles: ["platform_admin"] },
      { title: "Compliance", to: "/privacy-and-terms-and-compliance", icon: FileText },
    ],
  },
  {
    label: "Account",
    items: [
      { title: "Settings", to: "/profile", icon: Settings },
    ],
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { roles, primaryRole, profile, user, signOut } = useAuth();

  const visible = (item: Item) => !item.roles || item.roles.some((r) => roles.includes(r));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-1">
          <img src={logo} alt="" className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-bold text-primary text-sm">D-CORAMED</div>
              <div className="text-[10px] uppercase tracking-widest text-accent">
                {primaryRole ? ROLE_LABEL[primaryRole] : "Account"}
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {ALL_ITEMS.map((group) => {
          const items = group.items.filter(visible);
          if (!items.length) return null;
          return (
            <SidebarGroup key={group.label}>
              {!collapsed && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.title + item.to}>
                      <SidebarMenuButton asChild isActive={pathname === item.to}>
                        <Link to={item.to} className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          {!collapsed && <span>{item.title}</span>}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter>
        {!collapsed && user && (
          <div className="px-2 pb-1 text-[11px] text-muted-foreground truncate">{profile?.full_name ?? user.email}</div>
        )}
        <Button variant="ghost" size="sm" onClick={signOut} className="justify-start">
          <LogOut className="h-4 w-4" /> {!collapsed && <span className="ml-2">Sign out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}