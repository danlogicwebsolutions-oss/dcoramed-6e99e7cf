import { z } from "zod";
import { DOSE_UNITS, FREQUENCIES, DURATIONS } from "@/components/clinical-search";

export const CONTROLLED_TERMS = [
  "tramadol", "codeine", "diazepam", "fentanyl", "morphine",
  "pentazocine", "oxycodone", "pethidine", "alprazolam", "methadone",
];

/** Realistic upper bounds per unit — blocks fat-finger overdoses at entry time. */
export const DOSE_MAX_BY_UNIT: Record<string, number> = {
  mg: 5000, g: 20, mcg: 10000, ml: 500, IU: 100000,
  drops: 20, puffs: 10, "tablet(s)": 10, "capsule(s)": 10,
  "sachet(s)": 6, "spoonful(s)": 6, "application(s)": 6,
};

export const rxLineSchema = z
  .object({
    drug: z.string().trim().min(2, "Select a medication from the search list"),
    generic: z.string().trim().default(""),
    form: z.string().trim().default(""),
    doseValue: z
      .string()
      .trim()
      .min(1, "Dose amount is required")
      .refine((v) => /^\d+(\.\d{1,3})?$/u.test(v), "Dose must be a number (up to 3 decimals)"),
    doseUnit: z.string().refine((v) => DOSE_UNITS.includes(v), "Choose a valid dose unit"),
    frequency: z.string().refine((v) => FREQUENCIES.includes(v), "Frequency is required"),
    duration: z.string().refine((v) => DURATIONS.includes(v), "Duration is required"),
    notes: z.string().trim().max(240, "Directions must be under 240 characters").default(""),
  })
  .superRefine((line, ctx) => {
    const n = Number(line.doseValue);
    if (!Number.isFinite(n) || n <= 0) {
      ctx.addIssue({ code: "custom", path: ["doseValue"], message: "Dose must be greater than zero" });
      return;
    }
    const max = DOSE_MAX_BY_UNIT[line.doseUnit] ?? 1000;
    if (n > max) {
      ctx.addIssue({ code: "custom", path: ["doseValue"], message: `Dose above the safe limit of ${max} ${line.doseUnit}` });
    }
    const countable = ["tablet(s)", "capsule(s)", "sachet(s)", "puffs", "drops", "application(s)"];
    if (countable.includes(line.doseUnit) && !Number.isInteger(n)) {
      ctx.addIssue({ code: "custom", path: ["doseValue"], message: `${line.doseUnit} must be a whole number` });
    }
    if (line.frequency === "Stat (single dose)" && line.duration !== "Single dose") {
      ctx.addIssue({ code: "custom", path: ["duration"], message: "A stat dose must use the 'Single dose' duration" });
    }
    if (line.duration === "Single dose" && line.frequency !== "Stat (single dose)" && line.frequency !== "As needed (PRN)") {
      ctx.addIssue({ code: "custom", path: ["frequency"], message: "Single-dose courses must be stat or PRN" });
    }
  });

export type RxLine = z.infer<typeof rxLineSchema>;

export const EMPTY_RX_LINE: RxLine = {
  drug: "", generic: "", form: "", doseValue: "", doseUnit: "mg",
  frequency: "", duration: "", notes: "",
};

export function validateRxLine(line: RxLine): Record<string, string> {
  const parsed = rxLineSchema.safeParse(line);
  if (parsed.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function isControlled(line: Pick<RxLine, "drug" | "generic">) {
  const haystack = `${line.drug} ${line.generic}`.toLowerCase();
  return CONTROLLED_TERMS.some((term) => haystack.includes(term));
}

export function doseText(line: Pick<RxLine, "doseValue" | "doseUnit">) {
  return [line.doseValue, line.doseUnit].filter(Boolean).join(" ");
}

export function formatRxLine(line: RxLine) {
  return [line.drug, doseText(line), line.frequency, line.duration].filter(Boolean).join(" — ");
}

export function medicationLabel(line: RxLine) {
  return line.form ? `${line.drug} (${line.form})` : line.drug;
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
