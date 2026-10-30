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
    if (!selectedDiag) {
      toast.error("Please select a diagnosis first");
      return;
    }
    toast.success(`${label} for ${patientName || pid}`);
    navigate({ to: to as any, search: { patientId: pid, hospitalPatientId: pid, patientName, service: label, diagnosis: selectedDiag, diagnosisCode: selectedDiag?.code } as any });
  };

  const searchIcd = useCallback(async (term: string) => {
    setDiagTerm(term);
    if (term.trim().length < 2) {
      setIcdResults([]);
      return;
    }
    setIcdLoading(true);
    try {
      const res = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(term)}&maxList=15`,
        { headers: { 'Accept': 'application/json' } }
      );
      const json = await res.json();
      // CLEANUP - Remove all verbose debug suffixes from title
      const results: IcdResult[] = (json[3] || []).map((r: any) => {
        let title = String(r[1]);
        // Remove: "• PLATFORM...", "- PLATFORM ICD-10 Table - Works Generally - WHO" etc
        title = title.split("•")[0].split(" - PLATFORM")[0].split(" - WHO")[0].split(" - PLATFORM")[0].replace(/Works Generally/gi,"").replace(/WHO ICD-10.*/gi,"").trim();
        return { code: r[0], title };
      });
      setIcdResults(results);
    } catch (e) {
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
    { label: "Admit", icon: BedDouble, color: "bg-[#0e7490] text-white", to: "/hospital-admissions" },
    { label: "Oxygen", icon: Wind, color: "bg-[#06b6d4] text-white", to: "/hospital-oxygen" },
    { label: "Lab", icon: FlaskConical, color: "bg-[#059669] text-white", to: "/hospital-diagnostics" },
    { label: "Radiology", icon: Scan, color: "bg-[#8b8fe6] text-white", to: "/hospital-diagnostics" },
    { label: "Antenatal", icon: Baby, color: "bg-[#f59e0b] text-white", to: "/hospital-boarding" },
    { label: "Injection", icon: Syringe, color: "bg-[#ef4444] text-white", to: "/hospital-injections" },
    { label: "Pharmacy", icon: Pill, color: "bg-[#0e7490] text-white", to: "/hospital-pharmacy" },
    { label: "Nursing", icon: HeartPulse, color: "bg-[#10b981] text-white", to: "/hospital-nurse" },
    { label: "Ward", icon: Building2, color: "bg-[#a5a6f6] text-white", to: "/hospital-boarding" },
    { label: "Billing", icon: Receipt, color: "bg-[#06b6d4] text-white", to: "/hospital-billing-dashboard" },
  ];

  return (
    <Card className="border border-slate-200 rounded-2xl shadow-sm bg-white">
      <CardHeader className="flex flex-row items-center justify-between py-3 border-b bg-slate-50/50 rounded-t-2xl">
        <CardTitle className="text-[12px] font-bold tracking-widest flex items-center gap-2 text-slate-800"><Stethoscope className="w-4 h-4 text-[#0e7490]"/> PATIENT SERVICES</CardTitle>
        <Badge className="bg-emerald-600 text-white text-[10px] px-2 py-0">{nhisLabel || "NHIS / HMO"}</Badge>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {/* PROFESSIONAL DIAGNOSIS - NO DEBUG TEXT */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
            Primary Diagnosis (WHO ICD-10)
            {selectedDiag && <button onClick={clearDiag} className="text-[10px] flex items-center gap-1 text-slate-500 hover:text-red-600"><X className="w-3 h-3"/>Clear</button>}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400"/>
            <Input 
              value={diagTerm} 
              onChange={(e)=> searchIcd(e.target.value)} 
              placeholder="Search diagnosis e.g. Malaria, Typhoid, Hypertension" 
              className="pl-9 bg-white border-slate-200 h-10 text-[13px] rounded-lg"
            />
            {icdLoading && <Loader2 className="w-4 h-4 absolute right-3 top-3 animate-spin text-teal-600"/>}
          </div>

          {selectedDiag && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs p-2.5 rounded-lg flex justify-between items-center">
              <span><b>{selectedDiag.code}</b> — {selectedDiag.title}</span>
              <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full">Selected</span>
            </div>
          )}

          {icdResults.length > 0 && !selectedDiag && (
            <div className="max-h-48 overflow-auto bg-white border rounded-lg divide-y shadow-lg">
              {icdResults.map((r,i)=>(
                <button 
                  key={`${r.code}-${i}`} 
                  type="button" 
                  onClick={()=> { 
                    setSelectedDiag(r); 
                    setIcdResults([]); 
                    setDiagTerm(`${r.code} - ${r.title}`); 
                    toast.success(`${r.code} selected`);
                  }} 
                  className="w-full text-left p-2.5 text-xs hover:bg-teal-50 flex flex-col transition-colors"
                >
                  <b className="text-teal-700 text-[13px]">{r.code}</b> 
                  <span className="text-slate-600">{r.title}</span>
                </button>
              ))}
            </div>
          )}
          {diagTerm.length >= 2 && !icdLoading && icdResults.length === 0 && !selectedDiag && (
            <p className="text-[11px] text-slate-400">No match found</p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {actions.map((a) => (
            <Button key={a.label} onClick={() => go(a.label, a.to)} className={`h-[56px] flex flex-col gap-1 rounded-xl text-[11px] ${a.color}`}>
              <a.icon className="w-5 h-5" />
              {a.label}
            </Button>
          ))}
        </div>

        {selectedDiag && (
          <p className="text-[10px] text-center text-slate-400">
            Patient: {patientName || pid} • Dx: {selectedDiag.code}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
