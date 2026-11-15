// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-patients")({
  component: HospitalPatientsPage,
});

function HospitalPatientsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<any>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [vitals, setVitals] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [drugs, setDrugs] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const cameFromDoctor = useMemo(() => { try { return new URLSearchParams(window.location.search).has("patient"); } catch { return false; } }, []);
  const urlId = useMemo(() => {
    try { return new URLSearchParams(window.location.search).get("patient"); } catch { return null; }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
      const list = data || [];
      setRows(list);
      if (urlId) {
        const found = list.find((r: any) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId);
        if (found) setSel(found);
      }
      setLoading(false);
    })();
  }, [urlId]);

  // Load detail when sel changes - NOW INCLUDES DIAGNOSES
  useEffect(() => {
    if (!sel?.id) { setVisits([]); setVitals([]); setResults([]); setDrugs([]); setDiagnoses([]); return; }
    (async () => {
      const pid = sel.id;
      const [v1, v2, v3, v4, v5] = await Promise.all([
        supabase.from("hospital_visits").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_vitals").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_lab_results").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_prescriptions").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        // NEW: Diagnoses from fixed table
        supabase.from("hospital_diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
      ]);
      setVisits(v1.data || []);
      setVitals(v2.data || []);
      setResults(v3.data || []);
      setDrugs(v4.data || []);
      let dx = v5.data || [];
      // Fallback to old diagnoses table if empty
      if (!dx.length) {
        const { data } = await supabase.from("diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false });
        if (data?.length) dx = data;
      }
      setDiagnoses(dx);
      if (!(v1.data || []).length) {
        const { data } = await supabase.from("visits").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
        if (data?.length) setVisits(data);
      }
    })();
  }, [sel?.id]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r: any) => [r.full_name, r.name, r.phone, r.hospital_number, r.folder, r.folder_no].join(" ").toLowerCase().includes(s));
  }, [rows, q]);

  const premiumPatient = sel ? {
    ...sel,
    full_name: sel.full_name || sel.name,
    hospital_number: sel.hospital_number || sel.folder || sel.folder_no || sel.id,
    folder: sel.folder || sel.folder_no,
    phone: sel.phone || sel.phone_number,
    age: sel.age,
    sex: sel.sex || sel.gender,
    gender: sel.gender || sel.sex,
    blood_group: sel.blood_group || sel.blood_type,
    blood_type: sel.blood_type || sel.blood_group,
    genotype: sel.genotype,
    allergies: sel.allergies,
    medical_history: sel.medical_history || sel.history,
    vitals,
    labs: results,
    results,
    prescriptions: drugs,
    drugs,
    visits,
    diagnoses,
    diagnosis_history: diagnoses,
  } : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4">
        {cameFromDoctor && sel && (
          <div className="flex flex-wrap gap-2 mb-4">
            <Button className="rounded-full bg-[#0056D2] text-white hover:bg-[#0a2e22]" onClick={() => { window.location.href = "/hospital-doctor-dashboard"; }}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Waiting for Review
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => setSel(null)}>Back to list</Button>
          </div>
        )}
        <div className={cameFromDoctor && sel ? "hidden" : "flex flex-wrap items-center justify-between gap-3 mb-4"}>
          <div>
            <h1 className="text-2xl font-black text-[#0056D2]">Patients</h1>
            <p className="text-sm text-slate-500">Your hospital&apos;s patient list. Select a patient to see their file.</p>
          </div>
          {sel && (
            <div className="flex gap-2">
              {cameFromDoctor && (
                <Button className="rounded-full bg-[#0056D2] text-white hover:bg-[#0a2e22]" onClick={() => { window.location.href = "/hospital-doctor-dashboard"; }}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back to Waiting for Review
                </Button>
              )}
              <Button variant="outline" className="rounded-full" onClick={() => setSel(null)}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to list
            </Button>
            </div>
          )}
        </div>

        <div className={cameFromDoctor && sel ? "block" : "grid lg:grid-cols-[360px_1fr] gap-4 items-start"}>
          {!(cameFromDoctor && sel) && (
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-3 border-b">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, folder, or phone" className="pl-9" />
                </div>
              </div>
              <div className="max-h-[75vh] overflow-auto divide-y">
                {loading && <p className="p-6 text-sm text-slate-500">Loading patients…</p>}
                {!loading && filtered.length === 0 && <p className="p-6 text-sm text-slate-500">No patients found.</p>}
                {filtered.map((r: any) => {
                  const name = r.full_name || r.name || "Patient";
                  const active = sel?.id === r.id;
                  return (
                    <button key={r.id} onClick={() => setSel(r)} className={`w-full text-left p-3 flex gap-3 items-center hover:bg-slate-50 ${active ? "bg-blue-50 border-l-4 border-[#0056D2]" : ""}`}>
                      <div className="h-10 w-10 shrink-0 rounded-full bg-[#0056D2] text-white grid place-items-center font-bold text-xs">{name.slice(0, 2).toUpperCase()}</div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold truncate">{name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{r.hospital_number || r.folder || ""} • {r.phone || ""}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] shrink-0">{r.payer_type || "—"}</Badge>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
          )}
          <div>
            {!sel && (
              <Card><CardContent className="p-10 text-center"><p className="font-bold">Select a patient</p><p className="text-sm text-slate-500 mt-1">Click any patient on the left, or come from Doctor → View Patient Profile.</p></CardContent></Card>
            )}
            {sel && premiumPatient && (
              <PatientProfilePremium
                patient={premiumPatient}
                hospitalName="Vicar Specialist Hospital"
                doctorName="Doctor"
                onClose={() => setSel(null)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
