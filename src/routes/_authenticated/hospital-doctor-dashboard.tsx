import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Stethoscope, FileText, Activity, Clock } from "lucide-react";
import { DoctorOverview } from "@/components/doctor-overview";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  head: () => ({
    meta: [
      { title: "Doctor Dashboard — D-Coramed" },
      { name: "description", content: "Your consultation and prescription performance." },
      { property: "og:title", content: "Hospital Doctor Dashboard — D-Coramed" },
      { property: "og:description", content: "Patient queue, clinical vitals and hospital consultation activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DoctorDashboard,
});

type DoctorStats = {
  totalConsultations: number;
  prescriptionsIssued: number;
  labOrdersPlaced: number;
  averageConsultationTime: number; // in minutes
  activePatients: number;
};

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [stats, setStats] = useState<DoctorStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get consultations (encounters in doctor stage)
      const { data: encounters } = await supabase
        .from("hospital_encounters")
        .select("id, stage, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .gte("created_at", thirtyDaysAgo.toISOString());

      // Get prescriptions issued
      const { data: prescriptions } = await supabase
        .from("hospital_prescriptions")
        .select("id, created_at")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      // Get lab orders placed by doctor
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
      console.error("Error loading doctor stats:", error);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" allowed={["doctor"]}>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </HospitalPortalShell>
    );
  }

  if (!stats) {
    return (
      <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" allowed={["doctor"]}>
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">No data available.</CardContent>
        </Card>
      </HospitalPortalShell>
    );
  }

  const statCards = [
    {
      label: "Consultations",
      value: stats.totalConsultations,
      icon: Stethoscope,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Prescriptions Issued",
      value: stats.prescriptionsIssued,
      icon: FileText,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      label: "Lab Orders",
      value: stats.labOrdersPlaced,
      icon: Activity,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      label: "Avg Consultation Time",
      value: `${stats.averageConsultationTime}m`,
      icon: Clock,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Doctor Dashboard"
      referenceLayout="doctor"
      description="Your consultation and prescription performance over the last 30 days."
      allowed={["doctor", "hospital_admin"]}
    >
      <div className="space-y-6">
        <DoctorOverview hospitalId={hospitalId} />
        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{card.label}</CardTitle>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </CardHeader>
                <CardContent>
                  <div className={`rounded-lg ${card.bgColor} p-3`}>
                    <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Summary (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Consultations</span>
              <span className="font-semibold">{stats.totalConsultations}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Unique Patients</span>
              <span className="font-semibold">{stats.activePatients}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Prescriptions Issued</span>
              <span className="font-semibold">{stats.prescriptionsIssued}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Lab Orders Placed</span>
              <span className="font-semibold">{stats.labOrdersPlaced}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-sm text-muted-foreground">Avg Time Per Consultation</span>
              <span className="font-semibold">{stats.averageConsultationTime} minutes</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
