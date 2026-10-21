import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { doctorAiReview } from "@/lib/doctor-ai.functions";
import { useServerFn } from "@tanstack/react-start";
import { useHospitalAiCredits } from "./hospital-ai-credits";

const AI_PREF = "dcoramed-doctor-ai";

/** Browser voice dictation (no server cost). Appends spoken text to a field. */
export function VoiceButton({ onText, label }: { onText: (t: string) => void; label: string }) {
  const [on, setOn] = useState(false);
  const recRef = useRef<any>(null);
  useEffect(() => () => recRef.current?.stop?.(), []);
  const toggle = () => {
    if (on) { recRef.current?.stop(); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast.error("Voice typing is not supported in this browser. Try Chrome or Edge."); return; }
    const rec = new SR();
    rec.lang = "en-NG";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      let t = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript;
      if (t.trim()) onText(t.trim());
    };
    rec.onend = () => setOn(false);
    rec.onerror = () => setOn(false);
    recRef.current = rec;
    rec.start();
    setOn(true);
  };
  return (
    <button type="button" onClick={toggle} aria-label={on ? `Stop voice for ${label}` : `Dictate ${label}`}
      className={`doc-mic ${on ? "doc-mic-on" : ""}`}>
      {on ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
    </button>
  );
}

export function DoctorAiAssist({ hospitalId, buildContext }: { hospitalId: string; buildContext: () => string }) {
  const review = useServerFn(doctorAiReview);
  const { balance, error: balanceError, refresh } = useHospitalAiCredits(hospitalId);
  const request = useRef<{ id: string; notes: string } | null>(null);
  const busyRef = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<string | null>(null);
  useEffect(() => { setEnabled(localStorage.getItem(AI_PREF) === "1"); }, []);
  const toggle = (v: boolean) => { setEnabled(v); localStorage.setItem(AI_PREF, v ? "1" : "0"); if (!v) setOut(null); };
  const run = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true); setOut(null);
    try {
      const notes = buildContext().slice(0, 8000);
      if (!request.current || request.current.notes !== notes) request.current = { id: crypto.randomUUID(), notes };
      const r = await review({ data: { hospitalId, context: notes, requestId: request.current.id } });
      if (r.ok) { setOut(r.text); request.current = null; } else { toast.error(r.error); if (!r.error.includes("processing")) request.current = null; }
    } catch (e) { toast.error(e instanceof Error ? e.message : "AI assistant failed"); }
    finally { busyRef.current = false; setBusy(false); void refresh(); }
  };
  return (
    <div className="doc-ai rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="doc-ai-icon"><Sparkles className="h-4 w-4" /></span>
          <div>
            <p className="text-sm font-semibold">AI clinical assistant <span className="text-xs font-normal opacity-70">(optional)</span></p>
            <p className="text-xs opacity-70">Reviews your notes and suggests differentials, tests and missing details.</p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium">
          <Switch checked={enabled} onCheckedChange={toggle} aria-label="Enable AI assistance" /> {enabled ? "On" : "Off"}
        </label>
      </div>
      {enabled ? (
        <div className="mt-3 space-y-3">
          <p className="text-xs">{balanceError ?? `${balance?.balance ?? "—"} hospital credits available · 0.5 credits per successful review`}</p>
          {balance?.blockedReason && <p role="alert" className="text-xs text-destructive">{balance.blockedReason}</p>}
          <Button size="sm" onClick={run} disabled={busy || !balance || balance.balance < 0.5 || Boolean(balance.blockedReason)} className="doc-ai-btn">
            {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}
            {busy ? "Reviewing…" : "Review this consultation"}
          </Button>
          {balance && balance.balance < 0.5 && <p className="text-xs">Ask your hospital administrator to top up AI credits.</p>}
          {out ? <pre className="doc-ai-out whitespace-pre-wrap rounded-xl p-3 text-xs leading-relaxed">{out}</pre> : null}
        </div>
      ) : null}
    </div>
  );
}
