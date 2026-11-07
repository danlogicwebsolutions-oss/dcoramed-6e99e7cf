import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/hospital-billing")({
  component: BillingDashboard,
});

const SIDEBAR = [
  { label: "Dashboard", to: "/hospital-reception", icon: "◈" },
  { label: "Register", to: "/hospital-reception", icon: "▤" },
  { label: "Patients", to: "/hospital-patients", icon: "👤" },
  { label: "Vitals", to: "/hospital-vitals", icon: "♥" },
  { label: "Triage", to: "/hospital-triage", icon: "⚕" },
  { section: "MEDICATIONS" },
  { label: "Ward Management", to: "/hospital-wards", icon: "▦" },
  { label: "Patient Monitoring", to: "/hospital-icu", icon: "◉" },
  { section: "BILLING" },
  { label: "Billing", to: "/hospital-billing", icon: "★", active: true },
  { label: "Tasks", to: "/hospital-billing/pending", icon: "☰" },
  { label: "Reporting", to: "/hospital-analytics", icon: "📊" },
];

const INITIAL_CART = [
  { item: "Consultation", sub: "Dr. Alao", type: "Dr. Alao", price: 100, hmo: 20, paid: 50, amount: 1865 },
  { item: "Malaria RDT", sub: "Lab", type: "Lab", price: 35, hmo: 20, paid: 50, amount: 95 },
  { item: "Artemether-Lumefantrine", sub: "Pharmacy", type: "Pharmacy", price: 75, hmo: 10, paid: 0, amount: 73 },
  { item: "IV Drip", sub: "Ward", type: "Ward", price: 200, hmo: 20, paid: 50, amount: 230 },
  { item: "X-Ray", sub: "Radiology", type: "Radiology", price: 70, hmo: 50, paid: 30, amount: 73 },
];

const TXNS = [
  { id: "122012843", date: "07/07/2026 01:58", patient: "David Olatunji", total: 823, claim: "ABJ007773", mode: "Cash", status: "Paid" },
  { id: "122012857", date: "07/07/2026 00:09", patient: "David Olatunji", total: 565, claim: "ABJ007773", mode: "Cash", status: "Pending Triage" },
  { id: "122012569", date: "07/07/2026 00:09", patient: "David Olatunji", total: 565, claim: "ABJ007773", mode: "Claim", status: "Vetting" },
  { id: "122030165", date: "07/07/2026 01:56", patient: "David Olatunji", total: 275, claim: "ABJ007773", mode: "Claim", status: "Vetting" },
];

