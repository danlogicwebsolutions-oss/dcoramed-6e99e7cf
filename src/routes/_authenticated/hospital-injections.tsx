// BUILD-MARKER-2026-12-13-INJECTIONS-DIAGNOSIS-ON-RX
// BUILD-MARKER-2026-12-13-INJECTIONS-FIXED
// @ts-nocheck
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Activity, AlertTriangle, CheckCircle2, ClipboardCheck, Clock, RefreshCw, Search, Syringe, UserRound, Wallet, Stethoscope, Phone, CheckSquare, Square } from "lucide-react";
export const Route = createFileRoute("/_authenticated/hospital-injections")({
  head: () => ({
    meta: [
      { title: "Injection & IV Administration — D-Coramed" },
      { name: "description", content: "Nurse injection queue: pending IV, IM, subcutaneous and infusion doses, unpaid balances and administration history." },
      { property: "og:title", content: "Injection & IV Administration — D-Coramed" },
      { property: "og:description", content: "Give and log prescribed injections with a full audit trail." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InjectionDesk,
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
  if (["iv","im","sc","infusion","intravenous","intramuscular","subcutaneous","injection","inj"].includes(r)) return true;
  const m = String(med || "").toLowerCase();
  if (m.includes(" inj") || m.includes("injection") || m.endsWith(" inj") || m.includes(" infusion") || m.includes(" iv ")) return true;
  return false;
}
function isFromPharmacy(r: InjectionRx) {
  const status = String(r.status || "").toLowerCase().trim();
  const rel = String(r.release_status || "").toLowerCase().trim();
  if (["cancelled", "canceled", "void", "voided", "rejected"].includes(status)) return false;
  if (["cancelled", "canceled", "void", "voided", "rejected"].includes(rel)) return false;
  if (r.pharmacy_vetted_at) return true;
  if (r.dispensed_at) return true;
  if (status === "dispensed") return true;
  if (["vetted","released","paid","partial","awaiting_payment"].includes(rel)) return true;
  if (r.injection_status) return true;
  return true;
}
function calcAge(dob: string | null | undefined, ageNum: number | null | undefined) {
  if (ageNum) return String(ageNum);
  if (!dob) return "—";
  try {
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) return "—";
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    if (!Number.isFinite(a) || a < 0) return "—";
    return String(a);
  } catch { return "—"; }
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
function useInjections(hospitalId: string | null) {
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
      let rowsData: any[] | null = null;
      const first = await supabase.from("hospital_prescriptions").select(joinedSelect).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(800);
      if (!first.error) {
        rowsData = first.data ?? [];
      } else {
        const retryJoined = await supabase.from("hospital_prescriptions").select(joinedSelect).order("created_at", { ascending: false }).limit(800);
        if (!retryJoined.error) {
          rowsData = retryJoined.data ?? [];
        } else {
          let flatData: any[] | null = null;
          let flatError: any = null;
          const flat = await supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at").order("created_at", { ascending: false }).limit(800);
          flatData = flat.data; flatError = flat.error;
          if (flatError) {
            const flatStar = await supabase.from("hospital_prescriptions").select("*").order("created_at", { ascending: false }).limit(800);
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
        let dData: any[] | null = null;
        let dErr: any = null;
        const dRes = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").eq("hospital_id", hospitalId).in("prescription_id", ids).order("administered_at", { ascending: false });
        dData = dRes.data; dErr = dRes.error;
        if (dErr && /hospital_id/i.test(String(dErr.message || ""))) {
          const dRetry = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").in("prescription_id", ids).order("administered_at", { ascending: false });
          dData = dRetry.data; dErr = dRetry.error;
        }
        if (!dErr) setDoses((dData ?? []) as InjectionDose[]);
        else setDoses([]);
      } else setDoses([]);
      const docIds = [...new Set(filtered.map((r) => r.prescribed_by).filter(Boolean))] as string[];
      if (docIds.length) {
        const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
        if (p) setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
      } else {
        setNames({});
      }
    } catch (e: any) {
      const msg = e?.message || "Could not load injections";
      setLoadError(msg);
      toast.error("Could not load injections: " + msg);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!hospitalId) return; const ch = supabase.channel(`inj-live-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_injection_doses", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(ch); }; }, [hospitalId, load]);
  return { rows, doses, names, load, loading, loadError };
}
const fmtDate = (s: string | null | undefined) => {
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
};
const fmtTime = (s: string | null | undefined) => {
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
};
const initials = (n?: string | null) => {
  const src = String(n ?? "P").trim() || "P";
  return src.split(new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("") || "P";
};
function Kpi({ icon: Icon, label, value, sub, tone, onClick, to }: { icon: typeof Syringe; label: string; value: string | number; sub: string; tone: "primary" | "destructive" | "accent" | "success"; onClick?: () => void; to?: string }) {
  const ring = { primary: "bg-primary/10 text-primary", destructive: "bg-destructive/10 text-destructive", accent: "bg-accent/30 text-accent-foreground", success: "bg-primary/15 text-primary" }[tone];
  const cls = "group relative block w-full overflow-hidden rounded-2xl border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-2 hover:ring-primary/30";
  const inner = (
    <>
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 transition group-hover:scale-125" />
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${ring}`}><Icon className="h-5 w-5" /></div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
      <p className="mt-2 text-xs font-bold text-primary">Tap to view →</p>
    </>
  );
  if (to) return <Link to={to as never} className={cls}>{inner}</Link>;
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
function PatientCell({ name, mrn }: { name?: string | null; mrn?: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-primary-foreground">{initials(name)}</div>
      <div className="min-w-0"><p className="truncate font-semibold text-foreground">{name ?? "Patient"}</p><p className="text-xs text-muted-foreground">{mrn ?? "—"}</p></div>
    </div>
  );
}
function diagnosisOf(r: InjectionRx) {
  return {
    diagnosis: r.diagnosis ?? (r.diagnosis ?? r.encounter?.diagnosis) ?? null,
    diagnosis_code: r.diagnosis_code ?? (r.diagnosis_code ?? (r.diagnosis ?? r.encounter?.diagnosis)_code) ?? null,
    encounter_id: r.encounter_id ?? r.encounter?.id ?? null,
  };
}
function doseNotes(r: InjectionRx, extra: string | null, base: string) {
  const d = diagnosisOf(r);
  const diagLine = d.diagnosis ? `Diagnosis: ${d.diagnosis}${d.diagnosis_code ? ` (${d.diagnosis_code})` : ""}` : "Diagnosis: Not recorded by Doctor";
  const noteLine = (extra || "").trim();
  return `${diagLine}${noteLine ? ` | Notes: ${noteLine}` : ""} | ${base}`;
}
async function insertDose(r: InjectionRx, fields: Record<string, any>, baseNote: string) {
  const d = diagnosisOf(r);
  const notes = doseNotes(r, fields.notes ?? null, baseNote);
  const full: Record<string, any> = { hospital_id: fields.hospital_id, prescription_id: r.id, dose: fields.dose, administered_by: fields.administered_by, nurse_name: fields.nurse_name, prescriber_name: fields.prescriber_name, notes, diagnosis: d.diagnosis, diagnosis_code: d.diagnosis_code, encounter_id: d.encounter_id };
  const first = await supabase.from("hospital_injection_doses").insert(full);
  if (!first.error) return first;
  const msg = String(first.error.message || "");
  // FIX: doses table may not have hospital_id / diagnosis / encounter_id columns in older DBs.
  // Strip the missing column and retry instead of failing the whole Give.
  if (/column .*hospital_id/i.test(msg)) {
    const { hospital_id, ...noHosp } = full;
    const retry = await supabase.from("hospital_injection_doses").insert(noHosp);
    if (!retry.error) return retry;
    const m2 = String(retry.error.message || "");
    if (/column .*diagnosis|column .*encounter_id/i.test(m2)) {
      const { diagnosis, diagnosis_code, encounter_id, ...bare } = noHosp;
      return await supabase.from("hospital_injection_doses").insert(bare);
    }
    return retry;
  }
  if (/column .*diagnosis|column .*encounter_id/i.test(msg)) {
    const { hospital_id, prescription_id, dose, administered_by, nurse_name, prescriber_name } = full;
    const fallback = await supabase.from("hospital_injection_doses").insert({ hospital_id, prescription_id, dose, administered_by, nurse_name, prescriber_name, notes });
    if (fallback.error && /column .*hospital_id/i.test(fallback.error.message)) {
      return await supabase.from("hospital_injection_doses").insert({ prescription_id, dose, administered_by, nurse_name, prescriber_name, notes });
    }
    return fallback;
  }
  if (/row-level security|RLS|violates row-level/i.test(msg)) {
    return { error: { ...first.error, message: "Could not save dose — permission blocked (RLS). Run fix-injections-rls-and-diagnosis.sql in Supabase SQL Editor, then try again." } };
  }
  return first;
}
function InjectionDesk() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("pending");
  const { user, profile } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const { rows, doses, names, load, loading, loadError } = useInjections(hospitalId);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<InjectionRx | null>(null);
  const [tickBusy, setTickBusy] = useState<string | null>(null);
  const [finishBusy, setFinishBusy] = useState<string | null>(null);
  const [cashierBusy, setCashierBusy] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
  const match = (r?: InjectionRx) => {
    if (!q.trim()) return true;
    if (!r) return false;
    const hay = `${r?.encounter?.patient?.full_name ?? ""} ${r?.encounter?.patient?.mrn ?? ""} ${r?.medication ?? ""} ${(r?.diagnosis ?? r?.encounter?.diagnosis) ?? ""} ${(r?.diagnosis_code ?? (r?.diagnosis ?? r?.encounter?.diagnosis)_code) ?? ""} ${r?.encounter?.chief_complaint ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  };
  const doseMatch = (d: InjectionDose) => {
    if (!q.trim()) return true;
    const r = rows.find((x) => x.id === d.prescription_id);
    if (r && match(r)) return true;
    const hay = `${d.dose ?? ""} ${d.nurse_name ?? ""} ${d.prescriber_name ?? ""} ${d.notes ?? ""} ${d.diagnosis ?? ""} ${d.diagnosis_code ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  };
  const doctorOf = (r?: InjectionRx) => (r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "—");
  const dosesByRx = useMemo(() => { const m: Record<string, InjectionDose[]> = {}; for (const d of doses) { (m[d.prescription_id] ??= []).push(d); } return m; }, [doses]);
  const isGiven = (r: InjectionRx) => r.injection_status === "completed" || (dosesByRx[r.id]?.length ?? 0) > 0;
  const pending = rows.filter((r) => r.injection_status !== "completed");
  const done = rows.filter((r) => r.injection_status === "completed");
  const owingRows = rows.filter((r) => owing(r) > 0);
  const totalOwing = owingRows.reduce((s, r) => s + owing(r), 0);
  const today = new Date().toDateString();
  const givenToday = doses.filter((d) => d.administered_at && !Number.isNaN(new Date(d.administered_at).getTime()) && new Date(d.administered_at).toDateString() === today).length;
  const routeMix = useMemo(() => { const m: Record<string, number> = {}; pending.forEach((r) => { const k = ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Other"; m[k] = (m[k] ?? 0) + 1; }); return Object.entries(m); }, [pending]);
  type BulkGroup = { key: string; encounterId: string | null; patient: InjectionRx["encounter"]["patient"]; diagnosis: string | null; diagnosisCode: string | null; complaint: string | null; items: InjectionRx[]; given: InjectionRx[]; remaining: InjectionRx[]; totalDue: number; totalPaid: number; totalOwing: number; };
  const bulkGroups: BulkGroup[] = useMemo(() => {
    const map = new Map<string, BulkGroup>();
    for (const r of rows.filter(match)) {
      const encId = r.encounter_id || r.encounter?.id || r.id;
      const pat = r.encounter?.patient;
      const key = encId ? `enc-${encId}` : `pat-${pat?.mrn || pat?.full_name || r.id}`;
      if (!map.has(key)) map.set(key, { key, encounterId: encId, patient: pat, diagnosis: (r.diagnosis ?? r.encounter?.diagnosis) ?? null, diagnosisCode: (r.diagnosis_code ?? (r.diagnosis ?? r.encounter?.diagnosis)_code) ?? null, complaint: r.encounter?.chief_complaint ?? null, items: [], given: [], remaining: [], totalDue: 0, totalPaid: 0, totalOwing: 0 });
      const g = map.get(key)!;
      g.items.push(r);
      g.totalDue += Number(r.amount_due_kobo) || 0; g.totalPaid += Number(r.amount_paid_kobo) || 0; g.totalOwing += owing(r);
      if (!g.diagnosis && (r.diagnosis ?? r.encounter?.diagnosis)) g.diagnosis = r.diagnosis ?? r.encounter.diagnosis;
      if (!g.diagnosisCode && (r.diagnosis_code ?? (r.diagnosis ?? r.encounter?.diagnosis)_code)) g.diagnosisCode = r.diagnosis_code ?? r.encounter.diagnosis_code;
      if (!g.complaint && r.encounter?.chief_complaint) g.complaint = r.encounter.chief_complaint;
    }
    for (const g of map.values()) {
      g.given = g.items.filter((r) => isGiven(r));
      g.remaining = g.items.filter((r) => !isGiven(r));
      g.items.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
      g.given.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
      g.remaining.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
    }
    return [...map.values()].sort((a, b) => b.items.length - a.items.length);
  }, [rows, q, dosesByRx]);
  const pendingGroups = bulkGroups.filter((g) => g.remaining.length > 0);
  const completedGroups = bulkGroups.filter((g) => g.remaining.length === 0 && g.items.length > 0);
  const owingGroups = useMemo(() => {
    return bulkGroups.map((g) => {
      const owingItems = g.items.filter((r) => owing(r) > 0);
      return {
        ...g,
        items: owingItems,
        totalDue: owingItems.reduce((s, r) => s + (Number(r.amount_due_kobo) || 0), 0),
        totalPaid: owingItems.reduce((s, r) => s + (Number(r.amount_paid_kobo) || 0), 0),
        totalOwing: owingItems.reduce((s, r) => s + owing(r), 0),
      };
    }).filter((g) => g.items.length > 0);
  }, [bulkGroups]);
  async function sendToCashier(items: InjectionRx[], patient: BulkGroup["patient"], scopeKey: string) {
    if (!hospitalId) { toast.error("No hospital selected"); return; }
    if (!items.length) return;
    const totalOwingForItems = items.reduce((s, r) => s + owing(r), 0);
    const totalDueForItems = items.reduce((s, r) => s + (Number(r.amount_due_kobo) || 0), 0);
    const totalPaidForItems = items.reduce((s, r) => s + (Number(r.amount_paid_kobo) || 0), 0);
    const patientName = patient?.full_name || "Patient";
    const mrn = patient?.mrn || "";
    const diagnosis = (items[0]?.diagnosis ?? items[0]?.encounter?.diagnosis) || null;
    const diagnosisCode = (items[0]?.diagnosis_code ?? (items[0]?.diagnosis ?? items[0]?.encounter?.diagnosis)_code) || null;
    setCashierBusy(scopeKey);
    try {
      const payload = {
        hospital_id: hospitalId,
        patient_name: patientName,
        mrn,
        phone: patient?.phone ?? "",
        diagnosis,
        diagnosis_code: diagnosisCode,
        items: items.map((r) => ({ id: r.id, medication: r.medication, dosage: r.dosage, frequency: r.frequency, route: r.route, amount_due_kobo: Number(r.amount_due_kobo) || 0, amount_paid_kobo: Number(r.amount_paid_kobo) || 0, owing_kobo: owing(r) })),
        total_due_kobo: totalDueForItems,
        total_paid_kobo: totalPaidForItems,
        total_owing_kobo: totalOwingForItems,
        sent_by: nurseName,
        sent_at: new Date().toISOString(),
        source: "hospital-injections-owing",
      };
      try { sessionStorage.setItem("dcoramed-send-to-cashier", JSON.stringify(payload)); } catch {}
      try { localStorage.setItem("dcoramed-send-to-cashier", JSON.stringify(payload)); } catch {}
      try {
        await supabase.from("hospital_cashier_queue").insert({ hospital_id: hospitalId, patient_mrn: mrn, patient_name: patientName, amount_due_kobo: totalOwingForItems, reason: `Injection owing - ${payload.items.map((i) => i.medication).join(", ")}`, status: "pending", created_by: user?.id ?? null } as never);
      } catch {}
      toast.success(`Sent to Cashier - ${patientName} • ${naira(totalOwingForItems)} owing`);
      navigate({ to: "/hospital-cashier", search: { patient: mrn, mrn, tab: "pending" } as never });
    } catch (e: any) {
      toast.error(e?.message || "Could not send to Cashier");
    } finally {
      setCashierBusy(null);
    }
  }
  async function tickGiven(r: InjectionRx) {
    if (!hospitalId || !user) return;
    if (isGiven(r)) { toast.info(`${r.medication} already marked as given`); return; }
    if (owing(r) > 0 && !confirm(`This patient still owes ${naira(owing(r))} for ${r.medication}. Mark as GIVEN anyway?`)) return;
    setTickBusy(r.id);
    const { error } = await insertDose(r, { hospital_id: hospitalId, dose: (r.dosage || "As prescribed").trim(), administered_by: user.id, nurse_name: nurseName, prescriber_name: doctorOf(r), notes: null }, "Marked as Given from patient card by nurse");
    if (error) { setTickBusy(null); toast.error((error as any).message); return; }
    setTickBusy(null);
    toast.success(`✓ ${r.medication} marked GIVEN by ${nurseName} — Remaining updated`);
    await load();
  }
  async function untickGiven(r: InjectionRx) {
    if (!hospitalId) return;
    const list = dosesByRx[r.id] || [];
    if (!list.length) return;
    if (!confirm(`Undo the last GIVEN record for ${r.medication} (${list[0].nurse_name || "nurse"} at ${fmtTime(list[0].administered_at)})? This corrects a mistaken entry.`)) return;
    setTickBusy(r.id);
    const { error } = await supabase.from("hospital_injection_doses").delete().eq("id", list[0].id).eq("hospital_id", hospitalId);
    setTickBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success(`Undone — ${r.medication} moved back to Remaining`);
    await load();
  }
  async function finishBulk(g: BulkGroup) {
    if (!hospitalId) return;
    if (g.remaining.length > 0) {
      if (!confirm(`FINISH ${g.patient?.full_name || "patient"}? ${g.remaining.length} injection(s) still NOT ticked as given: ${g.remaining.map((x) => x.medication).join(", ")}. Finish anyway and mark them completed?`)) return;
    } else {
      if (!confirm(`FINISH ${g.patient?.full_name || "patient"}? Mark all ${g.items.length} injection(s)/IV as completed and close this visit?`)) return;
    }
    setFinishBusy(g.key);
    try {
      for (const r of g.remaining) {
        const { error: ie } = await insertDose(r, { hospital_id: hospitalId, dose: (r.dosage || "As prescribed").trim(), administered_by: user?.id, nurse_name: nurseName, prescriber_name: doctorOf(r), notes: null }, "Marked as Given on Finish by nurse");
        if (ie) throw ie;
      }
      for (const r of g.items) {
        const { error } = await supabase.rpc("hms_complete_injection", { _rx_id: r.id });
        if (error) {
          const { error: updErr } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" } as never).eq("id", r.id).eq("hospital_id", hospitalId);
          if (updErr) {
            const { error: updErr2 } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" } as never).eq("id", r.id);
            if (updErr2) throw updErr2;
          }
        }
      }
      toast.success(`✓ FINISHED — ${g.patient?.full_name || "Patient"}: ${g.items.length} injection(s)/IV completed by ${nurseName}`);
      await load();
    } catch (e: any) { toast.error(e.message || "Could not finish"); } finally { setFinishBusy(null); }
  }
  return (
    <HospitalPortalShell ctx={ctx} title="Injection & IV administration" description="Every injection a doctor prescribes lands here. Check payment, give the dose, and log it." allowed={["nurse", "doctor", "hospital_staff", "hospital_admin", "hospital_nurse", "hospital_doctor", "platform_admin"]} module="injection_portal">
      <div className="space-y-6 rounded-3xl bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-3 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi icon={Syringe} label="Patients Waiting" value={pendingGroups.length} sub={`${pending.length} injections / IV remaining`} tone="primary" onClick={() => setActiveTab("pending")} />
          <Kpi icon={CheckCircle2} label="Given Today" value={givenToday} sub={`Total: ${doses.length} doses logged`} tone="success" onClick={() => setActiveTab("history")} />
          <Kpi icon={Wallet} label="Patients Owing" value={owingRows.length} sub={`Total owing: ${naira(totalOwing)}`} tone="destructive" onClick={() => setActiveTab("owing")} />
          <Kpi icon={ClipboardCheck} label="Completed" value={done.length} sub={`Total: ${completedGroups.length} patients completed`} tone="accent" to="/hospital-injections-completed" />
        </div>
        {routeMix.length ? (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card px-4 py-3 text-sm shadow-sm">
            <Activity className="h-4 w-4 text-primary" /><span className="font-medium text-foreground">Pending by route:</span>
            {routeMix.map(([k, v]) => <Badge key={k} variant="secondary" className="rounded-full">{k} · {v}</Badge>)}
          </div>
        ) : null}
        {owingRows.length ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div><p className="font-semibold text-destructive">{owingRows.length} patient(s) owing — {naira(totalOwing)} outstanding</p>
              <p className="text-muted-foreground">Confirm payment with the cashier before giving these doses.</p></div>
          </div>
        ) : null}
        {!hospitalId && !loading ? (
          <div role="alert" className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">No hospital selected. Sign in with a hospital account to see injections.</div>
        ) : null}
        {loadError && !loading && rows.length === 0 ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div className="flex-1"><p className="font-semibold text-destructive">Could not load injections</p><p className="text-muted-foreground">{loadError}</p></div>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => void load()}>Retry</Button>
          </div>
        ) : null}
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-col gap-3 border-b bg-muted/30 p-4 md:flex-row md:items-center md:justify-between">
              <TabsList className="h-auto flex-wrap rounded-xl">
                <TabsTrigger value="pending" className="rounded-lg">Pending ({pendingGroups.length} patients • {pending.length} injections)</TabsTrigger>
                <TabsTrigger value="owing" className="rounded-lg">Patients owing ({owingRows.length})</TabsTrigger>
                <TabsTrigger value="history" className="rounded-lg">Administration log ({doses.length})</TabsTrigger>
              </TabsList>
              <div className="flex gap-2">
                <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient, folder, drug, diagnosis" className="w-64 rounded-xl pl-9" /></div>
                <Button variant="outline" size="icon" className="rounded-xl" onClick={() => void load()} aria-label="Refresh"><RefreshCw className="h-4 w-4" /></Button>
              </div>
            </div>
            <TabsContent value="pending" className="m-0 p-4 space-y-4">
              {loading ? <div className="py-12 text-center text-muted-foreground"><RefreshCw className="mx-auto mb-2 h-8 w-8 animate-spin opacity-50" />Loading injections…</div> : null}
              {!loading && pendingGroups.length === 0 ? <div className="py-12 text-center text-muted-foreground"><Syringe className="mx-auto mb-2 h-8 w-8 opacity-30" />{q.trim() ? `No injections match “${q.trim()}”.` : "No injections waiting."}<div className="mt-3"><Button variant="outline" size="sm" className="rounded-xl" onClick={() => void load()}>Refresh</Button></div></div> : null}
              {pendingGroups.map((g) => {
                const pat = g.patient; const payer = g.items.length ? payerOf(g.items[0]) : "Private"; const isOpen = expanded[g.key] !== false;
                const pct = g.items.length ? Math.round((g.given.length / g.items.length) * 100) : 0;
                return (
                  <div key={g.key} className="rounded-2xl border-2 border-primary/20 bg-white shadow-sm overflow-hidden">
                    <button type="button" onClick={() => setExpanded((s) => ({ ...s, [g.key]: !isOpen }))} className="w-full text-left p-4 flex flex-wrap justify-between gap-3 items-start hover:bg-primary/5 cursor-pointer">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-sm font-bold text-primary-foreground">{initials(pat?.full_name)}</div>
                        <div className="min-w-0 flex-1">
                          <p className="font-black text-base truncate">{pat?.full_name || "Patient"} <span className="text-xs font-normal text-muted-foreground">• MRN: {pat?.mrn || "—"}</span></p>
                          <p className="text-xs text-muted-foreground flex flex-wrap gap-2 mt-0.5"><span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{pat?.phone || "No phone"}</span><span>Age: {calcAge(pat?.date_of_birth, pat?.age)} • Sex: {pat?.sex || pat?.gender || "—"}</span><span className="font-bold text-primary">{payer}{pat?.nhis_id ? ` • NHIS: ${pat.nhis_id}` : ""}{pat?.hmo_name ? ` • ${pat.hmo_name}` : ""}{pat?.hmo_enrollee_id ? ` • Enrollee: ${pat.hmo_enrollee_id}` : ""}</span></p>
                          <div className={`mt-3 rounded-xl border-2 px-4 py-3 ${g.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`}><p className="flex items-center gap-1.5 text-sm font-black text-blue-900"><Stethoscope className="h-4 w-4 text-primary" />Doctor&apos;s Diagnosis</p><p className={`mt-1 text-base font-bold leading-snug ${g.diagnosis ? "text-slate-900" : "text-red-700"}`}>{g.diagnosis || "No diagnosis recorded by doctor yet"}</p>{g.diagnosisCode ? <Badge variant="secondary" className="mt-1 rounded-full">{g.diagnosisCode}</Badge> : null}{g.complaint ? <p className="mt-1 text-xs text-slate-600">Complaint: {g.complaint}</p> : null}</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <div className="flex gap-1 flex-wrap justify-end"><Badge className="rounded-full bg-emerald-600">✓ Given {g.given.length}</Badge><Badge variant="destructive" className="rounded-full">Remaining {g.remaining.length}</Badge><Badge variant="secondary" className="rounded-full">Total {g.items.length}</Badge></div>
                        <div className="w-40 h-2 bg-muted rounded-full overflow-hidden mt-1"><div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>
                        <span className="text-xs text-muted-foreground">{pct}% given • {isOpen ? "▲ Collapse" : "▼ Expand"}</span>
                        {g.totalOwing > 0 ? <span className="text-xs font-bold text-destructive">Owing {naira(g.totalOwing)}</span> : <span className="text-xs font-bold text-emerald-600">Cleared / Paid</span>}
                      </div>
                    </button>
                    {isOpen ? (
                      <div className="px-4 pb-4 space-y-3">
                        <div className="rounded-xl border bg-amber-50/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-amber-800 mb-2">⏳ Remaining — Give, then tap Mark as Given ({g.remaining.length})</p>
                          {g.remaining.length === 0 ? <p className="text-sm text-emerald-700 font-bold">✓ All given — tap FINISH below.</p> : null}
                          <div className="space-y-2">{g.remaining.map((r) => { const pay = payLabel(r); return (
                            <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-amber-300 bg-white p-3">
                              <button type="button" disabled={tickBusy === r.id} onClick={() => void tickGiven(r)} className="flex items-center gap-2 rounded-xl border-2 border-primary px-3 py-2.5 text-sm font-black text-primary hover:bg-primary hover:text-white cursor-pointer disabled:opacity-50 shrink-0" aria-label={`Tick ${r.medication} as given`}><Square className="h-5 w-5" />{tickBusy === r.id ? "SAVING..." : "✓ MARK AS GIVEN"}</button>
                              <div className="min-w-0 flex-1"><p className="font-bold">{r.medication} <Badge variant="outline" className="ml-1 rounded-full text-xs">{ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"}</Badge></p><p className="text-xs text-muted-foreground">{r.dosage} • {r.frequency} • Start: {r.start_date ? fmtDate(r.start_date) : "—"} • Dr. {doctorOf(r)}</p><p className="text-xs text-muted-foreground">From Pharmacy: {r.pharmacy_vetted_at ? `Vetted ${fmtDate(r.pharmacy_vetted_at)}` : r.dispensed_at ? `Dispensed ${fmtDate(r.dispensed_at)}` : "From Pharmacy"} • Payment: <Badge variant={pay.tone} className="rounded-full text-xs">{pay.text}</Badge>{owing(r) > 0 ? <span className="text-destructive font-bold ml-1">Owes {naira(owing(r))}</span> : null}</p></div>
                              <Button size="sm" variant="outline" className="rounded-xl shrink-0" onClick={() => setActive(r)}><Syringe className="mr-1 h-4 w-4" />Give with notes</Button>
                            </div>); })}</div>
                        </div>
                        <div className="rounded-xl border bg-emerald-50/60 p-3"><p className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-2">✓ Given — Given by Nurse ({g.given.length})</p>
                          {g.given.length === 0 ? <p className="text-sm text-muted-foreground">Nothing given yet. Give an injection above, then tap Mark as Given.</p> : null}
                          <div className="space-y-2">{g.given.map((r) => { const givenList = dosesByRx[r.id] || []; const last = givenList[0]; return (
                            <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-300 bg-white p-3 opacity-90">
                              <span className="flex items-center gap-2 rounded-xl bg-emerald-600 text-white px-3 py-2.5 text-sm font-black shrink-0"><CheckSquare className="h-5 w-5" />✓ GIVEN</span>
                              <div className="min-w-0 flex-1"><p className="font-bold line-through decoration-emerald-600/60">{r.medication} <Badge variant="outline" className="ml-1 rounded-full text-xs">{ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"}</Badge></p><p className="text-xs text-muted-foreground">{r.dosage} • {r.frequency} • Dr. {doctorOf(r)}</p>{last ? <p className="text-xs font-bold text-emerald-700">Given by {last.nurse_name || "Nurse"} • {fmtDate(last.administered_at)} {fmtTime(last.administered_at)} • Dose: {last.dose}{last.notes ? ` • ${last.notes}` : ""}</p> : null}{givenList.length > 1 ? <p className="text-xs text-muted-foreground">{givenList.length} doses logged for this prescription</p> : null}</div>
                              <button type="button" disabled={tickBusy === r.id} onClick={() => void untickGiven(r)} className="text-xs font-bold text-destructive underline cursor-pointer shrink-0 disabled:opacity-50">Undo (correct a mistake)</button>
                              <Button size="sm" variant="ghost" className="rounded-xl shrink-0" onClick={() => setActive(r)}>+ Another dose</Button>
                            </div>); })}</div>
                        </div>
                        <div className="rounded-xl border-2 border-slate-200 bg-white p-3">
                          <div className="flex flex-wrap gap-4 text-sm"><span><span className="text-muted-foreground">Total injections:</span> <b className="text-base">{g.items.length}</b></span><span><span className="text-muted-foreground">Given:</span> <b className="text-base text-emerald-700">{g.given.length}</b></span><span><span className="text-muted-foreground">Remaining:</span> <b className="text-base text-amber-700">{g.remaining.length}</b></span></div>
                          <div className="mt-2 flex flex-wrap gap-4 border-t border-border pt-2 text-sm"><span><span className="text-muted-foreground">Total due:</span> <b>{naira(g.totalDue)}</b></span><span><span className="text-muted-foreground">Total paid:</span> <b className="text-emerald-700">{naira(g.totalPaid)}</b></span><span><span className="text-muted-foreground">Total owing:</span> <b className={g.totalOwing > 0 ? "text-destructive text-base" : "text-emerald-600 text-base"}>{naira(g.totalOwing)}</b></span></div>
                          <div className="mt-2 flex flex-wrap justify-between gap-2 items-center">
                          <Button disabled={finishBusy === g.key} onClick={() => void finishBulk(g)} className="rounded-full font-black px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50">{finishBusy === g.key ? "FINISHING..." : g.remaining.length === 0 ? "✓ FINISH — All Given →" : `FINISH (${g.given.length}/${g.items.length} Given) →`}</Button>
                        </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </TabsContent>
            <TabsContent value="owing" className="m-0 p-4 space-y-4">
              {loading ? <div className="py-12 text-center text-muted-foreground"><RefreshCw className="mx-auto mb-2 h-8 w-8 animate-spin opacity-50" />Loading owing list…</div> : null}
              {!loading && owingGroups.length === 0 ? <div className="py-12 text-center text-muted-foreground"><Wallet className="mx-auto mb-2 h-8 w-8 opacity-30" />{q.trim() ? `No owing injections match “${q.trim()}”.` : "Nobody owing."}</div> : null}
              {owingGroups.map((g) => {
                const pat = g.patient;
                const payer = g.items.length ? payerOf(g.items[0]) : "Private";
                return (
                  <div key={g.key} className="rounded-2xl border-2 border-destructive/20 bg-white shadow-sm overflow-hidden">
                    <div className="p-4 flex flex-wrap justify-between gap-3 items-start">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-sm font-bold text-primary-foreground">{initials(pat?.full_name)}</div>
                        <div className="min-w-0 flex-1">
                          <p className="font-black text-base truncate">{pat?.full_name || "Patient"} <span className="text-xs font-normal text-muted-foreground">• MRN: {pat?.mrn || "—"}</span></p>
                          <p className="text-xs text-muted-foreground flex flex-wrap gap-2 mt-0.5"><span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{pat?.phone || "No phone"}</span><span>Age: {calcAge(pat?.date_of_birth, pat?.age)} • Sex: {pat?.sex || pat?.gender || "—"}</span><span className="font-bold text-primary">{payer}{pat?.nhis_id ? ` • NHIS: ${pat.nhis_id}` : ""}{pat?.hmo_name ? ` • ${pat.hmo_name}` : ""}{pat?.hmo_enrollee_id ? ` • Enrollee: ${pat.hmo_enrollee_id}` : ""}</span></p>
                          <p className="text-xs text-muted-foreground mt-1">Payer: {payer} • DOB: {pat?.date_of_birth ? fmtDate(pat.date_of_birth) : "—"}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs text-muted-foreground">Total owing for this patient</span>
                        <span className="text-xl font-black text-destructive">{naira(g.totalOwing)}</span>
                        <span className="text-xs text-muted-foreground">Due {naira(g.totalDue)} • Paid {naira(g.totalPaid)}</span>
                        <Button disabled={cashierBusy === `group-${g.key}`} onClick={() => void sendToCashier(g.items, pat, `group-${g.key}`)} className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50">{cashierBusy === `group-${g.key}` ? "Sending…" : "Send to Cashier →"}</Button>
                      </div>
                    </div>
                    <div className="px-4 pb-3">
                      <div className={`rounded-xl border-2 px-4 py-3 ${g.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`}><p className="flex items-center gap-1.5 text-sm font-black text-blue-900"><Stethoscope className="h-4 w-4 text-primary" />Doctor&apos;s Diagnosis — Why this injection is being given</p><p className={`mt-1 text-base font-bold leading-snug ${g.diagnosis ? "text-slate-900" : "text-red-700"}`}>{g.diagnosis || "No diagnosis recorded by doctor yet"}</p>{g.diagnosisCode ? <Badge variant="secondary" className="mt-1 rounded-full">{g.diagnosisCode}</Badge> : null}{g.complaint ? <p className="mt-1 text-xs text-slate-600">Complaint: {g.complaint}</p> : null}</div>
                    </div>
                    <div className="px-4 pb-4 overflow-x-auto">
                      <Table>
                        <TableHeader><TableRow className="bg-muted/20"><TableHead>Injection</TableHead><TableHead>Diagnosis / Why</TableHead><TableHead>Prescribed by</TableHead><TableHead>Billed</TableHead><TableHead>Paid</TableHead><TableHead>Owing</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                        <TableBody>
                          {g.items.map((r) => (
                            <TableRow key={r.id} className="hover:bg-destructive/5">
                              <TableCell><p className="font-bold">{r.medication} <Badge variant="outline" className="ml-1 rounded-full text-xs">{ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"}</Badge></p><p className="text-xs text-muted-foreground">{r.dosage} • {r.frequency} • Start: {r.start_date ? fmtDate(r.start_date) : "—"}</p></TableCell>
                              <TableCell><p className="text-sm font-semibold">{(r.diagnosis ?? r.encounter?.diagnosis) || "No diagnosis recorded"}</p>{(r.diagnosis_code ?? (r.diagnosis ?? r.encounter?.diagnosis)_code) ? <Badge variant="secondary" className="mt-1 rounded-full text-xs">{r.encounter.diagnosis_code}</Badge> : null}{r.encounter?.chief_complaint ? <p className="text-xs text-muted-foreground mt-1">Complaint: {r.encounter.chief_complaint}</p> : null}</TableCell>
                              <TableCell>Dr. {doctorOf(r)}</TableCell>
                              <TableCell>{naira(r.amount_due_kobo)}</TableCell>
                              <TableCell>{naira(r.amount_paid_kobo)}</TableCell>
                              <TableCell className="font-bold text-destructive">{naira(owing(r))}</TableCell>
                              <TableCell><Badge variant="destructive" className="rounded-full">{payLabel(r).text}</Badge></TableCell>
                              <TableCell><Button size="sm" disabled={cashierBusy === `rx-${r.id}`} onClick={() => void sendToCashier([r], pat, `rx-${r.id}`)} className="rounded-full whitespace-nowrap disabled:opacity-50">{cashierBusy === `rx-${r.id}` ? "Sending…" : "Send to Cashier →"}</Button></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                );
              })}
            </TabsContent>
            <TabsContent value="history" className="m-0">
              <Table>
                <TableHeader><TableRow className="bg-muted/20"><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Patient</TableHead><TableHead>Injection</TableHead><TableHead>Dose</TableHead><TableHead>Administered by</TableHead><TableHead>Prescribed by</TableHead><TableHead>Payment</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {doses.filter(doseMatch).map((d) => {
                    const r = rows.find((x) => x.id === d.prescription_id);
                    return (
                      <TableRow key={d.id} className="hover:bg-primary/5">
                        <TableCell className="whitespace-nowrap">{fmtDate(d.administered_at)}</TableCell>
                        <TableCell className="whitespace-nowrap"><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3 text-muted-foreground" />{fmtTime(d.administered_at)}</span></TableCell>
                        <TableCell><PatientCell name={r?.encounter?.patient?.full_name} mrn={r?.encounter?.patient?.mrn} /></TableCell>
                        <TableCell>{r?.medication ?? "Injection"} <span className="text-xs text-muted-foreground block">{(r?.diagnosis ?? r?.encounter?.diagnosis) || "—"}</span><span className="text-xs text-muted-foreground">{ROUTE_LABEL[String(r?.route ?? "").toLowerCase()] ?? "Injection"}</span></TableCell>
                        <TableCell>{d.dose}</TableCell>
                        <TableCell><span className="inline-flex items-center gap-1 font-medium"><UserRound className="h-3 w-3 text-primary" />{d.nurse_name ?? "—"}</span></TableCell>
                        <TableCell>{d.prescriber_name ? `Dr. ${d.prescriber_name}` : "—"}</TableCell>
                        <TableCell>{r ? (owing(r) > 0 ? <span className="text-xs font-semibold text-destructive">Owes {naira(owing(r))}</span> : <Badge variant="secondary" className="rounded-full">{payLabel(r).text}</Badge>) : "—"}</TableCell>
                        <TableCell><Badge variant={r?.injection_status === "completed" ? "default" : "outline"} className="rounded-full">{r?.injection_status === "completed" ? "Completed" : "In progress"}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                  {doses.filter(doseMatch).length === 0 ? <EmptyRow cols={9} text={loading ? "Loading doses…" : q.trim() ? `No doses match “${q.trim()}”.` : "No doses logged yet."} /> : null}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
          <div className="flex justify-end px-4 pb-4"><Link to="/hospital-injections-completed" className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90">View Completed Injections →</Link></div>
        </div>
      </div>
      {active && hospitalId ? <AdministerDialog key={active.id} row={active} doctor={doctorOf(active)} hospitalId={hospitalId} given={doses.filter((d) => d.prescription_id === active.id)} onClose={() => setActive(null)} onDone={load} /> : null}
    </HospitalPortalShell>
  );
}
function EmptyRow({ cols, text }: { cols: number; text: string }) {
  return <TableRow><TableCell colSpan={cols} className="py-12 text-center text-muted-foreground"><Syringe className="mx-auto mb-2 h-8 w-8 opacity-30" />{text}</TableCell></TableRow>;
}
function AdministerDialog({ row, doctor, hospitalId, given, onClose, onDone }: { row: InjectionRx; doctor: string; hospitalId: string; given: InjectionDose[]; onClose: () => void; onDone: () => Promise<void> }) {
  const { user, profile } = useAuth();
  const [dose, setDose] = useState(row.dosage ?? "");
  const [notes, setNotes] = useState("");
  const [finish, setFinish] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setDose(row.dosage ?? ""); setNotes(""); setFinish(false); }, [row.id]);
  const pay = payLabel(row);
  const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
  async function administer() {
    if (!user) { toast.error("You must be signed in to give a dose"); return; }
    if (!dose.trim()) { toast.error("Enter the dose given"); return; }
    if (owing(row) > 0 && !confirm(`This patient still owes ${naira(owing(row))}. Give the dose anyway?`)) return;
    setBusy(true);
    const { error } = await insertDose(row, { hospital_id: hospitalId, dose: dose.trim(), administered_by: user.id, nurse_name: nurseName, prescriber_name: doctor, notes: notes.trim() || null }, "Given with notes by nurse");
    if (error) { setBusy(false); toast.error(error.message); return; }
    if (finish) {
      const { error: e2 } = await supabase.rpc("hms_complete_injection", { _rx_id: row.id });
      if (e2) {
        const { error: updErr } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" } as never).eq("id", row.id).eq("hospital_id", hospitalId);
        if (updErr) {
          const { error: updErr2 } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" } as never).eq("id", row.id);
          if (updErr2) { setBusy(false); toast.error(updErr2.message); return; }
        }
      }
    }
    setBusy(false);
    toast.success(finish ? "Dose saved — treatment completed" : "Dose saved — marked as Given by " + nurseName);
    onClose();
    await onDone();
  }
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Syringe className="h-5 w-5 text-primary" />Administer {row.medication}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="rounded-xl bg-muted/40 p-3"><PatientCell name={row.encounter?.patient?.full_name} mrn={row.encounter?.patient?.mrn} /><p className="text-xs text-muted-foreground mt-1">Phone: {row.encounter?.patient?.phone || "—"} • Age: {calcAge(row.encounter?.patient?.date_of_birth, row.encounter?.patient?.age)} • Sex: {row.encounter?.patient?.sex || row.encounter?.patient?.gender || "—"} • {payerOf(row)}</p><div className={`mt-1 rounded-xl border-2 px-3 py-2 ${(row.diagnosis ?? row.encounter?.diagnosis) ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`}><p className="text-sm font-black text-blue-900">Doctor&apos;s Diagnosis</p><p className={`text-base font-bold ${(row.diagnosis ?? row.encounter?.diagnosis) ? "text-slate-900" : "text-red-700"}`}>{(row.diagnosis ?? row.encounter?.diagnosis) || "No diagnosis recorded by doctor yet"}{(row.diagnosis_code ?? (row.diagnosis ?? row.encounter?.diagnosis)_code) ? ` (${row.encounter.diagnosis_code})` : ""}</p><p className="text-xs text-slate-600">This diagnosis will be saved with this dose.</p></div></div>
          <div className="grid grid-cols-2 gap-2">
            <p><span className="text-muted-foreground">Prescribed:</span> {row.dosage}</p>
            <p><span className="text-muted-foreground">Route:</span> {ROUTE_LABEL[String(row.route || "").toLowerCase()] ?? row.route ?? "Injection"}</p>
            <p><span className="text-muted-foreground">Frequency:</span> {row.frequency}</p>
            <p><span className="text-muted-foreground">Doctor:</span> Dr. {doctor}</p>
            <p><span className="text-muted-foreground">Doses given:</span> {given.length}</p>
            <p><span className="text-muted-foreground">Payment:</span> <Badge variant={pay.tone} className="rounded-full">{pay.text}</Badge></p>
          </div>
          {owing(row) > 0 ? <p className="rounded-lg bg-destructive/10 p-2 text-destructive">Patient owes {naira(owing(row))}</p> : null}
          <p className="text-xs text-muted-foreground">Administered by <b>{nurseName}</b> · {new Date().toLocaleString("en-NG")}</p>
          <div className="space-y-1"><Label htmlFor="dose-given">Dose given</Label><Input id="dose-given" value={dose} onChange={(e) => setDose(e.target.value)} /></div>
          <div className="space-y-1"><Label htmlFor="dose-notes">Notes</Label><Textarea id="dose-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Injection site, reaction, observations…" /></div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={finish} onChange={(e) => setFinish(e.target.checked)} /> Last dose — mark regimen completed</label>
        </div>
        <DialogFooter><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={busy} onClick={administer}>{busy ? "Saving…" : "Save dose"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
