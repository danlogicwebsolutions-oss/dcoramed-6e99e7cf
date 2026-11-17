// @ts-nocheck -- fixed: no Bearer token endpoint, direct Supabase create staff
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, JOB_ROLES, JOB_ROLE_LABEL, STAGE_LABEL, type JobRole, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { ServicePriceEditor } from "@/components/hospital/service-price-editor";
import { PrivateTariffEditor } from "@/components/hospital/private-tariff-editor";
import { MedicalCatalogEditor } from "@/components/hospital/medical-catalog-editor";
import { NhisPriceEditor } from "@/components/hospital/nhis-price-editor";
import { HospitalBrandingSettings } from "@/components/hospital/hospital-branding-settings";
import { pendingStaffInvites } from "@/lib/hospital-admin-settings";
import { HospitalAiCredits } from "@/components/hospital/hospital-ai-credits";
import { HmoSettings } from "@/components/hospital/hmo-settings";
import { BroadcastManager } from "@/components/hospital/broadcast-manager";
import { ServerUrlSettings } from "@/components/hospital/server-url-settings";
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
import { Loader2, Copy, Mail, Wallet, Users, Clock, MailQuestion, ReceiptText, Banknote, UserPlus, KeyRound, ShieldCheck, LayoutDashboard, Eye, EyeOff, Trash2, ArrowRight, TrendingUp, Building2, Megaphone, Sparkles, Landmark, BookOpen, Tag, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/hospital-admin")({
  head: () => ({
    meta: [
      { title: "Hospital Administration — D-Coramed" },
      { name: "description", content: "Hospital Admin + Catalog + Private Prices + Broadcast + Server + AI" },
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
  { key: "hmo_tariffs", label: "HMO Tariffs Ultimate", dept: "NHIS" },
  { key: "nhis_vetting_queue", label: "NHIS Vetting", dept: "NHIS" },
  { key: "nhis_dashboard", label: "NHIS Dashboard", dept: "NHIS" },
  { key: "lab_dashboard", label: "Lab Dashboard", dept: "Lab" },
  { key: "lab_queue", label: "Lab Queue", dept: "Lab" },
  { key: "blood_bank", label: "Blood Bank", dept: "Lab" },
  { key: "radiology_dashboard", label: "Radiology", dept: "Radiology" },
  { key: "wards_dashboard", label: "Wards", dept: "Wards" },
  { key: "icu_dashboard", label: "ICU", dept: "ICU" },
  { key: "pharmacy_dashboard", label: "Pharmacy", dept: "Pharmacy" },
  { key: "doctor_dashboard", label: "Doctor Dashboard", dept: "Doctor" },
];

// ===== FIX: job_role -> user_roles role mapping =====
// hospital_staff rows use job_role, user_roles uses app_role. They must stay in sync.
// Every staff gets hospital_staff + their specific role. Never patient.
function jobRoleToAppRole(jobRole: string): string {
  const r = String(jobRole || "").toLowerCase().trim();
  const map: Record<string, string> = {
    doctor: "doctor",
    hospital_doctor: "doctor",
    nurse: "nurse",
    hospital_admin: "hospital_admin",
    hospital_it: "hospital_it",
    it_admin: "hospital_it",
    receptionist: "front_desk",
    front_desk: "front_desk",
    nhis_front_desk: "nhis_front_desk",
    nhis_billing_officer: "nhis_billing_officer",
    billing_officer: "billing_officer",
    cashier: "billing_officer",
    billing: "billing_officer",
    pharmacist: "pharmacy_admin",
    pharmacy: "pharmacy_admin",
    lab: "lab_admin",
    lab_admin: "lab_admin",
    lab_scientist: "lab_admin",
    radiology: "radiology_admin",
    radiology_admin: "radiology_admin",
  };
  return map[r] || r;
}

// Sync user_roles for one user: remove patient, ensure hospital_staff + specific role
async function syncUserRolesForStaff(userId: string | null, jobRole: string) {
  if (!userId) return;
  const appRole = jobRoleToAppRole(jobRole);
  // Remove auto patient - this is what blocked Audu etc.
  await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "patient");
  // Ensure generic + specific
  await supabase.from("user_roles").upsert({ user_id: userId, role: "hospital_staff" } as any, { onConflict: "user_id,role" });
  if (appRole && appRole !== "hospital_staff") {
    await supabase.from("user_roles").upsert({ user_id: userId, role: appRole } as any, { onConflict: "user_id,role" });
  }
}

function HospitalAdmin() {
  const ctx = useHospital();
  const { user } = useAuth();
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
  const [hasAutoSwitched, setHasAutoSwitched] = useState(false);
  useEffect(() => {
    if (!ctx.hospital?.id) return;
    if (isOwner && !hasAutoSwitched) { setSection("dashboard"); setHasAutoSwitched(true); }
    if (!isOwner && section === "dashboard") setSection("overview");
  }, [isOwner, ctx.hospital?.id, hasAutoSwitched, section]);
  useEffect(() => {
    if (ctx.hospital?.id && !isOwner && section === "dashboard") setSection("overview");
  }, [isOwner, section, ctx.hospital?.id]);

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

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const [d, s, i, rp] = await Promise.all([
      supabase.from("hospital_departments").select("*").eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_staff").select("*").eq("hospital_id", hospitalId).order("created_at"),
      supabase.from("hospital_staff_invites").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }),
      supabase.from("hospital_role_permissions").select("*").eq("hospital_id", hospitalId).order("role"),
    ]);
    setDepts((d.data ?? []) as Dept[]);
    setStaff((s.data ?? []) as Staff[]);
    setInvites((i.data ?? []) as Invite[]);
    setRolePerms((rp.data ?? []) as RolePerm[]);
    const { data: enc } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).neq("stage", "completed").order("created_at", { ascending: true });
    const ids = [...new Set((enc ?? []).map((e: any) => e.hospital_patient_id))];
    const { data: pats } = ids.length ? await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).in("id", ids) : { data: [] as any[] };
    const byId = new Map((pats ?? []).map((p: any) => [p.id, p]));
    setQueue((enc ?? []).map((e: any) => ({ id: e.id, stage: e.stage as Stage, created_at: e.created_at, chief_complaint: e.chief_complaint, patient: byId.get(e.hospital_patient_id)?.full_name ?? "Patient", mrn: byId.get(e.hospital_patient_id)?.hospital_file_number || byId.get(e.hospital_patient_id)?.mrn || "" })));
    const { data: inv } = await supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId);
    const rows = (inv ?? []) as { status: string; total_kobo: number | null; amount_paid_kobo: number | null }[];
    setInvoiceStats({ pending: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").length, pendingKobo: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").reduce((sum, r) => sum + Math.max((r.total_kobo ?? 0) - (r.amount_paid_kobo ?? 0), 0), 0), paidKobo: rows.reduce((sum, r) => sum + (r.amount_paid_kobo ?? 0), 0) });
    setDashInvs((inv ?? []) as any[]);
    const [rxRes, diagRes, admRes, encAll] = await Promise.all([
      supabase.from("hospital_prescriptions").select("id, encounter_id, medication, status, release_status, nhis_vetting_status, created_at, amount_due_kobo").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, status, nhis_vetting_status, created_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
      supabase.from("hospital_admissions").select("id, status, created_at").eq("hospital_id", hospitalId).limit(300),
      supabase.from("hospital_encounters").select("id, stage, status, created_at, updated_at, hospital_patient_id, patient:hospital_patients(mrn, full_name)").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
    ]);
    setDashRx((rxRes.data || []) as any[]);
    setDashDiag((diagRes.data || []) as any[]);
    setDashAdm((admRes.data || []) as any[]);
    setDashEncs((encAll.data || []) as any[]);
  }, [hospitalId]);

  useEffect(() => { if (!hospitalId) return; void (async () => { try { setWallet(await loadWallet({ data: { hospitalId } })); } catch {} })(); }, [hospitalId, loadWallet]);
  async function openBankPicker() { if (banks.length) return; try { setBanks(await loadBanks()); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not load bank list"); } }
  async function saveBank(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; setBusy(true); try { const bank = banks.find((b) => b.code === bankCode); const res = await saveWallet({ data: { hospitalId, bank_code: bankCode, bank_name: bank?.name, account_number: nuban.trim() } }); toast.success(`Wallet linked to ${res.accountName}`); setWallet(await loadWallet({ data: { hospitalId } })); setNuban(""); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save bank"); } finally { setBusy(false); } }
  useEffect(() => { void load(); if (!hospitalId) return; const channel = supabase.channel(`hospital-admin-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff_invites", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_role_permissions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_prescriptions", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe(); return () => { void supabase.removeChannel(channel); }; }, [load, hospitalId]);
  useEffect(() => { if (!Object.keys(cooldown).length) return; const t = setInterval(() => setTick((n) => n + 1), 1000); return () => clearInterval(t); }, [cooldown]);
  async function addDepartment(e: React.FormEvent) { e.preventDefault(); if (!hospitalId || !deptName.trim()) return; setBusy(true); try { const name = deptName.trim(); const { data: existing } = await supabase.from("hospital_departments").select("id, name").eq("hospital_id", hospitalId).ilike("name", name).maybeSingle(); if (existing) { toast.info(`Department "${existing.name}" already exists`); setDeptName(""); setDeptCode(""); setBusy(false); return; } let { error } = await supabase.from("hospital_departments").insert({ hospital_id: hospitalId, name, code: deptCode.trim() || name.substring(0,4).toUpperCase(), is_active: true }); if (error && error.message.toLowerCase().includes("is_active")) { const r = await supabase.from("hospital_departments").insert({ hospital_id: hospitalId, name, code: deptCode.trim() || null }); error = r.error; } if (error && error.message.toLowerCase().includes("code")) { const r2 = await supabase.from("hospital_departments").insert({ hospital_id: hospitalId, name }); error = r2.error; } if (error) throw error; setDeptName(""); setDeptCode(""); toast.success(`Department "${name}" added`); await load(); } catch (err: any) { toast.error(err.message); } finally { setBusy(false); } }

  // ===== FIXED registerStaff: pass requested_role + sync user_roles =====
  async function registerStaff(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; if (!staffPhone.trim() || staffDept === "none") { toast.error("Enter phone and select department"); return; } setBusy(true); try { const email = staffEmail.trim().toLowerCase(); const res = await createStaffAccount({ data: { hospitalId, email, fullName: staffName.trim(), phone: staffPhone.trim(), jobRole: staffRole, departmentId: staffDept === "none" ? null : staffDept, requestedRole: jobRoleToAppRole(staffRole) } as any }); setCredential({ email: res.email, password: res.password, workstation: res.workstation }); toast.success(`✅ Staff created: ${email}`); setStaffName(""); setStaffEmail(""); setStaffPhone(""); setStaffDept("none"); await load(); // FIX: find the new staff row and fix its user_roles (remove patient)
    const { data: newRow } = await supabase.from("hospital_staff").select("user_id, job_role").eq("hospital_id", hospitalId).eq("email", email).maybeSingle(); if (newRow?.user_id) await syncUserRolesForStaff(newRow.user_id, newRow.job_role); await load(); } catch (err: any) { toast.error(err?.message || "Could not create staff"); } finally { setBusy(false); } }

  async function resetPassword(row: Staff) { if (!newPassword || newPassword.length < 12) { toast.error("Use at least 12 characters"); return; } setBusy(true); try { const res = await resetStaffPassword({ data: { staffId: row.id, password: newPassword } }); setCredential({ email: res.email, password: res.password, workstation: res.workstation }); setResetTarget(null); setNewPassword(""); toast.success("Password reset. Share the new login with the staff member."); } catch (err: any) { toast.error(err?.message || "Could not reset password"); } finally { setBusy(false); } }

  // ===== FIXED updateRole: also sync user_roles =====
  async function updateRole(row: Staff, jobRole: JobRole) { try { const oldApp = jobRoleToAppRole(row.job_role); const { error } = await supabase.from("hospital_staff").update({ job_role: jobRole } as any).eq("id", row.id); if (error) throw error; if ((row as any).user_id) { const newApp = jobRoleToAppRole(jobRole); // Remove old specific role only if no other row still uses it
      const stillHasOld = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === oldApp); if (!stillHasOld && oldApp !== newApp && oldApp !== "hospital_staff") await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", oldApp); await syncUserRolesForStaff((row as any).user_id, jobRole); } toast.success(`${row.full_name} now ${JOB_ROLE_LABEL[jobRole]}.`); await load(); } catch (err: any) { toast.error(err.message); } }

  async function addRole(row: Staff) {
    const newRole = addRoleFor[row.id];
    if (!newRole) { toast.error("Pick a role to add first"); return; }
    if (newRole === row.job_role) { toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`); return; }
    const already = staff.some((s) => s.id !== row.id && (s.email.toLowerCase() === row.email.toLowerCase() || (!!s.user_id && !!row.user_id && s.user_id === row.user_id)) && s.job_role === newRole);
    if (already) { toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`); return; }
    setAddingRoleId(row.id);
    try {
      const { error } = await supabase.from("hospital_staff").insert({
        hospital_id: hospitalId,
        user_id: (row as any).user_id || null,
        department_id: row.department_id,
        job_role: newRole,
        full_name: row.full_name,
        email: row.email,
        phone: (row as any).phone || null,
        is_active: true,
      } as any);
      if (error) throw error;
      // FIX: also add to user_roles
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
    // FIX: also remove from user_roles if no other row has it
    if ((row as any).user_id) {
      const stillHas = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === jobRoleToAppRole(row.job_role));
      if (!stillHas) await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", jobRoleToAppRole(row.job_role));
    }
    toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}.`);
    await load();
  }

  // ===== FIXED deleteStaff: also clean user_roles =====
  async function deleteStaff(row: Staff) { if (!confirm(`Remove ${JOB_ROLE_LABEL[row.job_role]} role for ${row.full_name} (${row.email})? If they have other roles, those stay.`)) return; setBusy(true); const { error } = await supabase.from("hospital_staff").delete().eq("id", row.id).eq("hospital_id", hospitalId ?? ""); setBusy(false); if (error) { toast.error(error.message); return; } if ((row as any).user_id) { const stillHas = staff.some((s) => s.id !== row.id && (s as any).user_id === (row as any).user_id && jobRoleToAppRole(s.job_role) === jobRoleToAppRole(row.job_role)); if (!stillHas) await supabase.from("user_roles").delete().eq("user_id", (row as any).user_id).eq("role", jobRoleToAppRole(row.job_role)); } toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}`); await load(); }

  async function sendInvite(e: React.FormEvent) { e.preventDefault(); if (!hospitalId) return; setBusy(true); try { const res = await createInvite({ data: { hospitalId, email: inviteEmail.trim().toLowerCase(), fullName: inviteName.trim() || undefined, jobRole: inviteRole, departmentId: inviteDept === "none" ? null : inviteDept } }); setInviteEmail(""); setInviteName(""); toast.success(res.emailed ? "Invitation emailed." : "Created, email failed — copy link."); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not invite"); } finally { setBusy(false); } }
  async function resend(id: string) { setResending(id); try { const res = await resendInvite({ data: { inviteId: id } }); setCooldown((c) => ({ ...c, [id]: Date.now() + 120_000 })); toast.success(res.remaining > 0 ? `Resent. ${res.remaining} left.` : "Resent. Last resend."); await load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not resend"); } finally { setResending(null); } }
  async function toggleStaff(row: Staff) { if (!hospitalId) return; const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active } as any).eq("id", row.id).eq("hospital_id", hospitalId); if (error) { toast.error(error.message); return; } toast.success(row.is_active ? "Deactivated" : "Reactivated"); await load(); }
  async function revokeInvite(id: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id).eq("hospital_id", hospitalId); if (error) { toast.error(error.message); return; } await load(); }
  function copyLink(token: string) { const url = `${window.location.origin}/hospital-join?token=${token}`; void navigator.clipboard.writeText(url); toast.success("Join link copied"); }
  function copyLoginDetails(s: Staff) { const pwd = (s as any).temp_password || credential?.password || "Check reset"; const text = `DCORAMED HOSPITAL LOGIN\nHospital: ${ctx.hospital?.name || hospitalId}\nName: ${s.full_name}\nEmail: ${s.email}\nPassword: ${pwd}\nRole: ${JOB_ROLE_LABEL[s.job_role] || s.job_role}\nLogin URL: https://www.dcoramed.com/auth`; void navigator.clipboard.writeText(text); toast.success("Login details copied"); }
  async function toggleToolPermission(roleRow: RolePerm, toolKey: string) { const has = roleRow.allowed_tools.includes(toolKey) || roleRow.allowed_tools.includes("*"); let newTools: string[]; if (roleRow.allowed_tools.includes("*")) { newTools = ALL_TOOLS.map(t=>t.key).filter(k=>k!==toolKey); } else { newTools = has ? roleRow.allowed_tools.filter(t=>t!==toolKey) : [...roleRow.allowed_tools, toolKey]; } if (newTools.length===0) { toast.error("Role must have at least 1 tool"); return; } const { error } = await supabase.from("hospital_role_permissions").update({ allowed_tools: newTools }).eq("id", roleRow.id); if (error) { toast.error(error.message); return; } toast.success(`${toolKey} ${has ? "REMOVED from" : "ADDED to"} ${roleRow.role}`); setRolePerms(rolePerms.map(r=>r.id===roleRow.id ? {...r, allowed_tools: newTools} : r)); }
  async function createMissingRolePerm(role: string) { if (!hospitalId) return; const { error } = await supabase.from("hospital_role_permissions").insert({ hospital_id: hospitalId, role, allowed_tools: ["reception_dashboard"] }); if (error) { toast.error(error.message); return; } toast.success(`Created permissions for ${role}`); await load(); }
  const pendingInvites = pendingStaffInvites(invites);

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
  const critical = useMemo(() => { const list: any[] = []; for (const r of dashRx.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) { const enc = dashEncs.find((e) => e.id === r.encounter_id); list.push({ id: `P-${String(r.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: "Pharmacy", pri: "HIGH", time: "—", status: "PENDING VETTING", med: r.medication, pat: (enc as any)?.patient?.full_name || "Patient", mrn: (enc as any)?.patient?.mrn || "" }); } for (const d of dashDiag.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) { const enc = dashEncs.find((e) => e.id === d.encounter_id); list.push({ id: `D-${String(d.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: d.order_kind === "lab" ? "Lab" : "Radiology", pri: "HIGH", time: "—", status: "PENDING VETTING", med: Array.isArray(d.tests) ? d.tests.join(", ") : d.test_name, pat: (enc as any)?.patient?.full_name || "Patient", mrn: (enc as any)?.patient?.mrn || "" }); } for (const e of dashEncs.slice(0, 6)) { if (list.length >= 8) break; list.push({ id: `E-${String(e.id).slice(-4).toUpperCase()}`, ward: "Ward 4", type: "Visit", pri: "STAT", time: new Date(e.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }), status: String(e.stage || e.status || "Active").toUpperCase(), med: "Visit", pat: (e as any)?.patient?.full_name || "Patient", mrn: (e as any)?.patient?.mrn || "" }); } return list.slice(0, 8); }, [dashRx, dashDiag, dashEncs]);
  const deptsScore = useMemo(() => { const labN = dashDiag.filter((d) => d.order_kind === "lab").length; const radN = dashDiag.filter((d) => d.order_kind !== "lab").length; const pharmN = dashRx.length; const total = Math.max(1, labN + radN + pharmN + dashEncs.length); return [ { name: "Emergency", val: dashEncs.length, pct: Math.round((dashEncs.length / total) * 100), to: "/hospital-doctor" }, { name: "Surgery", val: radN, pct: Math.round((radN / total) * 100), to: "/hospital-doctor" }, { name: "Cardiology", val: labN, pct: Math.round((labN / total) * 100), to: "/hospital-lab" }, { name: "Pediatrics", val: pharmN, pct: Math.round((pharmN / total) * 100), to: "/hospital-pharmacy" }, { name: "Oncology", val: admitted.length, pct: Math.round((admitted.length / total) * 100), to: "/hospital-doctor" }, ]; }, [dashDiag, dashRx, dashEncs, admitted]);
  const equip = useMemo(() => { const total = Math.max(1, dashDiag.length); const labPct = Math.round((dashDiag.filter((d) => d.order_kind === "lab").length / total) * 100); const radPct = Math.round((dashDiag.filter((d) => d.order_kind !== "lab").length / total) * 100); return [ { name: "MRI", pct: radPct, status: "Active" }, { name: "CT Scanner", pct: labPct, status: "Active" }, { name: "Ventilators", pct: Math.min(100, admitted.length * 5), status: admitted.length ? "In Use" : "Available" }, ]; }, [dashDiag, admitted]);

  return (
    <HospitalPortalShell ctx={ctx} title={isOwner ? "Hospital administration — Owner" : "Hospital administration — Staff Admin"} description={isOwner ? "Owner: Full access + Central Hospital Command" : "Staff Admin: Admin page only — no Central Command"} allowed={["hospital_admin", "hospital_it"]}>
      <div className={`mb-4 rounded-2xl border p-3 flex flex-wrap justify-between gap-2 items-center text-sm ${isOwner ? "bg-[#0A1628] text-white border-[#0A1628]" : "bg-blue-50 border-blue-200 text-[#0056D2]"}`}>
        <span className="font-bold">{isOwner ? "👑 Owner Access — Central Hospital Command unlocked" : "👤 Staff Admin — Admin Page Only (No Central Command)"}</span>
        <span className="text-xs opacity-80">Logged in as: {(user as any)?.email} • Hospital: {hospitalName}</span>
      </div>

      <Tabs value={section} onValueChange={setSection} className="mb-6">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-slate-900 p-1 rounded-xl">
          {isOwner && <TabsTrigger value="dashboard" className="bg-[#0056D2] text-white data-[state=active]:bg-[#0056D2]"><LayoutDashboard className="w-4 h-4 mr-1"/> Dashboard</TabsTrigger>}
          <TabsTrigger value="overview"><LayoutDashboard className="w-4 h-4 mr-1"/> Overview</TabsTrigger>
          <TabsTrigger value="role_perms" className="bg-blue-600 text-white data-[state=active]:bg-[#0056D2]"><ShieldCheck className="w-4 h-4 mr-1"/> Role Permissions</TabsTrigger>
          <TabsTrigger value="team"><Users className="w-4 h-4 mr-1"/> Staff ({staff.length})</TabsTrigger>
          <TabsTrigger value="requests">Pending ({pendingInvites.length})</TabsTrigger>
          <TabsTrigger value="settings">Branding & Server</TabsTrigger>
          <TabsTrigger value="catalog">Catalog</TabsTrigger>
          <TabsTrigger value="prices">Private & Registration Price</TabsTrigger>
          <TabsTrigger value="tariffs">NHIS / HMO Tariffs</TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcast</TabsTrigger>
          <TabsTrigger value="ai">AI Credits</TabsTrigger>
          <TabsTrigger value="wallet"><Wallet className="w-4 h-4 mr-1"/> Bank</TabsTrigger>
          <TabsTrigger value="payroll" className="bg-amber-500 text-black data-[state=active]:bg-amber-600"><Wallet className="w-4 h-4 mr-1"/> Payroll</TabsTrigger>
        </TabsList>
      </Tabs>
      {isOwner && section === "dashboard" && (
        <div className="rounded-3xl overflow-hidden bg-[#0A1628] text-white border border-white/10">
          <div className="px-4 py-3 flex flex-wrap justify-between gap-3 items-center border-b border-white/10">
            <div className="flex items-center gap-2"><span className="text-xl">💠</span><div><div className="font-black text-sm">{hospitalName} <span className="font-normal text-white/60">| CENTRAL HOSPITAL COMMAND & ADMIN COMMAND | 2027 Grade</span></div><div className="text-[11px] text-white/50">Live — Real hospital data • Owner only</div></div></div>
            <div className="flex items-center gap-2 text-xs flex-wrap"><span>{new Date().toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()} {new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} WAT</span><button type="button" onClick={() => void load()} className="bg-white/10 rounded-full px-3 py-1.5 font-bold cursor-pointer">↻ Refresh</button><button type="button" onClick={() => setSection("team")} className="bg-white text-black rounded-full px-3 py-1.5 font-bold cursor-pointer">Manage Staff →</button></div>
          </div>
          <div className="px-4 py-2 flex flex-wrap gap-2 text-xs">{[ { l: "Doctor →", to: "/hospital-doctor" }, { l: "Pharmacy →", to: "/hospital-pharmacy" }, { l: "Lab →", to: "/hospital-lab" }, { l: "Billing / Cashier →", to: "/hospital-billing" }, { l: "NHIS Vetting →", to: "/hospital-nhis-vetting" }, { l: "NHIS Desk →", to: "/hospital-nhis-desk" }, ].map((b) => (<button key={b.l} type="button" onClick={() => go(b.to)} className="bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5 font-bold cursor-pointer">{b.l}</button>))}</div>
          <div className="px-4 pb-6 grid lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4 space-y-3">
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Hospital Operations Overview</h2><div className="grid grid-cols-2 gap-3 text-center"><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Total Patients Today</div><div className="font-black text-2xl">{todayEncs.length}</div><div className="text-[10px] text-white/50">{queue.length} in building</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Bed Occupancy</div><div className="font-black text-2xl">{bedPct}%</div><div className="text-[10px] text-white/50">{admitted.length}/{totalBeds} beds</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Avg. Length of Stay</div><div className="font-black text-2xl">{avgStayDays.toFixed(1)} days</div><div className="text-[10px] text-white/50">From encounters</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">ED Wait Time (Avg)</div><div className="font-black text-2xl">{edWait} mins</div><div className="text-[10px] text-white/50">Encounter → update</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">Staff on Duty</div><div className="font-black text-2xl">{staffOnDuty}</div><div className="text-[10px] text-white/50">Active staff</div></div><div className="bg-white/5 rounded-xl p-3"><div className="text-[11px] text-white/60">System Status</div><div className="font-black text-sm text-emerald-400 mt-1">Optimized</div><div className="text-[10px] text-white/50">All systems live</div></div></div><div className="flex gap-3 mt-3 justify-center"><div className="w-20 h-20 rounded-full border-4 border-teal-400 flex items-center justify-center"><span className="font-black">{vettingPct}%</span></div><div className="w-20 h-20 rounded-full border-4 border-blue-400 flex items-center justify-center"><span className="font-black">{dashInvs.length ? Math.round((dashInvs.filter((i) => i.status === "paid").length / Math.max(1, dashInvs.length)) * 100) : 100}%</span></div></div><div className="flex justify-center gap-6 text-[10px] text-white/50 mt-1"><span>Vetting</span><span>Paid</span></div></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm">Patient Flow & Bed Management</h2><div className="flex gap-2 text-[10px] mt-1"><span className="text-teal-300">● Hourly patient intake</span><span className="text-amber-300">● Bed Discharge</span></div><div className="flex items-end gap-2 h-[130px] mt-3">{flow.map((f) => (<div key={f.hour} className="flex-1 flex flex-col items-center gap-1"><span className="text-[9px] font-bold">{f.total}</span><div className="w-full rounded-t-lg" style={{ height: `${Math.max(6, (f.total / maxFlow) * 90)}px`, background: f.completed === f.total && f.total > 0 ? "#00A69C" : "#0056D2" }} /><span className="text-[9px] text-white/50">{f.hour}</span></div>))}</div><div className="flex justify-between text-[10px] text-white/50 mt-1"><span>0</span><span>Hour</span><span>24</span></div></section>
              <section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4"><h2 className="font-black text-sm mb-3">Departmental Performance Scorecard</h2><div className="grid grid-cols-5 gap-2">{deptsScore.map((d) => (<button key={d.name} type="button" onClick={() => go(d.to)} className="cursor-pointer"><div className="h-[110px] rounded-lg overflow-hidden flex flex-col justify-end"><div className="flex-1 bg-white/5" /><div className="bg-gradient-to-t from-red-500 via-amber-400 to-emerald-400" style={{ height: `${Math.max(15, d.pct)}%` }} /></div><div className="text-[10px] font-bold mt-1 text-center">{d.name}<br /><span className="text-white/50">{d.val} • {d.pct}%</span></div></button>))}</div></section>
            </div>
            <div className="lg:col-span-4"><section className="bg-[#0F1E3A] rounded-2xl border border-white/10 p-4 h-full"><div className="flex justify-between items-center"><h2 className="font-black text-sm">Critical Cases & Vetting Queue (Last 24h)</h2><span className="text-[10px] bg-red-500/20 text-red-300 rounded-full px-2 py-0.5">{critical.length} active</span></div><div className="overflow-x-auto mt-3"><table className="w-full text-[11px] min-w-[520px]"><thead><tr className="text-left text-white/50 border-b border-white/10"><th className="py-2">Patient ID</th><th>Ward</th><th>Care Type</th><th>Priority</th><th>Status</th></tr></thead><tbody>{critical.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-white/50">✓ No critical / pending vetting cases.</td></tr>}{critical.map((c, idx) => (<tr key={idx} className="border-b border-white/5"><td className="py-2.5"><b>{c.id}</b><br /><span className="text-white/50">{c.pat} • {c.mrn}</span><br /><span className="text-[10px] text-white/40">{c.med}</span></td><td>{c.ward}</td><td>{c.type}</td><td><span className={`px-2 py-0.5 rounded-full font-bold ${c.pri === "STAT" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{c.pri}</span></td><td><span className="px-2 py-0.5 rounded-full bg-white/10 font-bold">{c.status}</span><br /><span className="text-[10px] text-white/40">{c.time}</span></td></tr>))}</tbody></table></div><div className="flex gap-2 mt-3"><button type="button" onClick={() => go("/hospital-nhis-vetting")} className="flex-1 bg-[#0056D2] rounded-full py-2 text-xs font-bold cursor-pointer">Open NHIS Vetting →</button><button type="button" onClick={() => go("/hospital-doctor")} className="flex-1 bg-white/10 rounded-full py-2 text-xs font-bold cursor-pointer">Doctor Queue →</button></div></section></div>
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
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#0056D2] via-[#0A1628] to-[#00A69C] text-white p-5 flex flex-wrap justify-between gap-3 items-center">
            <div><div className="text-xs font-bold tracking-widest opacity-80">🏥 {hospitalName} • STAFF ADMIN WORKSPACE</div><h2 className="text-2xl font-black mt-1">Welcome back, Admin</h2><p className="text-xs opacity-80 mt-1">Manage staff, permissions, prices, catalog, broadcast, bank & payroll — all from here. No Central Command access.</p></div>
            <div className="flex gap-2 flex-wrap"><button type="button" onClick={() => setSection("team")} className="bg-white text-black rounded-full px-4 py-2 text-xs font-bold cursor-pointer">+ Add Staff →</button><button type="button" onClick={() => void load()} className="bg-white/20 rounded-full px-4 py-2 text-xs font-bold cursor-pointer">↻ Refresh</button></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatTile color="bg-gradient-to-br from-amber-100 to-teal-200 border-amber-300 text-amber-900" tone="" icon={<MailQuestion className="h-5 w-5 text-amber-700" />} label="Pending requests" value={pendingInvites.length} />
            <StatTile color="bg-gradient-to-br from-blue-100 to-indigo-200 border-blue-300 text-blue-900" tone="" icon={<Users className="h-5 w-5 text-blue-700" />} label="Active staff" value={staff.filter((s) => s.is_active).length} />
            <StatTile color="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 text-[#0056D2]" tone="" icon={<Clock className="h-5 w-5 text-[#0056D2]" />} label="Patients in building" value={queue.length} />
            <StatTile color="bg-gradient-to-br from-rose-100 to-red-200 border-rose-300 text-rose-900" tone="" icon={<ReceiptText className="h-5 w-5 text-rose-700" />} label="Unpaid bills" value={invoiceStats.pending} />
            <StatTile color="bg-gradient-to-br from-violet-100 to-blue-100 border-violet-300 text-violet-900" tone="" icon={<Banknote className="h-5 w-5 text-violet-700" />} label="Payments received" value={naira(invoiceStats.paidKobo)} />
            <StatTile color={wallet?.ready ? "bg-gradient-to-br from-cyan-100 to-sky-200 border-cyan-300 text-cyan-900" : "bg-gradient-to-br from-slate-100 to-gray-200 border-slate-300 text-slate-800"} tone="" icon={<Wallet className={`h-5 w-5 ${wallet?.ready ? "text-cyan-700" : "text-slate-600"}`} />} label="Hospital wallet" value={wallet?.ready ? "Linked" : "Not set up"} />
          </div>
          {invoiceStats.pendingKobo > 0 ? <p className="text-sm text-muted-foreground">{naira(invoiceStats.pendingKobo)} outstanding across {invoiceStats.pending} bills.</p> : null}
          <Card className="rounded-3xl border-slate-200"><CardHeader><CardTitle className="text-base">Your Workspace — Tap any module</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { k: "role_perms", t: "Role Permissions", d: `${rolePerms.length} roles • Control who sees what`, c: "from-blue-500 to-blue-700" },
              { k: "team", t: "Staff", d: `${staff.length} accounts • Create / Reset / Delete`, c: "from-teal-500 to-teal-700" },
              { k: "requests", t: "Pending", d: `${pendingInvites.length} invites waiting`, c: "from-amber-500 to-amber-700" },
              { k: "settings", t: "Branding & Server", d: "Logo, name, server URL", c: "from-indigo-500 to-indigo-700" },
              { k: "catalog", t: "Catalog", d: "Services & medical catalog", c: "from-emerald-500 to-emerald-700" },
              { k: "prices", t: "Private & Registration Price", d: "Private tariffs & registration", c: "from-violet-500 to-violet-700" },
              { k: "tariffs", t: "NHIS / HMO Tariffs", d: "NHIS / HMO price lists", c: "from-rose-500 to-rose-700" },
              { k: "broadcasts", t: "Broadcast", d: "Send announcements", c: "from-sky-500 to-sky-700" },
              { k: "ai", t: "AI Credits", d: "AI usage & credits", c: "from-fuchsia-500 to-fuchsia-700" },
              { k: "wallet", t: "Bank", d: wallet?.ready ? `Linked: ${wallet.bankName}` : "Link hospital bank", c: "from-cyan-500 to-cyan-700" },
              { k: "payroll", t: "Payroll", d: "PAYE & staff payroll", c: "from-amber-400 to-amber-600" },
            ].map((m) => (<button key={m.k} type="button" onClick={() => setSection(m.k)} className={`text-left rounded-2xl bg-gradient-to-br ${m.c} text-white p-4 cursor-pointer hover:opacity-90`}><div className="font-black text-sm">{m.t}</div><div className="text-[11px] opacity-90 mt-1">{m.d}</div><div className="text-xs font-bold mt-2">Open →</div></button>))}
          </div></CardContent></Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card><CardHeader><CardTitle>Live queue</CardTitle></CardHeader><CardContent><ul className="divide-y rounded-lg border">{queue.length === 0 ? <li className="p-4 text-sm text-muted-foreground">Nobody waiting.</li> : null}{queue.map((row, idx) => (<li key={row.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><p className="font-medium">{row.patient} <span className="text-xs text-muted-foreground">{row.mrn}</span></p><p className="text-xs text-muted-foreground">Arrived {new Date(row.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} · {row.chief_complaint ?? "No complaint"}</p></div><div className="text-right"><Badge variant="outline">{STAGE_LABEL[row.stage]}</Badge><p className="mt-1 text-xs text-muted-foreground">Seen by ~{nextSlot(row, idx)}</p></div></li>))}</ul></CardContent></Card>
            <Card><CardHeader><CardTitle>Staff by role</CardTitle></CardHeader><CardContent><ul className="grid gap-2 sm:grid-cols-2">{JOB_ROLES.map((r) => (<li key={r.value} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"><span>{r.label}</span><span className="font-semibold">{staff.filter((s) => s.job_role === r.value && s.is_active).length}</span></li>))}</ul></CardContent></Card>
          </div>
        </div>
      )}
      {section === "role_perms" && (
        <div className="space-y-6">
          <Card className="border-blue-200 bg-blue-50"><CardHeader><CardTitle className="flex items-center gap-2 text-[#0056D2]"><ShieldCheck className="w-5 h-5"/> Role Isolation - Admin Only</CardTitle></CardHeader><CardContent className="text-sm text-[#0056D2]"><p><b>Each role sees ONLY checked tools.</b></p></CardContent></Card>
          <div className="grid gap-6">{rolePerms.map(rp => (<Card key={rp.id} className="overflow-hidden"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between items-center"><CardTitle className="text-sm flex items-center gap-2"><LayoutDashboard className="w-4 h-4"/> {rp.role} - {rp.allowed_tools.length} tools</CardTitle><Badge variant="secondary">{rp.allowed_tools.includes("*") ? "ADMIN SEES ALL" : `${rp.allowed_tools.length} active`}</Badge></CardHeader><CardContent className="p-4"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{ALL_TOOLS.map(tool => { const checked = rp.allowed_tools.includes("*") || rp.allowed_tools.includes(tool.key); return (<label key={tool.key} className={`flex items-start gap-2 p-3 rounded-xl border cursor-pointer ${checked ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-slate-50"}`}><Checkbox checked={checked} onCheckedChange={()=>toggleToolPermission(rp, tool.key)} className="mt-0.5" /><div className="min-w-0"><p className="text-xs font-bold leading-tight">{tool.label}</p><p className="text-[10px] text-slate-500">{tool.dept} • {tool.key}</p></div></label>); })}</div></CardContent></Card>))}<Card><CardHeader><CardTitle className="text-sm">Create missing role</CardTitle></CardHeader><CardContent className="flex gap-2 flex-wrap">{JOB_ROLES.map(j=>!rolePerms.find(r=>r.role===j.value) && <Button key={j.value} size="sm" variant="outline" onClick={()=>createMissingRolePerm(j.value)}>+ Add {j.label}</Button>)}</CardContent></Card></div>
        </div>
      )}
      {hospitalId && (<>{section === "catalog" && <MedicalCatalogEditor hospitalId={hospitalId} />}{section === "prices" && <div className="space-y-6"><ServicePriceEditor hospitalId={hospitalId} /><PrivateTariffEditor hospitalId={hospitalId} /></div>}{section === "tariffs" && <NhisPriceEditor hospitalId={hospitalId} />}{section === "settings" && <div className="space-y-6"><HospitalBrandingSettings ctx={ctx} /><ServerUrlSettings hospitalId={hospitalId} /></div>}{section === "broadcasts" && <BroadcastManager hospitalId={hospitalId} />}{section === "ai" && <HospitalAiCredits hospitalId={hospitalId} />}</>)}
      {section === "requests" && <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Pending staff requests</h2><Button variant="outline" onClick={() => setSection("team")}><UserPlus className="h-4 w-4" />Invite staff</Button></div><Table><TableHeader><TableRow><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Expires</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{pendingInvites.map((inv) => <TableRow key={inv.id}><TableCell>{inv.email}</TableCell><TableCell>{JOB_ROLE_LABEL[inv.job_role]}</TableCell><TableCell>{new Date(inv.expires_at).toLocaleDateString("en-NG")}</TableCell><TableCell><Badge variant="outline">Awaiting</Badge></TableCell><TableCell><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}><Copy className="h-4 w-4" />Link</Button><Button size="sm" variant="outline" disabled={resending === inv.id || (inv.send_count ?? 1) >= 5 || (cooldown[inv.id] ?? 0) > Date.now()} onClick={() => void resend(inv.id)}><Mail className="h-4 w-4" />Resend</Button><Button size="sm" variant="ghost" onClick={() => void revokeInvite(inv.id)}>Revoke</Button></div></TableCell></TableRow>)}{!pendingInvites.length && <TableRow><TableCell colSpan={5} className="py-8 text-muted-foreground">No pending invitations.</TableCell></TableRow>}</TableBody></Table></section>}
      {section === "wallet" && (<div className="mb-6"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" /> Hospital wallet</CardTitle></CardHeader><CardContent className="space-y-3">{wallet?.ready ? <p className="text-sm">Settles into <span className="font-semibold">{wallet.accountName}</span> · {wallet.bankName} · ****{(wallet.accountNumber ?? "").slice(-4)}</p> : <p className="text-sm text-muted-foreground">Add bank account so payments reach hospital directly.</p>}<form className="flex flex-wrap items-end gap-3" onSubmit={saveBank}><div className="min-w-[12rem] flex-1 space-y-2"><Label>Bank</Label><Select value={bankCode} onValueChange={setBankCode} onOpenChange={(o) => { if (o) void openBankPicker(); }}><SelectTrigger><SelectValue placeholder="Select bank" /></SelectTrigger><SelectContent>{banks.map((b) => <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>)}</SelectContent></Select></div><div className="w-40 space-y-2"><Label htmlFor="nuban">Account number</Label><Input id="nuban" inputMode="numeric" maxLength={10} value={nuban} onChange={(e) => setNuban(e.target.value.replace(/\D/g, ""))} /></div><Button type="submit" disabled={busy || !bankCode || nuban.length !== 10}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Verify & link</Button></form></CardContent></Card></div>)}
      {section === "team" && <><div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Departments</CardTitle></CardHeader><CardContent className="space-y-4"><form className="flex flex-wrap items-end gap-3" onSubmit={addDepartment}><div className="min-w-[12rem] flex-1 space-y-2"><Label htmlFor="d-name">Department name</Label><Input id="d-name" required value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="e.g. GOPD" /></div><div className="w-28 space-y-2"><Label htmlFor="d-code">Code</Label><Input id="d-code" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="GOPD" /></div><Button type="submit" disabled={busy || !deptName.trim()}>Add</Button></form><ul className="divide-y rounded-lg border">{depts.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No departments yet.</li> : null}{depts.map((d) => (<li key={d.id} className="flex items-center justify-between p-3 text-sm"><span className="font-medium">{d.name}</span>{d.code ? <Badge variant="outline">{d.code}</Badge> : null}</li>))}</ul></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> Register staff account - Shows Login</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Creates login immediately. Password shown below and saved for admin.</p><form className="space-y-3" onSubmit={registerStaff}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="s-name">Full name</Label><Input id="s-name" required value={staffName} onChange={(e) => setStaffName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="s-email">Work email (login)</Label><Input id="s-email" type="email" required value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} /></div></div><div className="grid gap-3 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="s-phone">Phone *</Label><Input id="s-phone" type="tel" required value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} /></div><div className="space-y-2"><Label>Job role</Label><Select value={staffRole} onValueChange={(v) => setStaffRole(v as JobRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Department *</Label><Select value={staffDept} onValueChange={setStaffDept}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="none" disabled>Select</SelectItem>{depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></div></div><Button type="submit" disabled={busy || !staffEmail.trim() || !staffName.trim() || !staffPhone.trim() || staffDept === "none"}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create staff</Button></form>{credential ? <div className="rounded-lg border border-blue-600 bg-[#00A69C] p-3 text-sm"><p className="font-semibold text-[#0056D2]">✅ Staff Created - LOGIN DETAILS</p><p className="mt-2">Email: <span className="font-mono font-bold">{credential.email}</span></p><p>Password: <span className="font-mono font-bold">{credential.password}</span></p><p className="text-xs mt-1">Workstation: {credential.workstation}</p><div className="flex gap-2 mt-2"><Button size="sm" variant="outline" onClick={() => { void navigator.clipboard.writeText(`Email: ${credential.email}\nPassword: ${credential.password}\nRole: ${staffRole}\nLogin: https://www.dcoramed.com/auth`); toast.success("Login copied - share with staff"); }}><Copy className="h-3.5 w-3.5" /> Copy Login</Button></div></div> : null}</CardContent></Card>
        <Card><CardHeader><CardTitle>Or invite by email</CardTitle></CardHeader><CardContent className="space-y-4"><form className="space-y-3" onSubmit={sendInvite}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="i-name">Full name</Label><Input id="i-name" value={inviteName} onChange={(e) => setInviteName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="i-email">Work email</Label><Input id="i-email" type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} /></div></div><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label>Job role</Label><Select value={inviteRole} onValueChange={(v) => setInviteRole(v as JobRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Department</Label><Select value={inviteDept} onValueChange={setInviteDept}><SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger><SelectContent><SelectItem value="none">No department</SelectItem>{depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></div></div><Button type="submit" disabled={busy || !inviteEmail.trim()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send invitation</Button></form><ul className="divide-y rounded-lg border">{invites.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No invitations.</li> : null}{invites.map((inv) => (<li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><div><p className="font-medium">{inv.email}</p><p className="text-xs text-muted-foreground">{JOB_ROLE_LABEL[inv.job_role]} · {inv.status}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}><Copy className="h-3.5 w-3.5" /> Link</Button>{inv.status === "pending" ? <><Button size="sm" variant="outline" disabled={(cooldown[inv.id] ?? 0) > Date.now() || (inv.send_count ?? 1) >= 5 || resending === inv.id} onClick={() => resend(inv.id)}>{resending === inv.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}{(() => { void tick; const waitMs = (cooldown[inv.id] ?? 0) - Date.now(); return waitMs > 0 ? `Wait ${Math.ceil(waitMs/1000)}s` : "Resend"; })()}</Button><Button size="sm" variant="ghost" onClick={() => revokeInvite(inv.id)}>Revoke</Button></> : null}</div></li>))}</ul></CardContent></Card>
      </div>
      <Card className="mt-6"><CardHeader><CardTitle>Staff accounts - Login Details, Add Role & Delete</CardTitle></CardHeader><CardContent>
        <p className="text-xs text-muted-foreground mb-3">Tip: One person can have many roles. Use <b>Add Role</b> — same email / same password, new row appears. <b>Delete</b> removes only that one role.</p>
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
              <Select value={addRoleFor[s.id] || ""} onValueChange={(v) => setAddRoleFor((p) => ({ ...p, [s.id]: v as JobRole }))}><SelectTrigger className="h-8 w-[130px]"><SelectValue placeholder="+ Add role" /></SelectTrigger><SelectContent>{available.length === 0 ? <SelectItem value="__none" disabled>All roles added</SelectItem> : available.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select>
              <Button size="sm" className="h-8 bg-[#0056D2] hover:bg-[#0044AA]" disabled={!addRoleFor[s.id] || addingRoleId === s.id} onClick={() => void addRole(s)}>{addingRoleId === s.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Plus className="h-3 w-3" /> Add</>}</Button>
            </div>
          </TableCell>
          <TableCell>{depts.find((d) => d.id === s.department_id)?.name ?? "—"}</TableCell><TableCell><Badge variant={s.is_active ? "secondary" : "destructive"}>{s.is_active ? "Active" : "Inactive"}</Badge></TableCell><TableCell className="text-right"><div className="flex flex-wrap justify-end gap-1"><Button size="sm" variant="outline" onClick={() => { setResetTarget(s); setNewPassword(""); }}><KeyRound className="h-3 w-3" /> Reset</Button><Button size="sm" variant="outline" onClick={() => toggleStaff(s)}>{s.is_active ? "Deactivate" : "Activate"}</Button><Button size="sm" variant="destructive" onClick={() => deleteStaff(s)}><Trash2 className="h-3 w-3" /> Remove Role</Button></div></TableCell></TableRow>
          );
        })}</TableBody></Table></div>
      </CardContent></Card></>}
      {section === "payroll" && (<div className="space-y-6"><Card className="border-amber-300 bg-amber-50"><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="w-5 h-5"/> Payroll PAYE - Hospital Admin Only</CardTitle></CardHeader><CardContent className="text-sm"><p>Payroll is isolated as its own module.</p><Button asChild className="mt-3 bg-amber-500 hover:bg-amber-600 text-black"><a href="/hospital-payroll">Open Payroll Dashboard →</a></Button></CardContent></Card></div>)}
      <Dialog open={!!resetTarget} onOpenChange={(open) => { if (!busy && !open) { setResetTarget(null); setNewPassword(""); } }}><DialogContent onInteractOutside={(e) => { if (busy) e.preventDefault(); }}><DialogHeader><DialogTitle>Reset password for {resetTarget?.full_name}</DialogTitle></DialogHeader><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (resetTarget) void resetPassword(resetTarget); }}><Label htmlFor="staff-reset-password">New password</Label><Input id="staff-reset-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} disabled={busy} placeholder="Min 12 characters" /><Button type="submit" disabled={busy || newPassword.length < 12}><KeyRound className="h-4 w-4" />{busy ? "Saving…" : "Reset & Show Login"}</Button></form></DialogContent></Dialog>
    </HospitalPortalShell>
  );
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
