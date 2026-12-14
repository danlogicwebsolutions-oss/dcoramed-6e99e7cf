// @ts-nocheck -- Provider Verification Queue — PRODUCTION READY — PASTE-BACK
// src/routes/_authenticated/admin-verification.tsx
// Colorful, solid colors only. No theme-variable classes, no prompt/alert.
// Queue + document preview + per-role checklist + approve/reject + deactivate/reactivate
// + bulk approve/reject + audit trail + CSV/PDF export. Auth-guarded to platform_admin.
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ShieldCheck, CheckCircle2, XCircle, FileText, Eye, ExternalLink, Loader2,
  Landmark, History, Search, Images, Download, RefreshCw, ShieldAlert, ArrowLeft, Clock,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ensureValidSession, isAuthClaimError, hardSignOut } from "@/lib/session-guard";
import { logCredentialEvent } from "@/lib/credential-audit";
import { expiryStatus } from "@/lib/credential-expiry";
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

function expiryToneSolid(tier: string) {
  if (tier === "expired") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
  if (tier === "expiring") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
  if (tier === "warning") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
  return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
}
function statusBadge(status: string) {
  if (status === "verified" || status === "approved" || status === "active") return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
  if (status === "rejected" || status === "suspended") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
  return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
}

function AdminVerification() {
  const { user, primaryRole, loading: authLoading } = useAuth() as any;
  const nav = useNavigate();
  const notify = useServerFn(notifyCredentialEvent);
  const [rows, setRows] = useState<any[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [bulk, setBulk] = useState<null | "approved" | "rejected">(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkNote, setBulkNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const loadGuard = useRef(false);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") nav({ to: "/admin-login", replace: true });
  }, [authLoading, primaryRole, nav]);

  const load = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true); else setLoading(true);
    setLoadError(null);
    const check = await ensureValidSession();
    if (check.status === "expired") { await hardSignOut("/admin-login", "session-expired"); return; }
    if (check.status === "anonymous") { nav({ to: "/admin-login", replace: true }); return; }
    const { data, error } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      setLoadError(error.message); setLoading(false); setRefreshing(false); return;
    }
    const list = data ?? [];
    const userIds = list.map((p) => p.user_id).filter(Boolean) as string[];
    let roleByUser: Record<string, string> = {};
    if (userIds.length > 0) {
      const { data: roles } = await supabase.from("user_roles").select("user_id, role").in("user_id", userIds);
      for (const r of roles ?? []) {
        const role = String((r as any).role);
        if (role !== "patient" || !roleByUser[(r as any).user_id]) roleByUser[(r as any).user_id] = role;
      }
    }
    setRows(list.map((p) => ({ ...p, account_role: p.user_id ? roleByUser[p.user_id] ?? null : null })));
    setSelected({});
    setLoading(false); setRefreshing(false);
  }, [nav]);

  useEffect(() => {
    if (primaryRole === "platform_admin" && !loadGuard.current) { loadGuard.current = true; void load(); }
  }, [primaryRole, load]);

  const filtered = useMemo(() => {
    return (rows ?? []).filter((p) => {
      const s = (p.verification_status ?? "pending").toLowerCase();
      const matchStatus =
        filter === "all" ? true :
        filter === "pending" ? s === "pending" || s === "submitted" :
        filter === "verified" ? s === "verified" || s === "approved" || s === "active" :
        s === "rejected" || s === "suspended";
      const needle = q.trim().toLowerCase();
      const matchQ = !needle || [p.full_name, p.email, p.mdcn_folio, p.smoh_license_number, p.cac_rc_number, p.paystack_subaccount_code]
        .filter(Boolean).some((v: string) => String(v).toLowerCase().includes(needle));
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
  }, [rows, filter, q, sort]);

  const selectedRows = filtered.filter((p) => selected[p.id]);
  const blocked = bulk === "approved"
    ? selectedRows.filter((p) => !p.paystack_subaccount_code || evaluateCredentials(p.provider_type, p).missingRequired.length > 0)
    : [];

  const total = rows?.length ?? 0;
  const pendingCount = (rows ?? []).filter((p) => ["pending", "submitted"].includes(String(p.verification_status ?? "pending").toLowerCase())).length;
  const verifiedCount = (rows ?? []).filter((p) => ["verified", "approved", "active"].includes(String(p.verification_status ?? "").toLowerCase())).length;
  const rejectedCount = (rows ?? []).filter((p) => ["rejected", "suspended"].includes(String(p.verification_status ?? "").toLowerCase())).length;
  const deactivatedCount = (rows ?? []).filter((p) => p.is_active === false).length;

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
    // Optimistic local update so the queue moves instantly, then refresh from server.
    setRows((list) => (list ?? []).map((p) => targets.some((t) => t.id === p.id) ? { ...p, verification_status: bulk === "approved" ? "active" : "rejected" } : p));
    setBulkBusy(false); setBulk(null); setBulkNote("");
    toast.success(`${ok} application${ok === 1 ? "" : "s"} ${bulk}.`);
    void load(true);
  }

  if (authLoading || primaryRole !== "platform_admin") {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" /> Confirming your super admin session…
        </div>
      </div>
    );
  }
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" /> Loading verification queue…
        </div>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <ShieldAlert className="h-8 w-8 text-[#DC2626] mx-auto" />
          <h1 className="text-lg font-bold text-[#0F172A]">Verification queue didn&apos;t load</h1>
          <p className="text-sm text-[#64748B]">Providers could not be reached. Try again.</p>
          <p className="text-[11px] text-[#64748B] break-words bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2">{loadError}</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => void load()} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white"><RefreshCw className="h-4 w-4 mr-2" /> Retry</Button>
            <Button variant="outline" onClick={() => void hardSignOut("/admin-login")} className="bg-white border-[#CBD5E1] text-[#334155]">Sign out</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PageShell
      icon={ShieldCheck}
      eyebrow="Platform administration"
      title="Provider verification queue"
      description="Review credentials against the official registers, inspect uploaded documents, confirm Paystack settlement provisioning and record every decision to the immutable audit trail."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-[#0F766E] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Admin Console</Link>
          <Link to="/admin-hospitals" className="inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline">Hospitals</Link>
          <span className="ml-auto text-xs text-[#64748B]">{refreshing ? "Refreshing…" : "Decisions save to the audit trail instantly"}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total applications", value: String(total), sub: `${deactivatedCount} deactivated`, box: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]" },
            { label: "Pending review", value: String(pendingCount), sub: "Needs a decision", box: "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]" },
            { label: "Verified / active", value: String(verifiedCount), sub: "Bookable once availability is set", box: "bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]" },
            { label: "Rejected / suspended", value: String(rejectedCount), sub: "Can resubmit documents", box: "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex items-center gap-3">
              <span className={`h-11 w-11 shrink-0 rounded-xl grid place-items-center border ${s.box}`}><ShieldCheck className="h-6 w-6" /></span>
              <div><p className="text-xs text-[#64748B] font-semibold">{s.label}</p><p className="text-xl font-extrabold text-[#0F172A] leading-tight">{s.value}</p><p className="text-[11px] text-[#64748B]">{s.sub}</p></div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex gap-1.5 flex-wrap">
            {FILTERS.map((f) => (
              <Button key={f} size="sm" onClick={() => setFilter(f)} className={filter === f ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold capitalize rounded-xl" : "bg-white text-[#334155] border border-[#E2E8F0] font-bold capitalize rounded-xl hover:border-[#0F766E]"}>
                {f}{f === "pending" ? ` (${pendingCount})` : f === "verified" ? ` (${verifiedCount})` : f === "rejected" ? ` (${rejectedCount})` : ""}
              </Button>
            ))}
          </div>
          <div className="flex-1 relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <Input aria-label="Search providers" value={q} onChange={(e) => setQ(e.target.value)}
                   placeholder="Search name, email, MDCN folio, CAC RC or subaccount code" className="pl-9 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]" />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-xs text-[#64748B] whitespace-nowrap font-semibold">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
                    className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A]">
              {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
            <Button size="sm" variant="ghost" onClick={() => void load(true)} disabled={refreshing} className="bg-white border border-[#E2E8F0] text-[#334155] font-bold">{refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh</Button>
          </div>
        </div>

        <AuditExportPanel providers={rows ?? []} />

        {selectedRows.length > 0 && (
          <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="text-xs text-[#92400E] font-bold shrink-0">{selectedRows.length} application{selectedRows.length === 1 ? "" : "s"} selected</div>
            <Input aria-label="Bulk reviewer note" value={bulkNote} onChange={(e) => setBulkNote(e.target.value)}
                   placeholder="Reviewer note applied to every selected application" className="flex-1 bg-white border-[#E2E8F0] text-[#0F172A]" />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setBulk("approved")} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold"><CheckCircle2 className="h-4 w-4" /> Approve selected</Button>
              <Button size="sm" onClick={() => setBulk("rejected")} className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold"><XCircle className="h-4 w-4" /> Reject selected</Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected({})} className="bg-white border border-[#E2E8F0] text-[#334155]">Clear</Button>
            </div>
          </div>
        )}

        {rows !== null && (
          <div className="text-xs text-[#64748B] px-1">
            Showing {filtered.length} of {rows.length} provider application{rows.length === 1 ? "" : "s"}.
            {filtered.length > 0 && (
              <button className="ml-2 underline font-bold text-[#0F766E]" onClick={() => setSelected(Object.fromEntries(filtered.map((p) => [p.id, true])))}>Select all shown</button>
            )}
          </div>
        )}

        {rows === null ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center text-sm text-[#64748B]"><Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#0F766E]" /> Loading applications…</div>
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
          <AlertDialogContent className="bg-white border-[#E2E8F0] text-[#0F172A]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#0F172A]">
                {bulk === "approved" ? "Approve and activate" : "Reject"} {selectedRows.length} application{selectedRows.length === 1 ? "" : "s"}?
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-2 text-xs text-[#64748B]">
                  <p>Every decision is written to the immutable audit trail and the provider is emailed their new status.</p>
                  {blocked.length > 0 && (
                    <p className="text-[#DC2626] font-semibold bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2">
                      {blocked.length} will be skipped — incomplete credential file or missing Paystack subaccount: {blocked.map((b) => b.full_name).join(", ")}
                    </p>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={bulkBusy} className="bg-white border-[#E2E8F0] text-[#334155]">Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={bulkBusy} onClick={(e) => { e.preventDefault(); void runBulk(); }} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white">
                {bulkBusy && <Loader2 className="h-4 w-4 animate-spin" />} Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageShell>
  );
}

async function openSigned(path: string | null, label: string, providerId?: string, actorId?: string | null) {
  if (!path) return toast.error(`${label} was not uploaded.`);
  const [bucket, ...rest] = path.split("/");
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(rest.join("/"), 120);
  if (error || !data) return toast.error(`Could not open ${label}: ${error?.message}`);
  if (providerId) {
    void logCredentialEvent({ providerId, actorUserId: actorId ?? null, action: "document_viewed", note: `Admin opened ${label}` });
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
    <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex flex-col lg:flex-row lg:items-end gap-3">
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-[#0F172A] mb-1 flex items-center gap-1"><History className="h-3.5 w-3.5 text-[#0F766E]" /> Verification audit export</div>
        <p className="text-[11px] text-[#64748B]">Upload and admin-action timestamps with acting user IDs, for a provider and/or a date range.</p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="exp-prov" className="block text-[10px] uppercase tracking-wider text-[#64748B] font-bold">Provider</label>
          <select id="exp-prov" value={providerId} onChange={(e) => setProviderId(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A] max-w-[200px]">
            <option value="">All providers</option>
            {providers.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="exp-from" className="block text-[10px] uppercase tracking-wider text-[#64748B] font-bold">From</label>
          <Input id="exp-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-36 bg-white border-[#E2E8F0] text-[#0F172A]" />
        </div>
        <div>
          <label htmlFor="exp-to" className="block text-[10px] uppercase tracking-wider text-[#64748B] font-bold">To</label>
          <Input id="exp-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-36 bg-white border-[#E2E8F0] text-[#0F172A]" />
        </div>
        <Button size="sm" variant="outline" disabled={busy} onClick={async () => { const r = await fetchRows(); if (r) exportAuditCsv(r, scope); }} className="bg-white border-[#E2E8F0] text-[#334155] font-bold"><Download className="h-4 w-4" /> CSV</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={async () => { const r = await fetchRows(); if (r) exportAuditPdf(r, scope, label); }} className="bg-white border-[#E2E8F0] text-[#334155] font-bold"><Download className="h-4 w-4" /> PDF</Button>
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
  const [confirm, setConfirm] = useState<null | "approved" | "rejected" | "deactivate" | "reactivate">(null);

  const status = (provider.verification_status ?? "pending").toLowerCase();
  const isActive = provider.is_active !== false;
  const checkList = checksForRole(provider.account_role ?? provider.provider_type, provider.is_consultant === true);
  const checkedCount = checkList.filter((c) => checks[c.key]).length;
  const allChecked = checkList.every((c) => checks[c.key]);
  const hasSubaccount = !!provider.paystack_subaccount_code;
  const submission = evaluateCredentials(provider.provider_type, provider);
  const exp = expiryStatus(provider.license_expiry_date);

  async function loadAudit() {
    const { data } = await supabase.from("provider_verification_audit").select("*").eq("provider_id", provider.id).order("created_at", { ascending: false });
    setAudit(data ?? []);
  }

  async function decide(decision: "approved" | "rejected") {
    if (decision === "approved" && (!allChecked || !hasSubaccount)) {
      return toast.error("Complete the checklist and confirm the Paystack subaccount before approving.");
    }
    if (decision === "rejected" && !note.trim()) {
      return toast.error("Add a short reason in the note field before rejecting.");
    }
    const newStatus = decision === "approved" ? "active" : "rejected";
    setBusy(true);
    const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", provider.id);
    if (error) { setBusy(false); if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired"); return toast.error(error.message); }
    const { error: aErr } = await supabase.from("provider_verification_audit").insert({
      provider_id: provider.id, actor_user_id: actorId, action: decision, note: note || null,
      checklist: checks, previous_status: status, new_status: newStatus,
      paystack_subaccount_code: provider.paystack_subaccount_code ?? null,
    });
    setBusy(false); setConfirm(null);
    if (aErr) toast.error(`Decision saved, but audit entry failed: ${aErr.message}`);
    else toast.success(decision === "approved" ? "Provider approved and activated." : "Application rejected — the provider can resubmit documents.");
    void notify({ data: { providerId: provider.id, event: decision, reason: note || undefined } }).catch(() => {});
    if (decision === "approved") void notify({ data: { providerId: provider.id, event: "availability_required" } }).catch(() => {});
    setNote(""); onDone();
  }

  async function setActive(next: boolean) {
    if (!next && !note.trim()) return toast.error("Add a short reason in the note field before deactivating this provider.");
    setBusy(true);
    const { error } = await supabase.from("providers").update({
      is_active: next, deactivated_at: next ? null : new Date().toISOString(),
      deactivation_reason: next ? null : note.trim(),
    }).eq("id", provider.id);
    if (error) { setBusy(false); if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired"); return toast.error(error.message); }
    await supabase.from("provider_verification_audit").insert({
      provider_id: provider.id, actor_user_id: actorId, action: next ? "reactivated" : "deactivated",
      note: next ? note || null : note.trim(), previous_status: status, new_status: status,
      paystack_subaccount_code: provider.paystack_subaccount_code ?? null,
    });
    setBusy(false); setConfirm(null);
    toast.success(next ? "Provider reactivated — visible to patients again." : "Provider deactivated — hidden from patients.");
    void notify({ data: { providerId: provider.id, event: next ? "account_active" : "deactivated", reason: next ? undefined : note.trim() } }).catch(() => {});
    setNote(""); onDone();
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-5">
      <div className="flex flex-col lg:flex-row gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Checkbox aria-label={`Select ${provider.full_name}`} checked={selected} onCheckedChange={(v) => onSelect(Boolean(v))} />
            <h2 className="font-bold text-[#0F172A]">{provider.full_name}</h2>
            <span className={`text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${statusBadge(status)}`}>{status}</span>
            <span className={`text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${isActive ? "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"}`}>{isActive ? "visible to patients" : "deactivated"}</span>
            <span className="text-[10px] uppercase tracking-widest text-[#64748B] font-semibold">{providerKindLabel(provider.provider_type)}</span>
            <span className={`text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${submission.missingRequired.length === 0 ? "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]" : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"}`}>{submission.completion}% submitted</span>
            {exp.tier !== "ok" && (
              <span className={`text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${expiryToneSolid(exp.tier)}`} title={exp.message}>Licence: {exp.label}</span>
            )}
          </div>
          {exp.actionRequired && <div className="mt-2 text-[11px] text-[#DC2626] font-semibold">{exp.message}</div>}
          {submission.missingRequired.length > 0 && (
            <div className="mt-2 text-[11px] text-[#92400E] font-semibold bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2">Missing: {submission.missingRequired.map((m) => m.label).join(" · ")}</div>
          )}
          <div className="text-xs text-[#64748B] mt-1">{provider.email} · <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> Applied {provider.created_at ? new Date(provider.created_at).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "—"}</span></div>
          <div className="text-xs mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-0.5 text-[#0F172A]">
            {provider.mdcn_folio && <div><span className="text-[#64748B]">MDCN:</span> {provider.mdcn_folio}</div>}
            {provider.smoh_license_number && <div><span className="text-[#64748B]">SMOH:</span> {provider.smoh_license_number}</div>}
            {provider.cac_rc_number && <div><span className="text-[#64748B]">CAC RC:</span> {provider.cac_rc_number}</div>}
            {provider.ndpc_registration_number && <div><span className="text-[#64748B]">NDPC:</span> {provider.ndpc_registration_number}</div>}
            {provider.medical_director_name && <div><span className="text-[#64748B]">Med. director:</span> {provider.medical_director_name}</div>}
            <div><span className="text-[#64748B]">Bank:</span> {provider.bank_name ?? provider.bank_code}</div>
            <div><span className="text-[#64748B]">Checklist:</span> {checkedCount}/{checkList.length} checked</div>
          </div>
          <div className={`mt-3 rounded-xl border p-3 text-xs ${hasSubaccount ? "border-[#BBF7D0] bg-[#F0FDF4]" : "border-[#FECACA] bg-[#FEF2F2]"}`}>
            <div className="flex items-center gap-2 font-bold text-[#0F172A]"><Landmark className="h-3.5 w-3.5 text-[#0F766E]" /> Paystack subaccount provisioning</div>
            {hasSubaccount ? (
              <div className="mt-1 text-[#334155]">Provisioned · <code className="font-mono text-[#166534] font-bold">{provider.paystack_subaccount_code}</code> · settlement to {provider.bank_name ?? provider.bank_code} ••••{String(provider.nuban_account_number ?? "").slice(-4)}</div>
            ) : (
              <div className="mt-1 text-[#DC2626] font-semibold">Not provisioned — the provider must verify their NUBAN in onboarding before approval.</div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setPreview(true)} className="inline-flex items-center gap-1 text-[11px] font-bold rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] px-2 py-1 hover:bg-[#DCFCE7]"><Images className="h-3 w-3" /> Preview documents</button>
            <DocBtn ok={!!provider.license_document_url} label="Practicing license" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.license_document_url, "license", provider.id, actorId)} />
            <DocBtn ok={!!provider.cac_document_url} label="CAC certificate" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.cac_document_url, "CAC certificate", provider.id, actorId)} />
            <DocBtn ok={!!provider.ndpc_document_url} label="NDPC document" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(provider.ndpc_document_url, "NDPC document", provider.id, actorId)} />
            <DocBtn ok={!!provider.photo_url} label="Profile photo" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(provider.photo_url, "profile photo", provider.id, actorId)} />
            <DocBtn ok={!!provider.signature_url} label="Signature" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(provider.signature_url, "signature", provider.id, actorId)} />
          </div>
        </div>
        <div className="lg:w-56 flex flex-col gap-2 shrink-0">
          <RegLink href="https://portal.mdcn.gov.ng" label="MDCN portal" />
          <RegLink href="https://search.cac.gov.ng" label="CAC registry" />
          <RegLink href="https://ndpc.gov.ng" label="NDPC portal" />
          <Button size="sm" disabled={busy || !allChecked || !hasSubaccount} onClick={() => setConfirm("approved")} title={allChecked && hasSubaccount ? "" : "Complete the checklist and subaccount provisioning first"} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold"><CheckCircle2 className="h-4 w-4" /> Approve & activate</Button>
          <Button size="sm" disabled={busy} onClick={() => setConfirm("rejected")} className="bg-white border border-[#E2E8F0] text-[#334155] font-bold hover:border-[#DC2626] hover:text-[#DC2626]"><XCircle className="h-4 w-4" /> Reject</Button>
          {isActive ? (
            <Button size="sm" disabled={busy} onClick={() => setConfirm("deactivate")} title="Hide this provider from patients (reason required in the note field)" className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold"><XCircle className="h-4 w-4" /> Deactivate provider</Button>
          ) : (
            <Button size="sm" disabled={busy} onClick={() => setConfirm("reactivate")} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold"><CheckCircle2 className="h-4 w-4" /> Reactivate provider</Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => { setShowAudit((s) => !s); if (!audit) void loadAudit(); }} className="bg-white border border-[#E2E8F0] text-[#334155] font-bold"><History className="h-4 w-4" /> {showAudit ? "Hide" : "View"} audit log</Button>
          {confirm && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs space-y-2">
              <p className="font-bold text-[#92400E]">{confirm === "approved" ? `Approve ${provider.full_name}?` : confirm === "rejected" ? `Reject ${provider.full_name}?` : confirm === "deactivate" ? `Deactivate ${provider.full_name}?` : `Reactivate ${provider.full_name}?`}</p>
              <p className="text-[#64748B]">{confirm === "approved" ? "They become active and bookable once availability is set. A note is stored on the audit trail." : confirm === "rejected" ? "They can resubmit documents. Add a reason in the note field below first." : confirm === "deactivate" ? "Hidden from patients immediately. Verification and payout account are untouched." : "Visible to patients again."}</p>
              <div className="flex gap-1">
                <Button size="sm" disabled={busy} onClick={() => { if (confirm === "approved") void decide("approved"); if (confirm === "rejected") void decide("rejected"); if (confirm === "deactivate") void setActive(false); if (confirm === "reactivate") void setActive(true); }} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold">{busy ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm(null)} className="bg-white border border-[#E2E8F0] text-[#334155]">Cancel</Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between"><div className="text-xs font-bold text-[#0F172A]">Credential vetting checklist (all required to approve)</div><span className="text-[11px] font-bold text-[#64748B]">{checkedCount}/{checkList.length}</span></div>
        <div className="mt-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden"><div className="h-full bg-[#0F766E] transition-all" style={{ width: `${checkList.length ? Math.round((checkedCount / checkList.length) * 100) : 0}%` }} /></div>
        <div className="grid md:grid-cols-2 gap-2 text-xs mt-2">
          {checkList.map((c) => (
            <label key={c.key} htmlFor={`${c.key}-${provider.id}`} className="flex items-start gap-2 cursor-pointer bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2 py-2">
              <Checkbox id={`${c.key}-${provider.id}`} checked={!!checks[c.key]} onCheckedChange={(v) => setChecks({ ...checks, [c.key]: Boolean(v) })} className="mt-0.5" />
              <span className={checks[c.key] ? "text-[#0F172A] font-semibold" : "text-[#64748B]"}>{c.label}</span>
            </label>
          ))}
        </div>
        <Input aria-label="Reviewer note" value={note} onChange={(e) => setNote(e.target.value)} className="mt-3 bg-white border-[#E2E8F0] text-[#0F172A]" placeholder="Reviewer note (stored on the audit trail, e.g. reason for rejection)" />
        {!allChecked && <p className="text-[11px] text-[#92400E] mt-1 font-semibold">Approve stays disabled until every checklist item is ticked and the Paystack subaccount is confirmed.</p>}
      </div>
      {showAudit && (
        <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
          <div className="text-xs font-bold text-[#0F172A] mb-2">Verification audit trail</div>
          {audit === null ? <div className="text-xs text-[#64748B]">Loading…</div> : audit.length === 0 ? <div className="text-xs text-[#64748B]">No decisions recorded yet for this application.</div> : (
            <ul className="space-y-2">
              {audit.map((a) => (
                <li key={a.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
                  <div className="flex justify-between gap-2"><span className="font-bold text-[#0F172A] capitalize">{a.action}</span><span className="text-[#64748B]">{new Date(a.created_at).toLocaleString()}</span></div>
                  <div className="text-[#64748B] mt-0.5">{a.previous_status} → {a.new_status}{a.paystack_subaccount_code && <> · <code className="font-mono text-[#0F172A]">{a.paystack_subaccount_code}</code></>}</div>
                  {a.note && <div className="mt-1 text-[#0F172A]">“{a.note}”</div>}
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
          void logCredentialEvent({ providerId: provider.id, actorUserId: actorId, action: "document_viewed", note: `Admin previewed ${label}` });
          void notify({ data: { providerId: provider.id, event: "document_viewed", detail: label } }).catch(() => {});
        }}
      />
    </div>
  );
}

function DocBtn({ ok, label, icon, onClick }: { ok: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={!ok} className="inline-flex items-center gap-1 text-[11px] font-semibold rounded-lg border border-[#E2E8F0] bg-white text-[#334155] px-2 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed">
      {icon} {label} {!ok && <span className="text-[#94A3B8]">(missing)</span>}
    </button>
  );
}
function RegLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg border border-[#E2E8F0] bg-white text-[#334155] px-3 py-2 hover:bg-[#F1F5F9] hover:text-[#0F766E]">
      <ExternalLink className="h-3.5 w-3.5" /> {label}
    </a>
  );
}
