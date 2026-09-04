import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital, JOB_ROLES, JOB_ROLE_LABEL, type JobRole } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServerFn } from "@tanstack/react-start";
import { sendHospitalInvite, resendHospitalInvite } from "@/lib/hospital-invite.functions";
import { toast } from "sonner";
import { Loader2, Copy, Mail } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-admin")({
  head: () => ({
    meta: [
      { title: "Hospital Administration — D-Coramed" },
      { name: "description", content: "Create hospital departments, add staff accounts and invite receptionists, nurses, doctors, lab staff and pharmacists to your hospital workflow." },
      { property: "og:title", content: "Hospital Administration — D-Coramed" },
      { property: "og:description", content: "Manage departments, staff accounts and invitations for your hospital." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalAdmin,
});

type Dept = { id: string; name: string; code: string | null; is_active: boolean };
type Staff = { id: string; full_name: string; email: string; job_role: JobRole; is_active: boolean; department_id: string | null };
type Invite = { id: string; email: string; job_role: JobRole; status: string; token: string; expires_at: string };

function HospitalAdmin() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;

  const [depts, setDepts] = useState<Dept[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [busy, setBusy] = useState(false);
  const createInvite = useServerFn(sendHospitalInvite);
  const resendInvite = useServerFn(resendHospitalInvite);

  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<JobRole>("receptionist");
  const [inviteDept, setInviteDept] = useState<string>("none");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const [d, s, i] = await Promise.all([
      supabase.from("hospital_departments").select("id, name, code, is_active").eq("hospital_id", hospitalId).order("name"),
      supabase.from("hospital_staff").select("id, full_name, email, job_role, is_active, department_id").eq("hospital_id", hospitalId).order("created_at"),
      supabase.from("hospital_staff_invites").select("id, email, job_role, status, token, expires_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }),
    ]);
    setDepts((d.data ?? []) as Dept[]);
    setStaff((s.data ?? []) as Staff[]);
    setInvites((i.data ?? []) as Invite[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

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
    try {
      await resendInvite({ data: { inviteId: id } });
      toast.success("Invitation email re-sent.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not re-send the invitation");
    }
  }

  async function toggleStaff(row: Staff) {
    const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active }).eq("id", row.id);
    if (error) { toast.error(error.message); return; }
    toast.success(row.is_active ? "Staff account deactivated" : "Staff account reactivated");
    await load();
  }

  async function revokeInvite(id: string) {
    const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    await load();
  }

  function copyLink(token: string) {
    const url = `${window.location.origin}/hospital-join?token=${token}`;
    void navigator.clipboard.writeText(url);
    toast.success("Join link copied");
  }

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Hospital administration"
      description="Create departments, register staff accounts and invite your team to their workstations."
      allowed={["hospital_admin"]}
    >
      <div className="grid gap-6 lg:grid-cols-2">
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
          <CardHeader><CardTitle>Invite staff</CardTitle></CardHeader>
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
                    <p className="text-xs text-muted-foreground">{JOB_ROLE_LABEL[inv.job_role]} · {inv.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => copyLink(inv.token)}>
                      <Copy className="h-3.5 w-3.5" /> Link
                    </Button>
                    {inv.status === "pending" ? (
                      <>
                        <Button size="sm" variant="outline" onClick={() => resend(inv.id)}>
                          <Mail className="h-3.5 w-3.5" /> Resend
                        </Button>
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
                  <TableCell>{JOB_ROLE_LABEL[s.job_role]}</TableCell>
                  <TableCell>{depts.find((d) => d.id === s.department_id)?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={s.is_active ? "secondary" : "destructive"}>{s.is_active ? "Active" : "Inactive"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => toggleStaff(s)}>
                      {s.is_active ? "Deactivate" : "Reactivate"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </HospitalPortalShell>
  );
}
