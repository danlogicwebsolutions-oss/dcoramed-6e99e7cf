export type TariffRow = { name: string; amount_kobo: number; category: string };

export function tariffCode(name: string) {
  return `tariff_${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}

function splitLine(line: string) {
  const out: string[] = []; let cur = ""; let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === "," && !q) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/** Parses "name,price[,category]" CSV (header optional). Prices are in naira. */
export function parseTariffCsv(text: string): { rows: TariffRow[]; skipped: number } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const rows = new Map<string, TariffRow>(); let skipped = 0;
  lines.forEach((line, i) => {
    const [name, price, category] = splitLine(line);
    const naira = Number((price ?? "").replace(/[₦,\s]/g, ""));
    if (!name || !Number.isFinite(naira) || naira < 0 || (price ?? "").trim() === "") { if (i > 0) skipped++; return; }
    rows.set(tariffCode(name), { name, amount_kobo: Math.round(naira * 100), category: category?.trim() || "tariff" });
  });
  return { rows: [...rows.values()], skipped };
}
