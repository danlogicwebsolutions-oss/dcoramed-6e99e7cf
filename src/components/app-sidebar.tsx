import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/dcoramed-logo.png";
import { LayoutDashboard, CalendarDays, Users, FlaskConical, Pill, ShieldCheck,
  LogOut, FileText, Wallet, MessageSquare, ClipboardList, Package,
  CheckCircle2, Receipt, Download, Stethoscope, Building2, HeartPulse, BadgeCheck, Inbox,
  ScrollText, Activity, ChevronDown, Droplets, Wrench, BedDouble, Ambulance, BarChart3, Server, Video, Snowflake, ChefHat, Shirt,
  Scissors, Boxes, Calculator, Syringe, Wind, Globe2 } from "lucide-react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useWorkspaceNavigation } from "@/components/workspace-navigation";
import { useHospital } from "@/hooks/use-hospital";

type Item = {
  title: string;
  to: string;
  search?: { tab: string };
  icon?: React.ComponentType<{ className?: string }>;
  isDropdown?: boolean;
  options?: Item[];
  showOnlineDot?: boolean;
  roles?: AppRole[];
  jobRoles?: string[];
  requiresHospitalAdmin?: boolean;
};
type Group = { label: string; items: Item[] };
type MenuKey =
  | "patient" | "doctor" | "nurse" | "hmo"
  | "hospital_pharmacy" | "hospital_nhis_workspace"
  | "hospital" | "hospital_desk" | "hospital_doctor" | "hospital_nurse"
  | "facility" | "lab" | "admin";

// Canonical routes only. Anything not in here is dropped by isItemAllowed
// instead of rendering a link that 404s.
const VALID_ROUTES = new Set([
  "/dashboard", "/book-consult", "/appointments", "/records", "/hospital-care",
  "/prescriptions", "/lab-orders", "/my-wallet", "/payments", "/hmo-claims", "/download-records",
  "/hospital-staff-chat", "/booking-inbox", "/patients", "/earnings", "/messages",
  "/hospital-pharmacy", "/hospital-nhis-desk",
  "/hospital", "/hospital-modules", "/hospital-it-dashboard", "/hospital-admin",
  "/hospital-reception", "/hospital-cashier", "/hospital-patients",
  "/hospital-doctor-dashboard", "/hospital-doctor-seen-today", "/hospital-admissions",
  "/hospital-nurse-dashboard", "/hospital-nurse", "/hospital-injections",
  "/hospital-injections-completed", "/hospital-oxygen", "/hospital-blood-bank",
  "/hospital-lab", "/hospital-radiology", "/hospital-wards", "/hospital-icu",
  "/hospital-surgical-ot", "/hospital-equipment", "/hospital-pos", "/hospital-inventory",
  "/hospital-telemedicine", "/hospital-cssd", "/hospital-kitchen", "/hospital-laundry",
  "/hospital-biomedical", "/hospital-doctor-portal", "/hospital-nurse-station",
  "/hospital-patient-app", "/hospital-ambulance", "/hospital-payroll",
  "/hospital-analytics", "/hospital-wholesale", "/hospital-billing-hmo",
  "/hospital-billing-bulk", "/hospital-accounts", "/hospital-billing",
  "/hmo-tariffs", "/hospital-branding",
  "/admin-hospitals", "/admin-verification",
]);

