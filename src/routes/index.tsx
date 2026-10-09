import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Stethoscope, HeartPulse, Building2, ArrowRight, Video, Pill, FlaskConical,
  CreditCard, FileCheck2, Activity, ShieldCheck, Users, CalendarCheck, BadgeCheck, Lock,
} from "lucide-react";
import { SiteFooter } from "@/components/site-header";
import { PublicNav, TrustBadges } from "@/components/public-nav";
import { MeetTheDoctors } from "@/components/meet-the-doctors";
import { Testimonials } from "@/components/testimonials";
import { Button } from "@/components/ui/button";
import hero1 from "@/assets/hero-consult-2.jpg";
import hero2 from "@/assets/hero-consult-2.jpg";
import hero3 from "@/assets/hero-consult-3.jpg";
import hero4 from "@/assets/hero-consult-4.jpg";
import heroPromo from "@/assets/hero-promo.mp4.asset.json";
import serviceVideo from "@/assets/service-video-consults.jpg";
import serviceRx from "@/assets/service-eprescriptions.jpg";
import serviceLab from "@/assets/service-lab-orders.jpg";
import servicePay from "@/assets/service-secure-payments.jpg";
import serviceHmo from "@/assets/service-hmo-claims.jpg";
import serviceRecords from "@/assets/service-health-records.jpg";
import portalPatients from "@/assets/portal-card-patients.jpg";
import portalDoctors from "@/assets/portal-card-doctors.jpg";
import portalHospitals from "@/assets/portal-card-hospitals.jpg";
import portalPharmacies from "@/assets/portal-card-pharmacies.jpg";
import portalLabs from "@/assets/portal-card-labs.jpg";
import portalAdmins from "@/assets/portal-card-admins.jpg";

import { useEffect, useState } from "react";
import { MetricsTicker, FeatureGrid, Pricing, DemoDialog } from "@/components/home-sections";

