import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

/** Loads and uploads the signed-in user's profile photo (private avatars bucket, path stored on profiles.avatar_url). */
export function useMyAvatar() {
  const { user } = useAuth();
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle();
    const path = data?.avatar_url;
    if (!path) return setUrl(null);
    if (/^https?:/.test(path)) return setUrl(path);
    const { data: s } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
    setUrl(s?.signedUrl ?? null);
  }, [user]);
  useEffect(() => { void load(); }, [load]);

  const upload = async (file: File) => {
    if (!user) throw new Error("Please sign in again");
    if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
    if (file.size > 5 * 1024 * 1024) throw new Error("Photo must be under 5 MB");
    setBusy(true);
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${user.id}/profile-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      const { error: e2 } = await supabase.from("profiles").update({ avatar_url: path }).eq("id", user.id);
      if (e2) throw e2;
      await load();
    } finally { setBusy(false); }
  };

  return { url, busy, upload };
}
