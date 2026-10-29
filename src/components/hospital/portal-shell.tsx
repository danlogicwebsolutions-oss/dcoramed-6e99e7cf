import { AnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { OrderAlerts } from "@/components/hospital/order-alerts";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantServerUrl } from "@/services/hospitalSync";
import { Link, useRouterState } from "@tanstack/react-router";
import { Loader2, Building2, LayoutDashboard, UserPlus, Users, FileClock, Receipt, CreditCard, ShieldCheck, Wallet, Flask, Pill, Scan, Bed, Heart, Stethoscope, Menu, X, Droplets } from "lucide-react";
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

// FULL DEPARTMENT ISOLATION MAP - Each tool belongs to ONE dept only
const TOOL_MAP: Record<string, { label: string; icon: any; path: string; roles: JobRole[] }> = {
  reception_dashboard: { label: "Reception Dashboard", icon: LayoutDashboard, path: "/hospital-reception", roles: ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk"] },
  new_registration: { label: "New Registration", icon: UserPlus, path: "/hospital-reception?tab=register", roles: ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk"] },
  patients: { label: "Patients", icon: Users, path: "/hospital-reception?tab=patients", roles: ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk"] },
  visits: { label: "Today Queue", icon: FileClock, path: "/hospital-reception?tab=visits", roles: ["hospital_receptionist","front_desk","hospital_staff"] },
  
  cashier_dashboard: { label: "Cashier Dashboard", icon: Receipt, path: "/hospital-cashier", roles: ["cashier","hospital_admin"] },
  billing_queue: { label: "Billing Queue", icon: CreditCard, path: "/hospital-billing", roles: ["cashier","hospital_admin"] },
  payment_history: { label: "Payment History", icon: Wallet, path: "/hospital-payments", roles: ["cashier","hospital_admin"] },
  
  hmo_tariffs: { label: "HMO Tariffs Ultimate", icon: Wallet, path: "/hmo-tariffs", roles: ["nhis_officer","hospital_admin","nhis_front_desk"] },
  nhis_vetting_queue: { label: "NHIS Vetting", icon: ShieldCheck, path: "/nhis-vetting", roles: ["nhis_officer","hospital_admin"] },
  nhis_dashboard: { label: "NHIS Dashboard", icon: ShieldCheck, path: "/nhis-dashboard", roles: ["nhis_officer","hospital_admin"] },
  
  lab_dashboard: { label: "Lab Dashboard", icon: Flask, path: "/hospital-lab", roles: ["lab_tech","hospital_admin"] },
  lab_queue: { label: "Lab Queue", icon: Flask, path: "/hospital-lab-queue", roles: ["lab_tech","hospital_admin"] },
  blood_bank: { label: "Blood Bank", icon: Droplets, path: "/blood-bank", roles: ["lab_tech","hospital_admin"] },
  
  radiology_dashboard: { label: "Radiology", icon: Scan, path: "/hospital-radiology", roles: ["radiologist","hospital_admin"] },
  wards_dashboard: { label: "Wards", icon: Bed, path: "/hospital-wards", roles: ["nurse","doctor","hospital_admin"] },
  icu_dashboard: { label: "ICU", icon: Heart, path: "/hospital-icu", roles: ["nurse","doctor","hospital_admin"] },
  pharmacy_dashboard: { label: "Pharmacy", icon: Pill, path: "/hospital-pharmacy", roles: ["pharmacist","hospital_admin"] },
  doctor_dashboard: { label: "Doctor Dashboard", icon: Stethoscope, path: "/doctor-dashboard", roles: ["doctor","hospital_admin"] },
};

export function HospitalPortalShell({ ctx, title, description, allowed, module, children, referenceLayout }: Props) {
  const { loading, hospital, jobRole } = ctx;
  const { profile } = useAuth();
  const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
  const [serverKey, setServerKey] = useState("cloud");
  const [moduleOn, setModuleOn] = useState(true);
  const [dbAllowed, setDbAllowed] = useState<string[] | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const hid = hospital?.id;
  const conn = useServerConnection(hid);
  const pathname = useRouterState({ select: s => s.location.pathname });

  useEffect(() => {
    if (!hid) return;
    void supabase.from("hospitals").select("*").eq("id", hid).maybeSingle().then(({ data }) => {
      const row = data as Record<string, unknown> | null;
      const url = row?.["db_mode"] === "local" ? (row["local_server_url"] as string | null) : null;
      setTenantServerUrl(url);
      setServerKey(url ?? "cloud");
      if (module && row) setModuleOn(row[`has_${module}`] !== false);
    });
    // FETCH PERMISSIONS FROM DB - ADMIN CONTROLS WHAT DROPS INTO MENU
    if (jobRole && hid) {
      supabase.from("hospital_role_permissions").select("allowed_tools").eq("hospital_id", hid).eq("role", jobRole).maybeSingle().then(({ data }) => {
        if (data?.allowed_tools) setDbAllowed(data.allowed_tools as string[]);
      });
    }
  }, [hid, module, jobRole]);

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
            <p>You are not registered as staff of any hospital yet.</p>
            <Button asChild><Link to="/hospital">Go to hospital hub</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const permitted = jobRole === "hospital_admin" || jobRole === "hospital_it" || (jobRole !== null && allowed.includes(jobRole));
  const isAdmin = jobRole === "hospital_admin" || jobRole === "hospital_it";

  // ISOLATION LOGIC: What does this role see?
  // 1. If DB has permissions, use DB (admin can add)
  // 2. If admin, see all
  // 3. Otherwise, filter TOOL_MAP by roles
  let visibleTools: Array<{ key: string; label: string; icon: any; path: string }>;
  if (isAdmin) {
    visibleTools = Object.entries(TOOL_MAP).map(([k, v]) => ({ key: k, ...v }));
  } else if (dbAllowed && !dbAllowed.includes("*")) {
    visibleTools = dbAllowed.map(k => ({ key: k, ...(TOOL_MAP as any)[k] })).filter((t: any) => t.label);
  } else {
    visibleTools = Object.entries(TOOL_MAP).filter(([_, v]) => jobRole && (v.roles as any).includes(jobRole)).map(([k, v]) => ({ key: k, ...v }));
  }

  // For non-admin, hide all other depts completely
  const sidebarTitle = isAdmin ? "ADMIN - ALL DEPARTMENTS" : `${(jobRole || "STAFF").toString().replace(/_/g, " ").toUpperCase()} ONLY - FULL SCREEN`;

  if (!permitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full"><CardHeader><CardTitle>Access Denied - {jobRole}</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground space-y-3"><p>This station <b>{title}</b> is not in your role <b>{jobRole ? JOB_ROLE_LABEL[jobRole] : jobRole}</b>. Ask Admin to add this tool to your role in Role Permissions.</p><Button asChild variant="outline"><Link to="/hospital">Hospital Hub</Link></Button></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* SIDEBAR - ONLY YOUR DEPT TOOLS */}
      <div className={`fixed lg:static inset-y-0 left-0 z-50 w-[280px] bg-slate-900 text-white flex flex-col transition-transform duration-200 ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} shadow-2xl`}>
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src={logoUrl ?? dcoramedLogo} alt={hospital.name} className="h-10 w-10 rounded-xl object-contain bg-white p-1" />
            <div className="min-w-0"><p className="text-[10px] tracking-widest text-teal-400 font-black truncate">{sidebarTitle}</p><p className="font-black text-sm truncate max-w-[150px]">{hospital.name}</p></div>
          </div>
          <button onClick={()=>setShowSidebar(false)} className="lg:hidden"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-3 flex-1 overflow-auto space-y-1">
          <p className="text-[10px] font-black text-slate-500 px-3 py-2 uppercase tracking-widest">Your Working Tools Only</p>
          {visibleTools.map(tool => {
            const active = pathname === tool.path.split("?")[0];
            return (
              <Link key={tool.key} to={tool.path as any} onClick={()=>setShowSidebar(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-bold transition-all ${active ? "bg-teal-600 text-white shadow-lg scale-[1.02]" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
                <tool.icon className="w-4 h-4 shrink-0" /> <span className="truncate">{tool.label}</span>
              </Link>
            );
          })}
          {visibleTools.length === 0 && (
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 mt-4">
              <p className="text-xs font-bold text-amber-300">No tools assigned</p>
              <p className="text-[11px] text-slate-400 mt-1">Admin has not added any tools to your role <b>{jobRole}</b>. Go to Hospital Admin → Role Permissions to add.</p>
            </div>
          )}
          
          <div className="mt-6 p-3 rounded-xl bg-slate-800/50 border border-slate-700">
            <p className="text-[10px] font-black text-teal-300 tracking-widest">ISOLATION ACTIVE</p>
            <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">Full screen dashboard only.<br/>You see <b>ONLY</b> your department tools.<br/>No Lab, No Pharmacy, No Wards unless Admin adds to your role.<br/><br/>When Admin adds a tool in <b>Role Permissions</b>, it drops into your menu instantly and becomes workable.</p>
          </div>
        </div>

        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800">
            <ProfileAvatar path={profile?.avatar_url} name={profile?.full_name} className="h-8 w-8" />
            <div className="min-w-0 flex-1"><p className="text-xs font-bold truncate">{profile?.full_name ?? "Staff"}</p><p className="text-[10px] text-slate-400 truncate">{jobRole ? JOB_ROLE_LABEL[jobRole] : jobRole}</p></div>
            {jobRole === "hospital_admin" && <LocalServerStatus key={serverKey} hospitalId={hospital.id} />}
          </div>
        </div>
      </div>

      {showSidebar && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={()=>setShowSidebar(false)} />}

      {/* MAIN - FULL SCREEN DASHBOARD ONLY */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile top bar */}
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-30">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={()=>setShowSidebar(true)}><Menu className="w-4 h-4"/></Button>
          <div className="min-w-0"><p className="text-[10px] font-black text-teal-600 tracking-widest truncate">{sidebarTitle}</p><p className="text-sm font-black truncate">{title}</p></div>
          <Badge variant="secondary" className="ml-auto text-[10px]">{jobRole}</Badge>
        </div>

        <div className="flex-1 overflow-auto">
          <div className={`mx-auto w-full ${referenceLayout ? `reference-workspace reference-${referenceLayout}` : "max-w-7xl"} px-4 py-4 sm:px-6 sm:py-6`}>
            <AnnouncementTicker hospitalId={hospital.id} audience="staff" />
            {jobRole === "hospital_admin" && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? (
              <div role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                Local Server Unreachable. Records in cloud will sync when back.
              </div>
            ) : null}
            <OrderAlerts hospitalId={hospital.id} jobRole={jobRole} />

            {!moduleOn ? (
              <Card className="border-amber-300 bg-amber-50">
                <CardHeader><CardTitle>Module inactive</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">Contact D-CORAMED admin to activate.</CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border bg-card/70 p-4 sm:p-5 flex flex-wrap justify-between gap-3">
                  <div className="flex gap-3 items-center min-w-0">
                    <img src={logoUrl ?? dcoramedLogo} alt={hospital.name} className="h-10 w-10 rounded-xl object-contain hidden sm:block" />
                    <div className="min-w-0"><h1 className="text-xl font-bold sm:text-2xl truncate">{title}</h1>{description && <p className="text-xs text-muted-foreground mt-1">{description} • {sidebarTitle}</p>}</div>
                  </div>
                  <div className="flex items-center gap-2">{jobRole && <Badge variant="secondary" className="text-[11px]">{JOB_ROLE_LABEL[jobRole]}</Badge>}<Button asChild variant="outline" size="sm"><Link to="/hospital">Hub</Link></Button></div>
                </div>
                {children}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
