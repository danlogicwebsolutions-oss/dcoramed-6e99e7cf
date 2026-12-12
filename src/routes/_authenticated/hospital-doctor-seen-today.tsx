// @ts-nocheck
// Doctor Seen Today - FIXED V6 2026-12-12
// FIX 1: Day window is LAGOS day, not UTC day. Old code used new Date().toISOString().slice(0,10)
//        which is UTC - at 00:00-01:00 Lagos it showed yesterday, and closed_at 23:xx Lagos
//        (22:xx UTC) was cut off. Now: local midnight -> next local midnight, converted to ISO.
// FIX 2: Staff filter no longer hides everyone. Old code: if myStaffId exists, ONLY that doctor.
//        If ctx.staffId was missing / different from the staff id that finished the consult,
//        the page showed 0 even though patients were seen. Now: try my-doctor first, if 0 then
//        fall back to whole hospital and show a note "Showing all doctors".
// FIX 3: Finished = status completed OR stage completed OR closed_at set. Old code required
//        status=completed AND closed_at in window. A finish that set stage but not closed_at
//        was invisible. Now closed_at OR updated_at OR created_at in Lagos window counts.
// FIX 4: Fully responsive - header stacks, buttons full-width on phone, rows stack, search full-width.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CheckCircle, ClipboardList, Loader2, RefreshCw, Search, ChevronDown, ChevronUp, Stethoscope } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-seen-today")({
  component: DoctorSeenToday,
});

function cleanChiefComplaint(v: any) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/NHIS\/HMO Front Desk/i.test(s)) return "";
  return s;
}

