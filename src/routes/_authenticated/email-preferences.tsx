import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { BellRing, Loader2, ShieldCheck, History } from "lucide-react";
import {
  getEmailPreferences,
  updateEmailPreferences,
  type EmailPreferences,
  type PreferenceEvent,
} from "@/lib/email-preferences.functions";

export const Route = createFileRoute("/_authenticated/email-preferences")({
  head: () => ({
    meta: [
      { title: "Email Preferences — D-Coramed" },
      { name: "description", content: "Choose which D-Coramed emails you receive and review your consent history." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EmailPreferencesPage,
});

const OPTIONS: { key: keyof EmailPreferences; label: string; hint: string; locked?: boolean }[] = [
  { key: "booking_updates", label: "Booking updates", hint: "Confirmations, reschedules and cancellations for your consultations." },
  { key: "appointment_reminders", label: "Appointment reminders", hint: "24-hour and 1-hour reminders before a confirmed consultation." },
  { key: "clinical_updates", label: "Clinical updates", hint: "Notices that a prescription, lab result or consultation note is ready in your portal." },
  { key: "account_security", label: "Account & security notices", hint: "Sign-in links, password resets and verification. Always on for your safety.", locked: true },
  { key: "platform_announcements", label: "Platform announcements", hint: "Occasional service updates about D-Coramed. Off by default." },
];

function EmailPreferencesPage() {
  const load = useServerFn(getEmailPreferences);
  const save = useServerFn(updateEmailPreferences);
  const [prefs, setPrefs] = useState<EmailPreferences | null>(null);
  const [events, setEvents] = useState<PreferenceEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await load({ data: {} } as never);
        setPrefs(res.preferences);
        setEvents(res.events);
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load your preferences");
      } finally {
        setLoading(false);
      }
    })();
  }, [load]);

  async function persist() {
    if (!prefs) return;
    setSaving(true);
    try {
      await save({
        data: {
          booking_updates: prefs.booking_updates,
          appointment_reminders: prefs.appointment_reminders,
          clinical_updates: prefs.clinical_updates,
          account_security: true,
          platform_announcements: prefs.platform_announcements,
          sourceHint: "email-preferences page",
        },
      } as never);
      toast.success("Preferences saved. Your consent change has been logged.");
      const res = await load({ data: {} } as never);
      setEvents(res.events);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save your preferences");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell
      icon={BellRing}
      eyebrow="Your account"
      title="Email preferences"
      description="Choose which D-Coramed emails reach your inbox. Security and verification emails always stay on so nobody can quietly lock you out."
    >
      {loading || !prefs ? (
        <div className="glass-panel rounded-3xl p-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your preferences…
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <section className="glass-panel rounded-3xl p-6 space-y-5">
            {OPTIONS.map((opt) => (
              <div key={opt.key} className="flex items-start justify-between gap-4 border-b border-border/50 pb-4 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <Label htmlFor={`pref-${opt.key}`} className="text-base font-semibold">
                    {opt.label}
                    {opt.locked && <Badge variant="secondary" className="ml-2 text-[10px]">Always on</Badge>}
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">{opt.hint}</p>
                </div>
                <Switch
                  id={`pref-${opt.key}`}
                  checked={Boolean(prefs[opt.key])}
                  disabled={opt.locked}
                  aria-label={opt.label}
                  onCheckedChange={(v) => setPrefs({ ...prefs, [opt.key]: v })}
                />
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" />
                Consent policy {prefs.policy_version} · every change is logged under NDPA 2023.
              </p>
              <Button onClick={persist} disabled={saving} className="btn-gradient rounded-xl">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save preferences
              </Button>
            </div>
          </section>

          <aside className="glass-panel rounded-3xl p-6 space-y-3">
            <h2 className="font-semibold flex items-center gap-2">
              <History className="h-4 w-4" /> Consent history
            </h2>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No changes recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {events.map((ev) => (
                  <li key={ev.id} className="rounded-xl border border-border/60 p-3">
                    <div className="text-xs text-muted-foreground">
                      {new Date(ev.created_at).toLocaleString()} · {ev.action} · {ev.policy_version}
                    </div>
                    <div className="text-sm mt-1 break-words">
                      {Object.entries(ev.after_data)
                        .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v === true ? "on" : v === false ? "off" : v}`)
                        .join(" · ")}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}
    </PageShell>
  );
}
