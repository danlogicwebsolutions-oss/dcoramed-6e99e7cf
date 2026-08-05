import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { DOCUMENT_TYPES, IMAGE_TYPES, MAX_UPLOAD_MB, validateUploadFile } from "@/lib/credential-requirements";

type Props = {
  bucket: "avatars" | "credentials";
  folder?: string;
  label: string;
  accept?: string;
  value?: string;
  /** Restrict to images only (signatures, identity photos). */
  imagesOnly?: boolean;
  hint?: string;
  onChange: (path: string) => void;
  /** Called after a successful upload, e.g. to append an audit entry. */
  onUploaded?: (path: string, fileName: string) => void | Promise<void>;
};

export function FileUpload({
  bucket, folder = "misc", label, accept = "image/*,application/pdf",
  value, imagesOnly, hint, onChange, onUploaded,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  async function pick(file: File) {
    setProblem(null);
    const allowed = imagesOnly ? IMAGE_TYPES : DOCUMENT_TYPES;
    const invalid = validateUploadFile(file, allowed, MAX_UPLOAD_MB);
    if (invalid) {
      setProblem(invalid);
      toast.error(invalid);
      return;
    }
    setBusy(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setBusy(false);
      setProblem("Your session expired. Sign out, sign back in, and upload again.");
      toast.error("Your session expired. Please sign in again before uploading.");
      return;
    }
    const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    // Files live under the owner's user id so the storage access rules can
    // match them to the uploader (and to verification admins) on read.
    const path = `${auth.user.id}/${folder}/${crypto.randomUUID()}.${ext || "bin"}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600", upsert: false, contentType: file.type,
    });
    setBusy(false);
    if (error) {
      const msg = uploadHint(error.message);
      setProblem(msg);
      return toast.error(msg);
    }
    onChange(`${bucket}/${path}`);
    await onUploaded?.(`${bucket}/${path}`, file.name);
    toast.success("File uploaded securely.");
  }

  return (
    <div className="space-y-1.5">
      <div className="text-sm font-medium text-primary">{label}</div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <div className="flex items-center gap-3">
        <input ref={ref} type="file" accept={accept} className="hidden"
               onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
        <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {busy ? "Uploading..." : value ? "Replace file" : "Choose file"}
        </Button>
        {value && (
          <span className="inline-flex items-center gap-1 text-xs text-accent">
            <CheckCircle2 className="h-4 w-4" /> Stored
          </span>
        )}
        <span className="text-[10px] text-muted-foreground">
          {imagesOnly ? "JPG · PNG · WEBP" : "PDF · JPG · PNG · WEBP"} · max {MAX_UPLOAD_MB} MB
        </span>
      </div>
      {problem && (
        <p className="flex items-start gap-1.5 text-xs text-destructive" role="alert">
          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {problem}
        </p>
      )}
      {value && <div className="text-[10px] text-muted-foreground break-all">{value}</div>}
    </div>
  );
}

/**
 * Storage rejections are opaque ("invalid or incompatible schema"). Translate
 * them into something a doctor can actually act on.
 */
function uploadHint(message: string): string {
  const m = message.toLowerCase();
  if (/schema|incompatible/.test(m)) {
    return "Upload blocked by the secure document store. Sign out and back in, then retry — if it repeats, contact support@dcoramed.com quoting “credential upload”.";
  }
  if (/row-level|policy|permission|unauthor|denied/.test(m)) {
    return "You don't have permission to upload here. Make sure you're signed in with your practitioner account, then try again.";
  }
  if (/exceeded|payload|too large/.test(m)) {
    return `That file is too large. Compress it to under ${MAX_UPLOAD_MB} MB and retry.`;
  }
  if (/network|fetch|timeout/.test(m)) {
    return "Network interrupted the upload. Check your connection and try again.";
  }
  if (/already exists|duplicate/.test(m)) {
    return "A file with that name already exists. Rename the file and upload again.";
  }
  return `Upload failed: ${message}`;
}

/** Generate a short-lived signed URL for a stored file (path like `bucket/key`). */
export async function getSignedFileUrl(storedPath: string | null | undefined, expiresIn = 300): Promise<string | null> {
  if (!storedPath) return null;
  const [bucket, ...rest] = storedPath.split("/");
  const key = rest.join("/");
  if (!bucket || !key) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(key, expiresIn);
  if (error) return null;
  return data.signedUrl;
}