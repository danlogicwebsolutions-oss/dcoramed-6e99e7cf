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

const EMPTY_RX = { medication: "", dosage: "", unit: "mg", frequency: "", duration: "", quantity: "", instructions: "", route: "oral", unitPriceKobo: null as number | null };
import { Stethoscope, Printer, FileText, Users, FlaskConical, Pill, CheckCircle2 } from "lucide-react";


export const Route = createFileRoute("/_authenticated/hospital-doctor")({
  head: () => ({
    meta: [
      { title: "Hospital Doctor Station — D-Coramed" },
      { name: "description", content: "Consult hospital patients, review triage vitals, order lab and radiology tests, review results and prescribe medication." },
      { property: "og:title", content: "Hospital Doctor Station — D-Coramed" },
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

  const [rows, setRows] = useState<Encounter[]>([]);
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [orders, setOrders] = useState<DiagOrder[]>([]);
  const [scripts, setScripts] = useState<Rx[]>([]);
  const [seenToday, setSeenToday] = useState(0);
  const [selectedEncounter, setSelectedEncounter] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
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

    const ids = list.map((e) => e.id);
    if (ids.length === 0) { setVitals([]); setOrders([]); setScripts([]); return; }
    const [v, o, p] = await Promise.all([
      supabase.from("hospital_vitals").select("encounter_id, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, spo2_percent, respiratory_rate, weight_kg, notes").eq("hospital_id", hospitalId).in("encounter_id", ids).order("recorded_at", { ascending: false }),
      supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, status, result_notes, doctor_review_note, reviewed_at").eq("hospital_id", hospitalId).eq("hospital_id", hospitalId).in("encounter_id", ids).order("created_at", { ascending: false }),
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
    { label: "Waiting to be seen", value: rows.filter((r) => r.stage === "doctor").length, icon: Users, tone: "from-blue-500 to-blue-600" },
    { label: "Awaiting my review", value: rows.filter((r) => r.stage === "review").length, icon: CheckCircle2, tone: "from-purple-500 to-purple-600" },
    { label: "In lab / imaging", value: rows.filter((r) => r.stage === "diagnostics").length, icon: FlaskConical, tone: "from-amber-500 to-amber-600" },
    { label: "Consultations today", value: seenToday, icon: Pill, tone: "from-emerald-500 to-emerald-600" },
  ]), [rows, seenToday]);

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Doctor station"
      referenceLayout="doctor"
      description="Review triage vitals, document the consultation, order diagnostics, prescribe, print documents and route the patient onward."
      allowed={["doctor"]}
    >
      <div className="doc-premium space-y-4">
      <DoctorOverview hospitalId={hospitalId} onSelectVisit={(id) => { setSelectedEncounter(id); requestAnimationFrame(() => document.getElementById("doctor-consultation")?.scrollIntoView({ behavior: "auto", block: "start" })); }} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="doc-stat rounded-2xl border p-4">
            <s.icon className="h-5 w-5 opacity-90" aria-hidden />
            <p className="mt-2 text-3xl font-bold">{s.value}</p>
            <p className="text-xs opacity-90">{s.label}</p>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No patients in your queue.</CardContent></Card>
      ) : null}
      <div className="space-y-4" id="doctor-consultation">
        {rows.length > 0 && <div className="flex flex-wrap items-center gap-3"><Label>Consultation</Label><Select value={selectedEncounter ?? "all"} onValueChange={(id) => setSelectedEncounter(id === "all" ? null : id)}><SelectTrigger className="w-full sm:w-72"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All waiting patients</SelectItem>{rows.map((e) => <SelectItem key={e.id} value={e.id}>{e.patient?.full_name ?? "Patient"}</SelectItem>)}</SelectContent></Select></div>}
        {hospitalId && rows.map((e) => (
          <div key={e.id} hidden={Boolean(selectedEncounter && e.id !== selectedEncounter)}>
          <ConsultCard
            key={e.id}
            encounter={e}
            hospitalId={hospitalId}
            hospitalName={ctx.hospital?.name ?? "D-Coramed hospital"}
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

  /** Reload the last saved note so the doctor continues an in-progress chart. */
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
  }, [encounter.id]);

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
    toast.success("Consultation note saved");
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
    else toast.success("Tests ordered — patient sent to diagnostics");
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
    if (routingError) toast.warning("Prescriptions saved, but the visit could not move. Check the remaining tests before sending to pharmacy.");
    else if (resultsPending) toast.success("Prescriptions saved — awaiting completed test results and doctor review");
    else toast.success(hasInjection ? "Prescriptions sent — injections also queued for nurses" : "All prescriptions sent. HMO patients go to NHIS vetting first; private patients to pharmacy.");
    await onDone();
  }

  async function moveTo(stage: Stage) {
    const { error } = await supabase.from("hospital_encounters").update({ stage }).eq("id", encounter.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    toast.success(`Sent to ${STAGE_LABEL[stage].toLowerCase()}`);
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
    <Card className="doc-consult">
      <CardHeader className="doc-consult-head">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          <Stethoscope className="h-4 w-4 text-primary" />
          {encounter.patient?.full_name ?? "Patient"} · {encounter.patient?.mrn ?? ""}
          <Badge variant="outline">{encounter.stage === "doctor" ? "Patient" : STAGE_LABEL[encounter.stage]}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-muted-foreground">
          {patient ? `${ageSex(patient)}${patient.blood_group ? ` · Blood group ${patient.blood_group}` : ""}${patient.phone ? ` · ${patient.phone}` : ""}` : ""}
        </p>
        <AllergyBanner allergies={patient?.allergies ?? null} />
        <p className="text-sm text-muted-foreground">{encounter.chief_complaint ?? "No complaint recorded."}</p>

        <div className="rounded-lg border p-3 text-sm">
          <p className="font-semibold">Vitals</p>
          {latest ? (
            <>
              <div className="doc-vitals mt-2">
                {[["Temp", `${latest.temperature_c ?? "—"}°C`], ["Pulse", `${latest.pulse_bpm ?? "—"} bpm`], ["BP", `${latest.systolic_bp ?? "—"}/${latest.diastolic_bp ?? "—"}`], ["SpO₂", `${latest.spo2_percent ?? "—"}%`], ["Resp. rate", `${latest.respiratory_rate ?? "—"}`], ["Weight", `${latest.weight_kg ?? "—"} kg`]].map(([l, v]) => (
                  <div key={l} className="doc-vital"><p className="text-[11px] uppercase tracking-wide text-muted-foreground">{l}</p><p className="text-base font-bold">{v}</p></div>
                ))}
              </div>
              {latest.notes ? <p className="mt-2 text-muted-foreground">{latest.notes}</p> : null}
              {vitals.length > 1 ? (
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  {vitals.slice(1).map((v, i) => (
                    <li key={i}>
                      {new Date(v.recorded_at).toLocaleString()} — {v.temperature_c ?? "—"}°C · {v.pulse_bpm ?? "—"} bpm · {v.systolic_bp ?? "—"}/{v.diastolic_bp ?? "—"} · SpO₂ {v.spo2_percent ?? "—"}%
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : <p className="mt-1 text-muted-foreground">No vitals recorded yet.</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(["presenting_complaint", "history", "examination_findings", "assessment", "diagnosis", "plan"] as const).map((k) => (
            <div key={k} className="doc-field space-y-1">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs capitalize" htmlFor={`${encounter.id}-${k}`}>{k.replace(/_/g, " ")}</Label>
                <VoiceButton label={k.replace(/_/g, " ")} onText={(t) => setNote((n) => ({ ...n, [k]: n[k] ? `${n[k]} ${t}` : t }))} />
              </div>
              <Textarea id={`${encounter.id}-${k}`} rows={2} value={note[k]} onChange={(e) => setNote({ ...note, [k]: e.target.value })} />
              {k === "diagnosis" ? <CodeLookupField label="Diagnosis (3 letters)" kind="diagnosis" value={null} disabled={busy}
                onPick={(picked) => {
                  if (!picked) return;
                  setNote((current) => ({ ...current, diagnosis: current.diagnosis ? `${current.diagnosis}; ${picked.name} (${picked.code})` : `${picked.name} (${picked.code})` }));
                  setCoded((current) => current.some((entry) => entry.kind === "diagnosis" && entry.code === picked.code) ? current : [...current, { ...picked, kind: "diagnosis", system: "ICD-10", at: new Date().toISOString() }]);
                }} /> : null}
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

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={busy} onClick={saveNote}>Submit chart note</Button>
          {patient ? <Button size="sm" variant="outline" onClick={() => setShowHistory((value) => !value)}><FileText className="mr-1 h-4 w-4" />{showHistory ? "Hide clinical history" : "Clinical history"}</Button> : null}
          <Button size="sm" variant="outline" onClick={printConsult}>
            <Printer className="mr-1 h-4 w-4" /> Print consultation summary
          </Button>
          <Button size="sm" variant="outline" onClick={() => setCert({ ...cert, open: !cert.open })}>
            <FileText className="mr-1 h-4 w-4" /> Medical certificate
          </Button>
        </div>

        {patient && showHistory ? <PatientChart patient={patient} onClose={() => setShowHistory(false)} /> : null}

        {cert.open ? (
          <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label className="text-xs">Certificate type</Label>
              <Select value={cert.kind} onValueChange={(v) => setCert({ ...cert, kind: v as "sick_leave" | "fitness" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick_leave">Sick leave</SelectItem>
                  <SelectItem value="fitness">Fitness to resume</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">From</Label>
              <Input type="date" value={cert.from} onChange={(e) => setCert({ ...cert, from: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">To</Label>
              <Input type="date" value={cert.to} onChange={(e) => setCert({ ...cert, to: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Remarks</Label>
              <Input value={cert.remarks} onChange={(e) => setCert({ ...cert, remarks: e.target.value })} placeholder="Optional" />
            </div>
            <Button size="sm" className="sm:col-span-4 sm:w-fit" onClick={printCertificate}>Generate certificate</Button>
          </div>
        ) : null}



        <div className="rounded-lg border p-3">
          <p className="text-sm font-semibold">Diagnostics</p>
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <div className="w-40 space-y-1">
              <Label className="text-xs">Order type</Label>
              <Select value={orderKind} onValueChange={setOrderKind}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="lab">Laboratory</SelectItem>
                  <SelectItem value="radiology">Radiology / imaging</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <TestPicker
              inline
              key={orderKind}
              hospitalId={hospitalId}
              kind={orderKind === "radiology" ? "radiology" : "lab"}
              selected={tests.split(",").map((t) => t.trim()).filter(Boolean)}
              onChange={(list) => setTests(list.join(", "))}
            />
            <Button size="sm" variant="outline" disabled={busy || !tests.trim()} onClick={orderTests}><FlaskConical className="mr-1 h-4 w-4" />Send {orderKind === "radiology" ? "radiology" : "lab"} requests</Button>
          </div>
          <ul className="mt-3 space-y-2">
            {orders.map((o) => (
              <ResultRow key={o.id} order={o} onReview={reviewOrder} busy={busy} />
            ))}
          </ul>
        </div>

        <div className="rounded-lg border p-3">
          <p className="text-sm font-semibold">Prescriptions</p>
          <p className="text-xs text-muted-foreground">Add every drug to the list, then send them all together.</p>
          <div className="mt-2">
            {drugList.length > 0 ? <Select value={drugList.find((drug) => drug.name === rx.medication)?.id ?? ""} onValueChange={(id) => {
              const drug = drugList.find((item) => item.id === id);
              if (drug) setRx({ ...rx, medication: drug.name, unitPriceKobo: drug.unit_price_kobo });
            }}><SelectTrigger aria-label="Hospital drug list"><SelectValue placeholder="Select hospital drug" /></SelectTrigger><SelectContent>{drugList.map((drug) => <SelectItem key={drug.id} value={drug.id}>{drug.name}</SelectItem>)}</SelectContent></Select> : null}
            <CodeLookupField
              label="Drug (type 3 letters)"
              kind="medication"
              value={rx.medication ? { code: "", name: rx.medication } : null}
              onPick={(p) => setRx({ ...rx, medication: p ? p.name : "", unitPriceKobo: drugList.find((drug) => drug.name.toLowerCase() === p?.name.toLowerCase())?.unit_price_kobo ?? null })}
            />
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-5">
            <SelectOrCustom
              ariaLabel="Dose amount"
              inputMode="decimal"
              placeholder="Dose"
              value={rx.dosage}
              onChange={(v) => setRx({ ...rx, dosage: v })}
              items={DOSE_AMOUNTS.map((a) => ({ value: a, label: `${a} ${rx.unit}` }))}
            />
            <Select value={rx.unit} onValueChange={(v) => setRx({ ...rx, unit: v })}>
              <SelectTrigger aria-label="Dose unit"><SelectValue /></SelectTrigger>
              <SelectContent>{DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={rx.frequency} onValueChange={(v) => setRx({ ...rx, frequency: v })}>
              <SelectTrigger aria-label="Frequency"><SelectValue placeholder="Frequency" /></SelectTrigger>
              <SelectContent>{FREQUENCIES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={rx.duration} onValueChange={(v) => setRx({ ...rx, duration: v })}>
              <SelectTrigger aria-label="Duration"><SelectValue placeholder="Duration" /></SelectTrigger>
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
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select aria-label="Route" className="h-9 rounded-md border bg-background px-2 text-sm" value={rx.route} onChange={(e) => setRx({ ...rx, route: e.target.value })}>
              <option value="oral">Oral</option><option value="topical">Topical</option><option value="iv">IV injection</option>
              <option value="im">IM injection</option><option value="sc">Subcutaneous</option><option value="infusion">Infusion / drip</option>
            </select>
            <Input className="min-w-[14rem] flex-1" placeholder="Instructions" value={rx.instructions} onChange={(e) => setRx({ ...rx, instructions: e.target.value })} />
            <Button size="sm" variant="outline" disabled={busy} onClick={addRx}>Add to list</Button>
            <span className="text-sm text-muted-foreground">{rx.unitPriceKobo === null ? "Price confirmed by pharmacy" : `Estimated amount ₦${(rx.unitPriceKobo * Number(rx.quantity || 0) / 100).toLocaleString()}`}</span>
          </div>
          {draft.length > 0 ? (
            <div className="mt-3 rounded-md border border-dashed p-2">
              <p className="text-xs font-semibold">Not sent yet ({draft.length})</p>
              <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b">{["Drug", "Dose", "Frequency", "Duration", "Qty", "Amount", ""].map((label, idx) => <th key={idx} className="px-2 py-2 font-medium">{label}</th>)}</tr></thead><tbody>
                {draft.map((r, i) => (
                  <tr key={i} className="border-b"><td className="px-2 py-2">{r.medication}</td><td className="px-2 py-2">{r.dosage}</td><td className="px-2 py-2">{r.frequency}</td><td className="px-2 py-2">{r.duration}</td><td className="px-2 py-2">{r.quantity}</td><td className="px-2 py-2">{r.unitPriceKobo === null ? "Pharmacy confirms" : `₦${(Number(r.quantity) * r.unitPriceKobo / 100).toLocaleString()}`}</td><td className="px-2 py-2"><Button size="sm" variant="ghost" onClick={() => setDraft((d) => d.filter((_, idx) => idx !== i))}>Remove</Button></td></tr>
                ))}
              </tbody></table></div>
              <Button className="mt-2" size="sm" disabled={busy} onClick={sendPrescriptions}>Send all prescriptions</Button>
            </div>
          ) : null}
          <ul className="mt-3 space-y-1 text-sm">
            {scripts.map((s) => (
              <li key={s.id} className="flex items-center justify-between rounded border px-3 py-2">
                <span>{s.medication} {s.dosage ?? ""} {s.frequency ?? ""} {s.duration ?? ""}</span>
                <Badge variant={s.status === "dispensed" ? "secondary" : "outline"}>{s.status}</Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy || scripts.length === 0 || resultsPending || draft.length > 0 || Boolean(tests.trim())} onClick={() => moveTo("pharmacy")}><CheckCircle2 className="mr-1 h-4 w-4" />Complete consultation · pharmacy</Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => moveTo("billing")}>Send to billing</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ResultRow({ order, onReview, busy }: { order: DiagOrder; onReview: (id: string, note: string) => void; busy: boolean }) {
  const [text, setText] = useState(order.doctor_review_note ?? "");
  return (
    <li className="rounded border p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{order.order_kind === "lab" ? "Lab" : "Radiology"}: {order.tests.join(", ")}</span>
        <Badge variant={order.status === "completed" ? "secondary" : "outline"}>{order.status}</Badge>
      </div>
      {order.result_notes ? <p className="mt-1 text-muted-foreground">Result: {order.result_notes}</p> : null}
      {order.status === "completed" ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Input className="min-w-[12rem] flex-1" placeholder="Review note" value={text} onChange={(e) => setText(e.target.value)} />
          {order.reviewed_at ? <Badge variant="secondary">Reviewed</Badge> : null}
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onReview(order.id, text)}>Save review</Button>
        </div>
      ) : null}
    </li>
  );
}