function BillingDashboard() {
  const [q, setQ] = useState("");
  const [cart] = useState(INITIAL_CART);
  const [payMode, setPayMode] = useState("Cash");
  const cartTotal = cart.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="flex min-h-screen bg-[#eef2f2] text-[13px] font-sans">
      {/* LEFT SIDEBAR - EXACT AS PHOTO */}
      <aside className="w-[210px] shrink-0 bg-[#0f4c4a] text-white flex flex-col">
        <div className="px-4 py-3 flex items-center gap-2 border-b border-white/10">
          <button className="text-lg">☰</button>
          <div className="leading-tight">
            <div className="font-bold text-[13px]">DCoramed <span className="font-normal opacity-80">| Healthcare Services Billing</span></div>
            <div className="text-[10px] opacity-70">CASHIER: ELENA MARTINEZ [OH-4221]</div>
          </div>
        </div>
        <nav className="flex-1 py-2">
          {SIDEBAR.map((it: any, i) =>
            it.section ? (
              <div key={i} className="px-4 pt-4 pb-1 text-[10px] tracking-widest opacity-60 font-bold">{it.section}</div>
            ) : (
              <button key={i} onClick={() => (window.location.href = it.to)}
                className={`w-full text-left px-4 py-2 flex items-center gap-2 ${it.active ? "bg-[#1a6b68] border-l-4 border-white font-bold" : "opacity-90 hover:bg-white/10"}`}>
                <span>{it.icon}</span> {it.label}
              </button>
            )
          )}
        </nav>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP BAR */}
        <header className="bg-[#0f4c4a] text-white px-4 py-2 flex justify-between items-center text-[11px]">
          <span>01 NOV 2026 &nbsp; 06:40 AM WAT</span>
          <span>Lagos Med Center &nbsp; ● &nbsp; Elena Martinez</span>
        </header>

        <main className="p-3 grid grid-cols-12 gap-3">
          {/* TOP STATS - EXACT AS PHOTO */}
          <div className="col-span-12 grid grid-cols-5 gap-3">
            {[
              ["Patient Flow", "▲ 3 Today", ""],
              ["Total Billings", "$85,450.90", ""],
              ["Paid Today", "$22,450.00", ""],
              ["PENDING HMO Claims", "14", "bg-red-50 border-red-200 text-red-700"],
              ["Total Copay Due", "$3,450.00", ""],
            ].map(([l, v, cls]) => (
              <div key={l} className={`bg-white rounded-lg p-3 border ${cls}`}>
                <div className="text-[11px] text-gray-500">{l}</div>
                <div className="font-black text-[17px]">{v}</div>
              </div>
            ))}
          </div>

          {/* LEFT 8 COLS */}
          <div className="col-span-12 lg:col-span-8 space-y-3">
            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Patient & Claim Entry</div>
              <div className="flex gap-2 mt-2">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by MRN, Name, HMO ID..." className="flex-1 border rounded px-2 py-2 text-xs" />
                <button className="bg-[#0f4c4a] text-white px-3 rounded">🔍</button>
              </div>
              <div className="flex items-center gap-2 mt-3 bg-gray-50 p-2 rounded">
                <div className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold">DO</div>
                <div><div className="font-bold text-xs">Patient Selected</div><div className="text-xs">David Olatunji &nbsp; MRN: ABJ00773 &nbsp; HMO: NHIA-4991-80</div></div>
              </div>
            </section>

            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Billing Cart (Itemized Entry)</div>
              <table className="w-full text-xs mt-2"><thead><tr className="text-left text-gray-500 border-b"><th>Item</th><th>Type</th><th>Unit Price</th><th>HMO Copay %</th><th>Paid %</th><th>Amount</th></tr></thead>
              <tbody>{cart.map((c) => (<tr key={c.item} className="border-b"><td className="py-2"><div className="font-semibold">{c.item}</div><div className="text-gray-500">{c.sub}</div></td><td>{c.type}</td><td>${c.price}.00</td><td>{c.hmo}%</td><td>{c.paid}%</td><td className="font-bold">${c.amount}.00</td></tr>))}</tbody></table>
              <div className="text-right mt-2 space-y-1 text-xs"><div>Cart Total: <b>${cartTotal}.00</b></div><div>NHIA Coverage: <b>$1,492.00</b></div><div>Copay Due: <b>$773.00</b></div></div>
              <p className="text-[10px] text-gray-500 mt-2">Nigerian context mentioned: ... Data Protection Act regulation using Nigeria Data Protection Act regulations.</p>
              <button className="mt-2 text-xs border rounded px-3 py-1">printable receipt log ▾</button>
            </section>

            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Recent Transactions (Abuja-Med-1)</div>
              <table className="w-full text-xs mt-2"><thead><tr className="text-left text-gray-500 border-b"><th>Tx ID</th><th>Date/Time</th><th>Patient</th><th>Total Amount</th><th>HMO Claim #</th><th>Payment Mode</th><th>Status</th></tr></thead>
              <tbody>{TXNS.map((t) => (<tr key={t.id} className="border-b"><td>{t.id}</td><td>{t.date}</td><td>{t.patient}</td><td>${t.total}.00</td><td>{t.claim}</td><td>{t.mode}</td><td className={t.status === "Paid" ? "text-green-600 font-bold" : "text-amber-600 font-bold"}>{t.status}</td></tr>))}</tbody></table>
            </section>
          </div>

          {/* RIGHT 4 COLS */}
          <div className="col-span-12 lg:col-span-4 space-y-3">
            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Daily Billings Trend</div>
              <div className="flex items-end gap-1 h-[110px] mt-2">{[40, 55, 35, 70, 60, 85, 50, 95, 65, 80, 45, 60].map((h, i) => (<div key={i} className="flex-1 bg-teal-600 rounded-t" style={{ height: `${h}%` }} />))}</div>
              <div className="flex justify-between text-[10px] text-gray-500"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span></div>
            </section>

            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Revenue by Service Type</div>
              <div className="flex justify-center my-2"><div className="w-[110px] h-[110px] rounded-full" style={{ background: "conic-gradient(#0f4c4a 0 35%, #2a9d8f 35% 60%, #f4a261 60% 80%, #e76f51 80% 100%)" }}><div className="w-[60px] h-[60px] bg-white rounded-full m-[25px]" /></div></div>
              <div className="text-[11px] space-y-1"><div>● Pharmacy</div><div>● Service Type</div><div>● Service Type</div><div>● Cash</div><div>● HMO</div></div>
            </section>

            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Payment & Actions</div>
              <div className="text-[11px] font-bold mt-2">Actions</div>
              <div className="grid grid-cols-2 gap-1 mt-1 text-[11px]"><button className="bg-[#0f4c4a] text-white py-1.5 rounded">ADD SERVICE</button><button className="bg-[#0f4c4a] text-white py-1.5 rounded">APPLY CO-PAY</button><button className="bg-[#0f4c4a] text-white py-1.5 rounded">CLAIM SUBMISSION</button><button className="bg-[#0f4c4a] text-white py-1.5 rounded">BILLING</button></div>
              <div className="text-[11px] font-bold mt-3">Payment Modes</div>
              <div className="flex gap-1 mt-1">{["Cash", "Claim", "Mobile"].map((m) => (<button key={m} onClick={() => setPayMode(m)} className={`flex-1 border rounded py-1.5 text-[11px] ${payMode === m ? "bg-[#0f4c4a] text-white" : ""}`}>{m}</button>))}</div>
              <button className="w-full bg-[#0f4c4a] text-white py-2 rounded mt-3 font-bold">Process Payment</button>
            </section>

            <section className="bg-white rounded-lg p-3 border">
              <div className="font-bold">Analytical Insights (David Olatunji)</div>
              <div className="text-[11px]">Copay History</div>
              <div className="flex items-end gap-1 h-[60px] mt-1">{[30, 50, 40, 70, 55, 80].map((h, i) => (<div key={i} className="flex-1 bg-teal-600" style={{ height: `${h}%` }} />))}</div>
              <div className="font-bold mt-3">HMO Vetting Required</div>
              <div className="text-green-600 text-2xl">✓</div>
              <div className="font-bold">Claim Status Breakdown</div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
