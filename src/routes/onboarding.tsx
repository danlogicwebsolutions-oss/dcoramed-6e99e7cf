import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRound, Stethoscope, Building2, Shield } from "lucide-react";
import { FileUpload } from "@/components/file-upload";
import { createPaystackSubaccount } from "@/lib/paystack.functions";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Register — D-Coramed" },
      { name: "description", content: "Create a D-Coramed account as a patient, MDCN-licensed doctor or licensed hospital facility in Nigeria." },
      { property: "og:title", content: "Register — D-Coramed" },
      { property: "og:description", content: "Create a D-Coramed account as a patient, MDCN-licensed doctor or licensed hospital facility in Nigeria." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://dcoramed.com/onboarding" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Register — D-Coramed" },
      { name: "twitter:description", content: "Create a D-Coramed account as a patient, MDCN-licensed doctor or licensed hospital facility in Nigeria." },
    ],
    links: [{ rel: "canonical", href: "https://dcoramed.com/onboarding" }],
  }),
  component: Onboarding,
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

function Onboarding() {
  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-14">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-white/60 backdrop-blur px-3 py-1 text-[11px] uppercase tracking-widest text-primary/80 shadow-soft">
            <Shield className="h-3 w-3" /> NDPA-compliant · MDCN-verified
          </div>
          <h1 className="mt-4 text-5xl md:text-6xl font-bold tracking-tight gradient-text">Create your D-Coramed account</h1>
          <p className="text-muted-foreground mt-3 text-lg">Select the portal that best describes you.</p>
        </div>

        <Tabs defaultValue="patient" className="w-full">
          <TabsList className="grid grid-cols-3 w-full mb-6 h-auto p-1.5 bg-white/60 backdrop-blur border border-white/60 shadow-soft rounded-2xl">
            <TabsTrigger value="patient" className="rounded-xl data-[state=active]:btn-gradient data-[state=active]:text-white py-2.5"><UserRound className="h-4 w-4 mr-1.5" />Patient</TabsTrigger>
            <TabsTrigger value="doctor" className="rounded-xl data-[state=active]:btn-gradient data-[state=active]:text-white py-2.5"><Stethoscope className="h-4 w-4 mr-1.5" />Independent Doctor</TabsTrigger>
            <TabsTrigger value="hospital" className="rounded-xl data-[state=active]:btn-gradient data-[state=active]:text-white py-2.5"><Building2 className="h-4 w-4 mr-1.5" />Hospital Facility</TabsTrigger>
          </TabsList>

          <TabsContent value="patient"><PatientForm /></TabsContent>
          <TabsContent value="doctor"><ProviderForm type="independent_doctor" /></TabsContent>
          <TabsContent value="hospital"><ProviderForm type="hospital_facility" /></TabsContent>
        </Tabs>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Transparent, real-time pricing. NDPA-compliant. MDCN-verified providers only.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

function FormCard({ children }: { children: React.ReactNode }) {
  return <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-4">{children}</div>;
}

function PatientForm() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", avatar_url: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from("patients").insert({
      full_name: form.full_name, email: form.email, phone: form.phone, avatar_url: form.avatar_url || null,
    });
    setLoading(false);
    if (error) {
      if (error.code === "23505") toast.error("Registration Alert: An account with this email is already active on our servers.");
      else toast.error(error.message);
      return;
    }
    toast.success("Patient account created. You may now proceed to book a consultation.");
    setForm({ full_name: "", email: "", phone: "", password: "", avatar_url: "" });
  }

  return (
    <FormCard>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full Name" id="p_name" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} required />
        <Field label="Email" id="p_email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
        <Field label="Contact Number" id="p_phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} required />
        <Field label="Password" id="p_pass" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
        <FileUpload bucket="avatars" folder="patients" label="Profile Photo (optional)" accept="image/*"
                    value={form.avatar_url} onChange={(v) => setForm({ ...form, avatar_url: v })} />
        <Button type="submit" disabled={loading} className="w-full btn-gradient rounded-xl h-11 text-base">{loading ? "Creating account..." : "Create Patient Account"}</Button>
      </form>
    </FormCard>
  );
}

function ProviderForm({ type }: { type: "independent_doctor" | "hospital_facility" }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<any>({
    full_name: "", email: "", bank_code: "", nuban_account_number: "",
    mdcn_folio: "", smoh_license_number: "", cac_rc_number: "", ndpc_registration_number: "",
    medical_director_name: "", medical_director_mdcn: "",
    license_document_url: "", photo_url: "", signature_url: "",
    cac_document_url: "", ndpc_document_url: "",
  });
  const [subaccount, setSubaccount] = useState<{ code: string; accountName: string; bankName: string | null } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const createSubaccount = useServerFn(createPaystackSubaccount);

  const canVerify = form.full_name.trim().length >= 2 && !!form.bank_code && /^\d{10}$/.test(form.nuban_account_number);

  // Any bank-field edit invalidates the previously verified subaccount so the
  // user cannot submit stale bank details bound to a different NUBAN.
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
      full_name: form.full_name,
      email: form.email,
      bank_code: form.bank_code,
      bank_name: bank?.name ?? null,
      nuban_account_number: form.nuban_account_number,
      paystack_subaccount_code: subaccount.code,
      license_document_url: form.license_document_url || null,
      photo_url: form.photo_url || null,
      signature_url: form.signature_url || null,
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

    const { error } = await supabase.from("providers").insert(payload);
    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("mdcn_folio")) toast.error("Registration Alert: This MDCN Folio number is already active on our servers. Duplicate credentials are not permitted.");
        else if (msg.includes("smoh_license")) toast.error("Registration Alert: This SMOH / HEFAMAA license number is already active on our servers.");
        else if (msg.includes("email")) toast.error("Registration Alert: An account with this email is already registered.");
        else toast.error("Registration Alert: This medical credential is already active on our servers.");
      } else toast.error(error.message);
      return;
    }
    toast.success("Application submitted. Our admin team will verify your credentials against the MDCN portal.");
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
          <Field label="MDCN Folio Number (Format: FM/XXXXX or M/XXXXX)" id="pr_mdcn"
                 value={form.mdcn_folio} onChange={(v) => setForm({ ...form, mdcn_folio: v.toUpperCase() })}
                 pattern="^(FM|M)\/[A-Z0-9]{3,}$" placeholder="FM/12345" required />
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
            <FileUpload bucket="credentials" folder="cac" label="CAC Certificate (PDF/JPG)"
                        value={form.cac_document_url} onChange={(v) => setForm({ ...form, cac_document_url: v })} />
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <Field label="NDPC Registration Number (optional)" id="pr_ndpc_num"
                   value={form.ndpc_registration_number}
                   onChange={(v) => setForm({ ...form, ndpc_registration_number: v })}
                   placeholder="NDPC/DCP/XXXXX" />
            <FileUpload bucket="credentials" folder="ndpc" label="NDPC Registration Document (PDF/JPG)"
                        value={form.ndpc_document_url} onChange={(v) => setForm({ ...form, ndpc_document_url: v })} />
          </div>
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

