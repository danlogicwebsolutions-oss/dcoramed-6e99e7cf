import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MessageCircle, Send, Paperclip, FileText, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

type Attachment = {
  id: string;
  booking_id: string;
  uploader_user_id: string;
  uploader_role: string;
  file_path: string;
  file_name: string;
  content_type: string | null;
  size_bytes: number | null;
  created_at: string;
};

const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Consultation chat + secure file exchange.
 * Messages and files are readable only by the booking's patient, its provider
 * and platform admins — enforced by RLS on `consult_messages`,
 * `consult_attachments` and the private `consult-files` storage bucket.
 */
export function ConsultChat({ bookingId }: { bookingId: string }) {
  const { user, primaryRole } = useAuth();
  const [msgs, setMsgs] = useState<any[]>([]);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadFiles() {
    const { data } = await supabase
      .from("consult_attachments")
      .select("*")
      .eq("booking_id", bookingId)
      .order("created_at");
    setFiles((data as Attachment[]) ?? []);
  }

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("consult_messages").select("*").eq("booking_id", bookingId).order("created_at");
      setMsgs(data ?? []);
      await loadFiles();
    })();
    const channel = supabase.channel(`consult-${bookingId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "consult_messages", filter: `booking_id=eq.${bookingId}` },
        (payload) => setMsgs((m) => [...m, payload.new]))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "consult_attachments", filter: `booking_id=eq.${bookingId}` },
        () => { loadFiles(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length, files.length]);

  async function send() {
    if (!text.trim() || !user) return;
    const body = text.trim();
    setText("");
    const { error } = await supabase.from("consult_messages").insert({
      booking_id: bookingId, sender_user_id: user.id, sender_role: primaryRole ?? "patient", body,
    });
    if (error) toast.error(error.message);
  }

  async function upload(file: File) {
    if (!user) return;
    if (file.size > MAX_BYTES) { toast.error("File must be 15MB or smaller"); return; }
    setUploading(true);
    try {
      const safe = file.name.replace(/[^\w.\-]+/g, "_");
      const path = `${bookingId}/${crypto.randomUUID()}-${safe}`;
      const { error: upErr } = await supabase.storage.from("consult-files").upload(path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });
      if (upErr) throw new Error(upErr.message);

      const { error } = await supabase.from("consult_attachments").insert({
        booking_id: bookingId,
        uploader_user_id: user.id,
        uploader_role: primaryRole ?? "patient",
        file_path: path,
        file_name: file.name,
        content_type: file.type || null,
        size_bytes: file.size,
      });
      if (error) throw new Error(error.message);
      toast.success("File shared securely");
      loadFiles();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function open(att: Attachment) {
    const { data, error } = await supabase.storage.from("consult-files").createSignedUrl(att.file_path, 120);
    if (error || !data) { toast.error("Could not open file"); return; }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="bg-card border border-border rounded-2xl shadow-soft flex flex-col h-96">
      <div className="p-3 border-b border-border font-semibold text-primary flex items-center gap-2">
        <MessageCircle className="h-4 w-4" /> Encrypted chat
        <span className="ml-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          <Lock className="h-3 w-3" /> Patient · doctor only
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {msgs.map((m) => (
          <div key={m.id} className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.sender_user_id === user?.id ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
            <div className="text-[10px] uppercase opacity-70">{m.sender_role}</div>
            {m.body}
          </div>
        ))}

        {files.map((f) => (
          <button
            key={f.id}
            onClick={() => open(f)}
            className={`max-w-[80%] w-fit text-left rounded-lg px-3 py-2 text-sm border border-border flex items-center gap-2 hover:bg-accent/10 transition-colors ${f.uploader_user_id === user?.id ? "ml-auto bg-primary/10" : "bg-secondary"}`}
          >
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">
              <span className="block truncate font-medium">{f.file_name}</span>
              <span className="text-[10px] uppercase opacity-70">
                {f.uploader_role} · {f.size_bytes ? `${Math.round(f.size_bytes / 1024)} KB` : "file"}
              </span>
            </span>
          </button>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="p-2 border-t border-border flex gap-2">
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
        />
        <Button size="icon" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()} aria-label="Attach a file">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
        </Button>
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), send())} />
        <Button size="icon" onClick={send}><Send className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}
