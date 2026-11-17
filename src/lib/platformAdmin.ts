import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Building2,
  Layers,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  FlaskConical,
  Image as ImageIcon,
  FileText,
  CreditCard,
  Users,
  Activity,
  Search,
  ExternalLink,
  RefreshCw,
  Server,
  Cpu
} from "lucide-react";

// PLATFORM ADMIN - ONLY this email. NOT hospital_admin, NOT hospital_it.
// Platform Admin = D-Coramed owner, sees ALL hospitals. Hospital Admin = 1 hospital only.
export const PLATFORM_ADMIN_EMAIL = "enemari2023@gmail.com";

export const isPlatformAdmin = (email?: string | null) =>
  (email || "").trim().toLowerCase() === PLATFORM_ADMIN_EMAIL;

export const canAccessPlatformAdmin = (email?: string | null) => isPlatformAdmin(email);

export const Route = createFileRoute("/_authenticated/platform-admin")({
  head: () => ({
    meta: [
      { title: "Platform Admin & Module Explorer — D-Coramed" },
      { name: "description", content: "Central platform administrator control panel to manage all hospital modules, view system architecture, and monitor platform performance." },
    ],
  }),
  component: PlatformAdminPanel,
});

type SystemStats = {
  totalHospitals: number;
  totalPatients: number;
  totalEncounters: number;
  activeModules: number;
};

const PLATFORM_MODULES = [
  { name: "Reception & Front Desk", route: "/_authenticated/hospital-reception", icon: Users, desc: "Patient registration, walk-in check-ins, and department dispatch.", status: "Active" },
  { name: "Triage & Vitals Station", route: "/_authenticated/hospital-nurse", icon: HeartPulse, desc: "Vital signs recording, triage observations, and WhatsApp clinician alerts.", status: "Active" },
  { name: "Doctor Professional Workstation", route: "/_authenticated/hospital-doctor-dashboard", icon: Stethoscope, desc: "SOAP notes, patient 360 charts, prescriptions, and direct nurse chat.", status: "Active" },
  { name: "Radiology & Imaging Suite", route: "/_authenticated/hospital-radiology", icon: ImageIcon, desc: "Imaging queues, DICOM/scan uploads, and radiologist report sign-off.", status: "Active" },
  { name: "Laboratory & Pathology", route: "/_authenticated/hospital-lab", icon: FlaskConical, desc: "Test requisitions, quantitative parameter values, and pathologist sign-off.", status: "Active" },
  { name: "NHIS & HMO Management Desk", route: "/_authenticated/hospital-nhis", icon: ShieldCheck, desc: "HMO enrollments, direct vitals check-ins, and prescription pre-authorizations.", status: "Active" },
  { name: "NHIS Vetting & Billing Dashboard", route: "/_authenticated/hospital-billing-dashboard", icon: CreditCard, desc: "Claim vetting performance analytics, approval velocity, and billing.", status: "Active" },
  { name: "Patient Portal & Care History", route: "/_authenticated/hospital-patient-portal", icon: FileText, desc: "Patient view of visits, vitals timeline, allergy alerts, and Paystack checkout.", status: "Active" },
];

function PlatformAdminPanel() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const [stats, setStats] = useState<SystemStats>({ totalHospitals: 1, totalPatients: 0, totalEncounters: 0, activeModules: PLATFORM_MODULES.length });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [authorized, setAuthorized] = useState(false);

  // PLATFORM ADMIN GATE - ONLY enemari2023@gmail.com
  // Hospital Admins, Doctors, Nurses, IT staff are BLOCKED here
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!isPlatformAdmin(data.user?.email)) {
        navigate({ to: "/" as never });
      } else {
        setAuthorized(true);
      }
    });
  }, [navigate]);

  const loadPlatformStats = useCallback(async () => {
    setLoading(true);
    try {
      const [hospitalsRes, patientsRes, encountersRes] = await Promise.all([
        supabase.from("hospitals").select("id", { count: "exact", head: true }),
        supabase.from("hospital_patients").select("id", { count: "exact", head: true }),
        supabase.from("hospital_encounters").select("id", { count: "exact", head: true }),
      ]);

      setStats({
        totalHospitals: hospitalsRes.count ?? 1,
        totalPatients: patientsRes.count ?? 0,
        totalEncounters: encountersRes.count ?? 0,
        activeModules: PLATFORM_MODULES.length,
      });
    } catch (err) {
      console.error("Error loading platform metrics:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authorized) void loadPlatformStats();
  }, [authorized, loadPlatformStats]);

  const filteredModules = PLATFORM_MODULES.filter(m =>
    m.name.toLowerCase().includes(query.toLowerCase()) ||
    m.desc.toLowerCase().includes(query.toLowerCase())
  );

  if (!authorized) return null;

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Platform Administrator Control Panel"
      referenceLayout="platform_admin"
      description="Central command center for monitoring all hospital modules, database architecture, and system metrics."
      allowed={["platform_admin"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0056D2] text-white rounded-3xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <Badge className="bg-white/20 text-white border-0">Platform Admin Only</Badge>
            </div>
            <h1 className="text-2xl font-bold mt-2">D-Coramed Platform Admin</h1>
            <p className="text-white/80 text-sm mt-1">Signed in as enemari2023@gmail.com — Full platform access</p>
          </div>
          <Button variant="secondary" onClick={() => void loadPlatformStats()} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4" /> Hospitals</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{loading ? "—" : stats.totalHospitals}</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Users className="h-4 w-4" /> Patients</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{loading ? "—" : stats.totalPatients}</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Activity className="h-4 w-4" /> Encounters</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{loading ? "—" : stats.totalEncounters}</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Layers className="h-4 w-4" /> Modules</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{stats.activeModules}</CardContent></Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search modules..." className="pl-9" />
        </div>

        {/* Modules */}
        <div className="grid md:grid-cols-2 gap-4">
          {filteredModules.map((m) => (
            <Card key={m.name}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><m.icon className="h-5 w-5 text-[#0056D2]" /> {m.name}</span>
                  <Badge>{m.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{m.desc}</p>
                <Link to={m.route as never} className="inline-flex items-center gap-1 text-sm font-medium text-[#0056D2] mt-3">
                  Open <ExternalLink className="h-3 w-3" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Server className="h-3 w-3" /> <Cpu className="h-3 w-3" /> Platform metrics loaded from Supabase
        </div>
      </div>
    </HospitalPortalShell>
  );
}
