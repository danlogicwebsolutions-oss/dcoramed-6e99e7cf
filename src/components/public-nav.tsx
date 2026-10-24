import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, BadgeCheck, ShieldCheck, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dcoramed-logo.png";

export const PUBLIC_NAV = [
  { label: "Home", to: "/" as const },
  { label: "About Us", to: "/about" as const },
  { label: "Services", to: "/services" as const },
  { label: "Hospitals", to: "/hospitals" as const },
  { label: "FAQ", to: "/faq" as const },
  { label: "Contact", to: "/contact" as const },
  { label: "Compliance", to: "/privacy-and-terms-and-compliance" as const },
];

export function PublicNav({ clientLabel, brandName = "D-CORAMED" }: { clientLabel?: string; brandName?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-brand-cream/90 backdrop-blur-xl text-brand-cream-foreground border-b border-brand-cream-foreground/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-20 flex items-center justify-between gap-3">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img src={logo} alt="D-Coramed" className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-extrabold tracking-tight text-base sm:text-lg">{brandName}</div>
            <div className="text-[9px] uppercase tracking-[0.18em] opacity-70">Your Health… We Care</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {PUBLIC_NAV.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              activeProps={{ className: "bg-brand-cream-foreground/[0.09] shadow-inner" }}
              className="px-5 py-2.5 rounded-full text-sm font-medium transition hover:bg-brand-cream-foreground/[0.06]"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex shrink-0 items-center gap-2">
          <Button asChild variant="ghost" className="rounded-full px-5">
            <Link to="/auth">Login</Link>
          </Button>
          <Button asChild className="rounded-full px-6 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy">
            <Link to="/auth">D-Coramed Portal</Link>
          </Button>
        </div>

        <Button
          type="button" variant="ghost" size="icon"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="lg:hidden h-10 w-10 shrink-0 grid place-items-center rounded-full hover:bg-brand-cream-foreground/[0.07]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {clientLabel && <div className="border-t border-border bg-secondary/40 px-4 py-2 text-center text-xs font-medium text-primary">Client: {clientLabel}</div>}

      {open && (
        <div className="lg:hidden border-t border-brand-cream-foreground/10 px-4 pb-4 pt-2 space-y-1">
          {PUBLIC_NAV.map((n) => (
            <Link key={n.label} to={n.to} onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm hover:bg-brand-cream-foreground/[0.07]">
              {n.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <Button asChild variant="outline" className="flex-1 rounded-full"><Link to="/auth">Login</Link></Button>
            <Button asChild className="flex-1 rounded-full bg-brand-navy-deep text-brand-navy-foreground"><Link to="/auth">D-Coramed Portal</Link></Button>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  showCtas = true,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  showCtas?: boolean;
}) {
  return (
    <section className="bg-brand-cream pt-8 pb-14 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground">
          <img src={image} alt={imageAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/50" />
          <div className="relative px-5 sm:px-10 lg:px-14 py-12 sm:py-16 lg:py-24 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold">{eyebrow}</p>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">{title}</h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-brand-navy-foreground/85">{subtitle}</p>
            {showCtas && (
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-8 bg-brand-navy-foreground text-brand-navy-deep hover:bg-brand-navy-foreground/90 font-semibold">
                  <Link to="/auth">D-Coramed Portal <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full px-8 text-brand-navy-foreground hover:bg-brand-navy-foreground/10 font-semibold">
                  <Link to="/auth">Login</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Legal/compliance trust indicators shared by every public page. */
export const TRUST_BADGES = [
  { icon: BadgeCheck, label: "MDCN-verified doctors", detail: "Every practitioner's licence is reviewed before approval" },
  { icon: ShieldCheck, label: "NDPA-compliant", detail: "Registered with the NDPC · NDPC/DCP/12884" },
  { icon: Lock, label: "Encrypted end to end", detail: "Consultations and records encrypted in transit and at rest" },
] as const;

export function TrustBadges({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <section className={dark ? "bg-brand-navy text-brand-navy-foreground" : "bg-background border-y border-border"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-4 sm:grid-cols-3">
        {TRUST_BADGES.map((b) => (
          <div
            key={b.label}
            className={`flex min-w-0 items-start gap-3 rounded-2xl p-4 ${dark ? "bg-white/[0.06] border border-white/10" : "bg-card border border-border shadow-soft"}`}
          >
            <b.icon className={`h-5 w-5 shrink-0 mt-0.5 ${dark ? "text-brand-gold" : "text-accent"}`} />
            <div className="min-w-0">
              <div className={`text-sm font-bold ${dark ? "" : "text-primary"}`}>{b.label}</div>
              <p className={`mt-1 text-xs leading-relaxed ${dark ? "text-brand-navy-foreground/75" : "text-muted-foreground"}`}>{b.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
