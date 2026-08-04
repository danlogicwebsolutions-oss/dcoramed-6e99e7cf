import { createFileRoute } from "@tanstack/react-router";
import { Target, Eye, CheckCircle2, ShieldCheck, Building2 } from "lucide-react";
import { PublicNav, PublicHero, TrustBadges } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import team from "@/assets/public-team.jpg";
import portrait from "@/assets/public-doctor-portrait.jpg";

const TITLE = "About D-Coramed — Nigeria's Trusted Telemedicine Platform";
const DESC = "Our mission, vision and goals: making quality healthcare accessible, affordable and convenient for every Nigerian through secure telemedicine.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/about" },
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
      { rel: "canonical", href: "https://www.dcoramed.com/about" },
      { rel: "me", href: "https://www.facebook.com/profile.php?id=100092007801454" },
    ],
  }),
  component: About,
});

const GOALS = [
  "Provide fast and secure online medical consultations",
  "Empower doctors and pharmacies with digital tools",
  "Ensure every patient has easy access to verified healthcare professionals",
  "Maintain the highest standards of data privacy and medical compliance",
  "Continuously improve healthcare delivery through technology",
];

function About() {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <PublicNav />
      <PublicHero
        eyebrow="About us"
        title="Healthcare built around every Nigerian"
        subtitle="D-Coramed is an independent telemedicine marketplace by Dan Logic Web Solutions, connecting patients with MDCN-verified doctors, pharmacies, laboratories and hospitals."
        image={team}
        imageAlt="Nigerian medical team of doctors and nurses in a modern hospital"
      />

      <TrustBadges />

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-6">
          <article className="rounded-3xl bg-card border border-border p-8 shadow-soft">
            <div className="h-12 w-12 rounded-2xl bg-brand-navy text-brand-navy-foreground grid place-items-center mb-5">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-primary">Our Mission</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              To make quality healthcare accessible, affordable, and convenient for every Nigerian by connecting
              patients, doctors, pharmacies, and healthcare providers through a secure and reliable telemedicine
              platform.
            </p>
          </article>
          <article className="rounded-3xl bg-card border border-border p-8 shadow-soft">
            <div className="h-12 w-12 rounded-2xl bg-accent text-accent-foreground grid place-items-center mb-5">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-primary">Our Vision</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              To become Nigeria’s most trusted digital healthcare platform where patients receive care anytime,
              anywhere, and healthcare providers grow their practice through technology.
            </p>
          </article>
        </div>
      </section>

      <section className="bg-brand-navy text-brand-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-center">
          <div className="relative overflow-hidden rounded-3xl border border-white/15">
            <img
              src={portrait}
              alt="Nigerian doctor in a white coat with a stethoscope"
              loading="lazy"
              width={1200}
              height={1504}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-brand-gold font-bold">What drives us</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Our Goals</h2>
            <ul className="mt-8 space-y-4">
              {GOALS.map((g) => (
                <li key={g} className="flex gap-3 items-start rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <CheckCircle2 className="h-5 w-5 text-brand-gold shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base text-brand-navy-foreground/90 leading-relaxed">{g}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-border bg-card p-8">
            <ShieldCheck className="h-7 w-7 text-accent mb-4" />
            <h3 className="text-xl font-bold text-primary">Compliance first</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Every practitioner is checked against MDCN registration, and all personal health data is handled
              under the Nigeria Data Protection Act 2023 (NDPC/DCP/12884).
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-8">
            <Building2 className="h-7 w-7 text-accent mb-4" />
            <h3 className="text-xl font-bold text-primary">Independently operated</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              D-Coramed is owned and operated by Dan Logic Web Solutions, a CAC-registered Nigerian business
              (BNR: 9473019), providing the secure infrastructure behind every consultation.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
