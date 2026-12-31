// @ts-nocheck
import { createFileRoute } from '@tanstack/react-router'
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarChart3, Receipt, Users, Wallet, Search, RefreshCw, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/_authenticated/hospital-analytics')({
  head: () => ({ meta: [{ title: "Reporting — D-Coramed" }] }),
  component: HospitalAnalytics,
});

function HospitalAnalytics() {
  const ctx = useHospital();
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [counts, setCounts] = useState({ encounters: 0, patients: 0, wallets: 0 });
  async function load() {
    if (!ctx.hospital?.id) return;
    setLoading(true);
    try {
      const hid = ctx.hospital.id;
      const [e, p, w] = await Promise.all([
        (supabase as any).from('hospital_encounters').select('id', { count: 'exact', head: true }).eq('hospital_id', hid),
        (supabase as any).from('hospital_patients').select('id', { count: 'exact', head: true }).eq('hospital_id', hid),
        (supabase as any).from('hospital_patient_wallets').select('id', { count: 'exact', head: true }).eq('hospital_id', hid),
      ]);
      setCounts({ encounters: e.count ?? 0, patients: p.count ?? 0, wallets: w.count ?? 0 });
    } catch {}
    setLoading(false);
  }
  useEffect(() => { void load(); }, [ctx.hospital?.id]);

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Reporting"
      description="Financial + operational reports."
      allowed={["hospital_admin", "platform_admin", "cashier", "reception_cashier", "billing_officer", "accountant", "receptionist", "front_desk", "hospital_staff", "nhis_officer", "nhis_billing_officer", "hospital_it", "doctor", "nurse"]}
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1"><BarChart3 className="w-4 h-4 text-[#0056D2]" /> {ctx.hospital?.name ?? "Hospital"} • Reports</div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Reporting</h1>
            <p className="text-slate-500 text-xs mt-1">Billing • Visits • Patients • Wallets — live counts from your hospital</p>
          </div>
          <div className="flex gap-2">
            <div className="relative hidden md:block"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports..." className="pl-9 w-64 h-9 rounded-full bg-slate-50 text-xs" /></div>
            <Button onClick={() => void load()} variant="outline" className="bg-white text-slate-700 border-slate-200 text-xs font-bold gap-2 rounded-full"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync</Button>
          </div>
        </div>

        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center"><Receipt className="w-3.5 h-3.5 text-[#0056D2]" /> Encounters</CardTitle></CardHeader><CardContent className="text-2xl font-black">{counts.encounters}</CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center"><Users className="w-3.5 h-3.5 text-[#0056D2]" /> Patients</CardTitle></CardHeader><CardContent className="text-2xl font-black">{counts.patients}</CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-xs font-bold text-slate-500 uppercase flex gap-1.5 items-center"><Wallet className="w-3.5 h-3.5 text-[#0056D2]" /> Wallet Txns</CardTitle></CardHeader><CardContent className="text-2xl font-black">{counts.wallets}</CardContent></Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-blue-50/50"><CardHeader className="pb-2"><CardTitle className="text-xs font-bold text-[#0056D2] uppercase flex gap-1.5 items-center"><TrendingUp className="w-3.5 h-3.5" /> Status</CardTitle></CardHeader><CardContent><Badge className="bg-[#0056D2] text-white">LIVE</Badge></CardContent></Card>
        </div>

        <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-6">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100"><p className="font-extrabold text-sm">Reports Overview</p><Badge variant="outline" className="bg-blue-50 text-[#0056D2] border-blue-100">Live Data</Badge></div>
          <p className="p-8 text-center text-xs text-slate-400 font-medium">Full charts — daily revenue, HMO vs Private, NHIA claims — come next.<br/>Counts above are already live from your hospital tables.</p>
        </CardContent></Card>
      </div>
    </HospitalPortalShell>
  );
}
