import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ClinicalCodeKind = "diagnosis" | "procedure" | "investigation" | "medication";

export type CodedResult = {
  code: string;
  name: string;
  system: string;
  uri?: string | null;
};

const CATEGORIES: Record<ClinicalCodeKind, string[]> = {
  diagnosis: ["DIAGNOSIS"],
  procedure: ["PROCEDURE"],
  investigation: ["LAB", "IMAGING"],
  medication: ["DRUG"],
};

const SYSTEM: Record<string, string> = {
  DIAGNOSIS: "ICD-10",
  PROCEDURE: "Procedure",
  LAB: "Laboratory",
  IMAGING: "Scan / X-ray",
  DRUG: "Drug",
};

/**
 * Coded clinical lookup (ICD-10 diagnoses plus the hospital master list of
 * procedures, lab tests, scans/X-rays and drugs). Starts after 3 letters.
 */
export const searchClinicalCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { q: string; kind: ClinicalCodeKind }) => ({
    q: String(input.q ?? "").slice(0, 120).trim(),
    kind: (["diagnosis", "procedure", "investigation", "medication"] as const).includes(input.kind) ? input.kind : "diagnosis",
  }))
  .handler(async ({ data, context }): Promise<{ items: CodedResult[]; source: string }> => {
    if (data.q.length < 3) return { items: [], source: "none" };
    const term = data.q.replace(/[%,_()]/gu, " ").trim();
    if (!term) return { items: [], source: "none" };

    const { data: rows } = await context.supabase
      .from("master_medical_items")
      .select("code, name, category")
      .in("category", CATEGORIES[data.kind])
      .or(`name.ilike.%${term}%,code.ilike.%${term}%`)
      .order("name")
      .limit(30);

    const items: CodedResult[] = (rows ?? []).map((r) => ({
      code: r.code, name: r.name, system: SYSTEM[r.category] ?? r.category, uri: null,
    }));
    const source = data.kind === "diagnosis" ? "ICD-10" : "Hospital master list";
    return { items, source: items.length ? source : "none" };
  });
