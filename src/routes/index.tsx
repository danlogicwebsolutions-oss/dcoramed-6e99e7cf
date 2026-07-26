import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Shield, Lock, Stethoscope, CheckCircle2, HeartPulse, Users, Building2,
  CreditCard, ArrowRight, Activity, Video, Pill, FlaskConical, FileCheck2,
  Sparkles,
} from "lucide-react";
import { EmergencyBanner } from "@/components/emergency-banner";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dcoramed-logo.png";
import hero1 from "@/assets/hero-consult-1.jpg";
import hero2 from "@/assets/hero-consult-2.jpg";
import hero3 from "@/assets/hero-consult-3.jpg";
import hero4 from "@/assets/hero-consult-4.jpg";
import { useEffect, useState } from "react";

const HERO_SLIDES = [
  { src: hero1, alt: "Nigerian doctor consulting an adult patient in a modern clinic", caption: "In-clinic consultations, patient-first." },
  { src: hero2, alt: "Nigerian physician on a telemedicine video call", caption: "Encrypted telemedicine, from anywhere." },
  { src: hero3, alt: "Pharmacist handing medication to a patient at a bright pharmacy counter", caption: "E-prescriptions filled by verified pharmacies." },
  { src: hero4, alt: "Nigerian medical team reviewing a patient chart together", caption: "Coordinated care across regulated providers." },
];

