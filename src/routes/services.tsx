import { createFileRoute, Link } from "@tanstack/react-router";
import { HeartPulse, Stethoscope, Pill, Building2, ShieldCheck, ArrowRight, Check } from "lucide-react";
import { PublicNav, PublicHero, TrustBadges } from "@/components/public-nav";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      { property: "og:url", content: "https://www.dcoramed.com/services" },
      { property: "og:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "D-Coramed — online doctors in Nigeria" },
      { name: "twitter:image", content: "https://www.dcoramed.com/og-image.jpg" },
      { property: "fb:pages", content: "100092007801454" },
      { property: "article:publisher", content: "https://www.facebook.com/profile.php?id=100092007801454" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [
      { rel: "canonical", href: "https://www.dcoramed.com/services" },
      { rel: "me", href: "https://www.facebook.com/profile.php?id=100092007801454" },
    ],
  }),
  component: Services,
});

const GROUPS = [
  {
    key: "patients",
    tab: "Patients",
    blurb: "See a verified doctor from anywhere in Nigeria, and keep every prescription, record and result in one encrypted place.",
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
    key: "doctors",
    tab: "Doctors",
    blurb: "Run a digital practice with managed availability, encrypted consultations and automatic Paystack settlements.",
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
    key: "pharmacies",
    tab: "Pharmacies",
    blurb: "Receive prescriptions the moment they are issued, fulfil them and track delivery through to the patient.",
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
    key: "hospitals",
    tab: "Hospitals & Nurses",
    blurb: "Extend your facility beyond its walls with remote patient support and coordinated referrals.",
    icon: Building2,
    title: "For Hospitals & Nurses",
    items: [
      "Partner with the platform",
      "Offer remote patient support",
      "Improve care coordination",
    ],
  },
  {
    key: "hmos",
    tab: "HMOs",
    blurb: "Add telemedicine to your health plans, cut operational cost and give enrollees faster access to care.",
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

      <TrustBadges />

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">What we offer</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
              Choose the part of care you belong to
            </h2>
          </div>

          <Tabs defaultValue={GROUPS[0]!.key} className="mt-10">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 rounded-2xl bg-card p-2 border border-border">
              {GROUPS.map((g) => (
                <TabsTrigger
                  key={g.key}
                  value={g.key}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold data-[state=active]:bg-brand-navy data-[state=active]:text-brand-navy-foreground"
                >
                  {g.tab}
                </TabsTrigger>
              ))}
            </TabsList>

            {GROUPS.map((g) => (
              <TabsContent key={g.key} value={g.key} className="mt-8">
                <article className="rounded-3xl bg-card border border-border p-7 sm:p-10 shadow-soft">
                  <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                    <div className="min-w-0">
                      <div className="h-12 w-12 rounded-2xl bg-brand-navy text-brand-navy-foreground grid place-items-center mb-5">
                        <g.icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-2xl font-extrabold text-primary tracking-tight">{g.title}</h3>
                      <p className="mt-3 text-muted-foreground leading-relaxed">{g.blurb}</p>
                      <Button asChild className="mt-7 rounded-full px-7 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy font-semibold">
                        <Link to="/auth">D-Coramed Portal <ArrowRight className="h-4 w-4" /></Link>
                      </Button>
                    </div>
                    <ul className="grid gap-3 sm:grid-cols-2 content-start">
                      {g.items.map((i) => (
                        <li key={i} className="flex gap-2.5 items-start rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground leading-relaxed">
                          <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                          <span className="min-w-0">{i}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </TabsContent>
            ))}
          </Tabs>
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
