import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { broadcastToPatients } from "@/lib/hospital-broadcast.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

type Ann = { id: string; message: string; kind: string; audience: string; starts_at: string; ends_at: string | null };

/** Admin: manage news-bar announcements and send one-click messages to every patient. */
export function BroadcastManager({ hospitalId }: { hospitalId: string }) {
  const send = useServerFn(broadcastToPatients);
  const [list, setList] = useState<Ann[]>([]);
  const [f, setF] = useState({ message: "", kind: "notice", audience: "all", starts: "", ends: "" });
  const [b, setB] = useState({ title: "", message: "", sms: true, email: true, inApp: true });
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("hospital_announcements").select("id, message, kind, audience, starts_at, ends_at").eq("hospital_id", hospitalId).order("starts_at", { ascending: false }).limit(30);
    setList((data ?? []) as Ann[]);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);

  async function add() {
    if (!f.message.trim()) return;
    const { error } = await supabase.from("hospital_announcements").insert({
      hospital_id: hospitalId, message: f.message.trim(), kind: f.kind, audience: f.audience,
      starts_at: f.starts ? new Date(f.starts).toISOString() : new Date().toISOString(),
      ends_at: f.ends ? new Date(f.ends).toISOString() : null,
    });
    if (error) return toast.error(error.message);
    setF({ ...f, message: "", starts: "", ends: "" }); toast.success("Added to the news bar"); void load();
  }
  async function remove(id: string) {
    const { error } = await supabase.from("hospital_announcements").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }
  async function broadcast() {
    if (b.title.trim().length < 2 || b.message.trim().length < 2) return toast.error("Add a title and a message");
    if (!confirm("Send this message to every registered patient?")) return;
    setSending(true);
    try {
      const r = await send({ data: { hospitalId, title: b.title, message: b.message, channels: { sms: b.sms, email: b.email, inApp: b.inApp } } });
      toast.success(`Sent to ${r.total} patients — ${r.texted} SMS, ${r.emailed} emails, ${r.notified} in-app. ${(r as any).skippedNoUserId||0} have no login, they see it on news bar.`, { duration: 8000 }); if((r as any).smsErrors?.length) toast.error("SMS issue: "+(r as any).smsErrors.join(", ")); if((r as any).emailErrors?.length) toast.error("Email issue: "+(r as any).emailErrors.join(", "));
      setB({ ...b, title: "", message: "" }); void load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not send"); }
    finally { setSending(false); }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">News bar & patient messages</CardTitle></CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-medium">Add to the scrolling news bar</p>
          <Textarea maxLength={500} placeholder="e.g. Happy birthday Nurse Ada! / Lab closes 4pm on Friday" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <div className="flex flex-wrap gap-2">
            <select aria-label="Type" className="h-9 rounded-md border bg-background px-2 text-sm" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
              <option value="notice">Notice</option><option value="birthday">Birthday</option><option value="update">Update</option><option value="urgent">Urgent</option>
            </select>
            <select aria-label="Who sees it" className="h-9 rounded-md border bg-background px-2 text-sm" value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })}>
              <option value="all">Staff & patients</option><option value="staff">Staff only</option><option value="patients">Patients only</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <div><Label className="text-xs">Starts</Label><Input type="datetime-local" value={f.starts} onChange={(e) => setF({ ...f, starts: e.target.value })} /></div>
            <div><Label className="text-xs">Ends (optional)</Label><Input type="datetime-local" value={f.ends} onChange={(e) => setF({ ...f, ends: e.target.value })} /></div>
          </div>
          <Button size="sm" className="h-9 px-4 font-black bg-purple-800 hover:bg-purple-800 text-white shadow" onClick={() => void add()}>Add announcement</Button>
          <ul className="divide-y text-xs">
            {list.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-2 py-1.5">
                <span><span className="font-medium capitalize">{a.kind}</span> · {a.audience} · {a.message}
                  <span className="block text-muted-foreground">{new Date(a.starts_at).toLocaleString()}{a.ends_at ? ` → ${new Date(a.ends_at).toLocaleString()}` : ""}</span></span>
                <Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Remove announcement" onClick={() => void remove(a.id)}><Trash2 className="h-3 w-3" /></Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Message all patients</p>
          <Input maxLength={120} placeholder="Title, e.g. Free BP check this Saturday" value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} />
          <Textarea maxLength={480} placeholder="Your message" value={b.message} onChange={(e) => setB({ ...b, message: e.target.value })} />
          <div className="flex flex-wrap gap-4 text-sm">
            {(["sms", "email", "inApp"] as const).map((k) => (
              <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={b[k]} onChange={(e) => setB({ ...b, [k]: e.target.checked })} />{k === "sms" ? "Text (SMS)" : k === "email" ? "Email" : "In-app"}</label>
            ))}
          </div>
          <Button size="sm" disabled={sending} className="h-10 px-5 font-black bg-purple-600 hover:bg-purple-800 text-white shadow" onClick={() => void broadcast()}>{sending ? "Sending…" : "📣 Send to all patients"}</Button>
          <p className="text-xs text-muted-foreground">It also appears on patients' news bar for 7 days.</p>
        </div>
      </CardContent>
    </Card>
  );
}
