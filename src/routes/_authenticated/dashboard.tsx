import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth, ROLE_LABEL, type AppRole, homeForRole } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Stethoscope, CalendarDays, ShieldCheck, Pill, FlaskConical, FileText, Users, Building2, ClipboardList, Sparkles,
} from "lucide-react";
import { PayoutReadiness } from "@/components/payout-readiness";
import { ProfileCompleteness } from "@/components/profile-completeness";
import { ComplianceStatus } from "@/components/compliance-status";
import { DashboardStats } from "@/components/dashboard-stats";
import { useHospitalAccount } from "@/hooks/use-hospital-account";
import { useHospital } from "@/hooks/use-hospital";
import { DoctorOverview } from "@/components/doctor-overview";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Your Clinical Dashboard — D-Coramed" }, { name: "description", content: "Your D-Coramed workspace with patient appointments, clinical activity and care tools." }, { property: "og:title", content: "Your Clinical Dashboard — D-Coramed" }, { property: "og:description", content: "Appointments, patient care and your clinical workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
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
      <header><h1 className="text-3xl font-bold text-primary sm:text-4xl">Dashboard</h1><p className="mt-2 text-sm text-foreground">Welcome back, {name} — here is your overview for today.</p></header>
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
          <p className="text-sm text-muted-foreground">Your role-tailored workspace on D-Coramed Telemedicine.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {roles.length === 0 && <Badge variant="outline">No role assigned</Badge>}
          {roles.map((r) => (
            <Badge key={r} variant={r === "platform_admin" ? "default" : "secondary"}>{ROLE_LABEL[r]}</Badge>
          ))}
        </div>
      </div>

      {independent && user?.id && (
        <ComplianceStatus
          userId={user.id}
          isProvider={primaryRole === "doctor" || primaryRole === "nurse" || primaryRole === "hospital_admin"}
        />
      )}
      {independent && user?.id && <ProfileCompleteness userId={user.id} role={primaryRole} />}
      {independent && <DashboardStats role={primaryRole} userId={user?.id ?? null} />}
      {independent && (primaryRole === "doctor" || primaryRole === "nurse") && <ProviderFirstRunPrompt userId={user?.id ?? null} />}
      {independent && (primaryRole === "doctor" || primaryRole === "nurse") && user?.id && (
        <PayoutReadiness userId={user.id} />
      )}

      {isHospital ? <HospitalCards role={primaryRole} /> : independent ? <RoleCards role={primaryRole} /> : null}
      {isHospital && (
        <p className="text-xs text-muted-foreground">
          This is a hospital account. To practise independently on D-CORAMED, register a separate account with a different email.
        </p>
      )}
    </div>
  );
}

