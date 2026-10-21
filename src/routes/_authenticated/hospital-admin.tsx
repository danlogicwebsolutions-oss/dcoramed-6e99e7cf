import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital, JOB_ROLES, JOB_ROLE_LABEL, STAGE_LABEL, type JobRole, type Stage } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { ServicePriceEditor } from "@/components/hospital/service-price-editor";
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
import { getHospitalWallet, saveHospitalBankAccount } from "@/lib/hospital-wallet.functions";
import { listNigerianBanks } from "@/lib/bank.functions";
import { toast } from "sonner";
import { Loader2, Copy, Mail, Wallet, Users, Clock, MailQuestion, ReceiptText, Banknote, UserPlus, KeyRound } from "lucide-react";
import { createHospitalStaffAccount, resetHospitalStaffPassword, changeHospitalStaffRole, addHospitalStaffRole, removeHospitalStaffRole } from "@/lib/hospital-staff.functions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/hospital-admin")({
  head: () => ({
    meta: [
      { title: "Hospital Administration — D-Coramed" },
      { name: "description", content: "Manage pending staff invitations, hospital settings and hospital-specific NHIS and private price lists on D-Coramed." },
      { property: "og:title", content: "Hospital Administration — D-Coramed" },
      { property: "og:description", content: "Hospital staff requests, settings, NHIS and private prices, bank setup and the live patient queue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalAdmin,
});

type Dept = { id: string; name: string; code: string | null; is_active: boolean };
type Staff = { id: string; full_name: string; email: string; job_role: JobRole; is_active: boolean; department_id: string | null };
type Invite = { id: string; email: string; job_role: JobRole; status: string; token: string; expires_at: string; last_sent_at: string | null; send_count: number | null };
type QueueRow = { id: string; stage: Stage; created_at: string; chief_complaint: string | null; patient: string; mrn: string };
type Wallet = { bankName: string | null; accountNumber: string | null; accountName: string | null; ready: boolean };

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

const STAGE_MINUTES: Record<string, number> = {
  reception: 10, triage: 15, doctor: 25, diagnostics: 45, review: 15, pharmacy: 15, billing: 10, completed: 0,
};

/** Rough "seen by" clock so the front desk can tell a patient when they are up. */
function nextSlot(row: QueueRow, aheadInQueue: number): string {
  const wait = (STAGE_MINUTES[row.stage] ?? 15) * (aheadInQueue + 1);
  return new Date(Date.now() + wait * 60_000).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
}

function HospitalAdmin() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;

  const [section, setSection] = useState("overview");
  const [depts, setDepts] = useState<Dept[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [busy, setBusy] = useState(false);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [banks, setBanks] = useState<{ code: string; name: string }[]>([]);
  const [invoiceStats, setInvoiceStats] = useState({ pending: 0, pendingKobo: 0, paidKobo: 0 });
  const [bankCode, setBankCode] = useState("");
  const [nuban, setNuban] = useState("");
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


  const registerStaffAccount = useServerFn(createHospitalStaffAccount);
  const resetStaffPassword = useServerFn(resetHospitalStaffPassword);
  const changeStaffRole = useServerFn(changeHospitalStaffRole);
  const addStaffRole = useServerFn(addHospitalStaffRole);
  const removeStaffRole = useServerFn(removeHospitalStaffRole);

  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffRole, setStaffRole] = useState<JobRole>("receptionist");
  const [staffDept, setStaffDept] = useState<string>("none");
  const [credential, setCredential] = useState<{ email: string; password: string; workstation: string } | null>(null);
  const [resetTarget, setResetTarget] = useState<Staff | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<JobRole>("receptionist");
  const [inviteDept, setInviteDept] = useState<string>("none");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const [d, s, i] = await Promise.all([
      supabase.from("hospital_departments").select("id, name, code, is_active").eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_staff").select("id, full_name, email, job_role, is_active, department_id").eq("hospital_id", hospitalId).order("created_at"),
      supabase.from("hospital_staff_invites").select("id, email, job_role, status, token, expires_at, last_sent_at, send_count").eq("hospital_id", hospitalId).order("created_at", { ascending: false }),
    ]);
    if (d.error || s.error || i.error) { toast.error("Could not load hospital staff and departments. Try again."); return; }
    setDepts((d.data ?? []) as Dept[]);
    setStaff((s.data ?? []) as Staff[]);
    setInvites((i.data ?? []) as Invite[]);

    const { data: enc } = await supabase
      .from("hospital_encounters")
      .select("id, stage, created_at, chief_complaint, hospital_patient_id")
      .eq("hospital_id", hospitalId)
      .neq("stage", "completed")
      .order("created_at", { ascending: true });
    const ids = [...new Set((enc ?? []).map((e) => e.hospital_patient_id))];
    const { data: pats } = ids.length
      ? await supabase.from("hospital_patients").select("id, full_name, mrn").eq("hospital_id", hospitalId).in("id", ids)
      : { data: [] as { id: string; full_name: string; mrn: string }[] };
    const byId = new Map((pats ?? []).map((p) => [p.id, p]));
    setQueue(
      (enc ?? []).map((e) => ({
        id: e.id,
        stage: e.stage as Stage,
        created_at: e.created_at,
        chief_complaint: e.chief_complaint,
        patient: byId.get(e.hospital_patient_id)?.full_name ?? "Patient",
        mrn: byId.get(e.hospital_patient_id)?.mrn ?? "",
      })),
    );

    const { data: inv } = await supabase
      .from("hospital_invoices")
      .select("id, status, total_kobo, amount_paid_kobo")
      .eq("hospital_id", hospitalId);
    const rows = (inv ?? []) as { status: string; total_kobo: number | null; amount_paid_kobo: number | null }[];
    setInvoiceStats({
      pending: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").length,
      pendingKobo: rows
        .filter((r) => r.status !== "paid" && r.status !== "cancelled")
        .reduce((sum, r) => sum + Math.max((r.total_kobo ?? 0) - (r.amount_paid_kobo ?? 0), 0), 0),
      paidKobo: rows.reduce((sum, r) => sum + (r.amount_paid_kobo ?? 0), 0),
    });
  }, [hospitalId]);

  useEffect(() => {
    if (!hospitalId) return;
    void (async () => {
      try {
        setWallet(await loadWallet({ data: { hospitalId } }));
      } catch { /* wallet stays hidden until it can be read */ }
    })();
  }, [hospitalId, loadWallet]);

  async function openBankPicker() {
    if (banks.length) return;
    try {
      setBanks(await loadBanks());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load the bank list");
    }
  }

  async function saveBank(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId) return;
    setBusy(true);
    try {
      const bank = banks.find((b) => b.code === bankCode);
      const res = await saveWallet({
        data: { hospitalId, bank_code: bankCode, bank_name: bank?.name, account_number: nuban.trim() },
      });
      toast.success(`Hospital wallet linked to ${res.accountName}`);
      setWallet(await loadWallet({ data: { hospitalId } }));
      setNuban("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the bank account");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void load();
    if (!hospitalId) return;
    const channel = supabase.channel(`hospital-admin-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_invoices", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff_invites", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_staff", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [load, hospitalId]);

  // Keeps the "wait Ns" label on the resend buttons counting down.
  useEffect(() => {
    if (!Object.keys(cooldown).length) return;
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [cooldown]);


  async function addDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId) return;
    setBusy(true);
    const { error } = await supabase.from("hospital_departments").insert({
      hospital_id: hospitalId,
      name: deptName.trim(),
      code: deptCode.trim() || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setDeptName(""); setDeptCode("");
    toast.success("Department added");
    await load();
  }

  async function registerStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId) return;
    if (!staffPhone.trim() || staffDept === "none") { toast.error("Enter a phone number and select a department"); return; }
    setBusy(true);
    try {
      const res = await registerStaffAccount({
        data: {
          hospitalId,
          email: staffEmail.trim().toLowerCase(),
          fullName: staffName.trim(),
          phone: staffPhone.trim(),
          jobRole: staffRole,
          departmentId: staffDept,
        },
      });
      setCredential(
        res.password
          ? { email: res.email, password: res.password, workstation: res.workstation }
          : null,
      );
      toast.success(
        res.created
          ? `Staff account created${res.emailed ? " and emailed" : ""}.`
          : "This person already had a D-Coramed login — they are now linked to your hospital.",
      );
      setStaffName(""); setStaffEmail(""); setStaffPhone("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the staff account");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(row: Staff) {
    setBusy(true);
    try {
      const res = await resetStaffPassword({ data: { staffId: row.id, password: newPassword } });
      setCredential({ email: res.email, password: res.password, workstation: "their workstation" });
      setResetTarget(null); setNewPassword("");
      toast.success("New temporary password issued — copy it from the panel above.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reset the password");
    } finally { setBusy(false); }
  }

  async function addRole(row: Staff, jobRole: JobRole) {
    try {
      await addStaffRole({ data: { staffId: row.id, jobRole } });
      toast.success(`${row.full_name} can now also work as ${JOB_ROLE_LABEL[jobRole]}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add the role");
    }
  }

  async function removeRole(row: Staff) {
    try {
      await removeStaffRole({ data: { staffId: row.id } });
      toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove the role");
    }
  }

  async function updateRole(row: Staff, jobRole: JobRole) {
    try {
      await changeStaffRole({ data: { staffId: row.id, jobRole } });
      toast.success(`${row.full_name} now works as ${JOB_ROLE_LABEL[jobRole]}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change the job role");
    }
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!hospitalId) return;
    setBusy(true);
    try {
      const res = await createInvite({
        data: {
          hospitalId,
          email: inviteEmail.trim().toLowerCase(),
          fullName: inviteName.trim() || undefined,
          jobRole: inviteRole,
          departmentId: inviteDept === "none" ? null : inviteDept,
        },
      });
      setInviteEmail(""); setInviteName("");
      toast.success(
        res.emailed
          ? "Invitation emailed to the staff member."
          : "Invitation created, but the email could not be sent — copy the join link instead.",
      );
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the invitation");
    } finally {
      setBusy(false);
    }
  }

  async function resend(id: string) {
    setResending(id);
    try {
      const res = await resendInvite({ data: { inviteId: id } });
      setCooldown((c) => ({ ...c, [id]: Date.now() + 120_000 }));
      toast.success(
        res.remaining > 0
          ? `Invitation email sent again. ${res.remaining} re-send${res.remaining === 1 ? "" : "s"} left for this invitation.`
          : "Invitation email sent again. This was the last re-send — share the join link if it is still missed.",
      );
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not re-send the invitation");
    } finally {
      setResending(null);
    }
  }


  async function toggleStaff(row: Staff) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active }).eq("id", row.id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    toast.success(row.is_active ? "Staff account deactivated" : "Staff account reactivated");
    await load();
  }

  async function revokeInvite(id: string) {
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id).eq("hospital_id", hospitalId);
    if (error) { toast.error(error.message); return; }
    await load();
  }

  function copyLink(token: string) {
    const url = `${window.location.origin}/hospital-join?token=${token}`;
    void navigator.clipboard.writeText(url);
    toast.success("Join link copied");
  }

  const pendingInvites = pendingStaffInvites(invites);

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Hospital administration"
      description="Staff, hospital settings and price lists"
      allowed={["hospital_admin"]}
    >
      <Tabs value={section} onValueChange={setSection} className="mb-6"><TabsList><TabsTrigger value="ai">AI credits</TabsTrigger>
        <TabsTrigger value="overview">Overview & queue</TabsTrigger><TabsTrigger value="requests">Pending staff requests ({pendingInvites.length})</TabsTrigger><TabsTrigger value="settings">Hospital settings</TabsTrigger><TabsTrigger value="tariffs">NHIS & private prices</TabsTrigger><TabsTrigger value="wallet">Hospital bank account</TabsTrigger><TabsTrigger value="team">Departments & staff</TabsTrigger><TabsTrigger value="prices">Registration & consultation fees</TabsTrigger><TabsTrigger value="hmo">HMO settings</TabsTrigger><TabsTrigger value="broadcasts">Broadcasts</TabsTrigger><TabsTrigger value="server">Server settings</TabsTrigger><TabsTrigger value="catalog">Medical catalog</TabsTrigger>
      </TabsList></Tabs>
      {section === "overview" && <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatTile tone="bg-accent/20 text-foreground" icon={<MailQuestion className="h-5 w-5" />} label="Pending staff requests" value={pendingInvites.length} />
        <StatTile tone="bg-accent/20 text-foreground" icon={<Users className="h-5 w-5" />} label="Active staff" value={staff.filter((s) => s.is_active).length} />
        <StatTile tone="bg-accent/20 text-foreground" icon={<Clock className="h-5 w-5" />} label="Patients in the building" value={queue.length} />
        <StatTile tone="bg-accent/20 text-foreground" icon={<ReceiptText className="h-5 w-5" />} label="Unpaid bills" value={invoiceStats.pending} />
        <StatTile tone="bg-accent/20 text-foreground" icon={<Banknote className="h-5 w-5" />} label="Payments received" value={naira(invoiceStats.paidKobo)} />
        <StatTile tone="bg-accent/20 text-foreground" icon={<Wallet className="h-5 w-5" />} label="Hospital wallet" value={wallet?.ready ? "Linked" : "Not set up"} />
      </div>}
      {section === "overview" && invoiceStats.pendingKobo > 0 ? (
        <p className="mb-6 text-sm text-muted-foreground">
          {naira(invoiceStats.pendingKobo)} is still outstanding across {invoiceStats.pending} bill
          {invoiceStats.pending === 1 ? "" : "s"}.
        </p>
      ) : null}

      {hospitalId && <>
        {(section === "overview" || section === "ai") && <HospitalAiCredits hospitalId={hospitalId} compact={section === "overview" && !new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).has("ai_reference")} />}
        {section === "prices" && <ServicePriceEditor key={hospitalId} hospitalId={hospitalId} />}
        {section === "tariffs" && <NhisPriceEditor key={hospitalId} hospitalId={hospitalId} />}
        {section === "settings" && <HospitalBrandingSettings ctx={ctx} />}
        {section === "hmo" && <HmoSettings hospitalId={hospitalId} />}
        {section === "broadcasts" && <BroadcastManager hospitalId={hospitalId} />}
        {section === "server" && <ServerUrlSettings hospitalId={hospitalId} />}
        {section === "catalog" && <MedicalCatalogEditor hospitalId={hospitalId} />}
      </>}


      {section === "requests" && <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Pending staff requests</h2><Button variant="outline" onClick={() => setSection("team")}><UserPlus className="h-4 w-4" />Invite staff</Button></div>
        <Table><TableHeader><TableRow><TableHead>Staff email</TableHead><TableHead>Requested role</TableHead><TableHead>Expires</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
          {pendingInvites.map((inv) => <TableRow key={inv.id}><TableCell>{inv.email}</TableCell><TableCell>{JOB_ROLE_LABEL[inv.job_role]}</TableCell><TableCell>{new Date(inv.expires_at).toLocaleDateString("en-NG")}</TableCell><TableCell><Badge variant="outline">Awaiting staff acceptance</Badge></TableCell><TableCell><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}><Copy className="h-4 w-4" />Copy link</Button><Button size="sm" variant="outline" disabled={resending === inv.id || (inv.send_count ?? 1) >= 5 || (cooldown[inv.id] ?? 0) > Date.now()} onClick={() => void resend(inv.id)}><Mail className="h-4 w-4" />Resend</Button><Button size="sm" variant="ghost" onClick={() => void revokeInvite(inv.id)}>Revoke</Button></div></TableCell></TableRow>)}
          {!pendingInvites.length && <TableRow><TableCell colSpan={5} className="py-8 text-muted-foreground">No pending staff invitations.</TableCell></TableRow>}
        </TableBody></Table>
      </section>}

      {(section === "overview" || section === "wallet") && <div className="mb-6 grid gap-6 lg:grid-cols-2">
        {section === "overview" && <>
        <Card>
          <CardHeader><CardTitle>Live patient queue</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y rounded-lg border">
              {queue.length === 0 ? <li className="p-4 text-sm text-muted-foreground">Nobody is waiting right now.</li> : null}
              {queue.map((row, idx) => (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div>
                    <p className="font-medium">{row.patient} <span className="text-xs text-muted-foreground">{row.mrn}</span></p>
                    <p className="text-xs text-muted-foreground">
                      Arrived {new Date(row.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} · {row.chief_complaint ?? "No complaint noted"}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{STAGE_LABEL[row.stage]}</Badge>
                    <p className="mt-1 text-xs text-muted-foreground">Seen by ~{nextSlot(row, idx)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Staff by role</CardTitle></CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2">
                {JOB_ROLES.map((r) => (
                  <li key={r.value} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <span>{r.label}</span>
                    <span className="font-semibold">{staff.filter((s) => s.job_role === r.value && s.is_active).length}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          </div></>}
          {section === "wallet" && <div className="lg:col-span-2"><Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" /> Hospital wallet</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {wallet?.ready ? (
                <p className="text-sm">
                  Billing payments settle into <span className="font-semibold">{wallet.accountName}</span> · {wallet.bankName} ·
                  {" "}****{(wallet.accountNumber ?? "").slice(-4)}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Add the hospital's bank account so card and transfer payments taken at billing reach the hospital directly.
                </p>
              )}
              <form className="flex flex-wrap items-end gap-3" onSubmit={saveBank}>
                <div className="min-w-[12rem] flex-1 space-y-2">
                  <Label>Bank</Label>
                  <Select value={bankCode} onValueChange={setBankCode} onOpenChange={(o) => { if (o) void openBankPicker(); }}>
                    <SelectTrigger><SelectValue placeholder="Select bank" /></SelectTrigger>
                    <SelectContent>
                      {banks.map((b) => <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-40 space-y-2">
                  <Label htmlFor="nuban">Account number</Label>
                  <Input id="nuban" inputMode="numeric" maxLength={10} value={nuban} onChange={(e) => setNuban(e.target.value.replace(/\D/g, ""))} />
                </div>
                <Button type="submit" disabled={busy || !bankCode || nuban.length !== 10}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Verify &amp; link
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>}
      </div>}

      {section === "team" && <><div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Departments</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form className="flex flex-wrap items-end gap-3" onSubmit={addDepartment}>
              <div className="min-w-[12rem] flex-1 space-y-2">
                <Label htmlFor="d-name">Department name</Label>
                <Input id="d-name" required value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="e.g. General Outpatient" />
              </div>
              <div className="w-28 space-y-2">
                <Label htmlFor="d-code">Code</Label>
                <Input id="d-code" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="GOPD" />
              </div>
              <Button type="submit" disabled={busy || !deptName.trim()}>Add</Button>
            </form>
            <ul className="divide-y rounded-lg border">
              {depts.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No departments yet.</li> : null}
              {depts.map((d) => (
                <li key={d.id} className="flex items-center justify-between p-3 text-sm">
                  <span className="font-medium">{d.name}</span>
                  {d.code ? <Badge variant="outline">{d.code}</Badge> : null}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> Register a staff account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Creates the login immediately for this hospital and gives the person only the screens their job needs.
              Share the temporary password with them — they can change it after signing in.
            </p>
            <form className="space-y-3" onSubmit={registerStaff}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="s-name">Full name</Label>
                  <Input id="s-name" required value={staffName} onChange={(e) => setStaffName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="s-email">Work email</Label>
                  <Input id="s-email" type="email" required value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="s-phone">Phone number *</Label>
                  <Input id="s-phone" type="tel" required value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Job role</Label>
                  <Select value={staffRole} onValueChange={(v) => setStaffRole(v as JobRole)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Department *</Label>
                  <Select value={staffDept} onValueChange={setStaffDept}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none" disabled>Select department</SelectItem>
                      {depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {depts.length === 0 ? <p className="text-xs text-muted-foreground">Add a department in Departments first (e.g. OPD, Lab, Radiology, Pharmacy, NHIS Desk, Billing, Nursing, Records, Emergency or Administration).</p> : null}
                </div>
              </div>
              <Button type="submit" disabled={busy || !staffEmail.trim() || !staffName.trim() || !staffPhone.trim() || staffDept === "none"}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create staff account
              </Button>
            </form>

            {credential ? (
              <div className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
                <p className="font-semibold">Account ready — copy these details now</p>
                <p className="mt-1">Email: <span className="font-mono">{credential.email}</span></p>
                <p>Temporary password: <span className="font-mono">{credential.password}</span></p>
                <p className="mt-1 text-xs text-muted-foreground">Signs in at /auth and lands on {credential.workstation}.</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => {
                    void navigator.clipboard.writeText(`${credential.email} / ${credential.password}`);
                    toast.success("Login details copied");
                  }}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy login details
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Or invite staff by email</CardTitle></CardHeader>

          <CardContent className="space-y-4">
            <form className="space-y-3" onSubmit={sendInvite}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="i-name">Full name</Label>
                  <Input id="i-name" value={inviteName} onChange={(e) => setInviteName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="i-email">Work email</Label>
                  <Input id="i-email" type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Job role</Label>
                  <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as JobRole)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select value={inviteDept} onValueChange={setInviteDept}>
                    <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No department</SelectItem>
                      {depts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" disabled={busy || !inviteEmail.trim()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send invitation email
              </Button>
            </form>

            <ul className="divide-y rounded-lg border">
              {invites.length === 0 ? <li className="p-4 text-sm text-muted-foreground">No invitations yet.</li> : null}
              {invites.map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div>
                    <p className="font-medium">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {JOB_ROLE_LABEL[inv.job_role]} · {inv.status}
                      {inv.last_sent_at
                        ? ` · emailed ${inv.send_count ?? 1} time${(inv.send_count ?? 1) === 1 ? "" : "s"}, last ${new Date(inv.last_sent_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}`
                        : null}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}>
                      <Copy className="h-3.5 w-3.5" /> Link
                    </Button>
                    {inv.status === "pending" ? (
                      <>
                        {(() => {
                          void tick;
                          const waitMs = (cooldown[inv.id] ?? 0) - Date.now();
                          const waiting = waitMs > 0;
                          const maxedOut = (inv.send_count ?? 1) >= 5;
                          return (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={waiting || maxedOut || resending === inv.id}
                              title={maxedOut ? "Re-send limit reached — share the join link instead" : undefined}
                              onClick={() => resend(inv.id)}
                            >
                              {resending === inv.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Mail className="h-3.5 w-3.5" />
                              )}
                              {maxedOut ? "Limit reached" : waiting ? `Wait ${Math.ceil(waitMs / 1000)}s` : "Resend"}
                            </Button>
                          );
                        })()}

                        <Button size="sm" variant="ghost" onClick={() => revokeInvite(inv.id)}>Revoke</Button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Staff accounts</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Job role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-sm text-muted-foreground">No staff yet.</TableCell></TableRow>
              ) : null}
              {staff.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.full_name}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>
                    <Select value={s.job_role} onValueChange={(v) => updateRole(s, v as JobRole)}>
                      <SelectTrigger className="h-8 w-[180px]" aria-label={`Job role for ${s.full_name}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {JOB_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{depts.find((d) => d.id === s.department_id)?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={s.is_active ? "secondary" : "destructive"}>{s.is_active ? "Active" : "Inactive"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Select value="" onValueChange={(v) => addRole(s, v as JobRole)}>
                        <SelectTrigger className="h-8 w-[150px]" aria-label={`Add another role for ${s.full_name}`}><SelectValue placeholder="+ Add role" /></SelectTrigger>
                        <SelectContent>
                          {JOB_ROLES.filter((r) => !staff.some((o) => o.email === s.email && o.job_role === r.value)).map((r) => (
                            <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {staff.filter((o) => o.email === s.email).length > 1 ? (
                        <Button size="sm" variant="outline" onClick={() => removeRole(s)}>Remove role</Button>
                      ) : null}
                      <Button size="sm" variant="outline" onClick={() => { setResetTarget(s); setNewPassword(""); }}>
                        <KeyRound className="h-3.5 w-3.5" /> Reset password
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => toggleStaff(s)}>
                        {s.is_active ? "Deactivate" : "Reactivate"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card></>}
      <Dialog open={!!resetTarget} onOpenChange={(open) => { if (!busy && !open) { setResetTarget(null); setNewPassword(""); } }}>
        <DialogContent onInteractOutside={(e) => { if (busy) e.preventDefault(); }}><DialogHeader><DialogTitle>Reset staff password</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (resetTarget) void resetPassword(resetTarget); }}>
            <Label htmlFor="staff-reset-password">New password for {resetTarget?.full_name}</Label>
            <Input id="staff-reset-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} disabled={busy} />
            <Button type="submit" disabled={busy || newPassword.length < 12}><KeyRound className="h-4 w-4" />{busy ? "Saving…" : "Reset password"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </HospitalPortalShell>
  );
}

function StatTile({ tone, icon, label, value }: { tone: string; icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-4 ${tone}`}>
      <div className="rounded-lg bg-background/70 p-2">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide opacity-80">{label}</p>
        <p className="text-2xl font-bold leading-tight">{value}</p>
      </div>
    </div>
  );
}
