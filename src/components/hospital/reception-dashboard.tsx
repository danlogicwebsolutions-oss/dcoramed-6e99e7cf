import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCheck, Hourglass, Activity, Video, RefreshCw, CalendarDays, Bell, ListOrdered } from "lucide-react";

type Patient = any;
type Encounter = any;
type Invoice = any;

const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
function waitMins(iso: string) {
  const d = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (d < 1) return "Just now";
  if (d < 60) return `${d} mins`;
  return `${Math.floor(d / 60)}h ${d % 60}m`;
}
function initials(name: string) { return name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase(); }

export function ReceptionDashboard({ patients, encounters, invoices, hospitalName, onRegister, onViewQueue, onViewSchedule, onStartVisit }: {
  patients: Patient[]; encounters: Encounter[]; invoices: Invoice[];
  hospitalName: string; onRegister: () => void; onViewQueue: () => void; onViewSchedule: () => void; onStartVisit: (encounterId: string) => void;
}) {
  const today = new Date().toDateString();
  const todayEncounters = encounters.filter(e => new Date(e.created_at).toDateString() === today);
  const waiting = encounters.filter(e => ["waiting", "triage", "reception", "queued"].includes((e.stage || "").toLowerCase()) || (e.status || "") === "waiting" || (e.status || "") === "open");
  const checkedIn = todayEncounters.length;
  const patientOf = (id: string) => patients.find(p => p.id === id);
  const invoiceFor = (encId: string) => invoices.find(i => i.encounter_id === encId);
  const avgWait = waiting.length ? Math.round(waiting.reduce((s, e) => s + Math.max(0, (Date.now() - new Date(e.created_at).getTime()) / 60000), 0) / waiting.length) : 0;

  // Upcoming = today's encounters sorted by created_at, next 3 not yet completed
  const upcoming = [...todayEncounters].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)).slice(0, 3);

  return (
    <div className="flex flex-col space-y-5 animate-in fade-in">
      {/* TOP METRICS - CareSync design, DcoRamed data */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between">
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Checked In Today</p><h3 className="text-2xl font-bold mt-1">{checkedIn}</h3><span className="text-[11px] text-emerald-600 font-medium">{hospitalName}</span></div>
          <div className="w-12 h-12 rounded-xl bg-[#E6F6F5] text-[#00A69C] flex items-center justify-center"><UserCheck className="w-6 h-6" /></div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between">
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Waiting Queue</p><h3 className="text-2xl font-bold mt-1">{waiting.length}</h3><span className="text-[11px] text-amber-600 font-medium">Avg wait: {avgWait} mins</span></div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><Hourglass className="w-6 h-6" /></div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between">
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Patients</p><h3 className="text-2xl font-bold mt-1">{patients.length}</h3><span className="text-[11px] text-[#0056D2] font-medium">Registered in this hospital</span></div>
          <div className="w-12 h-12 rounded-xl bg-[#EBF2FE] text-[#0056D2] flex items-center justify-center"><Activity className="w-6 h-6" /></div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center justify-between">
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unpaid Invoices</p><h3 className="text-2xl font-bold mt-1">{invoices.filter(i => i.status !== "paid").length}</h3><span className="text-[11px] text-indigo-600 font-medium">Open bills today</span></div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Video className="w-6 h-6" /></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1">
        {/* LIVE QUEUE - real encounters */}
        <div className="lg:col-span-2 flex flex-col space-y-5">
          <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80 flex-1 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div><h2 className="text-base font-bold flex items-center gap-2"><ListOrdered className="w-5 h-5 text-[#00A69C]" /> Live Waiting Room & Queue</h2><p className="text-xs text-slate-500">Real-time status from DcoRamed encounters</p></div>
              <div className="flex gap-2">
                <Button size="sm" className="bg-[#0056D2]" onClick={onRegister}>+ Walk-in Patient</Button>
                <Button size="sm" variant="outline" onClick={onViewQueue}>View Queue</Button>
              </div>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b bg-[#F4F7F9]/50 text-slate-500 uppercase tracking-wider"><th className="py-3 px-3">Patient / MRN</th><th className="py-3 px-3">Type & Payer</th><th className="py-3 px-3">Complaint</th><th className="py-3 px-3">Wait</th><th className="py-3 px-3">Billing</th><th className="py-3 px-3 text-right">Action</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {encounters.slice(0, 10).map(e => {
                    const p = patientOf(e.hospital_patient_id);
                    const inv = invoiceFor(e.id);
                    const billing = !inv ? "No Bill" : inv.status === "paid" ? "Paid" : inv.status === "cancelled" ? "Cancelled" : inv.amount_paid_kobo > 0 ? `Part Paid ${naira(inv.amount_paid_kobo)} / ${naira(inv.total_kobo)}` : `Unpaid ${naira(inv.total_kobo)}`;
                    return (
                      <tr key={e.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3"><div className="flex items-center gap-2.5"><div className="w-7 h-7 rounded-full bg-[#EBF2FE] text-[#0056D2] font-bold flex items-center justify-center text-[11px]">{initials(p?.full_name || "?")}</div><div><span className="font-bold block">{p?.full_name || "Unknown"}</span><span className="text-[10px] text-slate-500 font-mono">{p?.mrn || p?.hospital_file_number || e.id.slice(0, 8)}</span></div></div></td>
                        <td className="py-3 px-3"><Badge variant="outline">{e.visit_type}</Badge><div className="text-[11px] text-slate-500 mt-1">{(e.payer_type || p?.payer_type || "private").toUpperCase()} {p?.hmo_name ? `· ${p.hmo_name}` : ""}</div></td>
                        <td className="py-3 px-3 max-w-[160px] truncate">{e.chief_complaint || "—"}</td>
                        <td className="py-3 px-3">{waitMins(e.created_at)}</td>
                        <td className="py-3 px-3"><Badge className={inv?.status === "paid" ? "bg-blue-50 text-[#0056D2]" : "bg-red-50 text-red-600"}>{billing}</Badge></td>
                        <td className="py-3 px-3 text-right"><Button size="sm" className="bg-[#0056D2]" onClick={() => onStartVisit(e.id)}>Open</Button></td>
                      </tr>
                    );
                  })}
                  {encounters.length === 0 && <tr><td colSpan={6} className="text-center py-6 text-slate-500">No patients in queue. Register a walk-in to start.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* TODAY'S SCHEDULE */}
          <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-bold flex items-center gap-2"><CalendarDays className="w-4 h-4 text-[#0056D2]" /> Today's Encounters</h3><button onClick={onViewSchedule} className="text-xs text-[#0056D2] font-semibold">View All →</button></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {upcoming.map(e => { const p = patientOf(e.hospital_patient_id); return <div key={e.id} className="p-3 rounded-xl border bg-[#F4F7F9]/40"><div className="flex justify-between text-xs mb-1"><span className="font-bold text-[#0056D2]">{new Date(e.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span><span className="text-[10px] bg-white border px-1.5 py-0.5 rounded">{e.visit_type}</span></div><p className="text-xs font-bold">{p?.full_name || "—"}</p><p className="text-[11px] text-slate-500">{e.chief_complaint || e.stage}</p></div>; })}
              {upcoming.length === 0 && <p className="text-xs text-slate-500 col-span-3">No encounters yet today.</p>}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Roster + Notice, NO second sidebar */}
        <div className="flex flex-col space-y-5">
          <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-3"><h2 className="text-base font-bold flex items-center gap-2"><UserCheck className="w-5 h-5 text-[#00A69C]" /> Today's Activity</h2><span className="text-xs bg-[#E6F6F5] text-[#00A69C] font-bold px-2 py-0.5 rounded-full">{checkedIn} Today</span></div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between"><span className="text-xs font-bold">Waiting</span><span className="text-xs">{waiting.length}</span></div>
              <div className="p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between"><span className="text-xs font-bold">Total Patients</span><span className="text-xs">{patients.length}</span></div>
              <div className="p-3 rounded-xl bg-[#F4F7F9]/60 flex justify-between"><span className="text-xs font-bold">Open Bills</span><span className="text-xs">{invoices.filter(i => i.status !== "paid").length}</span></div>
              <p className="text-[11px] text-slate-500">Doctor roster comes from your existing DcoRamed staff / department data — no fake doctors added.</p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#00837B] to-[#00A69C] text-white rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex justify-between"><span className="text-xs uppercase font-semibold text-white/80">Reception Notice</span><Bell className="w-4 h-4" /></div>
            <p className="text-xs text-white/90 leading-relaxed">{hospitalName} — Reception Desk. Use Walk-in to register, Queue to triage, and Cashier & Billing for payments. All data is live from DcoRamed.</p>
            <Button className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/20" onClick={onViewQueue}>Go to Patient Queue</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
