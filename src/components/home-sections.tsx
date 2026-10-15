import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Stethoscope, ShieldCheck, Video, Syringe, Wind, Workflow, Calculator, Megaphone, Check, ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { submitSupportMessage } from "@/lib/support.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const METRICS = [
  "24/7 care access", "MDCN-verified doctors", "NHIS / HMO vetting built in", "Oxygen & injection tracking",
  "Lab · Radiology · Pharmacy routing", "NDPA-compliant · NDPC/DCP/12884", "Real-time debt tracking", "36 states covered",
];

export function MetricsTicker() {
  const line = METRICS.join("   •   ");
  return (
    <div className="bg-brand-navy-deep text-brand-navy-foreground overflow-hidden border-y border-white/10" role="region" aria-label="Platform highlights">
      <p className="sr-only">{line}</p>
      <div aria-hidden className="electric-marquee flex w-max gap-12 whitespace-nowrap py-3 text-sm font-semibold">
        <span>{line}</span><span>{line}</span>
      </div>
    </div>
  );
}

const FEATURES = [
  { i: Stethoscope, t: "Multi-tenant private EMR", d: "Consultations, specialist clinics, antenatal (ANC), vitals and doctor workstations for every hospital." },
  { i: ShieldCheck, t: "NHIS / HMO insurance engine", d: "Tariff vetting, co-pay split billing and pre-authorisation tracking for every HMO patient." },
  { i: Video, t: "Telemedicine portal", d: "Video consultations, e-prescriptions and remote patient management with verified doctors." },
  { i: Syringe, t: "Nurse injection & IV desk", d: "A dedicated queue, dosing schedules, owing alerts and completion history." },
  { i: Wind, t: "Medical oxygen management", d: "Cylinder stock, flow-rate administration and automatic hourly or volume billing." },
  { i: Workflow, t: "Department order routing", d: "Lab, radiology, pharmacy, cashier and wards each see only their own work." },
  { i: Calculator, t: "Finance & accounting suite", d: "Income vs expenses, profit and loss, HMO claims and live debt tracking." },
  { i: Megaphone, t: "Announcements & broadcasts", d: "A scrolling news bar for staff and patients, plus text and email blasts." },
];

export function FeatureGrid() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">The hospital suite</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight text-balance">Everything your hospital runs on, in one place</h2>
          <p className="text-muted-foreground mt-3">Switch on only the modules you need — add more as you grow.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, n) => (
            <div key={f.t} className="group rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-primary hover:shadow-clinical">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><f.i className="h-5 w-5" /></span>
                <span className="text-xs font-bold text-muted-foreground">0{n + 1}</span>
              </div>
              <h3 className="mt-4 font-bold text-primary">{f.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const PLANS = [
  { n: "Basic EMR", d: "For clinics going digital", f: ["Reception, vitals & doctor desks", "Patient records & visits", "Pharmacy & drug store", "News bar", { id: 'IT', label: 'IT Support', icon: '💻' }] },
  { n: "HMO Pro", d: "For NHIS / HMO hospitals", f: ["Everything in Basic EMR", "HMO registration & vetting", "Tariffs & co-pay billing", "HMO receivables"] },
  { n: "Telehealth Add-on", d: "Add to any plan", f: ["Video consultations", "E-prescriptions", "Online booking & queue numbers", "Patient app logins"] },
  { n: "Full Enterprise Suite", d: "Every module, one hospital", f: ["All modules switched on", "Injection & oxygen desks", "Accounting & profit/loss", "Own local server option"], hot: true },
];

export function Pricing({ onDemo }: { onDemo: () => void }) {
  return (
    <section className="bg-brand-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">Plans</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">Pick the modules that fit your hospital</h2>
          <p className="text-muted-foreground mt-3">Pricing depends on hospital size — book a demo and we'll send a quote.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((p) => (
            <div key={p.n} className={`flex flex-col rounded-3xl border p-6 ${p.hot ? "border-primary bg-primary text-primary-foreground shadow-clinical" : "border-border bg-card"}`}>
              {p.hot ? <span className="mb-3 w-fit rounded-full bg-brand-gold px-3 py-0.5 text-[11px] font-bold text-brand-navy-deep">Most complete</span> : null}
              <h3 className="text-xl font-extrabold">{p.n}</h3>
              <p className={`text-sm ${p.hot ? "opacity-85" : "text-muted-foreground"}`}>{p.d}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.f.map((x) => <li key={x} className="flex gap-2"><Check className={`h-4 w-4 shrink-0 mt-0.5 ${p.hot ? "text-brand-gold" : "text-primary"}`} />{x}</li>)}
              </ul>
              <Button onClick={onDemo} className={`mt-6 rounded-full ${p.hot ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : ""}`}>Book a demo</Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const DEMO_CONSENT = "I agree that D-Coramed may store these details and contact me about a demo, in line with the privacy policy.";

export function DemoDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const send = useServerFn(submitSupportMessage);
  const [f, setF] = useState({ name: "", hospital: "", email: "", phone: "", note: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (f.name.trim().length < 2 || !f.hospital.trim() || !f.email.includes("@")) { toast.error("Enter your name, hospital and email"); return; }
    setBusy(true);
    try {
      await send({ data: {
        fullName: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), topic: "provider_onboarding",
        message: `DEMO REQUEST — ${f.hospital.trim()}\n\n${f.note.trim() || "Please contact us to book a demo."}`,
        consent: true, consentText: DEMO_CONSENT, sourcePath: "/",
      } });
      toast.success("Thanks! We'll contact you to book your demo.");
      setF({ name: "", hospital: "", email: "", phone: "", note: "" });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send — please try again");
    } finally { setBusy(false); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="theme-electric">
        <DialogHeader>
          <DialogTitle>Book a demo</DialogTitle>
          <DialogDescription>Tell us about your hospital and we'll show you D-Coramed live.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input placeholder="Hospital name" value={f.hospital} onChange={(e) => setF({ ...f, hospital: e.target.value })} />
          <Input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <Input placeholder="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <Textarea rows={3} placeholder="Which modules interest you? (optional)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          <p className="text-xs text-muted-foreground">{DEMO_CONSENT}</p>
          <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Sending…" : "Request demo"} <ArrowRight className="h-4 w-4" /></Button>
          <p className="text-center text-xs text-muted-foreground">Already a hospital? <Link to="/auth" className="font-semibold text-primary">Hospital login</Link></p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