const MENUS: Record<MenuKey, Group[]> = {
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
    ]},
  ],
  doctor: [
    { label: "Practice", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Booking Inbox", to: "/booking-inbox", icon: Inbox },
      { title: "My Appointments", to: "/appointments", icon: CalendarDays },
      { title: "My Patients", to: "/patients", icon: Users },
    ]},
    { label: "Business", items: [
      { title: "Earnings & Payouts", to: "/earnings", icon: Wallet },
      { title: "Messages", to: "/messages", icon: MessageSquare },
    ]},
  ],
  nurse: [ { label: "Care", items: [ { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard }, { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true }, ]}, ],
  hmo: [
    { label: "Health plan", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "HMO Claims", to: "/hmo-claims", icon: FileText },
      { title: "Payments & Receipts", to: "/payments", icon: Receipt },
    ]},
  ],
  hospital_pharmacy: [
    { label: "Pharmacy Workspace", items: [
      { title: "📊 Dashboard", to: "/hospital-pharmacy", search: { tab: "dashboard" }, icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "🆕 New — Need Vetting", to: "/hospital-pharmacy", search: { tab: "new" }, icon: Pill },
      { title: "⏳ Pending Dispensing", to: "/hospital-pharmacy", search: { tab: "pending" }, icon: ClipboardList },
      { title: "✅ Paid / Dispensed", to: "/hospital-pharmacy", search: { tab: "paid" }, icon: CheckCircle2 },
      { title: "📜 Dispense History", to: "/hospital-pharmacy", search: { tab: "history" }, icon: ScrollText },
    ]},
  ],
  hospital_nhis_workspace: [
    { label: "NHIS / HMO Workspace", items: [
      { title: "🏥 NHIS Front Desk", to: "/hospital-nhis-desk", search: { tab: "frontdesk" }, icon: ClipboardList },
      { title: "📊 Dashboard", to: "/hospital-nhis-desk", search: { tab: "dashboard" }, icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "🔍 Vetting (Real Queue)", to: "/hospital-nhis-desk", search: { tab: "vetting" }, icon: ShieldCheck },
      { title: "👥 NHIS / HMO Patients", to: "/hospital-nhis-desk", search: { tab: "patients" }, icon: Users },
      { title: "💉 Treatments", to: "/hospital-nhis-desk", search: { tab: "treatments" }, icon: ClipboardList },
      { title: "📜 Approval History", to: "/hospital-nhis-desk", search: { tab: "history" }, icon: ScrollText },
      { title: "🧾 Captured Bills", to: "/hospital-nhis-desk", search: { tab: "captured" }, icon: Receipt },
      { title: "➕ Register Patient", to: "/hospital-nhis-desk", search: { tab: "register" }, icon: Users },
      { title: "✅ Eligibility", to: "/hospital-nhis-desk", search: { tab: "eligibility" }, icon: BadgeCheck },
      { title: "📋 Claims", to: "/hospital-nhis-desk", search: { tab: "claims" }, icon: Receipt },
      { title: "🏥 HMO List", to: "/hospital-nhis-desk", search: { tab: "hmo" }, icon: Building2 },
      { title: "💳 Copay", to: "/hospital-nhis-desk", search: { tab: "copay" }, icon: Wallet },
      { title: "📈 Reports", to: "/hospital-nhis-desk", search: { tab: "reports" }, icon: BarChart3 },
    ]},
  ],
  hospital: [
    { label: "Hospital Core - 26 Modules OPEN", items: [
      { title: "Workflow Hub", to: "/hospital", icon: Building2 },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Hospital Modules", to: "/hospital-modules", icon: Boxes, requiresHospitalAdmin: true },
      { title: "IT Dashboard", to: "/hospital-it-dashboard", icon: Server, requiresHospitalAdmin: true },
      { title: "Hospital Admin", to: "/hospital-admin", icon: ShieldCheck, requiresHospitalAdmin: true },
      { title: "Reception & Billing", to: "/hospital-reception", icon: ClipboardList },
      { title: "Cashier — Collect Payments", to: "/hospital-cashier", icon: Wallet },
      { title: "Hospital Patients", to: "/hospital-patients", icon: Users },
      { title: "Doctor Workstation", to: "/hospital-doctor-dashboard", icon: Stethoscope },
      { title: "Patients Seen Today", to: "/hospital-doctor-seen-today", icon: CheckCircle2 },
      { title: "Admissions & Wards", to: "/hospital-admissions", icon: BedDouble },
      { title: "Nurse Dashboard", to: "/hospital-nurse-dashboard", icon: LayoutDashboard },
      { title: "Nurse Workstation", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Completed Injections", to: "/hospital-injections-completed", icon: CheckCircle2 },
      { title: "Oxygen Therapy", to: "/hospital-oxygen", icon: Wind },
      { title: "Blood Bank ISBT", to: "/hospital-blood-bank", icon: Droplets },
      { title: "Laboratory", to: "/hospital-lab", icon: FlaskConical },
      { title: "Radiology PACS", to: "/hospital-radiology", icon: Activity },
      { title: "Bed Management", to: "/hospital-wards", icon: BedDouble },
      { title: "ICU Command", to: "/hospital-icu", icon: HeartPulse },
      { title: "Surgical OT WHO", to: "/hospital-surgical-ot", icon: Scissors },
      { title: "Equipment", to: "/hospital-equipment", icon: Wrench },
      { title: "Pharmacy", to: "/hospital-pharmacy", search: { tab: "dashboard" }, icon: Pill },
      { title: "📜 Pharmacy Dispense History", to: "/hospital-pharmacy", search: { tab: "history" }, icon: ScrollText },
      { title: "Pharmacy POS", to: "/hospital-pos", icon: Pill },
      { title: "Inventory", to: "/hospital-inventory", icon: Boxes },
      { title: "Telemedicine", to: "/hospital-telemedicine", icon: Video },
      { title: "CSSD Sterile", to: "/hospital-cssd", icon: Snowflake },
      { title: "Kitchen Diet", to: "/hospital-kitchen", icon: ChefHat },
      { title: "Laundry Linen", to: "/hospital-laundry", icon: Shirt },
      { title: "Biomedical Calib", to: "/hospital-biomedical", icon: Wrench },
      { title: "Doctor Portal", to: "/hospital-doctor-portal", icon: Stethoscope },
      { title: "Nurse Station", to: "/hospital-nurse-station", icon: HeartPulse },
      { title: "Patient App", to: "/hospital-patient-app", icon: Users },
      { title: "Ambulance GPS", to: "/hospital-ambulance", icon: Ambulance },
      { title: "Payroll PAYE", to: "/hospital-payroll", icon: Wallet, requiresHospitalAdmin: true },
      { title: "Analytics BI", to: "/hospital-analytics", icon: BarChart3, requiresHospitalAdmin: true },
      { title: "Wholesale Emzor", to: "/hospital-wholesale", icon: Package },
      { title: "Billing HMO/NHIS", to: "/hospital-billing-hmo", icon: Receipt },
      { title: "Billing Bulk HMO", to: "/hospital-billing-bulk", icon: Receipt },
      { title: "Accounts & Finance", to: "/hospital-accounts", icon: Calculator, requiresHospitalAdmin: true },
      { title: "Billing Dashboard", to: "/hospital-billing", search: { tab: "dashboard" }, icon: LayoutDashboard },
      { title: "🏥 NHIS Front Desk", to: "/hospital-nhis-desk", search: { tab: "frontdesk" }, icon: ClipboardList },
      { title: "NHIS Desk", to: "/hospital-nhis-desk", search: { tab: "dashboard" }, icon: LayoutDashboard },
      { title: "👥 NHIS / HMO Patients", to: "/hospital-nhis-desk", search: { tab: "patients" }, icon: Users },
      { title: "📜 Approval History", to: "/hospital-nhis-desk", search: { tab: "history" }, icon: ScrollText },
      { title: "🧾 Captured Bills", to: "/hospital-nhis-desk", search: { tab: "captured" }, icon: Receipt },
      { title: "💉 Treatments", to: "/hospital-nhis-desk", search: { tab: "treatments" }, icon: ClipboardList },
      { title: "➕ Register Patient", to: "/hospital-nhis-desk", search: { tab: "register" }, icon: Users },
      { title: "HMO Tariffs Ultimate", to: "/hmo-tariffs", icon: Wallet },
    ]},
    { label: "Hospital settings", items: [
      { title: "Portal Branding", to: "/hospital-branding", icon: Building2, requiresHospitalAdmin: true },
      { title: "Messages", to: "/messages", icon: MessageSquare },
    ]},
  ],
  hospital_desk: [
    { label: "Cashier", items: [
      { title: "Dashboard", to: "/hospital-reception", icon: LayoutDashboard },
      { title: "Cashier — Collect Payments", to: "/hospital-cashier", icon: Wallet },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Patient Monitoring", to: "/hospital-icu", icon: HeartPulse },
      { title: "Billing", to: "/hospital-billing", search: { tab: "dashboard" }, icon: Calculator, isDropdown: true, options: [
        { title: "Billing Dashboard", to: "/hospital-billing", search: { tab: "dashboard" } },
        { title: "🏥 NHIS Front Desk", to: "/hospital-nhis-desk", search: { tab: "frontdesk" } },
        { title: "NHIS & HMO Vetting", to: "/hospital-nhis-desk", search: { tab: "vetting" } },
        { title: "👥 NHIS / HMO Patients", to: "/hospital-nhis-desk", search: { tab: "patients" } },
        { title: "💉 Treatments", to: "/hospital-nhis-desk", search: { tab: "treatments" } },
        { title: "📜 Approval History", to: "/hospital-nhis-desk", search: { tab: "history" } },
        { title: "🧾 Captured Bills", to: "/hospital-nhis-desk", search: { tab: "captured" } },
        { title: "➕ Register Patient", to: "/hospital-nhis-desk", search: { tab: "register" } },
        { title: "📜 Pharmacy Dispense History", to: "/hospital-pharmacy", search: { tab: "history" } },
        { title: "Vetting Queue", to: "/hospital-billing", search: { tab: "vetting" } },
        { title: "Pending Review", to: "/hospital-billing", search: { tab: "pending" } },
        { title: "Rejected Claims", to: "/hospital-billing", search: { tab: "rejected" } },
        { title: "HMO Tariffs", to: "/hmo-tariffs" },
      ]},
      { title: "Tasks", to: "/hospital-billing", search: { tab: "pending" }, icon: ClipboardList },
      { title: "Reporting", to: "/hospital-analytics", icon: BarChart3 },
    ]},
  ],
  hospital_doctor: [
    { label: "Hospital", items: [
      { title: "Doctor Dashboard", to: "/hospital-doctor-dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Patients Seen Today", to: "/hospital-doctor-seen-today", icon: CheckCircle2 },
      { title: "Admissions", to: "/hospital-admissions", icon: BedDouble },
      { title: "Bed Spaces", to: "/hospital-wards", icon: BedDouble },
      { title: "ICU", to: "/hospital-icu", icon: HeartPulse },
    ]},
  ],
  hospital_nurse: [
    { label: "Hospital", items: [
      { title: "Nurse Dashboard", to: "/hospital-nurse-dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Nurse Workstation", to: "/hospital-nurse", icon: HeartPulse },
      { title: "Injection & IV", to: "/hospital-injections", icon: Syringe },
      { title: "Completed Injections", to: "/hospital-injections-completed", icon: CheckCircle2 },
      { title: "Oxygen", to: "/hospital-oxygen", icon: Wind },
      { title: "Admissions", to: "/hospital-admissions", icon: BedDouble },
      { title: "Bed Spaces", to: "/hospital-wards", icon: BedDouble },
      { title: "ICU", to: "/hospital-icu", icon: HeartPulse },
      { title: "Blood Bank", to: "/hospital-blood-bank", icon: Droplets },
      { title: "Lab", to: "/hospital-lab", icon: FlaskConical },
    ]},
  ],
  facility: [
    { label: "Fulfilment", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "New Prescriptions", to: "/hospital-pharmacy", search: { tab: "new" }, icon: ClipboardList },
      { title: "Pending Orders", to: "/hospital-pharmacy", search: { tab: "pending" }, icon: Package },
      { title: "Completed Orders", to: "/hospital-pharmacy", search: { tab: "paid" }, icon: CheckCircle2 },
    ]},
  ],
  lab: [
    { label: "Diagnostics", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Lab Order Queue", to: "/lab-orders", icon: FlaskConical },
    ]},
  ],
  admin: [
    { label: "Administration", items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Staff Chat", to: "/hospital-staff-chat", icon: MessageSquare, showOnlineDot: true },
      { title: "Master Control Panel", to: "/admin-hospitals", icon: Globe2 },
      { title: "Verification Queue", to: "/admin-verification", icon: BadgeCheck },
      { title: "HMO Tariffs Ultimate", to: "/hmo-tariffs", icon: Wallet },
    ]},
  ],
};

