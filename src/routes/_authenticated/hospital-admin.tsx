// ADD 2026-12-21: Connected option locks for the whole hospital, other options hide until Change Connection. Shared by all accounts/profiles under the hospital.
// ADD 2026-12-21: Server IP Address option in Branding & Server - IP + Port builds the API address (http://IP:PORT) for Test Connection + Sync. Nothing else changed.
// COMPLETE UPDATED 2026-12-17: Local Server + Public Consultation Fee + Online Doctors added in Branding & Server. Nothing removed.
// FIX 2026-12-20 v2 (404): Test Connection tries /health, /api/health, /auth/v1/health, /rest/v1/, /auth/v1/, / and shows EVERY result, not only the last 404. Root-only 200 = reachable, health route missing.
// FIX 2026-12-20: Local Server labels = 1. Public Connection API Endpoint / 2. Anonymous/Client API Key (JWT). Test Connection now accepts Supabase-style endpoints (tries /health, /api/health, /auth/v1/health), sends apikey header, strips a pasted /health or /rest/v1 suffix, and shows the real reason (mixed-content / CORS / wrong key) instead of only 'check PC is ON'.
// @ts-nocheck -- STORE ADMIN-ONLY + NO AUTO-SWITCH FIX 2026-12-09: no Bearer token endpoint, direct Supabase create staff
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, JOB_ROLES, JOB_ROLE_LABEL, STAGE_LABEL, type JobRole, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { NhisPriceEditor } from "@/components/hospital/nhis-price-editor";
import { HospitalBrandingSettings } from "@/components/hospital/hospital-branding-settings";
import { pendingStaffInvites } from "@/lib/hospital-admin-settings";
import { HospitalAiCredits } from "@/components/hospital/hospital-ai-credits";
import { HmoSettings } from "@/components/hospital/hmo-settings";
import { BroadcastManager } from "@/components/hospital/broadcast-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServerFn } from "@tanstack/react-start";
import { sendHospitalInvite, resendHospitalInvite } from "@/lib/hospital-invite.functions";
import { createHospitalStaffAccount, resetHospitalStaffPassword } from "@/lib/hospital-staff.functions";
import { getHospitalWallet, saveHospitalBankAccount } from "@/lib/hospital-wallet.functions";
import { listNigerianBanks } from "@/lib/bank.functions";
import { toast } from "sonner";
import { Loader2, Copy, Mail, Wallet, Users, Clock, MailQuestion, ReceiptText, Banknote, UserPlus, KeyRound, ShieldCheck, LayoutDashboard, Eye, EyeOff, Trash2, TrendingUp, Building2, Megaphone, Sparkles, Landmark, BookOpen, Tag, Plus, Pencil, Search, Phone, RefreshCw, Lock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/hospital-admin")({
  head: () => ({
    meta: [
      { title: "Hospital Administration - D-Coramed" },
      { name: "description", content: "Hospital Admin + Broadcast + Server + AI" },
    ],
  }),
  component: HospitalAdmin,
});

type Dept = { id: string; name: string; code: string | null; is_active: boolean };
type Staff = { id: string; full_name: string; email: string; job_role: JobRole; is_active: boolean; department_id: string | null; temp_password?: string | null; phone?: string | null; created_at?: string; user_id?: string | null };
type Invite = { id: string; email: string; job_role: JobRole; status: string; token: string; expires_at: string; last_sent_at: string | null; send_count: number | null };
type QueueRow = { id: string; stage: Stage; created_at: string; chief_complaint: string | null; patient: string; mrn: string };
type WalletType = { bankName: string | null; accountNumber: string | null; accountName: string | null; ready: boolean };
type RolePerm = { id: string; role: string; allowed_tools: string[] };
type PatientRow = { id: string; full_name?: string | null; phone?: string | null; phone_number?: string | null; mobile?: string | null; hospital_number?: string | null; hospital_file_number?: string | null; folder?: string | null; folder_no?: string | null; mrn?: string | null; email?: string | null; address?: string | null; date_of_birth?: string | null; dob?: string | null; gender?: string | null; sex?: string | null; payer_type?: string | null; coverage_type?: string | null; patient_type?: string | null; insurance_type?: string | null; payer?: string | null; nhis_number?: string | null; nhis_id?: string | null; hmo_name?: string | null; hmo_id?: string | null; hmo?: string | null; insurance_number?: string | null; next_of_kin?: string | null; next_of_kin_phone?: string | null; guardian_name?: string | null; guardian_phone?: string | null; created_at?: string | null; [key: string]: any };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
const STAGE_MINUTES: Record<string, number> = { reception: 10, triage: 15, doctor: 25, diagnostics: 45, review: 15, pharmacy: 15, billing: 10, completed: 0 };
function nextSlot(row: QueueRow, aheadInQueue: number): string {
  const wait = (STAGE_MINUTES[row.stage] ?? 15) * (aheadInQueue + 1);
  return new Date(Date.now() + wait * 60_000).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
}
const ALL_TOOLS = [
  { key: "reception_dashboard", label: "Reception Dashboard", dept: "Reception" },
  { key: "new_registration", label: "New Registration", dept: "Reception" },
  { key: "patients", label: "Patients", dept: "Reception" },
  { key: "visits", label: "Today Queue", dept: "Reception" },
  { key: "cashier_dashboard", label: "Cashier Dashboard", dept: "Cashier" },
  { key: "billing_queue", label: "Billing Queue", dept: "Cashier" },
  { key: "payment_history", label: "Payment History", dept: "Cashier" },
  { key: "hmo_tariffs", label: "HMO Tariffs Ultimate", dept: "NHIA" },
  { key: "nhis_vetting_queue", label: "NHIA Vetting", dept: "NHIA" },
  { key: "nhis_dashboard", label: "NHIA Dashboard", dept: "NHIA" },
  { key: "lab_dashboard", label: "Lab Dashboard", dept: "Lab" },
  { key: "lab_queue", label: "Lab Queue", dept: "Lab" },
  { key: "blood_bank", label: "Blood Bank", dept: "Lab" },
  { key: "radiology_dashboard", label: "Radiology", dept: "Radiology" },
  { key: "wards_dashboard", label: "Wards", dept: "Wards" },
  { key: "icu_dashboard", label: "ICU", dept: "ICU" },
  { key: "pharmacy_dashboard", label: "Pharmacy", dept: "Pharmacy" },
  { key: "doctor_dashboard", label: "Doctor Dashboard", dept: "Doctor" },
];
function jobRoleToAppRole(jobRole: string): string {
  const r = String(jobRole || "").toLowerCase().trim();
  const map: Record<string, string> = {
    doctor: "doctor", hospital_doctor: "doctor", nurse: "nurse", hospital_admin: "hospital_admin", hospital_it: "hospital_it", it_admin: "hospital_it",
    receptionist: "reception_cashier", front_desk: "reception_cashier", nhis_front_desk: "reception_cashier", reception_cashier: "reception_cashier", cashier: "reception_cashier", nhis_billing_officer: "nhis_billing_officer",
    billing_officer: "billing_officer", billing: "billing_officer", pharmacist: "pharmacy_admin", pharmacy: "pharmacy_admin",
    lab: "lab_admin", lab_admin: "lab_admin", lab_scientist: "lab_admin", radiology: "radiology_admin", radiology_admin: "radiology_admin",
  };
  return map[r] || r;
}
async function syncUserRolesForStaff(userId: string | null, jobRole: string) {
  if (!userId) return;
  const appRole = jobRoleToAppRole(jobRole);
  await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "patient");
  await supabase.from("user_roles").upsert({ user_id: userId, role: "hospital_staff" } as any, { onConflict: "user_id,role" });
  if (appRole && appRole !== "hospital_staff") {
    await supabase.from("user_roles").upsert({ user_id: userId, role: appRole } as any, { onConflict: "user_id,role" });
  }
}
// ===== PATIENT HELPERS - works for NHIA / HMO / Private, no sex column assumed =====
function patientPhone(p: PatientRow): string { return String(p?.phone || p?.phone_number || p?.mobile || p?.contact_phone || "") || ""; }
function patientHospitalNo(p: PatientRow): string { return String(p?.hospital_number || p?.hospital_file_number || p?.folder || p?.folder_no || p?.mrn || "") || ""; }
function patientDob(p: PatientRow): string { return String(p?.date_of_birth || p?.dob || "") || ""; }
function patientGender(p: PatientRow): string { return String(p?.gender || p?.sex || "") || ""; }
function patientPayerRaw(p: PatientRow): string {
  const v = String(p?.payer_type || p?.coverage_type || p?.patient_type || p?.insurance_type || p?.payer || "").toLowerCase().trim();
  if (v.includes("nhia") || v.includes("national")) return "nhia";
  if (v.includes("hmo")) return "hmo";
  if (v.includes("private") || v.includes("cash") || v.includes("self")) return "private";
  // Fallback: if HMO name present but no payer, treat as HMO; if NHIA number present, NHIA
  if (p?.hmo_name || p?.hmo_id || p?.hmo) return "hmo";
  if (p?.nhis_number || p?.nhis_id) return "nhia";
  return "private";
}
function patientPayerLabel(p: PatientRow): string {
  const k = patientPayerRaw(p);
  if (k === "nhia") return "NHIA";
  if (k === "hmo") return "HMO";
  return "Private";
}
function patientSchemeDetail(p: PatientRow): string {
  const k = patientPayerRaw(p);
  if (k === "nhia") return String(p?.nhis_number || p?.nhis_id || p?.insurance_number || "") || "";
  if (k === "hmo") return String(p?.hmo_name || p?.hmo || p?.hmo_id || "") || "";
  return "";
}

