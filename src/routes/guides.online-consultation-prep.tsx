import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  CalendarCheck, Wifi, ListChecks, Pill, IdCard, ShieldCheck, Video, HeartPulse,
} from "lucide-react";

const TITLE = "Preparing for an Online Consultation | D-Coramed";
const DESCRIPTION =
  "A patient guide to getting ready for your D-Coramed video consultation: what to prepare, how to test your connection, and what happens afterwards.";
const URL = "https://www.dcoramed.com/guides/online-consultation-prep";

const STEPS = [
  {
    icon: CalendarCheck,
    title: "Book and confirm your slot",
    body: "Choose a verified doctor, pick a time that suits you and complete payment. Your confirmation email carries the consulting room link and the exact start time.",
  },
  {
    icon: Wifi,
    title: "Test your device 10 minutes early",
    body: "Use a quiet, well-lit room. Check that your camera and microphone work, allow browser permissions, and stay on stable Wi-Fi or a strong mobile signal.",
  },
  {
    icon: ListChecks,
    title: "Write down your symptoms",
    body: "Note when your symptoms started, how they have changed, and anything that makes them better or worse. A short written list keeps the consultation focused.",
  },
  {
    icon: Pill,
    title: "Gather medicines and past results",
    body: "Keep your current medicines, allergies, and any recent laboratory or scan results within reach so your doctor can review them during the call.",
  },
  {
    icon: IdCard,
    title: "Have your details ready",
    body: "Keep your D-Coramed profile number and a valid ID nearby. Your doctor may confirm your identity before discussing clinical information.",
  },
  {
    icon: Video,
    title: "Join the encrypted consulting room",
    body: "Open the consultation link from your appointments page at the scheduled time. Your doctor joins the same private room — nothing is recorded without your consent.",
  },
];

const FAQS = [
  {
    q: "How long does an online consultation last?",
    a: "Most consultations run for 15 to 30 minutes, depending on the slot length your provider has set. Complex reviews may take longer.",
  },
  {
    q: "Can I get a prescription after the call?",
    a: "Yes. Your doctor can issue an e-prescription that appears in your prescriptions page and can be sent to a partner pharmacy. Controlled and narcotic medicines cannot be prescribed online under MDCN rules.",
  },
  {
    q: "What if my internet drops during the consultation?",
    a: "Rejoin the same consulting room link. Your doctor stays in the room and the chat history is preserved, so you can continue where you stopped.",
  },
  {
    q: "Is an online consultation suitable for an emergency?",
    a: "No. D-Coramed is not an emergency service. For chest pain, heavy bleeding, breathing difficulty or any life-threatening symptom, go to the nearest hospital emergency department immediately.",
  },
  {
    q: "Who can see my health information?",
    a: "Only you and the clinicians involved in your care. Records are stored under the Nigeria Data Protection Act 2023 and every clinical access is written to an immutable audit log.",
  },
];

export const Route = createFileRoute("/guides/online-consultation-prep")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Preparing for an Online Consultation" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Preparing for an Online Consultation" },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to prepare for an online consultation on D-Coramed",
          description: DESCRIPTION,
          totalTime: "PT15M",
          step: STEPS.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.title,
            text: s.body,
          })),
        }),
      },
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
  component: GuidePage,
});

function GuidePage() {
  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <article>
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-white/60 backdrop-blur px-3 py-1 text-[11px] uppercase tracking-widest text-primary/80">
            <HeartPulse className="h-3 w-3" /> Patient guide
          </div>
          <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight gradient-text">
            Preparing for your online consultation
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            A short, practical checklist so your video consultation with a
            D-Coramed verified doctor is calm, quick and useful — whether it is
            your first appointment or a routine follow-up.
          </p>

          <section aria-labelledby="steps-title" className="mt-10">
            <h2 id="steps-title" className="text-2xl font-bold text-primary">
              Six steps before your appointment
            </h2>
            <ol className="mt-5 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="glass-panel rounded-2xl p-5 flex gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary">
                      {i + 1}. {s.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="after-title" className="mt-12">
            <h2 id="after-title" className="text-2xl font-bold text-primary">After the consultation</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Your visit summary, any e-prescription and any laboratory request
              appear in your portal within minutes. You can download a branded
              PDF of your records at any time, share it with another clinician,
              or book a follow-up with the same doctor. Every access to your
              clinical record is logged and cannot be edited or erased.
            </p>
          </section>

          <section aria-labelledby="faq-title" className="mt-12">
            <h2 id="faq-title" className="text-2xl font-bold text-primary">Frequently asked questions</h2>
            <dl className="mt-5 space-y-4">
              {FAQS.map((f) => (
                <div key={f.q} className="glass-panel rounded-2xl p-5">
                  <dt className="font-semibold text-primary">{f.q}</dt>
                  <dd className="text-sm text-muted-foreground mt-1 leading-relaxed">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <aside className="mt-12 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" /> Emergency notice
            </div>
            <p className="mt-2 text-muted-foreground">
              D-Coramed is not an emergency service. If you have chest pain,
              heavy bleeding, difficulty breathing or any life-threatening
              symptom, go to the nearest hospital emergency department now.
            </p>
          </aside>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="btn-gradient rounded-2xl">
              <Link to="/auth">Go to D-Coramed Portal</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-2xl">
              <Link to="/privacy-and-terms-and-compliance">How we protect your data</Link>
            </Button>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}