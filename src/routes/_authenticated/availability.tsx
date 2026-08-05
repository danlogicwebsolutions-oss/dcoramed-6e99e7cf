import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ProviderStatusTimeline } from "@/components/provider-status-timeline";
import { ProviderShareLink } from "@/components/provider-share-link";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, CalendarDays, Wallet, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/availability")({
  head: () => ({ meta: [{ title: "My Availability — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: AvailabilityPage,
});

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Slot = {
  id: string;
  provider_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  active: boolean;
};

type Blackout = { id: string; provider_id: string; starts_at: string; ends_at: string; reason: string | null };

function AvailabilityPage() {
  const { user } = useAuth();
  const [providerId, setProviderId] = useState<string | null>(null);
  const [providerName, setProviderName] = useState<string | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ day_of_week: 1, start_time: "09:00", end_time: "17:00", slot_minutes: 30 });
  const [blackouts, setBlackouts] = useState<Blackout[]>([]);
  const [bDraft, setBDraft] = useState({ date: new Date().toISOString().slice(0, 10), allDay: true, start: "09:00", end: "12:00", reason: "" });
  const [feeNgn, setFeeNgn] = useState<string>("");
  const [savingFee, setSavingFee] = useState(false);
  const [savedFeeKobo, setSavedFeeKobo] = useState<number | null>(null);

  /** Minimum billable session price (₦500) — mirrors the server-side rule. */
  const MIN_FEE_KOBO = 50000;
  const priceSet = (savedFeeKobo ?? 0) >= MIN_FEE_KOBO;

  async function load() {
    if (!user) return;
    const { data: prov } = await supabase.from("providers").select("id, full_name, verification_status, consultation_fee_kobo").eq("user_id", user.id).maybeSingle();
    if (!prov) { setLoading(false); return; }
    setProviderId(prov.id);
    setProviderName((prov as any).full_name ?? null);
    setVerificationStatus((prov as any).verification_status ?? "pending");
    setSavedFeeKobo((prov as any).consultation_fee_kobo ?? null);
    setFeeNgn(String(Math.round(((prov as any).consultation_fee_kobo ?? 1500000) / 100)));
    const [{ data }, { data: bo }] = await Promise.all([
      supabase.from("provider_availability").select("*").eq("provider_id", prov.id).order("day_of_week"),
      supabase.from("provider_blackouts").select("*").eq("provider_id", prov.id).order("starts_at"),
    ]);
    setSlots((data as Slot[]) ?? []);
    setBlackouts((bo as Blackout[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  async function saveFee() {
    if (!providerId) return;
    const ngn = Number(feeNgn);
    if (!Number.isFinite(ngn) || ngn < 500 || ngn > 500000) {
      toast.error("Enter a consultation fee between ₦500 and ₦500,000");
      return;
    }
    setSavingFee(true);
    const { error } = await supabase.from("providers")
      .update({ consultation_fee_kobo: Math.round(ngn * 100) })
      .eq("id", providerId);
    setSavingFee(false);
    if (error) return toast.error(error.message);
    toast.success("Session price saved — patients will see this fee at checkout.");
    load();
  }

  /**
   * Client-side mirror of the database overlap guard, so providers get an
   * instant, specific message instead of a raw database rejection.
   */
  function findOverlap(day: number, start: string, end: string, ignoreId?: string) {
    return slots.find(
      (s) =>
        s.active &&
        s.day_of_week === day &&
        s.id !== ignoreId &&
        s.start_time.slice(0, 5) < end &&
        s.end_time.slice(0, 5) > start,
    );
  }

  async function addBlackout() {
    if (!providerId) return;
    const starts = bDraft.allDay ? `${bDraft.date}T00:00:00` : `${bDraft.date}T${bDraft.start}:00`;
    const ends = bDraft.allDay ? `${bDraft.date}T23:59:59` : `${bDraft.date}T${bDraft.end}:00`;
    if (new Date(ends) <= new Date(starts)) { toast.error("End must be after start"); return; }
    const { error } = await supabase.from("provider_blackouts").insert({
      provider_id: providerId,
      starts_at: new Date(starts).toISOString(),
      ends_at: new Date(ends).toISOString(),
      reason: bDraft.reason.trim() || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Time blocked — patients can no longer book it");
    setBDraft({ ...bDraft, reason: "" });
    load();
  }

  async function removeBlackout(id: string) {
    const { error } = await supabase.from("provider_blackouts").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }

  async function addSlot() {
    if (!providerId) return;
    if (draft.end_time <= draft.start_time) { toast.error("End must be after start"); return; }
    if (draft.slot_minutes < 5) { toast.error("Slot length must be at least 5 minutes"); return; }
    const clash = findOverlap(draft.day_of_week, draft.start_time, draft.end_time);
    if (clash) {
      toast.error(
        `That overlaps your existing ${DAYS[clash.day_of_week]} block ${clash.start_time.slice(0, 5)}–${clash.end_time.slice(0, 5)}. Adjust the times or pause that block first.`,
      );
      return;
    }
    const { error } = await supabase.from("provider_availability").insert({ provider_id: providerId, ...draft });
    if (error) return toast.error(error.message);
    toast.success("Slot added");
    load();
  }
  async function removeSlot(id: string) {
    const { error } = await supabase.from("provider_availability").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }
  async function toggleActive(s: Slot) {
    if (!s.active) {
      const clash = findOverlap(s.day_of_week, s.start_time.slice(0, 5), s.end_time.slice(0, 5), s.id);
      if (clash) {
        return toast.error(
          `Can't reactivate: it would overlap ${clash.start_time.slice(0, 5)}–${clash.end_time.slice(0, 5)} on the same day.`,
        );
      }
    }
    const { error } = await supabase.from("provider_availability").update({ active: !s.active }).eq("id", s.id);
    if (error) return toast.error(error.message);
    load();
  }

  if (loading) return <div className="p-6 text-muted-foreground">Loading…</div>;
  if (!providerId) return (
    <div className="mx-auto max-w-2xl p-8">
      <Card>
        <CardHeader><CardTitle>No provider profile</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Only vetted providers can publish availability. Complete provider onboarding first.
        </CardContent>
      </Card>
    </div>
  );
  if (verificationStatus !== "active") return (
    <div className="mx-auto max-w-2xl p-8">
      <div className="mb-6"><ProviderStatusTimeline userId={user?.id} /></div>
      <Card className="border-amber-400/40 bg-amber-50/60 dark:bg-amber-500/5">
        <CardHeader><CardTitle className="text-amber-900 dark:text-amber-300">Pending admin approval</CardTitle></CardHeader>
        <CardContent className="text-sm text-amber-900/80 dark:text-amber-200/80 space-y-2">
          <p>Your credentials are being reviewed by a D-Coramed super admin. You cannot publish availability or accept bookings until your account is <strong>Active</strong>.</p>
          <p className="text-xs opacity-80">Status: <span className="font-mono uppercase">{verificationStatus ?? "pending"}</span></p>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <ProviderStatusTimeline userId={user?.id} />
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-semibold text-primary">My weekly availability</h1>
      </div>

      {priceSet && <ProviderShareLink providerId={providerId} fullName={providerName} />}

      {!priceSet && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-50/70 dark:bg-amber-500/5 p-4 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <strong>Set your session price to go live.</strong> Patients cannot see or book you until you save a consultation fee of at least ₦500 below — this is also enforced at checkout.
          </div>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Add a recurring block</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-5 items-end">
          <div>
            <Label>Day</Label>
            <Select value={String(draft.day_of_week)} onValueChange={(v) => setDraft({ ...draft, day_of_week: Number(v) })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DAYS.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Start</Label>
            <Input type="time" value={draft.start_time} onChange={(e) => setDraft({ ...draft, start_time: e.target.value })} />
          </div>
          <div>
            <Label>End</Label>
            <Input type="time" value={draft.end_time} onChange={(e) => setDraft({ ...draft, end_time: e.target.value })} />
          </div>
          <div>
            <Label>Slot (min)</Label>
            <Input type="number" min={10} step={5} value={draft.slot_minutes}
                   onChange={(e) => setDraft({ ...draft, slot_minutes: Number(e.target.value) })} />
          </div>
          <Button onClick={addSlot}><Plus className="h-4 w-4" /> Add</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wallet className="h-4 w-4 text-accent" /> Consultation session price
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-[220px_auto] items-end">
          <div>
            <Label>Fee per session (₦)</Label>
            <Input type="number" min={500} step={500} value={feeNgn} onChange={(e) => setFeeNgn(e.target.value)} />
          </div>
          <Button onClick={saveFee} disabled={savingFee}>{savingFee ? "Saving…" : "Save session price"}</Button>
          {priceSet && (
            <p className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs text-accent">
              <CheckCircle2 className="h-3.5 w-3.5" /> Session price published — patients can book at this rate.
            </p>
          )}
          <p className="sm:col-span-2 text-xs text-muted-foreground">
            Patients see this amount in the directory and pay it at checkout. The platform commission is deducted automatically and your share is settled to your verified payout account.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Current schedule</CardTitle></CardHeader>
        <CardContent>
          {slots.length === 0 ? (
            <div className="text-sm text-muted-foreground">No slots yet. Patients cannot book until you add availability.</div>
          ) : (
            <div className="divide-y divide-border">
              {slots.map((s) => (
                <div key={s.id} className="py-3 flex items-center gap-4">
                  <div className="w-14 font-semibold text-primary">{DAYS[s.day_of_week]}</div>
                  <div className="flex-1 text-sm">{s.start_time.slice(0,5)} – {s.end_time.slice(0,5)} · {s.slot_minutes}-min slots</div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{s.active ? "Active" : "Paused"}</span>
                    <Switch checked={s.active} onCheckedChange={() => toggleActive(s)} />
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => removeSlot(s.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Blackout dates & unavailable slots</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-5 items-end">
            <div>
              <Label>Date</Label>
              <Input type="date" value={bDraft.date} onChange={(e) => setBDraft({ ...bDraft, date: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 pb-2">
              <Switch id="allday" checked={bDraft.allDay} onCheckedChange={(v) => setBDraft({ ...bDraft, allDay: v })} />
              <Label htmlFor="allday" className="text-sm">Whole day</Label>
            </div>
            <div>
              <Label>From</Label>
              <Input type="time" disabled={bDraft.allDay} value={bDraft.start} onChange={(e) => setBDraft({ ...bDraft, start: e.target.value })} />
            </div>
            <div>
              <Label>To</Label>
              <Input type="time" disabled={bDraft.allDay} value={bDraft.end} onChange={(e) => setBDraft({ ...bDraft, end: e.target.value })} />
            </div>
            <Button onClick={addBlackout}><Plus className="h-4 w-4" /> Block</Button>
          </div>
          <Input placeholder="Reason (optional, e.g. conference, leave)" value={bDraft.reason} onChange={(e) => setBDraft({ ...bDraft, reason: e.target.value })} />

          {blackouts.length === 0 ? (
            <div className="text-sm text-muted-foreground">No blackout periods. Your weekly hours above apply in full.</div>
          ) : (
            <div className="divide-y divide-border">
              {blackouts.map((b) => (
                <div key={b.id} className="py-3 flex items-center gap-4 text-sm">
                  <div className="flex-1">
                    <div className="font-medium text-primary">
                      {new Date(b.starts_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} – {new Date(b.ends_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    {b.reason && <div className="text-xs text-muted-foreground">{b.reason}</div>}
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => removeBlackout(b.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}