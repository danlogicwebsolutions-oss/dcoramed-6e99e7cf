import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Mail, Send, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { previewEmailTemplates } from "@/lib/email-preview.functions";
import { listEmailAuditLog, type EmailAuditRow } from "@/lib/email-audit.functions";
import { adminResendEmail } from "@/lib/email/send";


export const Route = createFileRoute("/_authenticated/admin-emails")({
  head: () => ({
    meta: [
      { title: "Email Templates — D-Coramed Admin" },
      { name: "description", content: "Preview and manually resend D-Coramed branded email templates." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminEmails,
});

type Preview = {
  templateName: string;
  displayName: string;
  subject: string;
  html: string;
  error?: string;
};

function AdminEmails() {
  const { primaryRole, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const loadPreviews = useServerFn(previewEmailTemplates);
  const loadAudit = useServerFn(listEmailAuditLog);
  const resendFn = useServerFn(adminResendEmail);
  const [audit, setAudit] = useState<EmailAuditRow[]>([]);
  const [auditSearch, setAuditSearch] = useState("");
  const [auditStatus, setAuditStatus] = useState("all");
  const [auditLoading, setAuditLoading] = useState(false);

  const [templates, setTemplates] = useState<Preview[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [recipient, setRecipient] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && primaryRole !== "platform_admin") {
      nav({ to: "/dashboard", replace: true });
    }
  }, [authLoading, primaryRole, nav]);

  useEffect(() => {
    if (primaryRole !== "platform_admin") return;
    (async () => {
      try {
        const res = await loadPreviews({ data: {} } as any);
        setTemplates(res);
        setSelected(res[0]?.templateName ?? null);
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load templates");
      } finally {
        setLoading(false);
      }
    })();
  }, [primaryRole, loadPreviews]);

  const refreshAudit = useCallback(async () => {
    setAuditLoading(true);
    try {
      const res = await loadAudit({ data: { search: auditSearch.trim() || undefined, status: auditStatus } });
      setAudit(res.rows);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not load the email log");
    } finally {
      setAuditLoading(false);
    }
  }, [loadAudit, auditSearch, auditStatus]);

  useEffect(() => {
    if (primaryRole !== "platform_admin") return;
    void refreshAudit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryRole, auditStatus]);

  if (authLoading || primaryRole !== "platform_admin") return null;


  const current = templates.find((t) => t.templateName === selected);

  async function resend() {
    if (!current) return;
    const email = recipient.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(email)) {
      toast.error("Enter a valid recipient email address.");
      return;
    }
    setSending(true);
    try {
      await resendFn({ data: {
        templateName: current.templateName,
        recipientEmail: email,
        idempotencyKey: `admin-resend-${current.templateName}-${Date.now()}`,
      } });
      toast.success(`"${current.displayName}" sent to ${email}.`);
    } catch (e: any) {
      toast.error(e?.message ?? "Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center">
            <Mail className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text tracking-tight">Branded Email Templates</h1>
            <p className="text-sm text-muted-foreground">Preview every template and resend it manually for testing.</p>
          </div>
        </div>

        {loading ? (
          <div className="glass-panel rounded-2xl p-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Rendering templates…
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <nav className="glass-panel rounded-2xl p-4 space-y-1" aria-label="Email templates">
              {templates.map((t) => (
                <button
                  key={t.templateName}
                  onClick={() => setSelected(t.templateName)}
                  aria-current={selected === t.templateName}
                  className={`w-full text-left rounded-xl px-3 py-2 text-sm transition ${
                    selected === t.templateName ? "bg-accent/15 text-primary font-semibold" : "hover:bg-secondary"
                  }`}
                >
                  {t.displayName}
                  {t.error && <Badge variant="destructive" className="ml-2 text-[10px]">error</Badge>}
                </button>
              ))}
            </nav>

            <div className="glass-panel rounded-2xl p-6 space-y-4">
              {!current ? (
                <p className="text-sm text-muted-foreground">No templates registered.</p>
              ) : (
                <>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground">Subject</div>
                    <div className="font-semibold text-primary">{current.subject}</div>
                  </div>

                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[220px]">
                      <Label htmlFor="resend-recipient">Send a test to</Label>
                      <Input id="resend-recipient" type="email" autoComplete="email"
                             value={recipient} onChange={(e) => setRecipient(e.target.value)}
                             placeholder="name@example.com" />
                    </div>
                    <Button onClick={resend} disabled={sending || !!current.error} className="btn-gradient rounded-xl">
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Resend
                    </Button>
                  </div>

                  {current.error ? (
                    <p role="alert" className="text-sm text-destructive flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" /> {current.error}
                    </p>
                  ) : (
                    <iframe
                      title={`${current.displayName} preview`}
                      srcDoc={current.html}
                      sandbox=""
                      className="w-full h-[640px] rounded-xl border border-border bg-white"
                    />
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <section className="glass-panel rounded-2xl p-6 space-y-4" aria-labelledby="email-log-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="email-log-heading" className="text-xl font-bold text-primary">Email delivery log</h2>
              <p className="text-sm text-muted-foreground">Every email the platform attempted: who it went to, which template, when, and how it ended.</p>
            </div>
            <Button variant="outline" onClick={() => void refreshAudit()} disabled={auditLoading} className="rounded-xl">
              {auditLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
            </Button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <Label htmlFor="log-search">Search recipient</Label>
              <Input id="log-search" value={auditSearch} placeholder="name@example.com"
                     onChange={(e) => setAuditSearch(e.target.value)}
                     onKeyDown={(e) => { if (e.key === "Enter") void refreshAudit(); }} />
            </div>
            <div>
              <Label htmlFor="log-status">Status</Label>
              <select id="log-status" value={auditStatus} onChange={(e) => setAuditStatus(e.target.value)}
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                {["all", "sent", "pending", "failed", "suppressed", "bounced", "complained", "dlq"].map((s) => (
                  <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-left">
                <tr>
                  <th className="p-3 font-semibold">Sent at</th>
                  <th className="p-3 font-semibold">Recipient</th>
                  <th className="p-3 font-semibold">Template</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Detail</th>
                </tr>
              </thead>
              <tbody>
                {audit.length === 0 ? (
                  <tr><td colSpan={5} className="p-4 text-muted-foreground">No emails recorded yet.</td></tr>
                ) : (
                  audit.map((row) => (
                    <tr key={row.id} className="border-t border-border align-top">
                      <td className="p-3 whitespace-nowrap">{new Date(row.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</td>
                      <td className="p-3 break-all">{row.recipientEmail}</td>
                      <td className="p-3">{row.templateName}</td>
                      <td className="p-3">
                        <Badge variant={row.status === "sent" ? "default" : row.status === "pending" ? "secondary" : "destructive"}>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground break-words max-w-[280px]">{row.errorMessage ?? "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}