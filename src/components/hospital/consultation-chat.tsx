import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Stethoscope, User } from "lucide-react";
import { Button } from "@/components/ui/button";

type Kind = "Complaint" | "History" | "Examination" | "Diagnosis" | "Plan";
type Entry = { id: string; who: "doctor" | "patient"; kind: Kind; text: string; at: Date };

const KINDS: Kind[] = ["Complaint", "History", "Examination", "Diagnosis", "Plan"];
const KIND_STYLE: Record<Kind, string> = {
  Complaint: "bg-accent text-accent-foreground",
  History: "bg-secondary text-secondary-foreground",
  Examination: "bg-muted text-foreground",
  Diagnosis: "bg-primary/15 text-primary",
  Plan: "bg-primary text-primary-foreground",
};

export function ConsultationChat({
  patientName,
  resetKey,
  onEntry,
}: {
  patientName: string;
  resetKey: string;
  onEntry: (line: string) => void;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const [who, setWho] = useState<"doctor" | "patient">("patient");
  const [kind, setKind] = useState<Kind>("Complaint");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setEntries([]); setText(""); }, [resetKey]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [entries]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setEntries((e) => [...e, { id: crypto.randomUUID(), who, kind, text: t, at: new Date() }]);
    onEntry(`[${kind}] ${who === "patient" ? "Patient" : "Doctor"}: ${t}`);
    setText("");
  };

  return (
    <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary-foreground/20 grid place-items-center"><Sparkles className="h-4 w-4" /></div>
          <div>
            <p className="text-sm font-bold leading-tight">Consultation Chat</p>
            <p className="text-[11px] opacity-80">with {patientName}</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-[11px]"><span className="h-2 w-2 rounded-full bg-accent animate-pulse" />Live</span>
      </div>

      <div className="h-64 overflow-y-auto p-3 space-y-3 bg-muted/40">
        {entries.length === 0 && (
          <p className="text-xs text-muted-foreground text-center pt-20">Record the conversation — each message is added to the clinical notes.</p>
        )}
        {entries.map((m) => {
          const mine = m.who === "doctor";
          return (
            <div key={m.id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
              <div className={`h-7 w-7 shrink-0 rounded-full grid place-items-center ${mine ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
                {mine ? <Stethoscope className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
              </div>
              <div className={`max-w-[78%] rounded-2xl px-3 py-2 shadow-sm ${mine ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border border-border rounded-tl-sm"}`}>
                <span className={`inline-block text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full mb-1 ${KIND_STYLE[m.kind]}`}>{m.kind}</span>
                <p className="text-sm whitespace-pre-wrap">{m.text}</p>
                <p className="text-[10px] opacity-60 mt-1 text-right">{m.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <div className="p-3 border-t border-border space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-full bg-muted p-0.5">
            {(["patient", "doctor"] as const).map((w) => (
              <button key={w} type="button" onClick={() => setWho(w)} className={`px-3 py-1 text-[11px] font-semibold rounded-full capitalize transition ${who === w ? "bg-card shadow text-foreground" : "text-muted-foreground"}`}>{w}</button>
            ))}
          </div>
          {KINDS.map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={`px-2.5 py-1 text-[11px] rounded-full border transition ${kind === k ? "border-primary bg-primary/10 text-primary font-semibold" : "border-border text-muted-foreground hover:bg-muted"}`}>{k}</button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            rows={1}
            placeholder={`Type ${kind.toLowerCase()}… (Enter to send)`}
            className="flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <Button type="button" size="icon" onClick={send} disabled={!text.trim()} className="rounded-full h-10 w-10"><Send className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}
