// @ts-nocheck
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CheckCircle, ClipboardList, Loader2, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-seen-today")({
  component: DoctorSeenToday,
});

// Same cleaning as the doctor dashboard: never show the old Front Desk routing label.
function cleanChiefComplaint(v: any) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/NHIS\/HMO Front Desk/i.test(s)) return "";
  return s;
}

type SeenRow = {
  encounter_id: string;
  patient_id: string;
  name: string;
  mrn: string;
  phone: string;
  chief_complaint: string;
  closed_at: string;
  diagnosis: string;
  clinical_note: string;
};

function DoctorSeenToday() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const myStaffId = (ctx as any).staffId ?? null;
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<SeenRow[]>([]);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      let q = supabase
        .from("hospital_encounters")
        .select("id, hospital_patient_id, chief_complaint, closed_at")
        .eq("hospital_id", hospitalId)
        .eq("status", "completed")
        .gte("closed_at", today + "T00:00:00")
        .lte("closed_at", today + "T23:59:59")
        .order("closed_at", { ascending: false })
        .limit(100);
      // Seen Today is per-doctor when we know who the doctor is.
      // If staffId is missing, fall back to the whole hospital so the page still works.
      if (myStaffId) q = q.eq("assigned_doctor_staff_id", myStaffId);
      const sEnc = await q;
      const encs = sEnc.data || [];
      if (!encs.length) { setRows([]); return; }

      const pIds = [...new Set(encs.map((e: any) => e.hospital_patient_id).filter(Boolean))];
      const encIds = encs.map((e: any) => e.id);
      const pp = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone").in("id", pIds);
      const byP = new Map((pp.data || []).map((p: any) => [p.id, p]));

      const dx = await supabase.from("hospital_diagnoses").select("encounter_id, diagnosis_name, description, icd10_code").in("encounter_id", encIds);
      const dxByEnc = new Map<string, string[]>();
      (dx.data || []).forEach((d: any) => {
        const label = [d.icd10_code, d.diagnosis_name || d.description].filter(Boolean).join(" ").trim();
        if (!label) return;
        if (!dxByEnc.has(d.encounter_id)) dxByEnc.set(d.encounter_id, []);
        dxByEnc.get(d.encounter_id)!.push(label);
      });

      const nt = await supabase.from("hospital_clinical_notes").select("encounter_id, assessment, diagnosis").in("encounter_id", encIds).order("created_at", { ascending: false });
      const noteByEnc = new Map<string, string>();
      (nt.data || []).forEach((n: any) => {
        if (!noteByEnc.has(n.encounter_id)) noteByEnc.set(n.encounter_id, String(n.assessment || n.diagnosis || ""));
      });

      setRows(encs.map((e: any) => {
        const p: any = byP.get(e.hospital_patient_id) || {};
        return {
          encounter_id: e.id,
          patient_id: e.hospital_patient_id,
          name: p.full_name || "Patient",
          mrn: p.mrn || p.patient_code || "",
          phone: p.phone || "",
          chief_complaint: cleanChiefComplaint(e.chief_complaint),
          closed_at: e.closed_at,
          diagnosis: (dxByEnc.get(e.id) || []).join(", "),
          clinical_note: noteByEnc.get(e.id) || "",
        };
      }));
    } catch (e) {
      toast.error((e as any).message || "Could not load Patients Seen Today");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [hospitalId, myStaffId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`doctor-seen-today-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const filtered = rows.filter((r) => (r.name + " " + r.mrn + " " + r.chief_complaint + " " + r.diagnosis).toLowerCase().includes(search.toLowerCase()));

  return (
    <HospitalPortalShell ctx={ctx} title="Patients Seen Today" allowed={["hospital_admin", "doctor"]}>
      <div className="p-4 sm:p-6 space-y-4">
        <div className="rounded-[22px] bg-emerald-600 p-5 text-white shadow-xl">
          <div className="flex flex-wrap justify-between gap-3 items-start">
            <div>
              <p className="text-emerald-100 text-[11px] font-black uppercase flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Doctor — Seen Today</p>
              <h1 className="text-[20px] font-black mt-1">Patients Seen Today — {rows.length}</h1>
              <p className="text-emerald-50 text-xs mt-1">Finished consultations are saved here. They no longer sit in the Live Queue.</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })} size="sm" className="rounded-full bg-white text-emerald-700 font-black h-9 text-xs">← Back to Doctor Dashboard</Button>
              <Button onClick={() => void load()} size="sm" className="rounded-full bg-emerald-800 text-white font-black h-9 text-xs"><RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`} />Refresh</Button>
            </div>
          </div>
          <div className="relative mt-4 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search seen patients — name, MRN, complaint, diagnosis…" className="pl-10 h-10 rounded-full bg-white text-slate-900 text-sm" />
          </div>
        </div>

        <Card className="rounded-[22px] border-emerald-200 shadow-xl overflow-hidden">
          <CardHeader className="bg-emerald-50 border-b py-3">
            <CardTitle className="text-sm font-black flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600" /> Patient Seen Today — {filtered.length}{search ? ` of ${rows.length}` : ""}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-600" /><p className="text-sm text-slate-500 mt-2">Loading seen patients…</p></div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center">
                <ClipboardList className="w-10 h-10 mx-auto text-emerald-300 mb-3" />
                <p className="text-sm font-bold text-slate-600">{search ? `No seen patient matches "${search}"` : "No patient seen yet today"}</p>
                <p className="text-[11px] text-slate-400 mt-1">{search ? "Clear the search to see all seen patients." : "Finish a consultation and the patient will be saved here — Live Queue will reduce."}</p>
                {!search && <Button size="sm" className="mt-4 rounded-full bg-[#0056D2]" onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })}>Go to Live Queue</Button>}
              </div>
            ) : (
              <div className="divide-y">
                {filtered.map((s) => (
                  <div key={s.encounter_id} className="p-4 flex justify-between gap-3 items-start">
                    <div className="flex gap-3 min-w-0">
                      <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white grid place-items-center font-black text-xs shrink-0">{String(s.name || "P").charAt(0)}</div>
                      <div className="min-w-0">
                        <p className="text-sm font-black">{s.name} <span className="text-[11px] text-slate-400 font-normal">{s.mrn}</span></p>
                        <p className="text-[11px] text-slate-500">{s.chief_complaint || "Consult"} {s.closed_at ? `— Seen ${new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}{s.phone ? ` — ${s.phone}` : ""}</p>
                        {s.diagnosis ? <p className="text-[11px] text-slate-600 mt-1"><b>Diagnosis:</b> {s.diagnosis}</p> : null}
                        {s.clinical_note ? <p className="text-[11px] text-slate-500 mt-1 whitespace-pre-wrap"><b>Clinical Notes:</b> {s.clinical_note}</p> : null}
                      </div>
                    </div>
                    <Badge className="bg-emerald-600 text-white text-[10px] shrink-0">SEEN TODAY</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
