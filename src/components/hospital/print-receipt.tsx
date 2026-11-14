import { useEffect, useState, useRef } from "react";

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
  payer: string;
  hmoName?: string;
  items: ReceiptItem[];
  fullTotalKobo: number;
  patientPaysKobo: number;
  nhisCoversKobo: number;
  amountPaidKobo: number;
  paymentMethod: string;
  cashierName?: string;
  note?: string;
};

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
// For ESC/POS thermal printer - ₦ sign is not in printer charset, use "N"
const nairaPlain = (k: number) => `N${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
const pad = (s: string, len: number) => s.length >= len ? s.slice(0, len) : s + " ".repeat(len - s.length);

export function PrintReceipt({ data, onClose }: { data: ReceiptData; onClose: () => void }) {
  const [printer] = useState<PrinterType>(getPrinter());
  const [printing, setPrinting] = useState(false);
  const [status, setStatus] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isThermal = printer.includes("THERMAL") || printer.includes("Q200");
  const is58 = printer === "THERMAL-58MM";
  const lineWidth = is58 ? 32 : 42;

  // NO auto window.print() anymore - that was opening the system dialog by itself.
  // User clicks Print, we print. One click = one print.

  // Build ESC/POS receipt text for Xprinter - direct, no dialog
  const buildEscPos = () => {
    const L: string[] = [];
    const center = (t: string) => {
      const p = Math.max(0, Math.floor((lineWidth - t.length) / 2));
      return " ".repeat(p) + t;
    };
    const row = (left: string, right: string) => {
      const space = Math.max(1, lineWidth - left.length - right.length);
      return left + " ".repeat(space) + right;
    };
    L.push("\x1b\x40"); // Init
    L.push("\x1b\x61\x01"); // Center
    L.push(data.hospitalName.toUpperCase() + "\n");
    L.push("PAYMENT RECEIPT\n");
    L.push(`Receipt No: ${data.receiptNo}\n`);
    L.push(`${data.date}\n`);
    L.push("-".repeat(lineWidth) + "\n");
    L.push("\x1b\x61\x00"); // Left
    L.push(`Patient: ${data.patientName}\n`);
    L.push(`MRN: ${data.mrn}\n`);
    L.push(`Payer: ${data.payer}${data.hmoName ? ` - ${data.hmoName}` : ""}\n`);
    L.push(`Method: ${data.paymentMethod}\n`);
    if (data.cashierName) L.push(`Cashier: ${data.cashierName}\n`);
    L.push("-".repeat(lineWidth) + "\n");
    L.push(row("Item", "Amt") + "\n");
    L.push("-".repeat(lineWidth) + "\n");
    for (const it of data.items) {
      L.push(`${it.name}\n`);
      L.push(row(`  ${it.qty} x ${nairaPlain(it.unit_kobo)}`, nairaPlain(it.total_kobo)) + "\n");
    }
    L.push("-".repeat(lineWidth) + "\n");
    L.push(row("Full Total:", nairaPlain(data.fullTotalKobo)) + "\n");
    if (data.payer === "NHIS") {
      L.push(row("NHIS Covers (90%):", nairaPlain(data.nhisCoversKobo)) + "\n");
      L.push(row("Patient Co-pay (10%):", nairaPlain(data.patientPaysKobo)) + "\n");
    }
    if (data.payer === "PRIVATE") L.push(row("Patient Pays (100%):", nairaPlain(data.patientPaysKobo)) + "\n");
    L.push("\x1b\x45\x01"); // Bold on
    L.push(row("AMOUNT PAID:", nairaPlain(data.amountPaidKobo)) + "\n");
    L.push("\x1b\x45\x00");
    L.push(row("Balance:", nairaPlain(Math.max(0, data.patientPaysKobo - data.amountPaidKobo))) + "\n");
    if (data.note) L.push(`\n${data.note}\n`);
    L.push("\n");
    L.push("\x1b\x61\x01");
    L.push("*** Thank you ***\n");
    L.push("Please keep this receipt.\n");
    L.push("Powered by DcoRamed\n");
    L.push("_ ".repeat(16) + "\n");
    L.push("\n\n\n");
    L.push("\x1d\x56\x41\x00"); // Cut
    return L.join("");
  };

  // DIRECT PRINT - No system dialog. Uses Web Serial (Chrome) to talk straight to Xprinter via USB.
  const printDirect = async () => {
    if (!isThermal) { printViaDialog(); return; }
    const nav: any = navigator;
    if (!nav.serial) {
      setStatus("Direct print needs Chrome on Windows. Using system dialog once — then enable Kiosk mode below for no-dialog next time.");
      printViaDialog();
      return;
    }
    setPrinting(true);
    setStatus("Connecting to Xprinter...");
    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 9600 });
      const writer = port.writable.getWriter();
      const bytes = new TextEncoder().encode(buildEscPos());
      await writer.write(bytes);
      writer.releaseLock();
      await port.close();
      setStatus("✅ Printed directly to Xprinter — no system dialog.");
      setTimeout(() => { setStatus(""); onClose(); }, 800);
    } catch (e: any) {
      if (String(e?.message || "").includes("No port selected")) {
        setStatus("Cancelled — pick Xprinter XP-Q200 in the popup. Next time it will remember it.");
      } else {
        setStatus(`Direct print failed (${e?.message || e}). Falling back to system dialog.`);
        printViaDialog();
      }
    } finally { setPrinting(false); }
  };

  // FALLBACK - Prints only the receipt via hidden iframe, NOT the whole page.
  // In normal Chrome this still shows ONE system dialog. In Kiosk mode (--kiosk-printing) it prints with NO dialog.
  const printViaDialog = () => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) { window.print(); return; }
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  };

  const receiptHtml = `
    <html><head><style>
      @page { size: ${isThermal ? (is58 ? "58mm auto" : "80mm auto") : printer === "A4" ? "A4" : "A5"}; margin: ${isThermal ? "0" : "10mm"}; }
      body { margin:0; font-family:'Courier New',monospace; font-size:12px; color:#000; width:${isThermal ? (is58 ? "58mm" : "80mm") : "100%"}; }
      .c{ text-align:center; } .row{ display:flex; justify-content:space-between; } .dash{ border-bottom:1px dashed #000; padding:6px 0; }
    </style></head><body>
      <div class="c dash"><b style="font-size:16px">${data.hospitalName.toUpperCase()}</b><br/>PAYMENT RECEIPT<br/>Receipt No: ${data.receiptNo}<br/>${data.date}</div>
      <div class="dash">Patient: ${data.patientName}<br/>MRN: ${data.mrn}<br/>Payer: ${data.payer} ${data.hmoName ? `• ${data.hmoName}` : ""}<br/>Method: ${data.paymentMethod}<br/>${data.cashierName ? `Cashier: ${data.cashierName}<br/>` : ""}</div>
      <table style="width:100%; font-size:12px"><tr style="border-bottom:1px dashed #000"><th style="text-align:left">Item</th><th>Qty</th><th style="text-align:right">Amt</th></tr>
      ${data.items.map(it => `<tr><td>${it.name}<br/><span style="font-size:10px">${naira(it.unit_kobo)} each</span></td><td style="text-align:center">${it.qty}</td><td style="text-align:right">${naira(it.total_kobo)}</td></tr>`).join("")}</table>
      <div class="dash"><div class="row"><span>Full Total:</span><b>${naira(data.fullTotalKobo)}</b></div>
      ${data.payer === "NHIS" ? `<div class="row"><span>NHIS Covers (90%):</span><span>${naira(data.nhisCoversKobo)}</span></div><div class="row"><span>Patient Co-pay (10%):</span><b>${naira(data.patientPaysKobo)}</b></div>` : ""}
      ${data.payer === "PRIVATE" ? `<div class="row"><span>Patient Pays (100%):</span><b>${naira(data.patientPaysKobo)}</b></div>` : ""}
      <div class="row" style="font-size:14px; font-weight:900; margin-top:4px"><span>AMOUNT PAID:</span><span>${naira(data.amountPaidKobo)}</span></div>
      <div class="row"><span>Balance:</span><span>${naira(Math.max(0, data.patientPaysKobo - data.amountPaidKobo))}</span></div></div>
      ${data.note ? `<div style="font-size:11px; text-align:center; padding:6px 0">${data.note}</div>` : ""}
      <div class="c" style="padding-top:8px">*** Thank you ***<br/>Please keep this receipt.<br/>Powered by DcoRamed</div>
    </body></html>`;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe) {
      const doc = iframe.contentDocument;
      if (doc) { doc.open(); doc.write(receiptHtml); doc.close(); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [printer, data]);

  return (
    <>
      <iframe ref={iframeRef} title="receipt-print" style={{ display: "none" }} />
      <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4">
        <div className="bg-white rounded-2xl max-w-[440px] w-full p-4 shadow-xl">
          <div className="flex justify-between items-start gap-2 mb-2">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold">🖨️ Printer Settings</span>
              <PrinterSelector />
            </div>
            <button onClick={onClose} className="border px-3 py-2 rounded-lg text-xs font-bold shrink-0">Close</button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-[11px] leading-relaxed">
            <b>Direct Print:</b> Click <b>Print Directly to Xprinter</b> → Pick <b>Xprinter XP-Q200</b> once in the USB popup → It prints <b>immediately, no system dialog</b>. Next time Chrome remembers it.
            <div className="mt-1 text-slate-600">For 100% no-dialog every time, also run Chrome with <code className="bg-white px-1 rounded">--kiosk-printing</code> and set Xprinter as Windows Default Printer.</div>
          </div>

          <div className="flex gap-2 mt-3">
            <button disabled={printing} onClick={printDirect} className="flex-[2] bg-[#0056D2] text-white px-4 py-3 rounded-xl text-sm font-black disabled:opacity-50">
              {printing ? "Printing..." : "🖨️ Print Directly to Xprinter"}
            </button>
            <button onClick={printViaDialog} className="flex-1 border px-3 py-3 rounded-xl text-xs font-bold">Print via System Dialog</button>
          </div>
          {status && <p className="text-[11px] text-center mt-2 font-bold text-emerald-700">{status}</p>}
          <p className="text-[11px] text-slate-500 text-center mt-2">Preview below is exactly what will print on {PRINTERS.find(p => p.id === printer)?.label}.</p>

          {/* ===== RECEIPT PREVIEW ===== */}
          <div id="dcopramed-receipt" className="bg-white text-black border rounded-lg mt-2" style={{ width: isThermal ? (is58 ? "58mm" : "80mm") : "100%", margin: "0 auto", fontFamily: isThermal ? "'Courier New', monospace" : "sans-serif", fontSize: isThermal ? "12px" : "14px", padding: isThermal ? "4px" : "16px" }}>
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
