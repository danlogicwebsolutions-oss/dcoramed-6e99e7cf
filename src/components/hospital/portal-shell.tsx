import { AnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { OrderAlerts } from "@/components/hospital/order-alerts";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantServerUrl } from "@/services/hospitalSync";
import { Link } from "@tanstack/react-router";
import { Loader2, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JOB_ROLE_LABEL, type JobRole, type HospitalContext } from "@/hooks/use-hospital";
import dcoramedLogo from "@/assets/dcoramed-logo.png";
import { useHospitalLogo } from "@/hooks/use-hospital-logo";
import { LocalServerStatus } from "@/components/local-server-status";
import { useServerConnection } from "@/services/serverConnectionManager";
import { useAuth } from "@/hooks/use-auth";
import { ProfileAvatar } from "@/components/profile-avatar";

export type HospitalModule = "private_emr" | "hmo_emr" | "telemedicine" | "oxygen_management" | "injection_portal" | "accounting_suite";

type Props = {
  ctx: HospitalContext;
  title: string;
  description?: string;
  allowed: JobRole[];
  module?: HospitalModule;
  children: ReactNode;
  referenceLayout?: "reception" | "doctor";
};

/**
 * Shared frame for every hospital workflow portal: resolves the staff member's
 * hospital, blocks staff whose job role does not cover this station, and
 * renders the department workspace.
 */
export function HospitalPortalShell({ ctx, title, description, allowed, module, children, referenceLayout }: Props) {
  const { loading, hospital, jobRole } = ctx;
  const { profile } = useAuth();
  const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
  const [serverKey, setServerKey] = useState("cloud");
  const [moduleOn, setModuleOn] = useState(true);
  const hid = hospital?.id;
  const conn = useServerConnection(hid);
  useEffect(() => {
    if (!hid) return;
    void supabase.from("hospitals").select("*").eq("id", hid).maybeSingle().then(({ data }) => {
      const row = data as Record<string, unknown> | null;
      const url = row?.["db_mode"] === "local" ? (row["local_server_url"] as string | null) : null;
      setTenantServerUrl(url);
      setServerKey(url ?? "cloud");
      if (module && row) setModuleOn(row[`has_${module}`] !== false);
    });
  }, [hid, module]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" /> No hospital linked to your account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              You are not registered as staff of any hospital yet. A hospital administrator
              must invite you, or you can set up your hospital from the hospital hub.
            </p>
            {/* HOSPITAL HUB REMOVED FOR ALL STAFF EXCEPT ADMIN */}
            {jobRole === "hospital_admin" && (
              <Button asChild>
                <Link to="/hospital">Go to hospital hub</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const permitted = jobRole === "hospital_admin" || (jobRole !== null && allowed.includes(jobRole));
  // HIDE HOSPITAL HUB FOR: nurse, reception, doctor, lab, radiology and all variants
  const hideHubRoles = ["nurse", "hospital_nurse", "nursing", "reception", "receptionist", "hospital_reception", "doctor", "hospital_doctor", "lab", "hospital_lab", "lab_technician", "radiology", "hospital_radiology", "radiologist"];
  const shouldHideHub = jobRole ? hideHubRoles.includes(jobRole as string) : true;
  const showHubButton = jobRole === "hospital_admin" && !shouldHideHub;

  return (
    <div className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 ${referenceLayout ? `reference-workspace reference-${referenceLayout}` : ""}`}>
      <AnnouncementTicker hospitalId={hospital.id} audience="staff" />
      {jobRole === "hospital_admin" && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? (
        <div role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          Local Server Unreachable. Re-connect local router network. Records are being kept in the cloud and will be sent once it's back.
        </div>
      ) : null}
      <OrderAlerts hospitalId={hospital.id} jobRole={jobRole} />
      <header className={`mb-6 flex flex-wrap items-start justify-between gap-3 rounded-2xl border bg-card/70 p-4 sm:p-5 ${referenceLayout ? "reference-portal-header" : ""}`}>
        {referenceLayout ? <>
          <div className="reference-hospital-brand flex min-w-0 items-center gap-3"><img src={logoUrl ?? dcoramedLogo} alt={hospital.name} className="h-12 w-12 shrink-0 rounded-xl object-contain" /><div className="min-w-0"><p className="break-words text-base font-bold text-primary">{hospital.name}</p><p className="mt-1 text-xs text-muted-foreground">D-CORAMED Hospital Suite</p></div></div>
          <div className="reference-title min-w-0"><h1 className="text-2xl font-bold text-primary sm:text-3xl">{title}</h1>{description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}</div>
        </> : <div className="flex items-start gap-4">
          <img
            src={logoUrl ?? dcoramedLogo}
            alt={hospital.name}
            className="h-12 w-12 shrink-0 rounded-xl object-contain"
            loading="lazy"
          />
          <div>
            <p className="text-base font-bold leading-tight">{hospital.name}</p>
            <p className="text-xs text-muted-foreground">
              {hospital.tagline ? hospital.tagline : "Powered by D-Coramed Hospital Suite"}
              {hospital.address ? ` · ${hospital.address}` : ""}
            </p>
            {hospital.phone || hospital.email || hospital.website ? (
              <p className="text-xs text-muted-foreground">
                {[hospital.phone, hospital.email, hospital.website].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
          </div>
        </div>}
        {referenceLayout && <div className="reference-staff-identity flex min-w-0 items-center gap-3"><ProfileAvatar path={profile?.avatar_url} name={profile?.full_name} className="h-10 w-10" /><div className="min-w-0"><p className="truncate text-sm font-semibold">{profile?.full_name ?? "Staff"}</p><p className="text-xs text-muted-foreground">{jobRole ? JOB_ROLE_LABEL[jobRole] : "Hospital staff"}</p></div></div>}
        <div className="flex flex-wrap items-center gap-2">
          {jobRole === "hospital_admin" && <LocalServerStatus key={serverKey} hospitalId={hospital.id} />}
          {jobRole ? <Badge variant="secondary">{JOB_ROLE_LABEL[jobRole]}</Badge> : null}
          {/* HOSPITAL HUB BUTTON - ONLY FOR ADMIN, HIDDEN FOR RECEPTION, DOCTOR, LAB, RADIOLOGY, NURSE */}
          {showHubButton && (
            <Button asChild variant="outline" size="sm">
              <Link to="/hospital">Hospital hub</Link>
            </Button>
          )}
        </div>
      </header>

      {!moduleOn ? (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader><CardTitle>Module inactive</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            This module is not active for your hospital. Contact the D-CORAMED admin on +234 913 130 8414 or providers@dcoramed.com to activate it.
          </CardContent>
        </Card>
      ) : permitted ? (
        children
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>This station is not part of your job role</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Ask your hospital administrator to update your job role if you should be working here.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
