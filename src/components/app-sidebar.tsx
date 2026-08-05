import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/dcoramed-logo.png";
import {
  LayoutDashboard, CalendarDays, Users, FlaskConical, Pill, ShieldCheck,
  Settings, LogOut, FileText, Wallet, MessageSquare, ClipboardList, Package,
  CheckCircle2, Receipt, Download, Stethoscope, Building2, HeartPulse, BadgeCheck, Inbox, ShieldAlert,
  ScrollText, Activity, BellRing, Rocket,
  Star, ShieldQuestion,
} from "lucide-react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

type Item = { title: string; to: string; icon: React.ComponentType<{ className?: string }> };
type Group = { label: string; items: Item[] };

// Strict role-scoped menus. Each portal shows ONLY these items.
const MENUS: Record<string, Group[]> = {
  patient: [
    { label: "Care", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Book a Consultation", to: "/book-consult", icon: CalendarDays },
      { title: "My Appointments", to: "/appointments", icon: CalendarDays },
      { title: "My Medical Records", to: "/records", icon: FileText },
      { title: "My Prescriptions", to: "/prescriptions", icon: Pill },
      { title: "My Lab Orders", to: "/lab-orders", icon: FlaskConical },
    ]},
    { label: "Billing", items: [
      { title: "Payments & Receipts", to: "/payments", icon: Receipt },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
      { title: "Download Records", to: "/download-records", icon: Download },
      { title: "Record Access History", to: "/access-logs", icon: ShieldCheck },
      { title: "My Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  doctor: [
    { label: "Practice", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Booking Inbox", to: "/booking-inbox", icon: Inbox },
      { title: "My Appointments", to: "/appointments", icon: CalendarDays },
      { title: "My Patients", to: "/patients", icon: Users },
      { title: "Write Prescriptions", to: "/prescriptions", icon: Pill },
      { title: "Order Lab Tests", to: "/lab-orders", icon: FlaskConical },
      { title: "Availability & Schedule", to: "/availability", icon: CalendarDays },
    ]},
    { label: "Business", items: [
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
      { title: "Performance & Ratings", to: "/performance", icon: Star },
      { title: "Onboarding & Verification", to: "/provider-onboarding", icon: ClipboardList },
      { title: "My Credentials", to: "/credentials", icon: BadgeCheck },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "My Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  facility: [
    { label: "Fulfilment", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "New Prescriptions", to: "/pharmacy/new", icon: ClipboardList },
      { title: "Pending Orders", to: "/pharmacy/pending", icon: Package },
      { title: "Completed Orders", to: "/pharmacy/completed", icon: CheckCircle2 },
      { title: "Inventory Management", to: "/inventory", icon: Pill },
    ]},
    { label: "Business", items: [
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
      { title: "Onboarding & Verification", to: "/provider-onboarding", icon: ClipboardList },
      { title: "My Credentials", to: "/credentials", icon: BadgeCheck },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
    ]},
  ],
  lab: [
    { label: "Diagnostics", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Lab Order Queue", to: "/lab-orders", icon: FlaskConical },
      { title: "Messages", to: "/messages", icon: MessageSquare },
    ]},
    { label: "Business", items: [
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
      { title: "Onboarding & Verification", to: "/provider-onboarding", icon: ClipboardList },
      { title: "My Credentials", to: "/credentials", icon: BadgeCheck },
    ]},
  ],
  admin: [
    { label: "Administration", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Verification Queue", to: "/admin-verification", icon: BadgeCheck },
      { title: "Vetting Queue", to: "/admin", icon: ShieldCheck },
      { title: "Payment Integrity", to: "/admin-payments", icon: ShieldAlert },
      { title: "Email Delivery", to: "/admin-emails", icon: MessageSquare },
      { title: "Go-Live Readiness", to: "/go-live", icon: Rocket },
      { title: "Record Access Logs", to: "/access-logs", icon: FileText },
      { title: "Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Function Status", to: "/system-status", icon: Activity },
      { title: "Auth Health", to: "/auth-health", icon: ShieldQuestion },
      { title: "Institutions", to: "/admin", icon: Building2 },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
      { title: "Compliance", to: "/privacy-and-terms-and-compliance", icon: FileText },
    ]},
  ],
};

function menuKeyFor(role: AppRole | null): keyof typeof MENUS {
  if (role === "platform_admin") return "admin";
  if (role === "doctor" || role === "nurse") return "doctor";
  if (role === "lab_admin") return "lab";
  if (role === "pharmacy_admin" || role === "hospital_admin" || role === "hmo_admin") return "facility";
  return "patient";
}

const ROLE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  patient: HeartPulse, doctor: Stethoscope, facility: Building2, lab: FlaskConical, admin: ShieldCheck,
};

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { primaryRole, profile, user, signOut } = useAuth();

  const key = menuKeyFor(primaryRole);
  const groups = MENUS[key];
  const RoleIcon = ROLE_ICON[key];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-2">
          <div className="relative shrink-0">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-sidebar-primary/40 to-transparent blur-md" />
            <img src={logo} alt="" className="relative h-8 w-8" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-bold text-sidebar-foreground text-sm tracking-wide">D-CORAMED</div>
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-sidebar-primary">
                <RoleIcon className="h-3 w-3" />
                {primaryRole ? ROLE_LABEL[primaryRole] : "Account"}
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            {!collapsed && <SidebarGroupLabel className="text-sidebar-primary/70">{group.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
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
        ))}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-sidebar-primary/70">Account</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/profile"}>
                  <Link to="/profile" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    {!collapsed && <span>Profile & Settings</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/email-preferences"}>
                  <Link to="/email-preferences" className="flex items-center gap-2">
                    <BellRing className="h-4 w-4" />
                    {!collapsed && <span>Email Preferences</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={signOut} className="flex items-center gap-2 w-full text-sidebar-foreground hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="h-4 w-4" />
                  {!collapsed && <span>Sign out</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        {!collapsed && user && (
          <div className="px-2 pb-1 text-[11px] text-sidebar-foreground/70 truncate">
            {profile?.full_name ?? user.email}
            {profile?.profile_number && <span className="ml-1 text-sidebar-primary">· {profile.profile_number}</span>}
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={signOut} className="justify-start text-sidebar-foreground hover:bg-sidebar-accent">
          <LogOut className="h-4 w-4" /> {!collapsed && <span className="ml-2">Sign out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}