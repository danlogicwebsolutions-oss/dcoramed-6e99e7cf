import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Activity, ArrowRight, CalendarDays, Heart, MessageSquare, ShieldCheck, Stethoscope, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Visit = { id: string; patientId: string; name: string; time: string | null; detail: string; status: string };
type Vital = { recorded_at: string; pulse_bpm: number | null; spo2_percent: number | null; systolic_bp: number | null; diastolic_bp: number | null };

export function DoctorOverview({ hospitalId, onSelectVisit }: { hospitalId?: string | null; onSelectVisit?: (id: string) => void }) {
  const { user, profile } = useAuth();
  const hospitalCtx = useHospital();
  const staffNo = hospitalId ? hospitalCtx.staffNumber : profile?.profile_number ?? null;
  const [visits, setVisits] = useState<Visit[]>([]);
  const [selected, setSelected] = useState("");
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [patientCount, setPatientCount] = useState<number | null>(null);
  const [specialty, setSpecialty] = useState("Doctor");
  const [license, setLicense] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function load() {
      if (!user) return;
      setLoading(true);
      setError(false);
      const { data: provider } = await supabase.from("providers").select("id, specialty, mdcn_folio").eq("user_id", user.id).maybeSingle();
      if (cancelled) return;
      setSpecialty(provider?.specialty || "Doctor");
      setLicense(provider?.mdcn_folio ?? null);
      if (hospitalId) {
        const { data, error: loadError } = await supabase.from("hospital_encounters")
          .select("id, hospital_patient_id, created_at, chief_complaint, stage, patient:hospital_patients(full_name)")
          .eq("hospital_id", hospitalId).eq("status", "open").in("stage", ["doctor", "review", "diagnostics"]).order("created_at");
        const { count } = await supabase.from("hospital_patients").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId);
        if (cancelled) return;
        const next = (data ?? []).map((row) => ({ id: row.id, patientId: row.hospital_patient_id, name: row.patient?.full_name ?? "Patient", time: row.created_at, detail: row.chief_complaint ?? "Consultation", status: row.stage === "review" ? "Doctor review" : row.stage === "diagnostics" ? "Diagnostics" : "Waiting" }));
        setVisits(next);
        setSelected((current) => next.some((v) => v.id === current) ? current : next[0]?.id ?? "");
        setPatientCount(count);
        setError(Boolean(loadError));
      } else if (provider) {
        const { data, error: loadError } = await supabase.from("bookings").select("id, patient_id, scheduled_at, reason, status, patient:patients(full_name)").eq("provider_id", provider.id).order("scheduled_at", { ascending: true });
        if (cancelled) return;
        const all = data ?? [];
        const today = new Date().toDateString();
        const next = all.filter((row) => row.scheduled_at && new Date(row.scheduled_at).toDateString() === today && row.status !== "cancelled").map((row) => ({ id: row.id, patientId: row.patient_id, name: row.patient?.full_name ?? "Patient", time: row.scheduled_at, detail: row.reason ?? "Consultation", status: row.status.replaceAll("_", " ") }));
        setVisits(next);
        setSelected((current) => next.some((v) => v.id === current) ? current : next[0]?.id ?? "");
        setPatientCount(new Set(all.map((row) => row.patient_id)).size);
        setError(Boolean(loadError));
      }
      setLoading(false);
    }
    void load();
    const channel = hospitalId ? supabase.channel(`doctor-overview-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe() : null;
    return () => { cancelled = true; if (channel) void supabase.removeChannel(channel); };
  }, [user?.id, hospitalId]);

  useEffect(() => {
    setVitals([]);
    if (!selected) return;
    let cancelled = false;
    const request = hospitalId
      ? supabase.from("hospital_vitals").select("recorded_at, pulse_bpm, spo2_percent, systolic_bp, diastolic_bp").eq("encounter_id", selected).order("recorded_at")
      : supabase.from("booking_vitals").select("recorded_at, pulse_bpm, spo2_percent, systolic_bp, diastolic_bp").eq("booking_id", selected).order("recorded_at");
    void request.then(({ data }) => { if (!cancelled) setVitals(data ?? []); });
    return () => { cancelled = true; };
  }, [selected, hospitalId]);

  const latest = vitals.at(-1);
  const selectedVisit = visits.find((v) => v.id === selected);
  const name = profile?.full_name ?? "Doctor";
  const doctorName = /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`;

  return (
    <div className="doctor-overview space-y-6">
      <section className="doctor-profile-surface" aria-label="Doctor profile">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
          <ProfileAvatar path={profile?.avatar_url} name={name} className="h-28 w-28 text-3xl sm:h-36 sm:w-36" />
          <div className="min-w-0">
            <h2 className="break-words text-2xl font-bold text-primary sm:text-3xl">{doctorName}</h2>
            <p className="mt-2 text-sm sm:text-base">{specialty}{license ? ` · License: ${license}` : staffNo ? ` · ${staffNo}` : ""}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-primary"><span className="h-2.5 w-2.5 rounded-full bg-chart-3" /> Signed in · {hospitalId ? "Hospital practice" : "Independent practice"}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="doctor-profile-chip"><span className="bg-accent text-accent-foreground"><Heart /></span><strong>{patientCount ?? "—"}</strong> Patients</span>
          <span className="doctor-profile-chip"><span className="bg-primary text-primary-foreground"><CalendarDays /></span><strong>{visits.length}</strong> {hospitalId ? "In queue" : "Today"}</span>
          <span className="doctor-profile-chip"><span className="bg-accent text-accent-foreground"><ShieldCheck /></span>{staffNo ?? "Clinical workspace"}</span>
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/80 sm:ml-auto"><Link to="/profile">View full profile</Link></Button>
          <Button asChild variant="outline"><Link to="/messages"><MessageSquare /> Messages</Link></Button>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.2fr)]">
        <section className="doctor-panel" aria-label={hospitalId ? "Patient queue" : "Today's appointments"}>
          <h2 className="doctor-panel-heading"><span className="doctor-heading-icon"><CalendarDays /></span>{hospitalId ? "Today's patient queue" : "Today's appointments"}</h2>
          <div className="p-5 sm:p-6">
            {loading ? <p className="py-8 text-sm text-muted-foreground">Loading appointments…</p> : error ? <p role="alert" className="py-8 text-sm text-destructive">The patient queue could not be loaded.</p> : visits.length === 0 ? <p className="py-8 text-sm text-muted-foreground">{hospitalId ? "No patients waiting for consultation." : "No appointments scheduled for today."}</p> : (
              <ol className="doctor-timeline">
                {visits.slice(0, 6).map((visit, index) => (
                  <li key={visit.id}>
                    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${index === 0 ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}`}>{visit.time ? new Date(visit.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Unscheduled"}</span>
                    <Button variant="link" className="mt-2 h-auto max-w-full justify-start whitespace-normal p-0 text-left text-lg font-bold text-foreground" onClick={() => { setSelected(visit.id); onSelectVisit?.(visit.id); }}>{visit.name}</Button>
                    <p className="mt-1 text-sm text-muted-foreground">{visit.detail} · <span className="capitalize">{visit.status}</span></p>
                  </li>
                ))}
              </ol>
            )}
            <Button asChild variant="link" className="mt-4 px-0"><Link to={hospitalId ? "/hospital-doctor" : "/appointments"}>{hospitalId ? "Open doctor workstation" : "View all appointments"}<ArrowRight /></Link></Button>
          </div>
        </section>

        <div className="min-w-0 space-y-6">
          <section className="doctor-panel p-5 sm:p-6" aria-label="Patient vitals overview">
            <h2 className="flex items-center gap-3 text-xl font-bold text-primary"><span className="doctor-heading-icon"><Activity /></span>Patient vitals overview</h2>
            <div className="my-4">
              {visits.length ? <Select value={selected} onValueChange={setSelected}><SelectTrigger aria-label="Patient for vitals"><SelectValue /></SelectTrigger><SelectContent>{visits.map((visit) => <SelectItem key={visit.id} value={visit.id}>{visit.name}</SelectItem>)}</SelectContent></Select> : <p className="text-sm text-muted-foreground">No patient selected</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[{ label: "Heart rate", value: latest?.pulse_bpm, unit: "bpm", icon: Heart }, { label: "Blood oxygen", value: latest?.spo2_percent, unit: "%", icon: Activity }, { label: "Blood pressure", value: latest?.systolic_bp != null && latest.diastolic_bp != null ? `${latest.systolic_bp}/${latest.diastolic_bp}` : null, unit: "mmHg", icon: Stethoscope }].map((metric) => <div key={metric.label} className="min-w-0 rounded-2xl bg-card p-3 shadow-soft"><div className="flex items-center gap-2 text-xs"><metric.icon className="h-4 w-4 shrink-0 text-primary" />{metric.label}</div><p className="mt-3 text-xl font-bold text-primary">{metric.value ?? "—"}<span className="ml-1 text-xs font-normal text-muted-foreground">{metric.unit}</span></p></div>)}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{latest ? `Recorded ${new Date(latest.recorded_at).toLocaleString()}` : "No vitals recorded for this visit."}</p>
          </section>
          <section className="doctor-panel p-5 sm:p-6" aria-label="Patient vitals trend">
            <h2 className="text-xl font-bold text-primary">Vitals trend</h2>
            <p className="mt-1 text-sm text-muted-foreground">{selectedVisit?.name ?? "Patient"} · Current visit</p>
            <VitalsTrend vitals={vitals} />
          </section>
        </div>
      </div>
    </div>
  );
}

function VitalsTrend({ vitals }: { vitals: Vital[] }) {
  if (vitals.length < 2) return <div className="mt-5 grid min-h-44 place-items-center rounded-xl border border-dashed px-4 text-center text-sm text-muted-foreground">{vitals.length ? "A trend appears after a second reading for this visit." : "No recorded readings for this visit."}</div>;
  const points = vitals.slice(-12);
  const values = points.flatMap((v) => [v.pulse_bpm, v.spo2_percent]).filter((v): v is number => v != null);
  if (!values.length) return <p className="py-8 text-sm text-muted-foreground">No heart rate or oxygen readings recorded.</p>;
  const min = Math.min(...values) - 5;
  const max = Math.max(...values) + 5;
  const path = (key: "pulse_bpm" | "spo2_percent") => points.map((v, i) => v[key] == null ? "" : `${i === 0 || points[i - 1]?.[key] == null ? "M" : "L"}${30 + i * 440 / Math.max(1, points.length - 1)},${150 - (Number(v[key]) - min) / (max - min) * 120}`).join(" ");
  return <><div className="mt-4 flex flex-wrap justify-end gap-4 text-xs"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Heart rate (bpm)</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" />Blood oxygen (%)</span></div><svg viewBox="0 0 500 185" className="mt-3 w-full" role="img" aria-label="Heart rate and blood oxygen readings for the selected visit">{[30, 70, 110, 150].map((y) => <line key={y} x1="30" x2="470" y1={y} y2={y} className="stroke-border" />)}<path d={path("pulse_bpm")} fill="none" className="stroke-primary" strokeWidth="3" /><path d={path("spo2_percent")} fill="none" className="stroke-accent" strokeWidth="3" />{points.map((v, i) => <text key={`${v.recorded_at}-${i}`} x={30 + i * 440 / Math.max(1, points.length - 1)} y="178" textAnchor="middle" className="fill-muted-foreground text-[10px]">{new Date(v.recorded_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</text>)}</svg></>;
}