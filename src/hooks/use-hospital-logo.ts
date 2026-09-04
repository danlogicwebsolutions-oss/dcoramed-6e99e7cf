import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const cache = new Map<string, string>();

/**
 * Resolves a signed URL for a hospital's uploaded logo. Returns null while
 * loading, when no logo has been uploaded, or when the file cannot be read.
 */
export function useHospitalLogo(logoPath: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => (logoPath ? cache.get(logoPath) ?? null : null));

  useEffect(() => {
    let active = true;
    if (!logoPath) {
      setUrl(null);
      return;
    }
    const cached = cache.get(logoPath);
    if (cached) {
      setUrl(cached);
      return;
    }
    void supabase.storage
      .from("hospital-logos")
      .createSignedUrl(logoPath, 60 * 60)
      .then(({ data }) => {
        if (!active || !data?.signedUrl) return;
        cache.set(logoPath, data.signedUrl);
        setUrl(data.signedUrl);
      });
    return () => {
      active = false;
    };
  }, [logoPath]);

  return url;
}

/** Drops a cached signed URL so a freshly uploaded logo shows immediately. */
export function clearHospitalLogoCache(logoPath?: string | null) {
  if (logoPath) cache.delete(logoPath);
  else cache.clear();
}
