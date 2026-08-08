import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShieldCheck, ExternalLink, CheckCircle2, XCircle, Building2, Stethoscope, Percent, FileText, Eye, Mail } from "lucide-react";
import { getSignedFileUrl } from "@/components/file-upload";
import { sendProviderApprovalEmail } from "@/lib/provider-approval.functions";
import { useServerFn } from "@tanstack/react-start";
import { PaymentAuditLog } from "@/components/payment-audit-log";
import { AdminAnalytics } from "@/components/admin-analytics";
import { AdminReport } from "@/components/admin-report";
import { AdminUserDirectory } from "@/components/admin-user-directory";
import { InstitutionAccessQueue } from "@/components/institution-access-queue";
import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { Link } from "@tanstack/react-router";
import { ensureValidSession, isAuthClaimError, hardSignOut } from "@/lib/session-guard";
import { Loader2, RefreshCw, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console — D-Coramed" },
      { name: "description", content: "Provider vetting, payout activation, commission controls and payment audit log for D-Coramed." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const [pending, setPending] = useState<any[]>([]);
  const [active, setActive] = useState<any[]>([]);
  const [commission, setCommission] = useState(20);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const notifyDecision = useServerFn(sendProviderApprovalEmail);
  // Console data lifecycle: nothing is fetched until an active session is
  // confirmed, and any JWT/claim failure surfaces as a retry panel rather
  // than an unhandled error.
  const [dataState, setDataState] = useState<"checking" | "ready" | "error">("checking");
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") {
      nav({ to: "/dashboard", replace: true });
    }
  }, [authLoading, primaryRole, nav]);

  async function load() {
    setDataState("checking");
    setLoadError(null);

    // 1. SESSION GUARD — confirm a live session before any admin query runs.
    const check = await ensureValidSession();
    if (check.status === "expired") {
      // 2. TOKEN REFRESH — unrecoverable token: clear storage, back to sign in.
      await hardSignOut("/admin-login", "session-expired");
      return;
    }
    if (check.status === "anonymous") {
      nav({ to: "/admin-login", replace: true });
      return;
    }

    // 3. Protected queries run with the confirmed session header attached.
    const { data: prov, error: provError } = await supabase
      .from("providers").select("*").order("created_at", { ascending: false });
    if (provError) {
      if (isAuthClaimError(provError)) {
        await hardSignOut("/admin-login", "session-expired");
        return;
      }
      setLoadError(provError.message);
      setDataState("error");
      return;
    }
    setPending((prov ?? []).filter((p) => p.verification_status === "pending"));
    setActive((prov ?? []).filter((p) => p.verification_status === "active"));

    const { data: settings, error: settingsError } = await supabase
      .from("system_settings").select("*").limit(1).maybeSingle();
    if (settingsError && isAuthClaimError(settingsError)) {
      await hardSignOut("/admin-login", "session-expired");
      return;
    }
    if (settings) { setCommission(settings.platform_commission_percent); setSettingsId(settings.id); }
    setDataState("ready");
  }
  useEffect(() => {
    if (primaryRole === "platform_admin") void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryRole]);

  if (authLoading || primaryRole !== "platform_admin") {
    return (
      <div className="min-h-screen premium-backdrop grid place-items-center">
        <div className="flex items-center gap-3 text-muted-foreground text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Confirming your administrator session…
        </div>
      </div>
    );
  }

  if (dataState === "checking") {
    return (
      <div className="min-h-screen premium-backdrop grid place-items-center">
        <div className="flex items-center gap-3 text-muted-foreground text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          Loading the command console…
        </div>
      </div>
    );
  }

  if (dataState === "error") {
    return (
      <div className="min-h-screen premium-backdrop grid place-items-center px-4">
        <div className="glass-panel rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <ShieldAlert className="h-8 w-8 text-accent mx-auto" />
          <h1 className="text-lg font-semibold text-primary">Console data didn&apos;t load</h1>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t reach the platform records just now. Your session is still valid — try again.
          </p>
          {loadError && <p className="text-[11px] text-muted-foreground/70 break-words">{loadError}</p>}
          <div className="flex gap-2 justify-center">
            <Button onClick={() => void load()}>
              <RefreshCw className="h-4 w-4 mr-2" /> Retry
            </Button>
            <Button variant="outline" onClick={() => void hardSignOut("/admin-login")}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  async function approve(p: any) {
    // Never fabricate a subaccount code — the real ACCT_ code comes from
    // Paystack when the provider verifies their NUBAN.
    const { error } = await supabase.from("providers").update({
      verification_status: "active",
    }).eq("id", p.id);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      return toast.error(error.message);
    }
    toast.success(
      p.paystack_subaccount_code
        ? `Provider approved. Payouts split to ${p.paystack_subaccount_code}.`
        : "Provider approved. They must verify their bank account to enable payouts.",
    );
    try {
      await notifyDecision({ data: { providerId: p.id, decision: "approved" } });
      toast.success(`Approval email queued to ${p.email}`);
    } catch (e: any) {
      toast.error(`Approval email failed: ${e.message}`);
    }
    load();
  }

  async function reject(p: any) {
    const reason = window.prompt("Reason (optional, shown to provider):") ?? "";
    const { error } = await supabase.from("providers").update({
      verification_status: "rejected",
    }).eq("id", p.id);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      return toast.error(error.message);
    }
    try {
      await notifyDecision({ data: { providerId: p.id, decision: "rejected", reason } });
      toast.success(`Rejection email queued to ${p.email}`);
    } catch (e: any) {
      toast.error(`Rejection email failed: ${e.message}`);
    }
    load();
  }

  async function updateCommission(v: number) {
    setCommission(v);
    if (!settingsId) return;
    const { error } = await supabase.from("system_settings").update({
      platform_commission_percent: v, updated_at: new Date().toISOString(),
    }).eq("id", settingsId);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      toast.error(`Commission not saved: ${error.message}`);
    }
  }

  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 space-y-8">
        <PaymentAlertBanner />
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Platform Operations</div>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text tracking-tight">Administrator Command Console</h1>
            <p className="text-muted-foreground mt-1 text-sm">Dan Logic Web Solutions</p>
          </div>
          <Link to="/admin-emails"
                className="ml-auto inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm hover:bg-secondary">
            <Mail className="h-4 w-4 text-accent" /> Email templates
          </Link>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Percent className="h-5 w-5 text-accent" />
            <h2 className="font-semibold text-primary">Global Commission Controller</h2>
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold gradient-text">{commission}%</div>
            <div className="text-xs text-muted-foreground mt-1">Platform commission on every booking</div>
          </div>
          <div className="mt-6 max-w-lg mx-auto">
            <Slider value={[commission]} min={5} max={40} step={1} onValueChange={(v) => updateCommission(v[0])} />
            <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>5%</span><span>40%</span></div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-semibold text-primary mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" /> Provider Vetting Queue
            <Badge variant="secondary">{pending.length} pending</Badge>
          </h2>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending applications.</p>
          ) : (
            <div className="space-y-4">
              {pending.map((p) => <ProviderRow key={p.id} p={p} onApprove={() => approve(p)} onReject={() => reject(p)} />)}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-semibold text-primary mb-4">Active Providers <Badge className="bg-accent text-accent-foreground">{active.length}</Badge></h2>
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active providers yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {active.map((p) => (
                <div key={p.id} className="rounded-xl border border-border p-4 text-sm">
                  <div className="flex items-center gap-2">
                    {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-accent" /> : <Stethoscope className="h-4 w-4 text-accent" />}
                    <span className="font-semibold text-primary">{p.full_name}</span>
                    <CheckCircle2 className="h-4 w-4 text-accent ml-auto" />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Paystack: {p.paystack_subaccount_code}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <AdminAnalytics />
        <AdminReport />

        <InstitutionAccessQueue />

        <AdminUserDirectory />

        <PaymentAuditLog />
      </main>
      <SiteFooter />
    </div>
  );
}

function ProviderRow({ p, onApprove, onReject }: { p: any; onApprove: () => void; onReject: () => void }) {
  const [checks, setChecks] = useState({
    mdcn: false, license: false, cac: false, ndpc: false, photo: false, bank: false,
  });
  const allChecked = Object.values(checks).every(Boolean);

  async function openSigned(path: string | null | undefined, label: string) {
    const url = await getSignedFileUrl(path, 300);
    if (!url) return toast.error(`${label} not uploaded.`);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-accent" /> : <Stethoscope className="h-4 w-4 text-accent" />}
            <span className="font-semibold text-primary">{p.full_name}</span>
            <Badge variant="outline">{p.provider_type === "hospital_facility" ? "Hospital" : "Doctor"}</Badge>
          </div>
          <div className="text-xs text-muted-foreground mt-1">{p.email}</div>
          <div className="text-xs mt-2 grid grid-cols-2 gap-x-6 gap-y-0.5">
            {p.mdcn_folio && <div><span className="text-muted-foreground">MDCN:</span> {p.mdcn_folio}</div>}
            {p.smoh_license_number && <div><span className="text-muted-foreground">SMOH:</span> {p.smoh_license_number}</div>}
            {p.cac_rc_number && <div><span className="text-muted-foreground">CAC RC:</span> {p.cac_rc_number}</div>}
            {p.ndpc_registration_number && <div><span className="text-muted-foreground">NDPC:</span> {p.ndpc_registration_number}</div>}
            {p.medical_director_name && <div><span className="text-muted-foreground">Med. Director:</span> {p.medical_director_name}</div>}
            <div><span className="text-muted-foreground">Bank:</span> {p.bank_name ?? p.bank_code}</div>
            <div><span className="text-muted-foreground">Account:</span> {p.nuban_account_number}</div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <DocBtn ok={!!p.license_document_url} label="MDCN License" icon={<FileText className="h-3 w-3" />}
                    onClick={() => openSigned(p.license_document_url, "MDCN license")} />
            <DocBtn ok={!!p.cac_document_url} label="CAC Certificate" icon={<FileText className="h-3 w-3" />}
                    onClick={() => openSigned(p.cac_document_url, "CAC certificate")} />
            <DocBtn ok={!!p.ndpc_document_url} label="NDPC Cert" icon={<FileText className="h-3 w-3" />}
                    onClick={() => openSigned(p.ndpc_document_url, "NDPC document")} />
            <DocBtn ok={!!p.photo_url} label="Profile Photo" icon={<Eye className="h-3 w-3" />}
                    onClick={() => openSigned(p.photo_url, "Profile photo")} />
            <DocBtn ok={!!p.signature_url} label="Signature" icon={<Eye className="h-3 w-3" />}
                    onClick={() => openSigned(p.signature_url, "Signature")} />
          </div>
        </div>
        <div className="flex flex-col gap-2 min-w-[220px]">
          <a href="https://portal.mdcn.gov.ng" target="_blank" rel="noreferrer"
             className="inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary">
            <ExternalLink className="h-3.5 w-3.5" /> MDCN Portal
          </a>
          <a href="https://search.cac.gov.ng" target="_blank" rel="noreferrer"
             className="inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary">
            <ExternalLink className="h-3.5 w-3.5" /> CAC Registry
          </a>
          <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer"
             className="inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary">
            <ExternalLink className="h-3.5 w-3.5" /> NDPC Portal
          </a>
          <Button size="sm" onClick={onApprove} disabled={!allChecked}
                  title={allChecked ? "" : "Complete the vetting checklist first"}>
            <CheckCircle2 className="h-4 w-4" /> Approve & Activate
          </Button>
          <Button size="sm" variant="outline" onClick={onReject}>
            <XCircle className="h-4 w-4" /> Reject
          </Button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border">
        <div className="text-xs font-semibold text-primary mb-2">Credential Vetting Checklist (all required)</div>
        <div className="grid md:grid-cols-2 gap-2 text-xs">
          <CheckRow id={`mdcn-${p.id}`} checked={checks.mdcn} onChange={(v) => setChecks({ ...checks, mdcn: v })}
                    label="MDCN folio verified on portal.mdcn.gov.ng" />
          <CheckRow id={`lic-${p.id}`} checked={checks.license} onChange={(v) => setChecks({ ...checks, license: v })}
                    label="Practicing license document reviewed" />
          <CheckRow id={`cac-${p.id}`} checked={checks.cac} onChange={(v) => setChecks({ ...checks, cac: v })}
                    label="CAC RC confirmed active on search.cac.gov.ng" />
          <CheckRow id={`ndpc-${p.id}`} checked={checks.ndpc} onChange={(v) => setChecks({ ...checks, ndpc: v })}
                    label="NDPC registration verified (or exemption noted)" />
          <CheckRow id={`photo-${p.id}`} checked={checks.photo} onChange={(v) => setChecks({ ...checks, photo: v })}
                    label="Profile photo matches license identity" />
          <CheckRow id={`bank-${p.id}`} checked={checks.bank} onChange={(v) => setChecks({ ...checks, bank: v })}
                    label="NUBAN account validated with bank" />
        </div>
      </div>
    </div>
  );
}

function DocBtn({ ok, label, icon, onClick }: { ok: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={!ok}
            className="inline-flex items-center gap-1 text-[11px] rounded border border-border px-2 py-1 hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed">
      {icon} {label} {!ok && <span className="text-muted-foreground">(missing)</span>}
    </button>
  );
}

function CheckRow({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label htmlFor={id} className="flex items-start gap-2 cursor-pointer">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} className="mt-0.5" />
      <span className={checked ? "text-primary" : "text-muted-foreground"}>{label}</span>
    </label>
  );
}