import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGES, STAGE_LABEL, JOB_ROLE_LABEL, type Stage } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { canAccessHospitalStation } from "@/lib/hospital-access";
import { isInsuranceDesk } from "@/lib/hospital-payer-access";
import {
  Building2, Loader2, ClipboardList, Stethoscope, HeartPulse, Pill, ShieldCheck, ArrowRight, FlaskConical,
  Boxes, Calculator, Users, BedDouble, Activity, Scissors, Baby, Cross, Droplets, Sparkles, Factory,
  Truck, Wrench, Paintbrush, Microscope, Scan, Utensils, Shirt, Video, Store, Package, BarChart3, FileText
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital")({
  head: () => ({
    meta: [
      { title: "Hospital Workflow Hub — D-Coramed" },
      { name: "description", content: "Run your hospital end to end on D-Coramed: reception, triage, doctor, diagnostics, pharmacy and billing in one connected workflow." },
      { property: "og:title", content: "Hospital Workflow Hub — D-Coramed" },
      { property: "og:description", content: "Reception, triage, doctor, diagnostics, pharmacy and billing in one connected hospital workflow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalHub,
});

// 39 MODULES - ALL WILL SHOW FOR VICARE HOSPITAL
const PORTALS = [
  { to: "/hospital-modules", label: "Hospital modules", icon: Boxes, blurb: "Patient care, diagnostics, supplies and hospital operations", cat: "Core" },
  { to: "/hospital-admin", label: "Hospital admin", icon: ShieldCheck, blurb: "Departments, staff accounts and invites", cat: "Core" },
  { to: "/hospital-reception", label: "Reception & billing", icon: ClipboardList, blurb: "Register patients, open visits, raise invoices", cat: "Core" },
  { to: "/hospital-it", label: "IT & System", icon: Wrench, blurb: "Devices, users, system health", cat: "Core" },
  { to: "/hospital-it-dashboard", label: "IT Dashboard", icon: Wrench, blurb: "System health overview", cat: "Core" },
  { to: "/hospital-biomedical", label: "Biomedical", icon: Wrench, blurb: "Biomedical equipment & maintenance", cat: "Core" },
  { to: "/hospital-branding", label: "Portal branding", icon: Paintbrush, blurb: "Your hospital name, contacts and logo on every screen", cat: "Core" },
  { to: "/system-status", label: "System Status", icon: Activity, blurb: "Health, services, storage", cat: "Core" },

  { to: "/hospital-doctor", label: "Doctor Workstation", icon: Stethoscope, blurb: "Consult, order tests, review results, prescribe", cat: "Clinical" },
  { to: "/hospital-nurse", label: "Nurse / triage", icon: HeartPulse, blurb: "Record vitals and send patients to the doctor", cat: "Clinical" },
  { to: "/hospital-wards", label: "Wards 87 Beds", icon: BedDouble, blurb: "Admissions, beds, 87 Beds management", cat: "Clinical" },
  { to: "/hospital-icu", label: "ICU Command", icon: Activity, blurb: "Critical care beds & monitoring", cat: "Clinical" },
  { to: "/hospital-surgical-ot", label: "Surgical OT WHO", icon: Scissors, blurb: "Operations, OT scheduling, WHO checklist", cat: "Clinical" },
  { to: "/hospital-maternity", label: "Maternity / L&D", icon: Baby, blurb: "Labour, delivery, newborn", cat: "Clinical" },
  { to: "/hospital-er", label: "ER / Emergency", icon: Cross, blurb: "Emergency cases, triage", cat: "Clinical" },
  { to: "/hospital-admissions", label: "Admissions", icon: Users, blurb: "Admissions desk", cat: "Clinical" },
  { to: "/hospital-care", label: "Care Plans", icon: HeartPulse, blurb: "Nursing care plans", cat: "Clinical" },
  { to: "/hospital-injections", label: "Injection & IV", icon: Pill, blurb: "Injection room & IV therapy", cat: "Clinical" },
  { to: "/hospital-oxygen", label: "Oxygen Therapy", icon: Activity, blurb: "Oxygen, gas, cylinders", cat: "Clinical" },

  { to: "/hospital-lab", label: "Laboratory", icon: FlaskConical, blurb: "Tests, samples, results", cat: "Diagnostics" },
  { to: "/hospital-diagnostics", label: "Lab & radiology", icon: Microscope, blurb: "Accept requests, publish results to the doctor", cat: "Diagnostics" },
  { to: "/hospital-radiology", label: "Radiology PACS", icon: Scan, blurb: "X-ray, scan, ultrasound, PACS", cat: "Diagnostics" },
  { to: "/hospital-blood-bank", label: "Blood Bank ISBT", icon: Droplets, blurb: "Blood inventory, ISBT labels, cross-match", cat: "Diagnostics" },
  { to: "/hospital-cssd", label: "CSSD", icon: Sparkles, blurb: "Sterilization, autoclave, packs", cat: "Diagnostics" },
  { to: "/hospital-equipment", label: "Equipment", icon: Factory, blurb: "Medical equipment inventory", cat: "Diagnostics" },
  { to: "/hospital-ambulance", label: "Ambulance", icon: Truck, blurb: "Ambulance & emergency transport", cat: "Diagnostics" },

  { to: "/hospital-pharmacy", label: "Pharmacy", icon: Pill, blurb: "Dispense prescriptions and close the visit", cat: "Support" },
  { to: "/hospital-pos", label: "Pharmacy POS", icon: Pill, blurb: "Dispensing, sales, POS", cat: "Support" },
  { to: "/hospital-inventory", label: "Drug store & inventory", icon: Boxes, blurb: "Drugs, prices, stock in and stock out", cat: "Support" },
  { to: "/hospital-kitchen", label: "Kitchen / Dietary", icon: Utensils, blurb: "Meals, nutrition, diet plans", cat: "Support" },
  { to: "/hospital-laundry", label: "Laundry", icon: Shirt, blurb: "Linen, laundry, washing", cat: "Support" },
  { to: "/hospital-telemedicine", label: "Telemedicine", icon: Video, blurb: "Virtual care, video consults", cat: "Support" },

  { to: "/hospital-billing", label: "Cashier & NHIS vetting", icon: Calculator, blurb: "Pay-before-release queue, co-pays and pre-authorization", cat: "Finance" },
  { to: "/hospital-accounts", label: "Accounts & finance", icon: FileText, blurb: "Income, collections, debts and stock valuation", cat: "Finance" },
  { to: "/hospital-wholesale", label: "Wholesale", icon: Store, blurb: "Wholesale store & bulk sales", cat: "Finance" },
  { to: "/hospital-payroll", label: "Payroll / HR", icon: Users, blurb: "Staff, payroll, HR", cat: "Finance" },
  { to: "/hospital-analytics", label: "Analytics", icon: BarChart3, blurb: "Reports, analytics, dashboards", cat: "Finance" },
  { to: "/hospital-records", label: "Medical Records", icon: FileText, blurb: "Files, archives, MR", cat: "Finance" },
  { to: "/hospital-hr", label: "HR & Payroll", icon: Users, blurb: "HR management", cat: "Finance" },
] as const;

function HospitalHub() {
  const { user, hasRole } = useAuth();
  const ctx = useHospital();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [revenue, setRevenue] = useState({ nhis: 0, private: 0 });
  const [nhisQueues, setNhisQueues] = useState({ triage: 0, billing: 0 });
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [prefix, setPrefix] = useState("MRN");
  const [saving, setSaving] = useState(false);

  const hospitalId = ctx.hospital?.id ?? null;

  const loadCounts = useCallback(async () => {
    if (!hospitalId) return;
    let encounterQuery = supabase.from("hospital_encounters").select("stage, payer_type").eq("hospital_id", hospitalId).eq("status", "open");
    if (isInsuranceDesk(ctx.jobRole)) encounterQuery = encounterQuery.in("payer_type", ["nhis", "hmo"]);
    const { data } = await encounterQuery;
    const next: Record<string, number> = {};
    for (const row of data ?? []) next[row.stage] = (next[row.stage] ?? 0) + 1;
    setCounts(next);
    setNhisQueues({ triage: (data ?? []).filter((row) => row.payer_type === "nhis" && row.stage === "triage").length, billing: (data ?? []).filter((row) => row.payer_type === "nhis" && row.stage === "billing").length });
    if (ctx.jobRole === "hospital_admin") {
      const { data: invoices } = await supabase.from("hospital_invoices").select("payer_type, amount_paid_kobo").eq("hospital_id", hospitalId).eq("status", "paid");
      setRevenue({ nhis: (invoices ?? []).filter((i) => i.payer_type === "nhis").reduce((s, i) => s + i.amount_paid_kobo, 0), private: (invoices ?? []).filter((i) => i.payer_type === "private").reduce((s, i) => s + i.amount_paid_kobo, 0) });
    }
  }, [hospitalId, ctx.jobRole]);

  useEffect(() => { void loadCounts(); }, [loadCounts]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`hospital-display-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void loadCounts()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void loadCounts()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, loadCounts]);

  async function createHospital(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("hospitals").insert({ owner_user_id: user.id, name: name.trim(), address: address.trim() || null, phone: phone.trim() || null, email: user.email ?? null, mrn_prefix: (prefix.trim() || "MRN").toUpperCase().slice(0, 8), });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Hospital created. You can now add departments and staff.");
    await ctx.refresh();
  }

  if (ctx.loading) {
    return (<div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>);
  }

  if (!ctx.hospital) {
    const mayCreate = hasRole("platform_admin");
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Hospital workflow hub</h1>
        {mayCreate ? (
          <Card className="mt-6"><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> Set up your hospital</CardTitle></CardHeader><CardContent><form className="space-y-4" onSubmit={createHospital}><div className="space-y-2"><Label htmlFor="h-name">Hospital name</Label><Input id="h-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Coramed Specialist Hospital" /></div><div className="space-y-2"><Label htmlFor="h-address">Address</Label><Input id="h-address" value={address} onChange={(e) => setAddress(e.target.value)} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="h-phone">Phone</Label><Input id="h-phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="h-prefix">Record number prefix</Label><Input id="h-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} /></div></div><Button type="submit" disabled={saving || !name.trim()}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create hospital</Button></form></CardContent></Card>
        ) : (<Card className="mt-6"><CardHeader><CardTitle>No hospital linked to your account</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">Ask your hospital administrator to invite you as staff. Once your invite is accepted, your department workspace appears here.</CardContent></Card>)}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Hospital workflow - VICAR Specialist Hospital - 39 Modules OPEN</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{ctx.hospital.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as {ctx.jobRole ? JOB_ROLE_LABEL[ctx.jobRole] : "staff"} · record numbers use the {ctx.hospital.mrn_prefix} prefix · <Badge className="bg-green-600 text-white ml-2">39 MODULES ACTIVE</Badge></p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {STAGES.map((stage: Stage, idx) => {
          const tones = ["bg-blue-500/10 text-blue-700 dark:text-blue-300","bg-emerald-500/10 text-emerald-700 dark:text-emerald-300","bg-amber-500/10 text-amber-700 dark:text-amber-300","bg-purple-500/10 text-purple-700 dark:text-purple-300",];
          return (<div key={stage} className={`rounded-xl p-4 ${tones[idx % tones.length]}`}><p className="text-2xl font-extrabold">{counts[stage] ?? 0}</p><p className="mt-1 text-xs font-semibold">{STAGE_LABEL[stage]}</p></div>);
        })}
      </section>

      {ctx.jobRole === "hospital_admin" && <section className="mt-5 grid gap-4 sm:grid-cols-4">{[{ label: "Doctor review queue", value: counts.review ?? 0 }, { label: "Pharmacy pending", value: counts.pharmacy ?? 0 }, { label: "NHIS collected", value: `₦${(revenue.nhis / 100).toLocaleString()}` }, { label: "Private revenue", value: `₦${(revenue.private / 100).toLocaleString()}` }].map((s) => <div key={s.label} className="border-b border-border py-4"><p className="text-sm text-muted-foreground">{s.label}</p><p className="mt-2 text-2xl font-semibold text-primary">{s.value}</p></div>)}</section>}
      {ctx.jobRole === "hospital_admin" ? <section className="mt-4 grid gap-4 sm:grid-cols-2"><div className="border-b border-border py-4"><p className="text-sm text-muted-foreground">NHIS front desk / triage queue</p><p className="mt-2 text-2xl font-semibold text-primary">{nhisQueues.triage}</p><Button asChild variant="outline" size="sm" className="mt-2"><Link to="/hospital-reception"><ClipboardList className="h-4 w-4" />NHIS desk</Link></Button></div><div className="border-b border-border py-4"><p className="text-sm text-muted-foreground">NHIS billing visits pending</p><p className="mt-2 text-2xl font-semibold text-primary">{nhisQueues.billing}</p><Button asChild variant="outline" size="sm" className="mt-2"><Link to="/hospital-billing" search={{ tab: "nhis" } as any}><Calculator className="h-4 w-4" />NHIS billing</Link></Button></div></section> : null}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PORTALS.map((p) => (
          <Card key={p.to + p.label} className="hover:border-primary/50 hover:shadow-md transition">
            <CardHeader><CardTitle className="flex items-center gap-2 text-[15px]"><p.icon className="h-5 w-5 text-primary" /> {isInsuranceDesk(ctx.jobRole) && p.to === "/hospital-reception" ? "NHIS / HMO front desk" : p.label} <Badge variant="outline" className="ml-auto text-[10px]">{p.cat}</Badge></CardTitle></CardHeader>
            <CardContent className="space-y-4"><p className="text-sm text-muted-foreground">{p.blurb}</p><Button asChild variant="outline" size="sm" className="rounded-full"><Link to={p.to as any}>Open <ArrowRight className="h-4 w-4" /></Link></Button></CardContent>
          </Card>
        ))}
      </section>

      <p className="mt-8 text-xs text-muted-foreground"><Badge variant="outline" className="mr-2">Workflow</Badge>Reception → triage → doctor → lab & radiology → doctor review → pharmacy → billing → completed. | 39 Modules Active for VICAR.</p>
    </div>
  );
}  
