/**
 * Spreadsheet-safe CSV cell. Values starting with = + - @ (or tab/CR) are
 * prefixed with a single quote so Excel/Sheets never evaluate them as formulas.
 */
export function csvSafe(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/u.test(s)) s = `'${s}`;
  return `"${s.replace(/"/gu, '""')}"`;
}
