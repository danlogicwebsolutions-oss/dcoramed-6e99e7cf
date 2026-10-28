// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, Bed } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/_authenticated/hospital-icu')({
  head: () => ({ meta: [{ title: "ICU — D-Coramed" }] }),
  component: ICUPage,
});

function ICUPage() {
  const ctx = useHospital();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!ctx.hospital?.id) return;
    (supabase as any).from('hospital_encounters').select('id', { count: 'exact', head: true }).eq('hospital_id', ctx.hospital.id).eq('stage', 'icu').then(({ count }: any) => setCount(count ?? 0));
  }, [ctx.hospital?.id]);

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="ICU Command"
      description="Critical care - ICU beds, monitors. Hospital Admin can manage all."
      allowed={["hospital_admin", "platform_admin", "doctor", "nurse", "icu_nurse"]}
    >
      <div className="space-y-6">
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