function HospitalCards({ role }: { role: AppRole | null }) {
  const c =
    role === "doctor" ? { title: "Doctor workstation", to: "/hospital-doctor", icon: Stethoscope }
    : role === "nurse" ? { title: "Triage / vitals desk", to: "/hospital-nurse", icon: ClipboardList }
    : role === "hospital_admin" ? { title: "Hospital workflow hub", to: "/hospital", icon: Building2 }
    : { title: "Reception & billing", to: "/hospital-reception", icon: ClipboardList };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><c.icon className="h-5 w-5" /></div>
        <div>
          <CardTitle className="text-base">{c.title}</CardTitle>
          <CardDescription className="text-xs">Your hospital workflow.</CardDescription>
        </div>
      </CardHeader>
      <CardContent><Button asChild size="sm"><Link to={c.to}>Open</Link></Button></CardContent>
    </Card>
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
      // If user belongs to a hospital (institution_id set), keep them in hospital workflow
      const { data: prof } = await supabase.from('profiles').select('institution_id').eq('id', user.id).maybeSingle();
      const hasHospital = !!(prof as any)?.institution_id;
      if(hasHospital && primaryRole !== 'patient' && primaryRole !== 'platform_admin'){
        navigate({to: '/hospital' as any, replace: true});
        return;
      }
      // Patient created by hospital also stays linked but goes to dashboard with hospital context
      const home = homeForRole(primaryRole);
      if(home !== '/dashboard'){
        navigate({to: home as any, replace: true});
      }
    })();
  }, [primaryRole, navigate, user?.id]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const { count } = await supabase
        .from("provider_availability")
        .select("id", { head: true, count: "exact" })
        .eq("provider_id", userId)
        .eq("active", true);
      if (!cancelled) setNeedsSetup((count ?? 0) === 0);
    })();
    return () => { cancelled = true; };
  }, [userId]);
  if (!needsSetup) return null;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="h-10 w-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center shrink-0">
        <Sparkles className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <h2 className="font-semibold text-primary">Publish your first availability</h2>
        <p className="text-sm text-muted-foreground">Patients cannot book you until you set weekly slots. Takes under a minute.</p>
      </div>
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
          <CardHeader className="flex flex-row items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <c.icon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base">{c.title}</CardTitle>
              <CardDescription className="text-xs">{c.desc}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link to={c.to}>{c.cta}</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function getCardsForRole(role: AppRole | null) {
  switch (role) {
    case "platform_admin":
      return [
        { title: "Vetting queue", desc: "Approve MDCN/SMOH/CAC credentials.", to: "/admin", cta: "Open queue", icon: ShieldCheck },
        { title: "Institutions", desc: "Hospitals, pharmacies, labs, HMOs.", to: "/admin", cta: "Manage", icon: Building2 },
        { title: "Compliance hub", desc: "NDPA, MDCN & accreditation docs.", to: "/privacy-and-terms-and-compliance", cta: "View", icon: FileText },
      ];
    case "doctor":
    case "nurse":
      return [
        { title: "My schedule", desc: "Upcoming appointments.", to: "/appointments", cta: "View schedule", icon: CalendarDays },
        { title: "Availability", desc: "Publish your weekly slots.", to: "/availability", cta: "Manage slots", icon: CalendarDays },
        { title: "My patients", desc: "Patients you've cared for.", to: "/patients", cta: "Open list", icon: Users },
      ];
    case "hospital_admin":
      return [
        { title: "Hospital workflow hub", desc: "Reception, triage, doctor, lab, pharmacy, billing.", to: "/hospital", cta: "Open hub", icon: Building2 },
        { title: "Staff & departments", desc: "Create staff accounts and send invites.", to: "/hospital-admin", cta: "Manage staff", icon: ShieldCheck },
        { title: "Appointments", desc: "Activity across your practice.", to: "/appointments", cta: "Open", icon: Stethoscope },
        { title: "Patients", desc: "Everyone under your license.", to: "/patients", cta: "Open list", icon: Users },
      ];
    case "pharmacy_admin":
      return [
        { title: "Prescription queue", desc: "Inbound e-Rx to fulfil.", to: "/dashboard", cta: "Open", icon: ClipboardList },
        { title: "Inventory", desc: "Stock, batch, expiry.", to: "/dashboard", cta: "Manage", icon: Pill },
      ];
    case "lab_admin":
      return [
        { title: "Test orders", desc: "Sample collection & results.", to: "/dashboard", cta: "Open", icon: FlaskConical },
      ];
    case "hmo_admin":
      return [
        { title: "Claims", desc: "Adjudicate incoming claims.", to: "/dashboard", cta: "Review", icon: FileText },
        { title: "Members", desc: "Enrolment & benefits.", to: "/dashboard", cta: "Manage", icon: Users },
      ];
    case "patient":
    default:
      return [
        { title: "Book a consult", desc: "Speak to a verified provider.", to: "/booking", cta: "Book now", icon: CalendarDays },
        { title: "My appointments", desc: "Upcoming and past sessions.", to: "/appointments", cta: "View", icon: CalendarDays },
        { title: "My records", desc: "NDPA-secured medical file.", to: "/records", cta: "Open records", icon: FileText },
        { title: "Compliance", desc: "Your data rights on D-Coramed.", to: "/privacy-and-terms-and-compliance", cta: "Learn more", icon: ShieldCheck },
      ];
  }
}