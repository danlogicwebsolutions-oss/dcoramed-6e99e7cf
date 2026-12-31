import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useServerFn } from "@tanstack/react-start";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PaymentMethodSelector } from "@/components/registration/PaymentMethodSelector";
import { toast } from "sonner";
import { Loader2, UserPlus, Receipt, Search, Users, CalendarDays, ClipboardList, Plus, Trash2, X, CreditCard, UserCheck } from "lucide-react";
import { createPatientLogin } from "@/lib/patient-account.functions";
import { mergeHmoDirectory } from "@/lib/hospital-display";
import { canSeeHospitalPayer, isInsuranceDesk } from "@/lib/hospital-payer-access";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";
import { ReceptionDashboard } from "@/components/hospital/reception-dashboard";
import { Checkbox } from "@/components/ui/checkbox";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/_authenticated/hospital-reception")({
  head: () => pageMeta("Hospital Reception", "Register hospital patients and manage their visits using hospital patient numbers."),
  component: Reception,
});

type Patient = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  gender: string | null;
  date_of_birth: string | null;
  payer_type?: string;
  hospital_file_number?: string | null;
  mrn?: string;
  hmo_provider?: string | null;
  hmo_name?: string | null;
  hmo_enrollee_id?: string | null;
  nhis_id?: string | null;
  hmo_plan_type?: string | null;
  hmo_principal_name?: string | null;
  hmo_employer?: string | null;
  hmo_principal_relationship?: string | null;
};
type Encounter = { id: string; hospital_patient_id: string; stage: Stage; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string; encounter_code?: string | null };
type Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; paystack_reference?: string | null; invoice_kind?: string; hospital_patient_id?: string | null };
type Dependant = { full_name: string; dob: string; gender: string; relationship: string; enrollee_id: string };
type ServicePrice = { id: string; name: string; price_kobo: number; category: string | null };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function calcAge(dob: string) { if (!dob) return null; const b = new Date(dob); const n = new Date(); let a = n.getFullYear() - b.getFullYear(); const m = n.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--; return a; }
// ---- HOSPITAL NUMBER — ONE SERIAL SEQUENCE, COUNT + 1, NEVER MAX ----
// Next = patient COUNT + 1. One junk row like VH/649045 must never make the
// next number VH/649046. COUNT ignores junk: 500 patients -> next VH/000501.
// Never typed, never shown on the register screen. Assigned automatically.
// Old non-serial numbers are fixed by fix-hospital-numbers.sql (renumber by created_at).
const HOSPITAL_NO_PREFIX = "VH";
function formatHospitalNo(n: number): string { return `${HOSPITAL_NO_PREFIX}/${String(Math.max(1, Math.floor(n))).padStart(6, "0")}`; }
function parseHospitalNo(raw: any): number | null {
  if (raw === null || raw === undefined) return null;
  let v = String(raw).trim().toUpperCase();
  if (!v) return null;
  v = v.replace(/-D\d+$/, "");
  if (v.startsWith("NHIA") || v.startsWith("HMO")) return null;
  v = v.replace(/^VH[\/\-\s]*/, ""); v = v.replace(/^\/+/, "");
  if (!/^\d+$/.test(v)) return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
function ageSex(p: Patient) { const a = p.date_of_birth ? calcAge(p.date_of_birth) : null; return `${a !== null ? `${a}y` : ""}${a !== null && p.gender ? " · " : ""}${p.gender ?? ""}`; }

function Reception() {
  const ctx = useHospital();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const isNhiaDesk = ctx.jobRole === "nhis_front_desk";
  const insuranceOnly = isInsuranceDesk(ctx.jobRole);
  const createLogin = useServerFn(createPatientLogin);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [servicePrices, setServicePrices] = useState<ServicePrice[]>([]);
  const [selectedFees, setSelectedFees] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false); const [tab, setTab] = useState("dashboard"); const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState<string | null>(null);
  const [visitSearch, setVisitSearch] = useState("");
  const [showOwingOnly, setShowOwingOnly] = useState(false);

  const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", nokRelationship: "", nokAddress: "", history: "", payer: isNhiaDesk ? "nhia" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", principalId: "", enrolleeType: "Principal", relationshipToPrincipal: "" });
  const [payMethod, setPayMethod] = useState(isNhiaDesk ? "hmo" : "counter"); const [lookup, setLookup] = useState(""); const [visitPatient, setVisitPatient] = useState<string>(""); const [complaint, setComplaint] = useState(""); const [visitType, setVisitType] = useState("walk_in");
  const [encounterCode, setEncounterCode] = useState("");
  const [dependants, setDependants] = useState<Dependant[]>([]);
  const [depForm, setDepForm] = useState<Dependant>({ full_name: "", dob: "", gender: "", relationship: "Child", enrollee_id: "" });
  const [principalPatientId, setPrincipalPatientId] = useState<string>("");
  const [isPrincipalMode, setIsPrincipalMode] = useState(false);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    const patientQuery = supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300);
    const encounterQuery = supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).eq("status", "open").order("created_at", { ascending: false });
    const invoiceQuery = supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
    const priceQuery1 = supabase.from("hospital_service_prices").select("*").eq("hospital_id", hospitalId);
    const priceQuery2 = (supabase as any).from("hospital_services").select("*").eq("hospital_id", hospitalId);

    const [p, e, i, sp1, sp2] = await Promise.all([patientQuery, encounterQuery, invoiceQuery, priceQuery1, priceQuery2]);
    setLoading(false);
    if (p.error) { setLoadError(`Patients: ${p.error.message}`); return; }
    if (e.error) { setLoadError(`Encounters: ${e.error.message}`); return; }
    if (i.error) { setLoadError(`Invoices: ${i.error.message}`); return; }
    setLoadError(null);
    let filteredPatients = (p.data ?? []) as unknown as Patient[];
    let filteredEncounters = (e.data ?? []) as Encounter[];
    if (insuranceOnly) {
      filteredPatients = filteredPatients.filter(p => ["nhia","hmo"].includes((p.payer_type || "").toLowerCase()));
      filteredEncounters = filteredEncounters.filter(e => ["nhia","hmo"].includes(((e as any).payer_type || "").toLowerCase()));
    } else {
      filteredPatients = filteredPatients.filter((p) => canSeeHospitalPayer(ctx.jobRole, p.payer_type));
      filteredEncounters = filteredEncounters.filter((e) => canSeeHospitalPayer(ctx.jobRole, (e as any).payer_type));
    }
    setPatients(filteredPatients);
    setEncounters(filteredEncounters);
    setInvoices((i.data ?? []) as Invoice[]);
    let allPrices: ServicePrice[] = [];
    if (!sp1.error && sp1.data) allPrices = [...allPrices, ...sp1.data.map((r: any) => ({ id: r.id, name: r.service_name || r.name || r.title, price_kobo: r.price_kobo || r.amount_kobo || (r.price ? r.price*100 : 0) || 0, category: r.category || r.service_category || "" }))];
    if (!sp2.error && sp2.data) allPrices = [...allPrices, ...sp2.data.map((r: any) => ({ id: r.id, name: r.name, price_kobo: r.price_kobo || r.default_price_kobo || 0, category: r.category || "" }))];
    const filteredPrices = allPrices.filter(pr => {
      const n = (pr.name + " " + (pr.category || "")).toLowerCase();
      return n.includes("regist") || n.includes("consult") || n.includes("card") || n.includes("gopd") || n.includes("general") || n.includes("clinic");
    });
    const finalPrices = filteredPrices.length > 0 ? filteredPrices : allPrices.slice(0, 10);
    const unique = Array.from(new Map(finalPrices.map(p => [p.name.toLowerCase(), p])).values());
    setServicePrices(unique);
    if (unique.length > 0) {
      const auto: Record<string, boolean> = {};
      unique.forEach(p => auto[p.id] = true);
      setSelectedFees(auto);
    }
  }, [hospitalId, insuranceOnly, ctx.jobRole]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`reception-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  const patientOf = (id: string) => patients.find((p) => p.id === id);

  const selectedPatientObj = patientOf(visitPatient);
  const isPrivateSelected = (selectedPatientObj?.payer_type || "").toLowerCase() === "private";
  const isNhiaHmoSelected = selectedPatientObj && ["nhia","hmo"].includes((selectedPatientObj.payer_type || "").toLowerCase());
  const totalSelectedKobo = useMemo(() => {
    if (!isPrivateSelected) return 0;
    return servicePrices.filter(sp => selectedFees[sp.id]).reduce((sum, sp) => sum + (sp.price_kobo || 0), 0);
  }, [servicePrices, selectedFees, isPrivateSelected]);

  // ===== OWING — ANY patient OWING any amount (all invoices, all visits) =====
  // Owing = sum over ALL invoices for this patient where balance > 0.
  // Balance = total_kobo - amount_paid_kobo. Paid invoices = 0 owing.
  // Invoice -> patient via hospital_patient_id (if present) else via encounter -> hospital_patient_id.
  const owingByPatient = useMemo(() => {
    const encPatient = new Map<string, string>();
    encounters.forEach((e: any) => { if (e?.id && e?.hospital_patient_id) encPatient.set(e.id, e.hospital_patient_id); });
    const map = new Map<string, { owingKobo: number; unpaidCount: number; unpaidInvoices: Invoice[]; totalKobo: number; paidKobo: number }>();
    invoices.forEach((inv: any) => {
      const total = Number(inv?.total_kobo || 0);
      const paid = Number(inv?.amount_paid_kobo || 0);
      const isPaidStatus = String(inv?.status || "").toLowerCase() === "paid";
      const balance = isPaidStatus ? 0 : Math.max(0, total - paid);
      const pid = String(inv?.hospital_patient_id || encPatient.get(inv?.encounter_id) || "");
      if (!pid) return;
      const prev = map.get(pid) || { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [], totalKobo: 0, paidKobo: 0 };
      prev.totalKobo += total;
      prev.paidKobo += paid;
      if (balance > 0) { prev.owingKobo += balance; prev.unpaidCount += 1; prev.unpaidInvoices.push(inv as Invoice); }
      map.set(pid, prev);
    });
    return map;
  }, [invoices, encounters]);
  const owingFor = (patientId?: string | null) => {
    if (!patientId) return { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [] as Invoice[] };
    const v = owingByPatient.get(patientId);
    if (!v) return { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [] as Invoice[] };
    return v;
  };
  const totalOwingAll = useMemo(() => {
    let s = 0;
    owingByPatient.forEach((v) => { s += v.owingKobo; });
    return s;
  }, [owingByPatient]);
  const owingPatientCount = useMemo(() => {
    let c = 0;
    owingByPatient.forEach((v) => { if (v.owingKobo > 0) c += 1; });
    return c;
  }, [owingByPatient]);
  const goToCashier = (patientId: string, patientName?: string) => {
    const o = owingFor(patientId);
    try { sessionStorage.setItem("dcoramed_cashier_patient", patientId); } catch {}
    try { sessionStorage.setItem("dcoramed_cashier_patient_name", patientName || ""); } catch {}
    if (o.owingKobo > 0) toast.success(`Opening Cashier for ${patientName || "patient"} — OWING ${naira(o.owingKobo)} — collect at Cashier`);
    else toast.success(`Opening Cashier for ${patientName || "patient"}`);
    navigate({ to: "/hospital-cashier" as never });
  };
  // Small shared render: red owing badge + Pay button — used on every patient name
  const OwingBadge = ({ patientId }: { patientId: string }) => {
    const o = owingFor(patientId);
    if (o.owingKobo <= 0) return null;
    return (<span className="inline-flex items-center gap-1 ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>);
  };
  const OwingLine = ({ patientId }: { patientId: string }) => {
    const o = owingFor(patientId);
    if (o.owingKobo <= 0) return null;
    return (<p className="text-xs mt-1"><span className="font-black text-red-600">● OWING {naira(o.owingKobo)}</span><span className="text-red-500"> — {o.unpaidCount} unpaid invoice{o.unpaidCount > 1 ? "s" : ""} — Pay at Cashier</span></p>);
  };
  const PayButton = ({ patientId, patientName, compact }: { patientId: string; patientName: string; compact?: boolean }) => {
    const o = owingFor(patientId);
    if (o.owingKobo <= 0) return null;
    return (<Button size="sm" type="button" onClick={(e) => { e.stopPropagation(); goToCashier(patientId, patientName); }} className={`rounded-full font-bold bg-red-600 hover:bg-red-700 text-white whitespace-nowrap ${compact ? "px-3 py-1.5 text-[11px] h-7" : "px-4 py-2 text-xs"}`}>💳 Pay {naira(o.owingKobo)} → Cashier</Button>);
  };

  // ===== ONE OPEN VISIT — derived from loaded open encounters (status="open") =====
  const openVisitForSelected = useMemo(() => {
    if (!visitPatient) return null;
    return encounters.find((e) => e.hospital_patient_id === visitPatient) ?? null;
  }, [encounters, visitPatient]);
  const openVisitFor = useCallback((patientId: string) => encounters.find((e) => e.hospital_patient_id === patientId) ?? null, [encounters]);

  function applyReturningPatient(p: Patient) {
    setPrincipalPatientId(p.id);
    setIsPrincipalMode(true);
    setForm(f => ({ ...f, payer: p.payer_type || f.payer, principal: p.full_name, principalId: p.hmo_enrollee_id || p.nhis_id || "", hmo: p.hmo_name || p.hmo_provider || f.hmo, enrollee: p.hmo_enrollee_id || p.nhis_id || f.enrollee, plan: p.hmo_plan_type || f.plan, employer: p.hmo_employer || f.employer }));
    setLookup("");
    toast.success(`Principal selected ${p.full_name}`);
  }

  const [hmoNames, setHmoNames] = useState<string[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    void Promise.all([
      supabase.from("hmos").select("*").eq("is_active", true).order("name"),
      supabase.from("hospital_hmos").select("*").eq("hospital_id", hospitalId).eq("is_active", true).order("name")
    ]).then(([g, l]) => {
      if (!g.error && !l.error) setHmoNames(mergeHmoDirectory(g.data ?? [], l.data ?? []));
    });
  }, [hospitalId]);

  function addDependant() {
    if (!depForm.full_name.trim() || !depForm.dob) { toast.error("Enter dependant name and DOB"); return; }
    setDependants([...dependants, depForm]);
    setDepForm({ full_name: "", dob: "", gender: "", relationship: "Child", enrollee_id: "" });
    toast.success("Dependant added");
  }
  function removeDependant(idx: number) { setDependants(dependants.filter((_, i) => i !== idx)); }

  async function registerPatient(ev: React.FormEvent) {
    ev.preventDefault(); if (!hospitalId) return;
    const principalObj = principalPatientId ? patientOf(principalPatientId) : null;
    const effectivePayer = principalObj?.payer_type || form.payer;
    const effectiveHmo = principalObj?.hmo_name || principalObj?.hmo_provider || form.hmo;
    const effectiveEnrollee = principalObj?.hmo_enrollee_id || principalObj?.nhis_id || form.enrollee;
    const effectivePhone = form.phone.trim() || principalObj?.phone || "" || (form.enrolleeType === "Dependant" ? (patients.find((p) => p.full_name.trim().toLowerCase() === form.principal.trim().toLowerCase())?.phone || "") : "");
    // NO AUTO-SEND — Registration ONLY creates hospital_patients rows.
    // It must NEVER create an encounter, set visitPatient, switch tab, or
    // send to Cashier / Triage / Doctor. Patient stays in the list until
    // staff manually Selects them + Opens a visit. (This function already
    // complies — this comment locks the rule so it is not re-added.)
    // Registration NEVER requires NHIA ID or an authorization code.
    // The old validator in @/lib/nhia-billing blocked registration with
    // "NHIA ID and authorization code are required" — it is no longer called.
    // Only the patient's name is required. NHIA/HMO ID, phone and auth are all optional.
    if (!principalPatientId && !form.full_name.trim()) { toast.error("Enter patient full name"); return; }
    setBusy(true);
    // Serial hospital numbers: COUNT + 1, never MAX (junk VH/649045 ignored).
    const getNextHospitalNos = async (count: number): Promise<string[]> => {
      // SERIAL ONLY — first-free-serial, never COUNT+1, never MAX.
      // Same bug as NHIA desk: COUNT+1 trusts the count, so one junk row
      // like VH/420992 made the next number VH/420993. First-free starts
      // at 1 and finds the first unused serial, so junk can never be returned.
      const used = new Set<number>();
      const add = (v: any) => { const n = parseHospitalNo(v); if (n !== null && n < 100000) used.add(n); };
      patients.forEach((pp: any) => { add(pp?.hospital_file_number); add(pp?.mrn); });
      if (hospitalId) {
        try {
          const rows: any = await supabase.from("hospital_patients").select("mrn,hospital_file_number").eq("hospital_id", hospitalId).limit(5000);
          (rows?.data || []).forEach((r: any) => { add(r?.mrn); add(r?.hospital_file_number); });
        } catch {}
      }
      let cursor = 1; const out: string[] = [];
      for (let i = 0; i < count; i++) { while (used.has(cursor)) cursor += 1; used.add(cursor); out.push(formatHospitalNo(cursor)); cursor += 1; }
      return out;
    };
    let principalId = principalPatientId;
    const dependantsToSaveEarlyEarly: Dependant[] = [...dependants];
    if (depForm.full_name.trim() && depForm.dob) dependantsToSaveEarlyEarly.push(depForm);
    // Serial numbers for principal + every dependant, allocated together.
    const serialNos = await getNextHospitalNos(1 + dependantsToSaveEarlyEarly.length);
    const principalSerialNo = serialNos[0];
    let dependantSerialIdx = 1;
    if (!principalId) {
      const { data, error } = await supabase.from("hospital_patients").insert({
        hospital_id: hospitalId, mrn: principalSerialNo, hospital_file_number: principalSerialNo, full_name: form.full_name.trim(), phone: effectivePhone || null, email: form.email.trim() || null, gender: form.gender || null, date_of_birth: form.dob || null,
        payer_type: form.payer, payment_method: form.payer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo",
        nhis_id: form.payer === "nhia" ? (form.enrollee.trim() || null) : null,
        hmo_name: form.payer !== "private" ? form.hmo.trim() || null : null, hmo_provider: form.payer !== "private" ? form.hmo.trim() || null : null,
        hmo_enrollee_id: form.payer !== "private" ? form.enrollee.trim() || null : null, hmo_plan_type: form.payer !== "private" ? form.plan || null : null,
        hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
        hmo_principal_name: form.enrolleeType === "Dependant" ? (form.principal.trim() || null) : form.full_name.trim(),
        hmo_principal_relationship: form.enrolleeType === "Dependant" ? (form.relationshipToPrincipal || null) : "Self",
        next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null,
        address: form.address.trim() || null,
        notes: [form.history.trim(), form.nokRelationship && `Next of kin relationship: ${form.nokRelationship}`, form.nokAddress.trim() && `Next of kin address: ${form.nokAddress.trim()}`, form.principalId.trim() && `Principal enrollee ID: ${form.principalId.trim()}`].filter(Boolean).join("\n") || null,
        created_by: user?.id ?? null
      }).select("id, mrn").maybeSingle();
      if (error) { setBusy(false); toast.error(error.message); return; }
      principalId = data?.id ?? "";
      if (data?.id) toast.success(`Principal ${data?.mrn} registered`);
    }
    // dependantsToSaveEarly computed above (before principal insert) so serial numbers can be assigned.

    if (dependantsToSaveEarly.length === 0 && form.enrolleeType === "Dependant" && form.full_name.trim() && principalId) {
      dependantsToSaveEarly.push({ full_name: form.full_name.trim(), dob: form.dob, gender: form.gender, relationship: form.relationshipToPrincipal || depForm.relationship || "Child", enrollee_id: form.enrollee.trim() });
    }
    if (principalId && dependantsToSaveEarly.length > 0) {
      const principalForDep = patientOf(principalId) || principalObj;
      for (const dep of dependantsToSaveEarly) {
        try {
          const { data: depPatient, error: depError } = await supabase.from("hospital_patients").insert({
            hospital_id: hospitalId, mrn: serialNos[dependantSerialIdx++] || formatHospitalNo(patients.length + dependantSerialIdx + 1), hospital_file_number: serialNos[dependantSerialIdx - 1] || formatHospitalNo(patients.length + dependantSerialIdx + 1), full_name: dep.full_name.trim(), phone: effectivePhone || null, gender: dep.gender || null, date_of_birth: dep.dob || null, payer_type: effectivePayer, payment_method: effectivePayer === "private" ? (payMethod === "wallet" ? "wallet" : "counter") : "hmo",
            hmo_name: effectiveHmo?.trim() || null, hmo_provider: effectiveHmo?.trim() || null, hmo_enrollee_id: dep.enrollee_id.trim() || effectiveEnrollee || null,
            hmo_principal_name: principalForDep?.full_name || form.principal.trim() || null, hmo_principal_relationship: dep.relationship,
            hmo_plan_type: principalForDep?.hmo_plan_type || (effectivePayer !== "private" ? form.plan || null : null),
            hmo_employer: principalForDep?.hmo_employer || (effectivePayer !== "private" ? form.employer.trim() || null : null),
            nhis_id: effectivePayer === "nhia" ? dep.enrollee_id.trim() || effectiveEnrollee : null,
            // No authorization_code — never required.
            notes: `Dependant of hospital patient ${principalId}`,
            next_of_kin_name: principalForDep ? principalForDep.full_name : (form.nok.trim() || null), next_of_kin_phone: effectivePhone || form.nokPhone.trim() || null, created_by: user?.id ?? null
          }).select("id").maybeSingle();
          if (depError) throw depError;
          if (depPatient?.id) void createLogin({ data: { hospitalPatientId: depPatient.id } }).catch(() => {});
        } catch (error) { setBusy(false); toast.error(error instanceof Error ? error.message : "Could not register dependant. Check the patient register before retrying."); await load(); return; }
      }
    }
    if (principalId) void createLogin({ data: { hospitalPatientId: principalId } }).catch(() => {});
    setBusy(false);
    setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", nokRelationship: "", nokAddress: "", history: "", payer: isNhiaDesk ? "nhia" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", principalId: "", enrolleeType: "Principal", relationshipToPrincipal: "" });
    setDependants([]); setDepForm({ full_name: "", dob: "", gender: "", relationship: "Child", enrollee_id: "" }); setPrincipalPatientId(""); setIsPrincipalMode(false);
    await load();
  }


  // ===== ONE OPEN VISIT — FIXED =====
  async function startVisitAndSendToCashier() {
    if (!hospitalId || !visitPatient) return;
    const selectedPatient = patientOf(visitPatient);
    if (!selectedPatient) return;
    const localOpen = openVisitFor(visitPatient);
    if (localOpen) {
      toast.error(`⛔ ${selectedPatient.full_name} already has an open visit in ${localOpen.stage.toUpperCase()}. Finish / discharge it first — cannot open another.`);
      setTab("visits");
      return;
    }
    const isPrivate = (selectedPatient.payer_type || "").toLowerCase() === "private";
    const isHmo = (selectedPatient.payer_type || "").toLowerCase() === "hmo";
    if (isHmo && !encounterCode.trim()) { toast.error("Encounter Code is required for HMO patients"); return; }
    if (isPrivate && totalSelectedKobo === 0 && servicePrices.length > 0) { toast.error("Select at least one fee - Registration / Consultation"); return; }
    setBusy(true);
    const { data: freshOpen } = await supabase.from("hospital_encounters").select("id, stage, status").eq("hospital_id", hospitalId).eq("hospital_patient_id", visitPatient).eq("status", "open").neq("stage", "completed").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (freshOpen) {
      setBusy(false);
      toast.error(`⛔ ${selectedPatient.full_name} already has an open visit in ${(freshOpen as any).stage.toUpperCase()}. Finish / discharge it first.`);
      await load();
      return;
    }
    const { data: encData, error } = await supabase.from("hospital_encounters").insert({
      hospital_id: hospitalId, hospital_patient_id: visitPatient, chief_complaint: complaint.trim() || null, visit_type: visitType, stage: "reception", status: "open", payer_type: selectedPatient.payer_type || null, opened_by: user?.id ?? null
    }).select("id").single();
    if (error) {
      setBusy(false);
      if ((error as any).code === "23505" || String(error.message).includes("one_open_visit_per_patient")) {
        toast.error(`⛔ ${selectedPatient.full_name} already has an open visit. Refreshing queue…`);
        await load();
        return;
      }
      toast.error(error.message); return;
    }
    if (encData?.id) {
      if (isPrivate) {
        const total = totalSelectedKobo;
        if (total > 0) {
          await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encData.id, total_kobo: total, amount_paid_kobo: 0, status: "pending", invoice_kind: "registration_consultation", issued_by: user?.id ?? null });
        }
        toast.success(`Sent to Cashier for Payment - ${naira(total)} - Cashier will open visit after payment`);
      } else {
        await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encData.id, total_kobo: 0, amount_paid_kobo: 0, status: "paid", invoice_kind: "nhis_hmo", issued_by: user?.id ?? null });
        toast.success(`${selectedPatient.payer_type?.toUpperCase()} patient sent - ID ${selectedPatient.hmo_enrollee_id || selectedPatient.nhis_id || ""} verified`);
      }
    }
    setBusy(false);
    setComplaint(""); setEncounterCode(""); setVisitPatient(""); setVisitSearch(""); setTab("visits");
    await load();
  }

  // ===== SEND TO TRIAGE — ONLY FROM RECEPTION, ATOMIC =====
  async function sendToTriage(id: string) {
    const enc = encounters.find(e => e.id === id);
    let currentStage = enc?.stage;
    if (!currentStage) {
      const { data } = await supabase.from("hospital_encounters").select("stage, hospital_patient_id").eq("id", id).maybeSingle();
      currentStage = (data as any)?.stage;
      if (!currentStage) { toast.error("Visit not found — refresh."); await load(); return; }
    }
    if (currentStage !== "reception") {
      toast.error(`⛔ Cannot send to Triage — patient is already being attended to in ${currentStage.toUpperCase()}.`);
      await load();
      return;
    }
    const p = enc ? patientOf(enc.hospital_patient_id) : null;
    const isPrivate = (p?.payer_type || "").toLowerCase() === "private";
    if (isPrivate) {
      const inv = invoices.find(i => i.encounter_id === id);
      const isPaid = inv?.status === "paid" || (inv && inv.amount_paid_kobo >= inv.total_kobo && inv.total_kobo > 0);
      if (!isPaid) { toast.error("Cashier must mark Paid first. Private must pay before triage."); return; }
    }
    const { data: moved, error } = await supabase.from("hospital_encounters").update({ stage: "triage" }).eq("id", id).eq("hospital_id", hospitalId ?? "").eq("stage", "reception").select("id").maybeSingle();
    if (error) { toast.error(error.message); return; }
    if (!moved) { toast.error("⛔ Already moved — patient is already being attended to. Refreshing…"); await load(); return; }
    toast.success("Sent to triage for vitals");
    await load();
  }

  async function createInvoice(encounterId: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_invoices").insert({ hospital_id: hospitalId, encounter_id: encounterId, issued_by: user?.id ?? null }); if (error) { toast.error(error.message); return; } toast.success("Invoice opened"); await load(); }
  async function markPaid(invoice: Invoice, method: string) { if (!hospitalId) return; const { error } = await supabase.rpc("hms_record_invoice_collection", { _hospital_id: hospitalId, _invoice_id: invoice.id, _amount_kobo: invoice.total_kobo - invoice.amount_paid_kobo, _method: method }); if (error) { toast.error(error.message); return; } toast.success("Paid - Triage now green. Cashier opened visit."); await load(); }

  const lq = lookup.trim().toLowerCase();
  const matches = lq.length >= 2 ? patients.filter((p) => `${p.full_name} ${p.mrn || ""} ${p.phone ?? ""}`.toLowerCase().includes(lq)).slice(0, 8) : [];
  const filteredBase = patients.filter((p) => !query.trim() || `${p.full_name} ${p.mrn || ""} ${p.phone ?? ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""} ${p.hmo_principal_name || ""}`.toLowerCase().includes(query.toLowerCase()));
  const filtered = showOwingOnly ? filteredBase.filter((p) => owingFor(p.id).owingKobo > 0) : filteredBase;
  const billing = encounters.filter((e) => e.stage === "billing"); const atReception = encounters.filter((e) => e.stage === "reception");
  const visitFiltered = visitSearch.trim().length >= 1 ? patients.filter(p => `${p.full_name} ${p.mrn || ""} ${p.phone || ""} ${p.hmo_enrollee_id || ""} ${p.nhis_id || ""}`.toLowerCase().includes(visitSearch.toLowerCase())).slice(0, 10) : [];

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title={insuranceOnly ? "NHIA / HMO front desk" : "Reception & billing"} referenceLayout="reception" description="Manage patient registrations, visits, and billing." allowed={["receptionist", "records_officer", "cashier", "reception_cashier", "nhis_front_desk", "billing_officer", "nhis_billing_officer"]}>
      <StaffSessionBanner />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mx-auto grid w-full max-w-lg grid-cols-4"><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger><TabsTrigger value="visits">Visits ({atReception.length})</TabsTrigger><TabsTrigger value="billing">Billing ({billing.length})</TabsTrigger></TabsList>
        <TabsContent value="dashboard" className="mt-5"><ReceptionDashboard
          patients={patients}
          encounters={encounters}
          invoices={invoices}
          hospitalName={ctx.hospital?.name ?? "DcoRamed Hospital"}
          onRegister={() => setTab("register")}
          onViewQueue={() => setTab("visits")}
          onViewSchedule={() => setTab("visits")}
          onStartVisit={(encounterId) => { const enc = encounters.find((e) => e.id === encounterId); if (enc) { setVisitPatient(enc.hospital_patient_id); setTab("visits"); } }}
        /></TabsContent>


        <TabsContent value="register" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> New Patient Registration - Principal</CardTitle></CardHeader>
            <CardContent><form className="space-y-4" onSubmit={registerPatient}>
              <div className="space-y-2"><Label className="flex items-center gap-1.5 text-xs font-medium"><Search className="h-3.5 w-3.5" /> Principal from register? Search name or VH number</Label><Input autoComplete="off" placeholder="e.g. Daniel or VH00001" value={lookup} onChange={(e) => setLookup(e.target.value)} />{lookup.trim().length >= 2 && (<ul className="max-h-48 divide-y overflow-y-auto rounded-lg border bg-card">{matches.map((p) => { const o = owingFor(p.id); return (<li key={p.id}><button type="button" className="flex w-full justify-between p-3 text-left hover:bg-muted" onClick={() => applyReturningPatient(p)}><span><span className="font-medium">{p.full_name}{o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} </span><span className="block text-xs text-muted-foreground">{p.hospital_file_number || p.mrn} {p.hmo_enrollee_id ? `· HMO ${p.hmo_enrollee_id}` : ""} {p.nhis_id ? `· NHIA ${p.nhis_id}` : ""}{p.phone ? ` · ${p.phone}` : ""}</span>{o.owingKobo > 0 && (<span className="block text-xs font-black text-red-600 mt-1">● OWING {naira(o.owingKobo)} — Pay at Cashier</span>)}</span><span className="flex flex-col gap-1 items-end shrink-0">{o.owingKobo > 0 && (<span onClick={(e) => { e.stopPropagation(); goToCashier(p.id, p.full_name); }} className="bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-full cursor-pointer whitespace-nowrap">💳 Pay {naira(o.owingKobo)} → Cashier</span>)}<Badge variant="secondary">Use as Principal</Badge></span></button></li>); })}</ul>)}</div>
              {isPrincipalMode && principalPatientId && <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm"><p className="font-semibold text-[#0056D2]">Principal: {patientOf(principalPatientId)?.full_name} ({patientOf(principalPatientId)?.hospital_file_number || patientOf(principalPatientId)?.mrn})</p><p className="text-xs text-muted-foreground">{patientOf(principalPatientId)?.payer_type?.toUpperCase()} {patientOf(principalPatientId)?.hmo_name ? `· ${patientOf(principalPatientId)?.hmo_name}` : ""} {patientOf(principalPatientId)?.hmo_enrollee_id || patientOf(principalPatientId)?.nhis_id ? `· ID: ${patientOf(principalPatientId)?.hmo_enrollee_id || patientOf(principalPatientId)?.nhis_id}` : ""} {patientOf(principalPatientId)?.phone ? `· ${patientOf(principalPatientId)?.phone}` : ""}</p><Button variant="ghost" size="sm" type="button" onClick={() => { setPrincipalPatientId(""); setIsPrincipalMode(false); }}>Clear</Button></div>}
              {!isPrincipalMode && <>
                <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Principal Full name *</Label><Input required={!principalPatientId} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div><div className="space-y-1"><Label>Phone (optional)</Label><Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div></div>
                <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Gender</Label><Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Date of birth</Label><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div></div>
              </>}
              {!isPrincipalMode && <div className="space-y-3 rounded-xl border bg-muted/20 p-4"><Label className="text-sm font-bold">Payer Type *</Label><RadioGroup value={form.payer} onValueChange={(payer) => { setForm({ ...form, payer }); setPayMethod(payer === "private" ? "counter" : "hmo"); }} className="flex flex-wrap gap-4">{(insuranceOnly ? ["nhia", "hmo"] : ["private", "nhia", "hmo"]).map((payer) => <div key={payer} className="flex items-center gap-2"><RadioGroupItem id={`payer-${payer}`} value={payer} /><Label htmlFor={`payer-${payer}`}>{payer === "private" ? "Private" : payer.toUpperCase()}</Label></div>)}</RadioGroup>{form.payer === "private" && <><Label className="block text-sm font-bold">How will patient pay? *</Label><PaymentMethodSelector value={payMethod} onChange={(v) => { if (v !== "hmo") setPayMethod(v); }} /></>}</div>}

              {!isPrincipalMode && (
              <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                <Label className="text-sm font-bold">Enrollee Type *</Label>
                <RadioGroup value={form.enrolleeType || 'Principal'} onValueChange={(v) => setForm({ ...form, enrolleeType: v })} className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2"><RadioGroupItem id="enr-principal" value="Principal" /><Label htmlFor="enr-principal">Principal (Self / Card owner)</Label></div>
                  <div className="flex items-center gap-2"><RadioGroupItem id="enr-dependant" value="Dependant" /><Label htmlFor="enr-dependant">Dependant</Label></div>
                </RadioGroup>
                {(form.enrolleeType === 'Dependant') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div><Label className="text-sm">Principal / Sponsor Full Name *</Label><Input value={form.principal || ''} onChange={(e) => setForm({ ...form, principal: e.target.value })} placeholder="e.g. Igomu Onyilokwu Robert" /></div>
                    <div><Label className="text-sm">Principal NHIA / HMO ID (if any)</Label><Input value={form.principalId || ''} onChange={(e) => setForm({ ...form, principalId: e.target.value })} placeholder="e.g. 661553068" /></div>
                    <div><Label className="text-sm">Relationship to Principal *</Label><select value={form.relationshipToPrincipal || ''} onChange={(e) => setForm({ ...form, relationshipToPrincipal: e.target.value })} className="w-full border rounded px-3 py-2"><option value="">Choose...</option><option>Spouse</option><option>Child / Son</option><option>Child / Daughter</option><option>Parent</option><option>Sibling</option><option>Other</option></select></div>
                  </div>
                )}
              </div>
              )}

              <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                <Label className="text-sm font-bold">Dependant(s) — Add to this Principal</Label>
                <p className="text-xs text-muted-foreground">If you picked a Principal above, add their dependant(s) here. They will appear in the Patient Register list after registration.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><Label className="text-sm">Dependant Full Name</Label><Input value={depForm.full_name} onChange={(e) => setDepForm({ ...depForm, full_name: e.target.value })} placeholder="Dependant full name" /></div>
                  <div><Label className="text-sm">Dependant DOB</Label><Input type="date" value={depForm.dob} onChange={(e) => setDepForm({ ...depForm, dob: e.target.value })} /></div>
                  <div><Label className="text-sm">Gender</Label><Select value={depForm.gender} onValueChange={(v) => setDepForm({ ...depForm, gender: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="female">Female</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div>
                  <div><Label className="text-sm">Relationship</Label><select value={depForm.relationship} onChange={(e) => setDepForm({ ...depForm, relationship: e.target.value })} className="w-full border rounded px-3 py-2"><option>Child</option><option>Spouse</option><option>Child / Son</option><option>Child / Daughter</option><option>Parent</option><option>Sibling</option><option>Other</option></select></div>
                  <div><Label className="text-sm">Dependant Enrollee ID (if any)</Label><Input value={depForm.enrollee_id} onChange={(e) => setDepForm({ ...depForm, enrollee_id: e.target.value })} placeholder="Enrollee ID" /></div>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addDependant}><Plus className="h-4 w-4" /> Add Dependant</Button>
                {dependants.length > 0 && <ul className="divide-y rounded-lg border bg-card">{dependants.map((d, idx) => (<li key={idx} className="flex justify-between items-center p-3 text-sm"><span>{d.full_name} · {d.relationship} · {d.dob}</span><Button type="button" variant="ghost" size="sm" onClick={() => removeDependant(idx)}><Trash2 className="h-4 w-4" /></Button></li>))}</ul>}
              </div>

              {!isPrincipalMode && (
              <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                <Label className="text-sm font-bold">Next of Kin Information</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><Label className="text-sm">Next of Kin Full Name *</Label><Input value={form.nok || ''} onChange={(e) => setForm({ ...form, nok: e.target.value })} placeholder="Full name" /></div>
                  <div><Label className="text-sm">Relationship *</Label><select value={form.nokRelationship || ''} onChange={(e) => setForm({ ...form, nokRelationship: e.target.value })} className="w-full border rounded px-3 py-2"><option value="">Choose...</option><option>Spouse</option><option>Parent</option><option>Sibling</option><option>Child</option><option>Friend</option><option>Other</option></select></div>
                  <div><Label className="text-sm">Next of Kin Phone *</Label><Input value={form.nokPhone || ''} onChange={(e) => setForm({ ...form, nokPhone: e.target.value })} placeholder="0803..." /></div>
                  <div><Label className="text-sm">Next of Kin Address</Label><Input value={form.nokAddress || ''} onChange={(e) => setForm({ ...form, nokAddress: e.target.value })} placeholder="Address" /></div>
                </div>
              </div>
              )}

              {!isPrincipalMode && form.payer !== "private" && (
                <div className="space-y-3 rounded-xl border p-4">
                  <h4 className="text-sm font-bold">HMO / NHIA Details - ID will show on profile</h4>
                  <div className="space-y-3">
                    <div className="space-y-1"><Label>Select HMO provider</Label><Select value={form.hmo} onValueChange={(hmo) => setForm({ ...form, hmo })}><SelectTrigger><SelectValue placeholder="Select HMO provider" /></SelectTrigger><SelectContent>{hmoNames.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent></Select></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>{form.payer === "nhia" ? "NHIA ID (optional) - will appear on profile" : "HMO Enrollee ID (optional) - will appear on profile"}</Label><Input value={form.enrollee} onChange={(e) => setForm({ ...form, enrollee: e.target.value })} placeholder={form.payer === "nhia" ? "NHIA ID e.g. 123456 (optional)" : "Enrollee ID (optional)"} /></div></div>
                    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1"><Label>Plan type</Label><Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v })}><SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger><SelectContent><SelectItem value="primary">Primary</SelectItem><SelectItem value="secondary">Secondary</SelectItem><SelectItem value="tertiary">Tertiary</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label>Company / Employer</Label><Input value={form.employer} onChange={(e) => setForm({ ...form, employer: e.target.value })} /></div></div>
                  </div>
                </div>
              )}
              <Button className="w-full rounded-xl" type="submit" disabled={busy || (!principalPatientId && !form.full_name.trim())}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register {dependants.length > 0 ? `+ ${dependants.length} Dependant(s)` : ""} [{isPrincipalMode ? (patientOf(principalPatientId)?.payer_type || form.payer).toUpperCase() : form.payer.toUpperCase()}]</Button>
            </form></CardContent></Card>

          <Card><CardHeader><CardTitle className="flex items-center gap-3"><ClipboardList className="h-5 w-5" /> Patient Register ({filtered.length})</CardTitle></CardHeader><CardContent className="space-y-3">
            {owingPatientCount > 0 && (
              <div className="rounded-xl border-2 border-red-300 bg-red-50 p-3 flex flex-wrap justify-between gap-2 items-center">
                <div className="text-sm"><span className="font-black text-red-600">● {owingPatientCount} patient{owingPatientCount > 1 ? "s" : ""} OWING</span><span className="text-red-700"> — Total owing: </span><span className="font-black text-red-600">{naira(totalOwingAll)}</span><span className="text-xs text-red-500 block">Red amount = still to pay at Cashier. Tap Pay to open Cashier.</span></div>
                <Button size="sm" type="button" onClick={() => setShowOwingOnly(v => !v)} className={`rounded-full font-bold ${showOwingOnly ? "bg-red-600 text-white" : "bg-white text-red-600 border border-red-300"}`}>{showOwingOnly ? "✓ Showing OWING only — Tap to show all" : "Show OWING only"}</Button>
              </div>
            )}
            <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search VH00001, name, phone, NHIA/HMO ID..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>
            {showOwingOnly && filtered.length === 0 && <p className="text-xs text-muted-foreground bg-red-50 border border-red-200 rounded-lg p-3">No patient is owing in this search. Turn off OWING only to see all patients.</p>}
            <ul className="max-h-[40rem] divide-y overflow-y-auto">{filtered.map((p) => {
            const ov = openVisitFor(p.id);
            const o = owingFor(p.id);
            return (
            <li key={p.id} className={`flex items-center justify-between gap-3 py-4 text-sm ${o.owingKobo > 0 ? "bg-red-50/60 rounded-lg px-2 border-l-4 border-red-600" : ""}`}>
              <div className="min-w-0">
                <p className="font-medium truncate">{p.full_name} {o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} <Badge variant="outline">{p.hospital_file_number || p.mrn}</Badge> <Badge variant={p.payer_type==="private" ? "secondary" : "default"}>{p.payer_type?.toUpperCase()}</Badge>{p.hmo_principal_relationship && p.hmo_principal_relationship !== "Self" && <Badge variant="outline">Dependant · {p.hmo_principal_relationship}</Badge>}</p>
                <p className="text-xs text-muted-foreground truncate">{p.phone ?? ""} · {ageSex(p)}</p>
                {p.hmo_principal_relationship && p.hmo_principal_relationship !== "Self" && p.hmo_principal_name && <p className="text-xs text-muted-foreground truncate">Principal: {p.hmo_principal_name}</p>}
                {(p.hmo_enrollee_id || p.nhis_id || p.hmo_name) && <p className="text-xs font-semibold text-blue-700 truncate">🏥 {p.hmo_name || ""} {p.hmo_enrollee_id ? `· HMO ID: ${p.hmo_enrollee_id}` : ""} {p.nhis_id ? `· NHIA ID: ${p.nhis_id}` : ""}</p>}
                {o.owingKobo > 0 && (<p className="text-xs mt-1"><span className="font-black text-red-600">● OWING {naira(o.owingKobo)}</span><span className="text-red-500"> — {o.unpaidCount} unpaid invoice{o.unpaidCount > 1 ? "s" : ""} — Pay at Cashier</span></p>)}
                {ov && <p className="text-xs font-bold text-amber-700 mt-1">⛔ Already in {ov.stage.toUpperCase()} — cannot open new visit</p>}
              </div>
              <div className="flex flex-col gap-1.5 items-end shrink-0">
                {o.owingKobo > 0 && (<Button size="sm" type="button" onClick={() => goToCashier(p.id, p.full_name)} className="rounded-full px-4 font-bold bg-red-600 hover:bg-red-700 text-white whitespace-nowrap">💳 Pay {naira(o.owingKobo)} → Cashier</Button>)}
                <Button size="sm" type="button" className={`rounded-full px-4 ${ov ? "bg-slate-300 text-slate-600" : "bg-[#0e5a6a] hover:bg-[#0a4551] text-white"}`} onClick={() => { if (ov) { toast.error(`${p.full_name} already has an open visit in ${ov.stage.toUpperCase()}. Finish it first.`); return; } setVisitPatient(p.id); setTab("visits"); setVisitSearch(""); toast.success(`Selected ${p.full_name}`); }}>{ov ? `In ${ov.stage}` : "Select"}</Button>
              </div>
            </li>
          ); })}</ul></CardContent></Card>
        </TabsContent>

        <TabsContent value="visits" className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card data-visit-form>
            <CardHeader><CardTitle className="flex justify-between items-center">Open a visit {visitPatient && <Button variant="ghost" size="sm" type="button" onClick={()=>{setVisitPatient(""); setVisitSearch("");}}><X className="h-4 w-4"/> Clear</Button>}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {!visitPatient ? (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="flex gap-1"><Search className="h-3 w-3"/> Search Patient - Name, VH, Phone, NHIA/HMO ID</Label>
                    <div className="flex gap-2">
                      <Input placeholder="Type name, VH00001, phone or HMO/NHIA ID..." value={visitSearch} onChange={(e)=>setVisitSearch(e.target.value)} className="flex-1" />
                      <Button type="button" variant="outline" onClick={()=>setVisitSearch(visitSearch)}><Search className="h-4 w-4"/> Search</Button>
                    </div>
                  </div>
                  {visitSearch.trim().length >=1 && (
                    <ul className="divide-y border rounded-lg max-h-64 overflow-y-auto">
                      {visitFiltered.length===0 && <li className="p-3 text-xs text-muted-foreground">No patient found</li>}
                      {visitFiltered.map(p=>{
                        const ov = openVisitFor(p.id);
                        const o = owingFor(p.id);
                        return (
                        <li key={p.id} className={`p-3 flex justify-between items-center hover:bg-muted ${o.owingKobo > 0 ? "bg-red-50 border-l-4 border-red-600" : ""}`}>
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{p.full_name} {o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} <Badge variant="outline">{p.hospital_file_number || p.mrn}</Badge> <Badge>{p.payer_type?.toUpperCase()}</Badge></p>
                            <p className="text-xs text-muted-foreground">{p.phone} · {p.hmo_enrollee_id ? `HMO ID: ${p.hmo_enrollee_id}` : ""} {p.nhis_id ? `NHIA ID: ${p.nhis_id}` : ""}</p>
                            {o.owingKobo > 0 && (<p className="text-xs font-black text-red-600 mt-1">● OWING {naira(o.owingKobo)} — {o.unpaidCount} unpaid invoice{o.unpaidCount > 1 ? "s" : ""}</p>)}
                            {ov && <p className="text-xs font-bold text-amber-700">⛔ Already in {ov.stage.toUpperCase()}</p>}
                          </div>
                          <div className="flex flex-col gap-1 items-end shrink-0">
                            {o.owingKobo > 0 && (<Button size="sm" type="button" onClick={() => goToCashier(p.id, p.full_name)} className="rounded-full px-3 font-bold bg-red-600 hover:bg-red-700 text-white text-[11px] whitespace-nowrap">💳 Pay {naira(o.owingKobo)} → Cashier</Button>)}
                            <Button size="sm" type="button" disabled={!!ov} onClick={()=>{setVisitPatient(p.id); toast.success(`Selected ${p.full_name}`);}}>{ov ? `In ${ov.stage}` : "Select"}</Button>
                          </div>
                        </li>
                      ); })}
                    </ul>
                  )}
                  {!visitSearch && <p className="text-xs text-muted-foreground">Or select from Patient Register tab - then come here to open visit</p>}
                </div>
              ) : (
                <>
                  {selectedPatientObj && (
                    <div className="rounded-xl border-2 border-slate-800 bg-slate-50 p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold flex items-center gap-2"><UserCheck className="h-4 w-4"/> Selected Patient</h4>
                        <Badge variant={isPrivateSelected ? "secondary" : "default"}>{selectedPatientObj.payer_type?.toUpperCase()}</Badge>
                      </div>
                      <div className="space-y-1 text-sm bg-white rounded-lg p-3 border">
                        <p className="font-bold text-base">{selectedPatientObj.full_name} {owingFor(selectedPatientObj.id).owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">● OWING <span className="text-white">{naira(owingFor(selectedPatientObj.id).owingKobo)}</span></span>)} <span className="font-mono text-primary">{selectedPatientObj.hospital_file_number || selectedPatientObj.mrn}</span></p>
                        <p className="text-xs text-muted-foreground">{selectedPatientObj.phone || ""} · {ageSex(selectedPatientObj)} · {selectedPatientObj.gender || ""}</p>
                        {owingFor(selectedPatientObj.id).owingKobo > 0 && (
                          <div className="mt-2 rounded-lg border-2 border-red-300 bg-red-50 p-3 flex flex-wrap justify-between gap-2 items-center">
                            <div><p className="text-sm font-black text-red-600">● OWING {naira(owingFor(selectedPatientObj.id).owingKobo)}</p><p className="text-xs text-red-500">{owingFor(selectedPatientObj.id).unpaidCount} unpaid invoice{owingFor(selectedPatientObj.id).unpaidCount > 1 ? "s" : ""} — Patient must pay at Cashier</p></div>
                            <Button size="sm" type="button" onClick={() => goToCashier(selectedPatientObj.id, selectedPatientObj.full_name)} className="rounded-full font-bold bg-red-600 hover:bg-red-700 text-white">💳 Pay {naira(owingFor(selectedPatientObj.id).owingKobo)} → Cashier</Button>
                          </div>
                        )}
                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg space-y-1">
                          <p className="text-xs font-bold text-blue-900">NHIA / HMO Profile - ID Always Visible:</p>
                          {isNhiaHmoSelected ? (
                            <>
                              <p className="text-sm"><span className="font-semibold">HMO/Plan:</span> {selectedPatientObj.hmo_name || selectedPatientObj.hmo_provider || "—"}</p>
                              <p className="text-sm font-bold text-blue-800"><span className="font-semibold">Enrollee ID:</span> {selectedPatientObj.hmo_enrollee_id || "—"} {selectedPatientObj.nhis_id && `· NHIA ID: ${selectedPatientObj.nhis_id}`}</p>
                              <p className="text-xs"><span className="font-semibold">Plan:</span> {selectedPatientObj.hmo_plan_type || "—"} · Employer: {selectedPatientObj.hmo_employer || "—"} · Principal: {selectedPatientObj.hmo_principal_name || "—"}</p>
                            </>
                          ) : (
                            <p className="text-sm text-muted-foreground">Private patient - No HMO/NHIA ID - Will pay registration & consultation</p>
                          )}
                        </div>
                      </div>

                      {openVisitForSelected && (
                        <div className="rounded-lg border-2 border-red-300 bg-red-50 p-3 text-sm">
                          <p className="font-bold text-red-700">⛔ Already has an open visit</p>
                          <p className="text-xs text-red-600 mt-1">This patient is currently in <b>{openVisitForSelected.stage.toUpperCase()}</b> since {new Date(openVisitForSelected.created_at).toLocaleString("en-NG")}. Finish / discharge that visit first — you cannot open another.</p>
                          <Button size="sm" variant="outline" className="mt-2" type="button" onClick={() => { setVisitPatient(""); setVisitSearch(""); }}>Choose another patient</Button>
                        </div>
                      )}
                    </div>
                  )}
                  {isPrivateSelected && !openVisitForSelected && (
                    <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-3">
                      <h4 className="text-sm font-bold flex items-center gap-2"><CreditCard className="h-4 w-4"/> Select Registration / Consultation Type - Admin Set Fees</h4>
                      {servicePrices.length===0 ? <p className="text-xs">No fees set by admin</p> : (
                        <div className="space-y-2">
                          {servicePrices.map(sp=>(
                            <label key={sp.id} className="flex items-center justify-between gap-2 rounded-lg border bg-white p-3 cursor-pointer hover:bg-amber-50">
                              <div className="flex items-center gap-2"><Checkbox checked={!!selectedFees[sp.id]} onCheckedChange={(c)=>setSelectedFees(s=>({...s, [sp.id]: !!c}))} /><span className="text-sm font-medium">{sp.name}</span><Badge variant="outline" className="text-[10px]">{sp.category || "Fee"}</Badge></div>
                              <span className="text-sm font-bold">{naira(sp.price_kobo)}</span>
                            </label>
                          ))}
                          <div className="flex justify-between pt-2 border-t font-bold text-sm"><span>Total to Send to Cashier:</span><span>{naira(totalSelectedKobo)}</span></div>
                        </div>
                      )}
                    </div>
                  )}
                  {isNhiaHmoSelected && !openVisitForSelected && (
                    <div className="rounded-lg border bg-blue-50 p-3 text-xs">✅ {selectedPatientObj?.payer_type?.toUpperCase()} patient verified - ID {selectedPatientObj?.hmo_enrollee_id || selectedPatientObj?.nhis_id} - Will be sent to cashier for record, then triage (no payment needed for covered services)</div>
                  )}
                  {!openVisitForSelected && <><div className="space-y-2"><Label>Chief complaint</Label><Textarea value={complaint} onChange={(e)=>setComplaint(e.target.value)} rows={3} placeholder="e.g. Fever, headache..." /></div>
                  <div className="space-y-2"><Label>Visit type</Label><Select value={visitType} onValueChange={setVisitType}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="walk_in">Walk-in</SelectItem><SelectItem value="follow_up">Follow-up</SelectItem><SelectItem value="emergency">Emergency</SelectItem></SelectContent></Select></div>
                  {((selectedPatientObj?.payer_type || "").toLowerCase() === "hmo") && (
                    <div className="space-y-2 rounded-xl border-2 border-blue-300 bg-blue-50 p-4">
                      <Label>Encounter Code * <span className="text-xs font-normal">(Required for HMO)</span></Label>
                      <Input value={encounterCode} onChange={(e) => setEncounterCode(e.target.value)} placeholder="ENC-2026-XXXXX" autoComplete="off" />
                      {!encounterCode.trim() && <p className="text-xs text-red-600">Encounter Code is required for HMO patients — get it from HMO authorization</p>}
                      <p className="text-[11px] text-muted-foreground">HMO: {selectedPatientObj?.hmo_name || selectedPatientObj?.hmo_provider || ""} · Enrollee: {selectedPatientObj?.hmo_enrollee_id || ""}</p>
                    </div>
                  )}
                  <Button type="button" disabled={busy || !visitPatient} onClick={startVisitAndSendToCashier} className="w-full bg-[#0e5a6a] hover:bg-[#0a4551] text-white rounded-xl h-12 font-bold">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin"/> : <CreditCard className="h-4 w-4"/>} {isPrivateSelected ? `Send to Cashier for Payment ${totalSelectedKobo>0 ? `(${naira(totalSelectedKobo)})` : ""}` : `Send to Cashier - ${selectedPatientObj?.payer_type?.toUpperCase()} ${selectedPatientObj?.hmo_enrollee_id || selectedPatientObj?.nhis_id || ""}`}
                  </Button>
                  <p className="text-[11px] text-muted-foreground text-center">Cashier will open patient visit after payment (private) or verification (NHIA/HMO)</p></>}
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Waiting at reception - Sent to Cashier ({atReception.length})</CardTitle></CardHeader>
            <CardContent>
              <ul className="divide-y rounded-lg border">
                {atReception.length===0 && <li className="p-4 text-sm text-muted-foreground">No patients waiting for cashier.</li>}
                {atReception.map((e)=>{
                  const p = patientOf(e.hospital_patient_id);
                  const isPrivate = (p?.payer_type || "").toLowerCase()==="private";
                  const inv = invoices.find(inv=>inv.encounter_id===e.id);
                  const isPaid = inv?.status==="paid" || (inv && inv.amount_paid_kobo>=inv.total_kobo && inv.total_kobo>0);
                  const needsPayment = isPrivate && !isPaid;
                  const o = p ? owingFor(p.id) : { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [] as Invoice[] };
                  return (
                    <li key={e.id} className={`p-3 text-sm space-y-2 ${o.owingKobo > 0 ? "bg-red-50 border-l-4 border-red-600" : ""}`}>
                      <div className="flex justify-between gap-2"><p className="font-medium">{p?.full_name} {o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} <span className="text-primary">{p?.hospital_file_number || p?.mrn}</span> <Badge>{p?.payer_type?.toUpperCase()}</Badge></p>{o.owingKobo > 0 && p && (<Button size="sm" type="button" onClick={() => goToCashier(p.id, p.full_name)} className="rounded-full px-3 font-bold bg-red-600 hover:bg-red-700 text-white text-[11px] whitespace-nowrap shrink-0">💳 Pay {naira(o.owingKobo)} → Cashier</Button>)}</div>
                      <p className="text-xs text-muted-foreground">{e.chief_complaint ?? "No complaint"} · {p?.phone}</p>
                      {(e as any).encounter_code && <p className="text-xs font-mono font-bold text-blue-700">Encounter Code: {(e as any).encounter_code}</p>}
                      {(p?.hmo_enrollee_id || p?.nhis_id) && <p className="text-xs font-bold text-blue-700">ID: {p.hmo_enrollee_id || p.nhis_id} · HMO: {p.hmo_name || p.hmo_provider || ""}</p>}
                      {o.owingKobo > 0 && (<p className="text-xs"><span className="font-black text-red-600">● OWING {naira(o.owingKobo)}</span><span className="text-red-500"> — {o.unpaidCount} unpaid invoice{o.unpaidCount > 1 ? "s" : ""} — Pay at Cashier</span></p>)}
                      {isPrivate && inv && <div className={`rounded-lg p-2 text-xs border ${isPaid ? "bg-blue-50 border-blue-100 text-[#0056D2]" : "bg-amber-50 border-amber-200 text-amber-800"}`}>{isPaid ? `✅ Paid ${naira(inv.total_kobo)} - Cashier opened visit - Ready for triage` : `⏳ With Cashier - Awaiting ${naira(inv.total_kobo)}`}</div>}
                      {!isPrivate && <div className="rounded-lg p-2 text-xs bg-blue-50 border text-blue-800">NHIA/HMO - ID {p?.hmo_enrollee_id || p?.nhis_id} - With Cashier for verification</div>}
                      {e.stage === "reception" ? (
                        <Button size="sm" type="button" disabled={!!needsPayment} className={`mt-2 w-full ${needsPayment ? "bg-slate-300 text-slate-500" : "bg-blue-600 hover:bg-[#0056D2] text-white"}`} onClick={()=>sendToTriage(e.id)}>{needsPayment ? "Cashier must mark Paid first" : "Send to triage - Vitals"}</Button>
                      ) : (
                        <div className="mt-2 rounded-lg bg-slate-100 p-2 text-xs text-center font-bold text-slate-600">Already in {e.stage.toUpperCase()} — Being attended to</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="billing" className="mt-6 space-y-4">
          <Card className="border-2 border-amber-300"><CardHeader><CardTitle className="text-sm">Cashier - Can Open Patient Visit - Mark Paid to make Triage Green</CardTitle></CardHeader><CardContent className="text-xs">Cashier sees all sent from reception here. Click Mark Paid for private. For NHIA/HMO verify ID then allow triage.{owingPatientCount > 0 && (<span className="block mt-2 font-bold text-red-600">● {owingPatientCount} patient{owingPatientCount > 1 ? "s" : ""} OWING total {naira(totalOwingAll)} — red amount = still to pay at Cashier.</span>)}</CardContent></Card>
          {invoices.filter(i=>atReception.some(e=>e.id===i.encounter_id)).map(inv=>{
            const enc = encounters.find(e=>e.id===inv.encounter_id); const p = enc ? patientOf(enc.hospital_patient_id) : null;
            const isPaid = inv.status==="paid" || inv.amount_paid_kobo>=inv.total_kobo;
            const bal = Math.max(0, inv.total_kobo - inv.amount_paid_kobo);
            const o = p ? owingFor(p.id) : { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [] as Invoice[] };
            return <Card key={inv.id} className={`${isPaid ? "border-blue-200" : "border-amber-300"} ${o.owingKobo > 0 ? "border-l-4 border-l-red-600" : ""}`}><CardHeader><CardTitle className="text-sm flex flex-col gap-1"><span>{p?.full_name} {o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} - {p?.hospital_file_number || p?.mrn} - {p?.payer_type?.toUpperCase()} - {naira(inv.total_kobo)} - {inv.status.toUpperCase()}</span>{(p?.hmo_enrollee_id || p?.nhis_id) && <span className="text-xs font-bold text-blue-700">HMO/NHIA ID: {p.hmo_enrollee_id || p.nhis_id} · {p.hmo_name || ""} {p.hmo_plan_type ? `· ${p.hmo_plan_type}` : ""}</span>}{!isPaid && bal > 0 && (<span className="text-sm font-black text-red-600">● OWING {naira(bal)} on this invoice {o.owingKobo > bal ? `— Total owing for patient: ${naira(o.owingKobo)}` : ""}</span>)}</CardTitle></CardHeader><CardContent className="flex justify-between items-center flex-wrap gap-2"><p className="text-xs">{enc?.chief_complaint || "No complaint"}</p><div className="flex gap-2">{o.owingKobo > 0 && p && (<Button size="sm" type="button" onClick={() => goToCashier(p.id, p.full_name)} className="rounded-full font-bold bg-red-600 hover:bg-red-700 text-white">💳 Pay {naira(o.owingKobo)} → Cashier</Button>)}<Button size="sm" type="button" disabled={isPaid} className={isPaid ? "bg-blue-600" : "bg-amber-600"} onClick={()=>markPaid(inv,"cash")}>{isPaid ? "✅ Paid - Visit Opened by Cashier" : `Mark Paid ${naira(inv.total_kobo)} - Open Visit`}</Button></div></CardContent></Card>
          })}
          {billing.map((e)=>{ const invoice = invoices.find((i)=>i.encounter_id===e.id); const p = patientOf(e.hospital_patient_id); const o = p ? owingFor(p.id) : { owingKobo: 0, unpaidCount: 0, unpaidInvoices: [] as Invoice[] }; return <Card key={e.id} className={o.owingKobo > 0 ? "border-l-4 border-l-red-600" : ""}><CardHeader><CardTitle className="flex gap-2 text-base flex-wrap items-center"><Receipt className="h-4 w-4" /> {p?.full_name} {o.owingKobo > 0 && (<span className="ml-1 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">● OWING <span className="text-white">{naira(o.owingKobo)}</span></span>)} · {p?.hospital_file_number || p?.mrn} {p?.hmo_enrollee_id ? `· HMO ID: ${p.hmo_enrollee_id}` : ""} {p?.nhis_id ? `· NHIA ID: ${p.nhis_id}` : ""} {invoice ? <Badge>{invoice.status}</Badge> : null}{o.owingKobo > 0 && (<span className="text-sm font-black text-red-600">● OWING {naira(o.owingKobo)}</span>)}</CardTitle></CardHeader><CardContent className="space-y-3">{!invoice ? <Button size="sm" type="button" onClick={()=>createInvoice(e.id)}>Open invoice</Button> : <><p className="text-sm">Total: <span className="font-semibold">{naira(invoice.total_kobo)}</span> - ID: {p?.hmo_enrollee_id || p?.nhis_id || "Private"}{invoice.status !== "paid" && (<span className="font-black text-red-600"> — OWING {naira(Math.max(0, invoice.total_kobo - invoice.amount_paid_kobo))}</span>)}</p><div className="flex gap-2 flex-wrap">{o.owingKobo > 0 && p && (<Button size="sm" type="button" onClick={() => goToCashier(p.id, p.full_name)} className="rounded-full font-bold bg-red-600 hover:bg-red-700 text-white">💳 Pay {naira(o.owingKobo)} → Cashier</Button>)}<Button size="sm" type="button" onClick={()=>markPaid(invoice,"cash")}>Mark Paid</Button></div></>}</CardContent></Card>; })}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
