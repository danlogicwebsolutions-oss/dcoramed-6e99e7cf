import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-header";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — D-Coramed" },
      { name: "description", content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners." },
      { property: "og:title", content: "Terms of Service — D-Coramed" },
      { property: "og:description", content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dcoramed.com/terms" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Terms of Service — D-Coramed" },
      { name: "twitter:description", content: "D-Coramed marketplace terms. Clinical services are provided by MDCN-licensed independent practitioners." },
    ],
    links: [{ rel: "canonical", href: "https://www.dcoramed.com/terms" }],
  }),
  component: Terms,
});

function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-4xl font-bold text-primary tracking-tight">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mt-2">Maintained by Dan Logic Web Solutions.</p>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-foreground">
          <p><strong>1. Nature of D-Coramed.</strong> D-Coramed is a technology marketplace. Dan Logic Web Solutions provides software infrastructure only and is not a healthcare provider. Clinical services are provided by independent MDCN-licensed practitioners or SMOH-licensed facilities.</p>
          <p><strong>2. Zero clinical liability.</strong> Dan Logic Web Solutions accepts no responsibility for clinical judgement, diagnosis, prescription, or outcome. Providers act as independent data controllers and clinical decision-makers.</p>
          <p><strong>3. Emergency exclusion.</strong> D-Coramed is not an emergency service. Users experiencing life-threatening symptoms must attend a physical hospital immediately.</p>
          <p><strong>4. Payments.</strong> Payments are processed through Paystack under a split-transaction model. Dan Logic Web Solutions collects a platform commission (default 20%, adjustable 5–40%) automatically on the payment network.</p>
          <p><strong>5. Prohibited prescriptions.</strong> Controlled narcotics may not be prescribed via the platform, in line with MDCN Telemedicine Guidelines.</p>
          <p><strong>6. Provider obligations.</strong> Providers warrant that their MDCN folio / SMOH license is current and that they carry appropriate professional indemnity insurance.</p>
          <p><strong>7. Suspension.</strong> Dan Logic may suspend any account that violates these terms, MDCN rules, or NDPA obligations.</p>
          <p><strong>8. Governing law.</strong> Federal Republic of Nigeria.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}