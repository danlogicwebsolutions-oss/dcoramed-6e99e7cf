import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { searchClinicalCodes, type ClinicalCodeKind, type CodedResult } from "@/lib/icd-search.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type CodedEntryKind = "diagnosis" | "procedure" | "investigation" | "medication";

export type CodedEntry = {
  kind: CodedEntryKind;
  code: string;
  name: string;
  system: string;
  at: string;
};

const TABS: Array<{ key: CodedEntryKind; label: string; lookup: ClinicalCodeKind }> = [
  { key: "diagnosis", label: "Diagnosis", lookup: "diagnosis" },
  { key: "procedure", label: "Procedure", lookup: "procedure" },
  { key: "investigation", label: "Investigation", lookup: "investigation" },
  { key: "medication", label: "Medication", lookup: "medication" },
];

/** Debounced ICD-10 / drug-list lookup shared by the chart and the drug store. */
function useCodeSearch(term: string, kind: ClinicalCodeKind) {
  const run = useServerFn(searchClinicalCodes);
  const [items, setItems] = useState<CodedResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("");
  const reqId = useRef(0);

  useEffect(() => {
    const q = term.trim();
    const current = ++reqId.current;
    if (q.length < 3) { setItems([]); setSource(""); setLoading(false); return; }
    setItems([]);
    setLoading(true);
    const timer = setTimeout(() => {
      run({ data: { q, kind } })
        .then((res) => { if (reqId.current === current) { setItems(res.items); setSource(res.source); } })
        .catch(() => { if (reqId.current === current) { setItems([]); setSource(""); } })
        .finally(() => { if (reqId.current === current) setLoading(false); });
    }, 300);
    return () => clearTimeout(timer);
  }, [term, kind, run]);

  return { items, loading, source };
}

function ResultList({
  items, loading, source, term, onPick,
}: { items: CodedResult[]; loading: boolean; source: string; term: string; onPick: (r: CodedResult) => void }) {
  if (term.trim().length < 3) return null;
  return (
    <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border">
      {loading && items.length === 0 ? (
        <p className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Searching…
        </p>
      ) : items.length === 0 ? (
        <p className="px-3 py-4 text-sm text-muted-foreground">No match found for “{term.trim()}”.</p>
      ) : (
        <ul className="divide-y">
          {items.map((r, i) => (
            <li key={`${r.code}-${i}`}>
              <Button
                type="button"
                onClick={() => onPick(r)}
                variant="ghost"
                className="flex h-auto w-full items-start gap-2 whitespace-normal px-3 py-2 text-left text-sm"
              >
                <Badge className="shrink-0 font-mono text-[11px] font-bold">{r.code}</Badge>
                <span className="min-w-0 flex-1">
                  <span className="block">{r.name}</span>
                  <span className="block text-xs text-muted-foreground">{r.system}</span>
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {source ? <p className="border-t px-3 py-1 text-[11px] text-muted-foreground">Source: {source}</p> : null}
    </div>
  );
}

/** Multi-select coded entry used inside the doctor's charting timeline. */
export function ClinicalCodingSelector({
  value, onChange, disabled,
}: { value: CodedEntry[]; onChange: (next: CodedEntry[]) => void; disabled?: boolean }) {
  const [tab, setTab] = useState<CodedEntryKind>("diagnosis");
  const [term, setTerm] = useState("");
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];
  const { items, loading, source } = useCodeSearch(term, active.lookup);

  function pick(r: CodedResult) {
    const entry: CodedEntry = { kind: tab, code: r.code, name: r.name, system: r.system, at: new Date().toISOString() };
    if (value.some((v) => v.kind === entry.kind && v.code === entry.code && v.name === entry.name)) { setTerm(""); return; }
    onChange([...value, entry]);
    setTerm("");
  }

  return (
    <div className="rounded-lg border p-3">
      <p className="text-sm font-semibold">Clinical coding</p>
      <p className="text-xs text-muted-foreground">
        Type 3 letters to search ICD-10 diagnoses, procedures, lab tests and scans, and the drug list.
      </p>

      <div className="mt-3 flex flex-wrap gap-1" role="tablist" aria-label="Coding entry mode">
        {TABS.map((t) => (
          <Button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            size="sm"
            variant={tab === t.key ? "default" : "outline"}
            disabled={disabled}
            onClick={() => { setTab(t.key); setTerm(""); }}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-md border px-3">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <Input
          value={term}
          disabled={disabled}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={`Type at least 3 letters to search ${active.label.toLowerCase()}…`}
          className="border-0 px-0 shadow-none focus-visible:ring-0"
          aria-label={`Search ${active.label}`}
        />
        {loading ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
      </div>

      <ResultList items={items} loading={loading} source={source} term={term} onPick={pick} />

      {value.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((v, i) => (
            <li key={`${v.kind}-${v.code}-${i}`}>
              <span className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1 text-xs",
                v.kind === "diagnosis" && "border-primary/40 bg-primary/10",
                v.kind === "medication" && "border-emerald-500/40 bg-emerald-500/10",
              )}>
                <span className="font-mono font-bold">{v.code}</span>
                <span className="max-w-[18rem] truncate">{v.name}</span>
                <span className="text-muted-foreground capitalize">{v.kind}</span>
                <button
                  type="button"
                  aria-label={`Remove ${v.name}`}
                  disabled={disabled}
                  onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                  className="rounded-full p-0.5 hover:bg-secondary"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Single coded item picker — used by the administrator when pricing stock and services. */
export function CodeLookupField({
  label = "Official code", value, onPick, kind = "diagnosis", disabled,
}: {
  label?: string;
  value: { code: string; name: string } | null;
  onPick: (picked: { code: string; name: string } | null) => void;
  kind?: ClinicalCodeKind;
  disabled?: boolean;
}) {
  const [term, setTerm] = useState("");
  const { items, loading, source } = useCodeSearch(term, kind);

  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      {value ? (
        <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
          <Badge className="font-mono text-[11px] font-bold">{value.code}</Badge>
          <span className="min-w-0 flex-1 truncate">{value.name}</span>
          <button type="button" aria-label="Clear code" onClick={() => onPick(null)} className="rounded p-0.5 hover:bg-secondary">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <Input
            value={term}
            disabled={disabled}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search official code…"
          />
          <ResultList
            items={items}
            loading={loading}
            source={source}
            term={term}
            onPick={(r) => { onPick({ code: r.code, name: r.name }); setTerm(""); }}
          />
        </>
      )}
    </div>
  );
}
