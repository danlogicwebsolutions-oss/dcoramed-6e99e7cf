import { useMemo, useState } from "react";
import { findTest, type Analyte } from "@/lib/lab-catalog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const NOT_PERFORMED = "Not performed";
const FLAGS = ["Not flagged", "High", "Low", "Abnormal", "Critical", "Indeterminate"] as const;

type ResultRow = { value: string; flag: (typeof FLAGS)[number] };
type ResultState = Record<string, ResultRow>;

function rowKey(test: string, analyte: string) {
  return `${test}::${analyte}`;
}

function toReport(blocks: Array<{ test: string; analytes: Analyte[] }>, values: ResultState) {
  return blocks.map(({ test, analytes }) => {
    const rows = analytes.map((analyte) => {
      const result = values[rowKey(test, analyte.name)] ?? { value: "", flag: "Not flagged" as const };
      const unit = analyte.unit ? ` ${analyte.unit}` : "";
      const reference = analyte.range ? ` | Reference: ${analyte.range}${unit}` : "";
      const flag = result.flag !== "Not flagged" ? ` | Flag: ${result.flag}` : "";
      return `| ${analyte.name} | ${result.value.trim()}${unit}${reference}${flag} |`;
    });
    return `${test}\n| Parameter | Result | Reference interval | Flag |\n| --- | --- | --- | --- |\n${rows.join("\n")}`;
  }).join("\n\n");
}

/** Structured, catalogue-driven result table. Flags are chosen by lab staff, never inferred. */
export function HospitalLabResults({
  tests,
  onChange,
}: {
  tests: string[];
  onChange: (report: string, complete: boolean) => void;
}) {
  const [values, setValues] = useState<ResultState>({});
  const blocks = useMemo(() => tests.map((label) => {
    const found = findTest(label);
    return { test: found?.name ?? label, analytes: found?.analytes?.length ? found.analytes : [{ name: label }] };
  }), [tests]);

  function update(test: string, analyte: Analyte, patch: Partial<ResultRow>) {
    const key = rowKey(test, analyte.name);
    const next = {
      ...values,
      [key]: { value: values[key]?.value ?? "", flag: values[key]?.flag ?? "Not flagged", ...patch },
    } as ResultState;
    setValues(next);
    const complete = blocks.length > 0 && blocks.every((block) => block.analytes.every((item) => {
      const value = next[rowKey(block.test, item.name)]?.value.trim();
      return Boolean(value);
    }));
    onChange(toReport(blocks, next), complete);
  }

  if (!blocks.length) {
    return <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">No tests are attached to this order. Add the ordered test before entering results.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">Structured test parameters</p>
        <Badge variant="outline">{blocks.reduce((count, block) => count + block.analytes.length, 0)} parameters</Badge>
      </div>
      <p className="text-xs leading-relaxed text-slate-600">
        Enter a result for each requested parameter. Reference intervals are catalogue guidance only—verify the laboratory's validated, method-, age- and sex-specific interval before reporting. Flags must be selected by qualified laboratory staff; the system does not interpret results.
      </p>
      <div className="space-y-4">
        {blocks.map((block) => (
          <section key={block.test} className="overflow-hidden rounded-xl border border-slate-200">
            <h3 className="bg-slate-100 px-4 py-3 text-sm font-bold text-slate-900">{block.test}</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr><th className="px-3 py-2 font-semibold">Parameter</th><th className="px-3 py-2 font-semibold">Result</th><th className="px-3 py-2 font-semibold">Unit</th><th className="px-3 py-2 font-semibold">Reference interval</th><th className="px-3 py-2 font-semibold">Flag</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.analytes.map((analyte) => {
                    const key = rowKey(block.test, analyte.name);
                    const current = values[key] ?? { value: "", flag: "Not flagged" as const };
                    return (
                      <tr key={key} className="align-middle">
                        <th scope="row" className="px-3 py-3 font-medium text-slate-900">{analyte.name}</th>
                        <td className="px-3 py-2">
                          {analyte.options?.length ? (
                            <Select value={current.value} onValueChange={(value) => update(block.test, analyte, { value })}>
                              <SelectTrigger aria-label={`${analyte.name} result`} className="h-9 min-w-40"><SelectValue placeholder="Select result" /></SelectTrigger>
                              <SelectContent>
                                {analyte.options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                                <SelectItem value={NOT_PERFORMED}>{NOT_PERFORMED}</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : current.value === NOT_PERFORMED ? (
                            <button type="button" className="rounded-md border px-3 py-2 text-slate-700 hover:bg-slate-50" onClick={() => update(block.test, analyte, { value: "" })}>Not performed · Change</button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Input aria-label={`${analyte.name} result`} inputMode="decimal" value={current.value} onChange={(event) => update(block.test, analyte, { value: event.target.value })} placeholder="Enter measured result" className="h-9 min-w-40" />
                              <button type="button" className="shrink-0 text-[11px] text-slate-600 underline" onClick={() => update(block.test, analyte, { value: NOT_PERFORMED })}>Not performed</button>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{analyte.unit ?? "—"}</td>
                        <td className="px-3 py-2 text-slate-600">{analyte.range ?? "Not specified"}</td>
                        <td className="px-3 py-2">
                          <Select value={current.flag} onValueChange={(flag) => update(block.test, analyte, { flag: flag as ResultRow["flag"] })}>
                            <SelectTrigger aria-label={`${analyte.name} flag`} className="h-9 min-w-32"><SelectValue /></SelectTrigger>
                            <SelectContent>{FLAGS.map((flag) => <SelectItem key={flag} value={flag}>{flag}</SelectItem>)}</SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
