import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { BedDouble, Wind, FlaskConical, Scan, Baby, Syringe, Pill, HeartPulse, Building2, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Props = { hospitalPatientId: string; patientName?: string; nhisLabel?: string; };

export function DoctorQuickActions({ hospitalPatientId, patientName, nhisLabel }: Props) {
  const navigate = useNavigate();
  const pid = hospitalPatientId;
  const go = (label: string, to: string) => {
    toast.success(`Opening ${label} for ${patientName || pid}`);
    navigate({ to: to as any, search: { patientId: pid, hospitalPatientId: pid, patientName, service: label } as any });
  };
  const actions = [
    { label: "Admit patient", icon: BedDouble, color: "bg-[#0e7490] text-white", to: "/hospital-admissions" },
    { label: "Oxygen", icon: Wind, color: "bg-[#06b6d4] text-white", to: "/hospital-oxygen" },
    { label: "Lab test", icon: FlaskConical, color: "bg-[#059669] text-white", to: "/hospital-diagnostics" },
    { label: "Scan / X-ray", icon: Scan, color: "bg-[#8b8fe6] text-white", to: "/hospital-diagnostics" },
    { label: "Antenatal", icon: Baby, color: "bg-[#f59e0b] text-white", to: "/hospital-boarding" },
    { label: "Injections / IV", icon: Syringe, color: "bg-[#ef4444] text-white", to: "/hospital-injections" },
    { label: "Prescribe", icon: Pill, color: "bg-[#0e7490] text-white", to: "/hospital-pharmacy" },
    { label: "Nursing care", icon: HeartPulse, color: "bg-[#10b981] text-white", to: "/hospital-nurse" },
    { label: "Wards", icon: Building2, color: "bg-[#a5a6f6] text-white", to: "/hospital-boarding" },
    { label: "NHIS billing", icon: Receipt, color: "bg-[#06b6d4] text-white", to: "/hospital-billing-dashboard" },
  ];
  return (
    <Card className="border-2 border-[#0e7490]/20 rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between py-3">
        <CardTitle className="text-sm font-semibold">Patient services</CardTitle>
        <Badge className="bg-[#059669] text-white text-[11px]">{nhisLabel || "NHIS / HMO - Leadway Health"}</Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {actions.map((a) => (
          <Button key={a.label} onClick={() => go(a.label, a.to)} className={`h-[64px] flex flex-col gap-1 rounded-xl cursor-pointer hover:opacity-90 hover:scale-[1.02] transition-all ${a.color}`}>
            <a.icon className="w-5 h-5" />
            <span className="text-[11px] font-semibold">{a.label}</span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
