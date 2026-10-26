import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { ShieldCheck, ExternalLink } from "lucide-react";

// FIXED: Use public/images instead of dead Lovable asset.json
const cacLogo = "/images/cac-logo.png";
const ndpcLogo = "/images/ndpc-logo.png";

export const Route = createFileRoute("/privacy-and-terms-and-compliance")({
  head: () => ({
    meta: [
      { title: "Privacy, Terms & Compliance — D-Coramed" },
      { name: "description", content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884." },
      { property: "og:title", content: "Privacy, Terms & Compliance — D-Coramed" },
      { property: "og:description", content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/privacy-and-terms-and-compliance" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Privacy, Terms & Compliance — D-Coramed" },
      { name: "twitter:description", content: "D-Coramed privacy, terms and regulatory accreditation: CAC BNR:9473019 and NDPC/DCP/12884." },
    ],
    links: [{ rel: "canonical", href: "https://www.dcoramed.com/privacy-and-terms-and-compliance" }],
  }),
  component: Compliance,
});

function Compliance() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="h-6 w-6 text-accent" />
          <span className="text-xs uppercase tracking-widest text-accent font-semibold">Regulatory Compliance</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight">Privacy, Terms & Compliance</h1>
        <p className="text-muted-foreground mt-3 text-sm max-w-2xl">
          D-Coramed is an IT marketplace operated by <strong className="text-primary">Dan Logic Web Solutions</strong>.
          This page is maintained by the app owner and consolidates our regulatory standing, data-protection posture,
          and platform terms.
        </p>

        {/* Accreditation Badges */}
        <section className="mt-10 grid md:grid-cols-2 gap-4">
          <BadgeCard
            logo={cacLogo}
            title="Corporate Affairs Commission"
            number="BNR: 9473019"
            description="Dan Logic Web Solutions is a registered Nigerian business entity with the Corporate Affairs Commission."
            link="https://search.cac.gov.ng"
            linkLabel="Verify on CAC Portal"
            imageBg="bg-white"
          />
          <BadgeCard
            logo={ndpcLogo}
            title="Nigeria Data Protection Commission"
            number="NDPC/DCP/12884"
            description="Registered Data Controller of Major Importance under the Nigeria Data Protection Act (NDPA) 2023."
            link="https://ndpc.gov.ng"
            linkLabel="NDPC Public Register"
            imageBg="bg-white"
          />
        </section>

        {/* Referenced accreditation imagery */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-primary mb-3">Accreditation Reference Imagery</h2>
          <p className="text-xs text-muted-foreground mb-4">
            Third-party editorial images referenced below explain the CAC "Active vs Inactive" status doctrine and the
            NDPC's mandate to deepen data protection in Nigeria. Images remain the property of their respective owners
            and are reproduced here strictly for informational sourcing.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <figure className="rounded-2xl border border-border overflow-hidden bg-card">
              <img
                src="https://kwale.com.ng/storage/thumbnails/69613b6f9c082.jpg"
                alt="Why It Matters to Check Your CAC Status — Active vs Inactive"
                loading="lazy"
                className="w-full h-56 object-cover"
              />
              <figcaption className="p-4 text-xs">
                <div className="font-semibold text-primary mb-1">"Active vs Inactive CAC Status"</div>
                <div className="text-muted-foreground">
                  Source: kwale.com.ng — editorial explainer on CAC registration status.
                  Our BNR: 9473019 is verifiable as active on the CAC portal.
                </div>
              </figcaption>
            </figure>
            <figure className="rounded-2xl border border-border overflow-hidden bg-card">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYoAk0-_-WfPk5EgVhqdFHXitrFLlYwHRB08N-YsdQbA&s=10"
                alt="Digital Revolution: NDPC And The Task Of Deepening Data Protection - News Agency Of Nigeria"
                loading="lazy"
                className="w-full h-56 object-cover"
              />
              <figcaption className="p-4 text-xs">
                <div className="font-semibold text-primary mb-1">"NDPC and the Task of Deepening Data Protection"</div>
                <div className="text-muted-foreground">
                  Source: News Agency of Nigeria (via Google image cache). D-Coramed is registered with the NDPC under
                  certificate NDPC/DCP/12884.
                </div>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Policy sections */}
        <section className="mt-12 space-y-8 text-sm leading-relaxed text-foreground">
          <div>
            <h2 className="text-2xl font-bold text-primary mb-3">1. Privacy Policy (NDPA 2023)</h2>
            <div className="space-y-2">
              <p><strong>Data Controller:</strong> Dan Logic Web Solutions (danlogicwebsolutions@gmail.com · 09077329120 / 08114567946).</p>
              <p><strong>Role.</strong> D-Coramed is an IT marketplace. Independent MDCN-licensed providers are separate data controllers of clinical information they collect during consultations.</p>
              <p><strong>What we collect.</strong> Account identifiers, verification credentials (MDCN folio, SMOH/HEFAMAA license, CAC RC, NDPC number), banking details for Paystack payouts, booking metadata, and encrypted clinical logs.</p>
              <p><strong>Lawful basis (NDPA §25).</strong> Consent, contract performance, and legitimate interest for platform integrity and fraud prevention.</p>
              <p><strong>Access control.</strong> Clinical logs are protected by database row-level security. Only the patient and the assigned provider can access them.</p>
              <p><strong>Your rights (NDPA §34–§40).</strong> Access, rectification, erasure, portability, restriction, and objection.</p>
              <p><strong>Breach notification.</strong> We notify the NDPC and affected users within 72 hours of any qualifying breach.</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-primary mb-3">2. Terms of Service</h2>
            <div className="space-y-2">
              <p><strong>Marketplace model.</strong> D-Coramed is neither a hospital nor a clinical provider. All medical services are rendered by independent, MDCN-licensed practitioners and SMOH/HEFAMAA-licensed facilities listed on the platform.</p>
              <p><strong>Zero clinical liability.</strong> Dan Logic Web Solutions provides IT infrastructure only. Clinical outcomes, diagnoses, prescriptions, and follow-up care are the sole responsibility of the treating provider.</p>
              <p><strong>Payments.</strong> Consultation fees are collected via Paystack's split-payment engine. The platform commission is disclosed transparently on every booking.</p>
              <p><strong>Controlled substances.</strong> Prescription of narcotics and controlled drugs (e.g., Tramadol, Fentanyl, Morphine) via this platform is prohibited and technically blocked at the prescription layer.</p>
              <p><strong>Emergencies.</strong> This platform is not for emergencies. Dial 112 or proceed to the nearest hospital.</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-primary mb-3">3. Compliance Posture</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>CAC (BNR: 9473019)</strong> — Corporate registration active with the Corporate Affairs Commission.</li>
              <li><strong>NDPC (NDPC/DCP/12884)</strong> — Registered Data Controller of Major Importance under the NDPA 2023.</li>
              <li><strong>MDCN alignment</strong> — All practising providers are cross-checked against portal.mdcn.gov.ng before activation.</li>
              <li><strong>CBN / NIBSS</strong> — Payouts routed through NUBAN-validated bank accounts via Paystack subaccounts.</li>
              <li><strong>Row-level security</strong> — Consultation logs are cryptographically isolated per patient/provider pair.</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Related pages: <Link to="/privacy" className="text-accent underline">Privacy detail</Link> · {" "}
              <Link to="/terms" className="text-accent underline">Terms detail</Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function BadgeCard(props: { logo: string; title: string; number: string; description: string; link: string; linkLabel: string; imageBg: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex gap-4">
      <div className={`shrink-0 h-20 w-20 rounded-xl ${props.imageBg} p-2 border border-border flex items-center justify-center`}>
        <img src={props.logo} alt={props.title} className="max-h-full max-w-full object-contain" />
      </div>
      <div className="min-w-0">
        <div className="font-semibold text-primary">{props.title}</div>
        <div className="text-xs font-mono text-accent mt-0.5">{props.number}</div>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{props.description}</p>
        <a href={props.link} target="_blank" rel="noreferrer"
           className="inline-flex items-center gap-1 text-xs text-primary hover:text-accent mt-2">
          <ExternalLink className="h-3 w-3" /> {props.linkLabel}
        </a>
      </div>
    </div>
  );
}
