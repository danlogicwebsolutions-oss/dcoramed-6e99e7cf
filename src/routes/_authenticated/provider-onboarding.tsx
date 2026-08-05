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
import { createPaystackSubaccount } from "@/lib/paystack.functions";
import { submitProviderApplication } from "@/lib/provider-application.functions";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { HEALTH_SPECIALTIES } from "@/lib/specialties";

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
  const { user, hasRole } = useAuth();
  const [existing, setExisting] = useState<any | null | undefined>(undefined);
  const isFacility = hasRole("hospital_admin");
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
          {isFacility ? "Hospital / Facility onboarding" : "Independent Doctor onboarding"}
        </div>
        <ProviderForm type={providerType} onSubmitted={reload} />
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
  const { user } = useAuth();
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

      <FormCard>
        {!isFacility && (
          <div>
            <Label htmlFor="st_specialty">Health specialty</Label>
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger id="st_specialty"><SelectValue placeholder="Select your specialty" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {HEALTH_SPECIALTIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
    </div>
  );
}

function FormCard({ children }: { children: React.ReactNode }) {
  return <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-4">{children}</div>;
}

function ProviderForm({ type, onSubmitted }: { type: "independent_doctor" | "hospital_facility"; onSubmitted: () => void }) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<any>({
    full_name: profile?.full_name ?? "", email: user?.email ?? "", bank_code: "", nuban_account_number: "",
    mdcn_folio: "", smoh_license_number: "", cac_rc_number: "", ndpc_registration_number: "",
    medical_director_name: "", medical_director_mdcn: "",
    license_document_url: "", photo_url: "", signature_url: "",
    cac_document_url: "", ndpc_document_url: "", specialty: "",
  });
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
    };
    if (type === "independent_doctor") {
      payload.mdcn_folio = form.mdcn_folio;
    } else {
      payload.smoh_license_number = form.smoh_license_number;
      payload.cac_rc_number = form.cac_rc_number;
      payload.medical_director_name = form.medical_director_name;
      payload.medical_director_mdcn = form.medical_director_mdcn;
    }

    try {
      delete payload.user_id;
      await submitApplication({ data: payload });
      toast.success("Application submitted. Our admin team will verify your credentials against the MDCN portal.");
      onSubmitted();
    } catch (err: any) {
      toast.error(err?.message ?? "We couldn't submit your application. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FormCard>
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
                {HEALTH_SPECIALTIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Patients search the directory by specialty, so pick the one you practise.</p>
          </div>
          <Field label="MDCN Folio Number (Format: FM/XXXXX or M/XXXXX)" id="pr_mdcn"
                 value={form.mdcn_folio} onChange={(v) => setForm({ ...form, mdcn_folio: v.toUpperCase() })}
                 pattern="^(FM|M)\/[A-Z0-9]{3,}$" placeholder="FM/12345" required />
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
