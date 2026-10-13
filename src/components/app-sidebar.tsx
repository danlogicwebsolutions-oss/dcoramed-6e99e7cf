import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/dcoramed-logo.png";
import { BookOpen, LayoutDashboard, CalendarDays, Users, FlaskConical, Pill, ShieldCheck,
  Settings, LogOut, FileText, Wallet, MessageSquare, ClipboardList, Package,
  CheckCircle2, Receipt, Download, Stethoscope, Building2, HeartPulse, BadgeCheck, Inbox, ShieldAlert,
  ScrollText, Activity, BellRing, Rocket, ChevronDown,
  Star, ShieldQuestion, Boxes, Calculator, Syringe, Wind, Globe2, BedDouble, } from "lucide-react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { Button } from "@/components/ui/button";
import { useState } from "react";

type Item = { title: string; to: string; icon?: React.ComponentType<{ className?: string }>; isDropdown?: boolean; options?: Item[] };
type Group = { label: string; items: Item[] };

// Strict role-scoped menus. Each portal shows ONLY these items.
const MENUS: Record<string, Group[]> = {
  patient: [
    { label: "Care", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Book a Consultation", to: "/book-consult", icon: CalendarDays },
      { title: "My Appointments", to: "/appointments", icon: CalendarDays },
      { title: "My Medical Records", to: "/records", icon: FileText },
      { title: "My Hospital Care", to: "/hospital-care", icon: Building2 },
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
      { title: "User Guide", to: "/guide", icon: BookOpen },
      { title: "My Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  nurse: [
    { label: "Care", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "My Appointments", to: "/appointments", icon: CalendarDays },
      { title: "My Patients", to: "/patients", icon: Users },
      { title: "Triage / Vitals", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Availability & Schedule", to: "/availability", icon: CalendarDays },
    ]},
    { label: "Business", items: [
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
      { title: "Performance & Ratings", to: "/performance", icon: Star },
      { title: "Onboarding & Verification", to: "/provider-onboarding", icon: ClipboardList },
      { title: "My Credentials", to: "/credentials", icon: BadgeCheck },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
      { title: "My Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  hmo: [
    { label: "Health plan", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
      { title: "Payments & Receipts", to: "/payments", icon: Receipt },
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
    ]},
    { label: "Account", items: [
      { title: "Onboarding & Verification", to: "/provider-onboarding", icon: ClipboardList },
      { title: "My Credentials", to: "/credentials", icon: BadgeCheck },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
      { title: "Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  hospital: [
    { label: "Hospital", items: [
      { title: "Workflow Hub", to: "/hospital", icon: Building2 },
      { title: "Administration", to: "/hospital-admin", icon: ShieldCheck },
      { title: "Reception & Billing", to: "/hospital-reception", icon: ClipboardList },
      { title: "Triage / Vitals", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Doctor Workstation", to: "/hospital-doctor", icon: Stethoscope },
      { title: "Lab & Radiology", to: "/hospital-diagnostics", icon: FlaskConical },
      { title: "Pharmacy", to: "/hospital-pharmacy", icon: Pill },
      { title: "Drug Store & Inventory", to: "/hospital-inventory", icon: Boxes },
      { title: "Accounts & Finance", to: "/hospital-accounts", icon: Calculator },
      { title: "Cashier & NHIS Vetting", to: "/hospital-billing", icon: Calculator },
    ]},
    { label: "Hospital settings", items: [
      { title: "Portal Branding", to: "/hospital-branding", icon: Building2 },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
    ]},
  ],
  hospital_desk: [
    { label: "Front desk", items: [
      { title: "Reception Dashboard", to: "/hospital-reception-dashboard", icon: LayoutDashboard },
      { title: "Reception", to: "/hospital-reception", icon: ClipboardList },
      { title: "Cashier", to: "/hospital-billing", icon: Calculator },
      { title: "Billing", to: "/hospital-billing", icon: Calculator },
      { title: "NHIS Vetting Desk", to: "/hospital-billing-dashboard", icon: Calculator, isDropdown: true, options: [
        { title: "Vetting Dashboard", to: "/hospital-billing-dashboard" },
        { title: "Vetting Queue", to: "/hospital-billing/vetting" },
        { title: "Approved Claims", to: "/hospital-billing/approved" },
        { title: "Rejected Claims", to: "/hospital-billing/rejected" },
        { title: "Pending Review", to: "/hospital-billing/pending" },
      ]},
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
    ]},
  ],
  hospital_doctor: [
    { label: "Hospital", items: [
      { title: "Doctor Dashboard", to: "/hospital-doctor-dashboard", icon: LayoutDashboard },
      { title: "Doctor Workstation", to: "/hospital-doctor", icon: Stethoscope },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
    ]},
  ],
  hospital_nurse: [
    { label: "Hospital", items: [
      { title: "Triage / Vitals", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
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
      { title: "User Guide", to: "/guide", icon: BookOpen },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
    ]},
  ],
  lab: [
    { label: "Diagnostics", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Lab Order Queue", to: "/lab-orders", icon: FlaskConical },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/guide", icon: BookOpen },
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
      { title: "Master Control Panel", to: "/admin-hospitals", icon: Globe2 },
      { title: "Verification Queue", to: "/admin-verification", icon: BadgeCheck },
      { title: "Vetting Queue", to: "/admin", icon: ShieldCheck },
      { title: "Payment Integrity", to: "/admin-payments", icon: ShieldAlert },
      { title: "Email Delivery", to: "/admin-emails", icon: MessageSquare },
      { title: "Onboarding Queue", to: "/admin-onboarding", icon: ClipboardList },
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
  if (role === "doctor") return "doctor";
  if (role === "nurse") return "nurse";
  if (role === "hmo_admin") return "hmo";
  if (role === "lab_admin") return "lab";
  if (role === "hospital_admin") return "hospital";
  if (role === "hospital_staff") return "hospital_desk";
  if (role === "pharmacy_admin") return "facility";
  return "patient";
}

const ROLE_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  patient: HeartPulse, doctor: Stethoscope, facility: Building2, lab: FlaskConical, admin: ShieldCheck,
  hospital: Building2, hospital_desk: ClipboardList, nurse: HeartPulse, hmo: ShieldCheck,
  hospital_doctor: Stethoscope, hospital_nurse: HeartPulse,
};

function MenuItemWithDropdown({ item, active, collapsed, pathname }: any) {
  const [expanded, setExpanded] = useState(false);
  
  if (!item.isDropdown) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={active}
          tooltip={collapsed ? item.title : undefined}
          className="group/menu-button relative h-9 text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/10 data-[active=true]:bg-white data-[active=true]:text-sidebar-primary"
        >
          <Link to={item.to} className="flex items-center gap-3 px-3">
            <span className="relative flex items-center justify-center">
              {item.icon ? <item.icon className="h-[18px] w-[18px]" /> : null}
              {active && (
                <span className="absolute -left-3 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-sidebar-primary-foreground" />
              )}
            </span>
            {!collapsed && <span>{item.title}</span>}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <div>
      <SidebarMenuItem>
        <button
          onClick={() => setExpanded(!expanded)}
          className="group/menu-button relative h-9 w-full text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/10 flex items-center gap-3 px-3 rounded-md"
        >
          <span className="relative flex items-center justify-center">
            {item.icon ? <item.icon className="h-[18px] w-[18px]" /> : null}
          </span>
          {!collapsed && (
            <>
              <span>{item.title}</span>
              <ChevronDown className={`h-4 w-4 ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </>
          )}
        </button>
      </SidebarMenuItem>
      
      {expanded && !collapsed && item.options && (
        <div className="pl-6 mt-1 space-y-1">
          {item.options.map((option: any) => {
            const optionActive = pathname === option.to || pathname.startsWith(option.to + "/");
            return (
              <SidebarMenuItem key={option.title + option.to}>
                <SidebarMenuButton
                  asChild
                  isActive={optionActive}
                  className="group/menu-button relative h-8 text-[12px] font-medium text-white/80 hover:text-white hover:bg-white/10 data-[active=true]:bg-white/20 data-[active=true]:text-white"
                >
                  <Link to={option.to} className="flex items-center gap-2 px-3">
                    {optionActive && (
                      <span className="absolute -left-3 top-1/2 -translate-y-1/2 h-4 w-1 rounded-r-full bg-sidebar-primary-foreground" />
                    )}
                    <span>{option.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { primaryRole, profile, user, signOut } = useAuth();
  const { isHospital } = useHospitalAccount();

  let key = menuKeyFor(primaryRole);
  if (isHospital && key === "doctor") key = "hospital_doctor";
  if (isHospital && key === "nurse") key = "hospital_nurse";
  const groups = MENUS[key];
  const RoleIcon = ROLE_ICON[key];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/40">
      <SidebarHeader className="border-b border-sidebar-border/30 pb-3">
        <Link to="/dashboard" className="flex items-center gap-3 px-2 py-2.5">
          <div className="relative shrink-0 rounded-lg bg-white/10 p-1.5 backdrop-blur-sm">
            <img src={logo} alt="" className="relative h-7 w-7" />
          </div>
          {!collapsed && (
            <div className="leading-tight min-w-0">
              <div className="font-bold text-white text-sm tracking-wide">D-CORAMED</div>
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-white/80">
                <RoleIcon className="h-3 w-3" />
                {primaryRole ? ROLE_LABEL[primaryRole] : "Account"}
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-1 py-2">
        {groups.map((group) => (
          <SidebarGroup key={group.label} className="py-1.5">
            {!collapsed && (
              <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-white/60 px-3 mb-1">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1 px-2">
                {group.items.map((item: any) => {
                  const active = pathname === item.to || pathname.startsWith(item.to + "/");
                  return (
                    <MenuItemWithDropdown 
                      key={item.title + item.to} 
                      item={item} 
                      active={active}
                      collapsed={collapsed}
                      pathname={pathname}
                    />
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarGroup className="py-1.5 mt-auto">
          {!collapsed && (
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-white/60 px-3 mb-1">
              Account
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {!isHospital && (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/email-preferences"}
                  tooltip={collapsed ? "Email Preferences" : undefined}
                  className="group/menu-button relative h-9 text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/10 data-[active=true]:bg-white data-[active=true]:text-sidebar-primary"
                >
                  <Link to="/email-preferences" className="flex items-center gap-3 px-3">
                    <BellRing className="h-[18px] w-[18px]" />
                    {!collapsed && <span>Email Preferences</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              )}
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={signOut}
                  tooltip={collapsed ? "Sign out" : undefined}
                  className="group/menu-button relative h-9 text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                  {!collapsed && <span>Sign out</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/30 pt-2 pb-3">
        {!collapsed && user && (
          <div className="px-3 pb-2 text-[11px] text-white/70 truncate">
            {profile?.full_name ?? user.email}
            {profile?.profile_number && <span className="ml-1 text-white/90">· {profile.profile_number}</span>}
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="justify-start text-white/90 hover:text-white hover:bg-white/10 h-9 px-3 mx-2"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2 text-[13px]">Sign out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
