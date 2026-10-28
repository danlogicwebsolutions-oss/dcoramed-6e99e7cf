// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Clock, Building2, RefreshCw, ShieldAlert } from "lucide-react";
import { DoctorOverview } from "@/components/doctor-overview";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  head: () => ({
    meta: [
      { title: "Doctor Dashboard — D-Coramed" },
      { name: "description", content: "Executive administrative performance view for physician consultations." },
      { property: "og:title", content: "Hospital Doctor Dashboard — D-Coramed" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: DoctorDashboard,
});

type DoctorStats = {
  totalConsultations: number;
  prescriptionsIssued: number;
  labOrdersPlaced: number;
  averageConsultationTime: number;
  activePatients: number;
};

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "VICAR SPECIALIST HOSPITAL";
  
  // Restricted strictly to Hospital Admin and Hospital IT
  const isAuthorized = ctx.jobRole === "hospital_admin" || ctx.jobRole === "hospital_it" || ctx.isOwner;

  const [stats, setStats] = useState<DoctorStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    if (!hospitalId || !isAuthorized) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: encounters } = await supabase
        .from("hospital_encounters")
        .select("id, stage, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: prescriptions } = await supabase
        .from("hospital_prescriptions")
        .select("id, created_at")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: labOrders } = await supabase
        .from("hospital_diagnostic_orders")
        .select("id, created_at")
        .eq("hospital_id", hospitalId)
        .eq("order_kind", "lab")
        .gte("created_at", thirtyDaysAgo.toISOString());

      const allEncounters = encounters ?? [];
      let totalTime = 0;
      let timeCount = 0;
      for (const enc of allEncounters) {
        const created = new Date(enc.created_at);
        const updated = new Date(enc.updated_at);
        const minutes = (updated.getTime() - created.getTime()) / (1000 * 60);
        totalTime += minutes;
        timeCount++;
      }

      const avgTime = timeCount > 0 ? Math.round(totalTime / timeCount) : 0;

      setStats({
        totalConsultations: allEncounters.length,
        prescriptionsIssued: prescriptions?.length ?? 0,
        labOrdersPlaced: labOrders?.length ?? 0,
        averageConsultationTime: avgTime,
        activePatients: new Set(allEncounters.map((e) => e.id)).size,
      });
    } catch (error) {
      console.error("Error loading doctor analytics stats:", error);
    } finally {
      setLoading(false);
    }
  }, [hospitalId, isAuthorized]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  // Restrict access display if user lacks admin/IT credentials
  if (!isAuthorized) {
    return (
      <HospitalPortalShell
        ctx={ctx}
        title="Restricted Access"
        referenceLayout="doctor"
        description="Administrative clearance required."
        allowed={["hospital_admin", "hospital_it"]}
      >
        <Card className="rounded-3xl border-red-200 bg-red-50/50 shadow-sm max-w-lg mx-auto mt-12">
          <CardContent className="p-8 text-center space-y-3">
            <ShieldAlert className="w-12 h-12 text-red-600 mx-auto" />
            <h2 className="text-lg font-black text-slate-900">Restricted Module</h2>
            <p className="text-xs text-slate-600">
              This administrative doctor analytics module is restricted exclusively to **Hospital Administrators** and **Hospital IT** personnel.
            </p>
          </CardContent>
        </Card>
      </HospitalPortalShell>
    );
  }

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Analytics Dashboard" allowed={["hospital_admin", "hospital_it"]}>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#0f766e]" />
        </div>
      </HospitalPortalShell>
    );
  }

  const statCards = [
    {
      label: "Consultations",
      value: stats?.totalConsultations ?? 0,
      icon: Stethoscope,
      color: "text-teal-700",
      bgColor: "bg-teal-50 border-teal-200",
    },
    {
      label: "Prescriptions Issued",
      value: stats?.prescriptionsIssued ?? 0,
      icon: FileText,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50 border-emerald-200",
    },
    {
      label: "Lab Orders",
      value: stats?.labOrdersPlaced ?? 0,
      icon: Activity,
      color: "text-amber-700",
      bgColor: "bg-amber-50 border-amber-200",
    },
    {
      label: "Avg Consultation Time",
      value: `${stats?.averageConsultationTime ?? 0}m`,
      icon: Clock,
      color: "text-purple-700",
      bgColor: "bg-purple-50 border-purple-200",
    },
  ];

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Doctor Analytics Dashboard"
      referenceLayout="doctor"
      description="Executive performance metrics for physician consultations and prescriptions over the last 30 days."
      allowed={["hospital_admin", "hospital_it"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Admin & IT Suite
            </div>
            <h1 className="text-2xl font-black tracking-tight">Clinical Performance & Analytics Dashboard</h1>
            <p className="text-teal-100 text-xs mt-1">
              Track 30-day consultation metrics, prescription turnaround rates, and diagnostic output across hospital departments.
            </p>
          </div>

          <Button onClick={loadStats} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Metrics
          </Button>
        </div>

        <DoctorOverview hospitalId={hospitalId} />

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} className="rounded-2xl border-slate-200 shadow-sm bg-white">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wide">{card.label}</CardTitle>
                  <div className={`grid h-10 w-10 place-items-center rounded-xl border ${card.bgColor}`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-black text-slate-900 mt-1">{card.value}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Summary Card */}
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 pb-3">
            <CardTitle className="text-sm font-extrabold text-slate-900">30-Day Activity Summary</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Total Consultations</span>
              <span className="font-extrabold text-slate-900 text-sm">{stats?.totalConsultations ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Unique Patients Seen</span>
              <span className="font-extrabold text-slate-900 text-sm">{stats?.activePatients ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Total Prescriptions Issued</span>
              <span className="font-extrabold text-slate-900 text-sm">{stats?.prescriptionsIssued ?? 0}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Lab & Imaging Orders Placed</span>
              <span className="font-extrabold text-slate-900 text-sm">{stats?.labOrdersPlaced ?? 0}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-slate-500 font-medium">Average Time Per Consultation</span>
              <span className="font-extrabold text-teal-800 text-sm">{stats?.averageConsultationTime ?? 0} minutes</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
