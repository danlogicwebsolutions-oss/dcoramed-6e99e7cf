import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Props = {
  bucket: "avatars" | "credentials";
  folder?: string;
  label: string;
  accept?: string;
  value?: string;
  onChange: (path: string) => void;
};

export function FileUpload({ bucket, folder = "misc", label, accept = "image/*,application/pdf", value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function pick(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      toast.error("File too large — max 8 MB.");
      return;
    }
    setBusy(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setBusy(false);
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
      const msg = /schema|row-level|policy|permission/i.test(error.message)
        ? "Upload was blocked. Please sign out, sign back in and try again."
        : error.message;
      return toast.error(`Upload failed: ${msg}`);
    }
    onChange(`${bucket}/${path}`);
    toast.success("File uploaded securely.");
  }

  return (
    <div className="space-y-1.5">
      <div className="text-sm font-medium text-primary">{label}</div>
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
      </div>
      {value && <div className="text-[10px] text-muted-foreground break-all">{value}</div>}
    </div>
  );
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