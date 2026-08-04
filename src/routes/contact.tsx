import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail, ShieldCheck, Send, Clock } from "lucide-react";
import { toast } from "sonner";
import { PublicNav, PublicHero, TrustBadges } from "@/components/public-nav";
import { SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitSupportMessage, SUPPORT_TOPICS } from "@/lib/support.functions";
import team from "@/assets/public-team.jpg";

const TITLE = "Contact & Support — D-Coramed Telemedicine Nigeria";
const DESC = "Reach the D-Coramed support, onboarding, billing or data-protection team. Messages are routed to the right inbox and handled under the Nigeria Data Protection Act 2023.";

const CONSENT_TEXT =
  "I consent to D-Coramed (Dan Logic Web Solutions) processing the personal data in this form for the sole purpose of responding to my enquiry, under the Nigeria Data Protection Act 2023. I understand I can withdraw consent and request erasure by emailing dpo@dcoramed.com.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/contact" },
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
      { rel: "canonical", href: "https://www.dcoramed.com/contact" },
      { rel: "me", href: "https://www.facebook.com/profile.php?id=100092007801454" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: TITLE,
          url: "https://www.dcoramed.com/contact",
          about: { "@type": "Organization", name: "D-Coramed", email: "danlogicwebsolutions@dcoramed.com" },
        }),
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const submit = useServerFn(submitSupportMessage);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>("patient_support");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const ready = fullName.trim().length >= 2 && /.+@.+\..+/u.test(email) && message.trim().length >= 10 && consent;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    try {
      const r = await submit({
        data: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic: topic as any,
          message: message.trim(),
          consent: true,
          consentText: CONSENT_TEXT,
          sourcePath: "/contact",
        },
      });
      setReference(r.reference);
      setMessage("");
      setConsent(false);
      toast.success("Message sent — our team will reply by email.");
    } catch (err: any) {
      toast.error(err?.message ?? "We couldn't send your message. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      <PublicNav />
      <PublicHero
        eyebrow="Contact & support"
        title="Talk to the D-Coramed team"
        subtitle="Patient support, provider onboarding, billing questions or an NDPA data request — send it here and it reaches the right desk."
        image={team}
        imageAlt="D-Coramed support team at work"
        showCtas={false}
      />
      <TrustBadges />

      <main className="bg-background">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <section aria-labelledby="contact-form-title" className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-soft">
            <h2 id="contact-form-title" className="text-2xl font-extrabold text-primary">Send us a message</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please do not include clinical details or medical images here — use your secure consultation room for that.
            </p>

            {reference && (
              <p role="status" className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-primary">
                Thank you. Your reference is <strong className="font-mono">{reference.slice(0, 8)}</strong>. We reply within one
                business day.
              </p>
            )}

            <form className="mt-6 space-y-5" onSubmit={onSubmit} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="ct-name">Full name</Label>
                  <Input id="ct-name" required autoComplete="name" maxLength={120} value={fullName}
                         onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ct-email">Email address</Label>
                  <Input id="ct-email" type="email" required autoComplete="email" maxLength={255} value={email}
                         onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ct-phone">Phone (optional)</Label>
                  <Input id="ct-phone" type="tel" autoComplete="tel" maxLength={40} value={phone}
                         onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ct-topic">What is this about?</Label>
                  <Select value={topic} onValueChange={setTopic}>
                    <SelectTrigger id="ct-topic" aria-label="Choose the topic of your message">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORT_TOPICS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="ct-message">Your message</Label>
                <Textarea id="ct-message" required rows={6} maxLength={4000} value={message}
                          aria-describedby="ct-message-help"
                          onChange={(e) => setMessage(e.target.value)} />
                <p id="ct-message-help" className="mt-1 text-xs text-muted-foreground">
                  {message.trim().length}/4000 characters · minimum 10.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">How we use your data (NDPA 2023)</h3>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground list-disc pl-4">
                  <li><strong>Controller:</strong> Dan Logic Web Solutions (D-Coramed), NDPC registration NDPC/DCP/12884, CAC BNR:9473019.</li>
                  <li><strong>Purpose:</strong> only to respond to this enquiry and keep an accountability record of the response.</li>
                  <li><strong>Lawful basis:</strong> your consent, given below.</li>
                  <li><strong>Retention:</strong> 24 months, then deleted. Sensitive health data should never be sent through this form.</li>
                  <li><strong>Your rights:</strong> access, correction, erasure and withdrawal of consent at dpo@dcoramed.com.</li>
                </ul>
              </div>

              <label htmlFor="ct-consent" className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm cursor-pointer">
                <Checkbox id="ct-consent" checked={consent} onCheckedChange={(v) => setConsent(Boolean(v))} className="mt-0.5" required />
                <span className="text-primary">{CONSENT_TEXT}</span>
              </label>

              <Button type="submit" size="lg" disabled={!ready || busy} className="rounded-full px-8">
                <Send className="h-4 w-4" aria-hidden="true" />
                {busy ? "Sending…" : "Send message"}
              </Button>
            </form>
          </section>

          <aside aria-labelledby="contact-direct-title" className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <h2 id="contact-direct-title" className="text-lg font-bold text-primary">Direct inboxes</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {SUPPORT_TOPICS.map((t) => (
                  <li key={t.value} className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      <span className="block font-medium text-primary">{t.label}</span>
                      <a className="text-xs text-muted-foreground underline underline-offset-2" href={`mailto:${t.inbox}`}>{t.inbox}</a>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft text-sm text-muted-foreground space-y-3">
              <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Monday–Saturday, 08:00–20:00 WAT. We reply within one business day.</p>
              <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> D-Coramed is not an emergency service. In an emergency, go to the nearest hospital immediately.</p>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}