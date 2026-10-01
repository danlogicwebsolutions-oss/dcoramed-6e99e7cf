import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BedDouble, Loader2 } from "lucide-react";

export type AdmissionStatus = "outpatient" | "observation" | "admitted" | "discharged";

const STATUS_STYLE: Record<AdmissionStatus, { label: string; color: string }> = {
  outpatient: { label: "Outpatient", color: "#10B981" },
  observation: { label: "Observation", color: "#F59E0B" },
  admitted: { label: "Admitted", color: "#EF4444" },
  discharged: { label: "Discharged", color: "#8B5CF6" },
};

export function AdmissionStatusBadge({ status }: { status: AdmissionStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: `${s.color}1f`, color: s.color, border: `1px solid ${s.color}66` }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
      {s.label}
    </span>
  );
}

type Admission = {
  id: string;
  ward_name: string;
  bed_number: string;
  admission_reason: string;
  attending_doctor: string;
  status: AdmissionStatus;
  admitted_at: string;
  discharged_at: string | null;
};

/** Inpatient admission log + "Admit Patient" action. Doctors and nurses only (enforced by RLS too). */
export function AdmissionPanel({ hospitalId, patientId }: { hospitalId: string; patientId: string }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<Admission[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ ward: "", bed: "", reason: "", doctor: "", status: "admitted" as AdmissionStatus });

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("hospital_admissions")
      .select("id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at")
      .eq("hospital_patient_id", patientId)
      .order("admitted_at", { ascending: false });
    setRows((data ?? []) as Admission[]);
  }, [patientId]);

  useEffect(() => { void load(); }, [load]);

  const current: AdmissionStatus = rows[0]?.status ?? "outpatient";

  async function admit() {
    if (!form.ward.trim() || !form.bed.trim() || !form.reason.trim() || !form.doctor.trim()) {
      toast.error("Fill in ward, bed, reason and attending doctor.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("hospital_admissions").insert({
      hospital_id: hospitalId,
      hospital_patient_id: patientId,
      ward_name: form.ward.trim(),
      bed_number: form.bed.trim(),
      admission_reason: form.reason.trim(),
      attending_doctor: form.doctor.trim(),
      status: form.status,
      admitted_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Patient admitted");
    setOpen(false);
    setForm({ ward: "", bed: "", reason: "", doctor: "", status: "admitted" });
    void load();
  }

  async function setStatus(id: string, status: AdmissionStatus) {
    const { error } = await supabase
      .from("hospital_admissions")
      .update({ status, discharged_at: status === "discharged" ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }

  return (
    <div className="space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <BedDouble className="h-4 w-4 text-primary" /> Admission status <AdmissionStatusBadge status={current} />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><BedDouble className="h-4 w-4" /> Admit Patient</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Admit patient</DialogTitle></DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>Ward name</Label><Input value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} placeholder="Male Medical Ward" /></div>
              <div className="space-y-1"><Label>Bed number</Label><Input value={form.bed} onChange={(e) => setForm({ ...form, bed: e.target.value })} placeholder="B-12" /></div>
              <div className="space-y-1 sm:col-span-2"><Label>Attending doctor</Label><Input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} placeholder="Dr. Ada Obi" /></div>
              <div className="space-y-1 sm:col-span-2"><Label>Admission reason</Label><Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Status</Label>
                <div className="flex gap-2">
                  {(["admitted", "observation"] as AdmissionStatus[]).map((s) => (
                    <Button key={s} type="button" size="sm" variant={form.status === s ? "default" : "outline"} onClick={() => setForm({ ...form, status: s })}>
                      {STATUS_STYLE[s].label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <Button onClick={() => void admit()} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Confirm admission</Button>
          </DialogContent>
        </Dialog>
      </div>
      {rows.length ? (
        <ul className="space-y-1 text-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-secondary/40 p-2">
              <span>
                <AdmissionStatusBadge status={r.status} />{" "}
                <span className="font-medium">{r.ward_name} · Bed {r.bed_number}</span>
                <span className="block text-xs text-muted-foreground">
                  {new Date(r.admitted_at).toLocaleString("en-NG")} · {r.attending_doctor} · {r.admission_reason}
                  {r.discharged_at ? ` · Discharged ${new Date(r.discharged_at).toLocaleString("en-NG")}` : ""}
                </span>
              </span>
              {r.status !== "discharged" ? (
                <span className="flex gap-1">
                  {r.status === "observation" ? <Button size="sm" variant="outline" onClick={() => void setStatus(r.id, "admitted")}>Admit</Button> : null}
                  <Button size="sm" variant="outline" onClick={() => void setStatus(r.id, "discharged")}>Discharge</Button>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : <p className="text-xs text-muted-foreground">No admissions on record.</p>}
    </div>
  );
}
