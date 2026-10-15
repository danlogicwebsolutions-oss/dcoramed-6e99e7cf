import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, ClipboardList, HeartPulse, Stethoscope, FlaskConical, Pill, Receipt, ShieldCheck, Check,
} from "lucide-react";
import { PublicNav, TrustBadges } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import { MeetTheDoctors } from "@/components/meet-the-doctors";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dcoramed-logo.png";
import team from "@/assets/public-team.jpg";

const CLINIC = {
  name: "Vicar Hospital",
  street: "No 12, Vicare Street, beside Deeper Life Bible Church",
  area: "Kabayi, Mararaba",
  region: "Nasarawa",
  country: "NG",
  phone: "+2349131308414",
  phoneDisplay: "0913 130 8414",
};

const TITLE = "Vicar Hospital, Mararaba — Consultations, Lab, Pharmacy | D-Coramed";
const DESC =
  "Vicar Hospital, No 12 Vicare Street, Kabayi Mararaba. Consultation, nursing, lab, pharmacy and billing. Book online or call 0913 130 8414.";


export const Route = createFileRoute("/hospitals")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/hospitals" },
      { property: "og:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "D-Coramed hospital portal" },
      { name: "twitter:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://www.dcoramed.com/hospitals" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "D-Coramed Hospital Portal",
            applicationCategory: "HealthApplication",
            operatingSystem: "Web",
            description: DESC,
            url: "https://www.dcoramed.com/hospitals",
            offers: { "@type": "Offer", priceCurrency: "NGN", price: "0" },
            featureList: [
              "Reception and medical records",
              "Nursing triage and vitals",
              "Doctor consultation and prescribing",
              "Laboratory and radiology worklist",
              "Pharmacy dispensing",
              "Billing and cashiering",
            , { id: 'IT', label: 'IT Support', icon: '💻' }],
          },
          {
            "@context": "https://schema.org",
            "@type": "MedicalClinic",
            name: CLINIC.name,
            url: "https://www.dcoramed.com/hospitals",
            image: "https://www.dcoramed.com/og-image.jpg",
            description: DESC,
            address: {
              "@type": "PostalAddress",
              streetAddress: CLINIC.street,
              addressLocality: CLINIC.area,
              addressRegion: CLINIC.region,
              addressCountry: CLINIC.country,
            },
            telephone: CLINIC.phone,
            contactPoint: {
              "@type": "ContactPoint",
              telephone: CLINIC.phone,
              contactType: "reservations",
              areaServed: "NG",
              availableLanguage: ["en"],
            },
            medicalSpecialty: ["PrimaryCare", "Pathology", "Radiography", "Pharmacy"],
            areaServed: [
              { "@type": "Place", name: "Mararaba" },
              { "@type": "Place", name: "Karu, Nasarawa" },
              { "@type": "Place", name: "Abuja" },
            ],
            availableService: STATIONS.map((s) => ({
              "@type": "MedicalTherapy",
              name: s.title,
              description: s.body,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": "https://www.dcoramed.com/hospitals#clinic",
            name: CLINIC.name,
            legalName: CLINIC.name,
            url: "https://www.dcoramed.com/hospitals",
            image: "https://www.dcoramed.com/og-image.jpg",
            logo: "https://www.dcoramed.com/og-image.jpg",
            description: DESC,
            telephone: CLINIC.phone,
            priceRange: "₦₦",
            currenciesAccepted: "NGN",
            paymentAccepted: "Cash, Card, Bank transfer, HMO",
            address: {
              "@type": "PostalAddress",
              streetAddress: CLINIC.street,
              addressLocality: CLINIC.area,
              addressRegion: CLINIC.region,
              addressCountry: CLINIC.country,
            },
            openingHoursSpecification: [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                  "Monday", "Tuesday", "Wednesday", "Thursday",
                  "Friday", "Saturday", "Sunday",
                ],
                opens: "00:00",
                closes: "23:59",
              },
            ],
            areaServed: [
              { "@type": "Place", name: "Mararaba" },
              { "@type": "Place", name: "Karu, Nasarawa" },
              { "@type": "Place", name: "Abuja" },
            ],
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: `${CLINIC.name} services`,
              itemListElement: STATIONS.map((s) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: s.title, description: s.body },
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
              })),
            },
            potentialAction: {
              "@type": "ReserveAction",
              name: "Book an appointment",
              target: {
                "@type": "EntryPoint",
                urlTemplate: "https://www.dcoramed.com/book-consult",
                actionPlatform: [
                  "https://schema.org/DesktopWebPlatform",
                  "https://schema.org/MobileWebPlatform",
                ],
              },
              result: { "@type": "Reservation", name: "Clinic appointment" },
            },
          },


          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.dcoramed.com/" },
              { "@type": "ListItem", position: 2, name: "Hospitals", item: "https://www.dcoramed.com/hospitals" },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]),
      },
    ],
  }),

  component: Hospitals,
});

const STATIONS = [
  { icon: ClipboardList, title: "Reception & records", body: "Register walk-ins, issue medical record numbers automatically and open a visit in seconds." },
  { icon: HeartPulse, title: "Nursing & triage", body: "Full vitals capture — BP, pulse, temperature, SpO₂, weight — sent straight to the doctor." },
  { icon: Stethoscope, title: "Doctor consultation", body: "Review triage, document the consultation, order investigations and prescribe in one screen." },
  { icon: FlaskConical, title: "Laboratory & radiology", body: "A live worklist for scientists and radiographers, with results published back to the doctor." },
  { icon: Pill, title: "Pharmacy dispensing", body: "Dispense against the doctor's prescription, price each item and push the visit to billing." },
  { icon: Receipt, title: "Billing & cashiering", body: "Invoices build up as the patient moves, so nothing is dispensed or billed twice." },
, { id: 'IT', label: 'IT Support', icon: '💻' }];

