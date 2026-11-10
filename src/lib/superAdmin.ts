import { createFileRoute, Link } from "@tanstack/react-router";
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

// Role & Access Helpers
export const isSuperAdmin = (role: string) => 
  role === 'hospital_admin' || role === 'hospital_it' || role === 'super_admin' || role === 'platform_admin';

export const canAccessPortal = (userRole: string, portal: string) => {
  if (isSuperAdmin(userRole)) return true;
  return true;
};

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
  const [stats, setStats] = useState<SystemStats>({ totalHospitals: 1, totalPatients: 0, totalEncounters: 0, activeModules: PLATFORM_MODULES.length });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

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
    void loadPlatformStats();
  }, [loadPlatformStats]);

  const filteredModules = PLATFORM_MODULES.filter(m => 
    m.name.toLowerCase().includes(query.toLowerCase()) || 
    m.desc.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Platform Administrator Control Panel"
      referenceLayout="platform_admin"
      description="Central command center for monitoring all hospital modules, database architecture, and system metrics."
      allowed={["hospital_admin", "hospital_it", "platform_admin", "super_admin"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#3D1E6B] text-white rounded-3xl p-6 shadow-sm border border-purple-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-
