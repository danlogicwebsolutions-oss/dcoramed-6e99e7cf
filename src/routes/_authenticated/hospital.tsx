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
import { isInsuranceDesk } from "@/lib/hospital-payer-access";
import {
  Building2, Loader2, ShieldCheck, Wallet, ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital")({
  head: () => ({
    meta: [
      { title: "Hospital Admin Hub — D-Coramed" },
      { name: "description", content: "Hospital Admin and Payroll only" },
    ],
  }),
  component: HospitalHub,
});

// ONLY HOSPITAL ADMIN + PAYROLL - HOSPITAL CORE MODULE REMOVED
const PORTALS = [
  { to: "/hospital-admin", label: "Hospital Admin", icon: ShieldCheck, blurb: "Departments, staff accounts, invites, role permissions, announcements", cat: "Admin" },
  { to: "/hospital-payroll", label: "Payroll / HR", icon: Wallet, blurb: "Staff payroll, PAYE, pension, deductions, payslips, HR", cat: "Finance" },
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
    let q = supabase.from("hospital_encounters").select("stage, payer_type").eq("hospital_id", hospitalId).eq("status", "open");
    if (isInsuranceDesk(ctx.jobRole)) q = q.in("payer_type", ["nhis", "hmo"]);
    const { data } = await q;
    const next: Record<string, number> = {};
    for (const row of data ?? []) next[row.stage] = (next[row.stage] ?? 0) + 1;
    setCounts(next);
    setNhisQueues({ triage: (data ?? []).filter((r) => r.payer_type === "nhis" && r.stage === "triage").length, billing: (data ?? []).filter((r) => r.payer_type === "nhis" && r.stage === "billing").length });
    if (ctx.jobRole === "hospital_admin") {
      const { data: inv } = await supabase.from("hospital_invoices").select("payer_type, amount_paid_kobo").eq("hospital_id", hospitalId).eq("status", "paid");
      setRevenue({ nhis: (inv ?? []).filter((i) => i.payer_type === "nhis").reduce((s, i) => s + i.amount_paid_kobo, 0), private: (inv ?? []).filter((i) => i.payer_type === "private").reduce((s, i) => s + i.amount_paid_kobo, 0) });
    }
  }, [hospitalId, ctx.jobRole]);

  useEffect(() => { void loadCounts(); }, [loadCounts]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`hospital-display-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void loadCounts()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void loadCounts()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, loadCounts]);

  async function createHospital(e: React.FormEvent) {
    e.preventDefault(); if (!user) return; setSaving(true);
    const { error } = await supabase.from("hospitals").insert({ owner_user_id: user.id, name: name.trim(), address: address.trim() || null, phone: phone.trim() || null, email: user.email ?? null, mrn_prefix: (prefix.trim() || "MRN").toUpperCase().slice(0, 8), });
    setSaving(false); if (error) { toast.error(error.message); return; } toast.success("Hospital created."); await ctx.refresh();
  }

  if (ctx.loading) return (<div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>);
  if (!ctx.hospital) {
    const mayCreate = hasRole("platform_admin");
    return (<div className="mx-auto max-w-2xl px-4 py-12"><h1 className="text-2xl font-bold">Hospital admin hub</h1>{mayCreate ? (<Card className="mt-6"><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> Set up your hospital</CardTitle></CardHeader><CardContent><form className="space-y-4" onSubmit={createHospital}><div className="space-y-2"><Label>Hospital name</Label><Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vicar Specialist Hospital" /></div><div className="space-y-2"><Label>Address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div><div className="space-y-2"><Label>Prefix</Label><Input value={prefix} onChange={(e) => setPrefix(e.target.value)} /></div></div><Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create hospital</Button></form></CardContent></Card>) : (<Card className="mt-6"><CardHeader><CardTitle>No hospital linked</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">Ask admin to invite you.</CardContent></Card>)}</div>);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Hospital Admin Hub - VICAR Specialist Hospital - 2 Modules</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{ctx.hospital.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as {ctx.jobRole ? JOB_ROLE_LABEL[ctx.jobRole] : "staff"} · <Badge className="bg-purple-600 text-white ml-2">2 MODULES ACTIVE - ADMIN ONLY</Badge></p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{STAGES.map((stage: Stage, idx) => { const tones = ["bg-blue-500/10","bg-purple-600/10","bg-amber-500/10","bg-purple-500/10",]; return (<div key={stage} className={`rounded-xl p-4 ${tones[idx % tones.length]}`}><p className="text-2xl font-extrabold">{counts[stage] ?? 0}</p><p className="mt-1 text-xs font-semibold">{STAGE_LABEL[stage]}</p></div>); })}</section>

      {ctx.jobRole === "hospital_admin" && <section className="mt-5 grid gap-4 sm:grid-cols-4">{[{ label: "Doctor review queue", value: counts.review ?? 0 }, { label: "Pharmacy pending", value: counts.pharmacy ?? 0 }, { label: "NHIS collected", value: `₦${(revenue.nhis / 100).toLocaleString()}` }, { label: "Private revenue", value: `₦${(revenue.private / 100).toLocaleString()}` }].map((s) => <div key={s.label} className="border-b border-border py-4"><p className="text-sm text-muted-foreground">{s.label}</p><p className="mt-2 text-2xl font-semibold text-primary">{s.value}</p></div>)}</section>}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        {PORTALS.map((p) => (
          <Card key={p.to} className="hover:shadow-md transition border-purple-600 border-2 bg-gradient-to-br from-purple-100 to-purple-100 dark:from-purple-800/30 dark:to-purple-800/30 hover:border-purple-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[15px]">
                <p.icon className="h-5 w-5 text-purple-600" /> 
                {p.label} 
                <Badge variant="outline" className="ml-auto text-[10px] bg-purple-600 text-white border-purple-600">{p.cat}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{p.blurb}</p>
              <Button asChild size="sm" className="rounded-full bg-purple-600 hover:bg-purple-800 text-white">
                <Link to={p.to as any}>Open {p.label} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
