import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth, ROLE_LABEL, type AppRole } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Stethoscope, CalendarDays, ShieldCheck, Pill, FlaskConical, FileText, Users, Building2, ClipboardList, Sparkles, Wrench, Activity, Monitor, HeartPulse, Baby, Scissors, Droplets, Utensils, Package, UserCog, Paintbrush, Scan, Truck, BarChart3, Microscope, Shirt, Factory, Video, Store, BedDouble, Loader2
} from "lucide-react";
import { PayoutReadiness } from "@/components/payout-readiness";
import { ProfileCompleteness } from "@/components/profile-completeness";
import { ComplianceStatus } from "@/components/compliance-status";
import { DashboardStats } from "@/components/dashboard-stats";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { useHospital } from "@/hooks/use-hospital";
import { DoctorOverview } from "@/components/doctor-overview";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Your Clinical Dashboard — D-Coramed" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { profile, user, roles, primaryRole } = useAuth();
  const { loading: hLoading, isHospital } = useHospitalAccount();
  const hospital = useHospital();
  const nav = useNavigate();
  const name = profile?.full_name ?? user?.email ?? "there";
  const independent = !hLoading && !isHospital;
  // Nurses work from their own dashboard, so the shared card page is not their home.
  const nurseHome = isHospital && primaryRole === "nurse";
  useEffect(() => {
    if (nurseHome) void nav({ to: "/hospital-nurse-dashboard", replace: true });
  }, [nurseHome, nav]);
  if (nurseHome) return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );

  if (primaryRole === "doctor" && !hLoading && (!isHospital || !hospital.loading)) return (
    <div className="reference-workspace mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      <header><h1 className="text-3xl font-bold text-primary sm:text-4xl">Dashboard</h1><p className="mt-2 text-sm text-foreground">Welcome back, {name}</p></header>
      <DoctorOverview hospitalId={isHospital ? hospital.hospital?.id : null} />
      {independent && user?.id && <><ComplianceStatus userId={user.id} isProvider /><ProfileCompleteness userId={user.id} role={primaryRole} /><PayoutReadiness userId={user.id} /></>}
      {independent && <ProviderFirstRunPrompt userId={user?.id ?? null} />}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {primaryRole === "platform_admin" && <PaymentAlertBanner />}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-primary">Welcome, {name}</h1>
          <p className="text-sm text-muted-foreground">
            {primaryRole === 'hospital_admin' ? 'VICAR SPECIALIST HOSPITAL - Owner: vicarclinic@gmail.com' : 
             primaryRole === 'reception_cashier' || primaryRole === 'nhis_front_desk' ? 'VICAR SPECIALIST HOSPITAL - Staff: Faith Ojo (NHIA Desk)' :
             'Your role-tailored workspace - 39 Modules Linked to Admin.'}
          </p>
          {primaryRole === 'reception_cashier' || primaryRole === 'nhis_front_desk' && <Badge className="mt-2 bg-blue-600">STAFF OF VICAR - efbdcd21-ff60-4364-ac4f-2a38b2e49ada</Badge>}
          {primaryRole === 'hospital_admin' && <Badge className="mt-2 bg-amber-500">OWNER - vicarclinic@gmail.com</Badge>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {roles.length === 0 && <Badge variant="outline">No role assigned</Badge>}
          {roles.map((r) => (<Badge key={r} variant={r === "platform_admin" ? "default" : "secondary"}>{ROLE_LABEL[r]}</Badge>))}
        </div>
      </div>
      {independent && user?.id && (<ComplianceStatus userId={user.id} isProvider={primaryRole === "doctor" || primaryRole === "nurse" || primaryRole === "hospital_admin"} />)}
      {independent && user?.id && <ProfileCompleteness userId={user.id} role={primaryRole} />}
      {independent && <DashboardStats role={primaryRole} userId={user?.id ?? null} />}
      {isHospital ? <HospitalCards role={primaryRole} /> : independent ? <RoleCards role={primaryRole} /> : null}
    </div>
  );
}