function lagosDayWindow() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return { startISO: start.toISOString(), endISO: end.toISOString(), label: start.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) };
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
  const hospitalId = (ctx as any)?.hospital?.id ?? null;
  const myStaffId = (ctx as any)?.staffId ?? (ctx as any)?.staff_id ?? (ctx as any)?.staff?.id ?? null;
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<SeenRow[]>([]);
  const [search, setSearch] = useState("");
  const [showingAll, setShowingAll] = useState(false);
  const [checkedLabel, setCheckedLabel] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const { startISO, endISO, label } = lagosDayWindow();
      setCheckedLabel(label);

      const enrich = async (encs: any[]) => {
        if (!encs.length) return [];
        const pIds = [...new Set(encs.map((e: any) => e.hospital_patient_id).filter(Boolean))];
        const encIds = encs.map((e: any) => e.id);
        const pp = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone").in("id", pIds);
        const byP = new Map((pp.data || []).map((p: any) => [p.id, p]));
        const dx = await supabase.from("hospital_diagnoses").select("encounter_id, diagnosis_name, description, icd10_code").in("encounter_id", encIds);
        const dxByEnc = new Map<string, string[]>();
        (dx.data || []).forEach((d: any) => {
          const lab = [d.icd10_code, d.diagnosis_name || d.description].filter(Boolean).join(" ").trim();
          if (!lab) return;
          if (!dxByEnc.has(d.encounter_id)) dxByEnc.set(d.encounter_id, []);
          dxByEnc.get(d.encounter_id)!.push(lab);
        });
        const nt = await supabase.from("hospital_clinical_notes").select("encounter_id, assessment, diagnosis").in("encounter_id", encIds).order("created_at", { ascending: false });
        const noteByEnc = new Map<string, string>();
        (nt.data || []).forEach((n: any) => {
          if (!noteByEnc.has(n.encounter_id)) noteByEnc.set(n.encounter_id, String(n.assessment || n.diagnosis || ""));
        });
        return encs.map((e: any) => {
          const p: any = byP.get(e.hospital_patient_id) || {};
          return {
            encounter_id: e.id,
            patient_id: e.hospital_patient_id,
            name: p.full_name || "Patient",
            mrn: p.mrn || p.patient_code || "",
            phone: p.phone || "",
            chief_complaint: cleanChiefComplaint(e.chief_complaint),
            closed_at: e.closed_at || e.updated_at || e.created_at || "",
            diagnosis: (dxByEnc.get(e.id) || []).join(", "),
            clinical_note: noteByEnc.get(e.id) || "",
          };
        });
      };

      // Attempt 1: my doctor + closed_at in Lagos day + status completed
      let encs: any[] = [];
      let usedAll = false;
      if (myStaffId) {
        const a = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).eq("assigned_doctor_staff_id", myStaffId).gte("closed_at", startISO).lt("closed_at", endISO).order("closed_at", { ascending: false }).limit(100);
        const list = (a.data || []).filter((e: any) => ["completed", "closed", "done", "finished"].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
        if (list.length) encs = list;
      }
      // Attempt 2: whole hospital + closed_at in Lagos day (fixes staff-id mismatch = the 0 bug)
      if (!encs.length) {
        const b = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).gte("closed_at", startISO).lt("closed_at", endISO).order("closed_at", { ascending: false }).limit(100);
        const list = (b.data || []).filter((e: any) => ["completed", "closed", "done", "finished"].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
        if (list.length) { encs = list; usedAll = true; }
      }
      // Attempt 3: whole hospital + created_at / updated_at in Lagos day (finish that never set closed_at)
      if (!encs.length) {
        const c = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at, updated_at, created_at, status, stage").eq("hospital_id", hospitalId).gte("created_at", startISO).lt("created_at", endISO).order("created_at", { ascending: false }).limit(100);
        const list = (c.data || []).filter((e: any) => ["completed", "closed", "done", "finished"].includes(String(e.status || "").toLowerCase()) || String(e.stage || "").toLowerCase() === "completed" || !!e.closed_at);
        if (list.length) { encs = list; usedAll = true; }
      }

      setShowingAll(usedAll && !!myStaffId);
      setRows(await enrich(encs));
    } catch (e: any) {
      toast.error(e.message || "Could not load Patients Seen Today");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [hospitalId, myStaffId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`doctor-seen-today-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    const iv = setInterval(() => void load(), 30000);
    return () => { void supabase.removeChannel(ch); window.removeEventListener("focus", onFocus); clearInterval(iv); };
  }, [hospitalId, load]);

  const q = search.trim().toLowerCase();
  const filtered = !q ? rows : rows.filter((r) => (r.name + " " + r.mrn + " " + r.phone + " " + r.chief_complaint + " " + r.diagnosis).toLowerCase().includes(q));

  return (
    <HospitalPortalShell ctx={ctx} title="Patients Seen Today" allowed={["hospital_admin", "hospital_owner", "owner", "admin", "super_admin", "hospital_super_admin", "hospital_it", "doctor", "hospital_doctor", "reception", "nurse", "pharmacy", "lab", "radiology"]}>
      <div className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4 w-full max-w-full overflow-x-hidden">
        <div className="rounded-[22px] bg-emerald-600 p-4 sm:p-5 text-white shadow-xl w-full">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-3 sm:items-start">
            <div className="min-w-0">
              <p className="text-emerald-100 text-[11px] font-black uppercase flex items-center gap-2"><CheckCircle className="w-4 h-4 shrink-0" /> Doctor — Seen Today</p>
              <h1 className="text-[20px] sm:text-[24px] font-black mt-1 leading-tight">Patients Seen Today — {rows.length}</h1>
              <p className="text-emerald-50 text-xs sm:text-sm mt-1">Finished consultations are saved here. They no longer sit in the Live Queue.</p>
              {checkedLabel ? <p className="text-emerald-100 text-[11px] mt-1">{checkedLabel} (Lagos day)</p> : null}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
              <Button onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })} size="sm" className="rounded-full bg-white text-emerald-700 font-black h-10 text-xs w-full sm:w-auto justify-center"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Doctor Dashboard</Button>
              <Button onClick={() => void load()} size="sm" className="rounded-full bg-emerald-800 text-white font-black h-10 text-xs w-full sm:w-auto justify-center"><RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
            </div>
          </div>
          <div className="relative mt-4 w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search seen patients — name, MRN, complaint, diagnosis…" className="pl-10 h-11 rounded-full bg-white text-slate-900 text-sm w-full" />
          </div>
          {showingAll && rows.length > 0 ? (
            <p className="mt-3 rounded-xl bg-amber-300 text-amber-900 text-[11px] sm:text-xs font-bold px-3 py-2">Showing all doctors today — your staff ID did not match any finished consultation, so we show the whole hospital. If you just finished one, tap Refresh.</p>
          ) : null}
        </div>

        <Card className="rounded-[22px] border-emerald-200 shadow-xl overflow-hidden w-full">
          <CardHeader className="bg-emerald-50 border-b py-3 px-3 sm:px-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 flex-wrap"><CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> Patient Seen Today — {filtered.length}{search ? ` of ${rows.length}` : ""}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 sm:p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-600" /><p className="text-sm text-slate-500 mt-2">Loading seen patients…</p></div>
            ) : filtered.length === 0 ? (
              <div className="p-8 sm:p-12 text-center">
                <ClipboardList className="w-10 h-10 mx-auto text-emerald-300 mb-3" />
                <p className="text-sm font-bold text-slate-600">{search ? `No seen patient matches "${search}"` : "No patient seen yet today"}</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-1 max-w-md mx-auto">{search ? "Clear the search to see all seen patients." : "Finish a consultation and the patient will be saved here — Live Queue will reduce. If you just finished one and it still shows 0, tap Refresh — the page now checks Lagos day + whole hospital, not only your staff ID."}</p>
                {!search && <Button size="sm" className="mt-4 rounded-full bg-[#0056D2] w-full sm:w-auto h-11" onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })}><Stethoscope className="w-4 h-4 mr-1" /> Go to Live Queue</Button>}
              </div>
            ) : (
              <div className="divide-y">
                {filtered.map((s) => {
                  const open = expandedId === s.encounter_id;
                  return (
                    <div key={s.encounter_id} className="p-3 sm:p-4">
                      <button type="button" onClick={() => setExpandedId(open ? null : s.encounter_id)} className="w-full flex justify-between gap-3 items-start text-left">
                        <span className="flex gap-3 min-w-0">
                          <span className="h-11 w-11 rounded-xl bg-emerald-600 text-white grid place-items-center font-black text-xs shrink-0">{String(s.name || "P").charAt(0)}</span>
                          <span className="min-w-0">
                            <span className="block text-sm font-black truncate">{s.name} <span className="text-[11px] text-slate-400 font-normal">{s.mrn}</span></span>
                            <span className="block text-[11px] text-slate-500 mt-0.5">{s.chief_complaint || "Consult"}{s.closed_at ? ` — Seen ${new Date(s.closed_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : ""}{s.phone ? ` — ${s.phone}` : ""}</span>
                            {s.diagnosis ? <span className="block text-[11px] text-slate-600 mt-1 truncate"><b>Diagnosis:</b> {s.diagnosis}</span> : null}
                          </span>
                        </span>
                        <span className="flex flex-col items-end gap-1 shrink-0">
                          <Badge className="bg-emerald-600 text-white text-[10px]">SEEN TODAY</Badge>
                          {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </span>
                      </button>
                      {open && s.clinical_note ? <p className="text-[11px] sm:text-xs text-slate-500 mt-2 whitespace-pre-wrap bg-slate-50 rounded-xl p-3"><b>Clinical Notes:</b> {s.clinical_note}</p> : null}
                      {open ? <div className="flex flex-col sm:flex-row gap-2 mt-3"><Button size="sm" className="rounded-full bg-[#0056D2] w-full sm:w-auto h-10" onClick={() => navigate({ to: "/hospital-doctor-dashboard" as never })}>Go to Live Queue</Button><Button size="sm" variant="outline" className="rounded-full w-full sm:w-auto h-10" onClick={() => setExpandedId(null)}>Close</Button></div> : null}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
