import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth, ROLE_LABEL, type AppRole, homeForRole } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Stethoscope, CalendarDays, ShieldCheck, Pill, FlaskConical, FileText, Users, Building2, ClipboardList, Sparkles, Wrench, Activity, Monitor, HeartPulse, Baby, Scissors, Droplets, Archive, Utensils, Dumbbell, Package, UserCog, Paintbrush, Scan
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
  const name = profile?.full_name ?? user?.email ?? "there";
  const independent = !hLoading && !isHospital;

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
          <p className="text-sm text-muted-foreground">Your role-tailored workspace.</p>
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

  // 26 MODULES - ALL MANAGED BY HOSPITAL ADMIN
  const allModules = [
    { title: "Hospital Hub", desc: "Overview & reception", to: "/hospital", icon: Building2, cat: "Core" },
    { title: "Staff & Departments", desc: "Create staff, assign roles", to: "/hospital-admin", icon: ShieldCheck, cat: "Core" },
    { title: "System Status", desc: "Health, services, storage", to: "/system-status", icon: Monitor, cat: "Core" },
    { title: "IT & Biomedical", desc: "Devices, maintenance, users", to: "/hospital-it", icon: Wrench, cat: "Core" },
    { title: "Audit Logs", desc: "Activity history", to: "/audit-logs", icon: FileText, cat: "Core" },
    { title: "Portal Branding", desc: "Logo, colors, name", to: "/hospital-branding", icon: Paintbrush, cat: "Core" },

    { title: "Doctor Workstation", desc: "Consults, prescriptions", to: "/hospital-doctor", icon: Stethoscope, cat: "Clinical" },
    { title: "Nurse / Triage", desc: "Vitals, triage desk", to: "/hospital-nurse", icon: ClipboardList, cat: "Clinical" },
    { title: "ICU", desc: "Critical care beds", to: "/hospital-icu", icon: Activity, cat: "Clinical" },
    { title: "Wards / Inpatient", desc: "Admissions, beds", to: "/hospital-wards", icon: Users, cat: "Clinical" },
    { title: "Care Plans", desc: "Nursing care", to: "/hospital-care", icon: HeartPulse, cat: "Clinical" },
    { title: "Emergency / ER", desc: "Emergency cases", to: "/hospital-er", icon: Activity, cat: "Clinical" },
    { title: "Theatre / OT", desc: "Operations, schedule", to: "/hospital-theatre", icon: Scissors, cat: "Clinical" },
    { title: "Maternity / L&D", desc: "Labour & delivery", to: "/hospital-maternity", icon: Baby, cat: "Clinical" },

    { title: "Lab", desc: "Tests, samples, results", to: "/hospital-lab", icon: FlaskConical, cat: "Diagnostics" },
    { title: "Radiology / Imaging", desc: "X-ray, scan, ultrasound", to: "/hospital-radiology", icon: Scan, cat: "Diagnostics" },
    { title: "Blood Bank", desc: "Blood inventory", to: "/hospital-blood-bank", icon: Droplets, cat: "Diagnostics" },
    { title: "CSSD", desc: "Sterilization", to: "/hospital-cssd", icon: Sparkles, cat: "Diagnostics" },

    { title: "Pharmacy / POS", desc: "Dispensing & sales", to: "/hospital-pos", icon: Pill, cat: "Support" },
    { title: "Medical Records", desc: "Files, archives, MR", to: "/hospital-records", icon: Archive, cat: "Support" },
    { title: "Dietary", desc: "Meals, nutrition", to: "/hospital-dietary", icon: Utensils, cat: "Support" },
    { title: "Physiotherapy", desc: "Rehab, physio", to: "/hospital-physio", icon: Dumbbell, cat: "Support" },

    { title: "Billing & Finance", desc: "Invoices, payments", to: "/hospital-billing", icon: FileText, cat: "Finance" },
    { title: "Inventory / Stores", desc: "Stock, supplies", to: "/hospital-inventory", icon: Package, cat: "Finance" },
    { title: "HR & Payroll", desc: "Staff, payroll", to: "/hospital-hr", icon: UserCog, cat: "Finance" },
    { title: "Access Logs", desc: "Who accessed what", to: "/access-logs", icon: FileText, cat: "Finance" },
  ];

  if (!isAdmin) {
    const c = role === "doctor" ? { title: "Doctor workstation", to: "/hospital-doctor", icon: Stethoscope, desc: "Your ward" }
      : role === "nurse" ? { title: "Triage / vitals desk", to: "/hospital-nurse", icon: ClipboardList, desc: "Your workflow" }
      : { title: "Reception & billing", to: "/hospital", icon: ClipboardList, desc: "Front desk" };
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><c.icon className="h-5 w-5" /></div>
          <div><CardTitle className="text-base">{c.title}</CardTitle><CardDescription className="text-xs">{c.desc}</CardDescription></div>
        </CardHeader>
        <CardContent><Button asChild size="sm"><Link to={c.to}>Open</Link></Button></CardContent>
      </Card>
    );
  }

  const grouped = allModules.reduce((acc, m) => { (acc[m.cat] ??= []).push(m); return acc; }, {} as Record<string, typeof allModules>);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-primary uppercase tracking-wider">Hospital Admin - All 26 Modules Dashboard</h2>
        <Badge className="bg-amber-500">ADMIN HAS FULL ACCESS</Badge>
      </div>
      {Object.entries(grouped).map(([cat, mods]) => (
        <div key={cat} className="space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase border-l-2 border-primary pl-2">{cat} ({mods.length})</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {mods.map((c) => (
              <Card key={c.to} className="hover:border-primary/50 transition shadow-sm hover:shadow">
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
  useEffect(() => {
    (async () => {
      if(!primaryRole || !user?.id) return;
      if(window.location.pathname !== '/dashboard') return;
      const { data: prof } = await supabase.from('profiles').select('institution_id').eq('id', user.id).maybeSingle();
      const hasHospital = !!(prof as any)?.institution_id;
      if(hasHospital && primaryRole !== 'patient' && primaryRole !== 'platform_admin'){ navigate({to: '/hospital' as any, replace: true}); return; }
      const home = homeForRole(primaryRole);
      if(home !== '/dashboard'){ navigate({to: home as any, replace: true}); }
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
          <CardContent><Button asChild size="sm" variant="outline"><Link to={c.to}>{c.cta}</Link></Button></CardContent>
        </Card>
      ))}
    </div>
  );
}

function getCardsForRole(role: AppRole | null) {
  switch (role) {
    case "platform_admin": return [{ title: "Vetting queue", desc: "Approve credentials.", to: "/admin", cta: "Open queue", icon: ShieldCheck }];
    case "hospital_admin": return [{ title: "Hospital workflow hub", desc: "All modules", to: "/hospital", cta: "Open hub", icon: Building2 }];
    default: return [{ title: "Book a consult", desc: "Speak to provider.", to: "/booking", cta: "Book now", icon: CalendarDays }];
  }
}
