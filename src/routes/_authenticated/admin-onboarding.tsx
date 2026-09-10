import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ClipboardList, Loader2, Mail, RefreshCw, Search, Send, UserPlus } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { FileUpload } from "@/components/file-upload";
import {
  listOnboardingPipeline,
  chaseOnboarding,
  adminSubmitOnboarding,
  type PipelineRow,
  type PipelineStatus,
} from "@/lib/admin-onboarding.functions";
import { onboardingRoleFor, roleProfile, documentsFor, type OnboardingRole } from "@/lib/onboarding-documents";

export const Route = createFileRoute("/_authenticated/admin-onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding Queue — D-Coramed Admin" },
      {
        name: "description",
        content:
          "Track every practitioner and facility account through document submission, chase outstanding paperwork and capture credentials on their behalf.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOnboarding,
});

const STATUS_META: Record<PipelineStatus, { label: string; className: string }> = {
  not_started: { label: "Never started", className: "bg-destructive/15 text-destructive" },
  incomplete: { label: "Incomplete", className: "bg-amber-500/15 text-amber-600" },
  pending: { label: "Awaiting review", className: "bg-blue-500/15 text-blue-600" },
  verified: { label: "Approved", className: "bg-emerald-500/15 text-emerald-600" },
  rejected: { label: "Rejected", className: "bg-destructive/15 text-destructive" },
};

const ROLE_LABEL: Record<string, string> = {
  doctor: "Doctor",
  nurse: "Nurse",
  hospital_admin: "Hospital",
  lab_admin: "Laboratory",
  pharmacy_admin: "Pharmacy",
  hmo_admin: "HMO",
};

