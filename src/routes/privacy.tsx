import { createFileRoute } from "@tanstack/react-router";
import { EmergencyBanner } from "@/components/emergency-banner";
import { SiteHeader, SiteFooter } from "@/components/site-header";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy (NDPA 2023) — D-Coramed" },
      { name: "description", content: "How D-Coramed and Dan Logic Web Solutions process personal and health data under the Nigeria Data Protection Act 2023." },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <div className="min-h-screen bg-background">
      <EmergencyBanner />
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-4xl font-bold text-primary tracking-tight">Privacy Policy (NDPA 2023)</h1>
        <p className="text-sm text-muted-foreground mt-2">Maintained by Dan Logic Web Solutions, operator of the D-Coramed marketplace.</p>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-foreground">
          <p><strong>Data Controller:</strong> Dan Logic Web Solutions (danlogicwebsolutions@gmail.com · 09077329120 / 08114567946).</p>
          <p><strong>Role.</strong> D-Coramed is an IT marketplace. Independent MDCN-licensed providers are separate data controllers of clinical information they collect during consultations.</p>
          <p><strong>What we collect.</strong> Account identifiers, verification credentials (MDCN folio, SMOH/HEFAMAA license, CAC RC), banking details for Paystack payouts, booking metadata, and encrypted clinical logs.</p>
          <p><strong>Lawful basis (NDPA §25).</strong> Consent, contract performance, and legitimate interest for platform integrity and fraud prevention.</p>
          <p><strong>Access control.</strong> Clinical logs are protected by database row-level security. Only the patient and the assigned provider can access them. Dan Logic administrators are technically blocked from viewing consultation dialogue.</p>
          <p><strong>Retention.</strong> Clinical records are retained in line with MDCN guidelines; account and payment data as required by CBN and FIRS regulations.</p>
          <p><strong>Your rights.</strong> Access, rectification, erasure, portability, restriction, and objection under NDPA §34–§40.</p>
          <p><strong>Cross-border transfers.</strong> Data is hosted on infrastructure meeting NDPA adequacy requirements.</p>
          <p><strong>Breach notification.</strong> We notify the NDPC and affected users within 72 hours of any qualifying breach.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}