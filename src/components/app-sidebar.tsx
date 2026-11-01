import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  BedDouble,
  Building2,
  CheckCircle2,
  EyeIcon,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Monitor,
  Palette,
  ShieldCheck,
  UserCog,
  Users,
  Wrench,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";

export const appSidebar = {
  hospital_admin: [
    {
      label: "Hospital Admin",
      items: [
        { title: "Hospital Hub", to: "/hospital", icon: Building2 },
        { title: "Staff & Departments", to: "/hospital-admin", icon: Users },
        { title: "System Status", to: "/system-status", icon: Monitor },
        { title: "IT & Biomedical", to: "/hospital-it", icon: Wrench },
        { title: "Biomedical", to: "/hospital-biomedical", icon: Activity },
        { title: "Audit Logs", to: "/audit-logs", icon: FileText },
        { title: "Access Logs", to: "/access-logs", icon: FileText },
        { title: "Portal Branding", to: "/hospital-branding", icon: Palette },
      ],
    },
  ],
  hospital_doctor: [
    {
      label: "Doctor Menu",
      items: [
        {
          title: "Dashboard & Queue",
          to: "/hospital-doctor-dashboard",
          search: { view: "queue" },
          icon: LayoutDashboard,
        },
        {
          title: "Waiting Review",
          to: "/hospital-doctor-dashboard",
          search: { view: "review" },
          icon: EyeIcon,
        },
        {
          title: "Ward Round - Admitted",
          to: "/hospital-doctor-dashboard",
          search: { view: "ward-round" },
          icon: BedDouble,
        },
        {
          title: "My Consultations",
          to: "/hospital-doctor-dashboard",
          search: { view: "my-consultations" },
          icon: CheckCircle2,
        },
        {
          title: "Admissions",
          to: "/hospital-doctor-dashboard",
          search: { view: "admissions" },
          icon: Building2,
        },
        {
          title: "Wards / Admissions",
          to: "/hospital-doctor-dashboard",
          search: { view: "wards" },
          icon: BedDouble,
        },
        {
          title: "Patient History",
          to: "/hospital-doctor-dashboard",
          search: { view: "history" },
          icon: History,
        },
      ],
    },
  ],
};

export function AppSidebar() {
  const location = useLocation();
  const { signOut, primaryRole } = useAuth();

  const roleMenu =
    primaryRole === "hospital_admin" || primaryRole === "platform_admin"
      ? appSidebar.hospital_admin
      : primaryRole === "doctor"
        ? appSidebar.hospital_doctor
        : [];

  return (
    <Sidebar side="left" variant="sidebar" collapsible="offcanvas" className="border-r bg-sidebar">
      <SidebarContent className="bg-sidebar">
        {roleMenu.map((group: any) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item: any) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.to ||
                    location.pathname.startsWith(`${item.to}/`) ||
                    (item.search &&
                      (location.search as Record<string, string | undefined>)?.view ===
                        item.search.view);

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                        <Link to={item.to} search={item.search}>
                          {Icon ? <Icon className="h-4 w-4" /> : null}
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <div className="mt-auto border-t border-sidebar-border/60 p-2">
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </Sidebar>
  );
}
