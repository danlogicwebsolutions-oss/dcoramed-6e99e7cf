import { jsPDF } from "jspdf";

export type AuditRow = {
  id: string;
  provider_id: string;
  actor_user_id: string | null;
  action: string;
  note: string | null;
  previous_status: string | null;
  new_status: string | null;
  paystack_subaccount_code: string | null;
  created_at: string;
};

const COLUMNS = [
  "created_at", "provider_id", "action", "previous_status", "new_status",
  "actor_user_id", "paystack_subaccount_code", "note",
] as const;

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAuditCsv(rows: AuditRow[], scope: string) {
  const body = rows.map((r) => COLUMNS.map((c) => csvCell((r as any)[c])).join(",")).join("\n");
  const csv = `${COLUMNS.join(",")}\n${body}\n`;
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `dcoramed-verification-audit-${scope}.csv`);
}

export function exportAuditPdf(rows: AuditRow[], scope: string, providerLabel?: string) {
  const doc = new jsPDF();
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text("D-CORAMED", 12, 12);
  doc.setFontSize(9);
  doc.text("Provider verification audit trail", 12, 18);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(11);
  doc.text(providerLabel ? `Provider: ${providerLabel}` : "Scope: all providers", 12, 34);
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(`Range: ${scope}`, 12, 40);
  doc.text(`Generated: ${new Date().toLocaleString()} · ${rows.length} entr${rows.length === 1 ? "y" : "ies"}`, 12, 45);
  doc.setDrawColor(20, 184, 166);
  doc.line(12, 48, 198, 48);

  let y = 56;
  doc.setFontSize(8);
  for (const r of rows) {
    if (y > 272) { doc.addPage(); y = 20; }
    doc.setTextColor(15, 23, 42);
    doc.text(`${new Date(r.created_at).toLocaleString()} · ${r.action.toUpperCase()}`, 12, y);
    y += 4;
    doc.setTextColor(90, 90, 90);
    const meta = [
      `provider: ${r.provider_id}`,
      `actor: ${r.actor_user_id ?? "system"}`,
      r.previous_status || r.new_status ? `status: ${r.previous_status ?? "—"} → ${r.new_status ?? "—"}` : "",
      r.paystack_subaccount_code ? `subaccount: ${r.paystack_subaccount_code}` : "",
    ].filter(Boolean).join("  |  ");
    for (const line of doc.splitTextToSize(meta, 186)) { doc.text(line, 12, y); y += 4; }
    if (r.note) {
      for (const line of doc.splitTextToSize(`note: ${r.note}`, 186)) { doc.text(line, 12, y); y += 4; }
    }
    y += 3;
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    doc.text("Immutable NDPA-compliant audit export · D-Coramed / Dan Logic Web Solutions", 12, 290);
    doc.text(`Page ${i} / ${pages}`, 180, 290);
  }
  doc.save(`dcoramed-verification-audit-${scope}.pdf`);
}