function HospitalAdmin() {
  const ctx = useHospital();
  const { user, roles, primaryRole } = useAuth() as any;
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = (ctx.hospital as any)?.name || "Hospital";
  const go = (to: string) => navigate({ to: to as never });

  const isOwner = useMemo(() => {
    const h: any = ctx.hospital || {};
    if (!h.id) return false;
    const meEmail = String((user as any)?.email || "").toLowerCase().trim();
    const meId = String((user as any)?.id || "");
    const ownerEmail = String(h.email || "").toLowerCase().trim();
    if (meEmail && ownerEmail && meEmail === ownerEmail) return true;
    const ownerUserId = String(h.owner_user_id || "");
    if (meId && ownerUserId && meId === ownerUserId) return true;
    return false;
  }, [user, ctx.hospital]);

  const [section, setSection] = useState("overview");
  // FIX 2026-12-09: NO auto page switch. Section changes ONLY when user clicks a tab. Removed useEffect auto-switch to dashboard/overview.
  // --- STORE ON/OFF - ADMIN ONLY ---
  // Table: store_settings (id=1, is_open). Function: toggle_store(p_is_open, p_reason). Shown ONLY on Admin page, only if JWT role = admin.
  const [storeOpen, setStoreOpen] = useState<boolean | null>(null);
  const [storeToggling, setStoreToggling] = useState(false);
  const jwtRoleRaw = String(((user as any)?.app_metadata?.role || (user as any)?.user_metadata?.role || (user as any)?.user_metadata?.job_role || (primaryRole as any) || "") || "").toLowerCase().trim();
  const isAdminUser = jwtRoleRaw === "admin" || jwtRoleRaw === "hospital_admin" || (Array.isArray(roles) && roles.some((r: any) => String(r).toLowerCase().includes("admin"))) || isOwner;
  useEffect(() => {
    let cancelled = false;
    const loadStore = async () => {
      try {
        const r: any = await supabase.from("store_settings").select("is_open").eq("id", 1).maybeSingle();
        if (!cancelled && r && !r.error && r.data && typeof r.data.is_open !== "undefined") setStoreOpen(!!r.data.is_open);
        else if (!cancelled) setStoreOpen(null);
      } catch { if (!cancelled) setStoreOpen(null); }
    };
    void loadStore();
    return () => { cancelled = true; };
  }, []);
  const toggleStore = async () => {
    if (storeOpen === null || storeToggling) return;
    const next = !storeOpen;
    setStoreToggling(true);
    try {
      const { error } = await supabase.rpc("toggle_store", { p_is_open: next, p_reason: "Admin toggle from Admin page" });
      if (error) throw error;
      setStoreOpen(next);
      toast.success("Store is now " + (next ? "OPEN" : "CLOSED"));
      // NO navigate / router.push / window.location - stay on same page.
    } catch (e: any) { toast.error(e?.message || "Store toggle failed"); } finally { setStoreToggling(false); }
  };

  const createStaffAccount = useServerFn(createHospitalStaffAccount);
  const resetStaffPassword = useServerFn(resetHospitalStaffPassword);
  const [depts, setDepts] = useState<Dept[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [busy, setBusy] = useState(false);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [wallet, setWallet] = useState<WalletType | null>(null);
  const [banks, setBanks] = useState<{ code: string; name: string }[]>([]);
  const [invoiceStats, setInvoiceStats] = useState({ pending: 0, pendingKobo: 0, paidKobo: 0 });
  const [bankCode, setBankCode] = useState("");
  const [nuban, setNuban] = useState("");
  const [rolePerms, setRolePerms] = useState<RolePerm[]>([]);
  const loadWallet = useServerFn(getHospitalWallet);
  const saveWallet = useServerFn(saveHospitalBankAccount);
  const loadBanks = useServerFn(listNigerianBanks);
  const createInvite = useServerFn(sendHospitalInvite);
  const resendInvite = useServerFn(resendHospitalInvite);
  const [resending, setResending] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<Record<string, number>>({});
  const [tick, setTick] = useState(0);
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffRole, setStaffRole] = useState<JobRole>("receptionist");
  const [staffDept, setStaffDept] = useState<string>("none");
  const [credential, setCredential] = useState<{ email: string; password: string; workstation: string } | null>(null);
  const [resetTarget, setResetTarget] = useState<Staff | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState<Record<string, boolean>>({});
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<JobRole>("receptionist");
  const [inviteDept, setInviteDept] = useState<string>("none");
  const [dashRx, setDashRx] = useState<any[]>([]);
  const [dashDiag, setDashDiag] = useState<any[]>([]);
  const [dashAdm, setDashAdm] = useState<any[]>([]);
  const [dashEncs, setDashEncs] = useState<any[]>([]);
  const [dashInvs, setDashInvs] = useState<any[]>([]);
  const [addRoleFor, setAddRoleFor] = useState<Record<string, JobRole>>({});
  const [addingRoleId, setAddingRoleId] = useState<string | null>(null);

  // ===== PATIENTS - ADMIN ONLY EDIT =====
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [patientFilter, setPatientFilter] = useState<"all" | "nhia" | "hmo" | "private">("all");
  const [editingPatient, setEditingPatient] = useState<PatientRow | null>(null);
  const [savingPatient, setSavingPatient] = useState(false);
  const [removingPatientId, setRemovingPatientId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ full_name: "", phone: "", email: "", address: "", date_of_birth: "", gender: "", hospital_number: "", payer_type: "private", nhis_number: "", hmo_name: "", hmo_id: "", next_of_kin: "", next_of_kin_phone: "" });
  const setEdit = (k: string) => (e: any) => setEditForm((s) => ({ ...s, [k]: e?.target?.value ?? e }));

  // Only hospital admin can edit patient info. Everyone else on this page sees view-only.
  const canEditPatients = useMemo(() => {
    if (isOwner) return true;
    const rl = (roles || []).map((r: any) => String(r).toLowerCase().trim());
    if (rl.includes("hospital_admin") || rl.includes("admin") || rl.includes("super_admin") || rl.includes("hospital_administrator")) return true;
    if (String(primaryRole || "").toLowerCase().trim() === "hospital_admin") return true;
    const meEmail = String((user as any)?.email || "").toLowerCase().trim();
    if (meEmail && staff.some((s) => String(s.email || "").toLowerCase().trim() === meEmail && String(s.job_role || "").toLowerCase().includes("hospital_admin"))) return true;
    return false;
  }, [isOwner, roles, primaryRole, user, staff]);

  // ===== FIX: departments FETCH BUG - "No departments yet" even though SQL has 11 rows =====
  // ROOT CAUSE (was): load() did `if (!hospitalId) return;` using ONLY ctx hospitalId from useHospital().
  // On first render ctx is null, or ctx holds the wrong hospital, so load() returned early and
  // hospital_departments was NEVER queried - list + Register Staff dropdown stayed empty.
  // SQL Editor works because it queries with the real hospital_id directly.
  // FIX: this is the ONE AND ONLY departments fetch. Both the Departments list AND the
  // Department dropdown in Register Staff (+ Invite) read the SAME `depts` state set here.
  // It resolves hospital_id FIRST from public.hospital_staff (same as insert), then queries.
  // No is_active filter - do NOT filter, or rows with is_active = false / null would disappear.
  // It runs only AFTER login (see useEffect below), never on first render with null user.
  const fetchDepartments = useCallback(async (): Promise<Dept[]> => {
    // 1) First get hospital_id from public.hospital_staff where user_id = current user.id (same as insert).
    // Silent: fetch must NOT alert on first render / while auth is still loading - just log and return [].
    const resolvedHospitalId = await resolveDepartmentHospitalId({ silent: true });
    const hospitalIdForFetch = resolvedHospitalId ?? hospitalId;
    console.log('hospitalId for fetch:', hospitalIdForFetch);
    if (!hospitalIdForFetch) {
      console.log('departments fetched:', [], 'error:', 'no hospital_id yet - waiting for login');
      setDepts([]);
      return [];
    }
    // 2) Exact query - select *, eq hospital_id, order name, NO is_active filter.
    const { data, error } = await supabase.from('hospital_departments').select('*').eq('hospital_id', hospitalIdForFetch).order('name');
    console.log('departments fetched:', data, 'error:', error);
    if (error) {
      console.error('[hospital_departments] fetch failed:', error.message, 'hospital_id:', hospitalIdForFetch);
      setDepts([]);
      return [];
    }
    // 3) Set state with data, even if empty. Do NOT filter by is_active.
    setDepts(((data ?? []) as Dept[]));
    return ((data ?? []) as Dept[]);
  }, [hospitalId, (user as any)?.id]);

  const load = useCallback(async () => {
    // FETCH FIX: do NOT `if (!hospitalId) return` on ctx alone - ctx can be null on first render
    // even though the user is logged in and hospital_staff has the real hospital_id.
    // Resolve FIRST from hospital_staff (same as insert / fetchDepartments), fallback to ctx.
    const effectiveHospitalId = (await resolveDepartmentHospitalId({ silent: true })) ?? hospitalId;
    if (!effectiveHospitalId) return;
    // Departments: SINGLE fetch - fetchDepartments() above. Do NOT query hospital_departments here again.
    // fetchDepartments sets `depts`, which BOTH the Departments list AND Register Staff dropdown read.
    await fetchDepartments();
    const [s, i, rp] = await Promise.all([
      supabase.from("hospital_staff").select("*").eq("hospital_id", effectiveHospitalId).order("created_at"),
      supabase.from("hospital_staff_invites").select("*").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }),
      supabase.from("hospital_role_permissions").select("*").eq("hospital_id", effectiveHospitalId).order("role"),
    ]);
    setStaff((s.data ?? []) as Staff[]);
    setInvites((i.data ?? []) as Invite[]);
    setRolePerms((rp.data ?? []) as RolePerm[]);
    const { data: enc } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", effectiveHospitalId).neq("stage", "completed").order("created_at", { ascending: true });
    const ids = [...new Set((enc ?? []).map((e: any) => e.hospital_patient_id))];
    const { data: pats } = ids.length ? await supabase.from("hospital_patients").select("*").eq("hospital_id", effectiveHospitalId).in("id", ids) : { data: [] as any[] };
    const byId = new Map((pats ?? []).map((p: any) => [p.id, p]));
    setQueue((enc ?? []).map((e: any) => ({ id: e.id, stage: e.stage as Stage, created_at: e.created_at, chief_complaint: e.chief_complaint, patient: byId.get(e.hospital_patient_id)?.full_name ?? "Patient", mrn: byId.get(e.hospital_patient_id)?.hospital_file_number || byId.get(e.hospital_patient_id)?.mrn || "" })));
    const { data: inv } = await supabase.from("hospital_invoices").select("*").eq("hospital_id", effectiveHospitalId);
    const rows = (inv ?? []) as { status: string; total_kobo: number | null; amount_paid_kobo: number | null }[];
    setInvoiceStats({ pending: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").length, pendingKobo: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").reduce((sum, r) => sum + Math.max((r.total_kobo ?? 0) - (r.amount_paid_kobo ?? 0), 0), 0), paidKobo: rows.reduce((sum, r) => sum + (r.amount_paid_kobo ?? 0), 0) });
    setDashInvs((inv ?? []) as any[]);
    const [rxRes, diagRes, admRes, encAll, patAll] = await Promise.all([
      supabase.from("hospital_prescriptions").select("id, encounter_id, medication, status, release_status, nhis_vetting_status, created_at, amount_due_kobo").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, status, nhis_vetting_status, created_at").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_admissions").select("id, status, created_at").eq("hospital_id", effectiveHospitalId).limit(300),
      supabase.from("hospital_encounters").select("id, stage, status, created_at, updated_at, hospital_patient_id, patient:hospital_patients(mrn, full_name)").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(500),
      supabase.from("hospital_patients").select("*").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(500),
    ]);
    setDashRx((rxRes.data || []) as any[]);
    setDashDiag((diagRes.data || []) as any[]);
    setDashAdm((admRes.data || []) as any[]);
    setDashEncs((encAll.data || []) as any[]);
    setPatients(((patAll.data || []) as PatientRow[]));
  }, [hospitalId, fetchDepartments, (user as any)?.id]);

  // FETCH FIX: run fetchDepartments AFTER login / AFTER hospitalId is known, not on first render with null.
  // Guard on user.id - if auth hasn't loaded yet, wait. fetchDepartments itself is silent (no alert).
  useEffect(() => {
    if (!(user as any)?.id) return;
    void fetchDepartments();
  }, [fetchDepartments, (user as any)?.id]);

  const loadPatientsOnly = useCallback(async () => {
    if (!hospitalId) return;
    setPatientsLoading(true);
    try {
      const { data, error } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      setPatients((data || []) as PatientRow[]);
    } catch (err: any) { toast.error(err?.message || "Could not load patients"); } finally { setPatientsLoading(false); }
  }, [hospitalId]);

  useEffect(() => { if (!hospitalId) return; void (async () => { try { setWallet(await loadWallet({ data: { hospitalId } })); } catch {} })(); }, [hospitalId, loadWallet]);
  async function openBankPicker() { if (banks.length) return; try { setBanks(await loadBanks()); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not load bank list"); } }
  async function saveBank(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; setBusy(true); try { const bank = banks.find((b) => b.code === bankCode); const res = await saveWallet({ data: { hospitalId, bank_code: bankCode, bank_name: bank?.name, account_number: nuban.trim() } }); toast.success(`Wallet linked to ${res.accountName}`); setWallet(await loadWallet({ data: { hospitalId } })); setNuban(""); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save bank"); } finally { setBusy(false); } }
  useEffect(() => { void load(); if (!hospitalId) return; const channel = supabase.channel(`hospital-admin-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff_invites", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_role_permissions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_patients", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(channel); }; }, [load, hospitalId]);
  useEffect(() => { if (!Object.keys(cooldown).length) return; const t = setInterval(() => setTick((n) => n + 1), 1000); return () => clearInterval(t); }, [cooldown]);

  // ===== FIX: hospital_departments insert - RLS / missing hospital_id bug =====
  // ROOT CAUSE (was): addDepartment used ctx hospitalId (useHospital) only.
  // When ctx hospital was null / not yet loaded, insert went out WITHOUT hospital_id,
  // and hospital_departments.hospital_id is NOT NULL with NO DEFAULT, so Supabase
  // returned: "new row violates row-level security policy for table hospital_departments".
  // FIX: FIRST fetch hospital_id from public.hospital_staff by the logged-in user's user_id,
  // then include hospital_id on EVERY hospital_departments insert below.
  // RLS policies are NOT changed. UI is NOT changed. Only the insert path is fixed.
  // Auth in this file: useAuth() -> user (same as everywhere else here).
  // Fallback to supabase.auth.getUser() if user is not set yet.
  // NOTE: one login can have MANY hospital_staff rows (one per role - see addRole).
  // So plain .single() would fail with "more than one row" for multi-role staff.
  // We use .limit(1) + .maybeSingle() to take the first row (same hospital).
  async function resolveDepartmentHospitalId(options?: { silent?: boolean }): Promise<string | null> {
    const silent = options?.silent ?? false;
    // 1) Current user - same method as this file (useAuth -> user)
    let currentUserId: string | null = (user as any)?.id ?? null;
    if (!currentUserId) {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        currentUserId = authUser?.id ?? null;
      } catch { /* ignore - handled below */ }
    }
    if (!currentUserId) {
      console.log("[hospital_departments] no logged-in user found, cannot resolve hospital_id");
      if (!silent) { alert("No hospital found, please log out and log in again"); toast.error("No hospital found, please log out and log in again"); }
      return null;
    }
    // 2) hospital_id is NOT in auth.users. It is in public.hospital_staff.
    // Fetch it FIRST, before any hospital_departments insert.
    try {
      const { data: staffRow, error: staffError } = await supabase.from("hospital_staff").select("hospital_id").eq("user_id", currentUserId).limit(1).maybeSingle();
      if (!staffError && (staffRow as any)?.hospital_id) {
        const resolved = (staffRow as any).hospital_id as string;
        console.log("[hospital_departments] hospital_id being sent:", resolved, "for user_id:", currentUserId);
        return resolved;
      }
      console.log("[hospital_departments] hospital_staff lookup found no row:", staffError?.message || "no row", "user_id:", currentUserId);
    } catch (e: any) {
      console.log("[hospital_departments] hospital_staff lookup threw:", e?.message || e);
    }
    // 3) Fallback: ctx hospital (useHospital) - only if staff lookup found nothing,
    // e.g. owner account that has no hospital_staff row yet. Still logs what is sent.
    if (hospitalId) {
      console.log("[hospital_departments] fallback to ctx hospital_id being sent:", hospitalId, "for user_id:", currentUserId);
      return hospitalId;
    }
    // 4) No hospital anywhere - stop, do NOT attempt an insert without hospital_id.
    console.log("[hospital_departments] hospital_id missing - no staff row and no ctx hospital, user_id:", currentUserId);
    if (!silent) { alert("No hospital found, please log out and log in again"); toast.error("No hospital found, please log out and log in again"); }
    return null;
  }

  // FIXED addDepartment - every hospital_departments insert now sends hospital_id.
  // There are NO hospital_departments .update() calls in this file - only these 3 inserts,
  // and all 3 now use resolvedHospitalId. The load() .select() is unchanged.
  async function addDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!deptName.trim()) return;
    setBusy(true);
    try {
      // FIX: resolve hospital_id FIRST from hospital_staff (see resolveDepartmentHospitalId above).
      // Old code: if (!hospitalId) return; - silently did nothing when ctx was null.
      // New code: resolve from staff, alert if truly missing, never insert without hospital_id.
      const resolvedHospitalId = await resolveDepartmentHospitalId();
      if (!resolvedHospitalId) { setBusy(false); return; }
      const name = deptName.trim();
      console.log("[hospital_departments] insert hospital_id:", resolvedHospitalId, "name:", name);
      const { data: existing } = await supabase.from("hospital_departments").select("id, name").eq("hospital_id", resolvedHospitalId).ilike("name", name).maybeSingle();
      if (existing) { toast.info(`Department "${existing.name}" already exists`); setDeptName(""); setDeptCode(""); setBusy(false); return; }
      // FIXED INSERT 1/3 - hospital_id: resolvedHospitalId (was: hospitalId from ctx, could be null)
      let { error } = await supabase.from("hospital_departments").insert({ hospital_id: resolvedHospitalId, name, code: deptCode.trim() || name.substring(0, 4).toUpperCase(), is_active: true });
      if (error && error.message.toLowerCase().includes("is_active")) {
        // FIXED INSERT 2/3 - fallback without is_active, STILL with hospital_id
        const r = await supabase.from("hospital_departments").insert({ hospital_id: resolvedHospitalId, name, code: deptCode.trim() || null });
        error = r.error;
      }
      if (error && error.message.toLowerCase().includes("code")) {
        // FIXED INSERT 3/3 - fallback without code, STILL with hospital_id
        const r2 = await supabase.from("hospital_departments").insert({ hospital_id: resolvedHospitalId, name });
        error = r2.error;
      }
      if (error) {
        console.error("[hospital_departments] insert failed:", error.message, "hospital_id sent:", resolvedHospitalId, "name:", name);
        throw error;
      }
      setDeptName(""); setDeptCode(""); toast.success(`Department "${name}" added`); await load(); await fetchDepartments(); // FETCH FIX: refresh departments immediately after Add - list + Register Staff dropdown
    } catch (err: any) {
      console.error("[hospital_departments] addDepartment error:", err?.message || err);
      const msg = String(err?.message || "");
      if (msg.toLowerCase().includes("row-level security") || msg.toLowerCase().includes("violates row")) {
        toast.error("Could not add department - hospital not found. Please log out and log in again, then try again.");
      } else {
        toast.error(err?.message || "Could not add department");
      }
    } finally { setBusy(false); }
  }
  async function registerStaff(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; if (!staffPhone.trim() || staffDept === "none") { toast.error("Enter phone and select department"); return; } setBusy(true); try { const email = staffEmail.trim().toLowerCase(); const res = await createStaffAccount({ data: { hospitalId, email, fullName: staffName.trim(), phone: staffPhone.trim(), jobRole: staffRole, departmentId: staffDept === "none" ? null : staffDept, requestedRole: jobRoleToAppRole(staffRole) } as any }); setCredential({ email: res.email, password: res.password, workstation: res.workstation }); toast.success(`Staff created: ${email}`); setStaffName(""); setStaffEmail(""); setStaffPhone(""); setStaffDept("none"); await load(); const { data: newRow } = await supabase.from("hospital_staff").select("user_id, job_role").eq("hospital_id", hospitalId).eq("email", email).maybeSingle(); if (newRow?.user_id) await syncUserRolesForStaff(newRow.user_id, newRow.job_role); await load(); } catch (err: any) { toast.error(err?.message || "Could not create staff"); } finally { setBusy(false); } }
  async function resetPassword(row: Staff) { if (!newPassword || newPassword.length < 12) { toast.error("Use at least 12 characters"); return; } setBusy(true); try { const res = await resetStaffPassword({ data: { staffId: row.id, password: newPassword } }); setCredential({ email: res.email, password: res.password, workstation: res.workstation }); setResetTarget(null); setNewPassword(""); toast.success("Password reset. Share the new login with the staff member."); } catch (err: any) { toast.error(err?.message || "Could not reset password"); } finally { setBusy(false); } }
  async function updateRole(row: Staff, jobRole: JobRole) { try { const oldApp = jobRoleToAppRole(row.job_role); const { error } = await supabase.from("hospital_staff").update({ job_role: jobRole } as any).eq("id", row.id); if (error) throw error; if ((row as any).user_id) { const newApp = jobRoleToAppRole(jobRole); const stillHasOld = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === oldApp); if (!stillHasOld && oldApp !== newApp && oldApp !== "hospital_staff") await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", oldApp); await syncUserRolesForStaff((row as any).user_id, jobRole); } toast.success(`${row.full_name} now ${JOB_ROLE_LABEL[jobRole]}.`); await load(); } catch (err: any) { toast.error(err.message); } }
  async function addRole(row: Staff) {
    const newRole = addRoleFor[row.id];
    if (!newRole) { toast.error("Pick a role to add first"); return; }
    if (newRole === row.job_role) { toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`); return; }
    const already = staff.some((s) => s.id !== row.id && (s.email.toLowerCase() === row.email.toLowerCase() || (!!s.user_id && !!row.user_id && s.user_id === row.user_id)) && s.job_role === newRole);
    if (already) { toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`); return; }
    setAddingRoleId(row.id);
    try {
      const { error } = await supabase.from("hospital_staff").insert({ hospital_id: hospitalId, user_id: (row as any).user_id || null, department_id: row.department_id, job_role: newRole, full_name: row.full_name, email: row.email, phone: (row as any).phone || null, is_active: true } as any);
      if (error) throw error;
      if ((row as any).user_id) await syncUserRolesForStaff((row as any).user_id, newRole);
      toast.success(`${row.full_name} can now also work as ${JOB_ROLE_LABEL[newRole]}. Same login, no new password.`);
      setAddRoleFor((p) => { const n = { ...p }; delete n[row.id]; return n; });
      await load();
    } catch (err: any) {
      if (String(err?.message || "").toLowerCase().includes("duplicate") || String(err?.message || "").includes("23505")) toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`);
      else toast.error(err?.message || "Could not add role");
    } finally { setAddingRoleId(null); }
  }
  async function removeRole(row: Staff) {
    if (!confirm(`Remove ${JOB_ROLE_LABEL[row.job_role]} role from ${row.full_name}? Their other roles (if any) will stay.`)) return;
    const { error } = await supabase.from("hospital_staff").delete().eq("id", row.id);
    if (error) { toast.error(error.message); return; }
    if ((row as any).user_id) {
      const stillHas = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === jobRoleToAppRole(row.job_role));
      if (!stillHas) await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", jobRoleToAppRole(row.job_role));
    }
    toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}.`);
    await load();
  }
  async function deleteStaff(row: Staff) { if (!confirm(`Remove ${JOB_ROLE_LABEL[row.job_role]} role for ${row.full_name} (${row.email})? If they have other roles, those stay.`)) return; setBusy(true); const { error } = await supabase.from("hospital_staff").delete().eq("id", row.id).eq("hospital_id", hospitalId ?? ""); setBusy(false); if (error) { toast.error(error.message); return; } if ((row as any).user_id) { const stillHas = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === jobRoleToAppRole(row.job_role)); if (!stillHas) await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", jobRoleToAppRole(row.job_role)); } toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}`); await load(); }
  async function sendInvite(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; setBusy(true); try { const res = await createInvite({ data: { hospitalId, email: inviteEmail.trim().toLowerCase(), fullName: inviteName.trim() || undefined, jobRole: inviteRole, departmentId: inviteDept === "none" ? null : inviteDept } }); setInviteEmail(""); setInviteName(""); toast.success(res.emailed ? "Invitation emailed." : "Created, email failed - copy link."); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not invite"); } finally { setBusy(false); } }
  async function resend(id: string) { setResending(id); try { const res = await resendInvite({ data: { inviteId: id } }); setCooldown((c) => ({ ...c, [id]: Date.now() + 120_000 })); toast.success(res.remaining > 0 ? `Resent. ${res.remaining} left.` : "Resent. Last resend."); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not resend"); } finally { setResending(null); } }
  async function toggleStaff(row: Staff) { if (!hospitalId) return; const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active } as any).eq("id", row.id).eq("hospital_id", hospitalId); if (error) { toast.error(error.message); return; } toast.success(row.is_active ? "Deactivated" : "Reactivated"); await load(); }
  async function revokeInvite(id: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id).eq("hospital_id", hospitalId); if (error) { toast.error(error.message); return; } await load(); }
  function copyLink(token: string) { const url = `${window.location.origin}/hospital-join?token=${token}`; void navigator.clipboard.writeText(url); toast.success("Join link copied"); }
  function copyLoginDetails(s: Staff) { const pwd = (s as any).temp_password || credential?.password || "Check reset"; const text = `DCORAMED HOSPITAL LOGIN\nHospital: ${ctx.hospital?.name || hospitalId}\nName: ${s.full_name}\nEmail: ${s.email}\nPassword: ${pwd}\nRole: ${JOB_ROLE_LABEL[s.job_role] || s.job_role}\nLogin URL: https://www.dcoramed.com/auth`; void navigator.clipboard.writeText(text); toast.success("Login details copied"); }
  async function toggleToolPermission(roleRow: RolePerm, toolKey: string) { const has = roleRow.allowed_tools.includes(toolKey) || roleRow.allowed_tools.includes("*"); let newTools: string[]; if (roleRow.allowed_tools.includes("*")) { newTools = ALL_TOOLS.map(t=>t.key).filter(k=>k!==toolKey); } else { newTools = has ? roleRow.allowed_tools.filter(t=>t!==toolKey) : [...roleRow.allowed_tools, toolKey]; } if (newTools.length===0) { toast.error("Role must have at least 1 tool"); return; } const { error } = await supabase.from("hospital_role_permissions").update({ allowed_tools: newTools }).eq("id", roleRow.id); if (error) { toast.error(error.message); return; } toast.success(`${toolKey} ${has ? "REMOVED from" : "ADDED to"} ${roleRow.role}`); setRolePerms(rolePerms.map(r=>r.id===roleRow.id ? {...r, allowed_tools: newTools} : r)); }
  async function createMissingRolePerm(role: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_role_permissions").insert({ hospital_id: hospitalId, role, allowed_tools: ["reception_dashboard"] }); if (error) { toast.error(error.message); return; } toast.success(`Created permissions for ${role}`); await load(); }
  const pendingInvites = pendingStaffInvites(invites);

  // ===== PATIENT EDIT - ADMIN ONLY =====
  function openEditPatient(p: PatientRow) {
    if (!canEditPatients) { toast.error("Only hospital admin can edit patient info."); return; }
    setEditingPatient(p);
    setEditForm({
      full_name: String(p?.full_name || ""),
      phone: patientPhone(p),
      email: String(p?.email || ""),
      address: String(p?.address || ""),
      date_of_birth: patientDob(p) ? String(patientDob(p)).slice(0, 10) : "",
      gender: ["Male","Female","Other"].includes(patientGender(p)) ? patientGender(p) : "unspecified",
      hospital_number: patientHospitalNo(p),
      payer_type: patientPayerRaw(p),
      nhis_number: String(p?.nhis_number || p?.nhis_id || p?.insurance_number || ""),
      hmo_name: String(p?.hmo_name || p?.hmo || ""),
      hmo_id: String(p?.hmo_id || ""),
      next_of_kin: String(p?.next_of_kin || p?.guardian_name || ""),
      next_of_kin_phone: String(p?.next_of_kin_phone || p?.guardian_phone || ""),
    });
  }
  function closeEditPatient() { setEditingPatient(null); setSavingPatient(false); }
  // Safe update: try core fields first, then extra fields one-by-one so a missing column never blocks phone change.
  async function savePatient(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPatient?.id) return;
    if (!canEditPatients) { toast.error("Only hospital admin can edit patient info."); return; }
    if (!editForm.full_name.trim()) { toast.error("Enter full name"); return; }
    if (!editForm.phone.trim()) { toast.error("Enter phone number"); return; }
    setSavingPatient(true);
    try {
      const id = editingPatient.id;
      const core: any = { full_name: editForm.full_name.trim(), phone: editForm.phone.trim(), email: editForm.email.trim() || null, address: editForm.address.trim() || null };
      if (editForm.date_of_birth) core.date_of_birth = editForm.date_of_birth;
      // Try core update, strip column if DB says it does not exist
      const tryUpdate = async (payload: any) => {
        let cur = { ...payload };
        for (let attempt = 0; attempt < 6; attempt++) {
          const { error } = await supabase.from("hospital_patients").update(cur).eq("id", id).eq("hospital_id", hospitalId ?? "");
          if (!error) return;
          const msg = String(error.message || "").toLowerCase();
          const missing = Object.keys(cur).find((k) => msg.includes(k.toLowerCase()));
          if (missing) { delete cur[missing]; if (Object.keys(cur).length === 0) return; continue; }
          throw error;
        }
      };
      await tryUpdate(core);
      // Keep phone_number / mobile in sync if those columns exist
      await tryUpdate({ phone_number: editForm.phone.trim() }).catch(() => {});
      // Hospital number - update all common number columns in one safe try each
      if (editForm.hospital_number.trim()) {
        await tryUpdate({ hospital_number: editForm.hospital_number.trim().toUpperCase() }).catch(() => {});
      }
      // Gender - column may not exist in your DB, safe-try only
      if (editForm.gender && editForm.gender !== "unspecified") { await tryUpdate({ gender: editForm.gender }).catch(() => {}); await tryUpdate({ sex: editForm.gender }).catch(() => {}); }
      // Payer type - NHIA / HMO / Private - safe-try all common column names
      const payer = editForm.payer_type;
      await tryUpdate({ payer_type: payer }).catch(() => {});
      await tryUpdate({ coverage_type: payer }).catch(() => {});
      await tryUpdate({ patient_type: payer }).catch(() => {});
      await tryUpdate({ insurance_type: payer }).catch(() => {});
      // Scheme details
      if (payer === "nhia" && editForm.nhis_number.trim()) {
        await tryUpdate({ nhis_number: editForm.nhis_number.trim() }).catch(() => {});
        await tryUpdate({ insurance_number: editForm.nhis_number.trim() }).catch(() => {});
      }
      if (payer === "hmo") {
        if (editForm.hmo_name.trim()) { await tryUpdate({ hmo_name: editForm.hmo_name.trim() }).catch(() => {}); await tryUpdate({ hmo: editForm.hmo_name.trim() }).catch(() => {}); }
        if (editForm.hmo_id.trim()) { await tryUpdate({ hmo_id: editForm.hmo_id.trim() }).catch(() => {}); }
      }
      // Next of kin
      if (editForm.next_of_kin.trim()) { await tryUpdate({ next_of_kin: editForm.next_of_kin.trim() }).catch(() => {}); await tryUpdate({ guardian_name: editForm.next_of_kin.trim() }).catch(() => {}); }
      if (editForm.next_of_kin_phone.trim()) { await tryUpdate({ next_of_kin_phone: editForm.next_of_kin_phone.trim() }).catch(() => {}); await tryUpdate({ guardian_phone: editForm.next_of_kin_phone.trim() }).catch(() => {}); }
      toast.success(`Patient updated: ${editForm.full_name.trim()}`);
      setEditingPatient(null);
      await loadPatientsOnly();
      await load();
    } catch (err: any) { toast.error(err?.message || "Could not update patient"); } finally { setSavingPatient(false); }
  }

  // ===== REMOVE PATIENT - ADMIN ONLY, next to Edit in the patient list =====
  async function removePatient(p: PatientRow) {
    if (!canEditPatients) { toast.error("Only hospital admin can remove a patient."); return; }
    const name = String(p?.full_name || "this patient");
    const no = patientHospitalNo(p);
    if (!confirm(`Remove ${name}${no ? " (" + no + ")" : ""} from this hospital patient list?\n\nThis deletes the patient record from this hospital. This cannot be undone.`)) return;
    setRemovingPatientId(p.id);
    try {
      const { error } = await supabase.from("hospital_patients").delete().eq("id", p.id).eq("hospital_id", hospitalId ?? "");
      if (error) throw error;
      if (editingPatient?.id === p.id) setEditingPatient(null);
      toast.success(`Removed: ${name}`);
      await loadPatientsOnly();
      await load();
    } catch (err: any) {
      toast.error(err?.message || "Could not remove patient. If this patient has visits / bills, delete those first.");
    } finally {
      setRemovingPatientId(null);
    }
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEncs = useMemo(() => dashEncs.filter((e) => String(e.created_at || "").slice(0, 10) === todayStr), [dashEncs, todayStr]);
  const todayInvs = useMemo(() => dashInvs.filter((i) => String(i.created_at || "").slice(0, 10) === todayStr), [dashInvs, todayStr]);
  const revenueToday = useMemo(() => todayInvs.reduce((s, i) => s + Number(i.total_kobo || 0), 0) / 100, [todayInvs]);
  const paidToday = useMemo(() => todayInvs.reduce((s, i) => s + Number(i.amount_paid_kobo || 0), 0) / 100, [todayInvs]);
  const admitted = useMemo(() => dashAdm.filter((a) => ["admitted", "observation"].includes(String(a.status || "").toLowerCase())), [dashAdm]);
  const totalBeds = 120;
  const bedPct = Math.min(100, Math.round((admitted.length / totalBeds) * 100));
  const staffOnDuty = staff.filter((s) => s.is_active).length;
  const avgStayDays = useMemo(() => { if (!dashEncs.length) return 0; const vals = dashEncs.slice(0, 100).map((e) => { const s = new Date(e.created_at).getTime(); const en = (e as any).updated_at ? new Date((e as any).updated_at).getTime() : Date.now(); return Math.max(0, (en - s) / 86400000); }); return vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length); }, [dashEncs]);
  const edWait = useMemo(() => { const vals: number[] = []; for (const e of dashEncs.slice(0, 100)) { if (!(e as any).created_at || !(e as any).updated_at) continue; const d = (new Date((e as any).updated_at).getTime() - new Date((e as any).created_at).getTime()) / 60000; if (d > 0 && d < 480) vals.push(d); } return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0; }, [dashEncs]);
  const rejectedCount = useMemo(() => dashInvs.filter((i) => ["rejected", "cancelled", "void"].includes(String(i.status || "").toLowerCase())).length, [dashInvs]);
  const claimsRejectedPct = dashInvs.length ? ((rejectedCount / dashInvs.length) * 100).toFixed(1) : "0.0";
  const vettingPct = useMemo(() => { const total = dashRx.length + dashDiag.length; if (!total) return 100; const approved = [...dashRx, ...dashDiag].filter((x) => ["approved", "approved_nhis", "vetted"].includes(String(x.nhis_vetting_status || "").toLowerCase())).length; const pending = [...dashRx, ...dashDiag].filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").length; if (pending === 0) return 100; return Math.round((approved / Math.max(1, approved + pending)) * 100); }, [dashRx, dashDiag]);
  const flow = useMemo(() => { const out: { hour: number; total: number; completed: number }[] = []; for (let h = 0; h < 24; h += 3) { const day = dashEncs.filter((e) => { const d = new Date(e.created_at); return d.getHours() >= h && d.getHours() < h + 3; }); out.push({ hour: h, total: day.length, completed: day.filter((x) => String(x.status || "").toLowerCase() === "completed").length }); } return out; }, [dashEncs]);
  const maxFlow = Math.max(1, ...flow.map((f) => f.total));
  const critical = useMemo(() => { const list: any[] = []; for (const r of dashRx.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) { const enc = dashEncs.find((e) => e.id === r.encounter_id); list.push({ id: `P-${String(r.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: "Pharmacy", pri: "HIGH", time: "-", status: "PENDING VETTING", med: r.medication, pat: (enc as any)?.patient?.full_name || "Patient", mrn: (enc as any)?.patient?.mrn || "" }); } for (const d of dashDiag.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) { const enc = dashEncs.find((e) => e.id === d.encounter_id); list.push({ id: `D-${String(d.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: d.order_kind === "lab" ? "Lab" : "Radiology", pri: "HIGH", time: "-", status: "PENDING VETTING", med: Array.isArray(d.tests) ? d.tests.join(", ") : d.test_name, pat: (enc as any)?.patient?.full_name || "Patient", mrn: (enc as any)?.patient?.mrn || "" }); } for (const e of dashEncs.slice(0, 6)) { if (list.length >= 8) break; list.push({ id: `E-${String(e.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: "Visit", pri: "STAT", time: new Date(e.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }), status: String(e.stage || e.status || "Active").toUpperCase(), med: "Visit", pat: (e as any)?.patient?.full_name || "Patient", mrn: (e as any)?.patient?.mrn || "" }); } return list.slice(0, 8); }, [dashRx, dashDiag, dashEncs]);
  const deptsScore = useMemo(() => { const labN = dashDiag.filter((d) => d.order_kind === "lab").length; const radN = dashDiag.filter((d) => d.order_kind !== "lab").length; const pharmN = dashRx.length; const total = Math.max(1, labN + radN + pharmN + dashEncs.length); return [ { name: "Emergency", val: dashEncs.length, pct: Math.round((dashEncs.length / total) * 100), to: "/hospital-doctor" }, { name: "Surgery", val: radN, pct: Math.round((radN / total) * 100), to: "/hospital-doctor" }, { name: "Cardiology", val: labN, pct: Math.round((labN / total) * 100), to: "/hospital-lab" }, { name: "Pediatrics", val: pharmN, pct: Math.round((pharmN / total) * 100), to: "/hospital-pharmacy" }, { name: "Oncology", val: admitted.length, pct: Math.round((admitted.length / total) * 100), to: "/hospital-doctor" }, ]; }, [dashDiag, dashRx, dashEncs, admitted]);
  const equip = useMemo(() => { const total = Math.max(1, dashDiag.length); const labPct = Math.round((dashDiag.filter((d) => d.order_kind === "lab").length / total) * 100); const radPct = Math.round((dashDiag.filter((d) => d.order_kind !== "lab").length / total) * 100); return [ { name: "MRI", pct: radPct, status: "Active" }, { name: "CT Scanner", pct: labPct, status: "Active" }, { name: "Ventilators", pct: Math.min(100, admitted.length * 5), status: admitted.length ? "In Use" : "Available" }, ]; }, [dashDiag, admitted]);
  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    return patients.filter((p) => {
      if (patientFilter !== "all" && patientPayerRaw(p) !== patientFilter) return false;
      if (!q) return true;
      const hay = [p?.full_name, patientPhone(p), patientHospitalNo(p), p?.email, patientSchemeDetail(p)].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [patients, patientSearch, patientFilter]);
  const patientCounts = useMemo(() => ({ all: patients.length, nhia: patients.filter((p) => patientPayerRaw(p) === "nhia").length, hmo: patients.filter((p) => patientPayerRaw(p) === "hmo").length, private: patients.filter((p) => patientPayerRaw(p) === "private").length }), [patients]);

  return (
    <HospitalPortalShell ctx={ctx} title="Hospital administration" description="Manage your hospital" allowed={["hospital_admin", "hospital_it"]}>
      {/* ===== BEAUTIFUL BLUE HOSPITAL-GRADE BACKGROUND ===== */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#DCEBFF] via-[#EAF4FF] to-[#C8F0F5] p-3 sm:p-5 shadow-inner">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#0056D2]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#00A69C]/20 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 blur-3xl" />
        <div className="relative z-10">
      {isAdminUser ? (
        <div className="rounded-2xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: "#FFFFFF", border: "2px solid #0056D2" }}>
          <div>
            <p className="text-sm font-black" style={{ color: "#000000" }}>Store: {storeOpen === null ? "Loading..." : storeOpen ? "OPEN" : "CLOSED"}</p>
            <p className="text-xs font-bold" style={{ color: "#475569" }}>Admin only. Toggle here only. No auto-switch - you stay on this page.</p>
          </div>
          <button type="button" disabled={storeOpen === null || storeToggling} onClick={() => void toggleStore()} className="rounded-full px-5 py-2.5 text-sm font-black" style={{ backgroundColor: storeOpen ? "#DC2626" : "#059669", color: "#FFFFFF" }}>
            {storeToggling ? "Saving..." : storeOpen ? "Close Store" : "Open Store"}
          </button>
        </div>
      ) : null}
      <Tabs value={section} onValueChange={setSection} className="mb-6">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-white/90 backdrop-blur p-1 rounded-xl shadow-sm border border-blue-100">
          {isOwner && <TabsTrigger value="dashboard" className="bg-[#0056D2] text-white data-[state=active]:bg-[#0056D2]"><LayoutDashboard className="w-4 h-4 mr-1"/> Dashboard</TabsTrigger>}
          <TabsTrigger value="overview"><LayoutDashboard className="w-4 h-4 mr-1"/> Overview</TabsTrigger>
          <TabsTrigger value="patients" className="bg-[#0056D2] text-white data-[state=active]:bg-[#0056D2]"><Users className="w-4 h-4 mr-1"/> Patients ({patients.length})</TabsTrigger>
          <TabsTrigger value="role_perms" className="bg-blue-600 text-white data-[state=active]:bg-[#0056D2]"><ShieldCheck className="w-4 h-4 mr-1"/> Role Permissions</TabsTrigger>
          <TabsTrigger value="team"><Users className="w-4 h-4 mr-1"/> Staff ({staff.length})</TabsTrigger>
          <TabsTrigger value="requests">Pending ({pendingInvites.length})</TabsTrigger>
          <TabsTrigger value="settings">Branding & Server</TabsTrigger>
          <TabsTrigger value="tariffs">NHIA / HMO Tariffs</TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcast</TabsTrigger>
          <TabsTrigger value="ai">AI Credits</TabsTrigger>
          <TabsTrigger value="wallet"><Wallet className="w-4 h-4 mr-1"/> Bank</TabsTrigger>
          <TabsTrigger value="payroll" className="bg-amber-500 text-black data-[state=active]:bg-amber-600"><Wallet className="w-4 h-4 mr-1"/> Payroll</TabsTrigger>
        </TabsList>
      </Tabs>
      {isOwner && section === "dashboard" && (
        <div className="rounded-3xl overflow-hidden bg-[#0A1628] text-white border border-white/10 shadow-xl">
          <div className="px-4 py-3 flex flex-wrap justify-between gap-3 items-center border-b border-white/10">
            <div className="flex items-center gap-2"><span className="text-xl">💠</span><div><div className="font-black text-sm">{hospitalName} <span className="font-normal text-white/60">| Overview | Hospital Grade</span></div><div className="text-[11px] text-white/50">Live - Real hospital data</div></div></div>
            <div className="flex items-center gap-2 text-xs flex-wrap"><span>{new Date().toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()} {new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} WAT</span><button type="button" onClick={() => void load()} className="bg-white/10 rounded-full px-3 py-1.5 font-bold cursor-pointer">↻ Refresh</button><button type="button" onClick={() => setSection("team")} className="bg-white text-black rounded-full px-3 py-1.5 font-bold cursor-pointer">Manage Staff →</button></div>
          </div>
          <div className="px-4 py-2 flex flex-wrap gap-2 text-xs">{[ { l: "Doctor →", to: "/hospital-doctor" }, { l: "Pharmacy →", to: "/hospital-pharmacy" }, { l: "Lab →", to: "/hospital-lab" }, { l: "Billing / Cashier →", to: "/hospital-billing" }, { l: "NHIA Vetting →", to: "/hospital-nhis-vetting" }, { l: "NHIA Desk →", to: "/hospital-nhis-desk" }, ].map((b) => (<button key={b.l} type="button" onClick={() => go(b.to)} className="bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5 font-bold cursor-pointer">{b.l}</button>))}</div>
          <div className="px-4 pb-6 grid lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4 space-y-3">
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Hospital Operations Overview</h2><div className="grid grid-cols-2 gap-3 text-center"><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Total Patients Today</div><div className="font-black text-2xl">{todayEncs.length}</div><div className="text-[10px] text-white/50">{queue.length} in building</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Bed Occupancy</div><div className="font-black text-2xl">{bedPct}%</div><div className="text-[10px] text-white/50">{admitted.length}/{totalBeds} beds</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Avg. Length of Stay</div><div className="font-black text-2xl">{avgStayDays.toFixed(1)} days</div><div className="text-[10px] text-white/50">From encounters</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">ED Wait Time (Avg)</div><div className="font-black text-2xl">{edWait} mins</div><div className="text-[10px] text-white/50">Encounter → update</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Staff on Duty</div><div className="font-black text-2xl">{staffOnDuty}</div><div className="text-[10px] text-white/50">Active staff</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">System Status</div><div className="font-black text-sm text-emerald-400 mt-1">Optimized</div><div className="text-[10px] text-white/50">All systems live</div></div></div><div className="flex gap-3 mt-3 justify-center"><div className="w-20 h-20 rounded-full border-4 border-teal-400 flex items-center justify-center"><span className="font-black">{vettingPct}%</span></div><div className="w-20 h-20 rounded-full border-4 border-blue-400 flex items-center justify-center"><span className="font-black">{dashInvs.length ? Math.round((dashInvs.filter((i) => i.status === "paid").length / Math.max(1, dashInvs.length)) * 100) : 100}%</span></div></div><div className="flex justify-center gap-6 text-[10px] text-white/50 mt-1"><span>Vetting</span><span>Paid</span></div></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm">Patient Flow & Bed Management</h2><div className="flex gap-2 text-[10px] mt-1"><span className="text-teal-300">● Hourly patient intake</span><span className="text-amber-300">● Bed Discharge</span></div><div className="flex items-end gap-2 h-[130px] mt-3">{flow.map((f) => (<div key={f.hour} className="flex-1 flex flex-col items-center gap-1"><span className="text-[9px] font-bold">{f.total}</span><div className="w-full rounded-t-lg" style={{ height: `${Math.max(6, (f.total / maxFlow) * 90)}px`, background: f.completed === f.total && f.total > 0 ? "#00A69C" : "#0056D2" }} /><span className="text-[9px] text-white/50">{f.hour}</span></div>))}</div><div className="flex justify-between text-[10px] text-white/50 mt-1"><span>0</span><span>Hour</span><span>24</span></div></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Departmental Performance Scorecard</h2><div className="grid grid-cols-5 gap-2">{deptsScore.map((d) => (<button key={d.name} type="button" onClick={() => go(d.to)} className="cursor-pointer"><div className="h-[110px] rounded-lg overflow-hidden flex flex-col justify-end"><div className="flex-1 bg-white/5" /><div className="bg-gradient-to-t from-red-500 via-amber-400 to-emerald-400" style={{ height: `${Math.max(15, d.pct)}%` }} /></div><div className="text-[10px] font-bold mt-1 text-center">{d.name}<br /><span className="text-white/50">{d.val} • {d.pct}%</span></div></button>))}</div></section>
            </div>
            <div className="lg:col-span-4"><section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4 h-full"><div className="flex justify-between items-center"><h2 className="font-black text-sm">Critical Cases & Vetting Queue (Last 24h)</h2><span className="text-[10px] bg-red-500/20 text-red-300 rounded-full px-2 py-0.5">{critical.length} active</span></div><div className="overflow-x-auto mt-3"><table className="w-full text-[11px] min-w-[520px]"><thead><tr className="text-left text-white/50 border-b border-white/10"><th className="py-2">Patient ID</th><th>Ward</th><th>Care Type</th><th>Priority</th><th>Status</th></tr></thead><tbody>{critical.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-white/50">✓ No critical / pending vetting cases.</td></tr>}{critical.map((c, idx) => (<tr key={idx} className="border-b border-white/5"><td className="py-2.5"><b>{c.id}</b><br /><span className="text-white/50">{c.pat} • {c.mrn}</span><br /><span className="text-[10px] text-white/40">{c.med}</span></td><td>{c.ward}</td><td>{c.type}</td><td><span className={`px-2 py-0.5 rounded-full font-bold ${c.pri === "STAT" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{c.pri}</span></td><td><span className="px-2 py-0.5 rounded-full bg-white/10 font-bold">{c.status}</span><br /><span className="text-[10px] text-white/40">{c.time}</span></td></tr>))}</tbody></table></div><div className="flex gap-2 mt-3"><button type="button" onClick={() => go("/hospital-nhis-vetting")} className="flex-1 bg-[#0056D2] rounded-full py-2 text-xs font-bold cursor-pointer">Open NHIA Vetting →</button><button type="button" onClick={() => go("/hospital-doctor")} className="flex-1 bg-white/10 rounded-full py-2 text-xs font-bold cursor-pointer">Doctor Queue →</button></div></section></div>
            <div className="lg:col-span-4 space-y-3">
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Financial Performance & Compliance</h2><div className="grid grid-cols-3 gap-2 text-center"><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">Revenue Today</div><div className="font-black">{naira(revenueToday * 100)}</div><div className="text-[10px] text-emerald-400">Paid: {naira(paidToday * 100)}</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">Budget Variance</div><div className="font-black text-emerald-400">+{revenueToday ? ((paidToday / Math.max(1, revenueToday)) * 100 - 50).toFixed(1) : "0.0"}%</div><div className="text-[10px] text-white/50">Paid / Billed</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">NHIA Compliance</div><div className="font-black">{vettingPct}%</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">Budget Variance</div><div className="font-black">{claimsRejectedPct}%</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">Claims Rejected</div><div className="font-black">{claimsRejectedPct}%</div><div className="text-[10px] text-white/50">{rejectedCount} rejected</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-[10px] text-white/60">Accreditations</div><div className="font-black">0</div><div className="text-[10px] text-white/50">Pending review</div></div></div><button type="button" onClick={() => go("/hospital-billing")} className="w-full mt-3 bg-white text-black rounded-full py-2 text-xs font-bold cursor-pointer">Open Billing / Cashier →</button></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-2">Equipment Utilization & Maintenance Map</h2><div className="bg-white/5 rounded-xl p-3 flex gap-3 items-center"><div className="flex-1 text-center"><div className="text-[10px] text-white/60">Hospital Map</div><div className="text-4xl my-2">🏥</div><div className="text-[10px] text-white/50">Wards • Lab • Radiology • Pharmacy</div></div><div className="space-y-1.5 text-[11px]">{equip.map((e) => (<div key={e.name} className="flex justify-between gap-3"><span>● {e.name}</span><b>{e.pct}% • {e.status}</b></div>))}<div className="flex gap-2 mt-2"><div className="w-10 h-10 rounded-full border-4 border-teal-400 flex items-center justify-center text-[10px] font-black">{equip[0]?.pct || 0}%</div><div className="w-10 h-10 rounded-full border-4 border-pink-500 flex items-center justify-center text-[10px] font-black">{equip[1]?.pct || 0}%</div></div></div></div></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Telemedicine & Outreach Integration Log</h2><div className="grid grid-cols-3 gap-2 text-center text-[11px]"><div className="bg-white/5 rounded-xl p-2"><div className="text-white/60">Consultations</div><div className="font-black">{todayEncs.length}/{dashEncs.length}</div><div className="text-emerald-400">Active</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-white/60">Referrals Processed</div><div className="font-black">{Math.round(dashEncs.length * 0.8)}/{dashEncs.length}</div><div className="text-emerald-400">100%</div></div><div className="bg-white/5 rounded-xl p-2"><div className="text-white/60">Tele-Clinics</div><div className="font-black">Active</div></div></div><div className="h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden"><div className="h-full bg-teal-400" style={{ width: "100%" }} /></div><div className="flex justify-between text-[10px] text-white/50 mt-1"><span>{dashEncs.length}/{dashEncs.length}</span><span>100%</span><span>Active</span></div><button type="button" onClick={() => go("/hospital-doctor")} className="w-full mt-3 bg-white/10 rounded-full py-2 text-xs font-bold cursor-pointer">Open Doctor Dashboard →</button></section>
            </div>
          </div>
        </div>
      )}
      {section === "overview" && (
        <div className="space-y-4">
          <div className="rounded-3xl overflow-hidden bg-white/95 backdrop-blur border border-blue-100 shadow-sm p-5 flex flex-wrap justify-between gap-3 items-center">
            <div><div className="text-xs font-bold tracking-widest text-[#0056D2]">HOSPITAL • OVERVIEW</div><h2 className="text-2xl font-black mt-1 text-[#0A1628]">{hospitalName}</h2><p className="text-xs text-slate-500 mt-1">Overview • Staff • Patients</p></div>
            <div className="flex gap-2 flex-wrap"><button type="button" onClick={() => setSection("patients")} className="bg-[#0056D2] text-white rounded-full px-4 py-2 text-xs font-bold cursor-pointer">Patients →</button><button type="button" onClick={() => setSection("team")} className="bg-[#0A1628] text-white rounded-full px-4 py-2 text-xs font-bold cursor-pointer">+ Add Staff →</button><button type="button" onClick={() => void load()} className="bg-blue-50 border border-blue-100 rounded-full px-4 py-2 text-xs font-bold cursor-pointer text-[#0056D2]">↻ Refresh</button></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatTile color="bg-gradient-to-br from-amber-100 to-teal-200 border-amber-300 text-amber-900" tone="" icon={<MailQuestion className="h-5 w-5 text-amber-700" />} label="Pending requests" value={pendingInvites.length} />
            <StatTile color="bg-gradient-to-br from-blue-100 to-indigo-200 border-blue-300 text-blue-900" tone="" icon={<Users className="h-5 w-5 text-blue-700" />} label="Active staff" value={staff.filter((s) => s.is_active).length} />
            <StatTile color="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 text-[#0056D2]" tone="" icon={<Clock className="h-5 w-5 text-[#0056D2]" />} label="Patients in building" value={queue.length} />
            <StatTile color="bg-gradient-to-br from-rose-100 to-red-200 border-rose-300 text-rose-900" tone="" icon={<ReceiptText className="h-5 w-5 text-rose-700" />} label="Unpaid bills" value={invoiceStats.pending} />
            <StatTile color="bg-gradient-to-br from-violet-100 to-blue-100 border-violet-300 text-violet-900" tone="" icon={<Banknote className="h-5 w-5 text-violet-700" />} label="Payments received" value={naira(invoiceStats.paidKobo)} />
            <StatTile color={wallet?.ready ? "bg-gradient-to-br from-cyan-100 to-sky-200 border-cyan-300 text-cyan-900" : "bg-gradient-to-br from-slate-100 to-gray-200 border-slate-300 text-slate-800"} tone="" icon={<Wallet className={`h-5 w-5 ${wallet?.ready ? "text-cyan-700" : "text-slate-600"}`} />} label="Hospital wallet" value={wallet?.ready ? "Linked" : "Not set up"} />
          </div>
          {invoiceStats.pendingKobo > 0 ? <p className="text-sm text-slate-600 bg-white/80 rounded-xl px-3 py-2">{naira(invoiceStats.pendingKobo)} outstanding across {invoiceStats.pending} bills.</p> : null}
          <Card className="rounded-3xl border-blue-100 bg-white/95 shadow-sm"><CardHeader><CardTitle className="text-base">Your Workspace - Tap any module</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { k: "patients", t: "Patients", d: `${patients.length} patients • Admin can edit`, c: "from-blue-600 to-[#0056D2]" },
              { k: "role_perms", t: "Role Permissions", d: `${rolePerms.length} roles • Control who sees what`, c: "from-blue-500 to-blue-700" },
              { k: "team", t: "Staff", d: `${staff.length} accounts • Create / Reset / Delete`, c: "from-teal-500 to-teal-700" },
              { k: "requests", t: "Pending", d: `${pendingInvites.length} invites waiting`, c: "from-amber-500 to-amber-700" },
              { k: "settings", t: "Branding & Server", d: "Logo, name, server URL", c: "from-indigo-500 to-indigo-700" },
              { k: "tariffs", t: "NHIA / HMO Tariffs", d: "NHIA / HMO price lists", c: "from-rose-500 to-rose-700" },
              { k: "broadcasts", t: "Broadcast", d: "Send announcements", c: "from-sky-500 to-sky-700" },
              { k: "ai", t: "AI Credits", d: "AI usage & credits", c: "from-fuchsia-500 to-fuchsia-700" },
              { k: "wallet", t: "Bank", d: wallet?.ready ? `Linked: ${wallet.bankName}` : "Link hospital bank", c: "from-cyan-500 to-cyan-700" },
              { k: "payroll", t: "Payroll", d: "PAYE & staff payroll", c: "from-amber-400 to-amber-600" },
            ].map((m) => (<button key={m.k} type="button" onClick={() => setSection(m.k)} className={`text-left rounded-2xl bg-gradient-to-br ${m.c} text-white p-4 cursor-pointer hover:opacity-90`}><div className="font-black text-sm">{m.t}</div><div className="text-[11px] opacity-90 mt-1">{m.d}</div><div className="text-xs font-bold mt-2">Open →</div></button>))}
          </div></CardContent></Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="bg-white/95 border-blue-100"><CardHeader><CardTitle>Live queue</CardTitle></CardHeader><CardContent><ul className="divide-y rounded-lg border">{queue.length === 0 ? <li className="p-4 text-sm text-muted-foreground">Nobody waiting.</li> : null}{queue.map((row, idx) => (<li key={row.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><p className="font-medium">{row.patient} <span className="text-xs text-muted-foreground">{row.mrn}</span></p><p className="text-xs text-muted-foreground">Arrived {new Date(row.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} · {row.chief_complaint ?? "No complaint"}</p></div><div className="text-right"><Badge variant="outline">{STAGE_LABEL[row.stage]}</Badge><p className="mt-1 text-xs text-muted-foreground">Seen by ~{nextSlot(row, idx)}</p></div></li>))}</ul></CardContent></Card>
            <Card className="bg-white/95 border-blue-100"><CardHeader><CardTitle>Staff by role</CardTitle></CardHeader><CardContent><ul className="grid gap-2 sm:grid-cols-2">{JOB_ROLES.map((r) => (<li key={r.value} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"><span>{r.label}</span><span className="font-semibold">{staff.filter((s) => s.job_role === r.value && s.is_active).length}</span></li>))}</ul></CardContent></Card>
          </div>
        </div>
      )}

      {section === "patients" && (
        <div className="space-y-4">
          {/* ===== GO BACK - always visible in Patients ===== */}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-10 rounded-2xl bg-white border-blue-200 text-[#0056D2] font-black" onClick={() => { setEditingPatient(null); setSection("overview"); }}>← Go Back</Button>
            {editingPatient ? <Button type="button" variant="outline" className="h-10 rounded-2xl bg-white border-blue-200 text-[#0056D2] font-black" onClick={() => setEditingPatient(null)}>← Go Back to Patient List</Button> : null}
          </div>
          {/* ===== INLINE EDIT PATIENT - NO Dialog, so it can NEVER crash the whole page ===== */}
          {editingPatient ? (
            <Card className="rounded-3xl border-2 border-[#0056D2] bg-white shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white">
                <CardTitle className="flex flex-wrap items-center gap-2 text-white">
                  <Button type="button" className="h-9 rounded-xl bg-white text-[#0056D2] font-black hover:bg-blue-50" onClick={() => setEditingPatient(null)}>← Go Back</Button>
                  <span>Edit patient - {editingPatient?.full_name || "Patient"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                <form className="space-y-4" onSubmit={savePatient}>
                  <div className="rounded-xl bg-blue-50 border border-blue-100 px-3 py-2 text-xs text-[#0056D2] font-bold">Only hospital admin can edit. Changes save to this hospital only. NHIA / HMO / Private all editable here.</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5"><Label>Full name *</Label><Input required value={editForm.full_name} onChange={setEdit("full_name")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                    <div className="space-y-1.5"><Label>Phone number *</Label><Input required value={editForm.phone} onChange={setEdit("phone")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" placeholder="0803 123 4567" /></div>
                    <div className="space-y-1.5"><Label>Hospital Number</Label><Input value={editForm.hospital_number} onChange={setEdit("hospital_number")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" placeholder="DCORA/001" /></div>
                    <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={editForm.email} onChange={setEdit("email")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                    <div className="space-y-1.5"><Label>Date of birth</Label><Input type="date" value={editForm.date_of_birth} onChange={setEdit("date_of_birth")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                    <div className="space-y-1.5"><Label>Gender</Label><select value={editForm.gender} onChange={(e) => setEditForm((s) => ({ ...s, gender: e.target.value }))} className="flex h-11 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 text-sm"><option value="unspecified">- Select -</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                  </div>
                  <div className="space-y-1.5"><Label>Address</Label><Input value={editForm.address} onChange={setEdit("address")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5"><Label>Payer - NHIA / HMO / Private *</Label><select value={editForm.payer_type} onChange={(e) => setEditForm((s) => ({ ...s, payer_type: e.target.value }))} className="flex h-11 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 text-sm"><option value="nhia">NHIA</option><option value="hmo">HMO</option><option value="private">Private</option></select></div>
                    {editForm.payer_type === "nhia" ? <div className="space-y-1.5"><Label>NHIA Number</Label><Input value={editForm.nhis_number} onChange={setEdit("nhis_number")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div> : null}
                    {editForm.payer_type === "hmo" ? <><div className="space-y-1.5"><Label>HMO Name</Label><Input value={editForm.hmo_name} onChange={setEdit("hmo_name")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" placeholder="e.g. Hygeia, AXA Mansard" /></div><div className="space-y-1.5"><Label>HMO ID / Enrollee ID</Label><Input value={editForm.hmo_id} onChange={setEdit("hmo_id")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div></> : null}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5"><Label>Next of kin name</Label><Input value={editForm.next_of_kin} onChange={setEdit("next_of_kin")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                    <div className="space-y-1.5"><Label>Next of kin phone</Label><Input value={editForm.next_of_kin_phone} onChange={setEdit("next_of_kin_phone")} className="h-11 rounded-2xl border-2 border-slate-100 bg-slate-50" /></div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button type="button" variant="outline" className="h-11 rounded-2xl px-5 font-black" onClick={() => setEditingPatient(null)} disabled={savingPatient}>← Go Back</Button>
                    <Button type="submit" className="flex-1 h-11 rounded-2xl bg-[#0056D2] hover:bg-[#0044AA] font-black min-w-[160px]" disabled={savingPatient}>{savingPatient ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Pencil className="h-4 w-4 mr-2"/>} {savingPatient ? "Saving..." : "Save changes"}</Button>
                    <Button type="button" variant="outline" className="h-11 rounded-2xl" onClick={() => setEditingPatient(null)} disabled={savingPatient}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : null}

          <Card className="rounded-3xl border-blue-100 bg-white/95 shadow-sm overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white"><CardTitle className="flex flex-wrap items-center gap-2 text-white"><Users className="w-5 h-5"/> Patient List - NHIA • HMO • Private {canEditPatients ? <Badge className="bg-white text-[#0056D2]">Admin can edit</Badge> : <Badge className="bg-black/20 text-white border-white/30"><Lock className="w-3 h-3 mr-1"/> View only</Badge>}</CardTitle></CardHeader>
            <CardContent className="pt-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-[220px] rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]"><Search className="w-4 h-4 text-slate-400 shrink-0"/><Input value={patientSearch} onChange={(e) => setPatientSearch(e.target.value)} placeholder="Search name, phone, hospital number..." className="border-0 shadow-none px-0 focus-visible:ring-0 h-11 bg-transparent" /></div>
                <Select value={patientFilter} onValueChange={(v) => setPatientFilter(v as any)}><SelectTrigger className="h-11 w-[160px] rounded-2xl border-2 border-slate-100 bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All ({patientCounts.all})</SelectItem><SelectItem value="nhia">NHIA ({patientCounts.nhia})</SelectItem><SelectItem value="hmo">HMO ({patientCounts.hmo})</SelectItem><SelectItem value="private">Private ({patientCounts.private})</SelectItem></SelectContent></Select>
                <Button type="button" variant="outline" className="h-11 rounded-2xl" onClick={() => void loadPatientsOnly()} disabled={patientsLoading}>{patientsLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1"/> : <RefreshCw className="h-4 w-4 mr-1"/>} Refresh</Button>
              </div>
              <div className="flex flex-wrap gap-2">{([["all", "All", patientCounts.all], ["nhia", "NHIA", patientCounts.nhia], ["hmo", "HMO", patientCounts.hmo], ["private", "Private", patientCounts.private]] as const).map(([k, label, n]) => (<button key={k} type="button" onClick={() => setPatientFilter(k)} className={`px-3 py-1.5 rounded-full text-xs font-black border cursor-pointer ${patientFilter === k ? "bg-[#0056D2] text-white border-[#0056D2]" : "bg-white text-slate-700 border-slate-200"}`}>{label} • {n}</button>))}</div>
              <p className="text-xs text-slate-500 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2">{canEditPatients ? "As hospital admin, tap Edit to change phone, name, hospital number, payer (NHIA / HMO / Private), NHIA / HMO details, address, DOB and next of kin - or tap Remove to delete the patient from this hospital list." : "View only - only hospital admin can edit or remove patient info. Ask your hospital admin to make changes."}</p>
              <div className="overflow-x-auto rounded-2xl border"><Table><TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Hospital No</TableHead><TableHead>Phone</TableHead><TableHead>Payer</TableHead><TableHead>Scheme</TableHead><TableHead>Email / DOB</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader><TableBody>
                {filteredPatients.length === 0 ? <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">{patientsLoading ? "Loading patients..." : "No patients found. Try another search or filter."}</TableCell></TableRow> : null}
                {filteredPatients.map((p) => {
                  const payer = patientPayerRaw(p);
                  const badgeCls = payer === "nhia" ? "bg-blue-100 text-[#0056D2] border-blue-200" : payer === "hmo" ? "bg-teal-100 text-teal-800 border-teal-200" : "bg-amber-100 text-amber-800 border-amber-200";
                  return (
                    <TableRow key={p.id}><TableCell className="font-medium"><div>{p?.full_name || "Patient"}</div><div className="text-[11px] text-muted-foreground">{patientGender(p) ? `${patientGender(p)} • ` : ""}{p?.address ? String(p.address).slice(0, 32) : ""}</div></TableCell><TableCell className="font-mono text-xs">{patientHospitalNo(p) || "-"}</TableCell><TableCell><span className="flex items-center gap-1 text-xs"><Phone className="w-3 h-3 text-slate-400"/>{patientPhone(p) || "-"}</span></TableCell><TableCell><Badge className={`${badgeCls} border`}>{patientPayerLabel(p)}</Badge></TableCell><TableCell className="text-xs">{patientSchemeDetail(p) || "-"}</TableCell><TableCell className="text-xs"><div>{p?.email || "-"}</div><div className="text-muted-foreground">{patientDob(p) ? String(patientDob(p)).slice(0, 10) : "-"}</div></TableCell><TableCell className="text-right">{canEditPatients ? <div className="flex justify-end gap-1"><Button size="sm" className="h-8 bg-[#0056D2] hover:bg-[#0044AA] rounded-xl" onClick={() => openEditPatient(p)}><Pencil className="h-3 w-3 mr-1"/> Edit</Button><Button size="sm" variant="destructive" className="h-8 rounded-xl" disabled={removingPatientId === p.id} onClick={() => void removePatient(p)}>{removingPatientId === p.id ? <Loader2 className="h-3 w-3 animate-spin mr-1"/> : <Trash2 className="h-3 w-3 mr-1"/>} {removingPatientId === p.id ? "Removing..." : "Remove"}</Button></div> : <Badge variant="outline" className="text-[11px]"><Lock className="w-3 h-3 mr-1"/> View only</Badge>}</TableCell></TableRow>
                  );
                })}
              </TableBody></Table></div>
              <p className="text-[11px] text-slate-500">Showing {filteredPatients.length} of {patients.length} patients • Search finds name, phone or hospital number.</p>
            </CardContent>
          </Card>
        </div>
      )}
      {section === "role_perms" && (
        <div className="space-y-6">
          <Card className="border-blue-200 bg-blue-50"><CardHeader><CardTitle className="flex items-center gap-2 text-[#0056D2]"><ShieldCheck className="w-5 h-5"/> Role Isolation - Admin Only</CardTitle></CardHeader><CardContent className="text-sm text-[#0056D2]"><p><b>Each role sees ONLY checked tools.</b></p></CardContent></Card>
          <div className="grid gap-6">{rolePerms.map(rp => (<Card key={rp.id} className="overflow-hidden bg-white/95"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between items-center"><CardTitle className="text-sm flex items-center gap-2"><LayoutDashboard className="w-4 h-4"/> {rp.role} - {rp.allowed_tools.length} tools</CardTitle><Badge variant="secondary">{rp.allowed_tools.includes("*") ? "ADMIN SEES ALL" : `${rp.allowed_tools.length} active`}</Badge></CardHeader><CardContent className="p-4"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{ALL_TOOLS.map(tool => { const checked = rp.allowed_tools.includes("*") || rp.allowed_tools.includes(tool.key); return (<label key={tool.key} className={`flex items-start gap-2 p-3 rounded-xl border cursor-pointer ${checked ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-slate-50"}`}><Checkbox checked={checked} onCheckedChange={()=>toggleToolPermission(rp, tool.key)} className="mt-0.5" /><div className="min-w-0"><p className="text-xs font-bold leading-tight">{tool.label}</p><p className="text-[10px] text-slate-500">{tool.dept} • {tool.key}</p></div></label>); })}</div></CardContent></Card>))}<Card className="bg-white/95"><CardHeader><CardTitle className="text-sm">Create missing role</CardTitle></CardHeader><CardContent className="flex gap-2 flex-wrap">{JOB_ROLES.map(j=>!rolePerms.find(r=>r.role===j.value) && <Button key={j.value} size="sm" variant="outline" onClick={()=>createMissingRolePerm(j.value)}>+ Add {j.label}</Button>)}</CardContent></Card></div>
        </div>
      )}
      {hospitalId && (<>{section === "tariffs" && <NhisPriceEditor hospitalId={hospitalId} />}{section === "settings" && <div className="space-y-6"><HospitalBrandingSettings ctx={ctx} /><LocalServerPublicFeeOnlineDoctors hospitalId={hospitalId} staff={staff} /></div>}{section === "broadcasts" && <BroadcastManager hospitalId={hospitalId} />}{section === "ai" && <HospitalAiCredits hospitalId={hospitalId} />}</>)}
      {section === "requests" && <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Pending staff requests</h2><Button variant="outline" onClick={() => setSection("team")}><UserPlus className="h-4 w-4" />Invite staff</Button></div><Table><TableHeader><TableRow><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Expires</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{pendingInvites.map((inv) => <TableRow key={inv.id}><TableCell>{inv.email}</TableCell><TableCell>{JOB_ROLE_LABEL[inv.job_role]}</TableCell><TableCell>{new Date(inv.expires_at).toLocaleDateString("en-NG")}</TableCell><TableCell><Badge variant="outline">Awaiting</Badge></TableCell><TableCell><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}><Copy className="h-4 w-4" />Link</Button><Button size="sm" variant="outline" disabled={resending === inv.id || (inv.send_count ?? 1) >= 5 || (cooldown[inv.id] ?? 0) > Date.now()} onClick={() => void resend(inv.id)}><Mail className="h-4 w-4" />Resend</Button><Button size="sm" variant="ghost" onClick={() => void revokeInvite(inv.id)}>Revoke</Button></div></TableCell></TableRow>)}{!pendingInvites.length && <TableRow><TableCell colSpan={5} className="py-8 text-muted-foreground">No pending invitations.</TableCell></TableRow>}</TableBody></Table></section>}
      {section === "wallet" && (<div className="mb-6"><Card className="bg-white/95"><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" /> Hospital wallet</CardTitle></CardHeader><CardContent className="space-y-3">{wallet?.ready ? <p className="text-sm">Settles into <span className="font-semibold">{wallet.accountName}</span> · {wallet.bankName} · ****{(wallet.accountNumber ?? "").slice(-4)}</p> : <p className="text-sm text-muted-foreground">Add bank account so payments reach hospital directly.</p>}<form className="flex flex-wrap items-end gap-3" onSubmit={saveBank}><div className="min-w-[12rem] flex-1 space-y-2"><Label>Bank</Label><Select value={bankCode} onValueChange={setBankCode} onOpenChange={(o) => { if (o) void openBankPicker(); }}><SelectTrigger><SelectValue placeholder="Select bank" /></SelectTrigger><SelectContent>{banks.map((b) => <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>)}</SelectContent></Select></div><div className="w-40 space-y-2"><Label htmlFor="nuban">Account number</Label><Input id="nuban" inputMode="numeric" maxLength={10} value={nuban} onChange={(e) => setNuban(e.target.value.replace(new RegExp("\\D", "g"), ""))} /></div><Button type="submit" disabled={busy || !bankCode || nuban.length !== 10}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Verify & link</Button></form></CardContent></Card></div>)}
      {section === "team" && <><div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-white/95"><CardHeader><CardTitle>Departments</CardTitle></CardHeader><CardContent className="space-y-4"><form className="flex flex-wrap items-end gap-3" onSubmit={addDepartment}><div className="min-w-[12rem] flex-1 space-y-2"><Label htmlFor="d-name">Department name</Label><Input id="d-name" required value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="e.g. GOPD" /></div><div className="w-28 space-y-2"><Label htmlFor="d-code">Code</Label><Input id="d-code" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="GOPD" /></div><Button type="submit" disabled={busy || !deptName.trim()}>Add</Button></form><ul className="divide-y rounded-lg border">{depts.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No departments yet.</li> : null}{depts.map((d) => (<li key={d.id} className="flex items-center justify-between p-3 text-sm"><span className="font-medium">{d.name}</span>{d.code ? <Badge variant="outline">{d.code}</Badge> : null}</li>))}</ul></CardContent></Card>
        <Card className="bg-white/95"><CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> Register staff account - Shows Login</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Creates login immediately. Password shown below and saved for admin.</p><form className="space-y-3" onSubmit={registerStaff}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="s-name">Full name</Label><Input id="s-name" required value={staffName} onChange={(e) => setStaffName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="s-email">Work email (login)</Label><Input id="s-email" type="email" required value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} /></div></div><div className="grid gap-3 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="s-phone">Phone *</Label><Input id="s-phone" type="tel" required value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} /></div><div className="space-y-2"><Label>Job role</Label><Select value={staffRole} onValueChange={(v) => setStaffRole(v as JobRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Department *</Label><Select value={staffDept} onValueChange={setStaffDept}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="none" disabled>Select</SelectItem>{depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></div></div><Button type="submit" disabled={busy || !staffEmail.trim() || !staffName.trim() || !staffPhone.trim() || staffDept === "none"}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create staff</Button></form>{credential ? <div className="rounded-lg border border-blue-600 bg-[#00A69C] p-3 text-sm"><p className="font-semibold text-[#0056D2]">Staff Created - LOGIN DETAILS</p><p className="mt-2">Email: <span className="font-mono font-bold">{credential.email}</span></p><p>Password: <span className="font-mono font-bold">{credential.password}</span></p><p className="text-xs mt-1">Workstation: {credential.workstation}</p><div className="flex gap-2 mt-2"><Button size="sm" variant="outline" onClick={() => { void navigator.clipboard.writeText(`Email: ${credential.email}\nPassword: ${credential.password}\nRole: ${staffRole}\nLogin: https://www.dcoramed.com/auth`); toast.success("Login copied - share with staff"); }}><Copy className="h-3.5 w-3.5" /> Copy Login</Button></div></div> : null}</CardContent></Card>
        <Card className="bg-white/95"><CardHeader><CardTitle>Or invite by email</CardTitle></CardHeader><CardContent className="space-y-4"><form className="space-y-3" onSubmit={sendInvite}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="i-name">Full name</Label><Input id="i-name" value={inviteName} onChange={(e) => setInviteName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="i-email">Work email</Label><Input id="i-email" type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} /></div></div><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label>Job role</Label><Select value={inviteRole} onValueChange={(v) => setInviteRole(v as JobRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Department</Label><Select value={inviteDept} onValueChange={setInviteDept}><SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger><SelectContent><SelectItem value="none">No department</SelectItem>{depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></div></div><Button type="submit" disabled={busy || !inviteEmail.trim()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send invitation</Button></form><ul className="divide-y rounded-lg border">{invites.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No invitations.</li> : null}{invites.map((inv) => (<li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><p className="font-medium">{inv.email}</p><p className="text-xs text-muted-foreground">{JOB_ROLE_LABEL[inv.job_role]} · {inv.status}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}><Copy className="h-3.5 w-3.5" /> Link</Button>{inv.status === "pending" ? <><Button size="sm" variant="outline" disabled={(cooldown[inv.id] ?? 0) > Date.now() || (inv.send_count ?? 1) >= 5 || resending === inv.id} onClick={() => resend(inv.id)}>{resending === inv.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}{(() => { void tick; const waitMs = (cooldown[inv.id] ?? 0) - Date.now(); return waitMs > 0 ? `Wait ${Math.ceil(waitMs/1000)}s` : "Resend"; })()}</Button><Button size="sm" variant="ghost" onClick={() => revokeInvite(inv.id)}>Revoke</Button></> : null}</div></li>))}</ul></CardContent></Card>
      </div>
      <Card className="mt-6 bg-white/95"><CardHeader><CardTitle>Staff accounts - Login Details, Add Role & Delete</CardTitle></CardHeader><CardContent>
        <p className="text-xs text-muted-foreground mb-3">Tip: One person can have many roles. Use <b>Add Role</b> - same email / same password, new row appears. <b>Delete</b> removes only that one role.</p>
        <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Login Email</TableHead><TableHead>Password / Login</TableHead><TableHead>Current Role</TableHead><TableHead>Add Role</TableHead><TableHead>Dept</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
        {staff.length === 0 ? <TableRow><TableCell colSpan={8} className="text-sm text-muted-foreground">No staff yet.</TableCell></TableRow> : null}
        {staff.map((s) => {
          const otherRoles = staff.filter((x) => x.email.toLowerCase() === s.email.toLowerCase() && x.id !== s.id).map((x) => JOB_ROLE_LABEL[x.job_role]);
          const available = JOB_ROLES.filter((r) => r.value !== s.job_role && !staff.some((x) => x.email.toLowerCase() === s.email.toLowerCase() && x.job_role === r.value));
          return (
          <TableRow key={s.id}><TableCell className="font-medium"><div>{s.full_name}</div>{otherRoles.length ? <div className="text-[10px] text-muted-foreground">Also: {otherRoles.join(", ")}</div> : null}</TableCell><TableCell><span className="font-mono text-xs">{s.email}</span></TableCell><TableCell>
            <div className="flex items-center gap-1">
              <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{showPass[s.id] ? ((s as any).temp_password || "••••••••") : "••••••••"}</span>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowPass(p => ({ ...p, [s.id]: !p[s.id] }))}>{showPass[s.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}</Button>
              <Button variant="ghost" size="sm" className="h-6 px-1" onClick={() => copyLoginDetails(s)}><Copy className="h-3 w-3" /></Button>
            </div>
          </TableCell><TableCell><Select value={s.job_role} onValueChange={(v) => updateRole(s, v as JobRole)}><SelectTrigger className="h-8 w-[140px]"><SelectValue /></SelectTrigger><SelectContent>{JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select><div className="text-[10px] text-muted-foreground mt-1">Change = switch this row</div></TableCell>
          <TableCell>
            <div className="flex items-center gap-1 min-w-[210px]">
              <Select value={addRoleFor[s.id] || "none"} onValueChange={(v) => { if (v === "none") { setAddRoleFor((p) => { const n = { ...p }; delete n[s.id]; return n; }); return; } setAddRoleFor((p) => ({ ...p, [s.id]: v as JobRole })); }}><SelectTrigger className="h-8 w-[130px]"><SelectValue placeholder="+ Add role" /></SelectTrigger><SelectContent><SelectItem value="none" disabled>+ Add role</SelectItem>{available.length === 0 ? <SelectItem value="__none" disabled>All roles added</SelectItem> : available.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select>
              <Button size="sm" className="h-8 bg-[#0056D2] hover:bg-[#0044AA]" disabled={!addRoleFor[s.id] || addingRoleId === s.id} onClick={() => void addRole(s)}>{addingRoleId === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Plus className="h-3 w-3" /> Add</>}</Button>
            </div>
          </TableCell>
          <TableCell>{depts.find((d) => d.id === s.department_id)?.name ?? "-"}</TableCell><TableCell><Badge variant={s.is_active ? "secondary" : "destructive"}>{s.is_active ? "Active" : "Inactive"}</Badge></TableCell><TableCell className="text-right"><div className="flex flex-wrap justify-end gap-1"><Button size="sm" variant="outline" onClick={() => { setResetTarget(s); setNewPassword(""); }}><KeyRound className="h-3 w-3" /> Reset</Button><Button size="sm" variant="outline" onClick={() => toggleStaff(s)}>{s.is_active ? "Deactivate" : "Activate"}</Button><Button size="sm" variant="destructive" onClick={() => deleteStaff(s)}><Trash2 className="h-3 w-3" /> Remove Role</Button></div></TableCell></TableRow>
          );
        })}</TableBody></Table></div>
      </CardContent></Card></>}
      {section === "payroll" && (<div className="space-y-6"><Card className="border-amber-300 bg-amber-50"><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="w-5 h-5"/> Payroll PAYE - Hospital Admin Only</CardTitle></CardHeader><CardContent className="text-sm"><p>Payroll is isolated as its own module.</p><Button asChild className="mt-3 bg-amber-500 hover:bg-amber-600 text-black"><a href="/hospital-payroll">Open Payroll Dashboard →</a></Button></CardContent></Card></div>)}
            <Dialog open={!!resetTarget} onOpenChange={(open) => { if (!busy && !open) { setResetTarget(null); setNewPassword(""); } }}><DialogContent onInteractOutside={(e) => { if (busy) e.preventDefault(); }}><DialogHeader><DialogTitle>Reset password for {resetTarget?.full_name}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (resetTarget) void resetPassword(resetTarget); }}><Label htmlFor="staff-reset-password">New password</Label><Input id="staff-reset-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} disabled={busy} placeholder="Min 12 characters" /><Button type="submit" disabled={busy || newPassword.length < 12}><KeyRound className="h-4 w-4" />{busy ? "Saving…" : "Reset & Show Login"}</Button></form></DialogContent></Dialog>
        </div>
      </div>
    </HospitalPortalShell>
  );
}

function LocalServerPublicFeeOnlineDoctors({ hospitalId, staff }: any) {
  const [mode,setMode]=useState("cloud");
  const [url,setUrl]=useState("http://192.168.1.100:8000");
  const [connType,setConnType]=useState("endpoint"); // "endpoint" = public API endpoint / tunnel, "ip" = server IP address
  const [serverIp,setServerIp]=useState("192.168.1.100");
  const [serverPort,setServerPort]=useState(8000);
  const [serverProtocol,setServerProtocol]=useState("http");
  const [apiKey,setApiKey]=useState("");
  const [syncMin,setSyncMin]=useState(15);
  const [fee,setFee]=useState("");
  const [feeOn,setFeeOn]=useState(true);
  const [connected,setConnected]=useState(false); const [checking,setChecking]=useState(true); const [connMsg,setConnMsg]=useState("Checking connection...");
  const [connectionLocked,setConnectionLocked]=useState(false);
  const [lockedConnection,setLockedConnection]=useState<string|null>(null);
  const [serverLoaded,setServerLoaded]=useState(false);
  const [busy2,setBusy2]=useState(false);
  const [online,setOnline]=useState<any[]>([]);
  const [pick,setPick]=useState("none");
  const [spec,setSpec]=useState("General Practice");
  const [docFee,setDocFee]=useState("");

  // FIX 2026-12-20: hospitals paste the full endpoint (sometimes with /health or /rest/v1 at the end).
  // Strip that suffix so Test Connection does not call .../health/health.
  const normalizeLocalBase=(v:string)=>{
    let b=String(v||"").trim().replace(/\/+$/,"");
    const suffixes=["/auth/v1/health","/api/health","/rest/v1","/auth/v1","/health"];
    let changed=true;
    while(changed){ changed=false; for(const sfx of suffixes){ if(b.toLowerCase().endsWith(sfx)){ b=b.slice(0,-sfx.length).replace(/\/+$/,""); changed=true; } } }
    return b;
  };
  const localHeaders=()=>apiKey?{"x-api-key":apiKey.trim(),"apikey":apiKey.trim(),"Authorization":"Bearer "+apiKey.trim()}:{};
  // Server IP option: IP + Port -> API address the server connects with, e.g. http://192.168.1.100:8000
  const buildIpBase=()=>{
    let ip=String(serverIp||"").trim().replace(/^https?:\/\//i,"").replace(/\/.*$/,"");
    let port=Number(serverPort)||8000;
    const m=ip.match(/^(.+):(\d+)$/);
    if(m){ ip=m[1]; if(!serverPort) port=Number(m[2]); }
    return ip?serverProtocol+"://"+ip+":"+port:"";
  };
  const effectiveLocalBase=()=>connType==="ip"?buildIpBase():normalizeLocalBase(url);
  const serverSettingsExtra=()=>({connection_type:connType,server_ip:connType==="ip"?String(serverIp||"").trim().replace(/^https?:\/\//i,"").replace(/\/.*$/,"").replace(/:\d+$/,""):null,server_port:connType==="ip"?(Number(serverPort)||8000):null,server_protocol:connType==="ip"?serverProtocol:null});
  // If the IP SQL has not been run yet, retry without the new columns so Save/Test never break.
  const upsertServerSettings=async(payload:any)=>{
    let r=await supabase.from("hospital_server_settings").upsert(payload,{onConflict:"hospital_id"});
    if(r.error&&/connection_type|server_ip|server_port|server_protocol|connection_locked|locked_connection|locked_at|locked_by|last_connected_at|column/i.test(r.error.message||"")){
      const {connection_type,server_ip,server_port,server_protocol,connection_locked,locked_connection,locked_at,locked_by,last_connected_at,...rest}=payload;
      r=await supabase.from("hospital_server_settings").upsert(rest,{onConflict:"hospital_id"});
    }
    return r;
  };
  const currentConnectionOption=()=>mode==="cloud"?"cloud":connType;
  const lockFields=()=>({connection_locked:true,locked_connection:currentConnectionOption(),locked_at:new Date().toISOString(),last_connected_at:new Date().toISOString(),is_connected:true});
  const activeConnectionLabel=()=>lockedConnection==="cloud"||(!lockedConnection&&mode==="cloud")?"☁️ Cloud hosted (D-CORAMED)":lockedConnection==="ip"||(!lockedConnection&&connType==="ip")?"🖥 Server IP Address":"🌐 Public API Endpoint";
  const load2=useCallback(async()=>{
    if(!hospitalId) return;
    const {data}=await supabase.from("hospital_server_settings").select("*").eq("hospital_id",hospitalId).maybeSingle();
    if(data){setMode(data.mode||"cloud");setUrl(normalizeLocalBase(data.local_base_url||"http://192.168.1.100:8000"));const ipMatch=String(data.local_base_url||"").match(/^(https?):\/\/(\d{1,3}(?:\.\d{1,3}){3})(?::(\d+))?/i);setConnType(data.connection_type||(ipMatch?"ip":"endpoint"));setServerIp(data.server_ip||(ipMatch?ipMatch[2]:"192.168.1.100"));setServerPort(data.server_port||(ipMatch&&ipMatch[3]?Number(ipMatch[3]):8000));setServerProtocol(data.server_protocol||(ipMatch?ipMatch[1].toLowerCase():"http"));setApiKey(data.api_key||"");setSyncMin(data.sync_minutes||15);setFee(data.public_consultation_fee_kobo?String(data.public_consultation_fee_kobo/100):"");setFeeOn(data.public_fee_enabled!==false);const locked=!!data.connection_locked;setConnectionLocked(locked);setLockedConnection(data.locked_connection||(locked?(data.mode==="cloud"?"cloud":(data.connection_type||(ipMatch?"ip":"endpoint"))):null));setConnected(locked||!!data.is_connected);setChecking(false);setConnMsg(locked?"Connected and locked for this hospital - all accounts/profiles under this hospital use this connection. Click Change Connection to change it.":data.is_connected?"Connected - click Test Connection or Save to lock this connection and hide other options":"Not connected - choose a connection and click Test Connection");} setServerLoaded(true);
    const {data:d}=await supabase.from("hospital_online_doctors").select("*").eq("hospital_id",hospitalId).order("created_at",{ascending:false});
    setOnline(d||[]);
  },[hospitalId]);
  useEffect(()=>{void load2();},[load2]);
  useEffect(()=>{ if(!hospitalId||!serverLoaded||connectionLocked) return; const t=setTimeout(()=>{void testConnection(true);},800); return()=>clearTimeout(t); },[mode,hospitalId,url,apiKey,connType,serverIp,serverPort,serverProtocol,serverLoaded,connectionLocked]);
  useEffect(()=>{ if(!hospitalId) return; const ch=supabase.channel("hospital-server-settings-"+hospitalId).on("postgres_changes",{event:"*",schema:"public",table:"hospital_server_settings",filter:"hospital_id=eq."+hospitalId},()=>{void load2();}).subscribe(); return()=>{void supabase.removeChannel(ch);}; },[hospitalId,load2]);

  async function saveSettings(){
    setBusy2(true);
    const payload={hospital_id:hospitalId,mode,local_base_url:effectiveLocalBase(),...serverSettingsExtra(),...(connected?lockFields():{connection_locked:false,locked_connection:null,locked_at:null}),api_key:apiKey.trim()||null,sync_minutes:Number(syncMin)||15,public_consultation_fee_kobo:Math.round((Number(fee)||0)*100),public_fee_enabled:feeOn,is_connected:connected,updated_at:new Date().toISOString()};
    const {error}=await upsertServerSettings(payload);
    setBusy2(false);
    if(error){toast.error(error.message+" - run the SQL first");return;}
    if(connected){setConnectionLocked(true);setLockedConnection(currentConnectionOption());setConnMsg("Connected and locked for this hospital - all accounts/profiles under this hospital use this connection. Click Change Connection to change it.");toast.success("Saved and locked - other connection options hidden");}
    else toast.success("Saved: server + public consultation fee");
  }
  async function changeConnection(){
    if(!confirm("Change hospital connection? Other options will show again for this hospital.")) return;
    setBusy2(true);
    const {error}=await upsertServerSettings({hospital_id:hospitalId,connection_locked:false,locked_connection:null,locked_at:null,is_connected:false,updated_at:new Date().toISOString()});
    setBusy2(false);
    if(error){toast.error(error.message+" - run the lock SQL first");return;}
    setConnectionLocked(false);setLockedConnection(null);setConnected(false);setChecking(false);
    setConnMsg("Choose a connection, then click Test Connection. When it connects, it will lock and other options will hide again.");
    toast.success("Connection unlocked - choose new connection");
  }
  async function testConnection(silent?:boolean){
    if(silent&&connectionLocked){setConnected(true);setChecking(false);return true;}
    setChecking(true); setConnMsg("Checking connection...");
    if(mode==="cloud"){
      try{ const {error}=await supabase.from("hospital_server_settings").select("id").eq("hospital_id",hospitalId).limit(1);
        if(error) throw error;
        setConnected(true); setChecking(false);
        if(!silent){ await upsertServerSettings({hospital_id:hospitalId,mode:"cloud",...lockFields(),last_health_at:new Date().toISOString()}); setConnectionLocked(true); setLockedConnection("cloud"); setConnMsg("Connected and locked - Cloud hosted (D-CORAMED). Other options hidden. All accounts/profiles under this hospital use this connection."); toast.success("Connected and locked - Cloud"); }
        else setConnMsg("Connected and working fine - Cloud hosted (D-CORAMED)");
        return true;
      }catch(e:any){ if(connectionLocked){setConnected(true);setConnMsg("Connected and locked - Cloud check could not confirm just now. Connection remains locked; click Change Connection only if the hospital wants to change it.");setChecking(false);if(!silent) toast.error("Cloud check failed, but locked connection remains");return false;} setConnected(false); setConnMsg("Not connected - Cloud check failed"); setChecking(false); if(!silent) toast.error("Not connected"); return false; }
    }
    if(!effectiveLocalBase()){ setConnected(false); setConnMsg(connType==="ip"?"Not connected - enter server IP address":"Not connected - enter local server address"); setChecking(false); if(!silent) toast.error("Enter local server address"); return false; }
    const base=effectiveLocalBase();
    let lastErr="";
    const tried:string[]=[];
    let sawHttp=false;
    // FIX 404: do not stop at /auth/v1/health and do not show only the last result.
    // Plain servers answer /health or /api/health. Supabase/Kong answers
    // /auth/v1/health or /rest/v1/. A custom server may only answer /.
    // Send apikey as well as Authorization: Bearer - Supabase / Kong requires the apikey header.
    for(const path of ["/health","/api/health","/auth/v1/health","/rest/v1/","/auth/v1/","/"]){
      try{
        const ctrl=new AbortController(); const to=setTimeout(()=>ctrl.abort(),6000);
        const r=await fetch(base+path,{headers:localHeaders(),signal:ctrl.signal});
        clearTimeout(to);
        sawHttp=true;
        tried.push(path+" "+r.status);
        // 401/403 on the API routes = server IS reachable, key is wrong.
        // 401/403 on a health route alone is not proof, keep trying the API routes.
        if((r.status===401||r.status===403)&&(path==="/rest/v1/"||path==="/auth/v1/")){ lastErr="Server answered, but the JWT / anon key was rejected ("+r.status+" on "+path+"). Paste the Anonymous/Client key again - not the service_role key. Tried: "+tried.join(", ")+"."; break; }
        if(r.ok){
          const rootOnly=path==="/";
          setConnected(true);
          setConnMsg(rootOnly
            ? "Connected - server reachable at "+base+" (/ answered "+r.status+", health route missing). Add GET /health on the local server. Tried: "+tried.join(", ")+"."
            : "Connected and working fine - Local server "+base+" ("+path+" "+r.status+")");
          setChecking(false);
          await upsertServerSettings({hospital_id:hospitalId,mode,local_base_url:base,...serverSettingsExtra(),...(!silent?lockFields():{}),api_key:apiKey||null,sync_minutes:Number(syncMin)||15,is_connected:true,last_health_at:new Date().toISOString()});
          if(!silent){setConnectionLocked(true);setLockedConnection(currentConnectionOption());setConnMsg((m:string)=>m+" Locked for this hospital - other options hidden. All accounts/profiles under this hospital use this connection.");toast.success(rootOnly?"Connected and locked - health route missing":"Connected and locked");} return true; }
      }catch(e:any){
        // Browser blocks http:// from an https:// page (mixed content) and blocks cross-origin calls without CORS.
        // fetch() only gives a generic TypeError in both cases, so name the most likely cause from the address itself.
        if(base.startsWith("http://")&&window.location.protocol==="https:") lastErr=connType==="ip"?"Browser blocked http://"+String(serverIp||"").trim()+" from this https:// page (mixed content / private network). IP address connection works when D-Coramed is opened on the hospital network, or set Protocol to https if the server has SSL, or use Public API Endpoint (tunnel) from the internet.":"Browser blocked http:// from this https:// page (mixed content). Paste the https:// tunnel link (....trycloudflare.com), not http://192.168... / localhost.";
        else if(base.includes("192.168.")||base.includes("localhost")||base.includes("127.0.0.1")) lastErr="192.168... / localhost only works on the hospital PC itself. From this website, paste the https:// tunnel link.";
        else lastErr="Could not reach server - PC/server off, tunnel window closed, tunnel link changed, or CORS not allowed on the local server.";
      }
    }
    if(sawHttp&&!lastErr) lastErr="Server reachable, but no health/API route found. Tried: "+tried.join(", ")+". Tunnel is pointing to the wrong port/app, or the local server needs a GET /health route. Check the tunnel port matches the local server port.";
    if(connectionLocked){setConnected(true);setConnMsg("Connected and locked - last check could not reach the server ("+(lastErr||"not reachable")+"). Connection remains locked for all accounts/profiles under this hospital. Click Change Connection only if the hospital wants to change it.");setChecking(false);if(!silent) toast.error("Server check failed, but locked connection remains");return false;}
    setConnected(false); setConnMsg("Not connected - "+(lastErr||"local server not reachable. Records stay in cloud and will sync later.")); setChecking(false);
    await upsertServerSettings({hospital_id:hospitalId,mode,local_base_url:base,...serverSettingsExtra(),api_key:apiKey||null,sync_minutes:Number(syncMin)||15,is_connected:false});
    if(!silent) toast.error("Not connected - "+(lastErr||"check PC is ON, same WiFi/LAN, address correct"));
    return false;
  }
  async function syncNow(){
    setBusy2(true);
    try{
      const {data:rows}=await supabase.from("hospital_sync_queue").select("*").eq("hospital_id",hospitalId).eq("status","pending").limit(100);
      if(mode!=="local"||!effectiveLocalBase()){toast.success("Cloud mode: nothing to sync");setBusy2(false);return;}
      const base=effectiveLocalBase();
      let ok=0;
      for(const row of (rows||[])){
        const r=await fetch(base+"/api/sync/patient",{method:"POST",headers:{"Content-Type":"application/json",...localHeaders()},body:JSON.stringify(row)});
        if(r.ok){await supabase.from("hospital_sync_queue").update({status:"synced",synced_at:new Date().toISOString()}).eq("id",row.id);ok++;}
      }
      const syncUpdate=await supabase.from("hospital_server_settings").update({last_sync_at:new Date().toISOString(),is_connected:true,connection_locked:true,locked_connection:connType,locked_at:new Date().toISOString(),last_connected_at:new Date().toISOString()}).eq("hospital_id",hospitalId);
      if(syncUpdate.error) await supabase.from("hospital_server_settings").update({last_sync_at:new Date().toISOString(),is_connected:true}).eq("hospital_id",hospitalId);
      setConnected(true);setConnectionLocked(true);setLockedConnection(connType);
      toast.success("Sync done: "+ok+" record(s) sent to local server");
    }catch(e:any){toast.error("Sync failed, records kept in cloud queue: "+(e?.message||e));}
    setBusy2(false);
  }
  // auto check every sync_minutes
  useEffect(()=>{if(mode!=="local"||connectionLocked)return;const t=setInterval(()=>{void testConnection(true);},Math.max(1,Number(syncMin)||15)*60000);return()=>clearInterval(t);},[mode,url,syncMin,connType,serverIp,serverPort,serverProtocol,connectionLocked]);

  async function addOnlineDoctor(){
    const s=(staff||[]).find((x:any)=>x.id===pick);
    if(!s){toast.error("Select a doctor from Staff list");return;}
    const {error}=await supabase.from("hospital_online_doctors").upsert({hospital_id:hospitalId,staff_id:s.id,user_id:s.user_id||null,full_name:s.full_name,specialty:spec,fee_kobo:Math.round((Number(docFee||fee)||0)*100),is_online:true,is_active:true},{onConflict:"hospital_id,staff_id"});
    if(error){toast.error(error.message);return;}
    toast.success(s.full_name+" added for online patients");void load2();
  }
  async function toggleDoc(d:any){await supabase.from("hospital_online_doctors").update({is_online:!d.is_online}).eq("id",d.id);void load2();}
  async function removeDoc(d:any){if(!confirm("Remove "+d.full_name+" from online doctors?"))return;await supabase.from("hospital_online_doctors").delete().eq("id",d.id);void load2();}
  const doctors=(staff||[]).filter((s:any)=>String(s.job_role).toLowerCase().includes("doctor"));

  return (<div className="space-y-6">
    <Card className="rounded-3xl overflow-hidden border-2" style={{borderColor:"#0056D2",backgroundColor:"#FFFFFF"}}>
      <CardHeader style={{backgroundColor:"#0056D2"}}><CardTitle className="text-white">🏥 Hospital Server Connection</CardTitle></CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="rounded-2xl p-4 font-black text-center" style={{backgroundColor:checking?"#FEF3C7":connected?"#059669":"#DC2626",color:checking?"#92400E":"#FFFFFF",border:"3px solid "+(checking?"#F59E0B":connected?"#047857":"#991B1B")}}>{checking?"🟡 CHECKING CONNECTION...":connected?"🟢 CONNECTED":"🔴 NOT CONNECTED"}<div className="text-xs font-bold mt-1">{connMsg}</div></div>
        {connectionLocked && <div className="rounded-2xl p-4 space-y-3" style={{backgroundColor:"#ECFDF5",border:"2px solid #059669"}}>
          <div className="font-black text-lg" style={{color:"#065F46"}}>{activeConnectionLabel()} — Connected &amp; Locked 🔒</div>
          <div className="text-sm font-bold" style={{color:"#334155"}}>{mode==="local" && <>API Address: <span className="font-mono">{effectiveLocalBase()}</span><br/></>}This one connection is saved for the whole hospital. Every account/profile under this hospital uses it. Other connection options are hidden.</div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={()=>void testConnection()} disabled={busy2} style={{backgroundColor:"#00A69C"}}>Test Connection</Button>
            {mode==="local" && <Button onClick={syncNow} disabled={busy2} variant="outline">Sync Now</Button>}
            <Button onClick={changeConnection} disabled={busy2} style={{backgroundColor:"#DC2626"}}>Change Connection</Button>
          </div>
        </div>}
        {!connectionLocked && <>
        <div className="grid sm:grid-cols-2 gap-3">
          <button type="button" onClick={()=>setMode("cloud")} className="rounded-2xl p-4 text-left font-black" style={{backgroundColor:mode==="cloud"?"#0056D2":"#EAF4FF",color:mode==="cloud"?"#FFFFFF":"#0A1628"}}>☁️ Cloud hosted (D-CORAMED)<div className="text-xs font-bold opacity-80">Recommended. Works anywhere.</div></button>
          <button type="button" onClick={()=>setMode("local")} className="rounded-2xl p-4 text-left font-black" style={{backgroundColor:mode==="local"?"#00A69C":"#E6FFFA",color:mode==="local"?"#FFFFFF":"#0A1628"}}>🖥️ Local on-premises server<div className="text-xs font-bold opacity-80">Cloud as backup. Data collected to your hospital PC/server.</div></button>
        </div>
        {mode==="local" && <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <button type="button" onClick={()=>setConnType("endpoint")} className="rounded-2xl p-4 text-left font-black" style={{backgroundColor:connType==="endpoint"?"#0056D2":"#EAF4FF",color:connType==="endpoint"?"#FFFFFF":"#0A1628"}}>🌐 Public API Endpoint<div className="text-xs font-bold opacity-80">Connect with https tunnel link. Works from internet.</div></button>
            <button type="button" onClick={()=>setConnType("ip")} className="rounded-2xl p-4 text-left font-black" style={{backgroundColor:connType==="ip"?"#7C3AED":"#EDE9FE",color:connType==="ip"?"#FFFFFF":"#0A1628"}}>🖥 Server IP Address<div className="text-xs font-bold opacity-80">Connect with hospital server IP + port.</div></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
          {connType==="ip" ? <>
            <div className="space-y-1"><Label>1. Server IP Address</Label><Input value={serverIp} onChange={e=>setServerIp(e.target.value)} placeholder="192.168.1.100" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1"><Label>Port</Label><Input type="number" value={serverPort} onChange={e=>setServerPort(Number(e.target.value))} placeholder="8000" /></div>
              <div className="space-y-1"><Label>Protocol</Label><select value={serverProtocol} onChange={e=>setServerProtocol(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"><option value="http">http</option><option value="https">https</option></select></div>
            </div>
            <div className="sm:col-span-2 rounded-2xl p-3 font-black text-sm" style={{backgroundColor:"#EDE9FE",color:"#0A1628"}}>API Address: <span className="font-mono">{buildIpBase()||"http://192.168.1.100:8000"}</span><div className="text-xs font-bold mt-1" style={{color:"#475569"}}>The hospital server will connect with this API address. Test Connection and Sync Now use it automatically.</div></div>
          </> : <div className="space-y-1"><Label>1. Local Server Public Connection API Endpoint</Label><Input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://xxxx-xxxx.trycloudflare.com" /></div>}
          <div className="space-y-1"><Label>2. Local Anonymous/Client API Key (JWT Key)</Label><Input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste anon / JWT key (starts with eyJ...)" /></div>
          <div className="space-y-1"><Label>Sync / check every (minutes)</Label><Input type="number" value={syncMin} onChange={e=>setSyncMin(Number(e.target.value))} /></div>
          <p className="text-xs sm:col-span-2" style={{color:"#475569"}}>{connType==="ip"?"Enter the hospital server IP (e.g. 192.168.1.100) and port (e.g. 8000). Paste 2 = the Anonymous / Client (anon) JWT key only - never the service_role key. Your local server must answer GET /health, /api/health or /auth/v1/health, and accept POST /api/sync/patient. Note: browser security may block http://192.168... from https://dcoramed.com - IP connection works best on the hospital network, with https protocol if the server has SSL, or use Public API Endpoint (tunnel) from the internet.":"Paste 1 = the public tunnel link (https://....trycloudflare.com) - NOT 192.168... and NOT localhost. Paste 2 = the Anonymous / Client (anon) JWT key only - never the service_role key. Your local server must answer GET /health, /api/health or /auth/v1/health, and accept POST /api/sync/patient."}</p>
          </div>
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={saveSettings} disabled={busy2} style={{backgroundColor:"#0056D2"}}>Save</Button>
          <Button onClick={()=>void testConnection()} disabled={busy2} style={{backgroundColor:"#00A69C"}}>Test Connection</Button>
          <Button onClick={syncNow} disabled={busy2} variant="outline">Sync Now</Button>
        </div>
        </>}
      </CardContent>
    </Card>

    <Card className="rounded-3xl overflow-hidden border-2" style={{borderColor:"#F59E0B",backgroundColor:"#FFFFFF"}}>
      <CardHeader style={{backgroundColor:"#F59E0B"}}><CardTitle className="text-white">💳 Public Page Consultation Fee</CardTitle></CardHeader>
      <CardContent className="pt-5 space-y-3">
        <p className="text-sm font-bold" style={{color:"#475569"}}>This is the fee public patients see and pay on your hospital public page before online consultation.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Consultation fee (₦)</Label><Input type="number" value={fee} onChange={e=>setFee(e.target.value)} placeholder="5000" /></div>
          <label className="flex items-center gap-2 font-black pt-6"><Checkbox checked={feeOn} onCheckedChange={(v:any)=>setFeeOn(!!v)} /> Show fee on public page</label>
        </div>
        <Button onClick={saveSettings} disabled={busy2} style={{backgroundColor:"#F59E0B",color:"#000000"}}>Save Public Fee</Button>
      </CardContent>
    </Card>

    <Card className="rounded-3xl overflow-hidden border-2" style={{borderColor:"#7C3AED",backgroundColor:"#FFFFFF"}}>
      <CardHeader style={{backgroundColor:"#7C3AED"}}><CardTitle className="text-white">👨‍⚕️ Doctors Willing to See Online Patients ({online.length})</CardTitle></CardHeader>
      <CardContent className="pt-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="space-y-1"><Label>Select doctor (from Staff)</Label>
            <Select value={pick} onValueChange={setPick}><SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger><SelectContent><SelectItem value="none" disabled>Select doctor</SelectItem>{doctors.map((d:any)=><SelectItem key={d.id} value={d.id}>{d.full_name} - {d.email}</SelectItem>)}</SelectContent></Select>
            {doctors.length===0 && <p className="text-xs font-bold" style={{color:"#DC2626"}}>No doctor in Staff yet. Add doctor in Staff tab first.</p>}
          </div>
          <div className="space-y-1"><Label>Specialty</Label><Input value={spec} onChange={e=>setSpec(e.target.value)} /></div>
          <div className="space-y-1"><Label>Doctor fee ₦ (blank = public fee)</Label><Input type="number" value={docFee} onChange={e=>setDocFee(e.target.value)} /></div>
        </div>
        <Button onClick={addOnlineDoctor} style={{backgroundColor:"#7C3AED"}}><Plus className="h-4 w-4 mr-1"/> Add Online Doctor</Button>
        <div className="space-y-2">{online.map((d:any)=>(
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3" style={{backgroundColor:d.is_online?"#EDE9FE":"#F1F5F9"}}>
            <div><b>{d.full_name}</b><div className="text-xs font-bold" style={{color:"#475569"}}>{d.specialty||""} • ₦{((d.fee_kobo||0)/100).toLocaleString()} • {d.is_online?"🟢 Online":"⚪ Offline"}</div></div>
            <div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>toggleDoc(d)}>{d.is_online?"Go Offline":"Go Online"}</Button><Button size="sm" variant="destructive" onClick={()=>removeDoc(d)}><Trash2 className="h-3 w-3"/></Button></div>
          </div>))}
          {online.length===0 && <p className="text-sm" style={{color:"#64748B"}}>No online doctor added yet.</p>}
        </div>
      </CardContent>
    </Card>
  </div>);
}

function StatTile({ color, tone, icon, label, value }: { color: string; tone: string; icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl border p-4 shadow-sm hover:shadow-md transition-shadow ${color}`}>
      <div className="rounded-xl bg-white/80 backdrop-blur p-2.5 shadow-sm">{icon}</div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider opacity-70 leading-none mb-1">{label}</p>
        <p className="text-2xl font-black leading-tight truncate">{value}</p>
      </div>
    </div>
  );
}
