import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, History, Loader2, Trash2, Upload, FileWarning, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { DOCUMENT_TYPES, MAX_UPLOAD_MB, validateUploadFile } from "@/lib/credential-requirements";

type Doc = {
  id: string;
  doc_group_id: string;
  version: number;
  title: string;
  note: string | null;
  file_path: string;
  file_name: string;
  content_type: string | null;
  size_bytes: number | null;
  uploader_role: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

type Group = { groupId: string; current: Doc; history: Doc[] };

const BUCKET = "patient-documents";

/**
 * Versioned document shelf inside the patient's own health record.
 * Re-uploading under an existing document creates a new version; older
 * versions stay visible as history. Removal is a soft delete so the audit
 * trail (who, when) survives — the database blocks hard deletes.
 */
export function PatientDocumentLibrary({ userId, patientId }: { userId: string; patientId: string | null }) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [openHistory, setOpenHistory] = useState<string | null>(null);
  const [targetGroup, setTargetGroup] = useState<Group | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    const { data, error } = await supabase
      .from("patient_documents")
      .select("*")
      .eq("patient_user_id", userId)
      .order("version", { ascending: false });
    if (error) toast.error(error.message);
    setDocs((data as Doc[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [userId]);

  const groups: Group[] = Object.values(
    docs.reduce<Record<string, Doc[]>>((acc, d) => {
      (acc[d.doc_group_id] ||= []).push(d);
      return acc;
    }, {}),
  )
    .map((versions) => {
      const sorted = [...versions].sort((a, b) => b.version - a.version);
      return { groupId: sorted[0].doc_group_id, current: sorted[0], history: sorted.slice(1) };
    })
    .sort((a, b) => (a.current.updated_at < b.current.updated_at ? 1 : -1));

  function beginUpload(group: Group | null) {
    setTargetGroup(group);
    if (!group && !title.trim()) {
      toast.error("Give the document a title first, e.g. “Blood test — Jan 2026”.");
      return;
    }
    inputRef.current?.click();
  }

  async function upload(file: File) {
    const invalid = validateUploadFile(file, DOCUMENT_TYPES, MAX_UPLOAD_MB);
    if (invalid) return toast.error(invalid);
    setBusy(true);
    const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${userId}/${crypto.randomUUID()}.${ext || "bin"}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: "3600", upsert: false, contentType: file.type,
    });
    if (upErr) { setBusy(false); return toast.error(`Upload failed: ${upErr.message}`); }

    const row = targetGroup
      ? {
          doc_group_id: targetGroup.groupId,
          version: targetGroup.current.version + 1,
          title: targetGroup.current.title,
          note: note.trim() || targetGroup.current.note,
        }
      : { version: 1, title: title.trim(), note: note.trim() || null };

    const { error } = await supabase.from("patient_documents").insert({
      ...row,
      patient_user_id: userId,
      patient_id: patientId,
      file_path: `${BUCKET}/${path}`,
      file_name: file.name,
      content_type: file.type || null,
      size_bytes: file.size,
      uploaded_by: userId,
      uploader_role: "patient",
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(targetGroup ? `New version saved (v${targetGroup.current.version + 1}).` : "Document added to your record.");
    setTitle(""); setNote(""); setTargetGroup(null);
    load();
  }

  async function download(doc: Doc) {
    const key = doc.file_path.replace(`${BUCKET}/`, "");
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(key, 120);
    if (error || !data) return toast.error("Could not open that file. Try again in a moment.");
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function remove(doc: Doc) {
    const { error } = await supabase
      .from("patient_documents")
      .update({ deleted_at: new Date().toISOString(), deleted_by: userId })
      .eq("id", doc.id);
    if (error) return toast.error(error.message);
    await supabase.storage.from(BUCKET).remove([doc.file_path.replace(`${BUCKET}/`, "")]);
    toast.success("Removed from your record. The change is timestamped in your history.");
    load();
  }

  return (
    <Card className="glass-panel border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="h-4 w-4 text-accent" /> Document history
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Scans, lab results and referral letters you keep in your record. Every re-upload is saved as a new version with its own timestamp — you can download or remove them at any time, and only providers you have booked can view them.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <input ref={inputRef} type="file" className="hidden" accept="image/*,application/pdf"
               onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />

        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] items-end">
          <div>
            <Label htmlFor="doc-title">Document title</Label>
            <Input id="doc-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chest X-ray report" />
          </div>
          <div>
            <Label htmlFor="doc-note">Note (optional)</Label>
            <Input id="doc-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="e.g. from Lagos Diagnostics" />
          </div>
          <Button onClick={() => beginUpload(null)} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload
          </Button>
        </div>

        {loading ? (
          <div className="text-sm text-muted-foreground">Loading your documents…</div>
        ) : groups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No documents yet. Upload a scan or lab report to keep it with your record.
          </div>
        ) : (
          <div className="space-y-3">
            {groups.map((g) => {
              const removed = !!g.current.deleted_at;
              return (
                <div key={g.groupId} className="rounded-xl border border-border/70 bg-background/40 p-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="flex-1 min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${removed ? "line-through text-muted-foreground" : "text-primary"}`}>{g.current.title}</span>
                        <Badge variant="secondary">v{g.current.version}</Badge>
                        {removed && <Badge variant="outline" className="text-destructive"><FileWarning className="h-3 w-3 mr-1" /> Removed</Badge>}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1 break-all">
                        {g.current.file_name}
                        {g.current.size_bytes ? ` · ${(g.current.size_bytes / 1024).toFixed(0)} KB` : ""}
                        {" · last updated "}{new Date(g.current.updated_at).toLocaleString()}
                      </div>
                      {g.current.note && <div className="text-xs text-muted-foreground mt-1">{g.current.note}</div>}
                    </div>
                    <div className="flex items-center gap-1">
                      {!removed && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => download(g.current)}>
                            <Download className="h-4 w-4" /> Download
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => beginUpload(g)} disabled={busy}>
                            <RotateCcw className="h-4 w-4" /> New version
                          </Button>
                          <Button size="icon" variant="ghost" aria-label={`Remove ${g.current.title}`} onClick={() => remove(g.current)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                      {g.history.length > 0 && (
                        <Button size="sm" variant="ghost" onClick={() => setOpenHistory(openHistory === g.groupId ? null : g.groupId)}>
                          <History className="h-4 w-4" /> {g.history.length} older
                        </Button>
                      )}
                    </div>
                  </div>

                  {openHistory === g.groupId && (
                    <div className="mt-3 border-t border-border/70 pt-3 space-y-2">
                      {g.history.map((h) => (
                        <div key={h.id} className="flex items-center gap-3 text-xs">
                          <Badge variant="outline">v{h.version}</Badge>
                          <span className="flex-1 break-all text-muted-foreground">
                            {h.file_name} · uploaded {new Date(h.created_at).toLocaleString()}
                            {h.deleted_at && ` · removed ${new Date(h.deleted_at).toLocaleString()}`}
                          </span>
                          {!h.deleted_at && (
                            <Button size="sm" variant="ghost" onClick={() => download(h)}>
                              <Download className="h-3.5 w-3.5" /> Download
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}