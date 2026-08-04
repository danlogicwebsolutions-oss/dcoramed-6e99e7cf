import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { runTriage, type TriageResult } from "@/lib/triage.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";

type Msg = { role: "user" | "assistant"; content: string };

export function TriageChat({
  onComplete,
}: {
  onComplete?: (r: { summary: string; urgency: string; specialty: string | null; sessionId: string }) => void;
}) {
  const triage = useServerFn(runTriage);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const r = await triage({ data: { messages: next, sessionId: result?.sessionId } });
      setMessages([...next, { role: "assistant", content: r.reply }]);
      setResult(r);
      if (r.done && r.summary) {
        onComplete?.({ summary: r.summary, urgency: r.urgency, specialty: r.suggestedSpecialty, sessionId: r.sessionId });
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Triage is unavailable right now.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => { setOpen(true); void send("I would like help describing my symptoms before booking."); }}
        className="w-full text-left glass-panel rounded-2xl p-4 flex items-center gap-3 hover:border-accent/50 transition"
      >
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <div className="font-semibold text-primary text-sm">Not sure which doctor you need?</div>
          <div className="text-xs text-muted-foreground">Run a quick AI symptom check first — it is not a diagnosis.</div>
        </div>
      </button>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Bot className="h-4 w-4 text-accent" /> AI symptom check
        </div>
        {result && (
          <Badge variant={result.urgency === "emergency" ? "destructive" : "outline"}>{result.urgency}</Badge>
        )}
      </div>

      {result?.urgency === "emergency" && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          These symptoms may need emergency care. Go to the nearest emergency department or call local emergency services now — do not wait for an online consult.
        </div>
      )}

      <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
        {messages.filter((_, i) => i > 0).map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={`inline-block rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
              {m.content}
            </span>
          </div>
        ))}
        {busy && <div className="text-xs text-muted-foreground">Thinking…</div>}
      </div>

      {result?.summary && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs">
          <div className="font-semibold text-accent mb-1">Summary for your doctor</div>
          <p>{result.summary}</p>
          {result.suggestedSpecialty && <p className="mt-1 text-muted-foreground">Suggested specialty: {result.suggestedSpecialty}</p>}
        </div>
      )}

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your symptoms…" disabled={busy} aria-label="Describe your symptoms" />
        <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
      </form>
      <p className="text-[11px] text-muted-foreground">
        This assistant does not diagnose or prescribe. A licensed D-Coramed doctor reviews everything during your consult.
      </p>
    </div>
  );
}
