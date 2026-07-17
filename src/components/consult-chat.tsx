import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MessageCircle, Send } from "lucide-react";

export function ConsultChat({ bookingId }: { bookingId: string }) {
  const { user, primaryRole } = useAuth();
  const [msgs, setMsgs] = useState<any[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("consult_messages").select("*").eq("booking_id", bookingId).order("created_at");
      setMsgs(data ?? []);
    })();
    const channel = supabase.channel(`consult-${bookingId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "consult_messages", filter: `booking_id=eq.${bookingId}` },
        (payload) => setMsgs((m) => [...m, payload.new]))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [bookingId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);

  async function send() {
    if (!text.trim() || !user) return;
    const body = text.trim();
    setText("");
    await supabase.from("consult_messages").insert({
      booking_id: bookingId, sender_user_id: user.id, sender_role: primaryRole ?? "patient", body,
    });
  }

  return (
    <div className="bg-card border border-border rounded-2xl shadow-soft flex flex-col h-96">
      <div className="p-3 border-b border-border font-semibold text-primary flex items-center gap-2">
        <MessageCircle className="h-4 w-4" /> Encrypted chat
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {msgs.map((m) => (
          <div key={m.id} className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.sender_user_id === user?.id ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
            <div className="text-[10px] uppercase opacity-70">{m.sender_role}</div>
            {m.body}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="p-2 border-t border-border flex gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), send())} />
        <Button size="icon" onClick={send}><Send className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
