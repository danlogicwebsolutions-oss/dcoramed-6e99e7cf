import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Clock, MapPin, Phone, Mail, Stethoscope, FlaskConical, Pill, HeartPulse, Receipt, ClipboardList,
} from "lucide-react";
import { PublicNav, TrustBadges } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import { MeetTheDoctors } from "@/components/meet-the-doctors";
import { Button } from "@/components/ui/button";
import { CLINIC_CONTACT as CLINIC } from "@/lib/clinic-contact";
import team from "@/assets/public-team.jpg";

const TITLE = "Vicar Hospital Kabayi Mararaba — Clinic, Lab & Pharmacy";
const DESC =
  "Vicar Hospital, No 12 Vicare Street, Kabayi Mararaba, Nasarawa. General consultation, nursing, laboratory, pharmacy and billing. Open daily — call 0913 130 8414 or book online.";
const CANONICAL = "https://www.dcoramed.com/vicar-hospital";

const HOURS = [
  { d: "Monday – Friday", h: "8:00 am – 8:00 pm" },
  { d: "Saturday", h: "9:00 am – 6:00 pm" },
  { d: "Sunday", h: "10:00 am – 4:00 pm" },
  { d: "Emergencies", h: "24 hours, by phone" },
];

const SERVICES = [
  { i: Stethoscope, t: "General consultation", d: "See a doctor in person at the clinic or online by video." },
  { i: HeartPulse, t: "Nursing & triage", d: "Vitals, injections, wound dressing and observation by qualified nurses." },
  { i: FlaskConical, t: "Laboratory", d: "Blood work, malaria, typhoid, urinalysis and routine screening with digital results." },
  { i: Pill, t: "Pharmacy", d: "Prescriptions dispensed on site, with counselling on how to take each medicine." },
  { i: ClipboardList, t: "Antenatal & child health", d: "Routine checks, growth monitoring and immunisation records." },
  { i: Receipt, t: "Transparent billing", d: "An itemised bill you can view and pay from your phone before you leave." },
];

export const Route = createFileRoute("/vicar-hospital")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": ["MedicalClinic", "LocalBusiness"],
          name: CLINIC.name,
          url: CANONICAL,
          telephone: CLINIC.phone,
          email: CLINIC.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: CLINIC.street,
            addressLocality: CLINIC.area,
            addressRegion: CLINIC.region,
            addressCountry: CLINIC.country,
          },
          openingHoursSpecification: [
            { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "20:00" },
            { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "18:00" },
            { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "16:00" },
          ],
          medicalSpecialty: ["PrimaryCare", "Pathology", "Pharmacy"],
          availableService: SERVICES.map((s) => ({ "@type": "MedicalProcedure", name: s.t, description: s.d })),
          potentialAction: {
            "@type": "ReserveAction",
            target: { "@type": "EntryPoint", urlTemplate: "https://www.dcoramed.com/auth" },
            name: "Book an appointment",
          },
        }),
      },
    ],
  }),
  component: VicarHospitalPage,
});

function VicarHospitalPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <img src={team} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] font-bold text-accent">Kabayi, Mararaba · Nasarawa</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-balance">
            Vicar Hospital — everyday care for your family
          </h1>
          <p className="mt-4 max-w-2xl text-primary-foreground/85">
            Consultation, nursing, laboratory and pharmacy under one roof, with your records, results and bills
            available on your phone through D-Coramed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/auth">Book an appointment <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={`tel:${CLINIC.phone}`}>Call {CLINIC.phoneDisplay}</a>
            </Button>
          </div>
          <div className="mt-8"><TrustBadges /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <h2 className="text-3xl font-extrabold text-primary tracking-tight">Our services</h2>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s) => (
            <div key={s.t} className="rounded-2xl border border-border bg-card p-6">
              <div className="h-11 w-11 rounded-xl bg-primary/5 border border-primary/15 flex items-center justify-center">
                <s.i className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mt-4 font-bold text-primary">{s.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-extrabold text-primary tracking-tight flex items-center gap-2">
              <Clock className="h-5 w-5" /> Opening hours
            </h2>
            <dl className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card">
              {HOURS.map((h) => (
                <div key={h.d} className="flex items-center justify-between px-5 py-3.5 text-sm">
                  <dt className="font-semibold text-primary">{h.d}</dt>
                  <dd className="text-muted-foreground">{h.h}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-primary tracking-tight flex items-center gap-2">
              <MapPin className="h-5 w-5" /> Find us
            </h2>
            <address className="mt-5 not-italic text-sm leading-relaxed text-muted-foreground rounded-2xl border border-border bg-card p-5">
              <div className="font-semibold text-primary">{CLINIC.name}</div>
              <div className="mt-1">{CLINIC.street}</div>
              <div>{CLINIC.area}, {CLINIC.region} State, Nigeria</div>
              <div className="mt-4 flex flex-col gap-2">
                <a className="inline-flex items-center gap-2 text-primary font-semibold" href={`tel:${CLINIC.phone}`}>
                  <Phone className="h-4 w-4" /> {CLINIC.phoneDisplay}
                </a>
                <a className="inline-flex items-center gap-2 text-primary font-semibold" href={`mailto:${CLINIC.email}`}>
                  <Mail className="h-4 w-4" /> {CLINIC.email}
                </a>
              </div>
            </address>
            <Button asChild className="mt-5">
              <Link to="/auth">Book an appointment <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <MeetTheDoctors />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">
          Vicar Hospital runs its reception, nursing, doctor, laboratory, pharmacy and billing desks on D-Coramed.{" "}
          <Link to="/hospitals" className="font-semibold text-primary underline underline-offset-4">
            See how the hospital portal works
          </Link>
          .
        </p>
      </section>

      <SiteFooter />
    </div>
  );
}
