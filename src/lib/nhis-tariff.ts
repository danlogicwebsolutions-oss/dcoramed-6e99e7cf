export type NhisTariff = {
  code: string;
  service_name: string;
  category: string;
  nhis_price: number;
  private_price: number;
  is_nhis_covered: boolean;
  dosage_form: string;
  strengths: string;
  presentation: string;
};

export type NhisTariffParseResult = { rows: NhisTariff[]; errors: string[] };

export function nhisPatientDueKobo(
  tariff: Pick<NhisTariff, "nhis_price" | "private_price" | "is_nhis_covered">,
  qty: number,
) {
  const quantity = Math.max(1, Number(qty) || 1);
  const unit = tariff.is_nhis_covered ? Number(tariff.nhis_price) * 0.1 : Number(tariff.private_price);
  return Math.round(unit * 100) * quantity;
}

export function isNhisOnly(payerType?: string | null) {
  return String(payerType || "").toLowerCase() === "nhis";
}

function records(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(cell.trim()); cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some((value) => value !== "")) rows.push(row);
  return rows;
}

const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
function amount(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(/[₦\s]/g, ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
function coveredValue(value: string) {
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "y", "1", "covered"].includes(normalized)) return true;
  if (["false", "no", "n", "0", "uncovered", "not covered"].includes(normalized)) return false;
  return null;
}
function category(value: string, legacy: boolean) {
  const v = value.trim().toLowerCase();
  if (/drug|pharm|medic/.test(v)) return "pharmacy";
  if (/lab/.test(v)) return "lab";
  if (/radio|imag|scan|x-ray|xray/.test(v)) return "radiology";
  if (/consult/.test(v)) return "consultation";
  if (/proced|surg/.test(v)) return "procedure";
  if (/oxygen/.test(v)) return "oxygen";
  return legacy ? "pharmacy" : "other";
}

/**
 * Canonical header: Code,Service Name,Category,NHIS Price,Private Price,Covered,
 * Dosage Form,Strengths,Presentation. The previous seven-column drug format is
 * also accepted; Percentage (%) must be 10 for covered or 0 for uncovered.
 */
export function parseNhisCsv(text: string): NhisTariffParseResult {
  const input = records(text);
  if (input.length < 2) return { rows: [], errors: ["Add a header and at least one tariff row"] };
  const headers = input[0].map(key);
  const legacy = headers.includes("percentage") && headers.includes("drug");
  const errors: string[] = [];
  const rows = new Map<string, NhisTariff>();

  input.slice(1).forEach((cols, index) => {
    const line = index + 2;
    const get = (...names: string[]) => {
      const position = headers.findIndex((header) => names.includes(header));
      return position >= 0 ? (cols[position] ?? "").trim() : "";
    };
    const code = get("code", "servicecode", "tariffcode").toUpperCase();
    const name = get("servicename", "service", "drug", "itemname", "name");
    const strengths = get("strengths", "strength");
    const dosageForm = get("dosageform", "form");
    const nhisPrice = amount(get("nhisprice", "price", "tariffprice"));
    const privatePrice = amount(get("privateprice", "privatetariffprice")) ?? nhisPrice;
    const percentageRaw = get("percentage", "copay", "copaypercent");
    const coveredRaw = get("covered", "nhiscovered", "isnhiscovered");
    let covered = coveredRaw ? coveredValue(coveredRaw) : legacy ? null : true;

    if (!code || !name) { errors.push(`Row ${line}: code and service name are required`); return; }
    if (nhisPrice === null || privatePrice === null) { errors.push(`Row ${line}: enter valid NHIS and private prices`); return; }
    if (legacy) {
      const percentage = Number(percentageRaw);
      if (!Number.isFinite(percentage) || (percentage !== 0 && percentage !== 10)) {
        errors.push(`Row ${line}: covered NHIS items use 10%; uncovered items use 0%`); return;
      }
      const percentageCovered = percentage === 10;
      if (covered !== null && covered !== percentageCovered) {
        errors.push(`Row ${line}: Covered and Percentage (%) disagree`); return;
      }
      covered = percentageCovered;
    }
    if (covered === null) { errors.push(`Row ${line}: Covered must be true or false`); return; }

    rows.set(code, {
      code,
      service_name: [name, strengths, dosageForm].filter(Boolean).join(" "),
      category: category(get("category"), legacy),
      nhis_price: nhisPrice,
      private_price: privatePrice,
      is_nhis_covered: covered,
      dosage_form: dosageForm,
      strengths,
      presentation: get("presentation"),
    });
  });

  if (errors.length) return { rows: [], errors };
  if (!rows.size) return { rows: [], errors: ["No valid NHIS tariff rows found"] };
  return { rows: [...rows.values()], errors: [] };
}
