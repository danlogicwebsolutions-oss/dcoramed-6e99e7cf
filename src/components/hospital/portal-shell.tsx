import { AnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { OrderAlerts } from "@/components/hospital/order-alerts";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { setTenantServerUrl } from "@/services/hospitalSync";
import { useRouterState, useNavigate } from "@tanstack/react-router";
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

const LEGACY_DASHBOARD: Record<string, string> = {
  receptionist: "/hospital-reception",
  hospital_receptionist: "/hospital-reception",
  front_desk: "/hospital-reception",
  hospital_staff: "/hospital-reception",
  records_officer: "/hospital-reception",
  staff: "/hospital-reception",
  cashier: "/hospital-cashier",
  billing_officer: "/hospital-cashier",
  accountant: "/hospital-cashier",
  nhis_front_desk: "/hospital-reception",
  nhis_officer: "/hospital-nhis",
  nhis_billing_officer: "/hmo-tariffs",
  lab_scientist: "/hospital-lab",
  lab_tech: "/hospital-lab",
  radiographer: "/hospital-radiology",
  radiologist: "/hospital-radiology",
  nurse: "/hospital-wards",
  doctor: "/doctor-dashboard",
  pharmacist: "/hospital-pharmacy",
  hospital_admin: "/hospital-admin",
  hospital_it: "/hospital-admin",
};

const ALL_GROUPS = [
  {
    name: "Reception",
    roles: ["hospital_receptionist","receptionist","front_desk","hospital_staff","nhis_front_desk","records_officer","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "reception_dashboard", label: "Reception Dashboard", icon: LayoutDashboard, path: "/hospital-reception" },
      { key: "new_registration", label: "New Registration", icon: UserPlus, path: "/hospital-reception" },
      { key: "patients", label: "Patients", icon: Users, path: "/hospital-reception" },
      { key: "visits", label: "Today Queue", icon: FileClock, path: "/hospital-reception" },
    ]
  },
  {
    name: "Cashier / Billing",
    roles: ["hospital_receptionist","receptionist","front_desk","hospital_staff","nhis_front_desk","cashier","billing_officer","accountant","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "cashier_dashboard", label: "Cashier Dashboard", icon: Receipt, path: "/hospital-cashier" },
      { key: "billing_queue", label: "Billing Queue", icon: CreditCard, path: "/hospital-billing" },
      { key: "payment_history", label: "Payment History", icon: Wallet, path: "/hospital-payments" },
    ]
  },
  {
    name: "NHIS / HMO",
    roles: ["nhis_officer","nhis_front_desk","nhis_billing_officer","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "hmo_tariffs", label: "HMO Tariffs Ultimate", icon: Wallet, path: "/hmo-tariffs" },
      { key: "nhis_vetting_queue", label: "NHIS Vetting", icon: ShieldCheck, path: "/nhis-vetting" },
      { key: "nhis_dashboard", label: "NHIS Dashboard", icon: ShieldCheck, path: "/nhis-dashboard" },
    ]
  },
  {
    name: "Laboratory",
    roles: ["lab_tech","lab_scientist","hospital_admin","hospital_it"] as JobRole[],
    tools: [
      { key: "lab_dashboard", label: "Lab Dashboard", icon: FlaskConical, path: "/hospital-lab" },
      { key: "lab_queue", label: "Lab Queue", icon: FlaskConical, path: "/hospital-lab-queue" },
      { key: "blood_bank", label: "Blood Bank", icon: Droplet, path: "/blood-bank" },
    ]
  },
  { name: "Radiology", roles: ["radiologist","radiographer","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "radiology_dashboard", label: "Radiology", icon: Scan, path: "/hospital-radiology" }] },
  { name: "Wards", roles: ["nurse","doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "wards_dashboard", label: "Wards", icon: Bed, path: "/hospital-wards" }] },
  { name: "ICU", roles: ["nurse","doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "icu_dashboard", label: "ICU", icon: Heart, path: "/hospital-icu" }] },
  { name: "Pharmacy", roles: ["pharmacist","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "pharmacy_dashboard", label: "Pharmacy", icon: Pill, path: "/hospital-pharmacy" }] },
  { name: "Doctor", roles: ["doctor","hospital_admin","hospital_it"] as JobRole[], tools: [{ key: "doctor_dashboard", label: "Doctor Dashboard", icon: Stethoscope, path: "/doctor-dashboard" }] },
];

export function HospitalPortalShell({ ctx, title, description, allowed, module, children }: Props) {
  const { loading, hospital, jobRole } = ctx;
  const rawRole = (ctx as any).rawRole || jobRole;
  const staffCode = (ctx as any).staffCode || (ctx as any).staffId || "";
  const { profile } = useAuth();
  const logoUrl = useHospitalLogo(hospital?.logo_path ?? null);
  const [serverKey, setServerKey] = useState("cloud");
  const [moduleOn, setModuleOn] = useState(true);
  const [dbAllowed, setDbAllowed] = useState<string[] | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ Reception: true, "Cashier / Billing": true });
  const hid = hospital?.id;
  const conn = useServerConnection(hid);
  const pathname = useRouterState({ select: s => s.location.pathname });
  const navigate = useNavigate();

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

  // HIDE OUTER TEAL SIDEBAR FROM YOUR SCREENSHOT - CRITICAL
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.id = 'hide-outer-hospital-sidebar';
    styleEl.innerHTML = `
      aside[data-sidebar="outer"], aside[data-sidebar="main"] { display: none !important; }
      /* Hide global layout for hospital portal - only ticked menu shows */
      body > div > div > aside:not([data-portal-sidebar="true"]) { display: none !important; }
    `;
    document.head.appendChild(styleEl);
    const interval = setInterval(() => {
      const allAsides = document.querySelectorAll('aside');
      if (allAsides.length > 1) {
        allAsides.forEach((el) => {
          const aside = el as HTMLElement;
          if (aside.getAttribute('data-portal-sidebar') !== 'true') {
            // Check if this is the outer green/teal sidebar - hide it
            if (aside.offsetWidth > 0 && !aside.closest('[data-hospital-portal="true"]')) {
              aside.style.display = 'none';
            }
          }
        });
      }
    }, 300);
    return () => {
      clearInterval(interval);
      document.getElementById('hide-outer-hospital-sidebar')?.remove();
      document.querySelectorAll('aside').forEach((el) => {
        (el as HTMLElement).style.display = '';
      });
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!jobRole && !rawRole) return;
    const roleKey = String(rawRole || jobRole || "").toLowerCase();
    const isReception = ["receptionist","hospital_receptionist","front_desk","hospital_staff","records_officer","staff"].includes(roleKey);
    if (isReception && pathname === "/hospital") {
      navigate({ to: "/hospital-reception" as any });
    }
  }, [loading, jobRole, rawRole, pathname, navigate]);

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center bg-white"><Loader2 className="h-6 w-6 animate-spin" style={{color:'#000'}} /><span className="ml-2 text-sm font-bold" style={{color:'#000'}}>{staffCode}...</span></div>;

  if (!hospital) {
    return <div className="mx-auto max-w-2xl px-4 py-16"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> No hospital linked</CardTitle></CardHeader><CardContent><Button style={{backgroundColor:'#0d9488', color:'white'}} onClick={()=>navigate({to: "/hospital-reception" as any})}>Go to Reception</Button></CardContent></Card></div>;
  }

  const normalizedRole = String(rawRole || jobRole || "").toLowerCase();
  const isAdmin = normalizedRole === "hospital_admin" || normalizedRole === "hospital_it";
  const isReceptionRole = ["hospital_receptionist","receptionist","front_desk","hospital_staff","nhis_front_desk","records_officer","staff"].includes(normalizedRole);
  const permitted = isAdmin || (jobRole !== null && allowed.includes(jobRole)) || allowed.includes(normalizedRole as JobRole) || allowed.includes("receptionist" as JobRole) || (isReceptionRole && (allowed.includes("hospital_receptionist" as JobRole) || allowed.includes("receptionist" as JobRole)));

  if (!permitted) {
    const targetPath = LEGACY_DASHBOARD[normalizedRole] || "/hospital-reception";
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{backgroundColor:'#ffffff'}}>
        <Card className="max-w-md w-full" style={{backgroundColor:'#ffffff', border:'2px solid #000'}}><CardHeader><CardTitle style={{color:'#000'}}>Redirecting {rawRole}...</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><p style={{color:'#000'}}>Role {rawRole} ({staffCode}) → {targetPath}</p><Button style={{backgroundColor:'#0d9488', color:'#ffffff', width:'100%'}} onClick={()=>navigate({to: targetPath as any})}>Go to {targetPath}</Button></CardContent></Card>
      </div>
    );
  }

  // ONLY TICKED MENU - IF DB ALLOWED EXISTS, SHOW ONLY TICKED
  let visibleGroups = ALL_GROUPS.filter(g => {
    if (isAdmin) return true;
    if (isReceptionRole) return ["Reception", "Cashier / Billing"].includes(g.name);
    return g.roles.includes(jobRole as JobRole) || g.roles.includes(normalizedRole as JobRole);
  }).map(g => {
    if (dbAllowed && !dbAllowed.includes("*")) {
      const filtered = g.tools.filter(t => dbAllowed.includes(t.key));
      return { ...g, tools: filtered };
    }
    return g;
  }).filter(g => g.tools.length > 0);

  const toggleGroup = (name: string) => setOpenGroups(o => ({ ...o, [name]: !o[name] }));
  const handleNav = (path: string) => { setShowSidebar(false); navigate({ to: path as any }); };

  return (
    // FULL SCREEN FIX - COVERS AND HIDES OUTER GREEN SIDEBAR - ONLY TICKED MENU VISIBLE
    <div data-hospital-portal="true" className="fixed inset-0 z-[9999] flex overflow-hidden" style={{backgroundColor:'#f1f5f9', position:'fixed', inset:0, zIndex:9999, width:'100vw', height:'100vh'}}>
      {/* SINGLE SIDEBAR - ONLY TICKED */}
      <aside data-portal-sidebar="true" className={`fixed lg:static inset-y-0 left-0 z-[10000] w-[300px] flex flex-col transition-transform duration-200 ${showSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`} style={{backgroundColor:'#0f172a', color:'#ffffff', borderRight:'3px solid #1e293b'}}>
        <div className="p-4 flex justify-between items-center" style={{backgroundColor:'#0f172a', borderBottom:'2px solid #1e293b'}}>
          <div className="flex items-center gap-3">
            <img src={logoUrl ?? dcoramedLogo} alt={hospital.name} className="h-10 w-10 rounded-xl bg-white p-1" style={{backgroundColor:'#ffffff'}} />
            <div className="min-w-0">
              <p className="text-[11px] font-black truncate" style={{color:'#2dd4bf'}}>{staffCode} • {isReceptionRole ? "RECEPTION ONLY" : String(rawRole || jobRole).replace(/_/g," ").toUpperCase()}</p>
              <p className="font-black text-sm truncate max-w-[150px]" style={{color:'#ffffff'}}>{hospital.name}</p>
            </div>
          </div>
          <button onClick={()=>setShowSidebar(false)} className="lg:hidden p-2 rounded" style={{backgroundColor:'#334155', color:'white'}}><X className="w-5 h-5"/></button>
        </div>

        <div className="p-3 flex-1 overflow-auto space-y-3" style={{backgroundColor:'#0f172a'}}>
          {visibleGroups.map(group => (
            <div key={group.name} className="space-y-1">
              <button onClick={()=>toggleGroup(group.name)} className="w-full flex items-center justify-between px-3 py-3 rounded-lg font-black text-xs" style={{backgroundColor:'#1e293b', color:'#ffffff', border:'1px solid #334155'}}>
                <span>{group.name.toUpperCase()}</span>{openGroups[group.name] ? <ChevronDown className="w-4 h-4"/> : <ChevronRight className="w-4 h-4"/>}
              </button>
              {openGroups[group.name] && (
                <div className="space-y-2 mt-2">
                  {group.tools.map(tool => {
                    const active = pathname === tool.path;
                    return (
                      <button key={tool.key} onClick={()=>handleNav(tool.path)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-bold text-left" style={{backgroundColor: active ? '#0d9488' : '#ffffff', color: active ? '#ffffff' : '#000000', border: active ? '2px solid #0f766e' : '2px solid #000000', display:'flex'}}>
                        <tool.icon className="w-5 h-5 shrink-0" style={{color: active ? '#fff' : '#000'}} /> {tool.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {visibleGroups.length===0 && <p className="text-xs px-3" style={{color:'#94a3b8'}}>No tools ticked. Ask admin to tick tools in Role Permissions for {staffCode}</p>}
        </div>

        <div className="p-3" style={{backgroundColor:'#0f172a', borderTop:'2px solid #1e293b'}}>
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl" style={{backgroundColor:'#1e293b', border:'1px solid #334155'}}>
            <ProfileAvatar path={profile?.avatar_url} name={profile?.full_name} className="h-8 w-8" />
            <div className="min-w-0 flex-1"><p className="text-xs font-bold truncate" style={{color:'#ffffff'}}>{profile?.full_name ?? "Staff"} • {staffCode}</p><p className="text-[11px] truncate" style={{color:'#94a3b8'}}>{rawRole ? (JOB_ROLE_LABEL[rawRole as JobRole] || rawRole) : jobRole ? JOB_ROLE_LABEL[jobRole] : jobRole} • {staffCode}</p></div>
            {isAdmin && <LocalServerStatus key={serverKey} hospitalId={hospital.id} />}
          </div>
        </div>
      </aside>

      {showSidebar && <div className="fixed inset-0 z-[9998] lg:hidden" onClick={()=>setShowSidebar(false)} style={{backgroundColor:'rgba(0,0,0,0.7)'}} />}

      <div className="flex-1 flex flex-col min-h-screen overflow-hidden" style={{backgroundColor:'#ffffff'}}>
        <div className="px-4 py-3 flex items-center gap-3 sticky top-0 z-20" style={{backgroundColor:'#ffffff', borderBottom:'2px solid #000000'}}>
          <button onClick={()=>setShowSidebar(true)} className="lg:hidden h-10 w-10 flex items-center justify-center rounded-lg font-black" style={{backgroundColor:'#000000', color:'#ffffff', border:'2px solid #000000', display:'flex'}}><Menu className="w-6 h-6"/></button>
          <div className="min-w-0"><p className="text-sm font-black truncate" style={{color:'#000000'}}>{title} {staffCode && `• ${staffCode}`}</p>{description && <p className="text-[11px] truncate" style={{color:'#000000'}}>{description}</p>}</div>
          <div className="ml-auto flex items-center gap-2"><Badge style={{backgroundColor:'#000000', color:'#ffffff', border:'2px solid #000000'}}>{staffCode}</Badge></div>
        </div>
        <div className="flex-1 overflow-auto" style={{backgroundColor:'#f8fafc'}}>
          <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
            <AnnouncementTicker hospitalId={hospital.id} audience="staff" />
            {isAdmin && conn.mode === "HYBRID_LOCAL" && conn.reachable === false ? <div className="mb-4 rounded-xl px-4 py-3 text-sm font-bold" style={{backgroundColor:'#fee2e2', color:'#991b1b', border:'2px solid #dc2626'}}>Local Server Unreachable.</div> : null}
            <OrderAlerts hospitalId={hospital.id} jobRole={jobRole} />
            {!moduleOn ? <Card style={{border:'2px solid #d97706', backgroundColor:'#fffbeb'}}><CardHeader><CardTitle style={{color:'#000'}}>Module inactive</CardTitle></CardHeader></Card> : <div className="space-y-4">{children}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