function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % HERO_SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative w-full aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl">
      {HERO_SLIDES.map((s, idx) => (
        <img
          key={s.src}
          src={s.src}
          alt={s.alt}
          width={1600}
          height={1000}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${idx === i ? "opacity-100" : "opacity-0"}`}
          loading={idx === 0 ? "eager" : "lazy"}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-emerald-300/90 font-semibold mb-1">Real care, real people</div>
          <div className="text-white text-lg md:text-xl font-semibold drop-shadow">{HERO_SLIDES[i].caption}</div>
        </div>
        <div className="flex gap-1.5">
          {HERO_SLIDES.map((_, idx) => (
            <button key={idx} onClick={() => setI(idx)} aria-label={`Show slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-emerald-400" : "w-3 bg-white/40 hover:bg-white/70"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { name: "description", content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <EmergencyBanner />
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0a1120] text-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(26,54,93,0.7),transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.06] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22><path d=%22M0 30h60M30 0v60%22 stroke=%22white%22 stroke-width=%221%22/></svg>')]" />
        <div className="mx-auto max-w-7xl px-4 pt-24 pb-20 grid lg:grid-cols-2 gap-12 items-center relative">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold mb-6 border border-emerald-500/30 uppercase tracking-widest">
              <Shield className="h-3.5 w-3.5" /> NDPA-Compliant · MDCN-Verified · Paystack Split
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.02] text-white">
              Clinical-grade telemedicine,
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-emerald-400 to-sky-400">
                built for Nigeria.
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 max-w-xl leading-relaxed">
              D-Coramed — by <span className="font-semibold text-primary">Dan Logic Web Solutions</span> — connects patients
              with MDCN-licensed doctors, HMO-vetted hospitals, pharmacies and laboratories over an encrypted,
              NDPA-compliant infrastructure. We're the technology; care is delivered by regulated practitioners.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-[0_10px_40px_-10px_rgba(16,185,129,0.55)]">
                <Link to="/auth">
                  <HeartPulse className="h-5 w-5" /> Enter Patient Portal
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                <Link to="/onboarding">
                  <Stethoscope className="h-5 w-5" /> Join as a Practitioner
                </Link>
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-4 max-w-lg">
              <Stat value="MDCN" sub="verified doctors" />
              <Stat value="NDPA" sub="2023 compliant" />
              <Stat value="24/7" sub="encrypted portal" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-10 bg-gradient-to-br from-emerald-500/30 to-sky-500/20 opacity-40 blur-3xl rounded-full" />
            <HeroSlider />
            <div className="relative mt-4 grid grid-cols-2 gap-3 text-xs">
              <MiniStat label="Platform Role" value="IT Intermediary" tone="sky" />
              <MiniStat label="Clinical Liability" value="Zero (Provider-Owned)" tone="emerald" />
              <MiniStat label="CAC" value="BNR: 9473019" tone="slate" />
              <MiniStat label="NDPC" value="DCP/12884" tone="slate" />
            </div>
          </div>
        </div>
      </section>

      {/* Capability strip */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-2 md:grid-cols-6 gap-6 text-center">
          {[
            { i: Video,       t: "Encrypted video" },
            { i: Pill,        t: "E-prescriptions" },
            { i: FlaskConical,t: "Lab orders" },
            { i: CreditCard,  t: "Split payouts" },
            { i: FileCheck2,  t: "HMO claims" },
            { i: Activity,    t: "Live records" },
          ].map((c) => (
            <div key={c.t} className="flex flex-col items-center gap-2">
              <div className="h-11 w-11 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-center">
                <c.i className="h-5 w-5 text-primary" />
              </div>
              <div className="text-xs font-semibold text-primary">{c.t}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Portals */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-accent font-semibold mb-3">
            <Sparkles className="h-3 w-3" /> One platform, six portals
          </div>
          <h2 className="text-4xl font-bold text-primary">Every stakeholder, one secure workspace</h2>
          <p className="text-muted-foreground mt-3">
            From patient booking to HMO adjudication — D-Coramed unifies the full clinical chain
            under NDPA-scoped row-level security.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <PortalCard icon={HeartPulse}  title="Patient"    desc="Book, consult, receive e-prescriptions, download NDPA-safe PDF records." to="/auth" tone="primary" />
          <PortalCard icon={Stethoscope} title="Provider"   desc="MDCN-verified doctors & nurses: run consults, sign prescriptions, order labs." to="/auth" tone="accent" />
          <PortalCard icon={Building2}   title="HMO"        desc="Adjudicate claims, manage pre-authorisations, oversee partner hospitals." to="/auth" tone="primary" />
          <PortalCard icon={Pill}        title="Pharmacy"   desc="Receive dispatched prescriptions, fulfil & track patient orders." to="/auth" tone="accent" />
          <PortalCard icon={FlaskConical}title="Laboratory" desc="Accept lab orders, post structured results back to the patient record." to="/auth" tone="primary" />
          <PortalCard icon={ShieldIcon}  title="Admin"      desc="Verify MDCN & SMOH credentials, control commission & platform integrity." to="/auth" tone="accent" />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <h2 className="text-4xl font-bold text-center mb-4">A marketplace built on regulated trust</h2>
          <p className="text-center text-primary-foreground/70 mb-14 max-w-2xl mx-auto">
            Four gates from sign-up to consult. Every one auditable, every one NDPA-scoped.
          </p>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { icon: Users, title: "01 · Register", desc: "Patients, doctors, hospitals, HMOs, pharmacies or labs create a portal account." },
              { icon: Shield, title: "02 · We Verify", desc: "Every MDCN folio, SMOH license and CAC/NDPC filing is manually reviewed." },
              { icon: CreditCard, title: "03 · Book & Pay", desc: "Paystack subaccounts split each fee into commission and provider payout." },
              { icon: Lock, title: "04 · Consult Securely", desc: "Encrypted room with e-prescription pad, controlled-drug interceptor and audit log." },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl p-6 border border-white/10 bg-white/[0.04] backdrop-blur">
                <s.icon className="h-8 w-8 text-emerald-300 mb-3" />
                <div className="font-semibold text-white text-lg">{s.title}</div>
                <p className="text-sm text-primary-foreground/70 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 text-center">
            <Button asChild size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold">
              <Link to="/auth"><ArrowRight className="h-5 w-5" /> Access your portal</Link>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Stat({ value, sub }: { value: string; sub: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-emerald-300">{value}</div>
      <div className="text-[11px] uppercase tracking-widest text-slate-400 mt-1">{sub}</div>
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone: "sky" | "emerald" | "slate" }) {
  const color = tone === "sky" ? "text-sky-300" : tone === "emerald" ? "text-emerald-300" : "text-slate-300";
  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
      <div className="text-[10px] uppercase tracking-widest text-slate-400">{label}</div>
      <div className={`font-semibold mt-1 ${color}`}>{value}</div>
    </div>
  );
}

function ShieldIcon(props: any) { return <Shield {...props} />; }
// Kept for TrustBadge/CheckCircle2/Lock references removed above — leave imports pruned.
void CheckCircle2; void Lock;

function PortalCard({ icon: Icon, title, desc, to, tone }: { icon: any; title: string; desc: string; to: string; tone: "primary" | "accent" }) {
  return (
    <Link to={to} className="group block">
      <div className="h-full rounded-3xl bg-card border border-border p-8 shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1">
        <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl mb-5 ${tone === "primary" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="text-2xl font-bold text-primary">{title}</h3>
        <p className="text-muted-foreground mt-3 leading-relaxed">{desc}</p>
        <div className="mt-6 inline-flex items-center gap-2 font-semibold text-primary group-hover:gap-3 transition-all">
          Enter portal <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </Link>
  );
}