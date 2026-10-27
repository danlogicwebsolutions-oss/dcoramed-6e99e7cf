import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGE_LABEL, type Stage } from "@/hooks/use-hospital";
import { useClinicianIdentity } from "@/hooks/use-clinician-identity";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { AllergyBanner, PatientChart, ageSex, type ChartPatient } from "@/components/hospital/patient-chart";
import { downloadHospitalConsultPdf, downloadMedicalCertificatePdf, type PrescriberIdentity } from "@/lib/pdf";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TestPicker } from "@/components/lab/test-picker";
import { ClinicalCodingSelector, type CodedEntry } from "@/components/clinical-coding-selector";
import { toast } from "sonner";
import { smsPatientAboutOrder } from "@/lib/hospital-order-sms.functions";
import { CodeLookupField } from "@/components/clinical-coding-selector";
import { DOSE_UNITS, DOSE_AMOUNTS, FREQUENCIES, DURATIONS, QUANTITY_OPTIONS } from "@/components/clinical-search";
import { SelectOrCustom } from "@/components/select-or-custom";
import { DoctorOverview } from "@/components/doctor-overview";
import { DoctorAiAssist, VoiceButton } from "@/components/hospital/doctor-ai-assist";
import { Stethoscope, Printer, FileText, Users, FlaskConical, Pill, CheckCircle2, RefreshCw, SendHorizontal, Building2 } from "lucide-react";

const EMPTY_RX = { medication: "", dosage: "", unit: "mg", frequency: "", duration: "", quantity: "", instructions: "", route: "oral", unitPriceKobo: null as number | null };