function normalizeJobRole(raw: unknown): string {
  return String(raw ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}
function isNhisJob(job: string) {
  return ["nhis_front_desk", "nhis_billing_officer", "nhis", "nhis_officer", "hmo_officer", "billing_nhis"].includes(job);
}
function isPharmacyJob(job: string) {
  return ["pharmacist", "pharmacy", "hospital_pharmacy", "pharmacy_technician", "pharmacy_admin"].includes(job);
}
function isDoctorJob(job: string) {
  return ["doctor", "hospital_doctor", "physician", "consultant"].includes(job);
}
function isNurseJob(job: string) {
  return ["nurse", "hospital_nurse", "matron", "nursing"].includes(job);
}
function isLabJob(job: string) {
  return ["lab", "lab_tech", "lab_technician", "scientist", "lab_admin"].includes(job);
}
function isDeskJob(job: string) {
  return ["cashier", "receptionist", "front_desk", "reception", "billing", "billing_officer", "accountant", "desk", "hospital_desk"].includes(job);
}

function resolveMenuKey(role: AppRole | null, jobRoleRaw: unknown, isHospital: boolean): MenuKey {
  const job = normalizeJobRole(jobRoleRaw);
  if (role === "platform_admin") return "admin";
  if (role === "hmo_admin") return "hmo";
  if (role === "lab_admin") return "lab";
  if (role === "hospital_admin") return "hospital";
  if (isNhisJob(job)) return "hospital_nhis_workspace";
  if (isPharmacyJob(job)) return "hospital_pharmacy";
  if (role === "pharmacy_admin") return isHospital ? "hospital_pharmacy" : "facility";
  if (role === "hospital_staff") {
    if (isDoctorJob(job)) return "hospital_doctor";
    if (isNurseJob(job)) return "hospital_nurse";
    if (isLabJob(job)) return "lab";
    if (isDeskJob(job)) return "hospital_desk";
    return "hospital_desk";
  }
  if (role === "doctor") return isHospital ? "hospital_doctor" : "doctor";
  if (role === "nurse") return isHospital ? "hospital_nurse" : "nurse";
  return "patient";
}

function isItemAllowed(item: Item, role: AppRole | null, job: string, isHospitalAdmin: boolean): boolean {
  if (item.isDropdown) return true;
  if (item.requiresHospitalAdmin && !isHospitalAdmin) return false;
  if (item.roles && role && !item.roles.includes(role)) return false;
  if (item.jobRoles && job && !item.jobRoles.map(normalizeJobRole).includes(job)) return false;
  if (item.to && !VALID_ROUTES.has(item.to)) return false;
  return true;
}

function getHomeForKey(key: MenuKey): { to: string; search?: { tab: string } } {
  if (key === "hospital") return { to: "/hospital" };
  if (key === "hospital_nhis_workspace") return { to: "/hospital-nhis-desk", search: { tab: "frontdesk" } };
  if (key === "hospital_pharmacy") return { to: "/hospital-pharmacy", search: { tab: "dashboard" } };
  if (key === "hospital_desk") return { to: "/hospital-reception" };
  if (key === "hospital_doctor") return { to: "/hospital-doctor-dashboard" };
  if (key === "hospital_nurse") return { to: "/hospital-nurse-dashboard" };
  return { to: "/dashboard" };
}

const ROLE_ICON: Record<MenuKey, React.ComponentType<{ className?: string }>> = {
  patient: HeartPulse, doctor: Stethoscope, facility: Building2, lab: FlaskConical, admin: ShieldCheck,
  hospital: Building2, hospital_desk: ClipboardList, nurse: HeartPulse, hmo: ShieldCheck,
  hospital_doctor: Stethoscope, hospital_nurse: HeartPulse,
  hospital_pharmacy: Pill, hospital_nhis_workspace: ClipboardList,
};

function isItemActive(item: Item, pathname: string, searchTab: string | undefined) {
  if (!item.to || pathname !== item.to) return false;
  if (!item.search) return !searchTab || searchTab === "dashboard";
  const current = searchTab || "dashboard";
  return current === item.search.tab;
}

function MenuItemWithDropdown({ item, active, collapsed, pathname, searchTab, isOnline }: { item: Item; active: boolean; collapsed: boolean; pathname: string; searchTab?: string; isOnline?: boolean }) {
  const [expanded, setExpanded] = useState(active);
  useEffect(() => { if (active) setExpanded(true); }, [active]);
  if (item.isDropdown) return <SidebarMenuItem>
    <SidebarMenuButton onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} tooltip={item.title} className="h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent">
      {item.icon && <item.icon className="h-4 w-4" />}<span>{item.title}</span><ChevronDown className={`ml-auto h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
    </SidebarMenuButton>
    {expanded && !collapsed && <SidebarMenu className="ml-3 border-l border-sidebar-border pl-2">{item.options?.map((option) => <MenuItemWithDropdown key={`${option.to}-${option.search?.tab ?? "no-tab"}-${option.title}`} item={option} active={isItemActive(option, pathname, searchTab)} collapsed={false} pathname={pathname} searchTab={searchTab} isOnline={isOnline} />)}</SidebarMenu>}
  </SidebarMenuItem>;
  const content = <>{item.icon && <span className="relative shrink-0"><item.icon className="h-4 w-4 shrink-0" />{item.showOnlineDot ? <span title={isOnline ? "Online" : "Offline"} className={`absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-white ${isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} /> : null}</span>}<span className="whitespace-normal">{item.title}</span>{item.showOnlineDot ? <span title={isOnline ? "Online" : "Offline"} className={`ml-auto h-2.5 w-2.5 shrink-0 rounded-full ${isOnline ? "bg-emerald-500 ring-2 ring-emerald-200 animate-pulse" : "bg-slate-300"}`} /> : null}</>;
  return <SidebarMenuItem><SidebarMenuButton asChild isActive={active} tooltip={item.title} className="h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground">{item.search ? <Link to={item.to as any} search={item.search as any} className="flex gap-3 px-3">{content}</Link> : <Link to={item.to as any} className="flex gap-3 px-3">{content}</Link>}</SidebarMenuButton></SidebarMenuItem>;
}

