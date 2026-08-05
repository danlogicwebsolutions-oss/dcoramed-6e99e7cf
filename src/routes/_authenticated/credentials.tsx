import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ProviderStatusTimeline } from "@/components/provider-status-timeline";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/file-upload";
import { getMyCredentials, submitMyCredentials } from "@/lib/credentials.functions";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { logCredentialEvent } from "@/lib/credential-audit";
import { notifyCredentialEvent } from "@/lib/credential-notify.functions";
import { credentialItems, evaluateCredentials, providerKindLabel, type CredentialItem } from "@/lib/credential-requirements";
import { CredentialExpiryAlert } from "@/components/credential-expiry-alert";
import { BadgeCheck, Loader2, ShieldCheck, Lock, Clock, XCircle, CircleDashed, CheckCircle2, Upload, Send, Eye } from "lucide-react";

export const Route = createFileRoute("/_authenticated/credentials")({
  head: () => ({
    meta: [
      { title: "My Credentials — Upload licence & photos · D-Coramed" },
      { name: "description", content: "Doctors and facilities upload MDCN, SMOH, CAC and NDPC credentials plus identity photos for D-Coramed admin verification." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Credentials,
});

type Form = {
  mdcn_folio: string;
  smoh_license_number: string;
  cac_rc_number: string;
  ndpc_registration_number: string;
  medical_director_name: string;
  medical_director_mdcn: string;
  license_document_url: string;
  cac_document_url: string;
  ndpc_document_url: string;
  photo_url: string;
  signature_url: string;
};

const EMPTY: Form = {
  mdcn_folio: "", smoh_license_number: "", cac_rc_number: "", ndpc_registration_number: "",
  medical_director_name: "", medical_director_mdcn: "",
  license_document_url: "", cac_document_url: "", ndpc_document_url: "", photo_url: "", signature_url: "",
};

function Credentials() {
  const load = useServerFn(getMyCredentials);
  const save = useServerFn(submitMyCredentials);
  const notify = useServerFn(notifyCredentialEvent);
  const { user } = useAuth();

  const [record, setRecord] = useState<any | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);

  async function refresh() {
    try {
      const data = await load({});
      setRecord(data);
      setMissing(!data);
      if (data) {
        setForm({
          mdcn_folio: data.mdcn_folio ?? "",
          smoh_license_number: data.smoh_license_number ?? "",
          cac_rc_number: data.cac_rc_number ?? "",
          ndpc_registration_number: data.ndpc_registration_number ?? "",
          medical_director_name: data.medical_director_name ?? "",
          medical_director_mdcn: data.medical_director_mdcn ?? "",
          license_document_url: data.license_document_url ?? "",
          cac_document_url: data.cac_document_url ?? "",
          ndpc_document_url: data.ndpc_document_url ?? "",
          photo_url: data.photo_url ?? "",
          signature_url: data.signature_url ?? "",
        });
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Could not load your credentials.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const locked = record?.verification_status === "active";
  const kind: string | null = record?.provider_type ?? null;
  const items = credentialItems(kind);
  const identifiers = items.filter((i) => i.kind === "identifier");
  const documents = items.filter((i) => i.kind === "document");
  const { rows: checklist, missingRequired, completion } = evaluateCredentials(kind, form as any);

  function validate(): boolean {
    const next: Partial<Record<keyof Form, string>> = {};
    if (form.mdcn_folio && !/^[A-Za-z0-9/-]{4,40}$/.test(form.mdcn_folio.trim())) {
      next.mdcn_folio = "Use the folio exactly as printed on your MDCN licence.";
    }
    if (form.cac_rc_number && !/^[A-Za-z0-9/-]{4,40}$/.test(form.cac_rc_number.trim())) {
      next.cac_rc_number = "Enter a valid CAC registration number.";
    }
    for (const miss of missingRequired) {
      next[miss.field as keyof Form] =
        miss.kind === "document" ? `Required — ${miss.hint}` : `Required for a ${providerKindLabel(kind).toLowerCase()}.`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return toast.error("Please fix the highlighted fields.");
    setBusy(true);
    try {
      const res = await save({ data: form });
      if (res.skipped.length) {
        toast.warning("Some identifiers are locked after first submission and were left unchanged. Contact support to correct them.");
      }
      toast.success(
        res.updated === 0
          ? "Nothing new to submit — your file is already up to date."
          : "Credentials submitted. Our verification team will review them shortly.",
      );
      if (record?.id) {
        void logCredentialEvent({
          providerId: record.id,
          actorUserId: user?.id ?? null,
          action: "documents_submitted",
          note: `${res.updated} field(s) submitted for review`,
          previousStatus: record.verification_status ?? null,
          newStatus: res.status ?? null,
        });
        void notify({
          data: {
            providerId: record.id,
            event: "documents_submitted",
            detail: `${res.updated} field(s) submitted for review`,
            missingItems: missingRequired.map((m) => m.label),
          },
        }).catch(() => {});
      }
      refresh();
    } catch (e: any) {
      toast.error(e?.message ?? "Submission failed.");
    } finally {
      setBusy(false);
    }
  }

  function set<K extends keyof Form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  }

  return (
    <PageShell
      icon={BadgeCheck}
      eyebrow="Verification"
      title="My Credentials"
      description="Upload your practising licence, registration documents and identity photo. Our verification team reviews every submission before your profile goes live."
    >
      <div className="mb-6"><ProviderStatusTimeline userId={user?.id} /></div>
      {loading ? (
        <div className="glass-panel rounded-2xl p-8 text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your credential file…
        </div>
      ) : missing ? (
        <div className="glass-panel rounded-2xl p-8 text-sm">
          <p className="text-primary font-semibold mb-2">No practitioner profile yet</p>
          <p className="text-muted-foreground">
            Credentials attach to a practitioner profile. Complete practitioner onboarding first, then return here
            to upload your documents.
          </p>
          <Button asChild className="mt-4"><a href="/provider-onboarding">Start practitioner onboarding</a></Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          <StatusBanner status={record?.verification_status} />

          <CredentialExpiryAlert date={record?.license_expiry_date as string | null | undefined} />

          <ProgressTracker
            status={record?.verification_status}
            completion={completion}
            missing={missingRequired}
            uploadedCount={checklist.filter((r) => r.kind === "document" && r.done).length}
            documentCount={checklist.filter((r) => r.kind === "document").length}
          />

          <ChecklistPanel
            kindLabel={providerKindLabel(kind)}
            rows={checklist}
            completion={completion}
            missingCount={missingRequired.length}
          />

          <section className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" /> Registration details
            </h2>
            <p className="text-xs text-muted-foreground -mt-2">
              Identifiers are write-once. Once submitted they can only be corrected by our support team.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {identifiers.map((item) => (
                <Field key={item.field}
                       label={`${item.label}${item.required ? " *" : ""}`}
                       value={form[item.field as keyof Form]}
                       onChange={(v) => set(item.field as keyof Form, v)}
                       error={errors[item.field as keyof Form]}
                       hint={item.hint}
                       locked={locked || !!record?.[item.field]} />
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-semibold text-primary">Documents & photos</h2>
            <p className="text-xs text-muted-foreground -mt-3">
              Stored in an encrypted private bucket. Only you and D-Coramed verification administrators can open them.
            </p>
            {documents.map((item) => {
              const imagesOnly = item.field === "photo_url" || item.field === "signature_url";
              return (
                <UploadField
                  key={item.field}
                  item={item}
                  bucket={item.field === "photo_url" ? "avatars" : "credentials"}
                  folder={FOLDERS[item.field] ?? "misc"}
                  imagesOnly={imagesOnly}
                  value={form[item.field as keyof Form]}
                  onChange={(v) => set(item.field as keyof Form, v)}
                  error={errors[item.field as keyof Form]}
                  onUploaded={(path, fileName) => {
                    if (!record?.id) return;
                    void logCredentialEvent({
                      providerId: record.id,
                      actorUserId: user?.id ?? null,
                      action: "document_uploaded",
                      note: `${item.label}: ${fileName} → ${path}`,
                      previousStatus: record.verification_status ?? null,
                      newStatus: record.verification_status ?? null,
                    });
                    void notify({
                      data: {
                        providerId: record.id,
                        event: "upload_received",
                        detail: `${item.label} — ${fileName}`,
                      },
                    }).catch(() => {});
                  }}
                />
              );
            })}
          </section>

          <LicenceExpiry />

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={busy || locked} size="lg">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {locked ? "Verified — locked" : "Submit for verification"}
            </Button>
            {!locked && missingRequired.length > 0 && (
              <span className="text-xs text-destructive">
                {missingRequired.length} required item{missingRequired.length > 1 ? "s" : ""} still missing.
              </span>
            )}
            {locked && <span className="text-xs text-muted-foreground">Contact support to amend verified credentials.</span>}
          </div>
        </form>
      )}
    </PageShell>
  );
}

const FOLDERS: Record<string, string> = {
  license_document_url: "licenses",
  cac_document_url: "cac",
  ndpc_document_url: "ndpc",
  photo_url: "providers",
  signature_url: "signatures",
};

/**
 * Onboarding progress across the four stages a provider passes through, driven
 * entirely by the dynamic credential checklist for their provider type.
 */
function ProgressTracker({ status, completion, missing, uploadedCount, documentCount }: {
  status?: string | null;
  completion: number;
  missing: CredentialItem[];
  uploadedCount: number;
  documentCount: number;
}) {
  const s = (status ?? "pending").toLowerCase();
  const verified = s === "active" || s === "verified";
  const ready = missing.length === 0;
  const steps = [
    { icon: ShieldCheck, label: "Practitioner profile", done: true, detail: "Created" },
    { icon: Upload, label: "Documents uploaded", done: uploadedCount > 0, detail: `${uploadedCount} of ${documentCount} files` },
    { icon: Send, label: "Submitted for review", done: ready, detail: ready ? "All required items present" : `${missing.length} item(s) outstanding` },
    { icon: Eye, label: "Admin verification", done: verified, detail: verified ? "Verified" : s === "rejected" ? "Changes requested" : "Awaiting reviewer" },
  ];
  const stagesDone = steps.filter((st) => st.done).length;
  const overall = Math.round((stagesDone / steps.length) * 100);

  return (
    <section className="glass-panel rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-primary">Onboarding progress</h2>
          <p className="text-xs text-muted-foreground">
            {verified
              ? "Your file is verified — nothing further is required."
              : ready
                ? "Everything required is attached. Submit to move into the review queue."
                : `${missing.length} required item${missing.length === 1 ? "" : "s"} left before you can submit.`}
          </p>
        </div>
        <Badge variant={overall === 100 ? "default" : "outline"} className="text-[11px]">{overall}% complete</Badge>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${overall}%` }} />
      </div>
      <ol className="grid sm:grid-cols-4 gap-3">
        {steps.map((st) => (
          <li key={st.label} className={`rounded-xl border p-3 ${st.done ? "border-accent/40 bg-accent/5" : "border-border"}`}>
            <st.icon className={`h-4 w-4 ${st.done ? "text-accent" : "text-muted-foreground"}`} />
            <div className="mt-1.5 text-xs font-medium text-primary">{st.label}</div>
            <div className="text-[11px] text-muted-foreground">{st.detail}</div>
          </li>
        ))}
      </ol>
      {missing.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
          <div className="text-xs font-semibold text-amber-700">Still missing before submission ({completion}% of required items done)</div>
          <ul className="mt-1 space-y-0.5">
            {missing.map((m) => (
              <li key={m.field} className="text-[11px] text-amber-700">• {m.label} — {m.hint}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ChecklistPanel({ kindLabel, rows, completion, missingCount }: {
  kindLabel: string; rows: (CredentialItem & { done: boolean })[]; completion: number; missingCount: number;
}) {
  return (
    <section className="glass-panel rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-primary">Your verification checklist</h2>
          <p className="text-xs text-muted-foreground">Tailored to your account type: {kindLabel}.</p>
        </div>
        <Badge variant={missingCount === 0 ? "default" : "outline"} className="text-[11px]">
          {completion}% of required items complete
        </Badge>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${completion}%` }} />
      </div>
      <ul className="grid sm:grid-cols-2 gap-2">
        {rows.map((r) => (
          <li key={r.field} className="flex items-start gap-2 text-xs">
            {r.done
              ? <CheckCircle2 className="h-4 w-4 text-accent mt-0.5 shrink-0" />
              : <CircleDashed className={`h-4 w-4 mt-0.5 shrink-0 ${r.required ? "text-destructive" : "text-muted-foreground"}`} />}
            <span>
              <span className={r.done ? "text-muted-foreground line-through" : "text-primary font-medium"}>{r.label}</span>
              {!r.required && <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground">optional</span>}
              {!r.done && <span className="block text-muted-foreground">{r.hint}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LicenceExpiry() {
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase.from("providers").select("license_expiry_date").eq("user_id", auth.user.id).maybeSingle();
      if (!cancelled && data?.license_expiry_date) setDate(data.license_expiry_date);
    })();
    return () => { cancelled = true; };
  }, []);

  async function save() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user || !date) return;
    setSaving(true);
    const { error } = await supabase.from("providers").update({ license_expiry_date: date }).eq("user_id", auth.user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Licence expiry saved — we'll remind you 60 days before it lapses.");
  }

  return (
    <section className="glass-panel rounded-2xl p-6 space-y-3">
      <h2 className="font-semibold text-primary">Licence validity</h2>
      <p className="text-xs text-muted-foreground -mt-2">
        Record when your practising licence expires. Your dashboard warns you 60 days before the date, and again once it lapses.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-48" />
        <Button type="button" variant="outline" onClick={save} disabled={saving || !date}>Save expiry date</Button>
      </div>
    </section>
  );
}

function StatusBanner({ status }: { status?: string | null }) {
  const map: Record<string, { icon: any; tone: string; title: string; body: string }> = {
    active: { icon: BadgeCheck, tone: "border-accent/40 bg-accent/10 text-accent", title: "Verified", body: "Your credentials have been verified. You can accept bookings." },
    pending: { icon: Clock, tone: "border-amber-500/40 bg-amber-500/10 text-amber-600", title: "Under review", body: "Our verification team is reviewing your submission. You'll get an email as soon as a decision is made." },
    rejected: { icon: XCircle, tone: "border-destructive/40 bg-destructive/10 text-destructive", title: "Action required", body: "Your last submission was rejected. Upload clearer documents below and resubmit — it goes straight back into the queue." },
  };
  const s = map[status ?? "pending"] ?? map.pending;
  return (
    <div className={`rounded-2xl border p-4 flex items-start gap-3 ${s.tone}`}>
      <s.icon className="h-5 w-5 mt-0.5 shrink-0" />
      <div>
        <div className="font-semibold text-sm">{s.title}</div>
        <p className="text-xs opacity-90 mt-0.5">{s.body}</p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, error, locked, placeholder, hint }: {
  label: string; value: string; onChange: (v: string) => void;
  error?: string; locked?: boolean; placeholder?: string; hint?: string;
}) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-1.5">
        {label}
        {locked && <Lock className="h-3 w-3 text-muted-foreground" aria-label="Locked" />}
      </Label>
      <Input id={id} value={value} placeholder={placeholder} disabled={locked}
             onChange={(e) => onChange(e.target.value)}
             aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
      {hint && !error && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-err`} className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function UploadField({ item, folder, bucket, imagesOnly, value, onChange, error, onUploaded }: {
  item: CredentialItem; folder: string; bucket: "avatars" | "credentials"; imagesOnly?: boolean;
  value: string; onChange: (v: string) => void; error?: string;
  onUploaded?: (path: string, fileName: string) => void;
}) {
  return (
    <div>
      <FileUpload
        bucket={bucket}
        folder={folder}
        label={`${item.label}${item.required ? " *" : ""}`}
        hint={item.hint}
        imagesOnly={imagesOnly}
        accept={imagesOnly ? "image/*" : "image/*,application/pdf"}
        value={value}
        onChange={onChange}
        onUploaded={onUploaded}
      />
      {value && <Badge variant="outline" className="mt-1.5 text-[10px]">Ready to submit</Badge>}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}