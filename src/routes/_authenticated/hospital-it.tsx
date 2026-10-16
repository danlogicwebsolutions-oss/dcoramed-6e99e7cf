import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useHospital } from "@/hooks/use-hospital";
import { ShieldCheck, Server, Users, Activity, Cpu } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-it")({
  component: HospitalIT,
});

function HospitalIT() {
  const ctx = useHospital();
  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-6 w-6" /> IT & System — {ctx.hospital?.name ?? 'Hospital'}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage users, devices, and system health. All staff remain linked to hospital_id: <Badge variant="outline">{ctx.hospital?.id?.slice(0,8) ?? '—'}</Badge>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="h-5 w-5"/> Staff Accounts</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            All accounts created by hospital admin are hospital_staff with hospital_id linkage. Roles: reception, nurse, doctor, lab, pharmacy, billing, IT.
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Server className="h-5 w-5"/> System Status</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-2">Supabase, auth, storage checks</p>
            <Button size="sm" variant="outline">Run Health Check</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Activity className="h-5 w-5"/> Audit & Logs</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Logins, patient creations, billing actions — scoped to this hospital only.
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Cpu className="h-5 w-5"/> Devices</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Track reception terminals, lab machines, pharmacy systems.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
