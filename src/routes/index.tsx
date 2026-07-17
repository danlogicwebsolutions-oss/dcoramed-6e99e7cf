import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, Lock, Stethoscope, CheckCircle2, HeartPulse, Users, Building2, CreditCard, ArrowRight } from "lucide-react";
import { EmergencyBanner } from "@/components/emergency-banner";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import logo from "@/assets/d-coramed-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { name: "description", content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <EmergencyBanner />
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero-bg opacity-[0.04]" />
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-16 grid lg:grid-cols-2 gap-12 items-center relative">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-6 border border-accent/20">
              <Shield className="h-3.5 w-3.5" /> NDPA-Compliant · MDCN-Verified · Secure Paystack Split Payments
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-primary tracking-tight leading-[1.05]">
              Nigeria's trusted{" "}
              <span className="bg-clip-text text-transparent gradient-wellness-bg">telemedicine marketplace</span>.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
              D-Coramed — by <span className="font-semibold text-primary">Dan Logic Web Solutions</span> — connects patients
              with independently licensed doctors and partner hospitals over a secure, encrypted platform. We are the IT
              infrastructure; care is delivered by verified MDCN-registered practitioners.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-clinical">
                <Link to="/booking">
                  <HeartPulse className="h-5 w-5" /> Access Online Care (Patient Portal)
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/onboarding">
                  <Stethoscope className="h-5 w-5" /> Join as an Independent Practitioner
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
              <TrustBadge icon={Shield} label="NDPA 2023" sub="Compliant" />
              <TrustBadge icon={CheckCircle2} label="MDCN" sub="Verified Only" />
              <TrustBadge icon={Lock} label="TLS Encrypted" sub="P2P VoIP" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 gradient-wellness-bg opacity-10 blur-3xl rounded-full" />
            <div className="relative bg-card rounded-3xl shadow-clinical border border-border p-8">
              <img src={logo} alt="D-Coramed shield logo" className="w-full max-w-sm mx-auto" />
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-secondary p-4">
                  <div className="text-muted-foreground">Platform Role</div>
                  <div className="font-semibold text-primary mt-1">IT Intermediary</div>
                </div>
                <div className="rounded-xl bg-secondary p-4">
                  <div className="text-muted-foreground">Clinical Liability</div>
                  <div className="font-semibold text-accent mt-1">Zero (Provider-Owned)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two portals */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-3xl font-bold text-primary text-center mb-3">Choose your portal</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Two clearly separated entry paths — one for patients seeking care, one for licensed providers offering care.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <PortalCard
            icon={HeartPulse}
            title="Patient Portal"
            desc="Book verified doctors, complete secure consent, pay via Paystack, and enter your encrypted consulting room."
            cta="Access Online Care"
            to="/onboarding"
            tone="primary"
          />
          <PortalCard
            icon={Stethoscope}
            title="Provider Portal"
            desc="Independent doctors and licensed hospital facilities: register with your MDCN / SMOH credentials to receive Paystack subaccount payouts."
            cta="Join as Practitioner"
            to="/onboarding"
            tone="accent"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/40 border-y border-border">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <h2 className="text-3xl font-bold text-primary text-center mb-12">A marketplace built on trust</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { icon: Users, title: "1. Register", desc: "Patients or MDCN-licensed providers create an account." },
              { icon: Shield, title: "2. We Verify", desc: "Admins check every MDCN folio and SMOH license." },
              { icon: CreditCard, title: "3. Book & Pay", desc: "Paystack splits fees between provider and platform." },
              { icon: Lock, title: "4. Consult Securely", desc: "Encrypted VoIP room with e-prescription pad." },
            ].map((s) => (
              <div key={s.title} className="bg-card rounded-2xl p-6 border border-border shadow-soft">
                <s.icon className="h-8 w-8 text-accent mb-3" />
                <div className="font-semibold text-primary">{s.title}</div>
                <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function TrustBadge({ icon: Icon, label, sub }: { icon: any; label: string; sub: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center shadow-soft">
      <Icon className="h-5 w-5 text-accent mx-auto mb-1" />
      <div className="text-xs font-semibold text-primary">{label}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{sub}</div>
    </div>
  );
}

function PortalCard({ icon: Icon, title, desc, cta, to, tone }: { icon: any; title: string; desc: string; cta: string; to: string; tone: "primary" | "accent" }) {
  return (
    <Link to={to} className="group block">
      <div className="h-full rounded-3xl bg-card border border-border p-8 shadow-soft hover:shadow-clinical transition-all hover:-translate-y-1">
        <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl mb-5 ${tone === "primary" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="text-2xl font-bold text-primary">{title}</h3>
        <p className="text-muted-foreground mt-3 leading-relaxed">{desc}</p>
        <div className="mt-6 inline-flex items-center gap-2 font-semibold text-primary group-hover:gap-3 transition-all">
          {cta} <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </Link>
  );
}