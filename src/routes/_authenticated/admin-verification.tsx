import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ShieldCheck, CheckCircle2, XCircle, FileText, Eye, ExternalLink, Loader2,
  Landmark, History, Search, Images, Download,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { logCredentialEvent } from "@/lib/credential-audit";
import { expiryStatus, expiryTone } from "@/lib/credential-expiry";
import { evaluateCredentials, providerKindLabel } from "@/lib/credential-requirements";
import { onboardingRoleFor, roleProfile, documentsFor } from "@/lib/onboarding-documents";
import { CredentialPreview, type PreviewDoc } from "@/components/credential-preview";
import { notifyCredentialEvent } from "@/lib/credential-notify.functions";
import { exportAuditCsv, exportAuditPdf, type AuditRow } from "@/lib/credential-audit-export";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/admin-verification")({
  head: () => ({
    meta: [
      { title: "Provider Verification Queue — D-Coramed Admin" },
      { name: "description", content: "Review doctor and facility credentials, inspect uploaded documents, confirm Paystack subaccount provisioning and record an immutable verification audit trail." },
      { property: "og:title", content: "Provider Verification Queue — D-Coramed Admin" },
      { property: "og:description", content: "Credential review, document inspection and settlement provisioning audit for D-Coramed providers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminVerification,
});

type Check = { key: string; label: string };

/**
 * Register-specific vetting checklist. The provider's account role decides
 * which identifiers and documents the reviewer must confirm, so nurses are
 * checked against NMCN, labs against MLSCN, pharmacies against PCN and so on
 * instead of everybody being checked against MDCN/CAC.
 */
function checksForRole(role: string | null | undefined, isConsultant: boolean): Check[] {
  const spec = roleProfile(onboardingRoleFor(role));
  const identifierChecks = spec.identifiers
    .filter((i) => i.required)
    .map((i) => ({ key: `id_${i.field}`, label: `${i.label} verified against the ${spec.register} register` }));
  const documentChecks = documentsFor(spec, isConsultant)
    .filter((d) => d.required)
    .map((d) => ({ key: `doc_${d.field}`, label: `${d.label} reviewed` }));
  return [
    ...identifierChecks,
    ...documentChecks,
    { key: "bank", label: "Paystack settlement subaccount provisioned & validated" },
  ];
}

const FILTERS = ["pending", "verified", "rejected", "all"] as const;

const SORTS = {
  newest: "Newest first",
  oldest: "Oldest first",
  name: "Name (A–Z)",
  completeness: "Least complete first",
  status: "Status",
} as const;
type SortKey = keyof typeof SORTS;

function AdminVerification() {
  const { user } = useAuth();
  const notify = useServerFn(notifyCredentialEvent);
  const [rows, setRows] = useState<any[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [bulk, setBulk] = useState<null | "approved" | "rejected">(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkNote, setBulkNote] = useState("");

  async function load() {
    const { data, error } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    const list = data ?? [];
    // Resolve each provider's account role so the vetting checklist matches
    // the register they belong to (MDCN, NMCN, MLSCN, PCN, CAC ...).
    const userIds = list.map((p) => p.user_id).filter(Boolean) as string[];
    let roleByUser: Record<string, string> = {};
    if (userIds.length > 0) {
      const { data: roles } = await supabase.from("user_roles").select("user_id, role").in("user_id", userIds);
      for (const r of roles ?? []) {
        const role = String(r.role);
        if (role !== "patient" || !roleByUser[r.user_id]) roleByUser[r.user_id] = role;
      }
    }
    setRows(list.map((p) => ({ ...p, account_role: p.user_id ? roleByUser[p.user_id] ?? null : null })));
    setSelected({});
  }

  useEffect(() => { void load(); }, []);

  const filtered = (rows ?? []).filter((p) => {
    const s = (p.verification_status ?? "pending").toLowerCase();
    const matchStatus =
      filter === "all" ? true :
      filter === "pending" ? s === "pending" || s === "submitted" :
      filter === "verified" ? s === "verified" || s === "approved" || s === "active" :
      s === "rejected" || s === "suspended";
    const needle = q.trim().toLowerCase();
    const matchQ = !needle || [p.full_name, p.email, p.mdcn_folio, p.smoh_license_number, p.cac_rc_number, p.paystack_subaccount_code]
      .filter(Boolean).some((v: string) => v.toLowerCase().includes(needle));
    return matchStatus && matchQ;
  }).sort((a, b) => {
    switch (sort) {
      case "oldest": return String(a.created_at).localeCompare(String(b.created_at));
      case "name": return String(a.full_name ?? "").localeCompare(String(b.full_name ?? ""));
      case "status": return String(a.verification_status ?? "").localeCompare(String(b.verification_status ?? ""));
      case "completeness":
        return evaluateCredentials(a.provider_type, a).completion - evaluateCredentials(b.provider_type, b).completion;
      default: return String(b.created_at).localeCompare(String(a.created_at));
    }
  });

  const selectedRows = filtered.filter((p) => selected[p.id]);
  const blocked = bulk === "approved"
    ? selectedRows.filter((p) => !p.paystack_subaccount_code || evaluateCredentials(p.provider_type, p).missingRequired.length > 0)
    : [];

  async function runBulk() {
    if (!bulk) return;
    const targets = bulk === "approved" ? selectedRows.filter((p) => !blocked.includes(p)) : selectedRows;
    if (targets.length === 0) { setBulk(null); return toast.error("No eligible applications in the selection."); }
    setBulkBusy(true);
    let ok = 0;
    for (const p of targets) {
      const newStatus = bulk === "approved" ? "active" : "rejected";
      const prev = (p.verification_status ?? "pending").toLowerCase();
      const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", p.id);
      if (error) { toast.error(`${p.full_name}: ${error.message}`); continue; }
      ok += 1;
      await supabase.from("provider_verification_audit").insert({
        provider_id: p.id, actor_user_id: user?.id ?? null, action: bulk,
        note: bulkNote ? `Bulk action — ${bulkNote}` : "Bulk action",
        previous_status: prev, new_status: newStatus,
        paystack_subaccount_code: p.paystack_subaccount_code ?? null,
      });
      void notify({ data: { providerId: p.id, event: bulk, reason: bulkNote || undefined } }).catch(() => {});
    }
    setBulkBusy(false);
    setBulk(null);
    setBulkNote("");
    toast.success(`${ok} application${ok === 1 ? "" : "s"} ${bulk}.`);
    void load();
  }

  return (
    <PageShell
      icon={ShieldCheck}
      eyebrow="Platform administration"
      title="Provider verification queue"
      description="Review credentials against the official registers, inspect uploaded documents, confirm Paystack settlement provisioning and record every decision to the immutable audit trail."
    >
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize rounded-xl">
              {f}
            </Button>
          ))}
        </div>
        <div className="flex-1 relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search providers" value={q} onChange={(e) => setQ(e.target.value)}
                 placeholder="Search name, email, MDCN folio, CAC RC or subaccount code" className="pl-9 bg-white/70" />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-xs text-muted-foreground whitespace-nowrap">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-9 rounded-xl border border-border bg-white/70 px-2 text-xs text-primary">
            {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
      </div>

      <AuditExportPanel providers={rows ?? []} />

      {selectedRows.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="text-xs text-primary font-medium">
            {selectedRows.length} application{selectedRows.length === 1 ? "" : "s"} selected
          </div>
          <Input aria-label="Bulk reviewer note" value={bulkNote} onChange={(e) => setBulkNote(e.target.value)}
                 placeholder="Reviewer note applied to every selected application" className="flex-1 bg-white/70" />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setBulk("approved")}><CheckCircle2 className="h-4 w-4" /> Approve selected</Button>
            <Button size="sm" variant="outline" onClick={() => setBulk("rejected")}><XCircle className="h-4 w-4" /> Reject selected</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected({})}>Clear</Button>
          </div>
        </div>
      )}

      {rows !== null && (
        <div className="text-xs text-muted-foreground px-1">
          Showing {filtered.length} of {rows.length} provider application{rows.length === 1 ? "" : "s"}.
          {filtered.length > 0 && (
            <button className="ml-2 underline" onClick={() =>
              setSelected(Object.fromEntries(filtered.map((p) => [p.id, true])))}>Select all shown</button>
          )}
        </div>
      )}

      {rows === null ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" /> Loading applications…
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="Nothing in this queue"
                    description="No provider applications match this filter right now."
                    hint="MDCN · CAC · NDPC vetting" />
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => (
            <ProviderReviewCard key={p.id} provider={p} actorId={user?.id ?? null} onDone={load}
                                selected={!!selected[p.id]}
                                onSelect={(v) => setSelected((s) => ({ ...s, [p.id]: v }))} />
          ))}
        </div>
      )}

      <AlertDialog open={bulk !== null} onOpenChange={(o) => !o && setBulk(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulk === "approved" ? "Approve and activate" : "Reject"} {selectedRows.length} application{selectedRows.length === 1 ? "" : "s"}?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-xs">
                <p>
                  Every decision is written to the immutable audit trail and the provider is emailed their new status.
                </p>
                {blocked.length > 0 && (
                  <p className="text-destructive">
                    {blocked.length} will be skipped — incomplete credential file or missing Paystack subaccount:{" "}
                    {blocked.map((b) => b.full_name).join(", ")}
                  </p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={bulkBusy} onClick={(e) => { e.preventDefault(); void runBulk(); }}>
              {bulkBusy && <Loader2 className="h-4 w-4 animate-spin" />} Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  );
}

async function openSigned(path: string | null, label: string, providerId?: string, actorId?: string | null) {
  if (!path) return toast.error(`${label} was not uploaded.`);
  const [bucket, ...rest] = path.split("/");
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(rest.join("/"), 120);
  if (error || !data) return toast.error(`Could not open ${label}: ${error?.message}`);
  if (providerId) {
    void logCredentialEvent({
      providerId, actorUserId: actorId ?? null, action: "document_viewed",
      note: `Admin opened ${label}`,
    });
  }
  window.open(data.signedUrl, "_blank", "noopener");
}

function AuditExportPanel({ providers }: { providers: any[] }) {
  const [providerId, setProviderId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);

  async function fetchRows(): Promise<AuditRow[] | null> {
    setBusy(true);
    let query = supabase.from("provider_verification_audit").select("*").order("created_at", { ascending: false });
    if (providerId) query = query.eq("provider_id", providerId);
    if (from) query = query.gte("created_at", new Date(`${from}T00:00:00`).toISOString());
    if (to) query = query.lte("created_at", new Date(`${to}T23:59:59`).toISOString());
    const { data, error } = await query;
    setBusy(false);
    if (error) { toast.error(error.message); return null; }
    if (!data?.length) { toast.error("No audit entries match that scope."); return null; }
    return data as unknown as AuditRow[];
  }

  const scope = `${providerId ? "provider" : "all"}-${from || "start"}_${to || "today"}`;
  const label = providers.find((p) => p.id === providerId)?.full_name;

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-end gap-3">
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-primary mb-1">Verification audit export</div>
        <p className="text-[11px] text-muted-foreground">
          Upload and admin-action timestamps with acting user IDs, for a provider and/or a date range.
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="exp-prov" className="block text-[10px] uppercase tracking-wider text-muted-foreground">Provider</label>
          <select id="exp-prov" value={providerId} onChange={(e) => setProviderId(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-white/70 px-2 text-xs text-primary max-w-[200px]">
            <option value="">All providers</option>
            {providers.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="exp-from" className="block text-[10px] uppercase tracking-wider text-muted-foreground">From</label>
          <Input id="exp-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-36 bg-white/70" />
        </div>
        <div>
          <label htmlFor="exp-to" className="block text-[10px] uppercase tracking-wider text-muted-foreground">To</label>
          <Input id="exp-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-36 bg-white/70" />
        </div>
        <Button size="sm" variant="outline" disabled={busy}
                onClick={async () => { const r = await fetchRows(); if (r) exportAuditCsv(r, scope); }}>
          <Download className="h-4 w-4" /> CSV
        </Button>
        <Button size="sm" variant="outline" disabled={busy}
                onClick={async () => { const r = await fetchRows(); if (r) exportAuditPdf(r, scope, label); }}>
          <Download className="h-4 w-4" /> PDF
        </Button>
      </div>
    </div>
  );
}

function ProviderReviewCard({ provider, actorId, onDone, selected, onSelect }: {
  provider: any; actorId: string | null; onDone: () => void;
  selected: boolean; onSelect: (v: boolean) => void;
}) {
  const notify = useServerFn(notifyCredentialEvent);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [audit, setAudit] = useState<any[] | null>(null);
  const [showAudit, setShowAudit] = useState(false);
  const [preview, setPreview] = useState(false);

  const status = (provider.verification_status ?? "pending").toLowerCase();
  const isActive = provider.is_active !== false;
  const checkList = checksForRole(provider.account_role ?? provider.provider_type, provider.is_consultant === true);
  const allChecked = checkList.every((c) => checks[c.key]);

  const hasSubaccount = !!provider.paystack_subaccount_code;
  const submission = evaluateCredentials(provider.provider_type, provider);

  async function loadAudit() {
    const { data } = await supabase
      .from("provider_verification_audit")
      .select("*").eq("provider_id", provider.id).order("created_at", { ascending: false });
    setAudit(data ?? []);
  }

  async function decide(decision: "approved" | "rejected") {
    if (decision === "approved" && (!allChecked || !hasSubaccount)) {
      return toast.error("Complete the checklist and confirm the Paystack subaccount before approving.");
    }
    // The rest of the platform (checkout eligibility, payout release, provider
    // onboarding) gates on "active". Approval must write exactly that value,
    // otherwise an approved provider stays unbookable and unpayable.
    const newStatus = decision === "approved" ? "active" : "rejected";
    setBusy(true);
    const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", provider.id);
    if (error) { setBusy(false); return toast.error(error.message); }
    const { error: aErr } = await supabase.from("provider_verification_audit").insert({
      provider_id: provider.id,
      actor_user_id: actorId,
      action: decision,
      note: note || null,
      checklist: checks,
      previous_status: status,
      new_status: newStatus,
      paystack_subaccount_code: provider.paystack_subaccount_code ?? null,
    });
    setBusy(false);
    if (aErr) toast.error(`Decision saved, but audit entry failed: ${aErr.message}`);
    else toast.success(decision === "approved" ? "Provider approved and activated." : "Application rejected — the provider can resubmit documents.");
    void notify({ data: { providerId: provider.id, event: decision, reason: note || undefined } }).catch(() => {});
    if (decision === "approved") {
      // Verified is not bookable yet — tell the provider the next step.
      void notify({ data: { providerId: provider.id, event: "availability_required" } }).catch(() => {});
    }
    setNote("");
    onDone();
  }

  // Deactivation hides the provider from the patient directory immediately
  // without touching their verification record or payout account.
  async function setActive(next: boolean) {
    if (!next && !note.trim()) {
      return toast.error("Add a short reason in the note field before deactivating this provider.");
    }
    setBusy(true);
    const { error } = await supabase.from("providers").update({
      is_active: next,
      deactivated_at: next ? null : new Date().toISOString(),
      deactivation_reason: next ? null : note.trim(),
    }).eq("id", provider.id);
    if (error) { setBusy(false); return toast.error(error.message); }
    await supabase.from("provider_verification_audit").insert({
      provider_id: provider.id,
      actor_user_id: actorId,
      action: next ? "reactivated" : "deactivated",
      note: next ? note || null : note.trim(),
      previous_status: status,
      new_status: status,
      paystack_subaccount_code: provider.paystack_subaccount_code ?? null,
    });
    setBusy(false);
    toast.success(next ? "Provider reactivated — visible to patients again." : "Provider deactivated — hidden from patients.");
    void notify({
      data: { providerId: provider.id, event: next ? "account_active" : "deactivated", reason: next ? undefined : note.trim() },
    }).catch(() => {});
    setNote("");
    onDone();
  }

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex flex-col lg:flex-row gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Checkbox aria-label={`Select ${provider.full_name}`} checked={selected}
                      onCheckedChange={(v) => onSelect(Boolean(v))} />
            <h2 className="font-semibold text-primary">{provider.full_name}</h2>
            <span className={`text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${
              status === "verified" ? "bg-accent/15 text-accent" :
              status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
              {status}
            </span>
            <span className={`text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${
              isActive ? "bg-accent/15 text-accent" : "bg-destructive/10 text-destructive"}`}>
              {isActive ? "visible to patients" : "deactivated"}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {providerKindLabel(provider.provider_type)}
            </span>
            <span className={`text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${
              submission.missingRequired.length === 0 ? "bg-accent/15 text-accent" : "bg-amber-500/15 text-amber-600"}`}>
              {submission.completion}% submitted
            </span>
            {(() => {
              const exp = expiryStatus(provider.license_expiry_date);
              if (exp.tier === "ok") return null;
              return (
                <span className={`text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 ${expiryTone(exp.tier)}`}
                      title={exp.message}>
                  Licence: {exp.label}
                </span>
              );
            })()}
          </div>
          {expiryStatus(provider.license_expiry_date).actionRequired && (
            <div className="mt-2 text-[11px] text-destructive">
              {expiryStatus(provider.license_expiry_date).message}
            </div>
          )}
          {submission.missingRequired.length > 0 && (
            <div className="mt-2 text-[11px] text-amber-600">
              Missing: {submission.missingRequired.map((m) => m.label).join(" · ")}
            </div>
          )}
          <div className="text-xs text-muted-foreground mt-1">{provider.email}</div>

          <div className="text-xs mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-0.5">
            {provider.mdcn_folio && <div><span className="text-muted-foreground">MDCN:</span> {provider.mdcn_folio}</div>}
            {provider.smoh_license_number && <div><span className="text-muted-foreground">SMOH:</span> {provider.smoh_license_number}</div>}
            {provider.cac_rc_number && <div><span className="text-muted-foreground">CAC RC:</span> {provider.cac_rc_number}</div>}
            {provider.ndpc_registration_number && <div><span className="text-muted-foreground">NDPC:</span> {provider.ndpc_registration_number}</div>}
            {provider.medical_director_name && <div><span className="text-muted-foreground">Med. director:</span> {provider.medical_director_name}</div>}
            <div><span className="text-muted-foreground">Bank:</span> {provider.bank_name ?? provider.bank_code}</div>
          </div>

          <div className={`mt-3 rounded-xl border p-3 text-xs ${hasSubaccount ? "border-accent/40 bg-accent/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div className="flex items-center gap-2 font-medium text-primary">
              <Landmark className="h-3.5 w-3.5" /> Paystack subaccount provisioning
            </div>
            {hasSubaccount ? (
              <div className="mt-1 text-muted-foreground">
                Provisioned · <code className="font-mono text-accent">{provider.paystack_subaccount_code}</code> ·
                settlement to {provider.bank_name ?? provider.bank_code} ••••{String(provider.nuban_account_number ?? "").slice(-4)}
              </div>
            ) : (
              <div className="mt-1 text-destructive">Not provisioned — the provider must verify their NUBAN in onboarding before approval.</div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setPreview(true)}
                    className="inline-flex items-center gap-1 text-[11px] rounded border border-accent/50 bg-accent/10 px-2 py-1 hover:bg-accent/20">
              <Images className="h-3 w-3" /> Preview documents
            </button>
            <DocBtn ok={!!provider.license_document_url} label="Practicing license" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.license_document_url, "license", provider.id, actorId)} />
            <DocBtn ok={!!provider.cac_document_url} label="CAC certificate" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.cac_document_url, "CAC certificate", provider.id, actorId)} />
            <DocBtn ok={!!provider.ndpc_document_url} label="NDPC document" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.ndpc_document_url, "NDPC document", provider.id, actorId)} />
            <DocBtn ok={!!provider.photo_url} label="Profile photo" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(provider.photo_url, "profile photo", provider.id, actorId)} />
            <DocBtn ok={!!provider.signature_url} label="Signature" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(provider.signature_url, "signature", provider.id, actorId)} />
          </div>
        </div>

        <div className="lg:w-56 flex flex-col gap-2">
          <RegLink href="https://portal.mdcn.gov.ng" label="MDCN portal" />
          <RegLink href="https://search.cac.gov.ng" label="CAC registry" />
          <RegLink href="https://ndpc.gov.ng" label="NDPC portal" />
          <Button size="sm" disabled={busy || !allChecked || !hasSubaccount} onClick={() => decide("approved")}
                  title={allChecked && hasSubaccount ? "" : "Complete the checklist and subaccount provisioning first"}>
            <CheckCircle2 className="h-4 w-4" /> Approve & activate
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => decide("rejected")}>
            <XCircle className="h-4 w-4" /> Reject
          </Button>
          {isActive ? (
            <Button size="sm" variant="destructive" disabled={busy} onClick={() => setActive(false)}
                    title="Hide this provider from patients (reason required in the note field)">
              <XCircle className="h-4 w-4" /> Deactivate provider
            </Button>
          ) : (
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => setActive(true)}>
              <CheckCircle2 className="h-4 w-4" /> Reactivate provider
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => { setShowAudit((s) => !s); if (!audit) void loadAudit(); }}>
            <History className="h-4 w-4" /> {showAudit ? "Hide" : "View"} audit log
          </Button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border">
        <div className="text-xs font-semibold text-primary mb-2">Credential vetting checklist (all required to approve)</div>
        <div className="grid md:grid-cols-2 gap-2 text-xs">
          {checkList.map((c) => (
            <label key={c.key} htmlFor={`${c.key}-${provider.id}`} className="flex items-start gap-2 cursor-pointer">
              <Checkbox id={`${c.key}-${provider.id}`} checked={!!checks[c.key]}
                        onCheckedChange={(v) => setChecks({ ...checks, [c.key]: Boolean(v) })} className="mt-0.5" />
              <span className={checks[c.key] ? "text-primary" : "text-muted-foreground"}>{c.label}</span>
            </label>
          ))}
        </div>
        <Input aria-label="Reviewer note" value={note} onChange={(e) => setNote(e.target.value)} className="mt-3 bg-white/70"
               placeholder="Reviewer note (stored on the audit trail, e.g. reason for rejection)" />
      </div>

      {showAudit && (
        <div className="mt-4 pt-3 border-t border-border">
          <div className="text-xs font-semibold text-primary mb-2">Verification audit trail</div>
          {audit === null ? (
            <div className="text-xs text-muted-foreground">Loading…</div>
          ) : audit.length === 0 ? (
            <div className="text-xs text-muted-foreground">No decisions recorded yet for this application.</div>
          ) : (
            <ul className="space-y-2">
              {audit.map((a) => (
                <li key={a.id} className="rounded-lg border border-border bg-white/50 px-3 py-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-primary capitalize">{a.action}</span>
                    <span className="text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  <div className="text-muted-foreground mt-0.5">
                    {a.previous_status} → {a.new_status}
                    {a.paystack_subaccount_code && <> · <code className="font-mono">{a.paystack_subaccount_code}</code></>}
                  </div>
                  {a.note && <div className="mt-1 text-primary">“{a.note}”</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <CredentialPreview
        open={preview}
        onOpenChange={setPreview}
        providerName={provider.full_name ?? "Provider"}
        docs={[
          { label: "Practising licence", path: provider.license_document_url },
          { label: "CAC certificate", path: provider.cac_document_url },
          { label: "NDPC certificate", path: provider.ndpc_document_url },
          { label: "Identity photo", path: provider.photo_url },
          { label: "Signature", path: provider.signature_url },
        ] as PreviewDoc[]}
        onViewed={(label) => {
          void logCredentialEvent({
            providerId: provider.id, actorUserId: actorId, action: "document_viewed",
            note: `Admin previewed ${label}`,
          });
          void notify({ data: { providerId: provider.id, event: "document_viewed", detail: label } }).catch(() => {});
        }}
      />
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

function RegLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer"
       className="inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary">
      <ExternalLink className="h-3.5 w-3.5" /> {label}
    </a>
  );
}