const BENEFITS = [
  "One record per patient across every department",
  "Every action tied to the staff member who performed it",
  "Staff invited by email and locked to their job role",
  "NDPA-compliant storage, encrypted in transit and at rest",
  "Works on the phones and tablets your staff already carry",
];

const FAQS = [
  {
    q: "How do patients book an appointment with the hospital?",
    a: "Patients tap the booking button on this page, choose a doctor and a time, pay online, and the visit appears on the hospital reception desk immediately.",
  },
  {
    q: "Can our existing hospital staff use it without training?",
    a: "Each staff member only sees the screen for their job — reception, nursing, doctor, laboratory, radiology, pharmacy or billing — so most teams are working the same day.",
  },
  {
    q: "How do hospital payments reach our bank account?",
    a: "A hospital administrator links the hospital's Nigerian bank account once in the wallet. Every invoice paid by card or transfer settles straight into that account.",
  },
  {
    q: "Is patient data safe and legal in Nigeria?",
    a: "Records are encrypted in transit and at rest, every action is tied to the staff member who performed it, and storage follows the Nigeria Data Protection Act.",
  },
, { id: 'IT', label: 'IT Support', icon: '💻' }];

function Hospitals() {
  return (
    <div className="min-h-screen bg-brand-cream text-brand-cream-foreground">
      <PublicNav />

      <section className="pt-8 pb-14 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground">
            <img src={team} alt="Hospital clinical team on duty" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/50" />
            <div className="relative max-w-3xl px-5 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-24">
              <img src={logo} alt="D-Coramed" className="h-14 w-14 object-contain" />
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold">Hospital portal</p>
              <h1 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
                Run your whole hospital on one connected workflow
              </h1>
              <p className="mt-5 text-base leading-relaxed text-brand-navy-foreground/85 sm:text-lg">
                From the moment a patient walks in, D-Coramed carries them through reception, triage,
                the doctor, laboratory and radiology, pharmacy and billing — with every department
                seeing exactly what it needs and nothing more.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full bg-brand-navy-foreground px-8 font-semibold text-brand-navy-deep hover:bg-brand-navy-foreground/90">
                  <Link to="/booking" search={{ provider: undefined }}>Book a consultation <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full px-8 font-semibold text-brand-navy-foreground hover:bg-brand-navy-foreground/10">
                  <Link to="/auth">Hospital staff login</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Every department, one patient journey</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Each station is its own workspace, and the patient moves between them automatically.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STATIONS.map((s) => (
              <div key={s.title} className="rounded-2xl border border-brand-cream-foreground/10 bg-background p-6 shadow-sm">
                <s.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-brand-cream-foreground/10 bg-background p-7">
            <h2 className="text-xl font-bold sm:text-2xl">Built for Nigerian hospitals</h2>
            <ul className="mt-5 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-3 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-brand-navy p-7 text-brand-navy-foreground">
            <ShieldCheck className="h-7 w-7 text-brand-gold" />
            <h2 className="mt-4 text-xl font-bold sm:text-2xl">Bring your hospital on board</h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-navy-foreground/85">
              A hospital administrator creates the hospital, adds departments and invites each staff
              member by email. Everyone signs in with their own account and lands directly on the
              workstation for their job role.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-full bg-brand-navy-foreground px-6 font-semibold text-brand-navy-deep hover:bg-brand-navy-foreground/90">
                <Link to="/auth">Create your hospital</Link>
              </Button>
              <Button asChild variant="ghost" className="rounded-full px-6 text-brand-navy-foreground hover:bg-brand-navy-foreground/10">
                <Link to="/contact">Talk to our team</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="rounded-2xl border border-brand-cream-foreground/10 bg-background p-7">
            <h2 className="text-xl font-bold sm:text-2xl">Visit {CLINIC.name}</h2>
            <address className="mt-3 not-italic text-sm leading-relaxed text-muted-foreground">
              {CLINIC.street}
              <br />
              {CLINIC.area}, {CLINIC.region} State, Nigeria
              <br />
              <a href={`tel:${CLINIC.phone}`} className="font-semibold text-primary hover:underline">
                {CLINIC.phoneDisplay}
              </a>
            </address>
            <p className="mt-3 text-sm text-muted-foreground">
              Consultations, nursing and triage, laboratory and radiology, pharmacy and billing —
              all under one roof, with your record following you from desk to desk.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild className="rounded-full px-6 font-semibold">
                <Link to="/booking" search={{ provider: undefined }}>Book at {CLINIC.name}</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full px-6 font-semibold">
                <Link to="/vicar-hospital">Visit the {CLINIC.name} website</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <MeetTheDoctors />


      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Hospital questions, answered</h2>
          <dl className="mt-8 space-y-5">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-2xl border border-brand-cream-foreground/10 bg-background p-6">
                <dt className="text-base font-semibold">{f.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-8 font-semibold">
              <Link to="/booking" search={{ provider: undefined }}>Book an appointment <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-8 font-semibold">
              <Link to="/auth">Open the hospital portal</Link>
            </Button>
          </div>
        </div>
      </section>


      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <TrustBadges />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
