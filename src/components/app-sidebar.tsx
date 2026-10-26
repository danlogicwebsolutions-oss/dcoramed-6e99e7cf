import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/dcoramed-logo.png";
import { BookOpen, LayoutDashboard, CalendarDays, Users, FlaskConical, Pill, ShieldCheck,
  Settings, LogOut, FileText, Wallet, MessageSquare, ClipboardList, Package,
  CheckCircle2, Receipt, Download, Stethoscope, Building2, HeartPulse, BadgeCheck, Inbox, ShieldAlert,
  ScrollText, Activity, BellRing, Rocket, ChevronDown, Droplets, Wrench, Bed, Ambulance, BarChart3, Server, HardDrive, Video, Snowflake, ChefHat, Shirt, Microscope, Scissors,
  Star, ShieldQuestion, Boxes, Calculator, Syringe, Wind, Globe2, BedDouble, } from "lucide-react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useWorkspaceNavigation } from "@/components/workspace-navigation";
import { useHospital } from "@/hooks/use-hospital";
// import { canAccessHospitalStation } from "@/lib/hospital-access"; // DISABLED TO SHOW ALL OPEN MODULES

type Item = { title: string; to: string; search?: { tab: string }; icon?: React.ComponentType<{ className?: string }>; isDropdown?: boolean; options?: Item[] };
type Group = { label: string; items: Item[] };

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
      { title: "My Wallet", to: "/my-wallet", icon: Wallet },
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
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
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
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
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
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
      { title: "Audit Trail", to: "/audit-logs", icon: ScrollText },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
    ]},
  ],
  hospital: [
    { label: "Hospital", items: [
      { title: "Workflow Hub", to: "/hospital", icon: Building2 },
      { title: "Hospital Modules", to: "/hospital-modules", icon: Boxes },
      { title: "IT Dashboard", to: "/hospital-it-dashboard", icon: Settings },
      { title: "Hospital Admin", to: "/hospital-admin", icon: ShieldCheck },
      { title: "Reception & Billing", to: "/hospital-reception", icon: ClipboardList },
      { title: "NHIS Desk", to: "/hospital-reception", icon: ClipboardList },
      { title: "NHIS Billing", to: "/hospital-billing", search: { tab: "nhis" }, icon: Calculator },
      { title: "Triage / Vitals", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Doctor Workstation", to: "/hospital-doctor-dashboard", icon: Stethoscope },
      { title: "Lab & Radiology", to: "/hospital-diagnostics", icon: FlaskConical },
      { title: "Radiology PACS", to: "/hospital/radiology", icon: Activity },
      { title: "Blood Bank ISBT", to: "/hospital/blood-bank", icon: Droplets },
      { title: "Pharmacy", to: "/hospital-pharmacy", icon: Pill },
      { title: "Laboratory", to: "/hospital/lab", icon: Microscope },
      { title: "Pharmacy POS", to: "/pos", icon: Pill },
      { title: "Wholesale Emzor", to: "/wholesale", icon: Package },
      { title: "Billing HMO/NHIS", to: "/billing", icon: Receipt },
      { title: "Wards 87 Beds", to: "/hospital/wards", icon: Bed },
      { title: "ICU Command", to: "/icu", icon: HeartPulse },
      { title: "Surgical OT WHO", to: "/hospital/surgical", icon: Scissors },
      { title: "Inventory", to: "/inventory", icon: Boxes },
      { title: "Equipment", to: "/equipment", icon: Wrench },
      { title: "Telemedicine", to: "/telemedicine", icon: Video },
      { title: "CSSD Sterile", to: "/cssd", icon: Snowflake },
      { title: "Kitchen Diet", to: "/kitchen", icon: ChefHat },
      { title: "Laundry Linen", to: "/laundry", icon: Shirt },
      { title: "Biomedical Calib", to: "/biomedical", icon: Wrench },
      { title: "Doctor Portal", to: "/doctor", icon: Stethoscope },
      { title: "Nurse Station", to: "/nurse", icon: HeartPulse },
      { title: "Patient App", to: "/patient", icon: Users },
      { title: "Ambulance GPS", to: "/ambulance", icon: Ambulance },
      { title: "Payroll PAYE", to: "/payroll", icon: Wallet },
      { title: "Analytics BI", to: "/analytics", icon: BarChart3 },
      { title: "IT Staff", to: "/hospital/it/staff", icon: Users },
      { title: "IT System", to: "/hospital/it/system", icon: Server },
      { title: "IT Devices", to: "/hospital/it/devices", icon: HardDrive },
      { title: "Drug Store & Inventory", to: "/hospital-inventory", icon: Boxes },
      { title: "Accounts & Finance", to: "/hospital-accounts", icon: Calculator },
      { title: "Cashier & NHIS Vetting", to: "/hospital-billing", icon: Calculator },
      { title: "Billing Dashboard", to: "/hospital-billing-dashboard", icon: LayoutDashboard },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
      { title: "Workflow Guide", to: "/workflow-guide", icon: BookOpen },
    ]},
    { label: "Hospital settings", items: [
      { title: "Portal Branding", to: "/hospital-branding", icon: Building2 },
      { title: "Messages", to: "/messages", icon: MessageSquare },
    ]},
  ],
  hospital_desk: [
    { label: "Front desk", items: [
      { title: "Reception Dashboard", to: "/hospital-reception", icon: LayoutDashboard },
      { title: "Reception", to: "/hospital-reception", icon: ClipboardList },
      { title: "Cashier", to: "/hospital-billing", icon: Calculator },
      { title: "Billing", to: "/hospital-billing", icon: Calculator },
      { title: "NHIS Vetting Desk", to: "/hospital-billing-dashboard", icon: Calculator, isDropdown: true, options: [
        { title: "Vetting Dashboard", to: "/hospital-billing-dashboard" },
        { title: "Vetting Queue", to: "/hospital-billing" },
        { title: "Rejected Claims", to: "/hospital-billing/rejected" },
        { title: "Pending Review", to: "/hospital-billing/pending" },
      ]},
      { title: "Blood Bank", to: "/hospital/blood-bank", icon: Droplets },
      { title: "Lab", to: "/hospital/lab", icon: FlaskConical },
      { title: "Radiology", to: "/hospital/radiology", icon: Activity },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
    ]},
  ],
  hospital_nhis: [
    { label: "NHIS / HMO", items: [
      { title: "NHIS / HMO Front Desk", to: "/hospital-reception", icon: ClipboardList },
      { title: "NHIS Billing", to: "/hospital-billing", search: { tab: "nhis" }, icon: Calculator },
      { title: "Messages", to: "/messages", icon: MessageSquare },
    ]},
  ],
  hospital_doctor: [
    { label: "Hospital", items: [
      { title: "Doctor Dashboard", to: "/hospital-doctor-dashboard", icon: LayoutDashboard },
      { title: "Doctor Workstation", to: "/hospital-doctor", icon: Stethoscope },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Blood Bank", to: "/hospital/blood-bank", icon: Droplets },
      { title: "Lab", to: "/hospital/lab", icon: FlaskConical },
      { title: "Radiology", to: "/hospital/radiology", icon: Activity },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
    ]},
  ],
  hospital_nurse: [
    { label: "Hospital", items: [
      { title: "Triage / Vitals", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Blood Bank", to: "/hospital/blood-bank", icon: Droplets },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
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
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
      { title: "Disputes & Complaints", to: "/disputes", icon: ShieldQuestion },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
    ]},
  ],
  lab: [
    { label: "Diagnostics", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Lab Order Queue", to: "/lab-orders", icon: FlaskConical },
      { title: "Messages", to: "/messages", icon: MessageSquare },
      { title: "User Guide", to: "/workflow-guide", icon: BookOpen },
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
      { title: "Patient Wallets", to: "/admin/wallets", icon: Wallet },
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
  hospital_doctor: Stethoscope, hospital_nurse: HeartPulse, hospital_nhis: ClipboardList,
};

function MenuItemWithDropdown({ item, active, collapsed, pathname }: { item: Item; active: boolean; collapsed: boolean; pathname: string }) {
  const [expanded, setExpanded] = useState(active);
  if (item.isDropdown) return <SidebarMenuItem>
    <SidebarMenuButton onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} tooltip={item.title} className="h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent">
      {item.icon && <item.icon className="h-4 w-4" />}<span>{item.title}</span><ChevronDown className={`ml-auto h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
    </SidebarMenuButton>
    {expanded && !collapsed && <SidebarMenu className="ml-3 border-l border-sidebar-border pl-2">{item.options?.map((option) => <MenuItemWithDropdown key={option.title} item={option} active={pathname === option.to} collapsed={false} pathname={pathname} />)}</SidebarMenu>}
  </SidebarMenuItem>;
  const content = <>{item.icon && <item.icon className="h-4 w-4 shrink-0" />}<span className="whitespace-normal">{item.title}</span></>;
  return <SidebarMenuItem><SidebarMenuButton asChild isActive={active} tooltip={item.title} className="h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground">{item.search ? <Link to="/hospital-billing" search={{ tab: item.search.tab }} className="flex gap-3 px-3">{content}</Link> : <Link to={item.to} className="flex gap-3 px-3">{content}</Link>}</SidebarMenuButton></SidebarMenuItem>;
}

export function AppSidebar() {
  const { state } = useSidebar();
  const workspaceNavigation = useWorkspaceNavigation();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { primaryRole, profile, user, signOut } = useAuth();
  const { isHospital } = useHospitalAccount();
  const hospital = useHospital();

  let key = menuKeyFor(primaryRole);
  if (isHospital && key === "doctor") key = "hospital_doctor";
  if (isHospital && key === "nurse") key = "hospital_nurse";
  if (isHospital && (hospital.jobRole === "nhis_front_desk" || hospital.jobRole === "nhis_billing_officer")) key = "hospital_nhis";
  
  // FIX: Show ALL open modules - bypass restrictive access check
  const allowedItem = (item: Item) => {
    if (item.to === "/workflow-guide") return false;
    return true; // Show everything that is open in DB
  };
  
  const groups = MENUS[key].map(group => ({ ...group, items: group.items.filter(allowedItem).map(item => ({ ...item, options: item.options?.filter(allowedItem) })) })).filter(group => group.items.length > 0);
  const RoleIcon = ROLE_ICON[key];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/40">
      <SidebarHeader className="border-b border-sidebar-border/30 pb-3">
        <Link to={isHospital ? "/hospital" : "/dashboard"} className="flex items-center gap-3 px-2 py-2.5">
          <div className="relative shrink-0 rounded-lg bg-sidebar-accent/60 p-1.5 backdrop-blur-sm">
            <img src={logo} alt="" className="relative h-7 w-7" />
          </div>
          {!collapsed && (
            <div className="leading-tight min-w-0">
              <div className="font-bold text-sidebar-foreground text-sm tracking-wide truncate">{hospital.hospital?.name?.toUpperCase() || "VICAR SPECIALIST HOSPITAL"}</div>
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-sidebar-foreground/80">
                <RoleIcon className="h-3 w-3" />
                {primaryRole ? ROLE_LABEL[primaryRole] : "Account"}
              </div>
            </div>
          )}
        </Link>
        <SidebarMenu><SidebarMenuItem><SidebarMenuButton asChild isActive={pathname === "/workflow-guide"} tooltip="Your role guide"><Link to="/workflow-guide"><BookOpen className="h-4 w-4" /><span>Your role guide</span></Link></SidebarMenuButton></SidebarMenuItem></SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-1 py-2">
        {groups.map((group) => <SidebarGroup key={group.label} className="py-1.5"><SidebarGroupContent><SidebarMenu className="gap-1 px-2"><MenuItemWithDropdown item={{ title: group.label, to: "", icon: ROLE_ICON[key], isDropdown: true, options: group.items }} active={group.items.some((item) => pathname === item.to)} collapsed={collapsed} pathname={pathname} /></SidebarMenu></SidebarGroupContent></SidebarGroup>)}
        <div ref={workspaceNavigation?.setTarget} className="group-data-[collapsible=icon]:hidden" />
        <SidebarGroup className="py-1.5 mt-auto">
          {!collapsed && (
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-sidebar-foreground/60 px-3 mb-1">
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
                  className="group/menu-button relative h-9 text-[13px] font-medium text-sidebar-foreground/90 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-primary"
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
                  className="group/menu-button relative h-9 text-[13px] font-medium text-sidebar-foreground/90 hover:text-sidebar-foreground hover:bg-sidebar-accent/60"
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
          <div className="px-3 pb-2 text-[11px] text-sidebar-foreground/70 truncate">
            {profile?.full_name ?? user.email}
            {profile?.profile_number && <span className="ml-1 text-sidebar-foreground/90">· {profile.profile_number}</span>}
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="justify-start text-sidebar-foreground/90 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 h-9 px-3 mx-2"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2 text-[13px]">Sign out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
