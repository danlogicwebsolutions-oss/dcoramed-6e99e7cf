import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Video, Pill, FlaskConical, CreditCard, FileCheck2, ShieldCheck, Star, UserRound,
  CalendarDays, Stethoscope, Building2, HeartPulse, Microscope, Users, BedDouble, Wind, Receipt,
  Boxes, Calculator, Megaphone, Server, MessageSquareText, CheckCircle2, BadgeCheck, Syringe, Baby,
} from "lucide-react";
import { SiteFooter } from "@/components/site-header";
import { PublicNav } from "@/components/public-nav";
import { MeetTheDoctors } from "@/components/meet-the-doctors";
import { Testimonials } from "@/components/testimonials";
import { Button } from "@/components/ui/button";
import { DemoDialog, MetricsTicker } from "@/components/home-sections";
import { TrustBadges } from "@/components/public-nav";
import { Activity } from "lucide-react";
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
import { useState } from "react";
import hero1 from "@/assets/hero-consult-2.jpg";

// FIXED: Use public/images instead of dead Lovable asset.json
const testimonialPhoto = { url: "/images/home-testimonial.jpg" };
const heroPromo = { url: "/images/hero-promo.jpg" };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "D-Coramed — Hospital EHR & Online Care in Nigeria" },
      { name: "description", content: "D-Coramed connects hospital records, NHIS/HMO billing and online doctor consultations. Vicar Hospital, Abuja is a client of the D-Coramed platform." },
      { property: "og:title", content: "D-Coramed — Hospital EHR & Online Care in Nigeria" },
      { property: "og:description", content: "Hospital records, NHIS/HMO billing and verified online care in one platform. Client: Vicar Hospital, Abuja." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/" },
      { property: "og:site_name", content: "D-Coramed" },
      { property: "og:locale", content: "en_NG" },
      { property: "article:publisher", content: "https://www.facebook.com/profile.php?id=100092007801454" },
      { property: "fb:pages", content: "100092007801454" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "D-Coramed — Hospital EHR & Online Care in Nigeria" },
      { name: "twitter:description", content: "Hospital records, NHIS/HMO billing and online care. Client: Vicar Hospital, Abuja." },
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
          parentOrganization: { "@type": "Organization", name: "D-Coramed team" },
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
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicNav brandName="D-Coramed" clientLabel="Vicar Hospital, Abuja" />
      <Hero />
      <VideoSection />
      <MetricsTicker />
      <HowItWorks />
      <ServicesStrip />
      <MeetTheDoctors />
      <Capabilities />
      <ProviderJoin onDemo={() => setDemo(true)} />
      <PortalGrid />
      <TrustBadges />
      <Quote />
      <Testimonials />
      <CtaBand />
      <p className="px-4 py-4 text-center text-sm text-muted-foreground">D-Coramed SaaS is owned by the D-Coramed team. Vicar Hospital, Abuja is a client hospital.</p>
      <SiteFooter />
      <DemoDialog open={demo} onOpenChange={setDemo} />
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 pt-10 pb-12 lg:pt-14">
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-semibold uppercase tracking-wide text-primary">
            Hospital records & online care
          </span>
          <h1 className="mt-5 font-serif text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.05] text-primary text-balance">
            D-Coramed — Hospital EHR for Nigeria
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-[52ch]">
            Hospital teams, patient records, NHIS/HMO billing and online care in one platform.
            Connect with verified Nigerian doctors and nurses, at home or through your hospital.
          </p>
          <p className="mt-3 text-sm font-medium text-primary">Powering Vicar Hospital and 50+ hospitals.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6">
              <Link to="/booking" search={{} as never}>Consult a Doctor Now <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl border-primary text-primary font-semibold px-6">
              <a href="#in-action"><Video className="h-4 w-4" /> See D-Coramed in Action</a>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground/80">
            <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> NDPC Compliant</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Licensed Nigerian Doctors</span>
            <span className="inline-flex items-center gap-2"><Star className="h-4 w-4 text-primary" /> Trusted by 2,000+ patients</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-border shadow-soft">
          <img src="/images/doctors-3.jpg" alt="Three smiling D-Coramed Nigerian doctors in white coats" width={1200} height={600} className="h-full w-full object-cover aspect-[2/1]"
            onError={(event) => {
              const image = event.currentTarget;
              if (image.getAttribute("src") === "/images/doctors-3.jpg") {
                image.src = "/images/doctors-fallback.jpg";
              }
            }} />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { i: UserRound, t: "Sign Up & Create Profile", d: "Create your secure profile in minutes and share your medical history safely." },
    { i: CalendarDays, t: "Choose Doctor & Time", d: "Pick a verified doctor, add an optional nurse for vitals and choose a slot." },
    { i: Video, t: "Meet Your Doctor Online", d: "Connect face-to-face in an encrypted video room with a licensed doctor." },
    { i: Pill, t: "Get Prescription & Follow-up", d: "Receive your e-prescription, lab orders and follow-up care instantly." },
  ];
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-12">
      <h2 className="text-3xl sm:text-4xl font-bold text-center text-primary">How It Works</h2>
      <p className="text-center text-muted-foreground mt-2">Four simple steps to connect with a doctor and receive care</p>
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => (
          <div key={s.t} className="flex gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <span className="h-11 w-11 shrink-0 rounded-full bg-accent/40 text-primary grid place-items-center"><s.i className="h-5 w-5" /></span>
            <div><h3 className="font-bold text-primary">{s.t}</h3><p className="text-sm text-muted-foreground mt-1">{s.d}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

const PATIENT_FEATURES = [
  { i: Video, t: "Video consultations", d: "Encrypted video rooms with timed sessions and waiting-room queue." },
  { i: HeartPulse, t: "Nurse vitals add-on", d: "Book a verified nurse to record your vitals before the consult." },
  { i: Pill, t: "E-prescriptions", d: "Signed prescriptions with doctor name, license number and PDF download." },
  { i: FlaskConical, t: "Lab & imaging orders", d: "Structured results for tests, scans and X-rays straight to your record." },
  { i: MessageSquareText, t: "AI symptom checker", d: "Quick triage guidance before you book." },
  { i: CreditCard, t: "Secure payments & wallet", d: "Pay with Paystack, track receipts and retry failed payments." },
  { i: Users, t: "Family accounts", d: "Manage care for your loved ones from one account." },
  { i: FileCheck2, t: "Health records", d: "Notes, vitals, prescriptions and results kept in one secure place." },
];
const HOSPITAL_FEATURES = [
  { i: Users, t: "Reception & queue", d: "Patient registration, daily queue numbers and payment before vitals." },
  { i: Users, t: "IT Support", d: "Server management, patient & staff account reset, support chat." },
  { i: Stethoscope, t: "Doctor charting", d: "ICD-10 diagnoses, procedures, investigations and drug prescribing." },
  { i: Syringe, t: "Nursing, injections & IV", d: "Triage vitals, medication rounds and nursing records." },
  { i: BedDouble, t: "Admissions & wards", d: "Admit, monitor and discharge inpatients with ward census." },
  { i: Microscope, t: "Laboratory & radiology", d: "Worklists with structured results for labs, scans and X-rays." },
  { i: Wind, t: "Oxygen management", d: "Prescribe, administer, refill and bill oxygen accurately." },
  { i: Boxes, t: "Pharmacy & drug store", d: "Inventory, stock movement and one-click patient drug billing." },
  { i: Receipt, t: "Billing & NHIS/HMO", d: "One bill per patient, vetting, co-pay and claims tracking." },
  { i: Calculator, t: "Accounting", d: "Collections, expenses, P&L and receivables with export." },
  { i: Baby, t: "Antenatal & services", d: "Antenatal registration, specialist consults and custom fees." },
  { i: Megaphone, t: "Notices & SMS", d: "Staff notice tickers, birthday wishes and patient follow-up SMS." },
  { i: Server, t: "Hybrid local server", d: "Work online or with your own hospital server and cloud backup." },
];

function Capabilities() {
  return (
    <section className="w-full border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-primary">Everything D-Coramed Can Do</h2>
        <p className="text-muted-foreground mt-2">Online care for patients and a full hospital management system — in one secure platform.</p>
      </div>
      <FeatureBlock title="For patients & families" items={PATIENT_FEATURES} />
      <FeatureBlock title="For hospitals & clinics" items={HOSPITAL_FEATURES} />
      </div>
    </section>
  );
}

function FeatureBlock({ title, items }: { title: string; items: typeof PATIENT_FEATURES }) {
  return (
    <div className="mt-10">
      <h3 className="text-xl font-bold text-primary mb-4">{title}</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((f) => (
          <div key={f.t} className="rounded-lg border border-border bg-card p-5">
            <f.i className="h-6 w-6 text-primary" />
            <div className="mt-3 font-semibold text-foreground">{f.t}</div>
            <p className="text-sm text-muted-foreground mt-1">{f.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function VideoSection() {
  return (
    <section id="in-action" className="w-full scroll-mt-24 bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center px-4 sm:px-6 py-10 sm:py-12">
        <div>
          <p className="mb-3 text-sm font-semibold text-accent">Your care journey starts here</p>
          <h2 className="text-3xl font-bold">See D-Coramed in action</h2>
          <p className="mt-3 text-primary-foreground/85">Patients, doctors, nurses and hospital teams working together on one platform — from booking to treatment and billing.</p>
          <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
            <Link to="/auth">Get Started <ArrowRight className="h-4 w-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-lg border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
            <Link to="/booking" search={{} as never}>Book a consultation</Link>
          </Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg aspect-video bg-primary">
          <video src={heroPromo.url} poster={hero1} autoPlay muted loop playsInline controls preload="metadata"
            aria-label="D-Coramed showreel of Nigerian doctors, nurses, patients and hospital teams" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>
  );
}

function ProviderJoin({ onDemo }: { onDemo: () => void }) {
  const roles = [
    { i: Stethoscope, t: "Doctors", d: "MDCN-verified doctors run consultations and get paid automatically." },
    { i: HeartPulse, t: "Nurses", d: "Offer home vitals and nursing services to booked patients." },
    { i: Microscope, t: "Laboratories", d: "Receive test orders and publish structured results." },
    { i: Pill, t: "Pharmacies", d: "Receive e-prescriptions and fulfil patient orders." },
    { i: FileCheck2, t: "HMOs & health plans", d: "Coordinate enrollee care, vetting and claims." },
  ];
  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-primary">Join D-Coramed as a Provider</h2>
        <p className="text-muted-foreground mt-2">Every provider submits credentials and is vetted by our team before appearing to patients.</p>
      </div>
      <div className="mt-8 grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.t} className="flex gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <r.i className="h-6 w-6 shrink-0 text-primary" />
              <div><div className="font-semibold">{r.t}</div><p className="text-sm text-muted-foreground mt-1">{r.d}</p></div>
            </div>
          ))}
          <Button asChild size="lg" variant="outline" className="h-auto rounded-2xl border-primary text-primary font-semibold">
            <Link to="/auth">Apply as a provider <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="rounded-2xl border-2 border-accent bg-card p-6 shadow-soft flex flex-col">
          <Building2 className="h-8 w-8 text-primary" />
          <h3 className="mt-3 text-2xl font-bold text-primary">Hospitals & Clinics</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {["Full hospital management system", "Unlimited staff roles & workstations", "NHIS/HMO billing & claims", "Pharmacy, lab & accounting", "Hybrid local server option"].map((x) => (
              <li key={x} className="flex gap-2"><BadgeCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />{x}</li>
            ))}
          </ul>
          <Button onClick={onDemo} size="lg" className="mt-6 rounded-xl bg-primary text-primary-foreground font-semibold">Request hospital access</Button>
        </div>
      </div>
    </section>
  );
}

function Quote() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-8">
      <figure className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <blockquote className="flex-1 italic text-foreground/85 text-center sm:text-left">
          “D-Coramed has made healthcare more accessible and reliable for my patients. The follow-up and records features are outstanding — professional, secure and easy to use.”
        </blockquote>
        <figcaption className="flex items-center gap-3">
          <img src={testimonialPhoto.url} alt="Dr. Fatima Suleiman" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
          <div><div className="font-bold text-primary">Dr. Fatima Suleiman</div><div className="text-xs text-muted-foreground">Consultant Physician · Kaduna</div></div>
        </figcaption>
      </figure>
    </section>
  );
}

function CtaBand() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl bg-primary text-primary-foreground px-6 py-6 sm:px-10">
        <div>
          <h2 className="text-xl font-bold">Ready to experience premium telehealth in Nigeria?</h2>
          <p className="text-primary-foreground/85 text-sm">Join patients and healthcare providers using D-Coramed today.</p>
        </div>
        <Button asChild size="lg" className="rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
          <Link to="/auth">Get Started <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    </section>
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary">Care beyond your consultation</h2>
          <p className="mt-2 text-muted-foreground">Prescriptions, tests, payments and records, connected to your care.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 text-center">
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
      </div>
    </section>
  );
}

/* --------------------------------- Portals -------------------------------- */

function PortalGrid() {
  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-12 sm:pb-16 pt-4">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <p className="text-xs uppercase tracking-wide text-primary font-bold">Find your place</p>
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
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:gap-3 transition-all">
            Continue <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
