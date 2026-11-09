import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, UserRound } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-patients")({
  head: () => ({
    meta: [
      { title: "Hospital Patients — Patient list & profiles" },
      { name: "description", content: "Search the hospital's patient list and open a patient's profile, visits and latest vitals." },
      { property: "og:title", content: "Hospital Patients — Patient list & profiles" },
      { property: "og:description", content: "Select a patient to view their profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { patient?: string; tab?: "results" } => ({ patient: typeof s.patient === "string" ? s.patient : undefined, tab: s.tab === "results" ? "results" : undefined }),
  component: HospitalPatients,
});

type Patient = {
  id: string; mrn: string | null; full_name: string; phone: string | null; gender: string | null; date_of_birth: string | null;
  blood_group: string | null; allergies: string | null; address: string | null; next_of_kin_name: string | null; next_of_kin_phone: string | null;
  payer_type: string | null; hmo_name: string | null; nhis_id: string | null; hmo_enrollee_id: string | null; hmo_plan_type: string | null; hmo_principal_name: string | null; hmo_company: string | null; hmo_provider: string | null; created_at: string;
};
type Visit = { id: string; encounter_number: string | null; stage: string | null; status: string | null; chief_complaint: string | null; created_at: string };
type Result = { id: string; order_kind: string; tests: string[] | null; status: string; release_status: string; result_notes: string | null; result_path: string | null; result_uploaded_at: string | null; doctor_review_note: string | null; reviewed_at: string | null; created_at: string };
type Vital = { recorded_at: string; temperature_c: number | null; pulse_bpm: number | null; systolic_bp: number | null; diastolic_bp: number | null; spo2_percent: number | null; weight_kg: number | null };

const age = (d: string | null) => (d ? Math.floor((Date.now() - new Date(d).getTime()) / 31557600000) : null);
const fmt = (s: string) => new Date(s).toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function HospitalPatients() {
  const ctx = useHospital();
  const hid = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Patient[]>([]);
  const [q, setQ] = useState("");
  const [showOldProfile, setShowOldProfile] = useState(false);
  const [sel, setSel] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [drugs, setDrugs] = useState<any[]>([]);
  const search = Route.useSearch();
  useEffect(() => {
    if (search.patient && rows.length && sel?.id !== search.patient) {
      const m = rows.find((r) => r.id === search.patient); if (m) setSel(m);
    }
  }, [search.patient, rows]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (search.tab === "results" && results.length) document.getElementById("patient-results")?.scrollIntoView({ behavior: "smooth" });
  }, [search.tab, results.length]);

  useEffect(() => {
    if (!hid) return;
    void supabase.from("hospital_patients")
      .select("id, mrn, full_name, phone, gender, date_of_birth, blood_group, allergies, address, next_of_kin_name, next_of_kin_phone, payer_type, hmo_name, nhis_id, hmo_enrollee_id, hmo_plan_type, hmo_principal_name, hmo_company:hmo_name, hmo_provider, created_at")
      .eq("hospital_id", hid).order("created_at", { ascending: false }).limit(1000)
      .then(({ data }) => setRows((data ?? []) as Patient[]));
  }, [hid]);

  useEffect(() => {
    if (!hid || !sel) return;
    void (async () => {
      const { data: v } = await supabase.from("hospital_encounters").select("id, encounter_number, stage, status, chief_complaint, created_at")
        .eq("hospital_id", hid).eq("hospital_patient_id", sel.id).order("created_at", { ascending: false }).limit(20);
      const list = (v ?? []) as Visit[];
      setVisits(list);
      if (list.length) {
        const { data: vt } = await supabase.from("hospital_vitals").select("recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, spo2_percent, weight_kg")
          .eq("hospital_id", hid).in("encounter_id", list.map((x) => x.id)).order("recorded_at", { ascending: false }).limit(10);
        setVitals((vt ?? []) as Vital[]);
        const { data: rx } = await supabase.from("hospital_prescriptions").select("id, medication, dosage, quantity, status, nhis_vetting_status, nhis_vetting_reason, pharmacy_note, unit_price_kobo, created_at").eq("hospital_id", hid).in("encounter_id", list.map((x) => x.id)).order("created_at", { ascending: false });
        setDrugs((rx ?? []) as any[]);
        const { data: rs } = await supabase.from("hospital_diagnostic_orders")
          .select("id, order_kind, tests, status, release_status, result_notes, result_path, result_uploaded_at, doctor_review_note, reviewed_at, created_at")
          .eq("hospital_id", hid).in("encounter_id", list.map((x) => x.id)).order("created_at", { ascending: false });
        setResults((rs ?? []) as Result[]);
      } else { setVitals([]); setResults([]); setDrugs([]); }
    })();
  }, [hid, sel]);

  const shown = useMemo(() => rows.filter((r) => !q.trim() || `${r.full_name} ${r.mrn} ${r.phone}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);

  return (
    <HospitalPortalShell ctx={ctx} title="Patients" description="Your hospital's patient list. Select a patient to see their profile." allowed={["nurse", "doctor", "receptionist"]}>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="rounded-2xl border bg-card shadow-sm">
          <div className="border-b p-4">
            <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${rows.length} patients by name, folder no. or phone`} className="pl-9" /></div>
          </div>
          <div className="max-h-[70vh] divide-y overflow-y-auto">
            {shown.map((p) => (
              <button key={p.id} onClick={() => setSel(p)} className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted ${sel?.id === p.id ? "bg-primary/10" : ""}`}>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vivid-teal text-sm font-bold">{p.full_name.slice(0, 2).toUpperCase()}</div>
                <div className="min-w-0 flex-1"><p className="truncate font-semibold">{p.full_name}</p><p className="text-xs text-muted-foreground">{p.mrn ?? "—"} · {p.phone ?? "no phone"}</p></div>
                <Badge variant="outline" className="rounded-full text-[10px] uppercase">{p.payer_type ?? "private"}</Badge>
              </button>
            ))}
            {shown.length === 0 ? <p className="p-6 text-center text-sm text-muted-foreground">No patients found.</p> : null}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          {!sel ? (
            <div className="flex h-full min-h-64 flex-col items-center justify-center text-center text-sm text-muted-foreground"><UserRound className="mb-2 h-10 w-10 text-primary" />Select a patient to view their profile.</div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-4 rounded-2xl bg-vivid-teal p-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl font-bold text-accent-foreground">{sel.full_name.slice(0, 2).toUpperCase()}</div>
                <div><h2 className="text-xl font-bold">{sel.full_name}</h2><p className="text-sm opacity-90">Folder {sel.mrn ?? "—"} · {sel.gender ?? "—"}{age(sel.date_of_birth) !== null ? ` · ${age(sel.date_of_birth)} yrs` : ""}</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[["Phone", sel.phone], ["Blood group", sel.blood_group], ["Allergies", sel.allergies], ["Payment", sel.hmo_name ? `${sel.payer_type} · $
      {/* ===== PREMIUM PATIENT FILE - REPLACES MESSY VIEW ===== */}
      {sel && !showOldProfile && (
        <>
          <div className="flex justify-end mb-2">
            <button onClick={()=>setShowOldProfile(true)} className="text-xs font-bold bg-white border px-3 py-1.5 rounded-full shadow">Show old view</button>
          </div>
          <PatientProfilePremium
            patient={{
              ...(sel as any),
              full_name: (sel as any)?.full_name || (sel as any)?.name,
              hospital_number: (sel as any)?.hospital_number || (sel as any)?.hospital_no || (sel as any)?.folder || (sel as any)?.folder_no || (sel as any)?.id,
              folder: (sel as any)?.folder || (sel as any)?.folder_no,
              phone: (sel as any)?.phone || (sel as any)?.phone_number,
              age: (sel as any)?.age,
              sex: (sel as any)?.sex || (sel as any)?.gender,
              gender: (sel as any)?.gender || (sel as any)?.sex,
              blood_group: (sel as any)?.blood_group || (sel as any)?.blood_type,
              blood_type: (sel as any)?.blood_type || (sel as any)?.blood_group,
              genotype: (sel as any)?.genotype,
              allergies: (sel as any)?.allergies,
              medical_history: (sel as any)?.medical_history || (sel as any)?.history,
              vitals: (typeof vitals !== "undefined" ? vitals : {}),
              labs: (typeof results !== "undefined" ? results : []),
              prescriptions: (typeof drugs !== "undefined" ? drugs : []),
              visits: (typeof visits !== "undefined" ? visits : []),
              created_at: (sel as any)?.created_at,
            }}
            hospitalName="Vicar Specialist Hospital"
            doctorName="Doctor"
            onClose={()=>setSel(null)}
          />
        </>
      )}
      {/* OLD DETAIL BELOW - hidden by default, Premium is now the main view */}
      {sel && showOldProfile && (
{false && (.hmo_name}` : sel.payer_type],
                  ["HMO / NHIS", sel.hmo_name || sel.hmo_company || sel.hmo_provider || sel.payer_type], ["NHIS / Enrollee ID", sel.hmo_enrollee_id || sel.nhis_id || "— NOT ATTACHED"], ["HMO Plan", sel.hmo_plan_type], ["HMO Principal", sel.hmo_principal_name], ["Address", sel.address], ["Next of kin", sel.next_of_kin_name], ["Next of kin phone", sel.next_of_kin_phone], ["Registered", fmt(sel.created_at)]].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-muted/50 p-3"><p className="text-xs text-muted-foreground">{k}</p><p className="font-medium">{v || "—"}</p></div>
                ))}
              </div>
              <section>
                <h3 className="mb-2 font-bold">Latest vitals</h3>
                {vitals.length ? vitals.slice(0, 5).map((v, i) => (
                  <div key={i} className="mb-1 flex flex-wrap gap-3 rounded-lg border px-3 py-2 text-xs">
                    <span className="font-semibold">{fmt(v.recorded_at)}</span>
                    <span>Temp {v.temperature_c ?? "—"}°C</span><span>HR {v.pulse_bpm ?? "—"}</span>
                    <span>BP {v.systolic_bp ?? "—"}/{v.diastolic_bp ?? "—"}</span><span>SpO₂ {v.spo2_percent ?? "—"}%</span><span>Wt {v.weight_kg ?? "—"}kg</span>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No vitals recorded yet.</p>}
              </section>
              <section>
                <h3 className="mb-2 font-bold">💊 Drugs — All Statuses ({drugs.length})</h3>
                {drugs.length ? drugs.map((x:any)=>(
                  <div key={x.id} className="mb-1 rounded-lg border px-3 py-2 text-xs">
                    <b>{x.medication}</b> {x.dosage} x{x.quantity} • Status: <b>{x.status}</b> • Vetting: {x.nhis_vetting_status || "—"} • ₦{(Number(x.unit_price_kobo||0)/100).toLocaleString()}
                    {x.nhis_vetting_reason ? <span className="block text-muted-foreground">Vetting: {x.nhis_vetting_reason}</span> : null}
                    {x.pharmacy_note ? <span className="block text-muted-foreground">Pharmacy: {x.pharmacy_note}</span> : null}
                    <span className="block text-muted-foreground">{fmt(x.created_at)}</span>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No drugs ordered yet.</p>}
              </section>
              <section id="patient-results">
                <h3 className="mb-2 font-bold">Lab & scan results</h3>
                {results.length ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/60 text-left"><tr><th className="p-2">Requested</th><th className="p-2">Test</th><th className="p-2">Status</th><th className="p-2">Result</th><th className="p-2">Result date</th></tr></thead>
                      <tbody>{results.map((r) => {
                        const ready = !!r.result_uploaded_at;
                        return (
                          <tr key={r.id} className="border-t align-top">
                            <td className="p-2 whitespace-nowrap">{fmt(r.created_at)}</td>
                            <td className="p-2"><span className="font-medium">{(r.tests ?? []).join(", ") || r.order_kind}</span><span className="block text-muted-foreground capitalize">{r.order_kind}</span></td>
                            <td className="p-2"><Badge variant={ready ? "default" : "outline"} className="rounded-full capitalize">{ready ? (r.reviewed_at ? "reviewed" : "published") : r.release_status !== "released" ? r.release_status.replace(/_/g, " ") : r.status.replace(/_/g, " ")}</Badge></td>
                            <td className="p-2">{r.result_notes || (ready ? "See attached result" : "Awaiting result")}{r.doctor_review_note ? <span className="block text-muted-foreground">Doctor: {r.doctor_review_note}</span> : null}</td>
                            <td className="p-2 whitespace-nowrap">{r.result_uploaded_at ? fmt(r.result_uploaded_at) : "—"}</td>
                          </tr>
                        );
                      })}</tbody>
                    </table>
                  </div>
                ) : <p className="text-sm text-muted-foreground">No lab or scan requests yet.</p>}
              </section>
              <section>
                <h3 className="mb-2 font-bold">Visits</h3>
                {visits.length ? visits.map((v) => (
                  <div key={v.id} className="mb-1 flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <div><p className="font-medium">{v.chief_complaint || "Visit"} <span className="text-xs text-muted-foreground">{v.encounter_number}</span></p><p className="text-xs text-muted-foreground">{fmt(v.created_at)}</p></div>
                    <Badge variant="secondary" className="rounded-full capitalize">{(v.stage ?? v.status ?? "").replace(/_/g, " ")}</Badge>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No visits yet.</p>}
              </section>
            </div>
          )}
        </div>
      </div>
    </HospitalPortalShell>
  );
}