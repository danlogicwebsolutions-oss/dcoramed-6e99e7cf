import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { logMedicalAccess } from "@/lib/access-log.functions";
import { supabase } from "@/integrations/supabase/client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STAGE_LABEL, useHospital, type Stage } from "@/hooks/use-hospital";
import { Search, AlertTriangle, Loader2, FolderOpen, Lock } from "lucide-react";
import { AdmissionPanel } from "./admission-panel";
import { DoctorQuickActions } from "./doctor-quick-actions";

export type ChartPatient = {
  id: string;
  mrn: string;
  full_name: string;
  gender: string | null;
  date_of_birth: string | null;
  phone: string | null;
  blood_group: string | null;
  allergies: string | null;
  next_of_kin_name: string | null;
  next_of_kin_phone: string | null;
  notes: string | null;
};

type PastVisit = {
  id: string;
  created_at: string;
  stage: Stage;
  status: string;
  visit_type: string;
  chief_complaint: string | null;
  encounter_number: string | null;
};

export function patientAge(dob: string | null): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
}

export function ageSex(p: { date_of_birth: string | null; gender: string | null }): string {
  const a = patientAge(p.date_of_birth);
  return [a !== null ? `${a} yrs` : null, p.gender ?? null].filter(Boolean).join(" · ") || "Age/sex not recorded";
}

/** Red banner a doctor must not miss before prescribing. */
export function AllergyBanner({ allergies }: { allergies: string | null }) {
  if (!allergies?.trim()) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span><strong>Allergies:</strong> {allergies}</span>
    </div>
  );
}

/**
 * Records lookup: any patient registered at this hospital, with their full
 * visit history, past notes, investigations and medications — so a doctor can
 * review a chart even when the patient is not in today's queue.
 */
