import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";

function escapeLike(term: string) {
  return term.replace(/[%,_]/gu, " ").trim();
}

function useDebounced(value: string, delay = 200) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

type Option = { id: string; primary: string; secondary: string; tag: string };

function ClinicalCombobox({
  value, onSelect, placeholder, emptyLabel, disabled, fetcher,
}: {
  value: string;
  onSelect: (option: Option) => void;
  placeholder: string;
  emptyLabel: string;
  disabled?: boolean;
  fetcher: (term: string) => Promise<Option[]>;
}) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<Option[]>([]);
  const debounced = useDebounced(term);
  const reqId = useRef(0);

  useEffect(() => {
    if (!open) return;
    const current = ++reqId.current;
    setLoading(true);
    fetcher(escapeLike(debounced))
      .then((rows) => { if (reqId.current === current) setOptions(rows); })
      .catch(() => { if (reqId.current === current) setOptions([]); })
      .finally(() => { if (reqId.current === current) setLoading(false); });
  }, [debounced, open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className="w-full justify-between font-normal"
          aria-expanded={open}
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>{value || placeholder}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(30rem,90vw)] p-0">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={placeholder}
            className="h-8 border-0 px-0 shadow-none focus-visible:ring-0"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="max-h-72 overflow-y-auto py-1">
          {options.length === 0 && !loading && (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyLabel}</div>
          )}
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => { onSelect(o); setOpen(false); }}
              className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-accent/10"
            >
              <Check className={cn("mt-0.5 h-4 w-4 shrink-0", value === o.primary ? "opacity-100 text-accent" : "opacity-0")} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{o.primary}</span>
                <span className="block truncate text-xs text-muted-foreground">{o.secondary}</span>
              </span>
              <Badge variant="outline" className="shrink-0 text-[10px]">{o.tag}</Badge>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export type DiagnosisPick = { code: string; title: string; category: string };

export function DiagnosisSearch({
  value, onSelect, disabled,
}: { value: string; onSelect: (d: DiagnosisPick) => void; disabled?: boolean }) {
  const fetcher = useMemo(
    () => async (term: string) => {
      let q = supabase.from("diagnoses").select("id, code, title, category").order("title").limit(40);
      if (term) q = q.or(`title.ilike.%${term}%,code.ilike.%${term}%`);
      const { data } = await q;
      return (data ?? []).map((d) => ({
        id: d.id, primary: d.title, secondary: `ICD-10 ${d.code}`, tag: d.category,
      }));
    },
    [],
  );
  return (
    <ClinicalCombobox
      value={value}
      disabled={disabled}
      placeholder="Search diagnosis or ICD-10 code…"
      emptyLabel="No matching diagnosis"
      fetcher={fetcher}
      onSelect={(o) => onSelect({ code: o.secondary.replace("ICD-10 ", ""), title: o.primary, category: o.tag })}
    />
  );
}

export type MedicationPick = { drugName: string; genericName: string; form: string; category: string };

export function MedicationSearch({
  value, onSelect, disabled,
}: { value: string; onSelect: (m: MedicationPick) => void; disabled?: boolean }) {
  const fetcher = useMemo(
    () => async (term: string) => {
      let q = supabase.from("medications").select("id, drug_name, generic_name, form, category").order("drug_name").limit(40);
      if (term) q = q.or(`drug_name.ilike.%${term}%,generic_name.ilike.%${term}%`);
      const { data } = await q;
      return (data ?? []).map((m) => ({
        id: m.id, primary: m.drug_name, secondary: `${m.generic_name} · ${m.form}`, tag: m.category,
      }));
    },
    [],
  );
  return (
    <ClinicalCombobox
      value={value}
      disabled={disabled}
      placeholder="Search medication…"
      emptyLabel="No matching medication"
      fetcher={fetcher}
      onSelect={(o) => {
        const [generic, form] = o.secondary.split(" · ");
        onSelect({ drugName: o.primary, genericName: generic ?? o.primary, form: form ?? "", category: o.tag });
      }}
    />
  );
}

export const DOSE_UNITS = ["mg", "g", "mcg", "ml", "IU", "drops", "puffs", "tablet(s)", "capsule(s)", "sachet(s)", "spoonful(s)", "application(s)"];

export const FREQUENCIES = [
  "Once daily (OD)", "Twice daily (BID)", "Three times daily (TID)", "Four times daily (QID)",
  "Every 4 hours", "Every 6 hours", "Every 8 hours", "Every 12 hours",
  "At night (NOCTE)", "In the morning (MANE)", "As needed (PRN)", "Stat (single dose)",
  "Weekly", "Alternate days",
];

export const DURATIONS = ["3 days", "5 days", "7 days", "10 days", "14 days", "1 week", "2 weeks", "3 weeks", "1 month", "2 months", "3 months", "6 months", "Ongoing", "Single dose"];

/** Common dose amounts shown in the prescription dose picker (labelled with the selected unit). */
export const DOSE_AMOUNTS = [
  "0.5", "1", "1.25", "2", "2.5", "5", "10", "12.5", "15", "20", "25", "30",
  "40", "50", "75", "100", "150", "200", "250", "300", "400", "500", "600",
  "750", "800", "850", "1000", "1500", "2000",
];

/** Common pack quantities shown in the prescription quantity picker. */
export const QUANTITY_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "10", "14", "20", "21", "24", "28", "30", "35", "42", "50", "56", "60", "84", "90", "100"];
