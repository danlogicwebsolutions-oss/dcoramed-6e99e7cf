import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { smsPatientAboutOrder } from "@/lib/hospital-order-sms.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@tanstack/react-router";
import { BedDouble, Wind, FlaskConical, ScanLine, Stethoscope, Baby, Syringe, Pill, Receipt, HeartPulse, ShieldCheck, Wallet } from "lucide-react";

type Panel = null | "oxygen" | "lab" | "radiology";

/** Doctor actions on one patient's chart: admission, oxygen, lab and scan requests. */
export function DoctorQuickActions({ hospitalId, patientId, userId, payerType, hmoProvider }: { hospitalId: string; patientId: string; userId: string | null; payerType?: string | null; hmoProvider?: string | null }) {
  const insured = payerType === "hmo" || payerType === "nhis";
  const [panel, setPanel] = useState<Panel>(null);
  const [busy, setBusy] = useState(false);
  const [o, setO] = useState({ mode: "nasal_cannula", lpm: "2", hours: "", priority: "routine", notes: "" });
  const [tests, setTests] = useState("");

  async function openEncounter() {
    const { data } = await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", patientId)
      .is("closed_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    return (data?.id as string | undefined) ?? null;
  }

  async function sendOxygen() {
    const lpm = Number(o.lpm);
    if (!(lpm > 0 && lpm <= 60)) return toast.error("Flow rate must be 1–60 L/min");
    setBusy(true);
    const enc = await openEncounter();
    const { error } = await supabase.from("hospital_oxygen_orders").insert({
      hospital_id: hospitalId, hospital_patient_id: patientId, encounter_id: enc, delivery_mode: o.mode, target_lpm: lpm,
      target_hours: o.hours ? Number(o.hours) : null, priority: o.priority, notes: o.notes.trim() || null,
    } as never);
    setBusy(false);
    if (error) return toast.error(error.message);
    if (enc) void smsPatientAboutOrder({ data: { encounterId: enc, kind: "oxygen" } }).catch(() => {});
    toast.success("Oxygen sent to the nurses' oxygen queue");
    setPanel(null);
  }

  async function sendTests(kind: "lab" | "radiology") {
    const list = tests.split(",").map((t) => t.trim()).filter(Boolean);
    if (!list.length) return toast.error("List at least one test");
    setBusy(true);
    const enc = await openEncounter();
    if (!enc) { setBusy(false); return toast.error("This patient has no open visit. Ask reception to start a new visit first."); }
    const { error } = await supabase.from("hospital_diagnostic_orders").insert({
      hospital_id: hospitalId, encounter_id: enc, order_kind: kind, tests: list, ordered_by: userId,
    } as never);
    setBusy(false);
    if (error) return toast.error(error.message);
    void smsPatientAboutOrder({ data: { encounterId: enc, kind, detail: list.join(", ").slice(0, 150) } }).catch(() => {});
    toast.success(kind === "lab" ? "Lab request sent" : "Scan request sent");
    setTests(""); setPanel(null);
  }

  return (
    <div className="rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/10 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold"><Stethoscope className="h-4 w-4 text-primary" />Patient services</p>
        {insured ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-chart-3 px-3 py-1 text-xs font-bold text-primary-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />{payerType === "nhis" ? "NHIS" : "NHIS / HMO"}{hmoProvider ? ` · ${hmoProvider}` : ""}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-chart-4 px-3 py-1 text-xs font-bold text-primary-foreground">
            <Wallet className="h-3.5 w-3.5" />Private patient
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <Tile color="bg-chart-1" icon={BedDouble} label="Admit patient" onClick={() => document.getElementById(`admit-${patientId}`)?.scrollIntoView({ behavior: "smooth" })} />
        <Tile color="bg-chart-2" icon={Wind} label="Oxygen" active={panel === "oxygen"} onClick={() => setPanel(panel === "oxygen" ? null : "oxygen")} />
        <Tile color="bg-chart-3" icon={FlaskConical} label="Lab test" active={panel === "lab"} onClick={() => setPanel(panel === "lab" ? null : "lab")} />
        <Tile color="bg-chart-5" icon={ScanLine} label="Scan / X-ray" active={panel === "radiology"} onClick={() => setPanel(panel === "radiology" ? null : "radiology")} />
        <TileLink color="bg-chart-4" icon={Baby} label="Antenatal" to="/hospital-reception" />
        <TileLink color="bg-destructive" icon={Syringe} label="Injections / IV" to="/hospital-injections" />
        <TileLink color="bg-chart-1" icon={Pill} label="Prescribe" to="/hospital-doctor" />
        <TileLink color="bg-chart-3" icon={HeartPulse} label="Nursing care" to="/hospital-care" />
        <TileLink color="bg-chart-5" icon={BedDouble} label="Wards" to="/hospital-admissions" />
        <TileLink color="bg-chart-2" icon={Receipt} label={insured ? "NHIS billing" : "Billing"} to="/hospital-billing" />
      </div>
      {panel === "oxygen" ? (
        <div className="grid gap-2 sm:grid-cols-5">
          <select className="h-9 rounded-md border bg-background px-2 text-sm" value={o.mode} onChange={(e) => setO({ ...o, mode: e.target.value })}>
            <option value="nasal_cannula">Nasal cannula</option><option value="face_mask">Face mask</option>
            <option value="non_rebreather">Non-rebreather</option><option value="venturi">Venturi</option><option value="ventilator">Ventilator</option>
          </select>
          <Input type="number" placeholder="L/min" value={o.lpm} onChange={(e) => setO({ ...o, lpm: e.target.value })} />
          <Input type="number" placeholder="Hours (blank = continuous)" value={o.hours} onChange={(e) => setO({ ...o, hours: e.target.value })} />
          <select className="h-9 rounded-md border bg-background px-2 text-sm" value={o.priority} onChange={(e) => setO({ ...o, priority: e.target.value })}>
            <option value="stat">Stat</option><option value="urgent">Urgent</option><option value="routine">Routine</option>
          </select>
          <Button size="sm" disabled={busy} onClick={() => void sendOxygen()}>Send oxygen</Button>
        </div>
      ) : null}

      {panel === "lab" || panel === "radiology" ? (
        <div className="flex flex-wrap gap-2">
          <Input className="flex-1 min-w-[14rem]" value={tests} onChange={(e) => setTests(e.target.value)}
            placeholder={panel === "lab" ? "e.g. FBC, Malaria parasite, Urinalysis" : "e.g. Chest X-ray, Abdominal ultrasound"} />
          <Button size="sm" disabled={busy} onClick={() => void sendTests(panel)}>Send request</Button>
        </div>
      ) : null}
    </div>
  );
}

type IconT = typeof Wind;
const tileCls = "flex flex-col items-center justify-center gap-1 rounded-xl p-3 text-center text-xs font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function Tile({ color, icon: Icon, label, onClick, active }: { color: string; icon: IconT; label: string; onClick: () => void; active?: boolean }) {
  return <button type="button" onClick={onClick} aria-pressed={active} className={`${tileCls} ${color} ${active ? "ring-2 ring-foreground" : ""}`}><Icon className="h-5 w-5" />{label}</button>;
}
function TileLink({ color, icon: Icon, label, to }: { color: string; icon: IconT; label: string; to: "/hospital-reception" | "/hospital-injections" | "/hospital-doctor" | "/hospital-care" | "/hospital-admissions" | "/hospital-billing" }) {
  return <Link to={to} className={`${tileCls} ${color}`}><Icon className="h-5 w-5" />{label}</Link>;
}
