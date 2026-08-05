import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/file-upload";
import { getMyCredentials, submitMyCredentials } from "@/lib/credentials.functions";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BadgeCheck, Loader2, ShieldCheck, Lock, Clock, XCircle } from "lucide-react";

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

  function validate(): boolean {
    const next: Partial<Record<keyof Form, string>> = {};
    if (form.mdcn_folio && !/^[A-Za-z0-9/-]{4,40}$/.test(form.mdcn_folio.trim())) {
      next.mdcn_folio = "Use the folio exactly as printed on your MDCN licence.";
    }
    if (form.cac_rc_number && !/^[A-Za-z0-9/-]{4,40}$/.test(form.cac_rc_number.trim())) {
      next.cac_rc_number = "Enter a valid CAC registration number.";
    }
    if (!form.mdcn_folio.trim() && !form.cac_rc_number.trim()) {
      next.mdcn_folio = "Provide at least your MDCN folio or a CAC registration number.";
    }
    if (!form.license_document_url) {
      next.license_document_url = "Upload your current practising licence.";
    }
    if (!form.photo_url) {
      next.photo_url = "Upload a clear identity photo so we can match it to your licence.";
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

          <section className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-primary flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" /> Registration details
            </h2>
            <p className="text-xs text-muted-foreground -mt-2">
              Identifiers are write-once. Once submitted they can only be corrected by our support team.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="MDCN folio number" value={form.mdcn_folio} onChange={(v) => set("mdcn_folio", v)}
                     error={errors.mdcn_folio} locked={locked || !!record?.mdcn_folio} placeholder="MDCN/R/00000" />
              <Field label="SMOH licence number" value={form.smoh_license_number} onChange={(v) => set("smoh_license_number", v)}
                     error={errors.smoh_license_number} locked={locked || !!record?.smoh_license_number} />
              <Field label="CAC registration (RC/BN)" value={form.cac_rc_number} onChange={(v) => set("cac_rc_number", v)}
                     error={errors.cac_rc_number} locked={locked || !!record?.cac_rc_number} placeholder="BNR: 0000000" />
              <Field label="NDPC registration number" value={form.ndpc_registration_number} onChange={(v) => set("ndpc_registration_number", v)}
                     error={errors.ndpc_registration_number} locked={locked || !!record?.ndpc_registration_number} placeholder="NDPC/DCP/00000" />
              <Field label="Medical director name" value={form.medical_director_name} onChange={(v) => set("medical_director_name", v)}
                     error={errors.medical_director_name} locked={locked || !!record?.medical_director_name} />
              <Field label="Medical director MDCN folio" value={form.medical_director_mdcn} onChange={(v) => set("medical_director_mdcn", v)}
                     error={errors.medical_director_mdcn} locked={locked || !!record?.medical_director_mdcn} />
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-semibold text-primary">Documents & photos</h2>
            <p className="text-xs text-muted-foreground -mt-3">
              Stored in an encrypted private bucket. Only you and D-Coramed verification administrators can open them.
            </p>
            <UploadField label="Current practising licence (MDCN / SMOH)" folder="licenses" bucket="credentials"
                         value={form.license_document_url} onChange={(v) => set("license_document_url", v)} error={errors.license_document_url} />
            <UploadField label="CAC certificate" folder="cac" bucket="credentials"
                         value={form.cac_document_url} onChange={(v) => set("cac_document_url", v)} error={errors.cac_document_url} />
            <UploadField label="NDPC registration certificate" folder="ndpc" bucket="credentials"
                         value={form.ndpc_document_url} onChange={(v) => set("ndpc_document_url", v)} error={errors.ndpc_document_url} />
            <UploadField label="Identity / profile photo" folder="providers" bucket="avatars" accept="image/*"
                         value={form.photo_url} onChange={(v) => set("photo_url", v)} error={errors.photo_url} />
            <UploadField label="Signature (used on e-prescriptions)" folder="signatures" bucket="credentials" accept="image/*"
                         value={form.signature_url} onChange={(v) => set("signature_url", v)} error={errors.signature_url} />
          </section>

          <LicenceExpiry />

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={busy || locked} size="lg">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {locked ? "Verified — locked" : "Submit for verification"}
            </Button>
            {locked && <span className="text-xs text-muted-foreground">Contact support to amend verified credentials.</span>}
          </div>
        </form>
      )}
    </PageShell>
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

function Field({ label, value, onChange, error, locked, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  error?: string; locked?: boolean; placeholder?: string;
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
      {error && <p id={`${id}-err`} className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function UploadField({ label, folder, bucket, accept, value, onChange, error }: {
  label: string; folder: string; bucket: "avatars" | "credentials"; accept?: string;
  value: string; onChange: (v: string) => void; error?: string;
}) {
  return (
    <div>
      <FileUpload bucket={bucket} folder={folder} label={label} accept={accept} value={value} onChange={onChange} />
      {value && <Badge variant="outline" className="mt-1.5 text-[10px]">Ready to submit</Badge>}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}