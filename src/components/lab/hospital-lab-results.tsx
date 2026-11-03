import { useEffect, useMemo, useState } from "react";
import { findTest, type Analyte } from "@/lib/lab-catalog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const NOT_PERFORMED = "Not performed";
const FLAGS = ["Not flagged", "High", "Low", "Abnormal", "Critical", "Indeterminate"] as const;

type ResultRow = { value: string; flag: (typeof FLAGS)[number] };
type ResultState = Record<string, ResultRow>;
type TestBlock = { test: string; analytes: Analyte[] };

function rowKey(test: string, analyte: string) {
  return `${test}::${analyte}`;
}

function parseInitialReport(blocks: TestBlock[], report: string): ResultState {
  const parsed: ResultState = {};
  for (const line of report.split(/\r?\n/)) {
    const cells = line.split("|").map((cell) => cell.trim());
    if (cells.length < 3 || !line.trim().startsWith("|") || cells[1] === "Parameter" || cells[1].startsWith("---")) continue;
    const analyteName = cells[1];
    const analyte = blocks.flatMap((block) => block.analytes.map((item) => ({ test: block.test, item })))
      .find(({ item }) => item.name === analyteName);
    if (!analyte) continue;
    const key = rowKey(analyte.test, analyteName);
    let value = cells[2] ?? "";
    if (analyte.item.unit && value.endsWith(` ${analyte.item.unit}`)) {
      value = value.slice(0, -analyte.item.unit.length).trim();
    }
    const flagCell = cells[4] ?? "";
    const flagMatch = flagCell.match(/Flag:\s*(.+)/i);
    const candidate = flagMatch?.[1]?.trim() ?? "Not flagged";
    const flag = FLAGS.includes(candidate as (typeof FLAGS)[number]) ? candidate as ResultRow["flag"] : "Not flagged";
    parsed[key] = { value, flag };
  }
  return parsed;
}

function toReport(blocks: TestBlock[], values: ResultState) {
  return blocks.map(({ test, analytes }) => {
    const rows = analytes.map((analyte) => {
      const result = values[rowKey(test, analyte.name)] ?? { value: "", flag: "Not flagged" as const };
      const unit = analyte.unit ? ` ${analyte.unit}` : "";
      const reference = analyte.range ? `Reference: ${analyte.range}${unit}` : "Not specified";
      const flag = result.flag !== "Not flagged" ? result.flag : "Not flagged";
      return `| ${analyte.name} | ${result.value.trim()}${unit} | ${reference} | ${flag} |`;
    });
    return `${test}\n| Parameter | Result | Reference interval | Flag |\n| --- | --- | --- | --- |\n${rows.join("\n")}`;
  }).join("\n\n");
}

function isComplete(blocks: TestBlock[], values: ResultState) {
  return blocks.length > 0 && blocks.every((block) => block.analytes.every((analyte) =>
    Boolean(values[rowKey(block.test, analyte.name)]?.value.trim()),
  ));
}

/** Structured, catalogue-driven result table. Flags are selected by lab staff, never inferred. */
export function HospitalLabResults({
  tests,
  initialReport = "",
  onChange,
}: {
  tests: string[];
  initialReport?: string;
  onChange: (report: string, complete: boolean) => void;
}) {
  const blocks = useMemo(() => tests.map((label) => {
    const found = findTest(label);
    return { test: found?.name ?? label, analytes: found?.analytes?.length ? found.analytes : [{ name: label }] };
  }), [tests]);
  const [values, setValues] = useState<ResultState>(() => parseInitialReport(blocks, initialReport));

  useEffect(() => {
    onChange(toReport(blocks, values), isComplete(blocks, values));
  }, [blocks, onChange, values]);

  function update(test: string, analyte: Analyte, patch: Partial<ResultRow>) {
    const key = rowKey(test, analyte.name);
    setValues((current) => ({
      ...current,
      [key]: { value: current[key]?.value ?? "", flag: current[key]?.flag ?? "Not flagged", ...patch },
    }));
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