function HospitalCards({ role }: { role: AppRole | null }) {
  const isAdmin = role === "hospital_admin" || role === "platform_admin";
  const allModules = [
    { title: "Hospital Hub", desc: "Overview & reception", to: "/hospital", icon: Building2, cat: "Core (8)" },
    { title: "Staff & Departments", desc: "Create staff, roles", to: "/hospital-admin", icon: ShieldCheck, cat: "Core (8)" },
    { title: "System Status", desc: "Health, services", to: "/system-status", icon: Monitor, cat: "Core (8)" },
    { title: "IT & Biomedical", desc: "Devices, maintenance", to: "/hospital-it", icon: Wrench, cat: "Core (8)" },
    { title: "Biomedical", desc: "Biomedical dept", to: "/hospital-biomedical", icon: Wrench, cat: "Core (8)" },
    { title: "Audit Logs", desc: "Activity history", to: "/audit-logs", icon: FileText, cat: "Core (8)" },
    { title: "Access Logs", desc: "Who accessed what", to: "/access-logs", icon: FileText, cat: "Core (8)" },
    { title: "Portal Branding", desc: "Logo, colors", to: "/hospital-branding", icon: Paintbrush, cat: "Core (8)" },

    { title: "Doctor Station", desc: "Consults, prescriptions", to: "/hospital-doctor", icon: Stethoscope, cat: "Clinical (11)" },
    { title: "Nurse / Triage", desc: "Vitals, triage", to: "/hospital-nurse", icon: ClipboardList, cat: "Clinical (11)" },
    { title: "ICU", desc: "Critical care", to: "/hospital-icu", icon: Activity, cat: "Clinical (11)" },
    { title: "Wards", desc: "Admissions, beds", to: "/hospital-wards", icon: Users, cat: "Clinical (11)" },
    { title: "Care Plans", desc: "Nursing care", to: "/hospital-care", icon: HeartPulse, cat: "Clinical (11)" },
    { title: "Admissions", desc: "Admissions", to: "/hospital-admissions", icon: BedDouble, cat: "Clinical (11)" },
    { title: "Surgical OT", desc: "Operations", to: "/hospital-surgical-ot", icon: Scissors, cat: "Clinical (11)" },
    { title: "Theatre / OT", desc: "Theatre", to: "/hospital-theatre", icon: Scissors, cat: "Clinical (11)" },
    { title: "Maternity", desc: "Labour & delivery", to: "/hospital-maternity", icon: Baby, cat: "Clinical (11)" },
    { title: "Injections", desc: "Injection room", to: "/hospital-injections", icon: Pill, cat: "Clinical (11)" },
    { title: "Oxygen", desc: "Oxygen, gas", to: "/hospital-oxygen", icon: Activity, cat: "Clinical (11)" },

    { title: "Lab", desc: "Tests, samples", to: "/hospital-lab", icon: FlaskConical, cat: "Diagnostics (7)" },
    { title: "Diagnostics", desc: "All diagnostics", to: "/hospital-diagnostics", icon: Microscope, cat: "Diagnostics (7)" },
    { title: "Radiology", desc: "X-ray, scan", to: "/hospital-radiology", icon: Scan, cat: "Diagnostics (7)" },
    { title: "Blood Bank", desc: "Blood inventory", to: "/hospital-blood-bank", icon: Droplets, cat: "Diagnostics (7)" },
    { title: "CSSD", desc: "Sterilization", to: "/hospital-cssd", icon: Sparkles, cat: "Diagnostics (7)" },
    { title: "Equipment", desc: "Medical equipment", to: "/hospital-equipment", icon: Factory, cat: "Diagnostics (7)" },
    { title: "Ambulance", desc: "Ambulance", to: "/hospital-ambulance", icon: Truck, cat: "Diagnostics (7)" },

    { title: "Pharmacy POS", desc: "Dispensing & sales", to: "/hospital-pos", icon: Pill, cat: "Support (6)" },
    { title: "Kitchen / Dietary", desc: "Meals, nutrition", to: "/hospital-kitchen", icon: Utensils, cat: "Support (6)" },
    { title: "Laundry", desc: "Linen, laundry", to: "/hospital-laundry", icon: Shirt, cat: "Support (6)" },
    { title: "Telemedicine", desc: "Virtual care", to: "/hospital-telemedicine", icon: Video, cat: "Support (6)" },
    { title: "Wholesale", desc: "Wholesale store", to: "/hospital-wholesale", icon: Store, cat: "Support (6)" },
    { title: "Reception", desc: "Front desk", to: "/hospital-reception", icon: ClipboardList, cat: "Support (6)" },

    { title: "Billing", desc: "Invoices, payments", to: "/hospital-billing", icon: FileText, cat: "Finance & HR (7)" },
    { title: "Inventory", desc: "Stock, stores", to: "/hospital-inventory", icon: Package, cat: "Finance & HR (7)" },
    { title: "Payroll / HR", desc: "Staff, payroll", to: "/hospital-payroll", icon: UserCog, cat: "Finance & HR (7)" },
    { title: "Analytics", desc: "Reports, analytics", to: "/hospital-analytics", icon: BarChart3, cat: "Finance & HR (7)" },
    { title: "Hospital Modules", desc: "All modules list", to: "/hospital-modules", icon: Building2, cat: "Finance & HR (7)" },
    { title: "Accounts", desc: "Hospital accounts", to: "/hospital-accounts", icon: FileText, cat: "Finance & HR (7)" },
    { title: "Doctor Dashboard", desc: "Doctor analytics", to: "/hospital-doctor-dashboard", icon: Stethoscope, cat: "Finance & HR (7)" },
  ];

  if (!isAdmin) {
    // FIXED: Role-specific cards for STAFF - no more 404
    let staffCards: typeof allModules = [];
    
    if (role === "doctor") {
      staffCards = allModules.filter(m => ["/hospital-doctor", "/hospital-wards", "/hospital-lab"].includes(m.to));
    } else if (role === "nurse") {
      staffCards = allModules.filter(m => ["/hospital-nurse", "/hospital-wards", "/hospital-care"].includes(m.to));
    } else if (role === "reception_cashier" || role === "nhis_front_desk" || (role as string) === "receptionist" || (role as string) === "front_desk") {
      // FAITH OJO - NHIA Staff of VICAR
      staffCards = allModules.filter(m => ["/hospital-reception", "/hospital-billing", "/hospital-analytics", "/hospital-admissions"].includes(m.to));
    } else {
      // Generic staff - billing, reception, etc
      staffCards = allModules.filter(m => ["/hospital-reception", "/hospital-billing"].includes(m.to));
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-primary uppercase tracking-wider">
            {role === 'reception_cashier' || role === 'nhis_front_desk' ? 'NHIA Desk - VICAR Staff Dashboard' : `${role} Dashboard`}
          </h2>
          <Badge variant="secondary">{staffCards.length} Modules</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {staffCards.map((c) => (
            <Card key={c.to} className="hover:border-primary/50 transition">
              <CardHeader className="flex flex-row items-center gap-3 py-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><c.icon className="h-4 w-4" /></div>
                <div className="flex-1 min-w-0"><CardTitle className="text-[13px] truncate">{c.title}</CardTitle><CardDescription className="text-[11px] truncate">{c.desc}</CardDescription></div>
              </CardHeader>
              <CardContent className="pt-0"><Button asChild size="sm" className="w-full h-8 text-xs"><Link to={c.to as any}>Open</Link></Button></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const grouped = allModules.reduce((acc, m) => { (acc[m.cat] ??= []).push(m); return acc; }, {} as Record<string, typeof allModules>);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-bold text-primary uppercase tracking-wider">Hospital Admin - All 39 Modules Dashboard (OWNER: vicarclinic@gmail.com)</h2>
        <Badge className="bg-amber-500 text-white">ADMIN HAS FULL ACCESS - VICAR</Badge>
      </div>
      {Object.entries(grouped).map(([cat, mods]) => (
        <div key={cat} className="space-y-2">
          <h3 className="text-xs font-bold text-muted-foreground uppercase border-l-4 border-primary pl-2">{cat}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {mods.map((c) => (
              <Card key={c.to} className="hover:border-primary/50 transition shadow-sm hover:shadow-md">
                <CardHeader className="flex flex-row items-center gap-3 py-3">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><c.icon className="h-4 w-4" /></div>
                  <div className="flex-1 min-w-0"><CardTitle className="text-[13px] truncate">{c.title}</CardTitle><CardDescription className="text-[11px] truncate">{c.desc}</CardDescription></div>
                </CardHeader>
                <CardContent className="pt-0"><Button asChild size="sm" className="w-full h-8 text-xs"><Link to={c.to as any}>Open Dashboard</Link></Button></CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProviderFirstRunPrompt({ userId }: { userId: string | null }) {
  const { primaryRole, user } = useAuth();
  const navigate = useNavigate();
  const [needsSetup, setNeedsSetup] = useState(false);
  
  // FIXED: Removed 404-causing redirect - stay on /dashboard
  useEffect(() => {
    (async () => {
      if(!primaryRole || !user?.id) return;
      if(window.location.pathname !== '/dashboard') return;
      const { data: prof } = await supabase.from('profiles').select('institution_id').eq('id', user.id).maybeSingle();
      const hasHospital = !!(prof as any)?.institution_id;
      // Only redirect hospital staff to /hospital if they are on /dashboard and want hub - safe route
      if(hasHospital && primaryRole === 'hospital_admin' && window.location.pathname === '/dashboard') {
        // Optional: stay on dashboard to see all modules, don't force redirect
        // navigate({to: '/hospital' as any, replace: true}); 
        return; 
      }
      // REMOVED: homeForRole redirect that caused 404 to /hospital-admin-dashboard
    })();
  }, [primaryRole, navigate, user?.id]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const { count } = await supabase.from("provider_availability").select("id", { head: true, count: "exact" }).eq("provider_id", userId).eq("active", true);
      if (!cancelled) setNeedsSetup((count ?? 0) === 0);
    })();
    return () => { cancelled = true; };
  }, [userId]);
  
  if (!needsSetup) return null;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="h-10 w-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center shrink-0"><Sparkles className="h-5 w-5" /></div>
      <div className="flex-1"><h2 className="font-semibold text-primary">Publish your first availability</h2><p className="text-sm text-muted-foreground">Patients cannot book you until you set weekly slots.</p></div>
      <Button asChild><Link to="/availability">Add your first availability</Link></Button>
    </div>
  );
}

function RoleCards({ role }: { role: AppRole | null }) {
  const cards = getCardsForRole(role);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <Card key={c.title}>
          <CardHeader className="flex flex-row items-center gap-3"><div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><c.icon className="h-5 w-5" /></div><div><CardTitle className="text-base">{c.title}</CardTitle><CardDescription className="text-xs">{c.desc}</CardDescription></div></CardHeader>
          <CardContent><Button asChild size="sm" variant="outline"><Link to={c.to as any}>{c.cta}</Link></Button></CardContent>
        </Card>
      ))}
    </div>
  );
}

function getCardsForRole(role: AppRole | null) {
  switch (role) {
    case "platform_admin": return [{ title: "Vetting queue", desc: "Approve credentials.", to: "/admin", cta: "Open queue", icon: ShieldCheck }];
    case "hospital_admin": return [{ title: "Hospital workflow hub - VICAR OWNER", desc: "All 39 modules - vicarclinic@gmail.com", to: "/hospital", cta: "Open hub", icon: Building2 }];
    case "reception_cashier" as any:
    case "nhis_front_desk" as any: return [{ title: "NHIA Front Desk - VICAR Staff", desc: "Faith Ojo - Staff of vicarclinic@gmail.com", to: "/hospital-reception", cta: "Open front desk", icon: ClipboardList }];
    default: return [{ title: "Book a consult", desc: "Speak to provider.", to: "/booking", cta: "Book now", icon: CalendarDays }];
  }
}