export function PatientChartLookup({ hospitalId }: { hospitalId: string | null }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<ChartPatient[]>([]);
  const [selected, setSelected] = useState<ChartPatient | null>(null);
  const [searching, setSearching] = useState(false);

  const search = useCallback(async () => {
    if (!hospitalId) return;
    setSearching(true);
    const q = term.trim().replace(/[%,()]/g, "");
    let query = supabase
      .from("hospital_patients")
      .select("id, mrn, full_name, gender, date_of_birth, phone, blood_group, allergies, next_of_kin_name, next_of_kin_phone, notes")
      .eq("hospital_id", hospitalId);
    if (q.length >= 1) query = query.or(`full_name.ilike.%${q}%,mrn.ilike.%${q}%,phone.ilike.%${q}%`);
    const { data } = await query.order("full_name").limit(500);
    setResults((data ?? []) as ChartPatient[]);
    setSearching(false);
  }, [hospitalId, term]);

  // List every patient straight away; typing narrows the list.
  useEffect(() => {
    const t = setTimeout(() => void search(), term ? 250 : 0);
    return () => clearTimeout(t);
  }, [search, term]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FolderOpen className="h-4 w-4 text-primary" /> Patient records
          <Badge variant="secondary" className="ml-auto">{results.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!selected ? (
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[16rem] flex-1 space-y-1">
              <Label htmlFor="chart-search" className="text-xs">Filter by name, MRN or phone (optional)</Label>
              <Input id="chart-search" value={term} placeholder="Ada Obi or VIC-000123"
                     onChange={(e) => setTerm(e.target.value)} />
            </div>
            {searching ? <Loader2 className="mb-2 h-4 w-4 animate-spin text-muted-foreground" /> : <Search className="mb-2 h-4 w-4 text-muted-foreground" />}
          </div>
        ) : null}

        {results.length > 0 && !selected ? (
          <ul className="max-h-[28rem] divide-y overflow-auto rounded-lg border">
            {results.map((p) => (
              <li key={p.id}>
                <button onClick={() => setSelected(p)} className="flex w-full items-center justify-between gap-2 p-3 text-left text-sm hover:bg-secondary">
                  <span>
                    <span className="font-medium">{p.full_name}</span>
                    <span className="block text-xs text-muted-foreground">{p.mrn} · {ageSex(p)}</span>
                  </span>
                  <Badge variant="outline">Open profile</Badge>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {selected ? <PatientChart patient={selected} onClose={() => setSelected(null)} /> : null}
        {!selected && !searching && results.length === 0 ? (
          <p className="text-sm text-muted-foreground">{term ? "No patient matched that filter." : "No patients registered yet."}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

/** Full chart for one patient: demographics plus every past visit. */
export function PatientChart({ patient, onClose }: { patient: ChartPatient; onClose?: () => void }) {
  const [visits, setVisits] = useState<PastVisit[]>([]);
  const [detail, setDetail] = useState<Record<string, { notes: any[]; orders: any[]; meds: any[]; vitals: any[] }>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const logAccess = useServerFn(logMedicalAccess);
  const ctx = useHospital();
  const isClinician = ctx.jobRole === "doctor" || ctx.jobRole === "nurse";
  const hospitalId = ctx.hospital?.id ?? null;
  const [readError, setReadError] = useState(false);
  const [payer, setPayer] = useState<{ payer_type: string | null; hmo_provider: string | null }>({ payer_type: null, hmo_provider: null });
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    if (!hospitalId) return;
    void supabase.from("hospital_patients").select("payer_type, hmo_provider").eq("hospital_id", hospitalId).eq("id", patient.id).maybeSingle()
      .then(({ data }) => { if (data) setPayer(data as never); });
  }, [patient.id, hospitalId]);

  // NDPA accountability: every chart opened by a clinician is stamped with
  // who looked, at what and when.
  useEffect(() => {
    if (!isClinician) return;
    void logAccess({
      data: {
        resource: "hospital_chart",
        resourceId: patient.id,
        hospitalPatientId: patient.id,
        purpose: "hospital_chart_view",
      },
    }).catch(() => undefined);
  }, [patient.id, logAccess, isClinician]);

  useEffect(() => {
    if (!isClinician || !hospitalId) return;
    (async () => {
      setLoading(true);
      setReadError(false);
      const { data, error } = await supabase
        .from("hospital_encounters")
        .select("id, created_at, stage, status, visit_type, chief_complaint, encounter_number")
        .eq("hospital_patient_id", patient.id)
        .eq("hospital_id", hospitalId)
        .order("created_at", { ascending: false })
        .limit(50);
      setVisits((data ?? []) as PastVisit[]);
      setReadError(Boolean(error));
      setLoading(false);
    })();
  }, [patient.id, isClinician, hospitalId]);

  async function loadVisit(id: string) {
    if (!hospitalId || !visits.some((visit) => visit.id === id)) return;
    setOpen(open === id ? null : id);
    if (detail[id] || open === id) return;
    const [n, o, m, v] = await Promise.all([
      supabase.from("hospital_clinical_notes").select("presenting_complaint, history, examination_findings, assessment, diagnosis, plan, created_at").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
      supabase.from("hospital_diagnostic_orders").select("order_kind, tests, status, result_notes, doctor_review_note").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
      supabase.from("hospital_prescriptions").select("medication, dosage, frequency, duration, status").eq("hospital_id", hospitalId).eq("encounter_id", id).order("created_at"),
      supabase.from("hospital_vitals").select("recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, spo2_percent, respiratory_rate, weight_kg").eq("hospital_id", hospitalId).eq("encounter_id", id).order("recorded_at", { ascending: false }),
    ]);
    if ([n, o, m, v].some((result) => result.error)) { setOpen(null); setReadError(true); return; }
    setReadError(false);
    setDetail((d) => ({ ...d, [id]: { notes: n.data ?? [], orders: o.data ?? [], meds: m.data ?? [], vitals: v.data ?? [] } }));
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{patient.full_name}</p>
          <p className="text-xs text-muted-foreground">
            {patient.mrn} · {ageSex(patient)}
            {patient.blood_group ? ` · Blood group ${patient.blood_group}` : ""}
            {patient.phone ? ` · ${patient.phone}` : ""}
          </p>
          {patient.next_of_kin_name ? (
            <p className="text-xs text-muted-foreground">Next of kin: {patient.next_of_kin_name} {patient.next_of_kin_phone ?? ""}</p>
          ) : null}
        </div>
        {onClose ? <Button size="sm" variant="ghost" onClick={onClose}>Close chart</Button> : null}
      </div>

      {!isClinician ? (
        <div className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>The full medical record — history, vitals and admission log — is visible to doctors and nurses only.</span>
        </div>
      ) : (
      <>
      <AllergyBanner allergies={patient.allergies} />

      {ctx.hospital ? <DoctorQuickActions hospitalPatientId={patient.id} patientName={patient.full_name} nhisLabel={payer.payer_type === "hmo" ? (payer.hmo_provider || "HMO") : payer.payer_type === "private" ? "Private payer" : "NHIS"} /> : null}

      {ctx.hospital ? <div id={"admit-" + patient.id}><AdmissionPanel hospitalId={ctx.hospital.id} patientId={patient.id} /></div> : null}

      {readError ? <p role="alert" className="text-sm text-destructive">Could not load clinical history. Close and reopen the chart to retry.</p> : loading ? (
        <p className="text-sm text-muted-foreground">Loading visit history…</p>
      ) : visits.length === 0 ? (
        <p className="text-sm text-muted-foreground">No recorded visits yet.</p>
      ) : (
        <ul className="space-y-2">
          {visits.map((v) => {
            const d = detail[v.id];
            return (
              <li key={v.id} className="rounded border">
                <button onClick={() => void loadVisit(v.id)} className="flex w-full flex-wrap items-center justify-between gap-2 p-3 text-left text-sm hover:bg-secondary">
                  <span>
                    <span className="font-medium">{new Date(v.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}</span>
                    <span className="block text-xs text-muted-foreground">{v.chief_complaint ?? v.visit_type}</span>
                  </span>
                  <Badge variant={v.status === "open" ? "default" : "outline"}>{STAGE_LABEL[v.stage]}</Badge>
                </button>
                {open === v.id ? (
                  <div className="space-y-2 border-t p-3 text-sm">
                    {!d ? <p className="text-muted-foreground">Loading…</p> : (
                      <>
                        {d.vitals.length ? (
                          <p className="text-muted-foreground">
                            Vitals: Temp {d.vitals[0].temperature_c ?? "—"}°C · Pulse {d.vitals[0].pulse_bpm ?? "—"} · BP {d.vitals[0].systolic_bp ?? "—"}/{d.vitals[0].diastolic_bp ?? "—"} · SpO₂ {d.vitals[0].spo2_percent ?? "—"}%
                          </p>
                        ) : null}
                        {d.notes.map((n, i) => (
                          <div key={i} className="rounded bg-secondary/50 p-2">
                            {n.diagnosis ? <p><strong>Diagnosis:</strong> {n.diagnosis}</p> : null}
                            {n.assessment ? <p><strong>Assessment:</strong> {n.assessment}</p> : null}
                            {n.plan ? <p><strong>Plan:</strong> {n.plan}</p> : null}
                          </div>
                        ))}
                        {d.orders.map((o, i) => (
                          <p key={i} className="text-muted-foreground">
                            {o.order_kind === "lab" ? "Lab" : "Radiology"}: {(o.tests ?? []).join(", ")} — {o.status}
                            {o.result_notes ? ` · ${o.result_notes}` : ""}
                          </p>
                        ))}
                        {d.meds.length ? (
                          <p className="text-muted-foreground">
                            Medications: {d.meds.map((m) => `${m.medication} ${m.dosage ?? ""}`.trim()).join("; ")}
                          </p>
                        ) : null}
                        {!d.notes.length && !d.orders.length && !d.meds.length ? (
                          <p className="text-muted-foreground">Nothing was documented for this visit.</p>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      </>
      )}
    </div>
  );
}
