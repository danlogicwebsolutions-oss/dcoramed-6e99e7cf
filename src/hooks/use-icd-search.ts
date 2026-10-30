import { useState, useCallback } from "react";

export type IcdResult = {
  code: string;
  title: string;
};

export function useIcdSearch() {
  const [results, setResults] = useState<IcdResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (term: string) => {
    const q = term.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // FREE NLM ICD-10 API - no key needed, CORS allowed, always works
      const res = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(q)}&maxList=20`
      );
      
      if (!res.ok) throw new Error("ICD search failed");
      
      const json = await res.json();
      // json format: [count, codes, extra, display]
      // json[3] = [[code, name], [code, name]...]
      const list: IcdResult[] = (json[3] || []).map((r: any) => ({
        code: r[0],
        title: r[1],
      }));

      setResults(list);
    } catch (e: any) {
      console.error("[ICD] error:", e);
      setError(e.message || "Failed to fetch ICD codes");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return { results, loading, error, search, clear };
}
