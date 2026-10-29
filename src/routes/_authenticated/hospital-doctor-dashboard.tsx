import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, User, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  component: DoctorDashboard,
});

type Encounter = {
  id: string;
  patient_id: string;
  stage: string;
  created_at: string;
  patients?: { full_name: string; hmo_name?: string };
};

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  
  const [stats, setStats] = useState({ totalConsultations: 0, prescriptionsIssued: 0, labOrdersPlaced: 0, activeToday: 0 });
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!hospitalId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const today = new Date();
      today.setHours(0,0,0,0);

      // VICAR data - all from same hospital_id
      const { data: allEncounters } = await supabase
        .from("hospital_encounters")
        .select("id, patient_id, stage, created_at, patients(full_name)")
        .eq("hospital_id", hospitalId)
        .order("created_at", { ascending: false })
        .limit(50);

      const { data: monthEncounters } = await supabase
        .from("hospital_encounters")
        .select("id")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: prescriptions } = await supabase
        .from("hospital_prescriptions")
        .select("id")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: labOrders } = await supabase
        .from("hospital_diagnostic_orders")
        .select("id")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: todayEncounters } = await supabase
        .from("hospital_encounters")
        .select("id")
        .eq("hospital_id", hospitalId)
        .gte("created_at", today.toISOString());

      setEncounters((allEncounters as any) || []);
      setStats({
        totalConsultations: monthEncounters?.length ?? 0,
        prescriptionsIssued: prescriptions?.length ?? 0,
        labOrdersPlaced: labOrders?.length ?? 0,
        activeToday: todayEncounters?.length ?? 0,
      });
    } catch (e) {
      console.error("VICAR Doctor Load Error:", e);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => { void loadData(); }, [loadData]);

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "hospital_it", "doctor"]}>
        <div className="flex min-h-[50vh] items-center justify-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" />
          <span className="text-sm">Loading VICAR data...</span>
        </div>
      </HospitalPortalShell>
    );
  }

  if (!hospitalId) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "hospital_it", "doctor"]}>
        <Card className="max-w-lg mx-auto mt-12"><CardContent className="p-8 text-center">No hospital linked. Contact admin - vicarclinic@gmail.com</CardContent></Card>
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Work Station" description={`Clinical consultations • ${hospitalName}`} allowed={["hospital_admin", "hospital_it", "doctor"]}>
      <div className="space-y-6">
        {/* Header - VICAR Brand */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-4 h-4" /> {hospitalName} • VICAR • Doctor Station
            </div>
            <h1 className="text-2xl font-black mt-1">Doctor Work Station</h1>
            <p className="text-teal-100 text-xs mt-1">All VICAR patients • {hospitalId.slice(0,8)}...</p>
          </div>
          <Button onClick={loadData} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh VICAR Data
          </Button>
        </div>

        {/* Stats - Restored VICAR Data */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase">Today Active</CardTitle>
              <div className="h-9 w-9 grid place-items-center rounded-xl bg-teal-50 border border-teal-200"><Clock className="h-5 w-5 text-teal-700"/></div>
            </CardHeader>
            <CardContent><p className="text-3xl font-black">{stats.activeToday}</p><p className="text-[11px] text-slate-500 mt-1">Encounters today</p></CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase">30D Consults</CardTitle>
              <div className="h-9 w-9 grid place-items-center rounded-xl bg-emerald-50 border border-emerald-200"><Stethoscope className="h-5 w-5 text-emerald-700"/></div>
            </CardHeader>
            <CardContent><p className="text-3xl font-black">{stats.totalConsultations}</p><p className="text-[11px] text-slate-500 mt-1">Total consultations</p></CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase">Prescriptions</CardTitle>
              <div className="h-9 w-9 grid place-items-center rounded-xl bg-amber-50 border border-amber-200"><FileText className="h-5 w-5 text-amber-700"/></div>
            </CardHeader>
            <CardContent><p className="text-3xl font-black">{stats.prescriptionsIssued}</p><p className="text-[11px] text-slate-500 mt-1">30 days</p></CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase">Lab Orders</CardTitle>
              <div className="h-9 w-9 grid place-items-center rounded-xl bg-purple-50 border border-purple-200"><Activity className="h-5 w-5 text-purple-700"/></div>
            </CardHeader>
            <CardContent><p className="text-3xl font-black">{stats.labOrdersPlaced}</p><p className="text-[11px] text-slate-500 mt-1">30 days</p></CardContent>
          </Card>
        </div>

        {/* Work List - Restored */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="border-b pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-black flex items-center gap-2"><User className="w-4 h-4"/> Recent Encounters - VICAR ({encounters.length})</CardTitle>
            <Badge className="bg-emerald-600 text-white text-[10px]"><CheckCircle2 className="w-3 h-3 mr-1"/>LIVE DATA</Badge>
          </CardHeader>
          <CardContent className="p-0">
            {encounters.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No encounters yet for {hospitalName}. Create one in Hospital Reception.</div>
            ) : (
              <div className="divide-y">
                {encounters.map((enc) => (
                  <div key={enc.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                    <div>
                      <p className="text-sm font-bold">{(enc as any).patients?.full_name || `Patient ${enc.patient_id.slice(0,8)}`}</p>
                      <p className="text-[11px] text-slate-500">{new Date(enc.created_at).toLocaleString()} • Stage: {enc.stage}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px]">{enc.stage.toUpperCase()}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
