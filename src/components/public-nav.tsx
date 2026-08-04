import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dcoramed-logo.png";

export const PUBLIC_NAV = [
  { label: "Home", to: "/" as const },
  { label: "About Us", to: "/about" as const },
  { label: "Services", to: "/services" as const },
  { label: "FAQ", to: "/faq" as const },
  { label: "Compliance", to: "/privacy-and-terms-and-compliance" as const },
];

export function PublicNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-brand-cream/90 backdrop-blur-xl text-brand-cream-foreground border-b border-brand-cream-foreground/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={logo} alt="D-Coramed" className="h-11 w-11 object-contain" />
          <div className="leading-tight">
            <div className="font-extrabold tracking-tight text-lg">D-CORAMED</div>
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

        <div className="hidden md:flex items-center gap-2">
          <Button asChild variant="ghost" className="rounded-full px-5">
            <Link to="/auth">Login</Link>
          </Button>
          <Button asChild className="rounded-full px-6 bg-brand-navy-deep text-brand-navy-foreground hover:bg-brand-navy">
            <Link to="/auth">D-Coramed Portal</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="md:hidden h-10 w-10 grid place-items-center rounded-full hover:bg-brand-cream-foreground/[0.07]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-brand-cream-foreground/10 px-4 pb-4 pt-2 space-y-1">
          {PUBLIC_NAV.map((n) => (
            <Link key={n.label} to={n.to} onClick={() => setOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm hover:bg-brand-cream-foreground/[0.07]">
              {n.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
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
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
}) {
  return (
    <section className="bg-brand-cream pt-8 pb-14 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy text-brand-navy-foreground">
          <img src={image} alt={imageAlt} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/50" />
          <div className="relative px-6 sm:px-10 lg:px-14 py-16 lg:py-24 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold">{eyebrow}</p>
            <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05]">{title}</h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-brand-navy-foreground/85">{subtitle}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
