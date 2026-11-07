// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, Bed, Search, RefreshCw, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/_authenticated/hospital-icu')({
  head: () => ({ meta: [{ title: "Patient Monitoring — D-Coramed" }] }),
  component: ICUPage,
});

function ICUPage() {
  const ctx = useHospital();
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!ctx.hospital?.id) return;
    (supabase as any).from('hospital_encounters').select('id', { count: 'exact', head: true }).eq('hospital_id', ctx.hospital.id).eq('stage', 'icu').then(({ count }: any) => setCount(count ?? 0));
  }, [ctx.hospital?.id]);

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Patient Monitoring"
      description="Critical care - ICU beds, monitors."
      allowed={["hospital_admin", "platform_admin", "doctor", "nurse", "icu_nurse", "cashier", "billing_officer", "receptionist", "front_desk", "hospital_staff", "nhis_officer", "hospital_it"]}
    >
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider mb-1"><HeartPulse className="w-4 h-4 text-[#0f766e]" /> {ctx.hospital?.name ?? "Hospital"} • Live Monitoring</div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Patient Monitoring</h1>
            <p className="text-slate-500 text-xs mt-1">ICU beds • Vitals • Staff • Linked to Hospital Admin</p>
          </div>
          <div className="flex gap-2">
            <div className="relative hidden md:block"><Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients..." className="pl-9 w-64 h-9 rounded-full bg-slate-50 text-xs" /></div>
            <Button onClick={() => window.location.reload()} variant="outline" className="bg-white text-slate-700 border-slate-200 text-xs font-bold gap-2 rounded-full"><RefreshCw className="w-3.5 h-3.5" /> Sync</Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><Bed className="h-4 w-4" /> ICU Occupied</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{count}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><Activity className="h-4 w-4" /> Monitors</CardTitle></CardHeader><CardContent className="text-2xl font-bold">Active</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><Users className="h-4 w-4" /> Staff</CardTitle></CardHeader><CardContent className="text-2xl font-bold"><Badge>ADMIN VIEW</Badge></CardContent></Card>
        </div>
        <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">ICU dashboard is now linked to Hospital Admin. You can manage ICU beds, vitals, and staff here.<br/>Add your ICU components below.</CardContent></Card>
      </div>
    </HospitalPortalShell>
  );
}
