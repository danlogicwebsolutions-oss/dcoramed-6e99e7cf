// BUILD-MARKER-2026-12-13-INJECTIONS-COMPLETED-DATE-SEARCH-OPEN-TREATMENT
// Paste as src/routes/_authenticated/hospital-injections-completed.tsx
// FIX 2026-12-13:
// 1. Doctor's Diagnosis is read from the PRESCRIPTION first (diagnosis / diagnosis_code
//    saved on hospital_prescriptions by save-prescription-diagnosis.sql), falling back
//    to the encounter. So the diagnosis travels with the prescription and drops with
//    the injections, even if the encounter join is missing.
// 2. Completed injections can be searched BY DATE: pick a date, the list shows only the
//    patients whose treatment finished that day. Clear the date to see all again.
// 3. List view: one row per patient (S/N, name, MRN, finished date, injections, payer).
//    Click a row (or "Open treatment") to open the FULL completed treatment in a dialog:
//    patient, diagnosis, every injection with every dose, who gave it and when, payment.
// Read-only: search + open + close. No auto-navigate. No data writes.
// @ts-nocheck
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, CheckSquare, Clock, Phone, RefreshCw, Search, Syringe, Stethoscope, UserRound, CalendarDays, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-injections-completed")({
  head: () => ({
    meta: [
      { title: "Completed Injections - D-Coramed" },
      { name: "description", content: "Completed injection and IV administrations: search by date, open a patient to see the full completed treatment." },
      { property: "og:title", content: "Completed Injections - D-Coramed" },
      { property: "og:description", content: "Completed injection and IV administrations with a full audit trail." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompletedInjections,
});

export interface InjectionRx {
  id: string;
  encounter_id: string | null;
  medication: string;
  dosage: string;
  frequency: string;
  route: string;
  start_date: string | null;
  end_date: string | null;
  injection_status: string | null;
  diagnosis: string | null;
  diagnosis_code: string | null;
  amount_due_kobo: number;
  amount_paid_kobo: number;
  release_status: string;
  payer_type: string;
  prescribed_by: string | null;
  pharmacy_vetted_at: string | null;
  dispensed_at: string | null;
  status: string | null;
  created_at: string | null;
  encounter: { id?: string; diagnosis?: string | null; diagnosis_code?: string | null; chief_complaint?: string | null; patient: { full_name: string; mrn: string; phone?: string | null; sex?: string | null; gender?: string | null; date_of_birth?: string | null; age?: number | null; payer_type?: string | null; hmo_name?: string | null; hmo_provider?: string | null; nhis_id?: string | null; hmo_enrollee_id?: string | null } | null } | null;
}

export interface InjectionDose {
  id: string; prescription_id: string; administered_at: string; dose: string;
  nurse_name: string | null; prescriber_name: string | null; notes: string | null; administered_by?: string | null;
  diagnosis?: string | null; diagnosis_code?: string | null; encounter_id?: string | null;
}

const ROUTE_LABEL: Record<string, string> = { iv: "IV", im: "IM", sc: "Subcutaneous", infusion: "Infusion", intravenous: "IV", intramuscular: "IM", subcutaneous: "Subcutaneous", injection: "Injection" };

const naira = (k: number | null | undefined) => {
  const n = Number(k);
  if (!Number.isFinite(n)) return "₦0";
  return `₦${(n / 100).toLocaleString("en-NG")}`;
};

const owing = (r: InjectionRx) => {
  const due = Number(r.amount_due_kobo) || 0;
  const paid = Number(r.amount_paid_kobo) || 0;
  return Math.max(0, due - paid);
};

function payLabel(r: InjectionRx) {
  if (r.payer_type === "hmo" && r.release_status === "released") return { text: "HMO approved", tone: "secondary" as const };
  if ((Number(r.amount_due_kobo) || 0) === 0) return { text: "Not billed yet", tone: "outline" as const };
  if (owing(r) === 0) return { text: "Paid", tone: "default" as const };
  return { text: (Number(r.amount_paid_kobo) || 0) > 0 ? "Part paid" : "Unpaid", tone: "destructive" as const };
}

function isInjectionRoute(route: string | null | undefined, med: string) {
  const r = String(route || "").toLowerCase().trim();
  if (["iv", "im", "sc", "infusion", "intravenous", "intramuscular", "subcutaneous", "injection", "inj"].includes(r)) return true;
  const m = String(med || "").toLowerCase();
  if (m.includes(" inj") || m.includes("injection") || m.endsWith(" inj") || m.includes(" infusion") || m.includes(" iv ")) return true;
  return false;
}

function isFromPharmacy(r: InjectionRx) {
  const status = String(r.status || "").toLowerCase().trim();
  const rel = String(r.release_status || "").toLowerCase().trim();
  if (["cancelled", "canceled", "void", "voided", "rejected"].includes(status)) return false;
  if (["cancelled", "canceled", "void", "voided", "rejected"].includes(rel)) return false;
  return true;
}

function calcAge(dob: string | null | undefined, ageNum: number | null | undefined) {
  if (ageNum) return String(ageNum);
  if (!dob) return "-";
  try {
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) return "-";
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    if (!Number.isFinite(a) || a < 0) return "-";
    return String(a);
  } catch (e) { return "-"; }
}

function payerOf(r: InjectionRx) {
  const p = String(r.payer_type || r.encounter?.patient?.payer_type || "").toLowerCase();
  if (p.includes("nhis") || p.includes("nhia")) return "NHIS";
  if (p.includes("hmo") || p.includes("insurance")) return "HMO";
  if (p) return p.toUpperCase();
  const hmo = String(r.encounter?.patient?.hmo_name || r.encounter?.patient?.hmo_provider || "");
  if (hmo.toLowerCase().includes("nhis")) return "NHIS";
  if (hmo) return "HMO";
  if (r.encounter?.patient?.nhis_id) return "NHIS";
  return "Private";
}

// Diagnosis travels WITH the prescription: prescription first, encounter as fallback.
function rxDiagnosis(r?: InjectionRx | null) {
  return r?.diagnosis ?? r?.encounter?.diagnosis ?? null;
}
function rxDiagnosisCode(r?: InjectionRx | null) {
  return r?.diagnosis_code ?? r?.encounter?.diagnosis_code ?? null;
}

// Local date key YYYY-MM-DD for the date search (matches the date picker value).
function dateKey(s: string | null | undefined) {
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function useCompletedInjections(hospitalId: string | null) {
  const [rows, setRows] = useState<InjectionRx[]>([]);
  const [doses, setDoses] = useState<InjectionDose[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!hospitalId) { setRows([]); setDoses([]); setLoading(false); return; }
    setLoading(true);
    setLoadError(null);
    try {
      const joinedSelect = "id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at, encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, patient:hospital_patients(full_name, mrn, phone, sex, gender, date_of_birth, age, payer_type, hmo_name, hmo_provider, nhis_id, hmo_enrollee_id))";
      const PAGE = 1000;
      async function fetchAllJoined(withHospital: boolean) {
        const out: any[] = [];
        let page = 0;
        while (page < 100) {
          let q = supabase.from("hospital_prescriptions").select(joinedSelect).order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
          if (withHospital) q = q.eq("hospital_id", hospitalId);
          const res = await q;
          if (res.error) return { data: null, error: res.error };
          out.push(...(res.data ?? []));
          if ((res.data ?? []).length < PAGE) break;
          page++;
        }
        return { data: out, error: null };
      }
      async function fetchAllFlat(withHospital: boolean, star: boolean) {
        const cols = star ? "*" : "id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at";
        const out: any[] = [];
        let page = 0;
        while (page < 100) {
          let q = supabase.from("hospital_prescriptions").select(cols).order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
          if (withHospital) q = q.eq("hospital_id", hospitalId);
          const res = await q;
          if (res.error) return { data: null, error: res.error };
          out.push(...(res.data ?? []));
          if ((res.data ?? []).length < PAGE) break;
          page++;
        }
        return { data: out, error: null };
      }
      let rowsData: any[] | null = null;
      const first = await fetchAllJoined(true);
      if (!first.error) {
        rowsData = first.data ?? [];
      } else {
        const retryJoined = await fetchAllJoined(false);
        if (!retryJoined.error) {
          rowsData = retryJoined.data ?? [];
        } else {
          let flatData: any[] | null = null;
          let flatError: any = null;
          const flat = await fetchAllFlat(true, false);
          flatData = flat.data; flatError = flat.error;
          if (flatError) {
            const flatStar = await fetchAllFlat(false, true);
            flatData = flatStar.data; flatError = flatStar.error;
          }
          if (flatError) throw flatError;
          const flatRows = (flatData ?? []) as any[];
          const encIds = [...new Set(flatRows.map((r) => r.encounter_id).filter(Boolean))] as string[];
          const encMap: Record<string, any> = {};
          const patMap: Record<string, any> = {};
          if (encIds.length) {
            const encRes = await supabase.from("hospital_encounters").select("*").in("id", encIds);
            const encs = (encRes.data ?? []) as any[];
            for (const e of encs) encMap[e.id] = e;
            const patIds = [...new Set(encs.map((e) => e.patient_id ?? e.hospital_patient_id ?? e.patientId).filter(Boolean))] as string[];
            if (patIds.length) {
              const patRes = await supabase.from("hospital_patients").select("*").in("id", patIds);
              for (const p of (patRes.data ?? []) as any[]) patMap[p.id] = p;
            }
          }
          rowsData = flatRows.map((r) => {
            const enc = encMap[r.encounter_id] ?? null;
            const pat = enc ? (patMap[enc.patient_id ?? enc.hospital_patient_id ?? enc.patientId] ?? null) : null;
            return {
              ...r,
              encounter: enc ? { id: enc.id, diagnosis: enc.diagnosis ?? null, diagnosis_code: enc.diagnosis_code ?? null, chief_complaint: enc.chief_complaint ?? null, patient: pat } : null,
            };
          });
        }
      }
      const all = (rowsData ?? []) as unknown as InjectionRx[];
      const filtered = all.filter((r) => {
        if (!isInjectionRoute(r.route, r.medication)) return false;
        return isFromPharmacy(r);
      });
      setRows(filtered);
      const ids = filtered.map((r) => r.id);
      if (ids.length) {
        const CHUNK = 200;
        const allDoses: any[] = [];
        let dosesOk = true;
        for (let i = 0; i < ids.length; i += CHUNK) {
          const chunk = ids.slice(i, i + CHUNK);
          const dRes = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").eq("hospital_id", hospitalId).in("prescription_id", chunk).order("administered_at", { ascending: true });
          if (dRes.error && /hospital_id/i.test(String(dRes.error.message || ""))) {
            const dRetry = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").in("prescription_id", chunk).order("administered_at", { ascending: true });
            if (dRetry.error) { dosesOk = false; break; }
            allDoses.push(...(dRetry.data ?? []));
          } else if (dRes.error) {
            dosesOk = false;
            break;
          } else {
            allDoses.push(...(dRes.data ?? []));
          }
        }
        setDoses(dosesOk ? (allDoses as InjectionDose[]) : []);
      } else setDoses([]);
      const docIds = [...new Set(filtered.map((r) => r.prescribed_by).filter(Boolean))] as string[];
      if (docIds.length) {
        const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
        if (p) setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
      } else {
        setNames({});
      }
    } catch (e: any) {
      const msg = e?.message || "Could not load completed injections";
      setLoadError(msg);
      toast.error("Could not load completed injections: " + msg);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!hospitalId) return; const ch = supabase.channel(`inj-completed-live-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_injection_doses", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(ch); }; }, [hospitalId, load]);
  return { rows, doses, names, load, loading, loadError };
}

const fmtDate = (s: string | null | undefined) => {
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtTime = (s: string | null | undefined) => {
  if (!s) return "-";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
};

const initials = (n?: string | null) => {
  const src = String(n ?? "P").trim() || "P";
  return src.split(new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("") || "P";
};

function PatientCell({ name, mrn }: { name?: string | null; mrn?: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-primary-foreground">{initials(name)}</div>
      <div className="min-w-0"><p className="truncate font-semibold text-foreground">{name ?? "Patient"}</p><p className="text-xs text-muted-foreground">{mrn ?? "-"}</p></div>
    </div>
  );
}

export type CompletedGroup = { key: string; encounterId: string | null; patient: InjectionRx["encounter"]["patient"]; diagnosis: string | null; diagnosisCode: string | null; complaint: string | null; items: InjectionRx[]; totalDue: number; totalPaid: number; totalOwing: number; completedAt: string | null; firstCreated: number; };

function CompletedInjections() {
  const ctx = useHospital();
  const { user, profile } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const { rows, doses, names, load, loading, loadError } = useCompletedInjections(hospitalId);
  const [q, setQ] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [openGroup, setOpenGroup] = useState<CompletedGroup | null>(null);
  const nurseName = profile?.full_name ?? user?.email ?? "Nurse";

  const match = (r?: InjectionRx) => {
    if (!q.trim()) return true;
    if (!r) return false;
    const hay = `${r?.encounter?.patient?.full_name ?? ""} ${r?.encounter?.patient?.mrn ?? ""} ${r?.medication ?? ""} ${rxDiagnosis(r) ?? ""} ${rxDiagnosisCode(r) ?? ""} ${r?.encounter?.chief_complaint ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  };

  const doctorOf = (r?: InjectionRx) => (r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "-");

  const dosesByRx = useMemo(() => { const m: Record<string, InjectionDose[]> = {}; for (const d of doses) { (m[d.prescription_id] ??= []).push(d); } return m; }, [doses]);

  const isGiven = (r: InjectionRx) => r.injection_status === "completed" || (dosesByRx[r.id]?.length ?? 0) > 0;

  const firstDoseTime = (r: InjectionRx) => {
    const list = dosesByRx[r.id] || [];
    if (!list.length) return 0;
    const t = new Date(list[0].administered_at).getTime();
    return Number.isNaN(t) ? 0 : t;
  };

  const completedGroups: CompletedGroup[] = useMemo(() => {
    const map = new Map<string, CompletedGroup>();
    for (const r of rows.filter(match)) {
      const encId = r.encounter_id || r.encounter?.id || r.id;
      const pat = r.encounter?.patient;
      const key = encId ? `enc-${encId}` : `pat-${pat?.mrn || pat?.full_name || r.id}`;
      if (!map.has(key)) map.set(key, { key, encounterId: encId, patient: pat, diagnosis: rxDiagnosis(r), diagnosisCode: rxDiagnosisCode(r), complaint: r.encounter?.chief_complaint ?? null, items: [], totalDue: 0, totalPaid: 0, totalOwing: 0, completedAt: null, firstCreated: Number.POSITIVE_INFINITY });
      const g = map.get(key)!;
      g.items.push(r);
      g.totalDue += Number(r.amount_due_kobo) || 0; g.totalPaid += Number(r.amount_paid_kobo) || 0; g.totalOwing += owing(r);
      const ct = r.created_at ? new Date(r.created_at).getTime() : Number.POSITIVE_INFINITY;
      if (Number.isFinite(ct) && ct < g.firstCreated) g.firstCreated = ct;
      if (!g.diagnosis && rxDiagnosis(r)) g.diagnosis = rxDiagnosis(r);
      if (!g.diagnosisCode && rxDiagnosisCode(r)) g.diagnosisCode = rxDiagnosisCode(r);
      if (!g.complaint && r.encounter?.chief_complaint) g.complaint = r.encounter.chief_complaint;
    }
    const out: CompletedGroup[] = [];
    for (const g of map.values()) {
      const remaining = g.items.filter((r) => !isGiven(r));
      const anyFinished = g.items.some((r) => r.injection_status === "completed");
      if (remaining.length > 0 && !anyFinished) continue;
      g.items.sort((a, b) => {
        const ta = firstDoseTime(a);
        const tb = firstDoseTime(b);
        if (ta !== tb) return ta - tb;
        return String(a.medication ?? "").localeCompare(String(b.medication ?? ""));
      });
      let latest: string | null = null;
      for (const r of g.items) {
        for (const d of (dosesByRx[r.id] || [])) {
          if (d.administered_at && (!latest || new Date(d.administered_at).getTime() > new Date(latest).getTime())) latest = d.administered_at;
        }
      }
      g.completedAt = latest;
      out.push(g);
    }
    out.sort((a, b) => {
      const ta = a.completedAt ? new Date(a.completedAt).getTime() : a.firstCreated;
      const tb = b.completedAt ? new Date(b.completedAt).getTime() : b.firstCreated;
      if (ta !== tb) return ta - tb;
      return a.firstCreated - b.firstCreated;
    });
    return out;
  }, [rows, q, dosesByRx]);

  // Date search: keep only visits whose treatment finished on the picked date.
  const visibleGroups = useMemo(() => {
    if (!dateFilter) return completedGroups;
    return completedGroups.filter((g) => {
      if (g.completedAt) return dateKey(g.completedAt) === dateFilter;
      const firstDose = g.items.map((r) => (dosesByRx[r.id] || [])[0]?.administered_at).filter(Boolean)[0];
      return firstDose ? dateKey(firstDose) === dateFilter : false;
    });
  }, [completedGroups, dateFilter, dosesByRx]);

  const completedInjections = completedGroups.reduce((s, g) => s + g.items.length, 0);
  const totalCollected = completedGroups.reduce((s, g) => s + g.totalPaid, 0);

  return (
    <HospitalPortalShell ctx={ctx} title="Completed injections" description="Search completed injections by date, open a patient to see the full completed treatment." allowed={["nurse", "doctor", "hospital_staff", "hospital_admin", "hospital_nurse", "hospital_doctor", "platform_admin"]} module="injection_portal">
      <div className="space-y-6 rounded-3xl bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-foreground">Completed Injections</h1>
            <p className="text-sm text-muted-foreground">Signed in as {nurseName} - Search by date, tap a patient name to open the full completed treatment. Nothing here can be changed from this page.</p>
          </div>
          <div className="flex gap-2">
            <Link to="/hospital-injections" className="rounded-full border bg-card px-5 py-2.5 text-sm font-bold shadow-sm hover:opacity-90">Back to Injections</Link>
            <Button variant="outline" size="icon" className="rounded-xl" onClick={() => void load()} aria-label="Refresh"><RefreshCw className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Patients completed</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{completedGroups.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">All completed visits, oldest first</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Injections completed</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{completedInjections}</p>
            <p className="mt-1 text-xs text-muted-foreground">Total doses logged: {doses.length}</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Collected on completed</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{naira(totalCollected)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Paid on these completed visits</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient, folder, drug, diagnosis" className="w-72 rounded-xl pl-9" /></div>
            <label className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm shadow-sm">
              <CalendarDays className="h-4 w-4 text-primary" />
              <span className="font-medium text-muted-foreground">Date:</span>
              <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="bg-transparent outline-none" />
            </label>
            {dateFilter ? (
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setDateFilter("")}><X className="mr-1 h-4 w-4" />Clear date</Button>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">Showing {visibleGroups.length} of {completedGroups.length} patient(s){dateFilter ? ` - finished on ${fmtDate(dateFilter)}` : " - oldest first"}</p>
        </div>

        {!hospitalId && !loading ? (
          <div role="alert" className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">No hospital selected. Sign in with a hospital account to see completed injections.</div>
        ) : null}

        {loadError && !loading && visibleGroups.length === 0 ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div className="flex-1"><p className="font-semibold text-destructive">Could not load completed injections</p><p className="text-muted-foreground">{loadError}</p></div>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => void load()}>Retry</Button>
          </div>
        ) : null}

        {loading ? <div className="py-12 text-center text-muted-foreground"><RefreshCw className="mx-auto mb-2 h-8 w-8 animate-spin opacity-50" />Loading all completed injections…</div> : null}

        {!loading && visibleGroups.length === 0 && !loadError ? (
          <div className="py-12 text-center text-muted-foreground">
            <CheckCircle2 className="mx-auto mb-2 h-8 w-8 opacity-30" />
            {dateFilter ? `No completed injections finished on ${fmtDate(dateFilter)}.` : q.trim() ? `No completed injections match "${q.trim()}".` : "No completed injections yet. Finish a patient on the Injections page and they will appear here."}
            <div className="mt-3 flex justify-center gap-2">
              {dateFilter ? <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setDateFilter("")}>Clear date - show all</Button> : null}
              <Link to="/hospital-injections" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90">Go to Injections</Link>
            </div>
          </div>
        ) : null}

        {!loading && visibleGroups.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <Table>
              <TableHeader><TableRow className="bg-muted/20"><TableHead>S/N</TableHead><TableHead>Patient</TableHead><TableHead>Finished date</TableHead><TableHead>Injections</TableHead><TableHead>Payer</TableHead><TableHead>Payment</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {visibleGroups.map((g, idx) => {
                  const pat = g.patient;
                  const payer = g.items.length ? payerOf(g.items[0]) : "Private";
                  const sn = completedGroups.indexOf(g) + 1;
                  return (
                    <TableRow key={g.key} className="cursor-pointer hover:bg-emerald-50/60" onClick={() => setOpenGroup(g)}>
                      <TableCell className="font-bold">{sn}</TableCell>
                      <TableCell><PatientCell name={pat?.full_name} mrn={pat?.mrn} /></TableCell>
                      <TableCell className="whitespace-nowrap">{g.completedAt ? `${fmtDate(g.completedAt)} ${fmtTime(g.completedAt)}` : "-"}</TableCell>
                      <TableCell><Badge variant="secondary" className="rounded-full">{g.items.length} injection(s)</Badge></TableCell>
                      <TableCell>{payer}</TableCell>
                      <TableCell>{g.totalOwing > 0 ? <span className="text-xs font-bold text-destructive">Owes {naira(g.totalOwing)}</span> : <Badge variant="secondary" className="rounded-full">Paid / Cleared</Badge>}</TableCell>
                      <TableCell><Button size="sm" className="rounded-full" onClick={(e) => { e.stopPropagation(); setOpenGroup(g); }}>Open treatment</Button></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : null}
      </div>
      {openGroup ? <CompletedTreatmentDialog group={openGroup} doctorOf={doctorOf} dosesByRx={dosesByRx} onClose={() => setOpenGroup(null)} /> : null}
    </HospitalPortalShell>
  );
}

function CompletedTreatmentDialog({ group, doctorOf, dosesByRx, onClose }: { group: CompletedGroup; doctorOf: (r?: InjectionRx) => string; dosesByRx: Record<string, InjectionDose[]>; onClose: () => void }) {
  const pat = group.patient;
  const payer = group.items.length ? payerOf(group.items[0]) : "Private";
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-600" />Completed treatment - {pat?.full_name || "Patient"}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="rounded-xl bg-muted/40 p-3">
            <PatientCell name={pat?.full_name} mrn={pat?.mrn} />
            <p className="text-xs text-muted-foreground mt-1">Phone: {pat?.phone || "-"} - Age: {calcAge(pat?.date_of_birth, pat?.age)} - Sex: {pat?.sex || pat?.gender || "-"} - {payer}{pat?.nhis_id ? ` - NHIS: ${pat.nhis_id}` : ""}{pat?.hmo_name ? ` - ${pat.hmo_name}` : ""}{pat?.hmo_enrollee_id ? ` - Enrollee: ${pat.hmo_enrollee_id}` : ""}</p>
            <p className="text-xs text-muted-foreground mt-1">Finished: {group.completedAt ? `${fmtDate(group.completedAt)} ${fmtTime(group.completedAt)}` : "-"}</p>
          </div>
          <div className={`rounded-xl border-2 px-4 py-3 ${group.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`}>
            <p className="flex items-center gap-1.5 text-sm font-black text-blue-900"><Stethoscope className="h-4 w-4 text-primary" />Doctor&apos;s Diagnosis - why this treatment was given</p>
            <p className={`mt-1 text-base font-bold leading-snug ${group.diagnosis ? "text-slate-900" : "text-red-700"}`}>{group.diagnosis || "No diagnosis recorded by doctor yet"}</p>
            {group.diagnosisCode ? <Badge variant="secondary" className="mt-1 rounded-full">{group.diagnosisCode}</Badge> : null}
            {group.complaint ? <p className="mt-1 text-xs text-slate-600">Complaint: {group.complaint}</p> : null}
            <p className="mt-1 text-xs text-slate-500">This diagnosis is saved on the prescription, so it follows the injections.</p>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow className="bg-muted/20"><TableHead>S/N</TableHead><TableHead>Injection</TableHead><TableHead>Doses given</TableHead><TableHead>Prescribed by</TableHead><TableHead>Payment</TableHead></TableRow></TableHeader>
              <TableBody>
                {group.items.map((r, rIdx) => {
                  const givenList = dosesByRx[r.id] || [];
                  const pay = payLabel(r);
                  return (
                    <TableRow key={r.id} className="hover:bg-emerald-50/50">
                      <TableCell className="font-bold">{rIdx + 1}</TableCell>
                      <TableCell><p className="font-bold">{r.medication} <Badge variant="outline" className="ml-1 rounded-full text-xs">{ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"}</Badge></p><p className="text-xs text-muted-foreground">{r.dosage} - {r.frequency} - Start: {r.start_date ? fmtDate(r.start_date) : "-"}</p></TableCell>
                      <TableCell>
                        {givenList.length === 0 ? <p className="text-xs text-muted-foreground">Marked completed by FINISH</p> : null}
                        <div className="space-y-1">
                          {givenList.map((d, dIdx) => (
                            <p key={d.id} className="text-xs"><span className="font-bold">Dose {dIdx + 1}:</span> {d.dose} - {d.nurse_name || "Nurse"} - {fmtDate(d.administered_at)} {fmtTime(d.administered_at)}{d.notes ? ` - ${d.notes}` : ""}</p>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>Dr. {doctorOf(r)}</TableCell>
                      <TableCell><Badge variant={pay.tone} className="rounded-full">{pay.text}</Badge>{owing(r) > 0 ? <p className="text-xs font-bold text-destructive">Owes {naira(owing(r))}</p> : null}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap gap-4 border-t border-border pt-3 text-sm">
            <span><span className="text-muted-foreground">Total injections:</span> <b>{group.items.length}</b></span>
            <span><span className="text-muted-foreground">Total due:</span> <b>{naira(group.totalDue)}</b></span>
            <span><span className="text-muted-foreground">Total paid:</span> <b className="text-emerald-700">{naira(group.totalPaid)}</b></span>
            <span><span className="text-muted-foreground">Total owing:</span> <b className={group.totalOwing > 0 ? "text-destructive" : "text-emerald-600"}>{naira(group.totalOwing)}</b></span>
          </div>
        </div>
        <DialogFooter><Button onClick={onClose} className="rounded-full">Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
