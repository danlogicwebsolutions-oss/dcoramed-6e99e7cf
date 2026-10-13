import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { BedDouble, Wind, FlaskConical, Scan, Baby, Syringe, Pill, HeartPulse, Building2, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getHospitalEncounters, createHospitalEncounter } from "@/lib/hospital-encounter.functions";

type Props = {
  patientId: string;
  hospitalPatientId: string;
  patientName?: string;
  nhisLabel?: string;
};

export function DoctorQuickActions({ patientId, hospitalPatientId, patientName, nhisLabel }: Props) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const getEncounters = useServerFn(getHospitalEncounters);
  const createEncounter = useServerFn(createHospitalEncounter);

  const ensureOpenVisit = async () => {
    try {
      const list: any = await getEncounters({ data: { hospitalPatientId } as any });
      const open = list?.find((e: any) => e.status!== "closed" && e.status!== "completed");
      if (open) return open;
      // auto-create reception visit so buttons work
      const created: any = await createEncounter({ data: { hospitalPatientId, type: "reception", note: "Auto-opened from Patient services quick actions" } as any });
      return created;
    } catch {
      return { id: hospitalPatientId }; // fallback - allow navigation anyway
    }
  };

  const go = async (service: string, path: string) => {
    setLoading(service);
    const encounter = await ensureOpenVisit();
    setLoading(null);
    if (!encounter) {
      toast.error("Could not open visit");
      return;
    }
    // Navigate with patient context so right page opens
    navigate({
      to: path as any,
      search: { patientId: hospitalPatientId, hospitalPatientId, service, encounterId: encounter.id, patientName } as any,
    });
    toast.success(`Opening ${service} for ${patientName || hospitalPatientId}`);
  };

  const actions = [
    { key: "admit", label: "Admit patient", icon: BedDouble, color: "bg-[#0e7490] hover:bg-[#0e6a83] text-white", path: "/hospital-workspace", service: "admit" },
    { key: "oxygen", label: "Oxygen", icon: Wind, color: "bg-[#06b6d4] hover:bg-[#0891b2] text-white", path: "/hospital-workspace", service: "oxygen" },
    { key: "lab", label: "Lab test", icon: FlaskConical, color: "bg-[#059669] hover:bg-[#047857] text-white", path: "/hospital-workspace", service: "lab" },
    { key: "scan", label: "Scan / X-ray", icon: Scan, color: "bg-[#8b8fe6] hover:bg-[#7a7ed0] text-white", path: "/hospital-workspace", service: "scan" },
    { key: "antenatal", label: "Antenatal", icon: Baby, color: "bg-[#f59e0b] hover:bg-[#d97706] text-white", path: "/hospital-workspace", service: "antenatal" },
    { key: "injection", label: "Injections / IV", icon: Syringe, color: "bg-[#ef4444] hover:bg-[#dc2626] text-white", path: "/hospital-workspace", service: "injection" },
    { key: "prescribe", label: "Prescribe", icon: Pill, color: "bg-[#0e7490] hover:bg-[#0e6a83] text-white", path: "/hospital-workspace", service: "prescribe" },
    { key: "nursing", label: "Nursing care", icon: HeartPulse, color: "bg-[#10b981] hover:bg-[#059669] text-white", path: "/hospital-workspace", service: "nursing" },
    { key: "wards", label: "Wards", icon: Building2, color: "bg-[#a5a6f6] hover:bg-[#8b8fe6] text-white", path: "/hospital-workspace", service: "wards" },
    { key: "billing", label: "NHIS billing", icon: Receipt, color: "bg-[#06b6d4] hover:bg-[#0891b2] text-white", path: "/hospital-billing", service: "nhis" },
  ];

  return (
    <Card className="border-2 border-[#0e7490]/20 rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">Patient services</CardTitle>
        <Badge className="bg-[#059669] text-white text-[11px]">{nhisLabel || "NHIS / HMO - Leadway Health"}</Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {actions.map((a) => (
          <Button
            key={a.key}
            disabled={loading === a.service}
            onClick={() => go(a.service, a.path)}
            className={`h-[64px] flex flex-col gap-1 rounded-xl shadow-sm cursor-pointer ${a.color} disabled:opacity-60`}
          >
            <a.icon className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-tight">{loading === a.service? "Opening..." : a.label}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
