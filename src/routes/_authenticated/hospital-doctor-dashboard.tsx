import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  component: DoctorDashboard,
});

type DoctorStats = {
  totalConsultations: number;
  prescriptionsIssued: number;
  labOrdersPlaced: number;
  averageConsultationTime: number;
  activePatients: number;
  activeToday: number;
};

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  const isAuthorized = ctx.jobRole === "hospital_admin" || ctx.jobRole === "hospital_it" || ctx.jobRole === "doctor" || ctx.isOwner;

  const [stats, setStats] = useState<DoctorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [hmoAlerts, setHmoAlerts] = useState<any[]>([]);
  const [hmoTariffCounts, setHmoTariffCounts] = useState<Record<string, number>>({});
  const [encounters, setEncounters] = useState<any[]>([]);

  const loadStats = useCallback(async () => {
    if (!hospitalId || !isAuthorized) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const today = new Date(); today.setHours(0,0,0,0);

      const { data: encountersData } = await supabase.from("hospital_encounters").select("id, stage, created_at, updated_at, patients(full_name)").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(50);
      const { data: monthEncounters } = await supabase.from("hospital_encounters").select("id, created_at, updated_at").eq("hospital_id", hospitalId).gte("created_at", thirtyDaysAgo.toISOString());
      const { data: todayEncounters } = await supabase.from("hospital_encounters").select("id").eq("hospital_id", hospitalId).gte("created_at", today.toISOString());
      const { data: prescriptions } = await supabase.from("hospital_prescriptions").select("id").eq("hospital_id", hospitalId).gte("created_at", thirtyDaysAgo.toISOString());
      const { data: labOrders } = await supabase.from("hospital_diagnostic_orders").select("id").eq("hospital_id", hospitalId).eq("order_kind", "lab").gte("created_at", thirtyDaysAgo.toISOString());
      
      // RESTORED FROM YOUR OLD ANALYTIC DASHBOARD - HMO COVERAGE
      const { data: tariffData } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
      const counts: Record<string, number> = {};
      (tariffData || []).forEach((t: any) => { counts[t.hmo] = (counts[t.hmo] || 0) + 1 });
      setHmoTariffCounts(counts);

      // RESTORED - UNAVAILABLE ALERTS
      const { data: alerts } = await supabase.from("hmo_unavailable_service_requests").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(20);
      setHmoAlerts(alerts || []);
      setEncounters(encountersData || []);

      const allEncounters = monthEncounters ?? [];
      let totalTime = 0; let timeCount = 0;
      for (const enc of allEncounters) {
        const created = new Date(enc.created_at); const updated = new Date(enc.updated_at);
        totalTime += (updated.getTime() - created.getTime()) / (1000 * 60); timeCount++;
      }
      const avgTime = timeCount > 0 ? Math.round(totalTime / timeCount) : 0;
      setStats({ 
        totalConsultations: allEncounters.length, 
        prescriptionsIssued: prescriptions?.length ?? 0, 
        labOrdersPlaced: labOrders?.length ?? 0, 
        averageConsultationTime: avgTime, 
        activePatients: new Set(allEncounters.map((e:any) => e.id)).size,
        activeToday: todayEncounters?.length ?? 0
      });
    } catch (error) { console.error("VICAR Doctor Analytic Load Error:", error); } finally { setLoading(false); }
  }, [hospitalId, isAuthorized]);

  useEffect(() => { void loadStats(); }, [loadStats]);

  if (!isAuthorized) {
    return (
      <HospitalPortalShell ctx={ctx} title="Restricted Access" description="Administrative clearance required." allowed={["hospital_admin", "hospital_it", "doctor"]}>
        <Card className="rounded-3xl border-red-200 bg-red-50/50 shadow-sm max-w-lg mx-auto mt-12"><CardContent className="p-8 text-center space-y-3"><ShieldAlert className="w-12 h-12 text-red-600 mx-auto" /><h2 className="text-lg font-black">Restricted</h2><p className="text-xs">Doctor/Admin/IT only</p></CardContent></Card>
      </HospitalPortalShell>
    );
  }

  if (loading) {
    return (<HospitalPortalShell ctx={ctx} title="Doctor Analytics Dashboard" allowed={["hospital_admin", "hospital_it", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center gap-2"><Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" /> Loading VICAR Doctor Analytics...</div></HospitalPortalShell>);
  }

  const statCards = [
    { label: "Today Active", value: stats?.activeToday ?? 0, icon: Clock, color: "text-teal-700", bgColor: "bg-teal-50 border-teal-200" },
    { label: "30D Consults", value: stats?.totalConsultations ?? 0, icon: Stethoscope, color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200" },
    { label: "Prescriptions", value: stats?.prescriptionsIssued ?? 0, icon: FileText, color: "text-amber-700", bgColor: "bg-amber-50 border-amber-200" },
    { label: "Avg Time", value: `${stats?.averageConsultationTime ?? 0}m`, icon: Clock, color: "text-purple-700", bgColor: "bg-purple-50 border-purple-200" },
  ];

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station + Analytics" description="VICAR Executive metrics + HMO Service Coverage + Live Work List" allowed={["hospital_admin", "hospital_it", "doctor"]}>
      <div className="space-y-6">
        {/* HEADER - VICAR */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div><div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase mb-1"><Building2 className="w-4 h-4" /> {hospitalName} • Doctor • {Object.keys(hmoTariffCounts).length} HMOs • {Object.values(hmoTariffCounts).reduce((a,b)=>a+b,0)} Services Covered</div><h1 className="text-2xl font-black">Doctor Work Station + Analytics</h1><p className="text-teal-100 text-xs mt-1">Restored analytic dashboard merged with live work station - All VICAR data</p></div>
          <Button onClick={loadStats} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh VICAR</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => { const Icon = card.icon; return (<Card key={card.label} className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-xs font-bold text-slate-500 uppercase">{card.label}</CardTitle><div className={`grid h-10 w-10 place-items-center rounded-xl border ${card.bgColor}`}><Icon className={`h-5 w-5 ${card.color}`} /></div></CardHeader><CardContent><p className="text-3xl font-black text-slate-900 mt-1">{card.value}</p></CardContent></Card>); })}
        </div>

        {/* RESTORED - HMO COVERAGE FROM YOUR OLD ANALYTIC FILE */}
        <Card className="rounded-2xl border-purple-200 shadow-sm bg-white">
          <CardHeader className="border-b pb-3"><CardTitle className="text-sm font-black flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600" /> HMO Service Coverage (Doctor View - No Prices) - RESTORED</CardTitle></CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(hmoTariffCounts).sort((a,b)=>b[1]-a[1]).map(([hmo,count]) => (
                <div key={hmo} className="p-3 rounded-xl border bg-purple-50/50 border-purple-200 text-xs"><p className="font-black text-purple-900">{hmo}</p><p className="text-[11px] text-slate-600">{count} services covered</p><Badge className="mt-1 bg-emerald-600 text-white text-[10px]">Doctor sees: COVERED</Badge></div>
              ))}
              {Object.keys(hmoTariffCounts).length === 0 && <p className="text-xs text-slate-400 col-span-4">No tariffs uploaded yet. Go to HMO Tariffs page - VICAR.</p>}
            </div>
          </CardContent>
        </Card>

        {/* RESTORED - UNAVAILABLE ALERTS */}
        <Card className="rounded-2xl border-amber-200 shadow-sm bg-white">
          <CardHeader className="border-b pb-3"><CardTitle className="text-sm font-black flex items-center gap-2 text-amber-800"><AlertTriangle className="w-4 h-4" /> Unavailable Service Alerts Raised by Doctors ({hmoAlerts.length}) - RESTORED</CardTitle></CardHeader>
          <CardContent className="p-4 space-y-3">
            {hmoAlerts.length === 0 ? <p className="text-xs text-slate-400 text-center py-6">No alerts. When doctor orders service not in HMO tariff, it appears here.</p> :
              hmoAlerts.map((alert) => (
                <div key={alert.id} className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex justify-between items-start gap-4">
                  <div><p className="text-sm font-black">{alert.service_name} <span className="font-normal text-slate-600">for {alert.hmo_name}</span></p><p className="text-xs text-slate-600 mt-1">{alert.reason}</p><p className="text-[11px] text-slate-400 mt-1">{new Date(alert.created_at).toLocaleString()} • {alert.status}</p></div>
                  <Badge className={alert.status === 'pending' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'}>{alert.status.toUpperCase()}</Badge>
                </div>
              ))
            }
          </CardContent>
        </Card>

        {/* NEW - LIVE WORK LIST */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="border-b"><CardTitle className="text-sm font-black">Live Work List - VICAR ({encounters.length})</CardTitle></CardHeader>
          <CardContent className="p-0">
            {encounters.length === 0 ? <p className="p-6 text-xs text-slate-400 text-center">No encounters - create in Hospital Reception</p> :
              <div className="divide-y">{encounters.map((enc:any)=>(<div key={enc.id} className="p-3 flex justify-between"><span className="text-sm font-bold">{enc.patients?.full_name || enc.patient_id.slice(0,8)}</span><Badge variant="outline" className="text-[10px]">{enc.stage}</Badge></div>))}</div>
            }
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white"><CardHeader className="border-b pb-3"><CardTitle className="text-sm font-extrabold">30-Day Summary - VICAR</CardTitle></CardHeader><CardContent className="p-6 space-y-4 text-xs"><div className="flex justify-between py-2 border-b"><span>Total Consultations</span><span className="font-black">{stats?.totalConsultations ?? 0}</span></div><div className="flex justify-between py-2 border-b"><span>Unique Patients</span><span className="font-black">{stats?.activePatients ?? 0}</span></div><div className="flex justify-between py-2 border-b"><span>Prescriptions</span><span className="font-black">{stats?.prescriptionsIssued ?? 0}</span></div><div className="flex justify-between py-2 border-b"><span>Lab Orders</span><span className="font-black">{stats?.labOrdersPlaced ?? 0}</span></div><div className="flex justify-between pt-2"><span>Avg Time</span><span className="font-black text-teal-800">{stats?.averageConsultationTime ?? 0} min</span></div></CardContent></Card>
      </div>
    </HospitalPortalShell>
  );
}
