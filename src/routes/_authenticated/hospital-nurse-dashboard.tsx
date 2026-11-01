import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, Bell, BedDouble, CheckSquare, Clock, FileText, Flag, Heart, HeartPulse, LayoutGrid, ListChecks, Loader2, Pill, Plus, RefreshCw,
  Search, SendHorizontal, Stethoscope, Syringe, UserRound, Users, X,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { useMyAvatar } from "@/hooks/use-my-avatar";
import { useHospitalLogo } from "@/hooks/use-hospital-logo";

export const Route = createFileRoute("/_authenticated/hospital-nurse-dashboard")({
  head: () => ({
    meta: [
      { title: "Nurse Dashboard" },
      { name: "description", content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring." },
      { property: "og:title", content: "Nurse Dashboard" },
      { property: "og:description", content: "Nurse dashboard with triage queue, vitals entry, ward occupancy, medications and monitoring." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NurseDashboard,
});

type Any = Record<string, any>;
const db = supabase as any;

function initials(name?: string | null) {
  return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function hhmm(iso?: string | null) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
}
function age(dob?: string | null) {
  return dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000)) : null;
}
function waitMin(iso: string) { return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); }
function priority(waited: number) {
  if (waited >= 45) return { label: "HIGH", cls: "bg-destructive text-destructive-foreground" };
  if (waited >= 20) return { label: "MEDIUM", cls: "bg-accent text-accent-foreground" };
  return { label: "LOW", cls: "bg-primary text-primary-foreground" };
}

const EMPTY = { patient: "", temperature_c: "", pulse_bpm: "", bp: "", spo2_percent: "", respiratory_rate: "", pain_score: "", notes: "" };

function NurseDashboard() {
  const ctx = useHospital();
  const { url: avatarUrl } = useMyAvatar();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);

  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<Any | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [triage, setTriage] = useState<Any[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [admittedToday, setAdmittedToday] = useState(0);
  const [wards, setWards] = useState<Any[]>([]);
  const [meds, setMeds] = useState<Any[]>([]);
  const [vitals, setVitals] = useState<Any[]>([]);
  const [form, setForm] = useState({ ...EMPTY });
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [updatedAt, setUpdatedAt] = useState(new Date());

  const load = useCallback(async () => {
    if (!hospitalId || !user) { setLoading(false); return; }
    setLoading(true);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    try {
      const [st, tri, open, adm, wd, md, vt] = await Promise.all([
        db.from("hospital_staff").select("id, full_name, staff_code, department_id").eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
        db.from("hospital_encounters").select("id, created_at, chief_complaint, patient:hospital_patients(id, full_name, mrn, date_of_birth)")
          .eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "triage").order("created_at"),
        db.from("hospital_encounters").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId).eq("status", "open"),
        db.from("hospital_admissions").select("id", { count: "exact", head: true }).eq("hospital_id", hospitalId).gte("admitted_at", today.toISOString()),
        db.from("hospital_wards").select("id, ward_name, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name"),
        db.from("hospital_prescriptions").select("id, medication, dosage, route, frequency, created_at, encounter:hospital_encounters(patient:hospital_patients(full_name, mrn))")
          .eq("hospital_id", hospitalId).eq("injection_status", "pending").order("created_at").limit(6),
        db.from("hospital_vitals").select("id, created_at, pulse_bpm, spo2_percent, temperature_c").eq("hospital_id", hospitalId)
          .gte("created_at", new Date(Date.now() - 4 * 3600000).toISOString()).order("created_at"),
      ]);
      if (tri.error) throw tri.error;
      setStaff(st.data ?? null);
      if (st.data?.department_id) {
        const { data } = await db.from("hospital_departments").select("name").eq("id", st.data.department_id).maybeSingle();
        setDepartment(data?.name ?? null);
      }
      setTriage(tri.data ?? []);
      setOpenCount(open.count ?? 0);
      setAdmittedToday(adm.count ?? 0);
      setWards(wd.data ?? []);
      setMeds(md.data ?? []);
      setVitals(vt.data ?? []);
      setUpdatedAt(new Date());
    } catch (e: any) {
      toast.error(e.message ?? "Could not load the nurse dashboard");
    } finally { setLoading(false); }
  }, [hospitalId, user]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const ch = supabase.channel(`nurse-dash-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, load]);

  const occupancy = useMemo(() => {
    const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
    const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);
    return { total, used, pct: total ? Math.round((used / total) * 100) : 0 };
  }, [wards]);

  const latest = vitals[vitals.length - 1] ?? null;
  const trend = vitals.filter((v) => v.pulse_bpm != null).map((v) => ({ t: hhmm(v.created_at), hr: Number(v.pulse_bpm) }));
  const critical = triage.filter((r) => waitMin(r.created_at) >= 45).length + wards.filter((w) => w.total_beds && w.occupied_beds >= w.total_beds).length;
  const visible = triage.filter((r) => !search.trim() || [r.patient?.full_name, r.patient?.mrn, r.chief_complaint].some((v) => String(v ?? "").toLowerCase().includes(search.toLowerCase())));

  const submitVitals = async (sendToDoctor: boolean) => {
    if (!hospitalId) return;
    if (!form.patient) return toast.error("Choose a patient from the triage queue");
    const payload: Any = { hospital_id: hospitalId, encounter_id: form.patient, notes: form.notes.trim() || null };
    for (const k of ["temperature_c", "pulse_bpm", "spo2_percent", "respiratory_rate", "pain_score"] as const) {
      const v = (form as Any)[k]; if (v !== "" && !isNaN(Number(v))) payload[k] = Number(v);
    }
    if (form.bp) {
      const [s, d] = form.bp.split("/").map((x) => Number(x.trim()));
      if (!isNaN(s)) payload.systolic_bp = s;
      if (!isNaN(d)) payload.diastolic_bp = d;
    }
    setBusy(true);
    try {
      const { error } = await db.from("hospital_vitals").insert(payload);
      if (error) throw error;
      if (sendToDoctor) {
        const { error: e2 } = await db.from("hospital_encounters").update({ stage: "doctor", status: "open" }).eq("id", form.patient).eq("hospital_id", hospitalId);
        if (e2) throw e2;
      }
      toast.success(sendToDoctor ? "Vitals saved and patient sent to doctor" : "Vitals saved");
      setForm({ ...EMPTY });
      void load();
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };

  if (ctx.loading || (loading && hospitalId && !triage.length && !wards.length)) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  }
  if (!hospitalId) {
    return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground">Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff.</div>;
  }

  const nurseName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Nurse";
  const card = "rounded-2xl border border-border bg-card shadow-sm";
  const field = "w-full rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm outline-none focus:border-primary";

  return (
    <div className="min-h-screen bg-muted p-3 sm:p-6">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-background shadow-xl">
        <header className="flex flex-wrap items-center gap-4 bg-primary px-5 py-5 text-primary-foreground sm:px-8">
          <div className="flex items-center gap-3">
            {logoUrl
              ? <img src={logoUrl} alt={ctx.hospital?.name ?? "Hospital logo"} className="h-12 w-12 rounded-lg bg-card object-contain p-1" />
              : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-foreground/15"><HeartPulse className="h-6 w-6 text-accent" /></div>}
            <div>
              <div className="text-xl font-bold uppercase tracking-wide sm:text-2xl">{ctx.hospital?.name || "Hospital"}</div>
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground/80">Nurse Dashboard</div>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 rounded-lg bg-primary-foreground/10 px-3 py-2">
              <Search className="h-4 w-4" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient..." className="w-40 bg-transparent text-sm outline-none placeholder:text-primary-foreground/60" />
              {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X className="h-4 w-4" /></button>}
            </label>
            <button onClick={() => document.getElementById("triage-queue")?.scrollIntoView({ behavior: "smooth" })} className="relative" aria-label="Patients waiting">
              <Bell className="h-6 w-6" />
              {triage.length > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">{triage.length}</span>}
            </button>
            <div className="text-right">
              <div className="font-semibold">{nurseName}</div>
              <div className="text-xs text-primary-foreground/80">On Duty • Staff No. {staff?.staff_code || "—"}</div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">{initials(nurseName)}</div>
          </div>
        </header>

        <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_1.4fr_1.2fr]">
          {/* Left: shift card + shortcuts */}
          <div className="space-y-5">
            <div className={`${card} p-5`}>
              <div className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">Navigation</div>
              <div className="space-y-1">
                {[
                  { label: "Dashboard", icon: LayoutGrid, go: () => window.scrollTo({ top: 0, behavior: "smooth" }), active: true },
                  { label: "Patients", icon: Users, go: () => navigate({ to: "/hospital-patients" }) },
                  { label: "Triage", icon: Flag, go: () => navigate({ to: "/hospital-nurse" }) },
                  { label: "Vitals Entry", icon: HeartPulse, go: () => document.getElementById("vitals-form")?.scrollIntoView({ behavior: "smooth" }) },
                  { label: "Medications", icon: Pill, go: () => navigate({ to: "/hospital-injections" }) },
                  { label: "Ward Management", icon: BedDouble, go: () => navigate({ to: "/hospital-wards" }) },
                  { label: "Patient Monitoring", icon: Heart, go: () => navigate({ to: "/hospital-icu" }) },
                  { label: "Tasks", icon: ListChecks, go: () => document.getElementById("nurse-tasks")?.scrollIntoView({ behavior: "smooth" }) },
                  { label: "Reports", icon: FileText, go: () => navigate({ to: "/hospital-injections" }) },
                ].map((l) => (
                  <button key={l.label} onClick={l.go} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${l.active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${l.active ? "bg-white/20" : ["bg-vivid-teal","bg-vivid-amber","bg-vivid-violet","bg-vivid-rose","bg-vivid-sky"][l.label.length % 5]}`}><l.icon className="h-4 w-4" /></span>{l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-vivid-teal p-5 shadow-lg">
              <div className="flex items-center gap-3">
                <Link to="/my-profile" aria-label="Change profile photo">{avatarUrl ? <img src={avatarUrl} alt="" className="h-14 w-14 rounded-full object-cover ring-4 ring-white/30" /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground ring-4 ring-white/30">{initials(nurseName)}</div>}</Link>
                <div>
                  <div className="text-xs opacity-80">My Shift</div>
                  <div className="font-semibold">{nurseName}</div>
                  <div className="text-xs opacity-80">{department || "Nursing"}</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-white/20 px-2 py-1">Staff No: {staff?.staff_code || "—"}</span>
                <span className="rounded-md bg-white/20 px-2 py-1">Dept: {department || "Nursing"}</span>
              </div>
              <Link to="/my-profile" className="mt-4 block rounded-lg bg-accent py-2 text-center text-sm font-semibold text-accent-foreground hover:opacity-90">View Profile</Link>
            </div>
          </div>

          {/* Middle */}
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Patients Under Care", value: openCount, sub: `+${admittedToday} admitted today`, cls: "bg-vivid-teal", icon: UserRound, to: "/hospital-patients" },
                { label: "Pending Vitals", value: triage.length, sub: "In triage", cls: "bg-vivid-amber", icon: HeartPulse, to: "/hospital-nurse" },
                { label: "Meds Due", value: meds.length, sub: meds[0] ? `Next: ${meds[0].medication}` : "None pending", cls: "bg-vivid-violet", icon: Syringe, to: "/hospital-injections" },
                { label: "Critical Alerts", value: critical, sub: "High priority", cls: "bg-vivid-rose", icon: AlertTriangle, to: "/hospital-nurse" },
              ].map((m) => (
                <Link key={m.label} to={m.to as "/hospital-nurse"} className={`relative block overflow-hidden rounded-2xl p-4 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${m.cls}`}>
                  <m.icon className="absolute -right-2 -top-2 h-14 w-14 opacity-20" />
                  <div className="text-xs font-semibold opacity-90">{m.label}</div>
                  <div className="text-3xl font-extrabold">{m.value}</div>
                  <div className="mt-1 flex items-center gap-1 truncate text-[11px] opacity-90"><m.icon className="h-3 w-3 shrink-0" />{m.sub}</div>
                </Link>
              ))}
            </div>

            <div id="triage-queue" className={`${card} p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-rose" />Triage Queue</h2>
                  <p className="text-xs text-muted-foreground">Updated {hhmm(updatedAt.toISOString())}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => void load()} className="rounded-lg border border-border p-2 hover:bg-muted" aria-label="Refresh"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button>
                </div>
              </div>
              <div className="mt-3 divide-y divide-border">
                {visible.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No patients waiting for triage.</p>}
                {visible.map((r) => {
                  const w = waitMin(r.created_at); const pr = priority(w); const a = age(r.patient?.date_of_birth);
                  return (
                    <button key={r.id} onClick={() => setForm((f) => ({ ...f, patient: r.id }))} className={`flex w-full items-center gap-3 py-3 text-left hover:bg-muted/50 ${form.patient === r.id ? "bg-muted" : ""}`}>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${pr.cls}`}>{pr.label}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{r.patient?.full_name} — {r.chief_complaint || "No complaint"}</div>
                        <div className="text-xs text-muted-foreground">{r.patient?.mrn}{a != null ? ` • Age ${a}` : ""} • Wait: {w}m</div>
                      </div>
                      <span className="text-xs text-muted-foreground">{hhmm(r.created_at)}</span>
                    </button>
                  );
                })}
              </div>

              <div id="vitals-form" className="mt-5 border-t border-border pt-4">
                <h3 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-sky" />Vitals Entry Form</h3>
                <p className="mb-3 text-xs text-muted-foreground">Record latest patient vitals</p>
                <div className="grid grid-cols-[1fr_1.3fr] items-center gap-x-4 gap-y-2 text-sm">
                  <label>Patient</label>
                  <select className={field} value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                    <option value="">Select from triage queue</option>
                    {triage.map((r) => <option key={r.id} value={r.id}>{r.patient?.full_name} ({r.patient?.mrn})</option>)}
                  </select>
                  <label>Temperature (°C)</label><input className={field} inputMode="decimal" placeholder="37.2" value={form.temperature_c} onChange={(e) => setForm({ ...form, temperature_c: e.target.value })} />
                  <label>Heart Rate (bpm)</label><input className={field} inputMode="numeric" placeholder="82" value={form.pulse_bpm} onChange={(e) => setForm({ ...form, pulse_bpm: e.target.value })} />
                  <label>Blood Pressure</label><input className={field} placeholder="120/80" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} />
                  <label>SpO₂ (%)</label><input className={field} inputMode="numeric" placeholder="96" value={form.spo2_percent} onChange={(e) => setForm({ ...form, spo2_percent: e.target.value })} />
                  <label>Resp Rate (bpm)</label><input className={field} inputMode="numeric" placeholder="18" value={form.respiratory_rate} onChange={(e) => setForm({ ...form, respiratory_rate: e.target.value })} />
                  <label>Pain Scale (0-10)</label>
                  <select className={field} value={form.pain_score} onChange={(e) => setForm({ ...form, pain_score: e.target.value })}>
                    <option value="">—</option>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <label className="mt-3 block text-sm">Notes</label>
                <textarea rows={2} className={field} placeholder="Enter notes, symptoms, observations..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-2">
                  <button onClick={() => setForm({ ...EMPTY })} className="rounded-lg bg-muted py-2.5 text-sm font-semibold">Clear</button>
                  <button disabled={busy} onClick={() => void submitVitals(true)} className="flex items-center justify-center gap-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><SendHorizontal className="h-4 w-4" />Submit Vitals</button>
                </div>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className={`${card} space-y-6 p-5`}>
            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-teal" />Ward Management</h2>
              <p className="text-xs text-muted-foreground">Occupancy Overview</p>
              <div className="mt-3 flex justify-between text-sm font-semibold"><span>Total Occupancy</span><span>{occupancy.used}/{occupancy.total} Beds • {occupancy.pct}%</span></div>
              <div className="mt-1 h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full bg-vivid-teal" style={{ width: `${occupancy.pct}%` }} /></div>
              <div className="mt-3 space-y-2">
                {wards.length === 0 && <p className="text-sm text-muted-foreground">No wards set up yet.</p>}
                {wards.map((w) => {
                  const full = w.total_beds && w.occupied_beds >= w.total_beds;
                  const tight = !full && w.total_beds && w.occupied_beds / w.total_beds >= 0.8;
                  return (
                    <Link key={w.id} to="/hospital-wards" className="flex items-center justify-between text-sm hover:underline">
                      <span>{w.ward_name} – {w.occupied_beds ?? 0}/{w.total_beds ?? 0} Beds</span>
                      <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${full ? "bg-destructive text-destructive-foreground" : tight ? "bg-accent text-accent-foreground" : "bg-primary/15 text-primary"}`}>{full ? "Full" : tight ? "Critical" : "Available"}</span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-violet" />Medication Administration</h2>
              <p className="text-xs text-muted-foreground">Upcoming & Due Medications</p>
              <div className="mt-3 space-y-3">
                {meds.length === 0 && <p className="text-sm text-muted-foreground">No injections or IV medicines due.</p>}
                {meds.map((m, i) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1 text-sm">
                      <div className="truncate font-semibold">{m.medication}{m.dosage ? ` — ${m.dosage}` : ""}</div>
                      <div className="truncate text-xs text-muted-foreground">{m.encounter?.patient?.full_name ?? "Patient"} • {m.route || "—"} • {m.frequency || ""}</div>
                    </div>
                    <button onClick={() => navigate({ to: "/hospital-injections" })} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${i === 0 ? "bg-primary text-primary-foreground" : "border border-primary text-primary"}`}>Administer</button>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-sky" />Patient Monitoring</h2>
              <p className="text-xs text-primary">Latest recorded vitals • last 4 hours</p>
              <div className="mt-2 grid grid-cols-3 text-sm">
                <div><div className="text-xs text-muted-foreground">Heart Rate</div><div className="font-semibold">{latest?.pulse_bpm ?? "—"} bpm</div></div>
                <div><div className="text-xs text-muted-foreground">SpO₂</div><div className="font-semibold">{latest?.spo2_percent ?? "—"}%</div></div>
                <div><div className="text-xs text-muted-foreground">Temp</div><div className="font-semibold">{latest?.temperature_c ?? "—"}°C</div></div>
              </div>
              <div className="mt-2 h-20">
                {trend.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend}><XAxis dataKey="t" hide /><Tooltip /><Area type="monotone" dataKey="hr" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.15} /></AreaChart>
                  </ResponsiveContainer>
                ) : <p className="pt-6 text-center text-xs text-muted-foreground">Not enough readings for a trend yet.</p>}
              </div>
              <div className="text-xs text-muted-foreground">HR Trend — Last 4h</div>
            </section>

            <section id="nurse-tasks">
              <h2 className="flex items-center gap-2 text-lg font-bold"><span className="h-6 w-1.5 rounded-full bg-vivid-amber" />Upcoming Tasks</h2>
              <div className="mt-2 space-y-2">
                {triage.length === 0 && meds.length === 0 && <p className="text-sm text-muted-foreground">No pending tasks.</p>}
                {triage.slice(0, 3).map((r) => (
                  <button key={r.id} onClick={() => setForm((f) => ({ ...f, patient: r.id }))} className="flex w-full items-start gap-2 text-left text-sm">
                    <CheckSquare className="mt-0.5 h-4 w-4 text-primary" />
                    <div><div className="font-semibold">Record vitals — {r.patient?.full_name}</div><div className="text-xs text-muted-foreground">Waiting {waitMin(r.created_at)} min</div></div>
                  </button>
                ))}
                {meds.slice(0, 2).map((m) => (
                  <Link key={m.id} to="/hospital-injections" className="flex items-start gap-2 text-sm">
                    <CheckSquare className="mt-0.5 h-4 w-4 text-primary" />
                    <div><div className="font-semibold">Give {m.medication}</div><div className="text-xs text-muted-foreground">{m.encounter?.patient?.full_name ?? "Patient"}</div></div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className="border-t border-border bg-muted/50 py-3 text-center text-xs text-muted-foreground">
          {ctx.hospital?.name || "Hospital"} Nurse Station • Last sync {hhmm(updatedAt.toISOString())}
        </footer>
      </div>
    </div>
  );
}
