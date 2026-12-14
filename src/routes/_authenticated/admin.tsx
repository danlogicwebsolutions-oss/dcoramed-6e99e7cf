import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  FileText,
  LayoutDashboard,
  Loader2,
  Mail,
  Percent,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  XCircle,
} from "lucide-react";
import { getSignedFileUrl } from "@/components/file-upload";
import { sendProviderApprovalEmail } from "@/lib/provider-approval.functions";
import { useServerFn } from "@tanstack/react-start";
import { PaymentAuditLog } from "@/components/payment-audit-log";
import { AdminAnalytics } from "@/components/admin-analytics";
import { AdminReport } from "@/components/admin-report";
import { AdminUserDirectory } from "@/components/admin-user-directory";
import { InstitutionAccessQueue } from "@/components/institution-access-queue";
import { PaymentAlertBanner } from "@/components/payment-alert-banner";
import { ensureValidSession, isAuthClaimError, hardSignOut } from "@/lib/session-guard";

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

type TabId = "overview" | "vetting" | "providers" | "users" | "institutions" | "payments" | "reports";

function formatDate(v: string | null | undefined) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

function formatNairaFromKobo(kobo: number | null | undefined) {
  if (typeof kobo !== "number") return "—";
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Math.round(kobo / 100));
}

function Admin() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const [pending, setPending] = useState<any[]>([]);
  const [active, setActive] = useState<any[]>([]);
  const [rejected, setRejected] = useState<any[]>([]);
  const [commission, setCommission] = useState(20);
  const [commissionSaving, setCommissionSaving] = useState(false);
  const [commissionSavedAt, setCommissionSavedAt] = useState<string | null>(null);
  const [commissionError, setCommissionError] = useState("");
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const notifyDecision = useServerFn(sendProviderApprovalEmail);
  const [dataState, setDataState] = useState<"checking" | "ready" | "error">("checking");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "doctor" | "hospital">("all");
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"approve" | "reject" | "restore" | null>(null);
  const saveTimeout = useRef<number | null>(null);
  const loadGuard = useRef(false);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") {
      nav({ to: "/admin-login", replace: true });
    }
  }, [authLoading, primaryRole, nav]);

  async function load(showRefreshing = false) {
    if (showRefreshing) setRefreshing(true);
    else {
      setDataState("checking");
    }
    setLoadError(null);

    const check = await ensureValidSession();
    if (check.status === "expired") {
      await hardSignOut("/admin-login", "session-expired");
      return;
    }
    if (check.status === "anonymous") {
      nav({ to: "/admin-login", replace: true });
      return;
    }

    const { data: prov, error: provError } = await supabase
      .from("providers")
      .select("*")
      .order("created_at", { ascending: false });
    if (provError) {
      if (isAuthClaimError(provError)) {
        await hardSignOut("/admin-login", "session-expired");
        return;
      }
      setLoadError(provError.message);
      setDataState("error");
      setRefreshing(false);
      return;
    }
    const all = prov ?? [];
    setPending(all.filter((p) => p.verification_status === "pending"));
    setActive(all.filter((p) => p.verification_status === "active"));
    setRejected(all.filter((p) => p.verification_status === "rejected"));

    const { data: settings, error: settingsError } = await supabase
      .from("system_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (settingsError && isAuthClaimError(settingsError)) {
      await hardSignOut("/admin-login", "session-expired");
      return;
    }
    if (settings) {
      setCommission(settings.platform_commission_percent);
      setSettingsId(settings.id);
    } else {
      setSettingsId(null);
    }
    setDataState("ready");
    setRefreshing(false);
  }

  useEffect(() => {
    if (primaryRole === "platform_admin" && !loadGuard.current) {
      loadGuard.current = true;
      void load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryRole]);

  useEffect(() => {
    return () => {
      if (saveTimeout.current) window.clearTimeout(saveTimeout.current);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchType = (p: any) => {
      if (typeFilter === "all") return true;
      if (typeFilter === "hospital") return p.provider_type === "hospital_facility";
      return p.provider_type !== "hospital_facility";
    };
    const matchQuery = (p: any) => {
      if (!q) return true;
      return `${p.full_name ?? ""} ${p.email ?? ""} ${p.mdcn_folio ?? ""} ${p.cac_rc_number ?? ""} ${p.specialty ?? ""} ${p.phone ?? ""}`
        .toLowerCase()
        .includes(q);
    };
    return {
      pending: pending.filter((p) => matchType(p) && matchQuery(p)),
      active: active.filter((p) => matchType(p) && matchQuery(p)),
      rejected: rejected.filter((p) => matchType(p) && matchQuery(p)),
    };
  }, [pending, active, rejected, search, typeFilter]);

  const total = pending.length + active.length + rejected.length;

  async function saveCommissionNow(v: number) {
    if (!settingsId) {
      setCommissionError("Settings row not found — commission was not saved. Ask engineering to seed system_settings.");
      setCommissionSaving(false);
      return;
    }
    setCommissionSaving(true);
    setCommissionError("");
    const { error } = await supabase
      .from("system_settings")
      .update({ platform_commission_percent: v, updated_at: new Date().toISOString() })
      .eq("id", settingsId);
    setCommissionSaving(false);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      setCommissionError(`Commission not saved: ${error.message}`);
      toast.error(`Commission not saved: ${error.message}`);
      return;
    }
    setCommissionSavedAt(new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }));
  }

  function updateCommission(v: number) {
    const clamped = Math.min(40, Math.max(5, Math.round(v)));
    setCommission(clamped);
    setCommissionError("");
    setCommissionSavedAt(null);
    if (saveTimeout.current) window.clearTimeout(saveTimeout.current);
    saveTimeout.current = window.setTimeout(() => {
      void saveCommissionNow(clamped);
    }, 700);
  }

  async function approve(p: any) {
    if (busyId) return;
    setBusyId(p.id);
    setBusyAction("approve");
    const { error } = await supabase.from("providers").update({ verification_status: "active" }).eq("id", p.id);
    if (error) {
      setBusyId(null);
      setBusyAction(null);
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      return toast.error(error.message);
    }
    setPending((list) => list.filter((x) => x.id !== p.id));
    setActive((list) => [{ ...p, verification_status: "active" }, ...list]);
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
    setBusyId(null);
    setBusyAction(null);
  }

  async function reject(p: any, reason: string) {
    if (busyId) return;
    setBusyId(p.id);
    setBusyAction("reject");
    const { error } = await supabase.from("providers").update({ verification_status: "rejected" }).eq("id", p.id);
    if (error) {
      setBusyId(null);
      setBusyAction(null);
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      return toast.error(error.message);
    }
    setPending((list) => list.filter((x) => x.id !== p.id));
    setRejected((list) => [{ ...p, verification_status: "rejected", rejection_reason: reason || null }, ...list]);
    try {
      await notifyDecision({ data: { providerId: p.id, decision: "rejected", reason } });
      toast.success(`Rejection email queued to ${p.email}`);
    } catch (e: any) {
      toast.error(`Rejection email failed: ${e.message}`);
    }
    setBusyId(null);
    setBusyAction(null);
  }

  async function restore(p: any) {
    if (busyId) return;
    setBusyId(p.id);
    setBusyAction("restore");
    const { error } = await supabase.from("providers").update({ verification_status: "pending" }).eq("id", p.id);
    setBusyId(null);
    setBusyAction(null);
    if (error) {
      if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
      return toast.error(error.message);
    }
    setRejected((list) => list.filter((x) => x.id !== p.id));
    setPending((list) => [{ ...p, verification_status: "pending" }, ...list]);
    toast.success(`${p.full_name} restored to vetting queue.`);
  }

  if (authLoading || primaryRole !== "platform_admin") {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
          Confirming your administrator session…
        </div>
      </div>
    );
  }

  if (dataState === "checking") {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center">
        <div className="flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
          Loading the command console…
        </div>
      </div>
    );
  }

  if (dataState === "error") {
    return (
      <div className="min-h-screen bg-[#F0FDF9] grid place-items-center px-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <ShieldAlert className="h-8 w-8 text-[#DC2626] mx-auto" />
          <h1 className="text-lg font-bold text-[#0F172A]">Console data didn&apos;t load</h1>
          <p className="text-sm text-[#64748B]">We couldn&apos;t reach the platform records just now. Your session is still valid — try again.</p>
          {loadError && <p className="text-[11px] text-[#64748B] break-words bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2">{loadError}</p>}
          <div className="flex gap-2 justify-center">
            <Button onClick={() => void load()} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white">
              <RefreshCw className="h-4 w-4 mr-2" /> Retry
            </Button>
            <Button variant="outline" onClick={() => void hardSignOut("/admin-login")} className="bg-white border-[#CBD5E1] text-[#334155]">
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "vetting", label: "Vetting", count: pending.length, icon: <ShieldCheck className="h-4 w-4" /> },
    { id: "providers", label: "Providers", count: active.length, icon: <Stethoscope className="h-4 w-4" /> },
    { id: "users", label: "Users", icon: <Users className="h-4 w-4" /> },
    { id: "institutions", label: "Institutions", icon: <Building2 className="h-4 w-4" /> },
    { id: "payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
    { id: "reports", label: "Reports", icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F0FDF9]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-10 space-y-6">
        <PaymentAlertBanner />

        {/* Header */}
        <div className="rounded-3xl bg-[#0F766E] p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 shadow-sm">
          <div className="h-14 w-14 shrink-0 rounded-2xl bg-white text-[#0F766E] grid place-items-center">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#CCFBF1] font-bold">Platform Operations</div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Administrator Command Console</h1>
            <p className="text-[#CCFBF1] mt-1 text-sm">Dan Logic Web Solutions · Vetting, payouts, commission and audit in one place.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void load(true)} disabled={refreshing} className="bg-white text-[#0F172A] hover:bg-[#F8FAFC] font-bold border border-white">
              {refreshing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              {refreshing ? "Refreshing…" : "Refresh"}
            </Button>
            <Link to="/admin-emails" className="inline-flex items-center gap-2 rounded-xl bg-[#0D5C56] text-white px-4 py-2 text-sm font-semibold hover:bg-[#0A4A45]">
              <Mail className="h-4 w-4" /> Email templates
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Pending vetting", value: pending.length, sub: "Needs review", bg: "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]", dot: "bg-[#F59E0B]", icon: <ShieldCheck className="h-5 w-5" /> },
            { label: "Active providers", value: active.length, sub: "Can take bookings", bg: "bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]", dot: "bg-[#16A34A]", icon: <CheckCircle2 className="h-5 w-5" /> },
            { label: "Rejected", value: rejected.length, sub: "Can be restored", bg: "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]", dot: "bg-[#DC2626]", icon: <XCircle className="h-5 w-5" /> },
            { label: "Total providers", value: total, sub: `Commission ${commission}%`, bg: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]", dot: "bg-[#2563EB]", icon: <Users className="h-5 w-5" /> },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl border p-4 bg-white shadow-sm flex gap-3`}>
              <div className={`h-10 w-10 shrink-0 rounded-xl grid place-items-center ${s.bg}`}>{s.icon}</div>
              <div>
                <div className="text-2xl font-extrabold text-[#0F172A] leading-none">{s.value}</div>
                <div className="text-xs font-bold text-[#0F172A] mt-1">{s.label}</div>
                <div className="text-[11px] text-[#64748B]">{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold border ${activeTab === t.id ? "bg-[#0F766E] text-white border-[#0F766E]" : "bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0F766E]"}`}
            >
              {t.icon} {t.label}
              {typeof t.count === "number" && (
                <span className={`text-xs rounded-full px-2 py-0.5 font-extrabold ${activeTab === t.id ? "bg-white text-[#0F766E]" : "bg-[#F1F5F9] text-[#334155]"}`}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Search + filter - shown on vetting / providers */}
        {(activeTab === "vetting" || activeTab === "providers" || activeTab === "overview") && (
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-sm flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search providers by name, email, MDCN, CAC, specialty, phone…"
                aria-label="Search providers"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div className="flex gap-2" role="group" aria-label="Filter by provider type">
              {(
                [
                  ["all", "All types"],
                  ["doctor", "Doctors"],
                  ["hospital", "Hospitals"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => setTypeFilter(v)}
                  aria-pressed={typeFilter === v}
                  className={`px-3 py-2.5 rounded-xl text-sm font-bold border ${typeFilter === v ? "bg-[#0F172A] text-white border-[#0F172A]" : "bg-white text-[#334155] border-[#E2E8F0]"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="h-9 w-9 rounded-xl bg-[#FEF3C7] text-[#92400E] grid place-items-center"><Percent className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-bold text-[#0F172A]">Global Commission Controller</h2>
                  <p className="text-xs text-[#64748B]">Applies to every booking. Saved automatically when you move the slider.</p>
                </div>
                <div className="ml-auto text-right">
                  {commissionSaving && <span className="inline-flex items-center gap-1 text-xs font-bold text-[#92400E]"><Loader2 className="h-3 w-3 animate-spin" /> Saving…</span>}
                  {!commissionSaving && commissionSavedAt && <span className="text-xs font-bold text-[#15803D]">Saved at {commissionSavedAt}</span>}
                  {!commissionSaving && !commissionSavedAt && <span className="text-xs text-[#64748B]">Move slider to save</span>}
                </div>
              </div>
              <div className="text-center">
                <div className="text-6xl font-extrabold text-[#0F766E]">{commission}%</div>
                <div className="text-xs text-[#64748B] mt-1">Platform commission on every booking · Provider keeps {100 - commission}%</div>
              </div>
              <div className="mt-6 max-w-lg mx-auto">
                <Slider value={[commission]} min={5} max={40} step={1} onValueChange={(v) => updateCommission(v[0])} aria-label="Platform commission percent" />
                <div className="flex justify-between text-xs text-[#64748B] mt-2"><span>5%</span><span>40%</span></div>
                {commissionError && <p className="text-xs text-[#DC2626] font-semibold mt-2 text-center">{commissionError}</p>}
                {!settingsId && <p className="text-xs text-[#92400E] font-semibold mt-2 text-center bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2">No system_settings row found — commission will not persist until it is seeded.</p>}
              </div>
              <div className="mt-5 grid sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-center"><strong className="text-[#0F172A]">Example: ₦20,000 booking</strong><div className="text-[#64748B] mt-1">Platform keeps ₦{(20000 * commission / 100).toLocaleString("en-NG")} · Provider gets ₦{(20000 * (100 - commission) / 100).toLocaleString("en-NG")}</div></div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-center"><strong className="text-[#0F172A]">Payout rule</strong><div className="text-[#64748B] mt-1">Split happens on Paystack after approval. Never invent a subaccount code.</div></div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-center"><strong className="text-[#0F172A]">Quick action</strong><div className="mt-1"><button onClick={() => setActiveTab("vetting")} className="font-bold text-[#0F766E] underline">Review {pending.length} pending →</button></div></div>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
              <h2 className="font-bold text-[#0F172A] mb-1 flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-[#F59E0B]" /> Vetting queue — first 3</h2>
              <p className="text-xs text-[#64748B] mb-4">Approve only after all 6 checklist items are ticked. Documents open in a signed, expiring link.</p>
              {filtered.pending.length === 0 ? (
                <p className="text-sm text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">No pending applications match your search. <button onClick={() => { setSearch(""); setTypeFilter("all"); }} className="font-bold text-[#0F766E] underline">Clear search</button></p>
              ) : (
                <div className="space-y-4">
                  {filtered.pending.slice(0, 3).map((p) => (
                    <ProviderRow key={p.id} p={p} busy={busyId === p.id} busyAction={busyAction} onApprove={() => approve(p)} onReject={(reason) => reject(p, reason)} />
                  ))}
                </div>
              )}
              {filtered.pending.length > 3 && (
                <button onClick={() => setActiveTab("vetting")} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0F766E]">See all {filtered.pending.length} pending <ArrowRight className="h-4 w-4" /></button>
              )}
            </div>
          </div>
        )}

        {activeTab === "vetting" && (
          <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
            <h2 className="font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#F59E0B]" /> Provider Vetting Queue
              <Badge className="bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">{filtered.pending.length} pending</Badge>
            </h2>
            {filtered.pending.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="h-8 w-8 text-[#16A34A] mx-auto" />
                <p className="text-sm text-[#64748B] mt-2">No pending applications match your search.</p>
                <button onClick={() => { setSearch(""); setTypeFilter("all"); }} className="mt-2 text-sm font-bold text-[#0F766E] underline">Clear search & filters</button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.pending.map((p) => (
                  <ProviderRow key={p.id} p={p} busy={busyId === p.id} busyAction={busyAction} onApprove={() => approve(p)} onReject={(reason) => reject(p, reason)} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "providers" && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
              <h2 className="font-bold text-[#0F172A] mb-4">Active Providers <Badge className="bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]">{filtered.active.length}</Badge></h2>
              {filtered.active.length === 0 ? (
                <p className="text-sm text-[#64748B]">No active providers yet.</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-3">
                  {filtered.active.map((p) => (
                    <ActiveProviderCard key={p.id} p={p} />
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-3xl bg-white border border-[#E2E8F0] p-5 md:p-6 shadow-sm">
              <h2 className="font-bold text-[#0F172A] mb-1">Rejected Providers <Badge className="bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">{filtered.rejected.length}</Badge></h2>
              <p className="text-xs text-[#64748B] mb-4">Rejected providers do not appear in booking. Restore sends them back to vetting.</p>
              {filtered.rejected.length === 0 ? (
                <p className="text-sm text-[#64748B]">No rejected providers.</p>
              ) : (
                <div className="space-y-3">
                  {filtered.rejected.map((p) => (
                    <div key={p.id} className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 flex flex-wrap gap-3 items-center">
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-[#0F172A] flex items-center gap-2">{p.full_name} <Badge variant="outline" className="bg-white">{p.provider_type === "hospital_facility" ? "Hospital" : "Doctor"}</Badge></div>
                        <div className="text-xs text-[#64748B] mt-0.5">{p.email} · Applied {formatDate(p.created_at)}</div>
                        {p.rejection_reason && <div className="text-xs text-[#991B1B] mt-1">Reason: {p.rejection_reason}</div>}
                      </div>
                      <Button size="sm" onClick={() => restore(p)} disabled={busyId === p.id} className="bg-[#0F766E] hover:bg-[#0D5C56] text-white">
                        {busyId === p.id && busyAction === "restore" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <RotateCcw className="h-4 w-4 mr-1" />}
                        Restore to vetting
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "users" && <AdminUserDirectory />}
        {activeTab === "institutions" && <InstitutionAccessQueue />}
        {activeTab === "payments" && <PaymentAuditLog />}

        {activeTab === "reports" && (
          <div className="space-y-6">
            <AdminAnalytics />
            <AdminReport />
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function ActiveProviderCard({ p }: { p: any }) {
  const [copied, setCopied] = useState(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(p.email ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toast.success("Email copied");
    } catch {
      toast.error("Could not copy email");
    }
  }
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm">
      <div className="flex items-center gap-2">
        {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-[#0F766E]" /> : <Stethoscope className="h-4 w-4 text-[#0F766E]" />}
        <span className="font-bold text-[#0F172A] truncate">{p.full_name}</span>
        <CheckCircle2 className="h-4 w-4 text-[#16A34A] ml-auto shrink-0" />
      </div>
      <div className="text-xs text-[#64748B] mt-1 truncate">{p.email} · {p.specialty || (p.provider_type === "hospital_facility" ? "Hospital" : "Doctor")}</div>
      <div className="text-xs text-[#64748B] mt-1">Joined {formatDate(p.created_at)} · Fee {formatNairaFromKobo(p.consultation_fee_kobo ?? p.fee_kobo)}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {p.paystack_subaccount_code ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] rounded-full px-2 py-1">Payouts: {p.paystack_subaccount_code}</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] rounded-full px-2 py-1">Payouts not enabled — bank not verified</span>
        )}
        <button onClick={copyEmail} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] hover:underline ml-auto">
          <Copy className="h-3 w-3" /> {copied ? "Copied!" : "Copy email"}
        </button>
      </div>
    </div>
  );
}

function ProviderRow({ p, onApprove, onReject, busy, busyAction }: { p: any; onApprove: () => void; onReject: (reason: string) => void; busy: boolean; busyAction: "approve" | "reject" | "restore" | null }) {
  const [checks, setChecks] = useState({ mdcn: false, license: false, cac: false, ndpc: false, photo: false, bank: false });
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const allChecked = Object.values(checks).every(Boolean);
  const checkedCount = Object.values(checks).filter(Boolean).length;

  async function openSigned(path: string | null | undefined, label: string) {
    if (!path) return toast.error(`${label} not uploaded.`);
    const url = await getSignedFileUrl(path, 300);
    if (!url) return toast.error(`${label} not uploaded.`);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {p.provider_type === "hospital_facility" ? <Building2 className="h-4 w-4 text-[#0F766E]" /> : <Stethoscope className="h-4 w-4 text-[#0F766E]" />}
            <span className="font-bold text-[#0F172A]">{p.full_name}</span>
            <Badge variant="outline" className="bg-white">{p.provider_type === "hospital_facility" ? "Hospital" : "Doctor"}</Badge>
            <Badge className="bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">Pending</Badge>
          </div>
          <div className="text-xs text-[#64748B] mt-1">{p.email} {p.phone ? `· ${p.phone}` : ""} · Applied {formatDate(p.created_at)}</div>
          <div className="text-xs mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-[#334155]">
            {p.mdcn_folio && <div><span className="text-[#64748B]">MDCN:</span> {p.mdcn_folio}</div>}
            {p.smoh_license_number && <div><span className="text-[#64748B]">SMOH:</span> {p.smoh_license_number}</div>}
            {p.cac_rc_number && <div><span className="text-[#64748B]">CAC RC:</span> {p.cac_rc_number}</div>}
            {p.ndpc_registration_number && <div><span className="text-[#64748B]">NDPC:</span> {p.ndpc_registration_number}</div>}
            {p.medical_director_name && <div><span className="text-[#64748B]">Med. Director:</span> {p.medical_director_name}</div>}
            {p.specialty && <div><span className="text-[#64748B]">Specialty:</span> {p.specialty}</div>}
            <div><span className="text-[#64748B]">Bank:</span> {p.bank_name ?? p.bank_code ?? "—"}</div>
            <div><span className="text-[#64748B]">Account:</span> {p.nuban_account_number ?? "—"}</div>
            <div><span className="text-[#64748B]">Fee:</span> {formatNairaFromKobo(p.consultation_fee_kobo ?? p.fee_kobo)}</div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <DocBtn ok={!!p.license_document_url} label="MDCN License" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(p.license_document_url, "MDCN license")} />
            <DocBtn ok={!!p.cac_document_url} label="CAC Certificate" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(p.cac_document_url, "CAC certificate")} />
            <DocBtn ok={!!p.ndpc_document_url} label="NDPC Cert" icon={<FileText className="h-3 w-3" />} onClick={() => openSigned(p.ndpc_document_url, "NDPC document")} />
            <DocBtn ok={!!p.photo_url} label="Profile Photo" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(p.photo_url, "Profile photo")} />
            <DocBtn ok={!!p.signature_url} label="Signature" icon={<Eye className="h-3 w-3" />} onClick={() => openSigned(p.signature_url, "Signature")} />
          </div>
        </div>
        <div className="flex flex-col gap-2 min-w-[220px] w-full sm:w-auto">
          <a href="https://portal.mdcn.gov.ng" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 hover:bg-[#F8FAFC] text-[#334155]">
            <ExternalLink className="h-3.5 w-3.5" /> MDCN Portal
          </a>
          <a href="https://search.cac.gov.ng" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 hover:bg-[#F8FAFC] text-[#334155]">
            <ExternalLink className="h-3.5 w-3.5" /> CAC Registry
          </a>
          <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 hover:bg-[#F8FAFC] text-[#334155]">
            <ExternalLink className="h-3.5 w-3.5" /> NDPC Portal
          </a>
          <Button size="sm" onClick={onApprove} disabled={!allChecked || busy} title={allChecked ? "" : "Complete the vetting checklist first"} className="bg-[#16A34A] hover:bg-[#15803D] text-white font-bold">
            {busy && busyAction === "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {busy && busyAction === "approve" ? "Approving…" : "Approve & Activate"}
          </Button>
          {!showReject ? (
            <Button size="sm" variant="outline" onClick={() => setShowReject(true)} disabled={busy} className="bg-white border-[#CBD5E1] text-[#334155] font-bold">
              <XCircle className="h-4 w-4" /> Reject
            </Button>
          ) : (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 space-y-2">
              <label htmlFor={`reject-${p.id}`} className="text-xs font-bold text-[#991B1B]">Rejection reason (shown to provider)</label>
              <textarea
                id={`reject-${p.id}`}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. MDCN folio not found on portal. Please re-upload a clear license."
                rows={3}
                className="w-full rounded-lg border border-[#FECACA] bg-white p-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#DC2626]"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={() => { onReject(rejectReason.trim()); setShowReject(false); }} disabled={busy} className="flex-1 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold">
                  {busy && busyAction === "reject" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm reject"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setShowReject(false); setRejectReason(""); }} disabled={busy} className="bg-white">
                  Cancel
                </Button>
              </div>
              <p className="text-[11px] text-[#991B1B]">Reason is optional but strongly recommended.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#0F172A]">Credential Vetting Checklist (all required)</div>
          <div className="text-xs font-bold text-[#64748B]">{checkedCount} / 6 checked</div>
        </div>
        <div className="mt-2 h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
          <div className="h-full bg-[#16A34A] transition-all" style={{ width: `${(checkedCount / 6) * 100}%` }} />
        </div>
        {!allChecked && <p className="text-[11px] text-[#92400E] mt-2">Approve stays locked until all 6 are ticked. This protects payouts and MDCN compliance.</p>}
        <div className="grid md:grid-cols-2 gap-2 text-xs mt-3">
          <CheckRow id={`mdcn-${p.id}`} checked={checks.mdcn} onChange={(v) => setChecks({ ...checks, mdcn: v })} label="MDCN folio verified on portal.mdcn.gov.ng" />
          <CheckRow id={`lic-${p.id}`} checked={checks.license} onChange={(v) => setChecks({ ...checks, license: v })} label="Practicing license document reviewed" />
          <CheckRow id={`cac-${p.id}`} checked={checks.cac} onChange={(v) => setChecks({ ...checks, cac: v })} label="CAC RC confirmed active on search.cac.gov.ng" />
          <CheckRow id={`ndpc-${p.id}`} checked={checks.ndpc} onChange={(v) => setChecks({ ...checks, ndpc: v })} label="NDPC registration verified (or exemption noted)" />
          <CheckRow id={`photo-${p.id}`} checked={checks.photo} onChange={(v) => setChecks({ ...checks, photo: v })} label="Profile photo matches license identity" />
          <CheckRow id={`bank-${p.id}`} checked={checks.bank} onChange={(v) => setChecks({ ...checks, bank: v })} label="NUBAN account validated with bank" />
        </div>
      </div>
    </div>
  );
}

function DocBtn({ ok, label, icon, onClick }: { ok: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={!ok}
      className="inline-flex items-center gap-1 text-[11px] font-semibold rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed text-[#334155]"
    >
      {icon} {label} {!ok && <span className="text-[#94A3B8]">(missing)</span>}
    </button>
  );
}

function CheckRow({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label htmlFor={id} className="flex items-start gap-2 cursor-pointer bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} className="mt-0.5 border-[#94A3B8]" />
      <span className={checked ? "text-[#0F172A] font-semibold" : "text-[#64748B]"}>{label}</span>
    </label>
  );
}
