import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, Clock, CheckCircle, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-billing-dashboard")({
  head: () => ({
    meta: [
      { title: "NHIS Vetting Dashboard — D-Coramed" },
      { name: "description", content: "Your NHIS vetting performance and analytics." },
    ],
  }),
  component: NHISVettingDashboard,
});

type DashboardStats = {
  totalVetted: number;
  totalApproved: number;
  pendingReview: number;
  averageVettingTime: number;
  approvalRate: number;
};

function NHISVettingDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: dxOrders } = await supabase
        .from("hospital_diagnostic_orders")
        .select("id, release_status, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const { data: rxOrders } = await supabase
        .from("hospital_prescriptions")
        .select("id, release_status, created_at, updated_at")
        .eq("hospital_id", hospitalId)
        .gte("created_at", thirtyDaysAgo.toISOString());

      const allOrders = [
        ...(dxOrders ?? []).map((o) => ({ ...o, kind: "diagnostic" })),
        ...(rxOrders ?? []).map((r) => ({ ...r, kind: "prescription" })),
      ];

      const vetted = allOrders.filter((o) => o.release_status === "vetted");
      const approved = allOrders.filter((o) => o.release_status === "awaiting_payment");
      const pending = allOrders.filter((o) => o.release_status === "awaiting_vetting");

      let totalTime = 0;
      let count = 0;
      for (const item of vetted) {
        const created = new Date(item.created_at);
        const updated = new Date(item.updated_at);
        totalTime += (updated.getTime() - created.getTime()) / (1000 * 60);
        count += 1;
      }

      const totalProcessed = vetted.length + approved.length;
      const approvalRate = totalProcessed > 0 ? Math.round((approved.length / totalProcessed) * 100) : 0;

      setStats({
        totalVetted: vetted.length,
        totalApproved: approved.length,
        pendingReview: pending.length,
        averageVettingTime: count > 0 ? Math.round(totalTime / count) : 0,
        approvalRate,
      });
    } catch (error) {
      console.error("Error loading vetting stats:", error);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <HospitalPortalShell ctx={ctx} title="NHIS Vetting Dashboard" allowed={["nhis_billing_officer", "hospital_admin"]}>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </HospitalPortalShell>
    );
  }

  if (!stats) {
    return (
      <HospitalPortalShell ctx={ctx} title="NHIS Vetting Dashboard" allowed={["nhis_billing_officer", "hospital_admin"]}>
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">No data available.</CardContent>
        </Card>
      </HospitalPortalShell>
    );
  }

  const statCards = [
    { label: "Total Vetted", value: stats.totalVetted, icon: CheckCircle, color: "text-emerald-600", bgColor: "bg-emerald-50" },
    { label: "Approved Claims", value: stats.totalApproved, icon: TrendingUp, color: "text-blue-600", bgColor: "bg-blue-50" },
    { label: "Pending Review", value: stats.pendingReview, icon: AlertCircle, color: "text-amber-600", bgColor: "bg-amber-50" },
    { label: "Avg Vetting Time", value: `${stats.averageVettingTime}m`, icon: Clock, color: "text-purple-600", bgColor: "bg-purple-50" },
  ];

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="NHIS Vetting Dashboard"
      description="Your vetting performance and analytics over the last 30 days."
      allowed={["nhis_billing_officer", "hospital_admin"]}
    >
      <div className="space-y-6">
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

        <Card>
          <CardHeader>
            <CardTitle>Approval Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{stats.approvalRate}% Approved</span>
                <Badge variant="outline">{stats.approvalRate}%</Badge>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.approvalRate}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">{stats.totalApproved} of {stats.totalVetted + stats.totalApproved} claims approved</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Total Claims Processed</span><span className="font-semibold">{stats.totalVetted + stats.totalApproved}</span></div>
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Currently Pending</span><span className="font-semibold">{stats.pendingReview}</span></div>
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Average Processing Time</span><span className="font-semibold">{stats.averageVettingTime} minutes</span></div>
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
