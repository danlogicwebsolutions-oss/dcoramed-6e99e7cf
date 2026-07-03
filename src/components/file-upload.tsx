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
    const ext = file.name.split(".").pop() ?? "bin";
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600", upsert: false, contentType: file.type,
    });
    setBusy(false);
    if (error) return toast.error(`Upload failed: ${error.message}`);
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