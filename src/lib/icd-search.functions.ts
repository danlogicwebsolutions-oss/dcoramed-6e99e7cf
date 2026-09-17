import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ClinicalCodeKind = "diagnosis" | "procedure" | "medication";

export type CodedResult = {
  code: string;
  name: string;
  system: string;
  uri?: string | null;
};

/**
 * Coded clinical lookup for the charting timeline and the drug store.
 * Diagnoses and procedures/investigations use the official WHO ICD-11 MMS API
 * (credentials stay on the server); medications fall back to the in-app
 * clinical drug vocabulary when WHO data is unavailable.
 */
export const searchClinicalCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { q: string; kind: ClinicalCodeKind }) => ({
    q: String(input.q ?? "").slice(0, 120).trim(),
    kind: (["diagnosis", "procedure", "medication"] as const).includes(input.kind) ? input.kind : "diagnosis",
  }))
  .handler(async ({ data, context }): Promise<{ items: CodedResult[]; source: string }> => {
    if (data.q.length < 3) return { items: [], source: "none" };

    if (data.kind !== "medication") {
      const { searchIcd } = await import("./icd-search.server");
      const items = await searchIcd(
        data.kind === "procedure" ? data.q : data.q,
      );
      if (items.length > 0) return { items, source: "WHO ICD-11" };
    }

    // Medication vocabulary (and graceful fallback when WHO is unreachable).
    const term = data.q.replace(/[%,_]/gu, " ").trim();
    const { data: meds } = await context.supabase
      .from("medications")
      .select("id, drug_name, generic_name, form, category")
      .or(`drug_name.ilike.%${term}%,generic_name.ilike.%${term}%`)
      .order("drug_name")
      .limit(25);

    const items: CodedResult[] = (meds ?? []).map((m) => ({
      code: (m.category ?? "RX").toString().slice(0, 12).toUpperCase(),
      name: `${m.drug_name}${m.form ? ` (${m.form})` : ""}${m.generic_name && m.generic_name !== m.drug_name ? ` · ${m.generic_name}` : ""}`,
      system: "Clinical drug list",
      uri: null,
    }));
    return { items, source: items.length ? "Clinical drug list" : "none" };
  });
