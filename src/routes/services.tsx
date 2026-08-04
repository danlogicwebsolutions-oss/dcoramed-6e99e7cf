import { createFileRoute, Link } from "@tanstack/react-router";
import { HeartPulse, Stethoscope, Pill, Building2, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { PublicNav, PublicHero } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import telemed from "@/assets/public-telemedicine.jpg";
import pharmacy from "@/assets/public-pharmacy.jpg";

const TITLE = "Services — Telemedicine for Patients, Doctors & Pharmacies";
const DESC = "Video consultations, e-prescriptions, medical records, medicine delivery, doctor earnings, pharmacy fulfilment and HMO integration on D-Coramed.";

export const Route = createFileRoute("/services")({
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
    links: [{ rel: "canonical", href: "https://dcoramed.com/services" }],
  }),
  component: Services,
});

const GROUPS = [
  {
    icon: HeartPulse,
    title: "For Patients",
    items: [
      "Book online video consultations with verified doctors",
      "Receive e-prescriptions",
      "Access and download medical records",
      "Order medicines for home delivery",
      "Secure and private consultations",
    ],
  },
  {
    icon: Stethoscope,
    title: "For Doctors",
    items: [
      "Conduct online consultations",
      "Manage appointments and availability",
      "Issue digital prescriptions",
      "Earn from telemedicine services",
      "Grow your patient base",
    ],
  },
  {
    icon: Pill,
    title: "For Pharmacies",
    items: [
      "Receive digital prescriptions instantly",
      "Process and fulfill medication orders",
      "Manage deliveries",
      "Expand customer reach",
    ],
  },
  {
    icon: Building2,
    title: "For Hospitals & Nurses",
    items: [
      "Partner with the platform",
      "Offer remote patient support",
      "Improve care coordination",
    ],
  },
  {
    icon: ShieldCheck,
    title: "For HMOs",
    items: [
      "Integrate telemedicine into your plans",
      "Reduce operational costs",
      "Give members faster access to care",
    ],
  },
];

function Services() {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <PublicNav />
      <PublicHero
        eyebrow="Our services"
        title="One secure platform for every part of care"
        subtitle="Whether you are a patient, a doctor, a pharmacy, a hospital or a health plan, D-Coramed gives you the tools to deliver and receive care with confidence."
        image={telemed}
        imageAlt="Nigerian doctor conducting a telemedicine video consultation"
      />

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GROUPS.map((g) => (
            <article key={g.title} className="rounded-3xl bg-card border border-border p-8 shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1">
              <div className="h-12 w-12 rounded-2xl bg-brand-navy text-brand-navy-foreground grid place-items-center mb-5">
                <g.icon className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-primary">{g.title}</h2>
              <ul className="mt-4 space-y-3">
                {g.items.map((i) => (
                  <li key={i} className="flex gap-2.5 items-start text-sm text-muted-foreground leading-relaxed">
                    <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brand-navy text-brand-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Medicines delivered, records kept safe</h2>
            <p className="mt-4 text-brand-navy-foreground/80 leading-relaxed">
              Prescriptions issued in your consultation are routed instantly to a partner pharmacy for fulfilment
              and delivery, while every clinical document stays in your encrypted D-Coramed record.
            </p>
            <Button asChild size="lg" className="mt-8 rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
              <Link to="/auth">Open the D-Coramed Portal <ArrowRight className="h-5 w-5" /></Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/15">
            <img src={pharmacy} alt="Pharmacist packing a medication delivery order" loading="lazy" width={1200} height={912} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
