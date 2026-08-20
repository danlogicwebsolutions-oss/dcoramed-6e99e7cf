import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Stethoscope, Building2, Shield, CheckCircle2, Loader2, Clock, XCircle, RefreshCw, UploadCloud, Landmark, FileCheck2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";
import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { createPaystackSubaccount } from "@/lib/paystack.functions";
import { submitProviderApplication } from "@/lib/provider-application.functions";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { specialtiesForRole } from "@/lib/specialties";
import {
  onboardingRoleFor, roleProfile, documentsFor, missingRequirements,
  type RoleProfile,
} from "@/lib/onboarding-documents";

export const Route = createFileRoute("/_authenticated/provider-onboarding")({
  head: () => ({
    meta: [
      { title: "Provider Onboarding — D-Coramed" },
      { name: "description", content: "Complete your D-Coramed practitioner or facility onboarding: bank verification, credential uploads and admin verification request." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProviderOnboarding,
});

const NUBAN_BANKS = [
  { code: "044", name: "Access Bank" },
  { code: "058", name: "Guaranty Trust Bank (GTB)" },
  { code: "057", name: "Zenith Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "033", name: "United Bank for Africa (UBA)" },
  { code: "070", name: "Fidelity Bank" },
  { code: "232", name: "Sterling Bank" },
  { code: "032", name: "Union Bank" },
  { code: "221", name: "Stanbic IBTC" },
  { code: "215", name: "Unity Bank" },
  { code: "076", name: "Polaris Bank" },
  { code: "50211", name: "Kuda Microfinance Bank" },
  { code: "999992", name: "Opay Digital Services" },
  { code: "50515", name: "Moniepoint MFB" },
  { code: "50746", name: "PalmPay" },
];

function ProviderOnboarding() {
  const { user, primaryRole } = useAuth();
  const [existing, setExisting] = useState<any | null | undefined>(undefined);
  const profile = roleProfile(onboardingRoleFor(primaryRole));
  const isFacility = profile.isFacility;
  const providerType: "independent_doctor" | "hospital_facility" = isFacility ? "hospital_facility" : "independent_doctor";

  async function reload() {
    if (!user) return;
    const { data } = await supabase.from("providers").select("*").eq("user_id", user.id).maybeSingle();
    setExisting(data ?? null);
  }
  useEffect(() => { void reload(); }, [user?.id]);

  return (
    <PageShell
      icon={Shield}
      eyebrow="NDPA-compliant · MDCN-verified"
      title="Provider onboarding & verification"
      description="Complete your practice profile, verify your settlement account and upload your credentials. Our admin team reviews every submission against the official registers."
    >
      {existing === undefined ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" /> Loading your onboarding status…
        </div>
      ) : existing ? (
        <OnboardingStatus provider={existing} onUpdated={reload} />
      ) : (
      <div className="w-full">
        <StepRail active={1} />
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-white/60 bg-white/60 backdrop-blur shadow-soft px-4 py-3 text-sm font-semibold text-primary">
          {isFacility ? <Building2 className="h-4 w-4" /> : <Stethoscope className="h-4 w-4" />}
          {profile.label} onboarding · vetted against {profile.register}
        </div>
        <ProviderForm type={providerType} profile={profile} onSubmitted={reload} />
      </div>
      )}
    </PageShell>
  );
}

const STEPS = [
  { label: "Practice profile", icon: Stethoscope },
  { label: "Bank verification", icon: Landmark },
  { label: "Document upload", icon: UploadCloud },
  { label: "Admin review", icon: FileCheck2 },
];

function StepRail({ active }: { active: number }) {
  return (
    <ol className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {STEPS.map((s, i) => {
        const state = i + 1 < active ? "done" : i + 1 === active ? "current" : "todo";
        return (
          <li key={s.label}
              className={`rounded-2xl border p-3 flex items-center gap-2 text-xs ${
                state === "done" ? "border-accent/50 bg-accent/10 text-accent"
                : state === "current" ? "border-primary/40 bg-primary/5 text-primary font-semibold"
                : "border-border bg-white/40 text-muted-foreground"}`}>
            {state === "done" ? <CheckCircle2 className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
            <span>{i + 1}. {s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function OnboardingStatus({ provider, onUpdated }: { provider: any; onUpdated: () => void }) {
  return <OnboardingStatusInner provider={provider} onUpdated={onUpdated} />;
}

type AuditRow = {
  id: string;
  action: string;
  note: string | null;
  previous_status: string | null;
  new_status: string | null;
  created_at: string;
};

const STATUS_STAGES = [
  { key: "submitted", label: "Submitted", hint: "We received your application and documents." },
  { key: "pending", label: "Under review", hint: "Our compliance team is checking your credentials against the official registers." },
  { key: "decision", label: "Decision", hint: "Approved and live, or returned to you with the reasons." },
];

function VerificationStatusSection({ provider }: { provider: any }) {
  const status = (provider.verification_status ?? "pending") as string;
  const rejected = status === "rejected" || status === "suspended";
  const verified = status === "verified" || status === "approved" || status === "active";
  const [history, setHistory] = useState<AuditRow[] | null>(null);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("provider_verification_audit")
        .select("id, action, note, previous_status, new_status, created_at")
        .eq("provider_id", provider.id)
        .order("created_at", { ascending: false })
        .limit(20);
      setHistory((data as AuditRow[]) ?? []);
    })();
  }, [provider.id]);

  const stageIndex = verified || rejected ? 2 : 1;
  const tone = verified
    ? { chip: "bg-accent/15 text-accent border-accent/40", Icon: CheckCircle2, label: "Approved" }
    : rejected
      ? { chip: "bg-destructive/10 text-destructive border-destructive/40", Icon: XCircle, label: status === "suspended" ? "Suspended" : "Rejected" }
      : { chip: "bg-primary/10 text-primary border-primary/40", Icon: Clock, label: "Pending review" };

  const lastDecision = (history ?? []).find((h) => h.action === "approved" || h.action === "rejected" || h.action === "suspended");

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-primary text-sm flex items-center gap-2">
            <FileCheck2 className="h-4 w-4" /> Verification status
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Live status of your submission with D-Coramed compliance.
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone.chip}`}>
          <tone.Icon className="h-3.5 w-3.5" /> {tone.label}
        </span>
      </div>

      <ol className="grid gap-3 md:grid-cols-3">
        {STATUS_STAGES.map((s, i) => {
          const done = i < stageIndex || (i === 2 && (verified || rejected));
          const current = i === stageIndex && !(i === 2 && !verified && !rejected);
          const failed = i === 2 && rejected;
          return (
            <li key={s.key}
                className={`rounded-2xl border p-3 ${
                  failed ? "border-destructive/40 bg-destructive/5"
                  : done ? "border-accent/40 bg-accent/10"
                  : current ? "border-primary/40 bg-primary/5"
                  : "border-border bg-white/40"}`}>
              <div className={`flex items-center gap-2 text-xs font-semibold ${
                failed ? "text-destructive" : done ? "text-accent" : current ? "text-primary" : "text-muted-foreground"}`}>
                {failed ? <XCircle className="h-4 w-4" /> : done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                {s.label}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.hint}</p>
            </li>
          );
        })}
      </ol>

      {rejected && lastDecision?.note && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          <span className="font-semibold">Reviewer note:</span> {lastDecision.note}
        </div>
      )}

      <div>
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">Review history</div>
        {history === null ? (
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading review history…
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-muted-foreground">No review activity recorded yet.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li key={h.id} className="rounded-xl border border-border bg-background/60 px-3 py-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-primary capitalize">{h.action.replace(/_/g, " ")}</span>
                  <time className="text-muted-foreground" dateTime={h.created_at}>
                    {new Date(h.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </time>
                </div>
                {(h.previous_status || h.new_status) && (
                  <div className="text-muted-foreground mt-0.5">
                    {(h.previous_status ?? "—").replace(/_/g, " ")} → {(h.new_status ?? "—").replace(/_/g, " ")}
                  </div>
                )}
                {h.note && <p className="text-muted-foreground mt-1">{h.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function OnboardingStatusInner({ provider, onUpdated }: { provider: any; onUpdated: () => void }) {
  const { user, primaryRole } = useAuth();
  const specialtyOptions = specialtiesForRole(primaryRole);
  const isFacility = provider.provider_type === "hospital_facility";
  const status = (provider.verification_status ?? "pending") as string;
  const rejected = status === "rejected" || status === "suspended";
  const verified = status === "verified" || status === "approved" || status === "active";
  const [docs, setDocs] = useState({
    license_document_url: provider.license_document_url ?? "",
    photo_url: provider.photo_url ?? "",
    signature_url: provider.signature_url ?? "",
    cac_document_url: provider.cac_document_url ?? "",
    ndpc_document_url: provider.ndpc_document_url ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [specialty, setSpecialty] = useState<string>(provider.specialty ?? "");

  const missing = [
    !provider.paystack_subaccount_code && "Paystack settlement subaccount",
    !docs.license_document_url && "Practicing license document",
    !docs.photo_url && "Profile photo",
    !docs.signature_url && "Signature",
  ].filter(Boolean) as string[];

  async function resubmit() {
    setSaving(true);
    const { error } = await supabase.from("providers").update({
      ...docs,
      specialty: specialty || null,
      license_document_url: docs.license_document_url || null,
      photo_url: docs.photo_url || null,
      signature_url: docs.signature_url || null,
      cac_document_url: docs.cac_document_url || null,
      ndpc_document_url: docs.ndpc_document_url || null,
    }).eq("id", provider.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    await supabase.from("provider_verification_audit").insert({
      provider_id: provider.id,
      actor_user_id: user?.id ?? null,
      action: "resubmitted",
      previous_status: status,
      new_status: status,
      paystack_subaccount_code: provider.paystack_subaccount_code ?? null,
    });
    toast.success("Documents resubmitted — your application is back in the admin verification queue.");
    onUpdated();
  }

  return (
    <div className="space-y-6">
      <StepRail active={verified ? 4 : rejected ? 3 : 4} />

      <div className={`glass-panel rounded-3xl p-6 flex flex-col md:flex-row md:items-center gap-4 border ${
        verified ? "border-accent/50" : rejected ? "border-destructive/50" : "border-primary/30"}`}>
        <div className={`h-12 w-12 rounded-2xl grid place-items-center shrink-0 ${
          verified ? "bg-accent/15 text-accent" : rejected ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
          {verified ? <CheckCircle2 className="h-6 w-6" /> : rejected ? <XCircle className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
        </div>
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Verification status</div>
          <div className="text-lg font-bold text-primary capitalize">{status.replace(/_/g, " ")}</div>
          <p className="text-sm text-muted-foreground mt-1">
            {verified
              ? "Your practice is verified and live. Patients can now book and pay you directly through split settlement."
              : rejected
                ? "Our compliance team could not verify this submission. Replace the affected documents below and resubmit — your credential identifiers stay locked for audit integrity."
                : "Your submission is in the admin verification queue. We check your credentials against the MDCN, CAC and NDPC registers."}
          </p>
        </div>
        <div className="text-xs text-right text-muted-foreground">
          <div>{provider.provider_type === "independent_doctor" ? "Independent doctor" : "Hospital / facility"}</div>
          <div className="mt-1">Settlement: {provider.paystack_subaccount_code ? <code className="font-mono text-accent">{provider.paystack_subaccount_code}</code> : <span className="text-destructive">not provisioned</span>}</div>
        </div>
      </div>

      {missing.length > 0 && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          Outstanding items blocking approval: {missing.join(", ")}.
        </div>
      )}

      <VerificationStatusSection provider={provider} />

      {verified ? (
        <FormCard>
          <div className="rounded-2xl border border-accent/50 bg-accent/10 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-accent text-sm">Onboarding accepted &amp; successful</div>
              <p className="text-xs text-muted-foreground mt-1">
                Your submission has been approved and is now locked for audit integrity. Uploaded documents can no longer be edited or replaced — contact support if a credential needs to be updated.
              </p>
            </div>
          </div>
          <h3 className="font-semibold text-primary text-sm flex items-center gap-2"><FileCheck2 className="h-4 w-4" /> Locked submission</h3>
          <dl className="grid md:grid-cols-2 gap-3 text-xs">
            {!isFacility && (
              <div className="rounded-xl border border-border bg-background/60 px-3 py-2">
                <dt className="text-muted-foreground">Health specialty</dt>
                <dd className="font-medium text-primary mt-0.5">{provider.specialty || "—"}</dd>
              </div>
            )}
            {[
              ["Practicing license", docs.license_document_url],
              ["Profile photo", docs.photo_url],
              ["Signature", docs.signature_url],
              ...(isFacility
                ? ([["CAC certificate", docs.cac_document_url], ["NDPC registration", docs.ndpc_document_url]] as Array<[string, string]>)
                : []),
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl border border-border bg-background/60 px-3 py-2 flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">{label as string}</dt>
                <dd className={`font-medium ${value ? "text-accent" : "text-muted-foreground"}`}>
                  {value ? "Uploaded &amp; locked" : "Not provided"}
                </dd>
              </div>
            ))}
          </dl>
        </FormCard>
      ) : (
      <FormCard>
        {!isFacility && (
          <div>
            <Label htmlFor="st_specialty">Health specialty</Label>
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger id="st_specialty"><SelectValue placeholder="Select your specialty" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {specialtyOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Shown to patients when they search the doctor directory.</p>
          </div>
        )}
        <h3 className="font-semibold text-primary text-sm flex items-center gap-2"><UploadCloud className="h-4 w-4" /> Credential documents</h3>
        <p className="text-xs text-muted-foreground">Upload a replacement at any time — the newest file is what the admin reviewer sees.</p>
        <div className="grid md:grid-cols-2 gap-4">
          <FileUpload bucket="credentials" folder="mdcn" label="Current practicing license (PDF/JPG)"
                      value={docs.license_document_url} onChange={(v) => setDocs({ ...docs, license_document_url: v })} />
          <FileUpload bucket="avatars" folder="providers" label="Profile photo" accept="image/*"
                      value={docs.photo_url} onChange={(v) => setDocs({ ...docs, photo_url: v })} />
          <FileUpload bucket="credentials" folder="signature" label="Signed signature photo" accept="image/*"
                      value={docs.signature_url} onChange={(v) => setDocs({ ...docs, signature_url: v })} />
          {isFacility && (
            <>
              <FileUpload bucket="credentials" folder="cac" label="CAC certificate (PDF/JPG)"
                          value={docs.cac_document_url} onChange={(v) => setDocs({ ...docs, cac_document_url: v })} />
              <FileUpload bucket="credentials" folder="ndpc" label="NDPC registration document (PDF/JPG)"
                          value={docs.ndpc_document_url} onChange={(v) => setDocs({ ...docs, ndpc_document_url: v })} />
            </>
          )}
        </div>
        <Button onClick={resubmit} disabled={saving} className="w-full btn-gradient rounded-xl">
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><RefreshCw className="h-4 w-4" /> {rejected ? "Resubmit for verification" : "Save & update my submission"}</>}
        </Button>
      </FormCard>
      )}
    </div>
  );
}

function FormCard({ children }: { children: React.ReactNode }) {
  return <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-4">{children}</div>;
}

function ProviderForm({ type, profile: roleSpec, onSubmitted }: {
  type: "independent_doctor" | "hospital_facility";
  profile: RoleProfile;
  onSubmitted: () => void;
}) {
  const { user, profile, primaryRole } = useAuth();
  const specialtyOptions = specialtiesForRole(primaryRole);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<any>({
    full_name: profile?.full_name ?? "", email: user?.email ?? "", bank_code: "", nuban_account_number: "",
    mdcn_folio: "", smoh_license_number: "", cac_rc_number: "", ndpc_registration_number: "",
    medical_director_name: "", medical_director_mdcn: "",
    license_document_url: "", photo_url: "", signature_url: "",
    cac_document_url: "", ndpc_document_url: "", specialty: "",
    mdcn_license_issue_date: "", mdcn_license_expiry_date: "",
    gov_id_type: "nin", gov_id_number: "", gov_id_document_url: "",
    mdcn_full_reg_certificate_url: "", degree_certificate_url: "",
    indemnity_document_url: "", indemnity_expiry_date: "",
    is_consultant: false, fellowship_certificate_url: "",
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [subaccount, setSubaccount] = useState<{ code: string; accountName: string; bankName: string | null } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const createSubaccount = useServerFn(createPaystackSubaccount);
  const submitApplication = useServerFn(submitProviderApplication);

  const canVerify = form.full_name.trim().length >= 2 && !!form.bank_code && /^\d{10}$/.test(form.nuban_account_number);

  function updateBankField(patch: any) {
    setSubaccount(null);
    setVerifyError(null);
    setForm({ ...form, ...patch });
  }

  async function verifyBank() {
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await createSubaccount({ data: {
        business_name: form.full_name.trim(),
        bank_code: form.bank_code,
        account_number: form.nuban_account_number,
        primary_contact_email: form.email || undefined,
      }});
      setSubaccount({ code: res.subaccountCode, accountName: res.accountName, bankName: res.bankName });
      toast.success(`Bank verified: ${res.accountName}`);
    } catch (e: any) {
      const msg = e?.message || "Bank verification failed";
      setVerifyError(msg);
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!subaccount) {
      toast.error("You must verify your bank account with Paystack before submitting.");
      return;
    }
    setLoading(true);
    const bank = NUBAN_BANKS.find(b => b.code === form.bank_code);
    const payload: any = {
      provider_type: type,
      user_id: user?.id ?? null,
      full_name: form.full_name,
      email: form.email,
      bank_code: form.bank_code,
      bank_name: bank?.name ?? null,
      nuban_account_number: form.nuban_account_number,
      paystack_subaccount_code: subaccount.code,
      license_document_url: form.license_document_url || null,
      photo_url: form.photo_url || null,
      signature_url: form.signature_url || null,
      specialty: form.specialty || null,
      cac_document_url: form.cac_document_url || null,
      ndpc_document_url: form.ndpc_document_url || null,
      ndpc_registration_number: form.ndpc_registration_number || null,
      mdcn_license_issue_date: form.mdcn_license_issue_date || null,
      mdcn_license_expiry_date: form.mdcn_license_expiry_date || null,
      gov_id_type: form.gov_id_type || null,
      gov_id_number: form.gov_id_number || null,
      gov_id_document_url: form.gov_id_document_url || null,
      mdcn_full_reg_certificate_url: form.mdcn_full_reg_certificate_url || null,
      degree_certificate_url: form.degree_certificate_url || null,
      indemnity_document_url: form.indemnity_document_url || null,
      indemnity_expiry_date: form.indemnity_expiry_date || null,
      is_consultant: !!form.is_consultant,
      fellowship_certificate_url: form.fellowship_certificate_url || null,
    };
    // Only the identifiers and documents the role actually requires are sent.
    for (const spec of roleSpec.identifiers) payload[spec.field] = form[spec.field] || null;
    for (const doc of documentsFor(roleSpec, !!form.is_consultant)) payload[doc.field] = form[doc.field] || null;

    const missing = missingRequirements(roleSpec, form, !!form.is_consultant);
    if (missing.length > 0) {
      setLoading(false);
      setSubmitError(`Please complete these ${roleSpec.register} requirements first: ${missing.join(", ")}.`);
      return;
    }

    try {
      delete payload.user_id;
      setSubmitError(null);
      await submitApplication({ data: payload });
      toast.success("Application submitted. Our admin team will verify your credentials against the MDCN portal.");
      onSubmitted();
    } catch (err: any) {
      // Always surface an actionable fallback rather than a raw server error.
      setSubmitError(
        err?.message ||
          "We couldn't save your application. Please try again or contact support@dcoramed.com.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <FormCard>
      <AlertDialog open={!!submitError} onOpenChange={(o: boolean) => { if (!o) setSubmitError(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>We couldn't save your application</AlertDialogTitle>
            <AlertDialogDescription>
              {submitError} If this keeps happening, email{" "}
              <a className="underline" href="mailto:support@dcoramed.com">support@dcoramed.com</a> with your full name and MDCN folio.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setSubmitError(null)}>Try again</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/10 border border-accent/30 text-sm">
        <Shield className="h-5 w-5 text-accent shrink-0 mt-0.5" />
        <p className="text-primary">
          Your credentials will be verified against the official MDCN register before activation. Please ensure all
          details exactly match your practicing license.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label={type === "hospital_facility" ? "Facility Name" : "Full Name (as on MDCN register)"} id="pr_name"
               value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} required />
        <Field label="Email" id="pr_email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />

        {type === "independent_doctor" ? (
          <>
          <div>
            <Label htmlFor="pr_specialty">Health specialty</Label>
            <Select value={form.specialty} onValueChange={(v) => setForm({ ...form, specialty: v })}>
              <SelectTrigger id="pr_specialty"><SelectValue placeholder="Select your specialty" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {specialtyOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Patients search the directory by specialty, so pick the one you practise.</p>
          </div>
          <Field label="MDCN Folio Number (Format: FM/XXXXX or M/XXXXX)" id="pr_mdcn"
                 value={form.mdcn_folio} onChange={(v) => setForm({ ...form, mdcn_folio: v.toUpperCase() })}
                 pattern="^(FM|M)\/[A-Z0-9]{3,}$" placeholder="FM/12345" required />
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Licence issue date" id="pr_lic_issue" type="date"
                   value={form.mdcn_license_issue_date} onChange={(v) => setForm({ ...form, mdcn_license_issue_date: v })} required />
            <Field label="Licence expiry date" id="pr_lic_exp" type="date"
                   value={form.mdcn_license_expiry_date} onChange={(v) => setForm({ ...form, mdcn_license_expiry_date: v })} required />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="pr_gov_type">Government ID type</Label>
              <Select value={form.gov_id_type} onValueChange={(v) => setForm({ ...form, gov_id_type: v })}>
                <SelectTrigger id="pr_gov_type"><SelectValue placeholder="Select ID type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="nin">NIN</SelectItem>
                  <SelectItem value="passport">International passport</SelectItem>
                  <SelectItem value="drivers_license">Driver's licence</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field label="Government ID number" id="pr_gov_num"
                   value={form.gov_id_number} onChange={(v) => setForm({ ...form, gov_id_number: v })} required />
          </div>
          <Field label="Indemnity insurance expiry date" id="pr_indemnity_exp" type="date"
                 value={form.indemnity_expiry_date} onChange={(v) => setForm({ ...form, indemnity_expiry_date: v })} />
          <label className="flex items-center gap-2 text-sm text-primary">
            <input type="checkbox" checked={!!form.is_consultant}
                   onChange={(e) => setForm({ ...form, is_consultant: e.target.checked })} />
            I am a consultant / specialist (fellowship certificate required)
          </label>
          </>
        ) : (
          <>
            <Field label="SMOH / HEFAMAA License Number" id="pr_smoh"
                   value={form.smoh_license_number} onChange={(v) => setForm({ ...form, smoh_license_number: v })} required />
            <Field label="CAC RC Number" id="pr_cac"
                   value={form.cac_rc_number} onChange={(v) => setForm({ ...form, cac_rc_number: v })} required />
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Medical Director's Full Name" id="pr_md_name"
                     value={form.medical_director_name} onChange={(v) => setForm({ ...form, medical_director_name: v })} required />
              <Field label="Director's MDCN Folio" id="pr_md_mdcn"
                     value={form.medical_director_mdcn} onChange={(v) => setForm({ ...form, medical_director_mdcn: v.toUpperCase() })}
                     pattern="^(FM|M)\/[A-Z0-9]{3,}$" placeholder="FM/12345" required />
            </div>
          </>
        )}

        <div>
          <Label>Bank</Label>
          <Select value={form.bank_code} onValueChange={(v) => updateBankField({ bank_code: v })}>
            <SelectTrigger><SelectValue placeholder="Choose NUBAN-compatible bank" /></SelectTrigger>
            <SelectContent>
              {NUBAN_BANKS.map((b) => <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Field label="Local Bank Account Number (NUBAN)" id="pr_acct"
               value={form.nuban_account_number} onChange={(v) => updateBankField({ nuban_account_number: v.replace(/\D/g, "") })}
               pattern="^\d{10}$" placeholder="0123456789" required />

        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Verify Paystack settlement account</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                We verify your NUBAN with Paystack and create your settlement subaccount before you can submit. Split payouts will be sent here on every consultation.
              </p>
            </div>
            <Button type="button" onClick={verifyBank} disabled={!canVerify || verifying || !!subaccount} variant={subaccount ? "outline" : "default"}>
              {verifying ? (<><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</>) : subaccount ? (<><CheckCircle2 className="h-4 w-4" /> Verified</>) : "Verify bank account"}
            </Button>
          </div>
          {subaccount && (
            <div className="rounded-lg bg-background/70 border border-accent/40 px-3 py-2 text-xs text-primary">
              <div className="flex items-center gap-2 font-medium"><CheckCircle2 className="h-3.5 w-3.5 text-accent" /> Account holder: <span>{subaccount.accountName}</span></div>
              {subaccount.bankName && <div className="text-muted-foreground mt-0.5">{subaccount.bankName}</div>}
              <div className="text-muted-foreground mt-0.5">Subaccount: <code className="font-mono">{subaccount.code}</code></div>
            </div>
          )}
          {verifyError && !subaccount && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/40 px-3 py-2 text-xs text-destructive">{verifyError}</div>
          )}
        </div>

        <div className="pt-2 border-t border-border">
          <h3 className="font-semibold text-primary text-sm mb-3">Credential Documents</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <FileUpload bucket="credentials" folder="mdcn" label="Current MDCN Practicing License (PDF/JPG)"
                        value={form.license_document_url} onChange={(v) => setForm({ ...form, license_document_url: v })} />
            <FileUpload bucket="avatars" folder="providers" label="Profile Photo" accept="image/*"
                        value={form.photo_url} onChange={(v) => setForm({ ...form, photo_url: v })} />
            <FileUpload bucket="credentials" folder="signature" label="Signed Signature Photo" accept="image/*"
                        value={form.signature_url} onChange={(v) => setForm({ ...form, signature_url: v })} />
            {type === "independent_doctor" && (
              <>
                <FileUpload bucket="credentials" folder="gov-id" label="Government ID (NIN / Passport / Driver's licence)"
                            value={form.gov_id_document_url} onChange={(v) => setForm({ ...form, gov_id_document_url: v })} />
                <FileUpload bucket="credentials" folder="mdcn-full-reg" label="MDCN Full Registration (F/REG) Certificate"
                            value={form.mdcn_full_reg_certificate_url} onChange={(v) => setForm({ ...form, mdcn_full_reg_certificate_url: v })} />
                <FileUpload bucket="credentials" folder="degree" label="MBBS / BDS Degree Certificate"
                            value={form.degree_certificate_url} onChange={(v) => setForm({ ...form, degree_certificate_url: v })} />
                <FileUpload bucket="credentials" folder="indemnity" label="Professional Indemnity Insurance"
                            value={form.indemnity_document_url} onChange={(v) => setForm({ ...form, indemnity_document_url: v })} />
                {form.is_consultant && (
                  <FileUpload bucket="credentials" folder="fellowship" label="Specialist / Fellowship Certificate"
                              value={form.fellowship_certificate_url} onChange={(v) => setForm({ ...form, fellowship_certificate_url: v })} />
                )}
              </>
            )}
            {type === "hospital_facility" && (
              <FileUpload bucket="credentials" folder="cac" label="CAC Certificate (PDF/JPG)"
                          value={form.cac_document_url} onChange={(v) => setForm({ ...form, cac_document_url: v })} />
            )}
          </div>
          {type === "hospital_facility" && (
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <Field label="NDPC Registration Number (optional)" id="pr_ndpc_num"
                     value={form.ndpc_registration_number}
                     onChange={(v) => setForm({ ...form, ndpc_registration_number: v })}
                     placeholder="NDPC/DCP/XXXXX" />
              <FileUpload bucket="credentials" folder="ndpc" label="NDPC Registration Document (PDF/JPG)"
                          value={form.ndpc_document_url} onChange={(v) => setForm({ ...form, ndpc_document_url: v })} />
            </div>
          )}
        </div>

        <Button type="submit" disabled={loading || !subaccount} className="w-full">
          {loading ? "Submitting..." : subaccount ? "Submit for Verification" : "Verify bank account to continue"}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          By submitting you consent to NDPA-compliant processing of your credentials for verification purposes only.
        </p>
      </form>
    </FormCard>
  );
}

function Field(props: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; pattern?: string; placeholder?: string }) {
  return (
    <div>
      <Label htmlFor={props.id}>{props.label}</Label>
      <Input id={props.id} type={props.type ?? "text"} value={props.value}
             onChange={(e) => props.onChange(e.target.value)} required={props.required}
             pattern={props.pattern} placeholder={props.placeholder} />
    </div>
  );
}
