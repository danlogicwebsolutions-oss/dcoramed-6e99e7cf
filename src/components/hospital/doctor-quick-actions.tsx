import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { smsPatientAboutOrder } from "@/lib/hospital-order-sms.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BedDouble, Wind, FlaskConical, ScanLine, Stethoscope } from "lucide-react";

type Panel = null | "oxygen" | "lab" | "radiology";

/** Doctor actions on one patient's chart: admission, oxygen, lab and scan requests. */
export function DoctorQuickActions({ hospitalId, patientId, userId }: { hospitalId: string; patientId: string; userId: string | null }) {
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
    <div className="rounded-lg border bg-secondary/30 p-3 space-y-3">
      <p className="flex items-center gap-2 text-sm font-semibold"><Stethoscope className="h-4 w-4 text-primary" />Doctor requests</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => document.getElementById(`admit-${patientId}`)?.scrollIntoView({ behavior: "smooth" })}>
          <BedDouble className="h-4 w-4" />Admission
        </Button>
        <Button size="sm" variant={panel === "oxygen" ? "default" : "outline"} onClick={() => setPanel(panel === "oxygen" ? null : "oxygen")}><Wind className="h-4 w-4" />Oxygen</Button>
        <Button size="sm" variant={panel === "lab" ? "default" : "outline"} onClick={() => setPanel(panel === "lab" ? null : "lab")}><FlaskConical className="h-4 w-4" />Lab test</Button>
        <Button size="sm" variant={panel === "radiology" ? "default" : "outline"} onClick={() => setPanel(panel === "radiology" ? null : "radiology")}><ScanLine className="h-4 w-4" />Scan / X-ray</Button>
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