function AdminOnboarding() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const loadPipeline = useServerFn(listOnboardingPipeline);

  const [rows, setRows] = useState<PipelineRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"outstanding" | "submitted" | "all">("outstanding");
  const [intakeFor, setIntakeFor] = useState<PipelineRow | "new" | null>(null);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") nav({ to: "/dashboard", replace: true });
  }, [authLoading, primaryRole, nav]);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRows(await loadPipeline({ data: undefined as never }));
    } catch (e: any) {
      setError(e?.message ?? "Could not load the queue.");
      setRows([]);
    }
  }, [loadPipeline]);

  useEffect(() => {
    if (primaryRole === "platform_admin") void load();
  }, [primaryRole, load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? [])
      .filter((r) =>
        filter === "all"
          ? true
          : filter === "submitted"
            ? r.status === "pending" || r.status === "verified"
            : r.status === "not_started" || r.status === "incomplete" || r.status === "rejected",
      )
      .filter((r) =>
        q
          ? r.fullName.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            (ROLE_LABEL[r.role] ?? r.role).toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => a.status.localeCompare(b.status) || a.fullName.localeCompare(b.fullName));
  }, [rows, query, filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of rows ?? []) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [rows]);

  if (authLoading || primaryRole !== "platform_admin") {
    return (
      <div className="min-h-screen premium-backdrop grid place-items-center">
        <div className="flex items-center gap-3 text-muted-foreground text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-accent" /> Confirming your administrator session…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <PageShell
        icon={ClipboardList}
        eyebrow="Verification operations"
        title="Onboarding Queue"
        description="Every doctor, nurse, hospital, laboratory, pharmacy and HMO account, and exactly what each one still owes you."
        actions={
          <>
            <Button variant="outline" onClick={() => void load()}>
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh
            </Button>
            <Button onClick={() => setIntakeFor("new")}>
              <UserPlus className="h-4 w-4 mr-2" /> Capture documents
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {(Object.keys(STATUS_META) as PipelineStatus[]).map((s) => (
            <div key={s} className="glass-panel rounded-xl p-4">
              <div className="text-2xl font-bold text-primary">{counts[s] ?? 0}</div>
              <div className="text-xs text-muted-foreground">{STATUS_META[s].label}</div>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email or role"
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Button variant={filter === "outstanding" ? "default" : "outline"} size="sm" onClick={() => setFilter("outstanding")}>
              Needs attention
            </Button>
            <Button variant={filter === "submitted" ? "default" : "outline"} size="sm" onClick={() => setFilter("submitted")}>
              Submitted
            </Button>
            <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
              All accounts
            </Button>
          </div>
        </div>

        {error && <div className="glass-panel rounded-2xl p-4 text-sm text-destructive">{error}</div>}

        {rows === null ? (
          <div className="glass-panel rounded-2xl p-10 grid place-items-center text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-accent mb-2" /> Loading accounts…
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Nothing waiting"
            description="Every account in this view has a complete, approved credential file."
          />
        ) : (
          <div className="space-y-3">
            {visible.map((r) => (
              <PipelineCard key={r.userId} row={r} onIntake={() => setIntakeFor(r)} onDone={load} />
            ))}
          </div>
        )}

        {intakeFor && (
          <IntakeForm
            row={intakeFor === "new" ? null : intakeFor}
            onClose={() => setIntakeFor(null)}
            onSaved={() => {
              setIntakeFor(null);
              void load();
            }}
          />
        )}
      </PageShell>
      <SiteFooter />
    </div>
  );
}

function PipelineCard({ row, onIntake, onDone }: { row: PipelineRow; onIntake: () => void; onDone: () => void }) {
  const chase = useServerFn(chaseOnboarding);
  const [sending, setSending] = useState(false);
  const meta = STATUS_META[row.status];

  async function sendReminder() {
    if (!row.email) return toast.error("This account has no email address on file.");
    setSending(true);
    try {
      await chase({ data: { email: row.email, fullName: row.fullName, missing: row.missing } });
      toast.success(`Reminder sent to ${row.email}`);
      onDone();
    } catch (e: any) {
      toast.error(e?.message ?? "The reminder could not be sent.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-primary">{row.fullName}</span>
            <Badge variant="outline">{ROLE_LABEL[row.role] ?? row.role}</Badge>
            <span className={`text-[11px] font-semibold rounded-full px-2.5 py-0.5 ${meta.className}`}>{meta.label}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1 break-all">{row.email || "No email on file"}</div>
          {row.missing.length > 0 && (
            <div className="mt-2 text-xs">
              <span className="text-muted-foreground">Outstanding: </span>
              <span className="text-primary">{row.missing.slice(0, 8).join(", ")}</span>
              {row.missing.length > 8 && <span className="text-muted-foreground"> +{row.missing.length - 8} more</span>}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => void sendReminder()} disabled={sending}>
            {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />} Chase
          </Button>
          <Button size="sm" onClick={onIntake}>
            <Send className="h-4 w-4 mr-2" /> Capture on their behalf
          </Button>
        </div>
      </div>
    </div>
  );
}

function IntakeForm({
  row,
  onClose,
  onSaved,
}: {
  row: PipelineRow | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const submit = useServerFn(adminSubmitOnboarding);
  const [role, setRole] = useState<OnboardingRole>(onboardingRoleFor(row?.role ?? "doctor"));
  const [fullName, setFullName] = useState(row?.fullName ?? "");
  const [email, setEmail] = useState(row?.email ?? "");
  const [specialty, setSpecialty] = useState("");
  const [isConsultant, setIsConsultant] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const spec = useMemo(() => roleProfile(role), [role]);
  const docs = useMemo(() => documentsFor(spec, isConsultant), [spec, isConsultant]);

  async function save() {
    setSaving(true);
    try {
      await submit({
        data: {
          userId: row?.userId ?? null,
          role,
          full_name: fullName,
          email,
          specialty,
          is_consultant: isConsultant,
          values,
        },
      });
      toast.success("Credential file saved and queued for review.");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save this credential file.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5 border-2 border-accent/40">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-primary">
          {row ? `Capture documents for ${row.fullName}` : "Capture documents for a new applicant"}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Account type</Label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as OnboardingRole)}
            disabled={Boolean(row)}
            className="w-full h-10 rounded-md border border-border bg-background px-3 text-sm disabled:opacity-60"
          >
            {(Object.keys(ROLE_LABEL) as string[]).map((r) => (
              <option key={r} value={onboardingRoleFor(r)}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label>Registered with</Label>
          <Input value={spec.register} readOnly className="bg-muted/40" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="io-name">{spec.isFacility ? "Facility name" : "Full name"}</Label>
          <Input id="io-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="io-email">Email</Label>
          <Input id="io-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {!spec.isFacility && (
          <div className="space-y-1.5">
            <Label htmlFor="io-spec">Specialty</Label>
            <Input id="io-spec" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
          </div>
        )}
        {spec.hasConsultantOption && (
          <label className="flex items-center gap-2 text-sm mt-6">
            <Checkbox checked={isConsultant} onCheckedChange={(v) => setIsConsultant(Boolean(v))} />
            Consultant / specialist
          </label>
        )}
      </div>

      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">Registration numbers</div>
        <div className="grid sm:grid-cols-2 gap-4">
          {spec.identifiers.map((i) => (
            <div key={i.field} className="space-y-1.5">
              <Label htmlFor={`io-${i.field}`}>
                {i.label} {i.required && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id={`io-${i.field}`}
                type={i.type === "date" ? "date" : "text"}
                placeholder={i.placeholder ?? ""}
                value={values[i.field] ?? ""}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [i.field]: i.uppercase ? e.target.value.toUpperCase() : e.target.value }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">Documents</div>
        <div className="grid sm:grid-cols-2 gap-4">
          {docs.map((d) => (
            <FileUpload
              key={d.field}
              bucket={d.bucket}
              folder={d.folder}
              label={`${d.label}${d.required ? " *" : ""}`}
              {...(d.accept ? { accept: d.accept } : {})}
              {...(d.imagesOnly ? { imagesOnly: true } : {})}
              {...(values[d.field] ? { value: values[d.field] as string } : {})}
              onChange={(path) => setValues((v) => ({ ...v, [d.field]: path }))}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => void save()} disabled={saving || !fullName.trim() || !email.trim()}>
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Save to review queue
        </Button>
      </div>
    </div>
  );
}