export function AppSidebar() {
  const { state } = useSidebar();
  const workspaceNavigation = useWorkspaceNavigation();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const searchTab = useRouterState({ select: (s) => (s.location.search as any)?.tab as string | undefined });
  const { primaryRole, profile, user, signOut } = useAuth();
  const { isHospital } = useHospitalAccount();
  const hospital = useHospital();
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== "undefined" ? navigator.onLine : true);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  const jobRole = (hospital as any)?.jobRole ?? (profile as any)?.jobRole ?? (profile as any)?.job_role;
  const normalizedJob = normalizeJobRole(jobRole);
  const isHospitalAdmin = primaryRole === "hospital_admin";
  const key = resolveMenuKey(primaryRole, jobRole, isHospital);
  const isPharmacy = key === "hospital_pharmacy";
  const isNhis = key === "hospital_nhis_workspace";
  const isFlatWorkspace = isPharmacy || isNhis;
  const groups = (MENUS[key] ?? MENUS.patient).map(group => ({ ...group, items: group.items.filter((item) => isItemAllowed(item, primaryRole, normalizedJob, isHospitalAdmin)).map(item => ({ ...item, options: item.options?.filter((option) => isItemAllowed(option, primaryRole, normalizedJob, isHospitalAdmin)) })) })).filter(group => group.items.length > 0);
  const RoleIcon = ROLE_ICON[key] ?? HeartPulse;
  const isActive = (item: Item) => isItemActive(item, pathname, searchTab);
  const home = getHomeForKey(key);
  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/40">
      <SidebarHeader className="border-b border-sidebar-border/30 pb-3">
        {home.search ? (
          <Link to={home.to as any} search={home.search as any} className="flex items-center gap-3 px-2 py-2.5">
            <div className="relative shrink-0 rounded-lg bg-sidebar-accent/60 p-1.5 backdrop-blur-sm"><img src={logo} alt="" className="relative h-7 w-7" /></div>
            {!collapsed && (<div className="leading-tight min-w-0"><div className="font-bold text-sidebar-foreground text-sm tracking-wide truncate">{hospital.hospital?.name?.toUpperCase() || "VICAR SPECIALIST HOSPITAL"}</div><div className="flex items-center gap-1 text- uppercase tracking-widest text-sidebar-foreground/80"><RoleIcon className="h-3 w-3" />{primaryRole ? ROLE_LABEL[primaryRole] : "Account"}</div></div>)}
          </Link>
        ) : (
          <Link to={home.to as any} className="flex items-center gap-3 px-2 py-2.5">
            <div className="relative shrink-0 rounded-lg bg-sidebar-accent/60 p-1.5 backdrop-blur-sm"><img src={logo} alt="" className="relative h-7 w-7" /></div>
            {!collapsed && (<div className="leading-tight min-w-0"><div className="font-bold text-sidebar-foreground text-sm tracking-wide truncate">{hospital.hospital?.name?.toUpperCase() || "VICAR SPECIALIST HOSPITAL"}</div><div className="flex items-center gap-1 text- uppercase tracking-widest text-sidebar-foreground/80"><RoleIcon className="h-3 w-3" />{primaryRole ? ROLE_LABEL[primaryRole] : "Account"}</div></div>)}
          </Link>
        )}
      </SidebarHeader>
      <SidebarContent className="gap-1 py-2">
        {isFlatWorkspace ? (
          <SidebarGroup className="py-1.5"><SidebarGroupLabel className="px-3 text- font-black uppercase tracking-widest">{isNhis ? "NHIS / HMO Workspace" : "Pharmacy Workspace"}</SidebarGroupLabel><SidebarGroupContent><SidebarMenu className="gap-1 px-2">{groups.flatMap((g) => g.items).map((item) => (<MenuItemWithDropdown key={`${item.to}-${item.search?.tab ?? "no-tab"}-${item.title}`} item={item} active={isActive(item)} collapsed={collapsed} pathname={pathname} searchTab={searchTab} isOnline={isOnline} />))}</SidebarMenu></SidebarGroupContent></SidebarGroup>
        ) : key === "hospital_doctor" ? (
          <SidebarGroup className="py-1.5"><SidebarGroupContent><SidebarMenu className="gap-1 px-2">{groups.flatMap((g) => g.items).map((item) => <MenuItemWithDropdown key={`${item.to}-${item.search?.tab ?? "no-tab"}-${item.title}`} item={item} active={isActive(item)} collapsed={collapsed} pathname={pathname} searchTab={searchTab} isOnline={isOnline} />)}</SidebarMenu></SidebarGroupContent></SidebarGroup>
        ) : (
          groups.map((group) => <SidebarGroup key={group.label} className="py-1.5"><SidebarGroupContent><SidebarMenu className="gap-1 px-2"><MenuItemWithDropdown item={{ title: group.label, to: "", icon: ROLE_ICON[key], isDropdown: true, options: group.items }} active={group.items.some((item) => isActive(item))} collapsed={collapsed} pathname={pathname} searchTab={searchTab} isOnline={isOnline} /></SidebarMenu></SidebarGroupContent></SidebarGroup>)
        )}
        {!isFlatWorkspace && <div ref={workspaceNavigation?.setTarget} className="group-data-[collapsible=icon]:hidden" />}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/30 pt-2 pb-3">
        {!collapsed && user && (<div className="px-3 pb-2 text- text-sidebar-foreground/70 truncate">{profile?.full_name ?? user.email}</div>)}
        <Button variant="ghost" size="sm" onClick={signOut} className="justify-start h-9 px-3 mx-2"><LogOut className="h-4 w-4" />{!collapsed && <span className="ml-2 text-">Sign out</span>}</Button>
      </SidebarFooter>
    </Sidebar>
  );
}
