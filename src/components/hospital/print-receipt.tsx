import { useEffect, useState } from "react";

// PRINTER TYPES - User picks their printer once, we remember it
export type PrinterType = "XP-Q200-80MM" | "THERMAL-58MM" | "THERMAL-80MM" | "A4" | "A5";

export const PRINTERS: { id: PrinterType; label: string; width: string; desc: string }[] = [
  { id: "XP-Q200-80MM", label: "Xprinter XP-Q200 (80mm) — Your Printer", width: "80mm", desc: "Thermal Receipt Printer • USB • ESC/POS • 80mm paper — like in your photo" },
  { id: "THERMAL-80MM", label: "Other Thermal 80mm", width: "80mm", desc: "Any 80mm thermal printer (Epson, Xprinter, etc)" },
  { id: "THERMAL-58MM", label: "Thermal 58mm", width: "58mm", desc: "Small POS printer - 58mm paper" },
  { id: "A4", label: "A4 Printer (Normal)", width: "210mm", desc: "Full A4 sheet - for office / laser printer" },
  { id: "A5", label: "A5 Printer", width: "148mm", desc: "Half A4 sheet" },
];

export function getPrinter(): PrinterType {
  if (typeof window === "undefined") return "XP-Q200-80MM";
  return (localStorage.getItem("dcopramed_printer") as PrinterType) || "XP-Q200-80MM";
}
export function setPrinter(p: PrinterType) {
  localStorage.setItem("dcopramed_printer", p);
}

export function PrinterSelector() {
  const [printer, setP] = useState<PrinterType>(getPrinter());
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold">🖨️ Printer:</span>
      <select
        value={printer}
        onChange={(e) => { const v = e.target.value as PrinterType; setP(v); setPrinter(v); }}
        className="border rounded-lg px-2 py-1.5 text-xs font-bold bg-white"
      >
        {PRINTERS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
      </select>
    </div>
  );
}

// RECEIPT DATA
export type ReceiptItem = { name: string; qty: number; unit_kobo: number; total_kobo: number };
export type ReceiptData = {
  hospitalName: string;
  receiptNo: string;
  date: string;
  patientName: string;
  mrn: string;
  payer: string; // NHIS / HMO / PRIVATE
  hmoName?: string;
  items: ReceiptItem[];
  fullTotalKobo: number;
  patientPaysKobo: number; // 10% for NHIS drugs, 100% for Private, 0 for HMO/NHIS Labs
  nhisCoversKobo: number;
  amountPaidKobo: number;
  paymentMethod: string; // Cash / Transfer / POS
  cashierName?: string;
  note?: string;
};

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

export function PrintReceipt({ data, onClose }: { data: ReceiptData; onClose: () => void }) {
  const [printer] = useState<PrinterType>(getPrinter());
  const isThermal = printer.includes("THERMAL") || printer.includes("Q200");
  const is58 = printer === "THERMAL-58MM";

  useEffect(() => {
    // Auto-open print dialog when receipt opens
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* PRINT CSS - Only receipt prints, not whole page */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #dcopramed-receipt, #dcopramed-receipt * { visibility: visible !important; }
          #dcopramed-receipt { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .no-print { display: none !important; }
          @page { size: ${isThermal ? (is58 ? "58mm auto" : "80mm auto") : printer === "A4" ? "A4" : "A5"}; margin: ${isThermal ? "0" : "10mm"}; }
        }
      `}</style>

      <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4 no-print">
        <div className="bg-white rounded-2xl max-w-[420px] w-full p-4 shadow-xl">
          <div className="flex justify-between items-center mb-2 no-print">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold">🖨️ Printer Settings</span>
              <PrinterSelector />
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="bg-[#0056D2] text-white px-4 py-2 rounded-lg text-xs font-bold">🖨️ Print Again</button>
              <button onClick={onClose} className="border px-3 py-2 rounded-lg text-xs font-bold">Close</button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 text-center no-print mb-2">Preview below is exactly what will print on your {PRINTERS.find(p => p.id === printer)?.label}. For XP-Q200, select it in the print dialog → Paper Size 80mm → Margins: None.</p>

          {/* ===== RECEIPT ===== */}
          <div id="dcopramed-receipt" className="bg-white text-black" style={{ width: isThermal ? (is58 ? "58mm" : "80mm") : "100%", margin: "0 auto", fontFamily: isThermal ? "'Courier New', monospace" : "sans-serif", fontSize: isThermal ? "12px" : "14px", padding: isThermal ? "4px" : "16px" }}>
            <div style={{ textAlign: "center", borderBottom: "1px dashed #000", paddingBottom: "8px" }}>
              <div style={{ fontWeight: "900", fontSize: isThermal ? "16px" : "20px", textTransform: "uppercase" }}>{data.hospitalName}</div>
              <div style={{ fontSize: "11px" }}>PAYMENT RECEIPT</div>
              <div style={{ fontSize: "11px" }}>Receipt No: {data.receiptNo}</div>
              <div style={{ fontSize: "11px" }}>{data.date}</div>
            </div>

            <div style={{ padding: "8px 0", borderBottom: "1px dashed #000", fontSize: "12px" }}>
              <div><b>Patient:</b> {data.patientName}</div>
              <div><b>MRN:</b> {data.mrn}</div>
              <div><b>Payer:</b> {data.payer} {data.hmoName ? `• ${data.hmoName}` : ""}</div>
              <div><b>Method:</b> {data.paymentMethod}</div>
              {data.cashierName && <div><b>Cashier:</b> {data.cashierName}</div>}
            </div>

            <table style={{ width: "100%", fontSize: "12px", borderCollapse: "collapse" }}>
              <thead><tr style={{ borderBottom: "1px dashed #000" }}><th style={{ textAlign: "left" }}>Item</th><th>Qty</th><th style={{ textAlign: "right" }}>Amt</th></tr></thead>
              <tbody>
                {data.items.map((it, i) => (
                  <tr key={i} style={{ borderBottom: "1px dotted #ccc" }}>
                    <td style={{ padding: "3px 0" }}>{it.name}<br /><span style={{ fontSize: "10px" }}>{naira(it.unit_kobo)} each</span></td>
                    <td style={{ textAlign: "center" }}>{it.qty}</td>
                    <td style={{ textAlign: "right" }}>{naira(it.total_kobo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ padding: "8px 0", borderBottom: "1px dashed #000", fontSize: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Full Total:</span><b>{naira(data.fullTotalKobo)}</b></div>
              {data.payer === "NHIS" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>NHIS Covers (90%):</span><span>{naira(data.nhisCoversKobo)}</span></div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span>Patient Co-pay (10%):</span><b>{naira(data.patientPaysKobo)}</b></div>
                </>
              )}
              {data.payer === "PRIVATE" && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Patient Pays (100%):</span><b>{naira(data.patientPaysKobo)}</b></div>}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "900", marginTop: "4px" }}><span>AMOUNT PAID:</span><span>{naira(data.amountPaidKobo)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Balance:</span><span>{naira(Math.max(0, data.patientPaysKobo - data.amountPaidKobo))}</span></div>
            </div>

            {data.note && <div style={{ fontSize: "11px", padding: "6px 0", textAlign: "center" }}>{data.note}</div>}
            <div style={{ textAlign: "center", fontSize: "11px", paddingTop: "8px" }}>
              <div>*** Thank you ***</div>
              <div>Please keep this receipt.</div>
              <div style={{ marginTop: "6px" }}>Powered by DcoRamed</div>
            </div>
            <div style={{ textAlign: "center", marginTop: "10px", fontSize: "10px" }}>_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _</div>
          </div>
        </div>
      </div>
    </>
  );
}
