import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { PrescriberIdentity } from "@/lib/pdf";

/**
 * Loads the signed-in clinician's identity block for printed documents:
 * legal name, MDCN folio, D-Coramed profile number and the signature image
 * they uploaded during onboarding (fetched through a short-lived signed URL
 * because credential files live in a private bucket).
 */
export function useClinicianIdentity(): PrescriberIdentity {
  const { user } = useAuth();
  const [identity, setIdentity] = useState<PrescriberIdentity>({ name: "Attending doctor" });

  useEffect(() => {
    let cancelled = false;
    if (!user?.id) return;
    (async () => {
      const [{ data: provider }, { data: profile }] = await Promise.all([
        supabase.from("providers").select("full_name, mdcn_folio, signature_url").eq("user_id", user.id).maybeSingle(),
        supabase.from("profiles").select("full_name, profile_number").eq("id", user.id).maybeSingle(),
      ]);
      const next: PrescriberIdentity = {
        name: provider?.full_name ?? profile?.full_name ?? user.email ?? "Attending doctor",
        folio: provider?.mdcn_folio ?? null,
        profileNumber: profile?.profile_number ?? null,
        signatureDataUrl: await signatureDataUrl(provider?.signature_url ?? null),
      };
      if (!cancelled) setIdentity(next);
    })();
    return () => { cancelled = true; };
  }, [user?.id, user?.email]);

  return identity;
}

async function signatureDataUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  try {
    const key = path.startsWith("credentials/") ? path.slice("credentials/".length) : path;
    const { data } = await supabase.storage.from("credentials").createSignedUrl(key, 120);
    if (!data?.signedUrl) return null;
    const blob = await (await fetch(data.signedUrl)).blob();
    return await new Promise<string | null>((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(typeof fr.result === "string" ? fr.result : null);
      fr.onerror = () => resolve(null);
      fr.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}
