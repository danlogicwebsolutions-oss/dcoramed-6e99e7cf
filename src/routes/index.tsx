import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Stethoscope, HeartPulse, Building2, ArrowRight, Video, Pill, FlaskConical,
  CreditCard, FileCheck2, Activity, Menu, X, ShieldCheck, Users, CalendarCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dcoramed-logo.png";
import hero1 from "@/assets/hero-consult-1.jpg";
import hero2 from "@/assets/hero-consult-2.jpg";
import hero3 from "@/assets/hero-consult-3.jpg";
import hero4 from "@/assets/hero-consult-4.jpg";
import { useEffect, useState } from "react";

const HERO_SLIDES = [
  { src: hero1, alt: "Nigerian doctor consulting an adult patient in a modern clinic" },
  { src: hero2, alt: "Nigerian physician on a telemedicine video call" },
  { src: hero3, alt: "Pharmacist handing medication to a patient at a bright pharmacy counter" },
  { src: hero4, alt: "Nigerian medical team reviewing a patient chart together" },
];

const NAV = [
  { label: "Home", to: "/" as const },
  { label: "Services", to: "/booking" as const },
  { label: "Providers", to: "/onboarding" as const },
  { label: "Contact Us", to: "/privacy-and-terms-and-compliance" as const },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "D-Coramed — Online Doctors in Nigeria" },
      { name: "description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
      { property: "og:title", content: "D-Coramed — Online Doctors in Nigeria" },
      { property: "og:description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://dcoramed.com/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "D-Coramed — Online Doctors in Nigeria" },
      { name: "twitter:description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
    ],
    links: [{ rel: "canonical", href: "https://dcoramed.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MedicalBusiness",
          name: "D-Coramed",
          url: "https://dcoramed.com/",
          description:
            "Nigerian telemedicine marketplace connecting patients with MDCN-verified doctors, hospitals, pharmacies and laboratories.",
          email: "danlogicwebsolutions@dcoramed.com",
          areaServed: { "@type": "Country", name: "Nigeria" },
          parentOrganization: { "@type": "Organization", name: "Dan Logic Web Solutions" },
          medicalSpecialty: "PrimaryCare",
          availableService: [
            { "@type": "MedicalTherapy", name: "Online doctor consultation" },
            { "@type": "MedicalTherapy", name: "E-prescription issuing" },
            { "@type": "MedicalTest", name: "Laboratory test ordering" },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Telemedicine consultation",
          provider: { "@type": "Organization", name: "D-Coramed", url: "https://dcoramed.com/" },
          areaServed: { "@type": "Country", name: "Nigeria" },
          audience: { "@type": "PeopleAudience", audienceType: "Patients in Nigeria" },
          url: "https://dcoramed.com/booking",
        }),
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <LandingNav />
      <Hero />
      <ServicesStrip />
      <PortalGrid />
      <HowItWorks />
      <SiteFooter />
    </div>
  );
}

/* ------------------------------- Navigation ------------------------------ */

function LandingNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="bg-brand-cream text-brand-cream-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={logo} alt="D-Coramed" className="h-11 w-11 object-contain" />
          <div className="leading-tight">
            <div className="font-extrabold tracking-tight text-lg">D-CORAMED</div>
            <div className="text-[9px] uppercase tracking-[0.18em] opacity-70">Your Health… We Care</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((n, i) => (
            <Link
              key={n.label}
              to={n.to}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition ${
                i === 0
                  ? "bg-brand-cream-foreground/[0.07] shadow-inner"
                  : "hover:bg-brand-cream-foreground/[0.06]"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button asChild variant="ghost" className="rounded-full px-6 text-brand-cream-foreground hover:bg-brand-cream-foreground/[0.07]">
            <Link to="/onboarding">Enroll</Link>
          </Button>
          <Button asChild className="rounded-full px-6 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy">
            <Link to="/auth">Care Portal</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden h-10 w-10 grid place-items-center rounded-full hover:bg-brand-cream-foreground/[0.07]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-brand-cream-foreground/10 px-4 pb-4 pt-2 space-y-1">
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm hover:bg-brand-cream-foreground/[0.07]">
              {n.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            <Button asChild variant="outline" className="flex-1 rounded-full"><Link to="/onboarding">Enroll</Link></Button>
            <Button asChild className="flex-1 rounded-full bg-brand-navy-deep text-brand-navy-foreground"><Link to="/auth">Care Portal</Link></Button>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------------------------- Hero --------------------------------- */

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="bg-brand-cream pb-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.14),transparent_60%)]" />
          <div className="absolute inset-0 opacity-[0.05] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22><path d=%22M0 24h48M24 0v48%22 stroke=%22white%22 stroke-width=%221%22/></svg>')]" />

          <div className="relative grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-12 items-center px-6 sm:px-10 lg:px-14 pt-14 pb-10 lg:pt-20">
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-brand-navy-foreground/80">
                Trusted Healthcare Management
              </p>
              <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
                Welcome to <span className="text-brand-gold">D-Coramed</span>
              </h1>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-brand-navy-foreground/85 max-w-xl">
                At D-Coramed, we recognise the demands and challenges of everyday life. Whether you're at home,
                at work or on the move, we offer tailored healthcare, round-the-clock support (24/7) and coverage
                built around your needs — because quality care is something everyone deserves.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
                  <Link to="/booking">Learn More</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full px-8 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold">
                  <Link to="/auth">Get Registered <ArrowRight className="h-4 w-4" /></Link>
                </Button>
              </div>
            </div>

            <div className="relative rounded-3xl border border-white/15 bg-white/[0.07] p-3 backdrop-blur-sm">
              <div className="grid sm:grid-cols-[1fr_1fr] gap-3 items-stretch">
                <div className="relative overflow-hidden rounded-2xl aspect-[4/5] sm:aspect-auto sm:min-h-[240px]">
                  {HERO_SLIDES.map((s, idx) => (
                    <img
                      key={s.src}
                      src={s.src}
                      alt={s.alt}
                      width={800}
                      height={1000}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${idx === i ? "opacity-100" : "opacity-0"}`}
                    />
                  ))}
                </div>
                <div className="rounded-2xl bg-card text-card-foreground p-5 flex flex-col justify-center">
                  <h2 className="text-lg font-bold text-primary leading-snug">Comprehensive Healthcare</h2>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    Efficient, effective and convenient healthcare delivery for individuals, families,
                    employers and communities across Nigeria.
                  </p>
                  <div className="mt-4 flex gap-1.5">
                    {HERO_SLIDES.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setI(idx)}
                        aria-label={`Show image ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-accent" : "w-3 bg-border hover:bg-muted-foreground/50"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stat band */}
          <div className="relative px-6 sm:px-10 lg:px-14 pb-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <HeroStat value="24/7" label="Care access" />
              <HeroStat value="2,000+" label="Patients served" />
              <HeroStat value="36" label="States covered" />
              <HeroStat value="100%" label="Verified providers" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.08] border border-white/10 px-5 py-4">
      <div className="text-2xl sm:text-3xl font-extrabold text-brand-gold">{value}</div>
      <div className="text-xs mt-1 text-brand-navy-foreground/75">{label}</div>
    </div>
  );
}

/* -------------------------------- Services ------------------------------- */

function ServicesStrip() {
  const items = [
    { i: Video, t: "Video consults" },
    { i: Pill, t: "E-prescriptions" },
    { i: FlaskConical, t: "Lab orders" },
    { i: CreditCard, t: "Secure payments" },
    { i: FileCheck2, t: "HMO claims" },
    { i: Activity, t: "Health records" },
  ];
  return (
    <section className="bg-background border-y border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-6 gap-6 text-center">
        {items.map((c) => (
          <div key={c.t} className="flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-2xl bg-primary/5 border border-primary/15 flex items-center justify-center">
              <c.i className="h-5 w-5 text-primary" />
            </div>
            <div className="text-xs font-semibold text-primary">{c.t}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- Portals -------------------------------- */

function PortalGrid() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">Our services</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            One platform for everyone in your care journey
          </h2>
          <p className="text-muted-foreground mt-3">
            Patients, doctors, hospitals, pharmacies, laboratories and health plans all work inside the same
            secure D-Coramed workspace.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <PortalCard icon={HeartPulse} title="Patients" desc="Book verified doctors, join encrypted consultations and keep every record in one place." to="/auth" />
          <PortalCard icon={Stethoscope} title="Doctors & Nurses" desc="Run consultations, issue e-prescriptions, order labs and get paid automatically." to="/onboarding" />
          <PortalCard icon={Building2} title="Hospitals & Health Plans" desc="Manage partner facilities, review claims and coordinate enrollee care." to="/onboarding" />
          <PortalCard icon={Pill} title="Pharmacies" desc="Receive dispatched prescriptions, fulfil orders and track deliveries." to="/onboarding" />
          <PortalCard icon={FlaskConical} title="Laboratories" desc="Accept test orders and publish structured results straight to the patient record." to="/onboarding" />
          <PortalCard icon={ShieldCheck} title="Administrators" desc="Verify practitioner credentials, monitor payments and keep the platform trustworthy." to="/auth" />
        </div>
      </div>
    </section>
  );
}

function PortalCard({ icon: Icon, title, desc, to }: { icon: any; title: string; desc: string; to: string }) {
  return (
    <Link to={to} className="group block">
      <div className="h-full rounded-3xl bg-card border border-border p-7 shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl mb-5 bg-brand-navy text-brand-navy-foreground">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-primary">{title}</h3>
        <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">{desc}</p>
        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:gap-3 transition-all">
          Continue <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------- How it works ----------------------------- */

function HowItWorks() {
  const steps = [
    { icon: Users, title: "01 · Register", desc: "Create your D-Coramed account in minutes as a patient or as a healthcare provider." },
    { icon: ShieldCheck, title: "02 · Get verified", desc: "Practitioners submit credentials and photos; our team reviews every application." },
    { icon: CalendarCheck, title: "03 · Book & pay", desc: "Choose a provider, pick a time slot and pay securely — no hidden charges." },
    { icon: Video, title: "04 · Get care", desc: "Meet your doctor in an encrypted room and receive prescriptions and lab orders instantly." },
  ];
  return (
    <section className="bg-brand-navy text-brand-navy-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-center tracking-tight">How D-Coramed works</h2>
        <p className="text-center text-brand-navy-foreground/75 mt-3 mb-14 max-w-2xl mx-auto">
          Four simple steps from sign-up to seeing a doctor.
        </p>
        <div className="grid md:grid-cols-4 gap-5">
          {steps.map((s) => (
            <div key={s.title} className="rounded-2xl p-6 border border-white/10 bg-white/[0.06]">
              <s.icon className="h-7 w-7 text-brand-gold mb-3" />
              <div className="font-bold text-lg">{s.title}</div>
              <p className="text-sm text-brand-navy-foreground/75 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Button asChild size="lg" className="rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
            <Link to="/auth">Get Registered <ArrowRight className="h-5 w-5" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}