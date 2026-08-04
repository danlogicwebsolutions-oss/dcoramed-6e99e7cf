import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PublicNav, PublicHero, TrustBadges } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import team from "@/assets/public-team.jpg";

const TITLE = "FAQ — Online Doctor Consultations in Nigeria | D-Coramed";
const DESC = "Answers about booking consultations, e-prescriptions, payments, data privacy under NDPA, and joining D-Coramed as a doctor, pharmacy or hospital.";

const FAQS = [
  { q: "What is D-Coramed?", a: "D-Coramed is a Nigerian telemedicine platform that connects patients with MDCN-verified doctors for secure online consultations, e-prescriptions, lab orders and medicine delivery." },
  { q: "How do I book a consultation?", a: "Create a patient account in the D-Coramed Portal, choose a verified doctor, pick an available time slot and pay securely. Your consultation room opens at the scheduled time." },
  { q: "Are the doctors verified?", a: "Yes. Every practitioner submits their MDCN registration and supporting credentials, which our admin team reviews before the account is approved to see patients." },
  { q: "Is my health data safe?", a: "Your data is encrypted in transit and at rest and handled under the Nigeria Data Protection Act 2023. D-Coramed is registered with the NDPC (NDPC/DCP/12884)." },
  { q: "How do payments work?", a: "Payments are processed securely through Paystack. Consultation fees are set by each provider and settled automatically after a successful payment." },
  { q: "Can I get a prescription online?", a: "Yes. Your doctor can issue a digital prescription during the consultation, which can be routed to a partner pharmacy for fulfilment and home delivery. Controlled substances are not prescribed online." },
  { q: "Can I download my medical records?", a: "Yes. Patients can view and download their consultation summaries, prescriptions and lab results as PDFs from their portal at any time." },
  { q: "How do doctors join the platform?", a: "Doctors create a portal account first, then complete onboarding from the sidebar — uploading licence documents and bank details for payouts — and request verification." },
  { q: "Can pharmacies and hospitals partner with D-Coramed?", a: "Yes. Pharmacies, laboratories and hospitals can register through their own portal, complete verification and start receiving digital orders and referrals." },
  { q: "Is D-Coramed suitable for emergencies?", a: "No. D-Coramed is not an emergency service. If you are experiencing a medical emergency, please go to the nearest hospital immediately." },
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/faq" },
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
      { rel: "canonical", href: "https://www.dcoramed.com/faq" },
      { rel: "me", href: "https://www.facebook.com/profile.php?id=100092007801454" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Faq,
});

function Faq() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <PublicNav />
      <PublicHero
        eyebrow="Frequently asked questions"
        title="Everything you need to know"
        subtitle="Common questions about consultations, prescriptions, payments, privacy and partnering with D-Coramed."
        image={team}
        imageAlt="Nigerian healthcare professionals in a hospital corridor"
      />

      <TrustBadges />

      <main className="bg-background">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-20">
          <h2 className="sr-only">Search and browse frequently asked questions</h2>
          <search role="search" className="relative mb-8 block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <label htmlFor="faq-search" className="sr-only">Search frequently asked questions</label>
            <Input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions — payments, prescriptions, privacy…"
              aria-describedby="faq-search-help faq-result-count"
              aria-controls="faq-results"
              className="h-12 rounded-full border-border bg-card pl-11 text-sm"
            />
            <p id="faq-search-help" className="sr-only">
              Results update as you type. Use Tab to move between questions and Enter or Space to expand an answer.
            </p>
          </search>

          <p
            id="faq-result-count"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="mb-4 text-xs font-medium text-muted-foreground"
          >
            Showing {results.length} of {FAQS.length} questions{query.trim() ? ` matching “${query.trim()}”` : ""}
          </p>

          <div id="faq-results" aria-labelledby="faq-result-count">
            {results.length === 0 ? (
              <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                No questions match “{query}”. Try a different word, or{" "}
                <Link to="/contact" className="underline underline-offset-2">contact our support team</Link>.
              </p>
            ) : (
              <Accordion type="single" collapsible className="space-y-3">
                {results.map((f) => {
                  const id = f.q.toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/(^-|-$)/gu, "");
                  return (
                    <AccordionItem key={f.q} value={id} className="rounded-2xl border border-border bg-card px-5">
                      <AccordionTrigger
                        id={`faq-trigger-${id}`}
                        className="text-left text-base font-semibold text-primary hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
                      >
                        {f.q}
                      </AccordionTrigger>
                      <AccordionContent
                        role="region"
                        aria-labelledby={`faq-trigger-${id}`}
                        className="text-sm text-muted-foreground leading-relaxed"
                      >
                        {f.a}
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            )}
          </div>

          <div className="mt-14 rounded-3xl bg-brand-navy text-brand-navy-foreground p-8 text-center">
            <h2 className="text-2xl font-extrabold">Still have a question?</h2>
            <p className="mt-2 text-brand-navy-foreground/80 text-sm">
              Reach our team at danlogicwebsolutions@dcoramed.com or open your portal to get started.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
                <Link to="/contact">Contact support <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full px-8 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold">
                <Link to="/auth">D-Coramed Portal</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
