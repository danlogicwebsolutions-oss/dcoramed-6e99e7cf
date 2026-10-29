import { AnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { OrderAlerts } from "@/components/hospital/order-alerts";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantServerUrl } from "@/services/hospitalSync";
import { Link, useRouterState } from "@tanstack/react-router";
import { Loader2, Building2, LayoutDashboard, UserPlus, Users, FileClock, Receipt, CreditCard, ShieldCheck, Wallet, FlaskConical, Pill, Scan, Bed, Heart, Stethoscope, Menu, X, Droplet, ChevronDown, ChevronRight } from "lucide-react";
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
};

const ALL_GROUPS = [
  {
    name: "Reception",
    roles: ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "reception_dashboard", label: "Reception Dashboard", icon: LayoutDashboard, path: "/hospital-reception" },
      { key: "new_registration", label: "New Registration", icon: UserPlus, path: "/hospital-reception?tab=register" },
      { key: "patients", label: "Patients", icon: Users, path: "/hospital-reception?tab=patients" },
      { key: "visits", label: "Today Queue", icon: FileClock, path: "/hospital-reception?tab=visits" },
    ]
  },
  {
    name: "Cashier / Billing",
    roles: ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk","cashier","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "cashier_dashboard", label: "Cashier Dashboard", icon: Receipt, path: "/hospital-cashier" },
      { key: "billing_queue", label: "Billing Queue", icon: CreditCard, path: "/hospital-billing" },
      { key: "payment_history", label: "Payment History", icon: Wallet, path: "/hospital-payments" },
    ]
  },
  {
    name: "NHIS / HMO",
    roles: ["nhis_officer","nhis_front_desk","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "hmo_tariffs", label: "HMO Tariffs Ultimate", icon: Wallet, path: "/hmo-tariffs" },
      { key: "nhis_vetting_queue", label: "NHIS Vetting", icon: ShieldCheck, path: "/nhis-vetting" },
      { key: "nhis_dashboard", label: "NHIS Dashboard", icon: ShieldCheck, path: "/nhis-dashboard" },
    ]
  },
  {
    name: "Laboratory",
    roles: ["lab_tech","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "lab_dashboard", label: "Lab Dashboard", icon: FlaskConical, path: "/hospital-lab" },
      { key: "lab_queue", label: "Lab Queue", icon: FlaskConical, path: "/hospital-lab-queue" },
      { key: "blood_bank", label: "Blood Bank", icon: Droplet, path: "/blood-bank" },
    ]
  },
  { name: "Radiology", roles: ["radiologist","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "radiology_dashboard", label: "Radiology", icon: Scan, path: "/hospital-radiology" }] },
  { name: "Wards", roles: ["nurse","doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "wards_dashboard", label: "Wards", icon: Bed, path: "/hospital-wards" }] },
  { name: "ICU", roles: ["nurse","doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "icu_dashboard", label: "ICU", icon: Heart, path: "/hospital-icu" }] },
  { name: "Pharmacy", roles: ["pharmacist","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "pharmacy_dashboard", label: "Pharmacy", icon: Pill, path: "/hospital-pharmacy" }] },
  { name: "Doctor", roles: ["doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "doctor_dashboard", label: "Doctor Dashboard", icon: Stethoscope, path: "/doctor-dashboard" }] },
];

export function HospitalPortalShell({ ctx, title, description, allowed, module, children }: Props) {
  const { loading, hospital, jobRole } = ctx;
  const { profile } = useAuth();
  const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
  const [serverKey, setServerKey] = useState("cloud");
  const [moduleOn, setModuleOn] = useState(true);
  const [dbAllowed, setDbAllowed] = useState<string[] | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ Reception: true, "Cashier / Billing": true, "NHIS / HMO": true, Laboratory: true, Radiology: true, Wards: true, ICU: true, Pharmacy: true, Doctor: true });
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
    if (jobRole && hid) {
      supabase.from("hospital_role_permissions").select("allowed_tools").eq("hospital_id", hid).eq("role", jobRole).maybeSingle().then(({ data }) => {
        if (data?.allowed_tools) setDbAllowed(data.allowed_tools as string[]);
      });
    }
  }, [hid, module, jobRole]);

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  if (!hospital) {
    return <div className="mx-auto max-w-2xl px-4 py-16"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> No hospital linked</CardTitle></CardHeader></Card></div>;
  }

  const permitted = jobRole === "hospital_admin" || jobRole === "hospital_it" || (jobRole !== null && allowed.includes(jobRole));
  const isAdmin = jobRole === "hospital_admin" || jobRole === "hospital_it";
  const isReceptionRole = ["hospital_receptionist","front_desk","hospital_staff","nhis_front_desk"].includes(jobRole as string);

  const roleDashboard: Record<string, string> = {
    hospital_receptionist: "/hospital-reception",
    front_desk: "/hospital-reception",
    hospital_staff: "/hospital-reception",
    nhis_front_desk: "/hospital-reception",
    cashier: "/hospital-cashier",
    nhis_officer: "/hospital-nhis",
    lab_tech: "/hospital-lab",
    radiologist: "/hospital-radiology",
    nurse: "/hospital-wards",
    doctor: "/doctor-dashboard",
    pharmacist: "/hospital-pharmacy",
    hospital_admin: "/hospital-admin",
    hospital_it: "/hospital-admin",
  };

  if (!permitted) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full"><CardHeader><CardTitle>Access Denied - {jobRole}</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><p>Your role <b>{jobRole ? JOB_ROLE_LABEL[jobRole] : jobRole}</b> belongs to <b>{roleDashboard[jobRole as string] ?? "/hospital"}</b></p><Button asChild><Link to={roleDashboard[jobRole as string] as any ?? "/hospital"}>Go to my dashboard</Link></Button></CardContent></Card>
      </div>
    );
  }

  // FILTER - RECEPTION ONLY GETS RECEPTION + CASHIER/BILLING, OTHERS GET THEIR OWN
  let visibleGroups = ALL_GROUPS.map(g => {
    if (isAdmin) {
      const filteredTools = dbAllowed && !dbAllowed.includes("*") ? g.tools.filter(t => dbAllowed.includes(t.key)) : g.tools;
      return { ...g, tools: filteredTools };
    }
    if (dbAllowed && !dbAllowed.includes("*")) {
      const filteredTools = g.tools.filter(t => dbAllowed.includes(t.key));
      if (filteredTools.length === 0) return null;
      return { ...g, tools: filteredTools };
    }
    if (!jobRole || !g.roles.includes(jobRole)) return null;
    return g;
  }).filter(Boolean) as typeof ALL_GROUPS;

  // EXTRA FIX: Reception sees ONLY Reception + Cashier/Billing
  if (isReceptionRole) {
    visibleGroups = visibleGroups.filter(g => ["Reception", "Cashier / Billing"].includes(g.name));
  }

  const toggleGroup = (name: string) => setOpenGroups(o => ({ ...o, [name]: !o[name] }));

  return (
    <div className="fixed inset-0 z-[100] bg-slate-100 flex overflow-hidden">
      <div className={`fixed lg:static inset-y-0 left-0 z-[110] w-[300px] bg-slate-900 text-white flex flex-col transition-transform duration-200 ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} shadow-2xl`}>
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3"><img src={logoUrl ?? dcoramedLogo} alt={hospital.name} className="h-10 w-10 rounded-xl object-contain bg-white p-1" /><div className="min-w-0"><p className="text-[10px] tracking-widest text-teal-400 font-black truncate">{isReceptionRole ? "RECEPTION ONLY" : (jobRole || "STAFF").toString().replace(/_/g, " ").toUpperCase() + " ONLY"}</p><p className="font-black text-sm truncate max-w-[150px]">{hospital.name}</p></div></div>
          <button onClick={()=>setShowSidebar(false)} className="lg:hidden"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-3 flex-1 overflow-auto space-y-3">
          {visibleGroups.map(group => (
            <div key={group.name} className="space-y-1">
              <button onClick={()=>toggleGroup(group.name)} className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-black tracking-widest text-slate-300">
                <span>{group.name.toUpperCase()}</span>{openGroups[group.name] ? <ChevronDown className="w-3 h-3"/> : <ChevronRight className="w-3 h-3"/>}
              </button>
              {openGroups[group.name] && (
                <div className="space-y-1 mt-1">
                  {group.tools.map(tool => {
                    const active = pathname === tool.path.split("?")[0];
                    return <Link key={tool.key} to={tool.path as any} onClick={()=>setShowSidebar(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-bold transition-all ${active ? "bg-teal-600 text-white shadow-lg" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}><tool.icon className="w-4 h-4 shrink-0" /> {tool.label}</Link>;
                  })}
                </div>
              )}
            </div>
          ))}
          {visibleGroups.length===0 && <p className="text-xs text-slate-500 px-3">No tools assigned. Ask admin to add tools in Role Permissions.</p>}
        </div>

        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800"><ProfileAvatar path={profile?.avatar_url} name={profile?.full_name} className="h-8 w-8" /><div className="min-w-0 flex-1"><p className="text-xs font-bold truncate">{profile?.full_name ?? "Staff"}</p><p className="text-[10px] text-slate-400 truncate">{jobRole ? JOB_ROLE_LABEL[jobRole] : jobRole}</p></div>{jobRole === "hospital_admin" && <LocalServerStatus key={serverKey} hospitalId={hospital.id} />}</div>
        </div>
      </div>

      {showSidebar && <div className="fixed inset-0 bg-black/60 z-[105] lg:hidden" onClick={()=>setShowSidebar(false)} />}

      <div className="flex-1 flex flex-col min-h-screen overflow-hidden bg-slate-100">
        <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <Button variant="outline" size="icon" className="h-8 w-8 lg:hidden" onClick={()=>setShowSidebar(true)}><Menu className="w-4 h-4"/></Button>
          <div className="min-w-0"><p className="text-sm font-black truncate">{title}</p>{description && <p className="text-[11px] text-muted-foreground truncate">{description}</p>}</div>
          <div className="ml-auto flex items-center gap-2"><Badge variant="secondary" className="text-[10px]">{jobRole}</Badge></div>
        </div>
        <div className="flex-1 overflow-auto"><div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-6"><AnnouncementTicker hospitalId={hospital.id} audience="staff" />{jobRole === "hospital_admin" && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? <div className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">Local Server Unreachable.</div> : null}<OrderAlerts hospitalId={hospital.id} jobRole={jobRole} />{!moduleOn ? <Card className="border-amber-300 bg-amber-50"><CardHeader><CardTitle>Module inactive</CardTitle></CardHeader></Card> : <div className="space-y-4">{children}</div>}</div></div>
      </div>
    </div>
  );
}