const HERO_SLIDES = [
  { src: hero1, alt: "Nigerian doctor consulting an adult patient in a modern clinic" },
  { src: hero2, alt: "Nigerian physician on a telemedicine video call" },
  { src: hero3, alt: "Pharmacist handing medication to a patient at a bright pharmacy counter" },
  { src: hero4, alt: "Nigerian medical team reviewing a patient chart together" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "D-Coramed — Online Doctors in Nigeria" },
      { name: "description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
      { property: "og:title", content: "D-Coramed — Online Doctors in Nigeria" },
      { property: "og:description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/" },
      { property: "og:site_name", content: "D-Coramed" },
      { property: "og:locale", content: "en_NG" },
      { property: "article:publisher", content: "https://www.facebook.com/profile.php?id=100092007801454" },
      { property: "fb:pages", content: "100092007801454" },
      { property: "og:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "D-Coramed — online doctors in Nigeria" },
      { name: "twitter:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "D-Coramed — Online Doctors in Nigeria" },
      { name: "twitter:description", content: "Book video consultations with MDCN-verified Nigerian doctors. E-prescriptions, lab orders and secure payments in one portal." },
    ],
    links: [
      { rel: "canonical", href: "https://www.dcoramed.com/" },
      { rel: "me", href: "https://www.facebook.com/profile.php?id=100092007801454" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MedicalBusiness",
          name: "D-Coramed",
          url: "https://www.dcoramed.com/",
          description:
            "Nigerian telemedicine marketplace connecting patients with MDCN-verified doctors, hospitals, pharmacies and laboratories.",
          email: "danlogicwebsolutions@dcoramed.com",
          sameAs: ["https://www.facebook.com/profile.php?id=100092007801454"],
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
          provider: { "@type": "Organization", name: "D-Coramed", url: "https://www.dcoramed.com/" },
          areaServed: { "@type": "Country", name: "Nigeria" },
          audience: { "@type": "PeopleAudience", audienceType: "Patients in Nigeria" },
          url: "https://www.dcoramed.com/",
        }),
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [demo, setDemo] = useState(false);
  return (
    <div className="theme-electric min-h-screen bg-brand-cream flex flex-col">
      <PublicNav />
      <Hero onDemo={() => setDemo(true)} />
      <MetricsTicker />
      <FeatureGrid />
      <ServicesStrip />
      <TrustBadges />
      <MeetTheDoctors />
      <PortalGrid />
      <Testimonials />
      <HowItWorks />
      <Pricing onDemo={() => setDemo(true)} />
      <SiteFooter />
      <DemoDialog open={demo} onOpenChange={setDemo} />
    </div>
  );
}

/* ---------------------------------- Hero --------------------------------- */

function Hero({ onDemo }: { onDemo: () => void }) {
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

          <div className="relative grid lg:grid-cols-[1fr_1fr] xl:grid-cols-[1.05fr_1fr] gap-10 lg:gap-12 xl:gap-16 items-center px-6 sm:px-10 lg:px-14 xl:px-20 pt-14 pb-10 lg:pt-20 xl:pt-24">
            <div>
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-brand-navy-foreground/80">
                Trusted Healthcare Management
              </p>
              <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">
                <span className="text-brand-gold whitespace-nowrap">D-Coramed</span>: 24/7 Telemedicine and Online Doctors in Nigeria
              </h1>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-brand-navy-foreground/85 max-w-[52ch]">
                At D-Coramed, we recognise the demands and challenges of everyday life. Whether you're at home,
                at work or on the move, we offer tailored healthcare, round-the-clock support (24/7) and coverage
                built around your needs — because quality care is something everyone deserves.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={onDemo} className="rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
                  Book a demo <ArrowRight className="h-4 w-4" />
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full px-8 text-brand-navy-foreground border border-white/40 hover:bg-brand-navy-foreground/10 font-semibold">
                  <Link to="/auth">Hospital login</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full px-6 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold">
                  <Link to="/booking" search={{} as never}>Book a doctor</Link>
                </Button>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-2 text-brand-navy-foreground/85"><BadgeCheck className="h-4 w-4 text-brand-gold" /> MDCN-verified doctors</span>
                <span className="inline-flex items-center gap-2 text-brand-navy-foreground/85"><ShieldCheck className="h-4 w-4 text-brand-gold" /> NDPA-compliant (NDPC/DCP/12884)</span>
                <span className="inline-flex items-center gap-2 text-brand-navy-foreground/85"><Lock className="h-4 w-4 text-brand-gold" /> Encrypted consultations</span>
              </div>
            </div>

            <div className="relative rounded-3xl border border-white/15 bg-white/[0.07] p-3 backdrop-blur-sm">
              <div className="grid sm:grid-cols-[1fr_1fr] gap-3 items-stretch">
                <div className="relative overflow-hidden rounded-2xl aspect-[4/5] sm:aspect-auto sm:min-h-[240px] lg:min-h-[300px] xl:min-h-[360px] bg-brand-navy-deep">
                  <video
                    src={heroPromo.url}
                    poster={hero1}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="D-Coramed showreel: Nigerian doctors, nurses, patients and hospital teams delivering care"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>

                <div className="rounded-2xl bg-card text-card-foreground p-5 xl:p-6 flex flex-col justify-center">
                  <h2 className="text-lg xl:text-xl font-bold text-primary leading-snug">Comprehensive Healthcare</h2>
                  <p className="mt-2 text-sm xl:text-base text-muted-foreground leading-relaxed">
                    Efficient, effective and convenient healthcare delivery for individuals, families,
                    employers and communities across Nigeria.
                  </p>
                  <div className="mt-4 flex gap-1.5">
                    {HERO_SLIDES.map((_, idx) => (
                      <span
                        key={idx}
                        aria-hidden="true"
                        className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-accent" : "w-3 bg-border"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>



          {/* Stat band */}
          <div className="relative px-6 sm:px-10 lg:px-14 xl:px-20 pb-10 xl:pb-14">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 xl:gap-5">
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
    { i: Video, t: "Video consults", img: serviceVideo, alt: "Patient on a video consultation with a Nigerian doctor" },
    { i: Pill, t: "E-prescriptions", img: serviceRx, alt: "Doctor writing a digital prescription on a tablet" },
    { i: FlaskConical, t: "Lab orders", img: serviceLab, alt: "Laboratory scientist handling blood samples" },
    { i: CreditCard, t: "Secure payments", img: servicePay, alt: "Patient paying securely on a smartphone" },
    { i: FileCheck2, t: "HMO claims", img: serviceHmo, alt: "Administrator reviewing health insurance claims" },
    { i: Activity, t: "Health records", img: serviceRecords, alt: "Nurse reviewing an electronic health record" },
  ];
  return (
    <section className="bg-background border-y border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 text-center">
        {items.map((c) => (
          <div key={c.t} className="flex flex-col items-center gap-3">
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl border border-primary/15">
              <img
                src={c.img}
                alt={c.alt}
                loading="lazy"
                width={800}
                height={600}
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-1.5 right-1.5 h-8 w-8 rounded-xl bg-background/90 border border-primary/20 flex items-center justify-center">
                <c.i className="h-4 w-4 text-primary" />
              </div>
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
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">Our services</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight text-balance">
            One platform for everyone in your care journey
          </h2>
          <p className="text-muted-foreground mt-3">
            Patients, doctors, hospitals, pharmacies, laboratories and health plans all work inside the same
            secure D-Coramed workspace.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <PortalCard icon={HeartPulse} title="Patients" desc="Book verified doctors, join encrypted consultations and keep every record in one place." to="/auth" img={portalPatients} alt="Nigerian patient consulting a doctor on a laptop from home" />
          <PortalCard icon={Stethoscope} title="Doctors & Nurses" desc="Run consultations, issue e-prescriptions, order labs and get paid automatically." to="/auth" img={portalDoctors} alt="Nigerian doctor and nurse reviewing a tablet together" />
          <PortalCard icon={Building2} title="Hospitals & Health Plans" desc="Manage partner facilities, review claims and coordinate enrollee care." to="/auth" img={portalHospitals} alt="Modern Nigerian hospital reception with staff at work" />
          <PortalCard icon={Pill} title="Pharmacies" desc="Receive dispatched prescriptions, fulfil orders and track deliveries." to="/auth" img={portalPharmacies} alt="Nigerian pharmacist checking medicine shelves" />
          <PortalCard icon={FlaskConical} title="Laboratories" desc="Accept test orders and publish structured results straight to the patient record." to="/auth" img={portalLabs} alt="Nigerian lab scientist analyzing samples with a microscope" />
          <PortalCard icon={ShieldCheck} title="Administrators" desc="Verify practitioner credentials, monitor payments and keep the platform trustworthy." to="/auth" img={portalAdmins} alt="Healthcare administrator reviewing dashboards on a computer" />
        </div>
      </div>
    </section>
  );
}

function PortalCard({ icon: Icon, title, desc, to, img, alt }: { icon: any; title: string; desc: string; to: string; img: string; alt: string }) {
  return (
    <Link to={to} className="group block">
      <div className="h-full rounded-3xl bg-card border border-border shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1 overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={img} alt={alt} loading="lazy" width={800} height={600} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-navy/95 text-brand-navy-foreground shadow-soft">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="p-6">
          <h3 className="text-xl font-bold text-primary">{title}</h3>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{desc}</p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:gap-3 transition-all">
            Continue <ArrowRight className="h-4 w-4" />
          </div>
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
            <Link to="/auth">Go to the D-Coramed Portal <ArrowRight className="h-5 w-5" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}