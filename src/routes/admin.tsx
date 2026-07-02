import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EmergencyBanner } from "@/components/emergency-banner";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, ExternalLink, CheckCircle2, Building2, Stethoscope, Percent } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console — Polycare Platform (Dan Logic Web Solutions)" },
      { name: "description", content: "Provider vetting queue, MDCN verification, Paystack subaccount activation, and global commission controller for the Polycare marketplace." },
    ],
  }),
  component: Admin,
});

function Admin() {
  const [pending, setPending] = useState<any[]>([]);
  const [active, setActive] = useState<any[]>([]);
  const [commission, setCommission] = useState(20);
  const [settingsId, setSettingsId] = useState<string | null>(null);

  async function load() {
    const { data: prov } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
    setPending((prov ?? []).filter(p => p.verification_status === "pending"));
    setActive((prov ?? []).filter(p => p.verification_status === "active"));
    const { data: settings } = await supabase.from("system_settings").select("*").limit(1).maybeSingle();
    if (settings) { setCommission(settings.platform_commission_percent); setSettingsId(settings.id); }
  }
  useEffect(() => { load(); }, []);

  async function approve(p: any) {
    // Simulated Paystack subaccount creation
    const subacct = `ACCT_${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    const { error } = await supabase.from("providers").update({
      verification_status: "active",
      paystack_subaccount_code: subacct,
    }).eq("id", p.id);
    if (error) return toast.error(error.message);
    toast.success(`Provider approved. Paystack subaccount ${subacct} provisioned (simulated).`);
    load();
  }

  async function updateCommission(v: number) {
    setCommission(v);
    if (!settingsId) return;
    await supabase.from("system_settings").update({
      platform_commission_percent: v, updated_at: new Date().toISOString(),
    }).eq("id", settingsId);
  }

  return (
    <div className="min-h-screen bg-background">
      <EmergencyBanner />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-primary tracking-tight">Administrator Command Console</h1>
          <p className="text-muted-foreground mt-2">Dan Logic Web Solutions · Platform Operations</p>
        </div>

        {/* Commission slider */}
        <div className="bg-card rounded-2xl border border-border shadow-soft p-6">
          <div className="flex items-center gap-2 mb-4">
            <Percent className="h-5 w-5 text-accent" />
            <h2 className="font-semibold text-primary">Global Commission Controller</h2>
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold text-primary">{commission}%</div>
            <div className="text-xs text-muted-foreground mt-1">Platform commission on every booking</div>
          </div>
          <div className="mt-6 max-w-lg mx-auto">
            <Slider value={[commission]} min={5} max={40} step={1}
                    onValueChange={(v) => updateCommission(v[0])} />
            <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>5%</span><span>40%</span></div>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-4">
            Changes save immediately and update the patient checkout calculator globally.
          </p>
        </div>

        {/* Vetting queue */}
        <div className="bg-card rounded-2xl border border-border shadow-soft p-6">
          <h2 className="font-semibold text-primary mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" /> Provider Vetting Queue
            <Badge variant="secondary">{pending.length} pending</Badge>
          </h2>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending applications.</p>
          ) : (
            <div className="space-y-3">
              {pending.map((p) => <ProviderRow key={p.id} p={p} onApprove={() => approve(p)} />)}
            </div>
          )}
        </div>

        {/* Active providers */}
        <div className="bg-card rounded-2xl border border-border shadow-soft p-6">
          <h2 className="font-semibold text-primary mb-4">Active Providers <Badge className="bg-accent text-accent-foreground">{active.length}</Badge></h2>
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active providers yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {active.map((p) => (
                <div key={p.id} className="rounded-xl border border-border p-4 text-sm">
                  <div className="flex items-center gap-2">
                    {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-accent" /> : <Stethoscope className="h-4 w-4 text-accent" />}
                    <span className="font-semibold text-primary">{p.full_name}</span>
                    <CheckCircle2 className="h-4 w-4 text-accent ml-auto" />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Paystack: {p.paystack_subaccount_code}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ProviderRow({ p, onApprove }: { p: any; onApprove: () => void }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <div className="flex items-center gap-2">
            {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-accent" /> : <Stethoscope className="h-4 w-4 text-accent" />}
            <span className="font-semibold text-primary">{p.full_name}</span>
            <Badge variant="outline">{p.provider_type === "hospital_facility" ? "Hospital" : "Doctor"}</Badge>
          </div>
          <div className="text-xs text-muted-foreground mt-1">{p.email}</div>
          <div className="text-xs mt-2 grid grid-cols-2 gap-x-6 gap-y-0.5">
            {p.mdcn_folio && <div><span className="text-muted-foreground">MDCN:</span> {p.mdcn_folio}</div>}
            {p.smoh_license_number && <div><span className="text-muted-foreground">SMOH:</span> {p.smoh_license_number}</div>}
            {p.cac_rc_number && <div><span className="text-muted-foreground">CAC RC:</span> {p.cac_rc_number}</div>}
            {p.medical_director_name && <div><span className="text-muted-foreground">Med. Director:</span> {p.medical_director_name}</div>}
            <div><span className="text-muted-foreground">Bank:</span> {p.bank_name ?? p.bank_code}</div>
            <div><span className="text-muted-foreground">Account:</span> {p.nuban_account_number}</div>
          </div>
        </div>
        <div className="flex flex-col gap-2 min-w-[200px]">
          <a href="https://portal.mdcn.gov.ng" target="_blank" rel="noreferrer"
             className="inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary">
            <ExternalLink className="h-3.5 w-3.5" /> Check MDCN Portal
          </a>
          <Button size="sm" onClick={onApprove}>
            <CheckCircle2 className="h-4 w-4" /> Approve & Activate
          </Button>
        </div>
      </div>
    </div>
  );
}