export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  head: () => ({
    meta: [
      { title: "Doctor Station — D-Coramed" },
      { name: "description", content: "Consult hospital patients, review triage vitals, order lab and radiology tests, review results and prescribe medication." },
      { property: "og:title", content: "Doctor Station — D-Coramed" },
      { property: "og:description", content: "Consult patients, order diagnostics, review results and prescribe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DoctorStation,
});

type Encounter = {
  id: string; stage: Stage; chief_complaint: string | null; created_at: string;
  encounter_number: string | null; visit_type: string;
  patient: ChartPatient | null;
};
type Vitals = {
  encounter_id: string; recorded_at: string; temperature_c: number | null; pulse_bpm: number | null;
  systolic_bp: number | null; diastolic_bp: number | null; spo2_percent: number | null;
  respiratory_rate: number | null; weight_kg: number | null; notes: string | null;
};
type DiagOrder = {
  id: string; encounter_id: string; order_kind: string; tests: string[]; status: string;
  result_notes: string | null; doctor_review_note: string | null;
  reviewed_at: string | null;
};
type Rx = { id: string; encounter_id: string; medication: string; dosage: string | null; frequency: string | null; duration: string | null; status: string };

const PATIENT_COLUMNS =
  "id, mrn, full_name, gender, date_of_birth, phone, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes";

function DoctorStation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const clinician = useClinicianIdentity();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";

  const [rows, setRows] = useState<Encounter[]>([]);
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [orders, setOrders] = useState<DiagOrder[]>([]);
  const [scripts, setScripts] = useState<Rx[]>([]);
  const [seenToday, setSeenToday] = useState(0);
  const [selectedEncounter, setSelectedEncounter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const { data: enc } = await supabase
      .from("hospital_encounters")
      .select(`id, stage, chief_complaint, created_at, encounter_number, visit_type, patient:hospital_patients(${PATIENT_COLUMNS})`)
      .eq("hospital_id", hospitalId)
      .in("status", ["open", "pending_review"])
      .in("stage", ["doctor", "review", "diagnostics"])
      .order("created_at");
    const list = (enc ?? []) as unknown as Encounter[];
    setRows(list);

    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from("hospital_clinical_notes")
      .select("id", { count: "exact", head: true })
      .eq("hospital_id", hospitalId)
      .gte("created_at", startOfDay.toISOString());
    setSeenToday(count ?? 0);
    setLoading(false);

    const ids = list.map((e) => e.id);
    if (ids.length === 0) { setVitals([]); setOrders([]); setScripts([]); return; }
    const [v, o, p] = await Promise.all([
      supabase.from("hospital_vitals").select("encounter_id, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, spo2_percent, respiratory_rate, weight_kg, notes").eq("hospital_id", hospitalId).in("encounter_id", ids).order("recorded_at", { ascending: false }),
      supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, status, result_notes, doctor_review_note, reviewed_at").eq("hospital_id", hospitalId).in("encounter_id", ids).order("created_at", { ascending: false }),
      supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, frequency, duration, status").eq("hospital_id", hospitalId).in("encounter_id", ids).order("created_at"),
    ]);
    setVitals((v.data ?? []) as Vitals[]);
    setOrders((o.data ?? []) as DiagOrder[]);
    setScripts((p.data ?? []) as Rx[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`doctor-display-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const stats = useMemo(() => ([
    { label: "Waiting to be seen", value: rows.filter((r) => r.stage === "doctor").length, icon: Users, bg: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Awaiting my review", value: rows.filter((r) => r.stage === "review").length, icon: CheckCircle2, bg: "bg-purple-50 text-purple-700 border-purple-200" },
    { label: "In lab / imaging", value: rows.filter((r) => r.stage === "diagnostics").length, icon: FlaskConical, bg: "bg-amber-50 text-amber-700 border-amber-200" },
    { label: "Consultations today", value: seenToday, icon: Pill, bg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  ]), [rows, seenToday]);

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Doctor Consultation Workstation"
      referenceLayout="doctor"
      description="Review triage vitals, document clinical notes, order diagnostics, prescribe treatments, and route patients."
      allowed={["doctor"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Physician Station
            </div>
            <h1 className="text-2xl font-black tracking-tight">Clinical Consultation & Treatment Matrix</h1>
            <p className="text-teal-100 text-xs mt-1">
              Examine patients, review vital signs, issue structured electronic prescriptions, and manage medical workflows.
            </p>
          </div>

          <Button onClick={load} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue ({rows.length})
          </Button>
        </div>

        <DoctorOverview hospitalId={hospitalId} onSelectVisit={(id) => { setSelectedEncounter(id); requestAnimationFrame(() => document.getElementById("doctor-consultation")?.scrollIntoView({ behavior: "smooth", block: "start" })); }} />
        
        {/* Statistics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={`rounded-2xl border p-4 shadow-sm flex items-center justify-between bg-white`}>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{s.label}</p>
                <p className="mt-1 text-3xl font-black text-slate-900">{s.value}</p>
              </div>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl border ${s.bg}`}>
                <s.icon className="h-6 w-6" aria-hidden />
              </div>
            </div>
          ))}
        </div>

        {rows.length === 0 ? (
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-12 text-center text-sm text-slate-400">No patients currently in your active consultation queue.</CardContent>
          </Card>
        ) : null}

        <div className="space-y-6" id="doctor-consultation">
          {rows.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <Label className="text-xs font-bold text-slate-700">Filter Active Consultation:</Label>
              <Select value={selectedEncounter ?? "all"} onValueChange={(id) => setSelectedEncounter(id === "all" ? null : id)}>
                <SelectTrigger className="w-full sm:w-80 bg-slate-50 font-bold text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All waiting patients ({rows.length})</SelectItem>
                  {rows.map((e) => <SelectItem key={e.id} value={e.id}>{e.patient?.full_name ?? "Patient"} ({e.patient?.mrn})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {hospitalId && rows.map((e) => (
            <div key={e.id} hidden={Boolean(selectedEncounter && e.id !== selectedEncounter)}>
              <ConsultCard
                key={e.id}
                encounter={e}
                hospitalId={hospitalId}
                hospitalName={hospitalName}
                clinician={clinician}
                userId={user?.id ?? null}
                vitals={vitals.filter((v) => v.encounter_id === e.id)}
                orders={orders.filter((o) => o.encounter_id === e.id)}
                scripts={scripts.filter((s) => s.encounter_id === e.id)}
                onDone={load}
              />
            </div>
          ))}
        </div>
      </div>
    </HospitalPortalShell>
  );
}

function ConsultCard({
  encounter, hospitalId, hospitalName, clinician, userId, vitals, orders, scripts, onDone,
}: {
  encounter: Encounter; hospitalId: string; hospitalName: string; clinician: PrescriberIdentity; userId: string | null;
  vitals: Vitals[]; orders: DiagOrder[]; scripts: Rx[]; onDone: () => Promise<void>;
}) {
  const [note, setNote] = useState({ presenting_complaint: "", history: "", examination_findings: "", assessment: "", diagnosis: "", plan: "" });
  const [orderKind, setOrderKind] = useState("lab");
  const [testDrafts, setTestDrafts] = useState<Record<string, string>>({ lab: "", radiology: "" });
  const tests = testDrafts[orderKind] ?? "";
  const setTests = (value: string) => setTestDrafts((current) => ({ ...current, [orderKind]: value }));
  const [rx, setRx] = useState({ ...EMPTY_RX });
  const [draft, setDraft] = useState<Array<typeof EMPTY_RX>>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [drugList, setDrugList] = useState<{ id: string; name: string; unit_price_kobo: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [coded, setCoded] = useState<CodedEntry[]>([]);
  const [cert, setCert] = useState({ open: false, kind: "sick_leave" as "sick_leave" | "fitness", from: "", to: "", remarks: "" });
  const latest = vitals[0];
  const patient = encounter.patient;
  const resultsPending = orders.some((o) => o.status !== "completed" || !o.reviewed_at);

  useEffect(() => {
    void supabase.from("hospital_drugs").select("id, name, unit_price_kobo").eq("hospital_id", hospitalId)
      .eq("is_active", true).order("name").then(({ data, error }) => {
        if (error) toast.error("Could not load hospital drugs");
        setDrugList(data ?? []);
      });
  }, [hospitalId]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("hospital_clinical_notes")
        .select("presenting_complaint, history, examination_findings, assessment, diagnosis, plan, diagnoses, procedures, investigations, medications")
        .eq("hospital_id", hospitalId).eq("encounter_id", encounter.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        setNote({
          presenting_complaint: data.presenting_complaint ?? "",
          history: data.history ?? "",
          examination_findings: data.examination_findings ?? "",
          assessment: data.assessment ?? "",
          diagnosis: data.diagnosis ?? "",
          plan: data.plan ?? "",
        });
        const row = data as unknown as Record<string, CodedEntry[] | null>;
        setCoded([
          ...(row.diagnoses ?? []),
          ...(row.procedures ?? []),
          ...(row.investigations ?? []),
          ...(row.medications ?? []),
        ]);
      }
    })();
  }, [encounter.id, hospitalId]);

  function printConsult() {
    if (!patient) return;
    downloadHospitalConsultPdf({
      hospitalName,
      patientName: patient.full_name,
      mrn: patient.mrn,
      ageGender: ageSex(patient),
      bloodGroup: patient.blood_group,
      allergies: patient.allergies,
      encounterNumber: encounter.encounter_number,
      visitDate: new Date(encounter.created_at).toLocaleString(),
      chiefComplaint: encounter.chief_complaint,
      note,
      vitals: latest ? [
        `Temp ${latest.temperature_c ?? "—"}°C · Pulse ${latest.pulse_bpm ?? "—"} bpm · BP ${latest.systolic_bp ?? "—"}/${latest.diastolic_bp ?? "—"}`,
        `SpO₂ ${latest.spo2_percent ?? "—"}% · RR ${latest.respiratory_rate ?? "—"} · Weight ${latest.weight_kg ?? "—"} kg`,
      ] : [],
      results: orders.map((o) => `${o.order_kind === "lab" ? "Lab" : "Radiology"}: ${o.tests.join(", ")} — ${o.status}${o.result_notes ? ` · ${o.result_notes}` : ""}`),
      medications: scripts.map((s) => `${s.medication} ${s.dosage ?? ""} ${s.frequency ?? ""} ${s.duration ?? ""}`.trim()),
      clinician,
    });
  }

  function printCertificate() {
    if (!patient) return;
    if (!cert.from) { toast.error("Choose the start date"); return; }
    downloadMedicalCertificatePdf({
      hospitalName,
      patientName: patient.full_name,
      mrn: patient.mrn,
      kind: cert.kind,
      diagnosis: note.diagnosis || null,
      fromDate: new Date(cert.from).toLocaleDateString(),
      toDate: cert.to ? new Date(cert.to).toLocaleDateString() : new Date(cert.from).toLocaleDateString(),
      remarks: cert.remarks || null,
      clinician,
    });
  }

  async function saveNote() {
    setBusy(true);
    const { error } = await supabase.from("hospital_clinical_notes").insert({
      hospital_id: hospitalId, encounter_id: encounter.id, author_user_id: userId,
      ...Object.fromEntries(Object.entries(note).map(([k, v]) => [k, v.trim() || null])),
      diagnoses: coded.filter((c) => c.kind === "diagnosis"),
      procedures: coded.filter((c) => c.kind === "procedure"),
      investigations: coded.filter((c) => c.kind === "investigation"),
      medications: coded.filter((c) => c.kind === "medication"),
      finalized_at: new Date().toISOString(),
    } as never);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Consultation note saved successfully");
    await onDone();
  }

  async function orderTests() {
    const list = tests.split(",").map((t) => t.trim()).filter(Boolean);
    if (list.length === 0) { toast.error("List at least one test"); return; }
    setBusy(true);
    const { error } = await supabase.from("hospital_diagnostic_orders").insert({
      hospital_id: hospitalId, encounter_id: encounter.id, order_kind: orderKind, tests: list, ordered_by: userId,
    });
    let routingFailed = false;
    if (!error) {
      const { error: routingError } = await supabase.from("hospital_encounters").update({ stage: "diagnostics" }).eq("id", encounter.id).eq("hospital_id", hospitalId);
      routingFailed = Boolean(routingError);
    }
    if (!error) void smsPatientAboutOrder({ data: { encounterId: encounter.id, kind: orderKind === "radiology" ? "radiology" : "lab", detail: list.join(", ").slice(0, 150) } }).catch(() => {});
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setTests("");
    if (routingFailed) toast.warning("Tests saved, but the visit could not move. Do not submit the same tests again.");
    else {
      toast.success("Tests ordered — patient routed to diagnostics");
      const cleanPhone = patient?.phone?.replace(/\D/g, "");
      if (cleanPhone) {
        const waText = `🏥 *${hospitalName.toUpperCase()} DIAGNOSTICS*\n\nHello ${patient?.full_name},\nYour doctor has ordered ${orderKind.toUpperCase()} tests: *${list.join(", ")}*.\nPlease proceed to the Laboratory/Radiology unit.`;
        window.open(`https://wa.me/234${cleanPhone.slice(-10)}?text=${encodeURIComponent(waText)}`, "_blank");
      }
    }
    await onDone();
  }

  function addRx() {
    if (!rx.medication.trim()) { toast.error("Search and pick a drug first"); return; }
    if (!rx.dosage.trim() || !rx.frequency || !rx.duration || !rx.quantity || Number(rx.quantity) <= 0) { toast.error("Choose dosage, frequency, duration and a positive quantity"); return; }
    setDraft((d) => [...d, { ...rx, dosage: `${rx.dosage.trim()} ${rx.unit}` }]);
    setRx({ ...EMPTY_RX });
  }

  async function sendPrescriptions() {
    if (draft.length === 0) { toast.error("Add at least one drug"); return; }
    setBusy(true);
    const { error } = await supabase.from("hospital_prescriptions").insert(draft.map((r) => ({
      hospital_id: hospitalId, encounter_id: encounter.id, prescribed_by: userId,
      medication: r.medication.trim(), dosage: r.dosage, frequency: r.frequency, duration: r.duration,
      quantity: Number(r.quantity) || null, instructions: r.instructions.trim() || null, route: r.route,
    })));
    if (error) { setBusy(false); toast.error(error.message); return; }
    const hasInjection = draft.some((r) => ["iv","im","sc","infusion"].includes(r.route));
    void smsPatientAboutOrder({ data: { encounterId: encounter.id, kind: "prescription", detail: draft.map((r) => r.medication).join(", ").slice(0, 150) } }).catch(() => {});
    const nextStage = resultsPending ? (orders.some((o) => o.status !== "completed") ? "diagnostics" : "review") : "pharmacy";
    const { error: routingError } = await supabase.from("hospital_encounters").update({ stage: nextStage }).eq("id", encounter.id).eq("hospital_id", hospitalId);
    setBusy(false);
    setDraft([]);
    if (routingError) toast.warning("Prescriptions saved, but the visit could not move. Check remaining tests before sending to pharmacy.");
    else if (resultsPending) toast.success("Prescriptions saved — awaiting completed test results and doctor review");
    else toast.success(hasInjection ? "Prescriptions sent — injections also queued for nurses" : "Prescriptions sent to pharmacy successfully.");
    await onDone();
  }

  async function reviewOrder(id: string, reviewNote: string) {
    if (busy) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("hms_review_diagnostic_order", {
        _order_id: id, _hospital_id: hospitalId, _review_note: reviewNote,
      });
      if (error) { toast.error(error.message); return; }
      const result = data as { stage?: string; all_reviewed?: boolean } | null;
      toast.success(result?.stage === "pharmacy" ? "All results reviewed — patient sent to pharmacy" : "Result reviewed");
      await onDone();
    } catch {
      toast.error("Could not confirm the review. Check the result before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
      <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-slate-900">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-[#0f766e]" />
            <span className="text-base">{encounter.patient?.full_name ?? "Patient"}</span>
            <span className="font-mono text-slate-500 text-xs">({encounter.patient?.mrn ?? ""})</span>
          </div>
          <Badge variant="outline" className="bg-teal-50 text-teal-800 border-teal-200 font-bold uppercase">
            {encounter.stage === "doctor" ? "Consultation" : STAGE_LABEL[encounter.stage]}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span>{patient ? `${ageSex(patient)}${patient.blood_group ? ` · Blood group ${patient.blood_group}` : ""}${patient.phone ? ` · ${patient.phone}` : ""}` : ""}</span>
          <span className="font-semibold text-slate-900">Chief Complaint: {encounter.chief_complaint ?? "None recorded."}</span>
        </div>

        <AllergyBanner allergies={patient?.allergies ?? null} />

        {/* Vitals Section */}
        <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-3">
          <p className="font-extrabold text-slate-900 flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-[#0f766e]" /> Vital Signs Summary
          </p>
          {latest ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  ["Temp", `${latest.temperature_c ?? "—"}°C`], 
                  ["Pulse", `${latest.pulse_bpm ?? "—"} bpm`], 
                  ["BP", `${latest.systolic_bp ?? "—"}/${latest.diastolic_bp ?? "—"}`], 
                  ["SpO₂", `${latest.spo2_percent ?? "—"}%`], 
                  ["Resp. Rate", `${latest.respiratory_rate ?? "—"} rpm`], 
                  ["Weight", `${latest.weight_kg ?? "—"} kg`]
                ].map(([l, v]) => (
                  <div key={l} className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <p className="text-[10px] uppercase font-bold text-slate-400">{l}</p>
                    <p className="text-sm font-black text-slate-900 mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
              {latest.notes ? <p className="text-slate-600 italic">Vitals Note: {latest.notes}</p> : null}
            </>
          ) : <p className="text-slate-400 italic">No vitals recorded for this visit yet.</p>}
        </div>

        {/* Clinical Note Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          {(["presenting_complaint", "history", "examination_findings", "assessment", "diagnosis", "plan"] as const).map((k) => (
            <div key={k} className="space-y-1.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <Label className="font-extrabold capitalize text-slate-800" htmlFor={`${encounter.id}-${k}`}>{k.replace(/_/g, " ")}</Label>
                <VoiceButton label={k.replace(/_/g, " ")} onText={(t) => setNote((n) => ({ ...n, [k]: n[k] ? `${n[k]} ${t}` : t }))} />
              </div>
              <Textarea 
                id={`${encounter.id}-${k}`} 
                rows={3} 
                value={note[k]} 
                onChange={(e) => setNote({ ...note, [k]: e.target.value })} 
                className="bg-white text-xs" 
                placeholder={`Enter ${k.replace(/_/g, " ")}...`}
              />
              {k === "diagnosis" ? (
                <div className="mt-2">
                  <CodeLookupField 
                    label="Search ICD-10 Code" 
                    kind="diagnosis" 
                    value={null} 
                    disabled={busy}
                    onPick={(picked) => {
                      if (!picked) return;
                      setNote((current) => ({ ...current, diagnosis: current.diagnosis ? `${current.diagnosis}; ${picked.name} (${picked.code})` : `${picked.name} (${picked.code})` }));
                      setCoded((current) => current.some((entry) => entry.kind === "diagnosis" && entry.code === picked.code) ? current : [...current, { ...picked, kind: "diagnosis", system: "ICD-10", at: new Date().toISOString() }]);
                    }} 
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <DoctorAiAssist hospitalId={hospitalId} buildContext={() => [
          `Patient: ${patient ? ageSex(patient) : "unknown"}; allergies: ${patient?.allergies ?? "none recorded"}`,
          `Chief complaint: ${encounter.chief_complaint ?? "-"}`,
          latest ? `Vitals: Temp ${latest.temperature_c ?? "-"}C, Pulse ${latest.pulse_bpm ?? "-"}, BP ${latest.systolic_bp ?? "-"}/${latest.diastolic_bp ?? "-"}, SpO2 ${latest.spo2_percent ?? "-"}%, RR ${latest.respiratory_rate ?? "-"}, Wt ${latest.weight_kg ?? "-"}kg` : "Vitals: none",
          ...Object.entries(note).map(([key, v]) => `${key.replace(/_/g, " ")}: ${v || "-"}`),
          orders.length ? `Results: ${orders.map((o) => `${o.tests.join(", ")} -> ${o.result_notes ?? o.status}`).join("; ")}` : "",
        ].join("\n")} />

        <ClinicalCodingSelector value={coded} onChange={setCoded} disabled={busy} />

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl" disabled={busy} onClick={saveNote}>Save Chart Note</Button>
          {patient ? <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" onClick={() => setShowHistory((value) => !value)}><FileText className="mr-1.5 h-4 w-4 text-[#0f766e]" />{showHistory ? "Hide Clinical History" : "View Clinical History"}</Button> : null}
          <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" onClick={printConsult}>
            <Printer className="mr-1.5 h-4 w-4 text-[#0f766e]" /> Print Summary
          </Button>
          <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" onClick={() => setCert({ ...cert, open: !cert.open })}>
            <FileText className="mr-1.5 h-4 w-4 text-[#0f766e]" /> Medical Certificate
          </Button>
        </div>

        {patient && showHistory ? <PatientChart patient={patient} onClose={() => setShowHistory(false)} /> : null}

        {cert.open ? (
          <div className="grid gap-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 sm:grid-cols-4">
            <div className="space-y-1">
              <Label className="font-bold">Certificate Type</Label>
              <Select value={cert.kind} onValueChange={(v) => setCert({ ...cert, kind: v as "sick_leave" | "fitness" })}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick_leave">Sick Leave</SelectItem>
                  <SelectItem value="fitness">Fitness to Resume</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="font-bold">From Date</Label>
              <Input type="date" value={cert.from} onChange={(e) => setCert({ ...cert, from: e.target.value })} className="bg-white font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="font-bold">To Date</Label>
              <Input type="date" value={cert.to} onChange={(e) => setCert({ ...cert, to: e.target.value })} className="bg-white font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="font-bold">Remarks</Label>
              <Input value={cert.remarks} onChange={(e) => setCert({ ...cert, remarks: e.target.value })} placeholder="Optional remarks" className="bg-white" />
            </div>
            <Button size="sm" className="sm:col-span-4 sm:w-fit bg-[#0f766e] text-white font-bold rounded-xl" onClick={printCertificate}>Generate Certificate PDF</Button>
          </div>
        ) : null}

        {/* Diagnostics Ordering Section */}
        <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-3">
          <p className="font-extrabold text-slate-900 flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#0f766e]" /> Diagnostics & Imaging Orders
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-48 space-y-1">
              <Label className="font-bold">Order Type</Label>
              <Select value={orderKind} onValueChange={setOrderKind}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="lab">Laboratory</SelectItem>
                  <SelectItem value="radiology">Radiology / Imaging</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[240px]">
              <TestPicker
                inline
                key={orderKind}
                hospitalId={hospitalId}
                kind={orderKind === "radiology" ? "radiology" : "lab"}
                selected={tests.split(",").map((t) => t.trim()).filter(Boolean)}
                onChange={(list) => setTests(list.join(", "))}
              />
            </div>
            <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl h-9" disabled={busy || !tests.trim()} onClick={orderTests}>
              <SendHorizontal className="mr-1.5 h-4 w-4" /> Send {orderKind === "radiology" ? "Radiology" : "Lab"} Request
            </Button>
          </div>
          <ul className="space-y-2 mt-3">
            {orders.map((o) => (
              <ResultRow key={o.id} order={o} onReview={reviewOrder} busy={busy} />
            ))}
          </ul>
        </div>

        {/* Prescriptions Section */}
        <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-4">
          <div>
            <p className="font-extrabold text-slate-900 flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#0f766e]" /> Prescriptions & Medications
            </p>
            <p className="text-[11px] text-slate-500">Build prescription list below, then submit them together to the pharmacy.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {drugList.length > 0 ? (
              <Select value={drugList.find((drug) => drug.name === rx.medication)?.id ?? ""} onValueChange={(id) => {
                const drug = drugList.find((item) => item.id === id);
                if (drug) setRx({ ...rx, medication: drug.name, unitPriceKobo: drug.unit_price_kobo });
              }}>
                <SelectTrigger aria-label="Hospital drug list" className="bg-white"><SelectValue placeholder="Select hospital formulary drug" /></SelectTrigger>
                <SelectContent>{drugList.map((drug) => <SelectItem key={drug.id} value={drug.id}>{drug.name}</SelectItem>)}</SelectContent>
              </Select>
            ) : null}
            <CodeLookupField
              label="Or type drug name (3 letters)"
              kind="medication"
              value={rx.medication ? { code: "", name: rx.medication } : null}
              onPick={(p) => setRx({ ...rx, medication: p ? p.name : "", unitPriceKobo: drugList.find((drug) => drug.name.toLowerCase() === p?.name.toLowerCase())?.unit_price_kobo ?? null })}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-5">
            <SelectOrCustom
              ariaLabel="Dose amount"
              inputMode="decimal"
              placeholder="Dose"
              value={rx.dosage}
              onChange={(v) => setRx({ ...rx, dosage: v })}
              items={DOSE_AMOUNTS.map((a) => ({ value: a, label: `${a} ${rx.unit}` }))}
            />
            <Select value={rx.unit} onValueChange={(v) => setRx({ ...rx, unit: v })}>
              <SelectTrigger aria-label="Dose unit" className="bg-white"><SelectValue /></SelectTrigger>
              <SelectContent>{DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={rx.frequency} onValueChange={(v) => setRx({ ...rx, frequency: v })}>
              <SelectTrigger aria-label="Frequency" className="bg-white"><SelectValue placeholder="Frequency" /></SelectTrigger>
              <SelectContent>{FREQUENCIES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={rx.duration} onValueChange={(v) => setRx({ ...rx, duration: v })}>
              <SelectTrigger aria-label="Duration" className="bg-white"><SelectValue placeholder="Duration" /></SelectTrigger>
              <SelectContent>{DURATIONS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
            </Select>
            <SelectOrCustom
              ariaLabel="Quantity"
              inputMode="numeric"
              placeholder="Quantity"
              value={rx.quantity}
              onChange={(v) => setRx({ ...rx, quantity: v.replace(/\D/g, "") })}
              items={QUANTITY_OPTIONS.map((q) => ({ value: q, label: q }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select aria-label="Route" className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold" value={rx.route} onChange={(e) => setRx({ ...rx, route: e.target.value })}>
              <option value="oral">Oral</option><option value="topical">Topical</option><option value="iv">IV Injection</option>
              <option value="im">IM Injection</option><option value="sc">Subcutaneous</option><option value="infusion">Infusion / Drip</option>
            </select>
            <Input className="min-w-[14rem] flex-1 bg-white" placeholder="Special instructions (e.g. after meals)" value={rx.instructions} onChange={(e) => setRx({ ...rx, instructions: e.target.value })} />
            <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" disabled={busy} onClick={addRx}>Add to List</Button>
          </div>

          {draft.length > 0 ? (
            <div className="rounded-xl border border-teal-200 bg-white p-3 space-y-2">
              <p className="font-extrabold text-slate-900">Pending Prescriptions ({draft.length}):</p>
              <ul className="divide-y divide-slate-100">
                {draft.map((item, idx) => (
                  <li key={idx} className="py-2 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{item.medication}</span> — {item.dosage} {item.frequency} for {item.duration} (Qty: {item.quantity}) [{item.route.toUpperCase()}]
                      {item.instructions ? <span className="block text-[11px] text-slate-500">Note: {item.instructions}</span> : null}
                    </div>
                    <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700 h-7 text-xs" onClick={() => setDraft(draft.filter((_, i) => i !== idx))}>Remove</Button>
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl mt-2" disabled={busy} onClick={sendPrescriptions}>
                Send All Prescriptions to Pharmacy & Patient WhatsApp
              </Button>
            </div>
          ) : null}
        </div>

        {/* Stage Routing Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
          <Label className="font-extrabold text-slate-800">Route Encounter:</Label>
          <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" disabled={busy} onClick={() => moveTo("pharmacy")}>Send to Pharmacy</Button>
          <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold" disabled={busy} onClick={() => moveTo("billing")}>Send to Billing</Button>
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl ml-auto" disabled={busy} onClick={() => moveTo("discharge")}>
            Complete & Discharge Patient
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ResultRow({ order, onReview, busy }: { order: DiagOrder; onReview: (id: string, note: string) => Promise<void>; busy: boolean }) {
  const [note, setNote] = useState(order.doctor_review_note ?? "");
  const isCompleted = order.status === "completed";
  const isReviewed = Boolean(order.reviewed_at);

  return (
    <li className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-slate-900 uppercase">
          {order.order_kind}: {order.tests.join(", ")}
        </span>
        <Badge variant={isCompleted ? "default" : "secondary"} className={isCompleted ? "bg-emerald-50 text-emerald-800 font-bold" : "bg-amber-50 text-amber-800 font-bold"}>
          {order.status}
        </Badge>
      </div>
      {order.result_notes ? (
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700">
          <p className="font-bold text-[11px] text-slate-900 mb-0.5">Results Report:</p>
          <p>{order.result_notes}</p>
        </div>
      ) : <p className="text-slate-400 italic">Results pending from laboratory/radiology...</p>}

      {isCompleted && !isReviewed ? (
        <div className="flex items-center gap-2 pt-1">
          <Input 
            className="flex-1 bg-slate-50 text-xs" 
            placeholder="Review comment (e.g. Reviewed, normal findings)" 
            value={note} 
            onChange={(e) => setNote(e.target.value)} 
          />
          <Button size="sm" className="bg-[#0f766e] text-white font-bold rounded-xl" disabled={busy} onClick={() => void onReview(order.id, note)}>
            Confirm Review
          </Button>
        </div>
      ) : isReviewed ? (
        <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" /> Reviewed by physician on {new Date(order.reviewed_at!).toLocaleString()}
          {order.doctor_review_note ? ` — "${order.doctor_review_note}"` : ""}
        </p>
      ) : null}
    </li>
  );
}

function ActivityIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
