import { useNavigate } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { BedDouble, Wind, FlaskConical, Scan, Baby, Syringe, Pill, HeartPulse, Building2, Receipt, Search, Loader2, Stethoscope, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type Props = { hospitalPatientId: string; patientName?: string; nhisLabel?: string; };
type IcdResult = { code: string; title: string; };

export function DoctorQuickActions({ hospitalPatientId, patientName, nhisLabel }: Props) {
  const navigate = useNavigate();
  const pid = hospitalPatientId;
  const [diagTerm, setDiagTerm] = useState("");
  const [icdResults, setIcdResults] = useState<IcdResult[]>([]);
  const [icdLoading, setIcdLoading] = useState(false);
  const [selectedDiag, setSelectedDiag] = useState<IcdResult | null>(null);

  const go = (label: string, to: string) => {
    toast.success(`Opening ${label} for ${patientName || pid}`);
    navigate({ to: to as any, search: { patientId: pid, hospitalPatientId: pid, patientName, service: label, diagnosis: selectedDiag, diagnosisCode: selectedDiag?.code } as any });
  };

  // CLOUDFLARE WORKER SAFE - No supabase functions, direct NLM ICD-10
  const searchIcd = useCallback(async (term: string) => {
    setDiagTerm(term);
    if (term.trim().length < 2) {
      setIcdResults([]);
      return;
    }
    setIcdLoading(true);
    try {
      // Cloudflare Workers allows this external fetch - CORS enabled
      const res = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(term)}&maxList=20`,
        { 
          headers: { 'Accept': 'application/json' },
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      // json[3] = [[code, displayName], ...]
      const results: IcdResult[] = (json[3] || []).map((r: any) => ({
        code: r[0],
        title: r[1],
      }));
      setIcdResults(results);
    } catch (e) {
      console.error("[ICD] fetch failed:", e);
      setIcdResults([]);
    } finally {
      setIcdLoading(false);
    }
  }, []);

  const clearDiag = () => {
    setSelectedDiag(null);
    setDiagTerm("");
    setIcdResults([]);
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
        <CardTitle className="text-sm font-semibold flex items-center gap-2"><Stethoscope className="w-4 h-4"/> Patient services</CardTitle>
        <Badge className="bg-[#059669] text-white text-[11px]">{nhisLabel || "NHIS / HMO - Leadway Health"}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* ICD-10 WHO DIAGNOSIS - Cloudflare Worker Compatible */}
        <div className="bg-slate-50 border rounded-xl p-3 space-y-2">
          <label className="text-xs font-bold uppercase text-slate-600 flex items-center justify-between">
            Primary Diagnosis (ICD-10 WHO)
            {selectedDiag && <button onClick={clearDiag} className="text-[10px] flex items-center gap-1 text-red-600 hover:underline"><X className="w-3 h-3"/>Clear</button>}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"/>
            <Input 
              value={diagTerm} 
              onChange={(e)=> searchIcd(e.target.value)} 
              placeholder="e.g Malaria, Typhoid, Hypertension" 
              className="pl-9 bg-white"
            />
            {icdLoading && <Loader2 className="w-4 h-4 absolute right-3 top-2.5 animate-spin text-teal-600"/>}
          </div>
          {selectedDiag && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-2 rounded-lg flex justify-between items-center">
              <span><b>{selectedDiag.code}</b> - {selectedDiag.title}</span>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded">✓ Selected</span>
            </div>
          )}
          {icdResults.length > 0 && !selectedDiag && (
            <div className="max-h-48 overflow-auto bg-white border rounded-lg divide-y shadow-sm">
              {icdResults.slice(0,12).map((r,i)=>(
                <button 
                  key={`${r.code}-${i}`} 
                  type="button" 
                  onClick={()=> { 
                    setSelectedDiag(r); 
                    setIcdResults([]); 
                    setDiagTerm(`${r.code} - ${r.title}`); 
                    toast.success(`Diagnosis selected: ${r.code}`);
                  }} 
                  className="w-full text-left p-2.5 text-xs hover:bg-teal-50 flex flex-col"
                >
                  <b className="text-teal-700 text-[13px]">{r.code}</b> 
                  <span className="text-slate-600">{r.title}</span>
                </button>
              ))}
            </div>
          )}
          {diagTerm.length >= 2 && !icdLoading && icdResults.length === 0 && !selectedDiag && (
            <p className="text-[11px] text-slate-400">No ICD-10 match for "{diagTerm}"</p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {actions.map((a) => (
            <Button key={a.label} onClick={() => go(a.label, a.to)} className={`h-[64px] flex flex-col gap-1 rounded-xl cursor-pointer hover:opacity-90 hover:scale-[1.02] transition-all ${a.color}`}>
              <a.icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold">{a.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
