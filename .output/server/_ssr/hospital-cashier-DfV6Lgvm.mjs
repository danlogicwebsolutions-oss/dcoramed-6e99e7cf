import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { F as Smartphone, J as Search, Mn as CreditCard, ct as Printer, nt as RefreshCw, s as Wallet, yr as Banknote } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-cashier-DfV6Lgvm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function recordCashierPayment(hospitalId, invoiceId, amountKobo, method) {
	return supabase.rpc("hms_record_invoice_collection", {
		_hospital_id: hospitalId,
		_invoice_id: invoiceId,
		_amount_kobo: amountKobo,
		_method: method
	});
}
var PRINTERS = [
	{
		id: "XP-Q200-80MM",
		label: "Xprinter XP-Q200 (80mm) — Your Printer",
		width: "80mm",
		desc: "Thermal Receipt Printer • USB • ESC/POS • 80mm paper — like in your photo"
	},
	{
		id: "THERMAL-80MM",
		label: "Other Thermal 80mm",
		width: "80mm",
		desc: "Any 80mm thermal printer (Epson, Xprinter, etc)"
	},
	{
		id: "THERMAL-58MM",
		label: "Thermal 58mm",
		width: "58mm",
		desc: "Small POS printer - 58mm paper"
	},
	{
		id: "A4",
		label: "A4 Printer (Normal)",
		width: "210mm",
		desc: "Full A4 sheet - for office / laser printer"
	},
	{
		id: "A5",
		label: "A5 Printer",
		width: "148mm",
		desc: "Half A4 sheet"
	}
];
function getPrinter() {
	if (typeof window === "undefined") return "XP-Q200-80MM";
	return localStorage.getItem("dcopramed_printer") || "XP-Q200-80MM";
}
function setPrinter(p) {
	localStorage.setItem("dcopramed_printer", p);
}
function PrinterSelector() {
	const [printer, setP] = (0, import_react.useState)(getPrinter());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-bold",
			children: "🖨️ Printer:"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			value: printer,
			onChange: (e) => {
				const v = e.target.value;
				setP(v);
				setPrinter(v);
			},
			className: "border rounded-lg px-2 py-1.5 text-xs font-bold bg-white",
			children: PRINTERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: p.id,
				children: p.label
			}, p.id))
		})]
	});
}
var naira$1 = (k) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
var nairaPlain = (k) => `N${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function PrintReceipt({ data, onClose }) {
	const [printer] = (0, import_react.useState)(getPrinter());
	const [printing, setPrinting] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)("");
	const iframeRef = (0, import_react.useRef)(null);
	const isThermal = printer.includes("THERMAL") || printer.includes("Q200");
	const is58 = printer === "THERMAL-58MM";
	const lineWidth = is58 ? 32 : 42;
	const buildEscPos = () => {
		const L = [];
		const row = (left, right) => {
			const space = Math.max(1, lineWidth - left.length - right.length);
			return left + " ".repeat(space) + right;
		};
		L.push("\x1B@");
		L.push("\x1Ba");
		L.push(data.hospitalName.toUpperCase() + "\n");
		L.push("PAYMENT RECEIPT\n");
		L.push(`Receipt No: ${data.receiptNo}\n`);
		L.push(`${data.date}\n`);
		L.push("-".repeat(lineWidth) + "\n");
		L.push("\x1Ba\0");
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
		L.push("\x1BE");
		L.push(row("AMOUNT PAID:", nairaPlain(data.amountPaidKobo)) + "\n");
		L.push("\x1BE\0");
		L.push(row("Balance:", nairaPlain(Math.max(0, data.patientPaysKobo - data.amountPaidKobo))) + "\n");
		if (data.note) L.push(`\n${data.note}\n`);
		L.push("\n");
		L.push("\x1Ba");
		L.push("*** Thank you ***\n");
		L.push("Please keep this receipt.\n");
		L.push("Powered by DcoRamed\n");
		L.push("_ ".repeat(16) + "\n");
		L.push("\n\n\n");
		L.push("VA\0");
		return L.join("");
	};
	const printDirect = async () => {
		if (!isThermal) {
			printViaDialog();
			return;
		}
		const nav = navigator;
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
			setTimeout(() => {
				setStatus("");
				onClose();
			}, 800);
		} catch (e) {
			if (String(e?.message || "").includes("No port selected")) setStatus("Cancelled — pick Xprinter XP-Q200 in the popup. Next time it will remember it.");
			else {
				setStatus(`Direct print failed (${e?.message || e}). Falling back to system dialog.`);
				printViaDialog();
			}
		} finally {
			setPrinting(false);
		}
	};
	const printViaDialog = () => {
		const iframe = iframeRef.current;
		if (!iframe || !iframe.contentWindow) {
			window.print();
			return;
		}
		iframe.contentWindow.focus();
		iframe.contentWindow.print();
	};
	const receiptHtml = `
    <html><head><style>
      @page { size: ${isThermal ? is58 ? "58mm auto" : "80mm auto" : printer === "A4" ? "A4" : "A5"}; margin: ${isThermal ? "0" : "10mm"}; }
      body { margin:0; font-family:'Courier New',monospace; font-size:12px; color:#000; width:${isThermal ? is58 ? "58mm" : "80mm" : "100%"}; }
      .c{ text-align:center; } .row{ display:flex; justify-content:space-between; } .dash{ border-bottom:1px dashed #000; padding:6px 0; }
    </style></head><body>
      <div class="c dash"><b style="font-size:16px">${data.hospitalName.toUpperCase()}</b><br/>PAYMENT RECEIPT<br/>Receipt No: ${data.receiptNo}<br/>${data.date}</div>
      <div class="dash">Patient: ${data.patientName}<br/>MRN: ${data.mrn}<br/>Payer: ${data.payer} ${data.hmoName ? `• ${data.hmoName}` : ""}<br/>Method: ${data.paymentMethod}<br/>${data.cashierName ? `Cashier: ${data.cashierName}<br/>` : ""}</div>
      <table style="width:100%; font-size:12px"><tr style="border-bottom:1px dashed #000"><th style="text-align:left">Item</th><th>Qty</th><th style="text-align:right">Amt</th></tr>
      ${data.items.map((it) => `<tr><td>${it.name}<br/><span style="font-size:10px">${naira$1(it.unit_kobo)} each</span></td><td style="text-align:center">${it.qty}</td><td style="text-align:right">${naira$1(it.total_kobo)}</td></tr>`).join("")}</table>
      <div class="dash"><div class="row"><span>Full Total:</span><b>${naira$1(data.fullTotalKobo)}</b></div>
      ${data.payer === "NHIS" ? `<div class="row"><span>NHIS Covers (90%):</span><span>${naira$1(data.nhisCoversKobo)}</span></div><div class="row"><span>Patient Co-pay (10%):</span><b>${naira$1(data.patientPaysKobo)}</b></div>` : ""}
      ${data.payer === "PRIVATE" ? `<div class="row"><span>Patient Pays (100%):</span><b>${naira$1(data.patientPaysKobo)}</b></div>` : ""}
      <div class="row" style="font-size:14px; font-weight:900; margin-top:4px"><span>AMOUNT PAID:</span><span>${naira$1(data.amountPaidKobo)}</span></div>
      <div class="row"><span>Balance:</span><span>${naira$1(Math.max(0, data.patientPaysKobo - data.amountPaidKobo))}</span></div></div>
      ${data.note ? `<div style="font-size:11px; text-align:center; padding:6px 0">${data.note}</div>` : ""}
      <div class="c" style="padding-top:8px">*** Thank you ***<br/>Please keep this receipt.<br/>Powered by DcoRamed</div>
    </body></html>`;
	(0, import_react.useEffect)(() => {
		const iframe = iframeRef.current;
		if (iframe) {
			const doc = iframe.contentDocument;
			if (doc) {
				doc.open();
				doc.write(receiptHtml);
				doc.close();
			}
		}
	}, [printer, data]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
		ref: iframeRef,
		title: "receipt-print",
		style: { display: "none" }
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-2xl max-w-[440px] w-full p-4 shadow-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between items-start gap-2 mb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold",
							children: "🖨️ Printer Settings"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrinterSelector, {})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "border px-3 py-2 rounded-lg text-xs font-bold shrink-0",
						children: "Close"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-[11px] leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Direct Print:" }),
						" Click ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Print Directly to Xprinter" }),
						" → Pick ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Xprinter XP-Q200" }),
						" once in the USB popup → It prints ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "immediately, no system dialog" }),
						". Next time Chrome remembers it.",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 text-slate-600",
							children: [
								"For 100% no-dialog every time, also run Chrome with ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "bg-white px-1 rounded",
									children: "--kiosk-printing"
								}),
								" and set Xprinter as Windows Default Printer."
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: printing,
						onClick: printDirect,
						className: "flex-[2] bg-[#0056D2] text-white px-4 py-3 rounded-xl text-sm font-black disabled:opacity-50",
						children: printing ? "Printing..." : "🖨️ Print Directly to Xprinter"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: printViaDialog,
						className: "flex-1 border px-3 py-3 rounded-xl text-xs font-bold",
						children: "Print via System Dialog"
					})]
				}),
				status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-center mt-2 font-bold text-emerald-700",
					children: status
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-slate-500 text-center mt-2",
					children: [
						"Preview below is exactly what will print on ",
						PRINTERS.find((p) => p.id === printer)?.label,
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					id: "dcopramed-receipt",
					className: "bg-white text-black border rounded-lg mt-2",
					style: {
						width: isThermal ? is58 ? "58mm" : "80mm" : "100%",
						margin: "0 auto",
						fontFamily: isThermal ? "'Courier New', monospace" : "sans-serif",
						fontSize: isThermal ? "12px" : "14px",
						padding: isThermal ? "4px" : "16px"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: {
								textAlign: "center",
								borderBottom: "1px dashed #000",
								paddingBottom: "8px"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: {
										fontWeight: "900",
										fontSize: isThermal ? "16px" : "20px",
										textTransform: "uppercase"
									},
									children: data.hospitalName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: { fontSize: "11px" },
									children: "PAYMENT RECEIPT"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: { fontSize: "11px" },
									children: ["Receipt No: ", data.receiptNo]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: { fontSize: "11px" },
									children: data.date
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: {
								padding: "8px 0",
								borderBottom: "1px dashed #000",
								fontSize: "12px"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Patient:" }),
									" ",
									data.patientName
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "MRN:" }),
									" ",
									data.mrn
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Payer:" }),
									" ",
									data.payer,
									" ",
									data.hmoName ? `• ${data.hmoName}` : ""
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Method:" }),
									" ",
									data.paymentMethod
								] }),
								data.cashierName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Cashier:" }),
									" ",
									data.cashierName
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							style: {
								width: "100%",
								fontSize: "12px",
								borderCollapse: "collapse"
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								style: { borderBottom: "1px dashed #000" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										style: { textAlign: "left" },
										children: "Item"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Qty" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										style: { textAlign: "right" },
										children: "Amt"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								style: { borderBottom: "1px dotted #ccc" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										style: { padding: "3px 0" },
										children: [
											it.name,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												style: { fontSize: "10px" },
												children: [naira$1(it.unit_kobo), " each"]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										style: { textAlign: "center" },
										children: it.qty
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										style: { textAlign: "right" },
										children: naira$1(it.total_kobo)
									})
								]
							}, i)) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: {
								padding: "8px 0",
								borderBottom: "1px dashed #000",
								fontSize: "12px"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Total:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira$1(data.fullTotalKobo) })]
								}),
								data.payer === "NHIS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NHIS Covers (90%):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira$1(data.nhisCoversKobo) })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Patient Co-pay (10%):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira$1(data.patientPaysKobo) })]
								})] }),
								data.payer === "PRIVATE" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Patient Pays (100%):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira$1(data.patientPaysKobo) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between",
										fontSize: "14px",
										fontWeight: "900",
										marginTop: "4px"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AMOUNT PAID:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira$1(data.amountPaidKobo) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										justifyContent: "space-between"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Balance:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: naira$1(Math.max(0, data.patientPaysKobo - data.amountPaidKobo)) })]
								})
							]
						}),
						data.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								fontSize: "11px",
								padding: "6px 0",
								textAlign: "center"
							},
							children: data.note
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: {
								textAlign: "center",
								fontSize: "11px",
								paddingTop: "8px"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "*** Thank you ***" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Please keep this receipt." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: { marginTop: "6px" },
									children: "Powered by DcoRamed"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								textAlign: "center",
								marginTop: "10px",
								fontSize: "10px"
							},
							children: "_ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _"
						})
					]
				})
			]
		})
	})] });
}
var naira = (k) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
var BLUE = "#0056D2";
var TEAL = "#00A69C";
var INK = "#0F172A";
var MUTED = "#475569";
var EMERALD = "#059669";
var AMBER = "#D97706";
var BORDER = "#CBD5E1";
function grad(from, to) {
	return {
		backgroundColor: from,
		backgroundImage: "linear-gradient(90deg," + from + "," + to + ")",
		WebkitBackgroundImage: "-webkit-linear-gradient(90deg," + from + "," + to + ")",
		color: "#FFFFFF",
		border: "0px solid " + from
	};
}
var BLUE_SOLID = grad(BLUE, "#2563EB");
var TEAL_SOLID = grad(TEAL, "#059669");
var EMERALD_SOLID = grad(EMERALD, "#059669");
grad(AMBER, "#F59E0B");
var PAGE_BG = {
	backgroundColor: "#EEF4FF",
	backgroundImage: "linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)",
	WebkitBackgroundImage: "-webkit-linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)"
};
var CARD_WHITE = {
	backgroundColor: "#FFFFFF",
	color: INK,
	borderColor: BORDER
};
function payerOfPatient(p, enc) {
	const raw = String(p?.payer_type || enc?.payer_type || "").toLowerCase().trim();
	if (raw === "nhis" || raw === "nhia") return "NHIS";
	if (raw === "hmo" || raw === "insurance" || raw === "claim") return "HMO";
	if (raw === "private" || raw === "cash" || raw === "self") return "Private";
	if (raw.includes("nhis") || raw.includes("nhia")) return "NHIS";
	if (raw.includes("hmo")) return "HMO";
	const h = String(p?.hmo_name || "").toLowerCase().trim();
	const hmoEnrollee = String(p?.hmo_enrollee_id || "").trim();
	if (hmoEnrollee && hmoEnrollee !== "-" && h && !h.includes("nhis") && !h.includes("nhia")) return "HMO";
	if (h.includes("nhis") || h.includes("nhia")) return "NHIS";
	if (h && h !== "private" && h !== "-" && h !== "") return "HMO";
	if (hmoEnrollee && hmoEnrollee !== "-") return "HMO";
	return "Private";
}
function initials(n) {
	return (n ?? "P").split(/* @__PURE__ */ new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("");
}
function Cashier() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name || "VICAR SPECIALIST HOSPITAL";
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [encounters, setEncounters] = (0, import_react.useState)([]);
	const [invoices, setInvoices] = (0, import_react.useState)([]);
	const [lines, setLines] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busyId, setBusyId] = (0, import_react.useState)("");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedEncId, setSelectedEncId] = (0, import_react.useState)("");
	const navigate = useNavigate();
	const [method, setMethod] = (0, import_react.useState)("cash");
	const [fromDate, setFromDate] = (0, import_react.useState)("");
	const [toDate, setToDate] = (0, import_react.useState)("");
	const [showAddService, setShowAddService] = (0, import_react.useState)(false);
	const [addServiceName, setAddServiceName] = (0, import_react.useState)("");
	const [addServicePrice, setAddServicePrice] = (0, import_react.useState)("");
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const [debugOpen, setDebugOpen] = (0, import_react.useState)(false);
	const [payerFilter, setPayerFilter] = (0, import_react.useState)("all");
	const [queueTab, setQueueTab] = (0, import_react.useState)("queue");
	const [queuePage, setQueuePage] = (0, import_react.useState)(1);
	const PAGE_SIZE = 12;
	const [txQuery, setTxQuery] = (0, import_react.useState)("");
	const [txPage, setTxPage] = (0, import_react.useState)(1);
	const TX_PAGE_SIZE = 10;
	const [showTxPage, setShowTxPage] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setLoading(true);
		const [p, e, i] = await Promise.all([
			supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(400),
			supabase.from("hospital_encounters").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(400),
			supabase.from("hospital_invoices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300)
		]);
		setLoading(false);
		if (p.error || e.error || i.error) {
			toast.error(p.error?.message || e.error?.message || i.error?.message);
			return;
		}
		setPatients(p.data ?? []);
		setEncounters(e.data ?? []);
		setInvoices(i.data ?? []);
		const invIds = (i.data ?? []).slice(0, 80).map((x) => x.id);
		if (invIds.length) {
			const { data: l } = await supabase.from("hospital_invoice_items").select("*").in("invoice_id", invIds);
			if (l) setLines(l);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`cashier-v2-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_patients",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const patientOf = (id) => patients.find((p) => p.id === id);
	const invoiceOf = (encId) => invoices.find((x) => x.encounter_id === encId);
	const pending = (0, import_react.useMemo)(() => {
		const unpaid = invoices.filter((inv) => inv.status !== "paid" && (inv.total_kobo ?? 0) > 0 && inv.total_kobo - (inv.amount_paid_kobo ?? 0) > 0);
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		for (const inv of unpaid) {
			if (seen.has(inv.encounter_id)) continue;
			seen.add(inv.encounter_id);
			const enc = encounters.find((e) => e.id === inv.encounter_id);
			if (enc) {
				if (payerOfPatient(patientOf(enc.hospital_patient_id), enc) === "HMO") continue;
				out.push(enc);
			} else {
				const orphanPat = inv.hospital_patient_id ? patientOf(inv.hospital_patient_id) : void 0;
				out.push({
					id: inv.encounter_id,
					hospital_patient_id: inv.hospital_patient_id || "",
					stage: "reception",
					status: "open",
					chief_complaint: "",
					visit_type: "",
					created_at: inv.created_at,
					payer_type: orphanPat?.payer_type || "private"
				});
			}
		}
		for (const e of encounters) {
			if (seen.has(e.id)) continue;
			if (e.status !== "open" || e.stage !== "reception") continue;
			if (payerOfPatient(patientOf(e.hospital_patient_id), e) === "Private") {
				out.push(e);
				seen.add(e.id);
			}
		}
		return out;
	}, [
		invoices,
		encounters,
		patients
	]);
	const pendingNhis = (0, import_react.useMemo)(() => pending.filter((e) => payerOfPatient(patientOf(e.hospital_patient_id), e) === "NHIS"), [pending, patients]);
	const pendingPrivate = (0, import_react.useMemo)(() => pending.filter((e) => payerOfPatient(patientOf(e.hospital_patient_id), e) === "Private"), [pending, patients]);
	const filteredPending = (0, import_react.useMemo)(() => {
		let list = pending;
		if (payerFilter === "NHIS") list = pendingNhis;
		if (payerFilter === "Private") list = pendingPrivate;
		const q = query.trim().toLowerCase();
		if (!q) return list;
		return list.filter((e) => {
			const p = patientOf(e.hospital_patient_id);
			const inv = invoiceOf(e.id);
			return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""} ${inv?.id ?? ""} ${p?.nhis_id ?? ""}`.toLowerCase().includes(q);
		});
	}, [
		pending,
		payerFilter,
		pendingNhis,
		pendingPrivate,
		query,
		patients,
		invoices
	]);
	(0, import_react.useEffect)(() => {
		setQueuePage(1);
	}, [
		query,
		payerFilter,
		queueTab
	]);
	const totalPages = Math.max(1, Math.ceil(filteredPending.length / PAGE_SIZE));
	const safePage = Math.min(queuePage, totalPages);
	const pageItems = filteredPending.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
	const selectedEnc = encounters.find((e) => e.id === selectedEncId) || pending.find((e) => e.id === selectedEncId) || filteredPending[0] || pending[0];
	const selectedPatient = selectedEnc ? patientOf(selectedEnc.hospital_patient_id) : void 0;
	const selectedInvoice = selectedEnc ? invoiceOf(selectedEnc.id) : void 0;
	const selectedPayer = selectedPatient ? payerOfPatient(selectedPatient, selectedEnc) : "Private";
	const selectedLines = (0, import_react.useMemo)(() => {
		if (!selectedInvoice) return [];
		const ls = lines.filter((l) => l.invoice_id === selectedInvoice.id);
		if (ls.length) return ls;
		return [{
			id: selectedInvoice.id,
			invoice_id: selectedInvoice.id,
			name: selectedEnc?.chief_complaint || (selectedPayer === "NHIS" ? "NHIS Drug Co-pay 10%" : "Private Drug / Service — 100%"),
			department: "Pharmacy",
			qty: 1,
			unit_price_kobo: selectedInvoice.total_kobo,
			amount_kobo: selectedInvoice.total_kobo
		}];
	}, [
		selectedInvoice,
		lines,
		selectedEnc,
		selectedPayer
	]);
	const todayStr = (/* @__PURE__ */ new Date()).toDateString();
	const invoicesToday = invoices.filter((x) => new Date(x.created_at).toDateString() === todayStr);
	const totalSales = invoicesToday.reduce((s, x) => s + (x.total_kobo ?? 0), 0);
	const cashInHand = invoicesToday.reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
	const pendingAmount = invoices.filter((x) => x.status !== "paid").reduce((s, x) => s + (x.total_kobo - (x.amount_paid_kobo ?? 0)), 0);
	const revenueByService = (0, import_react.useMemo)(() => {
		const map = {};
		selectedLines.forEach((l) => {
			const k = l.department || "Pharmacy";
			map[k] = (map[k] || 0) + (l.amount_kobo ?? l.unit_price_kobo ?? 0);
		});
		if (Object.keys(map).length === 0) map["Pharmacy"] = totalSales || 1;
		return Object.entries(map);
	}, [selectedLines, totalSales]);
	const totalRev = revenueByService.reduce((s, [, v]) => s + v, 0) || 1;
	const donutColors = [
		"#0056D2",
		"#00A69C",
		"#F59E0B",
		"#EF4444",
		"#8B5CF6",
		"#06B6D4"
	];
	const donut = revenueByService.map(([k, v], idx) => {
		return {
			k,
			v,
			color: donutColors[idx % donutColors.length],
			pct: Math.round(v / totalRev * 100)
		};
	});
	const trend = (0, import_react.useMemo)(() => {
		const days = [];
		for (let d = 6; d >= 0; d--) {
			const dt = /* @__PURE__ */ new Date();
			dt.setDate(dt.getDate() - d);
			const sum = invoices.filter((x) => new Date(x.created_at).toDateString() === dt.toDateString()).reduce((s, x) => s + (x.amount_paid_kobo ?? 0), 0);
			days.push({
				label: dt.toLocaleDateString("en-NG", { weekday: "short" }),
				val: sum
			});
		}
		return days;
	}, [invoices]);
	const maxTrend = Math.max(...trend.map((t) => t.val), 1);
	const claimPaid = invoices.filter((x) => x.status === "paid").length;
	const claimPending = invoices.filter((x) => x.status !== "paid").length;
	const filteredTx = (0, import_react.useMemo)(() => {
		const q = txQuery.trim().toLowerCase();
		return invoices.filter((x) => {
			if (fromDate && new Date(x.created_at) < new Date(fromDate)) return false;
			if (toDate && new Date(x.created_at) > /* @__PURE__ */ new Date(toDate + "T23:59:59")) return false;
			if (!q) return true;
			const e = encounters.find((xx) => xx.id === x.encounter_id);
			const p = e ? patientOf(e.hospital_patient_id) : void 0;
			return `${p?.full_name ?? ""} ${p?.hospital_file_number ?? ""} ${p?.mrn ?? ""} ${p?.phone ?? ""} ${x.id}`.toLowerCase().includes(q);
		});
	}, [
		invoices,
		txQuery,
		fromDate,
		toDate,
		encounters,
		patients
	]);
	(0, import_react.useEffect)(() => {
		setTxPage(1);
	}, [
		txQuery,
		fromDate,
		toDate
	]);
	const totalTxPages = Math.max(1, Math.ceil(filteredTx.length / TX_PAGE_SIZE));
	const safeTxPage = Math.min(txPage, totalTxPages);
	const txPageItems = filteredTx.slice((safeTxPage - 1) * TX_PAGE_SIZE, safeTxPage * TX_PAGE_SIZE);
	function buildReceipt(enc, inv, payMethod, paidAmount) {
		const pat = patientOf(enc.hospital_patient_id);
		const isNhis = payerOfPatient(pat, enc) === "NHIS";
		const invLines = lines.filter((l) => l.invoice_id === inv.id);
		const items = invLines.length ? invLines.map((l) => ({
			name: l.name || l.service_name || l.description || "Item",
			qty: l.qty ?? l.quantity ?? 1,
			unit_kobo: l.unit_price_kobo ?? l.price_kobo ?? l.amount_kobo ?? 0,
			total_kobo: l.amount_kobo ?? (l.qty ?? l.quantity ?? 1) * (l.unit_price_kobo ?? l.price_kobo ?? 0)
		})) : [{
			name: enc.chief_complaint || (isNhis ? "NHIS Drug Co-pay 10%" : "Private Payment 100%"),
			qty: 1,
			unit_kobo: inv.total_kobo,
			total_kobo: inv.total_kobo
		}];
		const patientPays = inv.total_kobo;
		const fullTotal = isNhis ? Math.round(patientPays / .1) : patientPays;
		const nhisCovers = isNhis ? fullTotal - patientPays : 0;
		return {
			hospitalName,
			receiptNo: `RCP-${inv.id.slice(0, 8).toUpperCase()}`,
			date: (/* @__PURE__ */ new Date()).toLocaleString("en-NG"),
			patientName: pat?.full_name || "Patient",
			mrn: pat?.hospital_file_number || pat?.mrn || "-",
			payer: isNhis ? "NHIS" : "PRIVATE",
			hmoName: pat?.hmo_name || void 0,
			items,
			fullTotalKobo: fullTotal,
			patientPaysKobo: patientPays,
			nhisCoversKobo: nhisCovers,
			amountPaidKobo: paidAmount,
			paymentMethod: payMethod === "pos" ? "POS Terminal" : payMethod.charAt(0).toUpperCase() + payMethod.slice(1),
			cashierName: "Cashier",
			note: isNhis ? "NHIS Drug Co-pay 10% — NHIS covers 90% of drug cost. Patient paid 10% at Cashier AFTER NHIS vetting. Now go to Pharmacy to collect drugs." : "Private — Patient paid 100% at Cashier. Now go to Pharmacy to collect drugs."
		};
	}
	function reprint(inv) {
		const enc = encounters.find((x) => x.id === inv.encounter_id) || pending.find((x) => x.id === inv.encounter_id);
		if (!enc) {
			toast.error("Encounter not found for receipt");
			return;
		}
		setReceipt(buildReceipt(enc, inv, "Cash", inv.amount_paid_kobo || inv.total_kobo));
	}
	async function collect(enc, payMethod) {
		if (!hospitalId) return;
		const inv = invoiceOf(enc.id);
		if (!inv) {
			toast.error("No invoice — ask Pharmacy / Reception to create invoice first");
			return;
		}
		const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
		if (balance <= 0) {
			toast.error("Already paid");
			return;
		}
		setBusyId(enc.id);
		const { error } = await recordCashierPayment(hospitalId, inv.id, balance, payMethod);
		if (error) {
			setBusyId("");
			toast.error(error.message);
			return;
		}
		setBusyId("");
		toast.success(`✓ Paid ${naira(balance)} (${payMethod}) — ${payerOfPatient(patientOf(enc.hospital_patient_id), enc) === "NHIS" ? "NHIS 10% done. Send patient to Pharmacy." : "Private 100% done. Send patient to Pharmacy."}`);
		setReceipt(buildReceipt(enc, inv, payMethod, balance));
		await load();
	}
	const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;
	const selFull = selectedPayer === "NHIS" && selectedInvoice ? Math.round((selectedInvoice.total_kobo ?? 0) / .1) : selectedInvoice?.total_kobo ?? 0;
	const selNhisCovers = selectedPayer === "NHIS" && selectedInvoice ? selFull - (selectedInvoice.total_kobo ?? 0) : 0;
	if (showTxPage) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Recent Transactions",
		referenceLayout: "reception",
		description: "Recent Transactions - full page.",
		allowed: [
			"cashier",
			"billing_officer",
			"receptionist",
			"records_officer",
			"hospital_admin"
		],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4 text-[13px]",
			style: {
				...PAGE_BG,
				color: INK,
				padding: "12px",
				borderRadius: "16px"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `/* COLOR-SAFE: solid hex overrides - old browsers ignore oklch / color-mix, so force solid colours here. New browsers also use these exact hexes, so old + new look identical. */ .text-muted-foreground{color:#475569 !important} .text-slate-500{color:#64748B !important} .text-blue-600{color:#0056D2 !important} .text-teal-700{color:#0F766E !important} .text-amber-600{color:#D97706 !important} .text-emerald-700{color:#047857 !important} .text-red-600{color:#DC2626 !important} .text-white{color:#FFFFFF !important} .bg-white{background-color:#FFFFFF !important} .bg-blue-50{background-color:#EFF6FF !important} .bg-amber-50{background-color:#FFFBEB !important} .bg-emerald-50{background-color:#ECFDF5 !important} .bg-gray-50{background-color:#F8FAFC !important} .bg-gray-100{background-color:#F1F5F9 !important} .bg-blue-600{background-color:#0056D2 !important} .bg-amber-500{background-color:#F59E0B !important} .border-blue-100{border-color:#BFDBFE !important} .border-teal-100{border-color:#99F6E4 !important} .border-amber-200{border-color:#FDE68A !important} .border-blue-600{border-color:#0056D2 !important} .border-blue-200{border-color:#BFDBFE !important} .border-t-blue-600{border-top-color:#0056D2 !important} .border-t-teal-500{border-top-color:#00A69C !important} .border-t-amber-500{border-top-color:#D97706 !important} .border-t-blue-500{border-top-color:#0056D2 !important} .border-t-emerald-500{border-top-color:#059669 !important} input,select,textarea{background-color:#FFFFFF !important;color:#0F172A !important;border-color:#CBD5E1 !important} table thead{background-color:#0056D2 !important;color:#FFFFFF !important} table thead th{color:#FFFFFF !important}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between gap-2 items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-black text-base",
						style: { color: INK },
						children: "Recent Transactions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => setShowTxPage(false),
						className: "rounded-full font-bold cursor-pointer",
						style: BLUE_SOLID,
						children: "Back to Cashier"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "rounded-2xl border-2",
					style: CARD_WHITE,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black",
									children: "Recent Transactions"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "From:" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: fromDate,
											onChange: (e) => setFromDate(e.target.value),
											className: "w-[135px] h-8 rounded-lg"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To:" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: toDate,
											onChange: (e) => setToDate(e.target.value),
											className: "w-[135px] h-8 rounded-lg"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full",
											onClick: () => {
												setFromDate("");
												setToDate("");
											},
											children: "Clear"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: txQuery,
										onChange: (e) => setTxQuery(e.target.value),
										placeholder: "Search by patient name, MRN, phone, Tx ID...",
										className: "pl-8 rounded-xl"
									})]
								}), txQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-xl",
									onClick: () => setTxQuery(""),
									children: "Clear search"
								})]
							}),
							showAddService && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 border rounded-xl p-3 flex flex-wrap gap-2 items-end",
								style: {
									backgroundColor: "#F8FAFC",
									color: INK,
									borderColor: BORDER
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-bold",
										children: "Service Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: addServiceName,
										onChange: (e) => setAddServiceName(e.target.value),
										placeholder: "e.g. Consultation",
										className: "w-[200px] rounded-lg"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-bold",
										children: "Price (₦)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										value: addServicePrice,
										onChange: (e) => setAddServicePrice(e.target.value),
										placeholder: "5000",
										className: "w-[120px] rounded-lg"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "text-white rounded-xl",
										style: TEAL_SOLID,
										onClick: async () => {
											if (!selectedInvoice || !addServiceName || !addServicePrice) {
												toast.error("Select patient + enter service + price");
												return;
											}
											const { error } = await supabase.from("hospital_invoice_items").insert({
												invoice_id: selectedInvoice.id,
												service_name: addServiceName,
												name: addServiceName,
												unit_price_kobo: Number(addServicePrice) * 100,
												amount_kobo: Number(addServicePrice) * 100,
												quantity: 1
											});
											if (error) {
												const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id);
												if (e2) {
													toast.error(e2.message);
													return;
												}
											}
											toast.success(`Added ${addServiceName}`);
											setShowAddService(false);
											setAddServiceName("");
											setAddServicePrice("");
											await load();
										},
										children: "Add to Cart"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "rounded-xl",
										onClick: () => setShowAddService(false),
										children: "Cancel"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-[12px] mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										style: {
											backgroundColor: "#F1F5F9",
											color: INK
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Tx ID"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Date / Time"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Type"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right p-2",
												children: "Amount"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left p-2",
												children: "Status"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right p-2",
												children: "Receipt"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [txPageItems.map((inv) => {
										const e = encounters.find((x) => x.id === inv.encounter_id);
										const p = e ? patientOf(e.hospital_patient_id) : void 0;
										const payer = payerOfPatient(p, e);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "border-t",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: inv.id.slice(0, 8)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: new Date(inv.created_at).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 font-medium",
													children: p?.full_name ?? "-"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "rounded-full text-white",
														style: {
															backgroundColor: payer === "NHIS" ? EMERALD : BLUE,
															color: "#FFFFFF"
														},
														children: payer === "NHIS" ? "NHIS 10%" : "Private 100%"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 text-right font-bold",
													children: naira(inv.total_kobo)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: inv.status === "paid" ? "" : "",
														style: {
															backgroundColor: inv.status === "paid" ? BLUE : "#F59E0B",
															color: "#FFFFFF"
														},
														children: inv.status === "paid" ? "Paid → Pharmacy" : "Pending"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "p-2 text-right",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => reprint(inv),
														className: "text-[11px] border rounded px-2 py-1 cursor-pointer",
														style: {
															backgroundColor: "#FFFFFF",
															color: INK,
															borderColor: BORDER
														},
														children: "🖨 Reprint"
													})
												})
											]
										}, inv.id);
									}), !txPageItems.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										colSpan: 7,
										className: "p-3 text-center text-muted-foreground",
										children: txQuery ? `No transactions found for "${txQuery}"` : "No transactions yet"
									}) })] })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center mt-3 flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-bold",
									children: [
										"Page ",
										safeTxPage,
										" of ",
										totalTxPages,
										" • ",
										filteredTx.length,
										" transactions • 10 per page"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full cursor-pointer",
										disabled: safeTxPage <= 1,
										onClick: () => setTxPage((p) => Math.max(1, p - 1)),
										children: "← Prev"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full cursor-pointer",
										disabled: safeTxPage >= totalTxPages,
										onClick: () => setTxPage((p) => Math.min(totalTxPages, p + 1)),
										children: "Next →"
									})]
								})]
							})
						]
					})
				})
			]
		}), receipt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintReceipt, {
			data: receipt,
			onClose: () => setReceipt(null)
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Cashier",
		referenceLayout: "reception",
		description: "Cashier - collect payments and print receipts.",
		allowed: [
			"cashier",
			"billing_officer",
			"receptionist",
			"records_officer",
			"hospital_admin"
		],
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4 text-[13px]",
			style: {
				...PAGE_BG,
				color: INK,
				padding: "12px",
				borderRadius: "16px"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `/* COLOR-SAFE: solid hex overrides - old browsers ignore oklch / color-mix, so force solid colours here. New browsers also use these exact hexes, so old + new look identical. */ .text-muted-foreground{color:#475569 !important} .text-slate-500{color:#64748B !important} .text-blue-600{color:#0056D2 !important} .text-teal-700{color:#0F766E !important} .text-amber-600{color:#D97706 !important} .text-emerald-700{color:#047857 !important} .text-red-600{color:#DC2626 !important} .text-white{color:#FFFFFF !important} .bg-white{background-color:#FFFFFF !important} .bg-blue-50{background-color:#EFF6FF !important} .bg-amber-50{background-color:#FFFBEB !important} .bg-emerald-50{background-color:#ECFDF5 !important} .bg-gray-50{background-color:#F8FAFC !important} .bg-gray-100{background-color:#F1F5F9 !important} .bg-blue-600{background-color:#0056D2 !important} .bg-amber-500{background-color:#F59E0B !important} .border-blue-100{border-color:#BFDBFE !important} .border-teal-100{border-color:#99F6E4 !important} .border-amber-200{border-color:#FDE68A !important} .border-blue-600{border-color:#0056D2 !important} .border-blue-200{border-color:#BFDBFE !important} .border-t-blue-600{border-top-color:#0056D2 !important} .border-t-teal-500{border-top-color:#00A69C !important} .border-t-amber-500{border-top-color:#D97706 !important} .border-t-blue-500{border-top-color:#0056D2 !important} .border-t-emerald-500{border-top-color:#059669 !important} input,select,textarea{background-color:#FFFFFF !important;color:#0F172A !important;border-color:#CBD5E1 !important} table thead{background-color:#0056D2 !important;color:#FFFFFF !important} table thead th{color:#FFFFFF !important}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2",
					style: {
						backgroundColor: "#FFFFFF",
						color: INK,
						borderColor: BORDER
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {
								className: "h-4 w-4",
								style: { color: TEAL }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold",
								children: "Receipt Printer:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-500",
								children: "Select once — saved for this computer"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrinterSelector, {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-t-4 shadow-sm",
							style: {
								backgroundColor: "#FFFFFF",
								color: INK,
								borderTopColor: BLUE,
								borderColor: BORDER
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground font-bold",
										children: "Total Sales Today"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black",
										style: { color: BLUE },
										children: naira(totalSales)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-blue-600",
										children: [
											"▲ Today • ",
											invoicesToday.length,
											" invoices"
										]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-t-4 shadow-sm",
							style: {
								backgroundColor: "#FFFFFF",
								color: INK,
								borderTopColor: TEAL,
								borderColor: BORDER
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground font-bold",
										children: "Cash in Hand"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black text-teal-700",
										children: naira(cashInHand)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Collected today"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-t-4 shadow-sm",
							style: {
								backgroundColor: "#FFFFFF",
								color: INK,
								borderTopColor: AMBER,
								borderColor: BORDER
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground font-bold",
										children: "NHIS Queue — Pay 10%"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-black text-amber-600",
										children: [pendingNhis.length, " waiting"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "After vetting"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-t-4 shadow-sm",
							style: {
								backgroundColor: "#FFFFFF",
								color: INK,
								borderTopColor: BLUE,
								borderColor: BORDER
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground font-bold",
										children: "Private Queue — Pay 100%"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-black",
										style: { color: BLUE },
										children: [pendingPrivate.length, " waiting"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: "Full payment"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl border-t-4 shadow-sm",
							style: {
								backgroundColor: "#FFFFFF",
								color: INK,
								borderTopColor: EMERALD,
								borderColor: BORDER
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground font-bold",
										children: "Pending Amount"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black text-emerald-700",
										children: naira(pendingAmount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-muted-foreground",
										children: [claimPending, " claims pending"]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "rounded-2xl shadow-sm",
							style: CARD_WHITE,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold",
									style: { color: INK },
									children: "Revenue by Service"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 space-y-2",
									children: donut.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 text-[11px]",
										style: { color: INK },
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2 h-2 rounded-full inline-block shrink-0",
												style: { backgroundColor: d.color }
											}),
											d.k,
											" • ",
											d.pct,
											"% • ",
											naira(d.v)
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full mt-1",
										style: { backgroundColor: "#E2E8F0" },
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2 rounded-full",
											style: {
												backgroundColor: d.color,
												width: Math.max(4, d.pct) + "%"
											}
										})
									})] }, d.k))
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-12 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-8 rounded-2xl border-2",
						style: {
							backgroundColor: "#FFFFFF",
							color: INK,
							borderColor: "#BFDBFE"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap justify-between gap-2 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-base",
										children: ["💰 Cashier Queue — Who Pays Here? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-normal text-muted-foreground",
											children: "NHIS 10% + Private 100% only • HMO excluded"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: payerFilter === "all" ? "default" : "outline",
												className: "rounded-full cursor-pointer",
												style: payerFilter === "all" ? BLUE_SOLID : {
													backgroundColor: "#FFFFFF",
													color: INK,
													borderColor: BORDER
												},
												onClick: () => setPayerFilter("all"),
												children: [
													"All (",
													pending.length,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: payerFilter === "NHIS" ? "default" : "outline",
												className: "rounded-full cursor-pointer",
												style: payerFilter === "NHIS" ? EMERALD_SOLID : {
													backgroundColor: "#FFFFFF",
													color: INK,
													borderColor: BORDER
												},
												onClick: () => setPayerFilter("NHIS"),
												children: [
													"🛡 NHIS 10% (",
													pendingNhis.length,
													")"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: payerFilter === "Private" ? "default" : "outline",
												className: "rounded-full cursor-pointer",
												style: payerFilter === "Private" ? BLUE_SOLID : {
													backgroundColor: "#FFFFFF",
													color: INK,
													borderColor: BORDER
												},
												onClick: () => setPayerFilter("Private"),
												children: [
													"👤 Private 100% (",
													pendingPrivate.length,
													")"
												]
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 mt-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: query,
											onChange: (e) => setQuery(e.target.value),
											placeholder: "Search by MRN, Name, NHIS ID...",
											className: "pl-8 rounded-xl"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "rounded-xl",
										onClick: () => void load(),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
									})]
								}),
								selectedPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 items-center mt-3 rounded-xl p-3 border-2",
									style: {
										backgroundColor: selectedPayer === "NHIS" ? "#ECFDF5" : "#EFF6FF",
										color: INK,
										borderColor: selectedPayer === "NHIS" ? "#6EE7B7" : "#BFDBFE"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-10 h-10 rounded-full text-white flex items-center justify-center font-black",
											style: {
												backgroundColor: selectedPayer === "NHIS" ? EMERALD : BLUE,
												color: "#FFFFFF"
											},
											children: initials(selectedPatient.full_name)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black",
												children: selectedPatient.full_name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-muted-foreground",
												children: [
													"MRN: ",
													selectedPatient.hospital_file_number || selectedPatient.mrn || "-",
													" • NHIS: ",
													selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-",
													" • Phone: ",
													selectedPatient.phone || "-"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "rounded-full text-white",
											style: {
												backgroundColor: selectedPayer === "NHIS" ? EMERALD : BLUE,
												color: "#FFFFFF"
											},
											children: selectedPayer === "NHIS" ? "🛡 NHIS — Pays 10% Only" : "👤 PRIVATE — Pays 100%"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "outline",
											className: "rounded-full",
											children: selectedPayer
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground mt-3",
									children: loading ? "Loading..." : "No pending patient. Unpaid NHIS 10% / Private 100% invoices will appear here."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid sm:grid-cols-2 gap-2 mt-3",
									children: pageItems.map((e) => {
										const p = patientOf(e.hospital_patient_id);
										const inv = invoiceOf(e.id);
										const payer = payerOfPatient(p, e);
										const bal = inv ? inv.total_kobo - (inv.amount_paid_kobo ?? 0) : 0;
										const full = payer === "NHIS" ? Math.round((inv?.total_kobo ?? 0) / .1) : inv?.total_kobo ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setSelectedEncId(e.id),
											className: `text-left border-2 rounded-2xl px-3 py-2 cursor-pointer hover:shadow ${selectedEnc?.id === e.id ? "" : ""}`,
											style: {
												backgroundColor: selectedEnc?.id === e.id ? "#EFF6FF" : "#FFFFFF",
												color: INK,
												borderColor: selectedEnc?.id === e.id ? BLUE : BORDER
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-black truncate",
														children: p?.full_name || `Enc ${e.id.slice(0, 8)}`
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "rounded-full text-white shrink-0",
														style: {
															backgroundColor: payer === "NHIS" ? EMERALD : BLUE,
															color: "#FFFFFF"
														},
														children: payer === "NHIS" ? "NHIS 10%" : "Private 100%"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-muted-foreground",
													children: [
														p?.hospital_file_number || p?.mrn || "",
														" • ",
														p?.phone || ""
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs mt-1",
													children: payer === "NHIS" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														"Full: ",
														naira(full),
														" • NHIS covers ",
														naira(full - bal),
														" • ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
															className: "text-emerald-700",
															children: [
																"You pay ",
																naira(bal),
																" (10%)"
															]
														})
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Total: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
														style: { color: BLUE },
														children: [naira(bal), " (100%)"]
													})] })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] font-bold mt-0.5",
													children: selectedEnc?.id === e.id ? "✓ Selected" : "Tap to select →"
												})
											]
										}, e.id);
									})
								}),
								filteredPending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground text-center py-4 rounded-xl mt-3",
									style: {
										backgroundColor: "#ECFDF5",
										color: INK,
										borderColor: "#6EE7B7",
										borderWidth: "1px"
									},
									children: "✓ No one waiting in this queue. NHIS patients appear here only AFTER NHIS vetting. Private patients appear after Doctor prescribes."
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center mt-3 flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold",
										children: [
											"Page ",
											safePage,
											" of ",
											totalPages,
											" • ",
											filteredPending.length,
											" in queue • 12 per page"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: safePage <= 1,
											onClick: () => setQueuePage((p) => Math.max(1, p - 1)),
											children: "← Prev"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: safePage >= totalPages,
											onClick: () => setQueuePage((p) => Math.min(totalPages, p + 1)),
											children: "Next →"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black mt-5 text-base",
									children: "🧾 Clinical Billing Cart (itemized)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-2 rounded-2xl overflow-hidden mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-[12px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "text-white",
											style: BLUE_SOLID,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-left p-2",
													children: "Item"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-left p-2",
													children: "Dept."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Unit Price"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Patient Pays"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "text-right p-2",
													children: "Total"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [selectedLines.map((l) => {
											const amt = l.amount_kobo ?? l.unit_price_kobo ?? 0;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-t",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 font-medium",
														children: l.name || l.service_name || l.description
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: l.department || "Pharmacy"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right",
														children: naira(l.unit_price_kobo ?? amt)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right font-bold",
														children: naira(amt)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 text-right font-black",
														children: naira(amt)
													})
												]
											}, l.id);
										}), !selectedLines.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											colSpan: 5,
											className: "p-3 text-center text-muted-foreground",
											children: "No items for selected patient"
										}) })] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end p-3",
										style: {
											backgroundColor: "#EFF6FF",
											color: INK,
											fontSize: "12px"
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-[300px] space-y-1",
											children: [selectedPayer === "NHIS" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Drug Cost (100%)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selFull) })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-emerald-700",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NHIS Covers (90%)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["− ", naira(selNhisCovers)] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between border-t pt-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-black",
														children: "Patient Pays at Cashier (10%)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
														className: "text-red-600 text-base",
														children: naira(selBalance)
													})]
												})
											] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Cost (100%)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(selFull) })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between border-t pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black",
													children: "Patient Pays at Cashier (100%)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
													className: "text-red-600 text-base",
													children: naira(selBalance)
												})]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-muted-foreground",
												children: selectedPayer === "NHIS" ? "After payment, Pharmacy dispenses. NHIS covers the rest." : "After payment, Pharmacy dispenses."
											})]
										})
									})]
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-4 rounded-2xl border-2",
						style: {
							backgroundColor: "#FFFFFF",
							color: INK,
							borderColor: "#99F6E4"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-base",
									children: "📈 Daily Collection Trend"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-end gap-1 h-[80px]",
									children: trend.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 flex flex-col items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full rounded-t",
											style: {
												backgroundColor: TEAL,
												height: `${Math.max(6, t.val / maxTrend * 70)}px`
											},
											title: naira(t.val)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px]",
											children: t.label
										})]
									}, t.label))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black",
									children: "💳 Process Payment & Actions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "rounded-xl font-bold text-white",
											style: TEAL_SOLID,
											onClick: () => setShowAddService(true),
											children: "+ ADD SERVICE"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "rounded-xl font-bold text-white",
											style: BLUE_SOLID,
											onClick: () => navigate({ to: "/hospital-billing" }),
											children: "APPLY TO NHIS"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "rounded-xl font-bold",
											onClick: () => navigate({ to: "/hospital-billing" }),
											children: "CLAIM SERVICES"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "rounded-xl font-bold",
											onClick: () => {
												if (selectedPatient) toast.success(`Claim copy for ${selectedPatient.full_name} — NHIS: ${selectedPatient.nhis_id || selectedPatient.hmo_enrollee_id || "-"}`);
												else toast.error("Select a patient first");
											},
											children: "CLAIM COPY / ID"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-black",
									children: "Payment Modes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [
										"cash",
										"transfer",
										"pos",
										"wallet"
									].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setMethod(m),
										className: `border-2 rounded-xl px-2 py-2 flex items-center gap-2 capitalize text-left cursor-pointer font-bold ${method === m ? "" : ""}`,
										style: {
											backgroundColor: method === m ? "#EFF6FF" : "#FFFFFF",
											color: INK,
											borderColor: method === m ? BLUE : BORDER
										},
										children: [
											m === "cash" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "h-4 w-4" }),
											" ",
											m === "transfer" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "h-4 w-4" }),
											" ",
											m === "pos" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }),
											" ",
											m === "wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-4 w-4" }),
											" ",
											m === "pos" ? "POS Terminal" : m
										]
									}, m))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border-2 p-3",
									style: {
										backgroundColor: "#FFFBEB",
										color: INK,
										borderColor: "#FDE68A",
										fontSize: "12px"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black",
											children: selectedPayer === "NHIS" ? "NHIS Co-pay Due (10%)" : "Private Amount Due (100%)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
											className: "text-red-600 text-base",
											children: naira(selBalance)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground mt-1",
										children: selectedPayer === "NHIS" ? "Patient pays only 10% here. Pharmacy dispenses after this payment." : "Patient pays 100% here. Pharmacy dispenses after this payment."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: !selectedEnc || busyId === selectedEnc.id || selBalance <= 0,
									onClick: () => selectedEnc && void collect(selectedEnc, method),
									className: "w-full h-12 text-[15px] font-black rounded-xl text-white cursor-pointer disabled:opacity-50",
									style: BLUE_SOLID,
									children: busyId ? "Processing..." : `✓ Collect ${naira(selBalance)} • ${selectedPayer === "NHIS" ? "NHIS 10%" : "Private 100%"} → Pharmacy`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									className: "w-full rounded-xl font-bold",
									onClick: () => {
										if (selectedInvoice && selectedEnc) setReceipt(buildReceipt(selectedEnc, selectedInvoice, method, selectedInvoice.amount_paid_kobo || selectedInvoice.total_kobo));
										else toast.error("Select a patient with invoice first");
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4 mr-1" }),
										" Print Receipt — ",
										getPrinter() === "XP-Q200-80MM" ? "XP-Q200 80mm" : getPrinter()
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-xl p-2",
									style: {
										backgroundColor: "#EFF6FF",
										color: INK,
										borderColor: BORDER,
										fontSize: "11px"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Analytical Insights (Daily)" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1",
											children: [
												"• ",
												pending.length,
												" pending • ",
												claimPaid,
												" paid • Collection rate ",
												invoices.length ? Math.round(claimPaid / invoices.length * 100) : 0,
												"%"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Collected today: ", naira(cashInHand)] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 font-bold text-emerald-700",
											children: "✓ HMO = 0 here — HMO goes straight to Pharmacy"
										})
									]
								})
							]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-12 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-8 rounded-2xl border-2",
						style: CARD_WHITE,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black",
										style: { color: INK },
										children: "Recent Transactions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										className: "rounded-full font-bold cursor-pointer",
										style: BLUE_SOLID,
										onClick: () => setShowTxPage(true),
										children: "Open in New Page"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm mt-2",
									style: { color: MUTED },
									children: "Recent Transactions is hidden from the dashboard. Click Open to view it in a new page."
								}),
								showAddService && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 border rounded-xl p-3 flex flex-wrap gap-2 items-end",
									style: {
										backgroundColor: "#F8FAFC",
										color: INK,
										borderColor: BORDER
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-bold",
											children: "Service Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: addServiceName,
											onChange: (e) => setAddServiceName(e.target.value),
											placeholder: "e.g. Consultation",
											className: "w-[200px] rounded-lg"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-bold",
											children: "Price (₦)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "number",
											value: addServicePrice,
											onChange: (e) => setAddServicePrice(e.target.value),
											placeholder: "5000",
											className: "w-[120px] rounded-lg"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "text-white rounded-xl",
											style: TEAL_SOLID,
											onClick: async () => {
												if (!selectedInvoice || !addServiceName || !addServicePrice) {
													toast.error("Select patient + enter service + price");
													return;
												}
												const { error } = await supabase.from("hospital_invoice_items").insert({
													invoice_id: selectedInvoice.id,
													service_name: addServiceName,
													name: addServiceName,
													unit_price_kobo: Number(addServicePrice) * 100,
													amount_kobo: Number(addServicePrice) * 100,
													quantity: 1
												});
												if (error) {
													const { error: e2 } = await supabase.from("hospital_invoices").update({ total_kobo: selectedInvoice.total_kobo + Number(addServicePrice) * 100 }).eq("id", selectedInvoice.id);
													if (e2) {
														toast.error(e2.message);
														return;
													}
												}
												toast.success(`Added ${addServiceName}`);
												setShowAddService(false);
												setAddServiceName("");
												setAddServicePrice("");
												await load();
											},
											children: "Add to Cart"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "rounded-xl",
											onClick: () => setShowAddService(false),
											children: "Cancel"
										})
									]
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "lg:col-span-4 rounded-2xl border-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black",
									children: "Claim Status Breakdown"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 mt-2 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-xl p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-blue-600",
												children: claimPaid
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Paid → Pharmacy"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-xl p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-amber-600",
												children: claimPending
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Pending at Cashier"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1 border rounded-xl p-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black",
												children: invoices.length
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px]",
												children: "Total"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 text-[11px] text-muted-foreground",
									children: "Nigerian currency: Naira (₦) • NHIS Data Protection Act Nigeria"
								})
							]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border rounded-xl px-3 py-2",
					style: {
						backgroundColor: "#FFFBEB",
						color: INK,
						borderColor: "#FDE68A",
						fontSize: "11px"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setDebugOpen(!debugOpen),
						className: "font-bold cursor-pointer",
						children: [
							"🔍 Debug: ",
							invoices.filter((x) => x.status !== "paid").length,
							" unpaid invoices • ",
							pending.length,
							" in Cashier queue • ",
							debugOpen ? "Hide" : "Show"
						]
					}), debugOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 space-y-1",
						children: [invoices.filter((x) => x.status !== "paid").slice(0, 10).map((inv) => {
							const enc = encounters.find((e) => e.id === inv.encounter_id);
							const pat = enc ? patientOf(enc.hospital_patient_id) : void 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border rounded px-2 py-1",
								style: {
									backgroundColor: "#FFFFFF",
									color: INK,
									borderColor: BORDER
								},
								children: [
									"Invoice ",
									inv.id.slice(0, 8),
									" • Patient: ",
									pat?.full_name || "NOT FOUND",
									" • Amount: ",
									naira(inv.total_kobo),
									" • Status: ",
									inv.status,
									" • In queue: ",
									pending.some((p) => p.id === inv.encounter_id) ? "YES ✅" : "NO ❌",
									" • ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "underline font-bold cursor-pointer",
										onClick: () => {
											if (enc) setSelectedEncId(enc.id);
										},
										children: "Select"
									})
								]
							}, inv.id);
						}), invoices.filter((x) => x.status !== "paid").length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "No unpaid invoices — Pharmacy did NOT create one yet. Go back to Pharmacy and check the toast." })]
					})]
				})
			]
		}), receipt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintReceipt, {
			data: receipt,
			onClose: () => setReceipt(null)
		})]
	});
}
//#endregion
export { Cashier as component };
