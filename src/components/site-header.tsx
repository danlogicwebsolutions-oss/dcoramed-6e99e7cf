import { Link } from "@tanstack/react-router";
import logo from "@/assets/dcoramed-logo.png";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Facebook, LayoutDashboard, LogOut } from "lucide-react";
import { AccessibilityToggle } from "@/components/accessibility-toggle";

// FIXED: Use public/images - deleted dead Lovable asset.json
const cacLogo = "/images/cac-logo.png";
const ndpcLogo = "/images/ndpc-logo.png";

export function SiteHeader() {
  const { session, signOut, loading } = useAuth();
  return (
    <header className="sticky top-[52px] z-40 w-full border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img src={logo} alt="D-Coramed" className="h-9 w-9 shrink-0 object-contain" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-bold text-primary tracking-tight text-base sm:text-lg">D-CORAMED</div>
            <div className="text-[10px] uppercase tracking-widest text-accent font-semibold -mt-0.5">Telemedicine</div>
          </div>
        </Link>
        <nav className="flex shrink-0 items-center gap-1 sm:gap-2">
          <AccessibilityToggle />
          {loading ? null : session ? (
            <>
              <Button asChild size="sm" variant="outline" className="px-2 sm:px-3">
                <Link to="/dashboard"><LayoutDashboard className="h-4 w-4" /> <span className="sr-only sm:not-sr-only">Dashboard</span></Link>
              </Button>
              <Button size="sm" variant="ghost" onClick={() => signOut()} className="px-2 sm:px-3">
                <LogOut className="h-4 w-4" /> <span className="sr-only sm:not-sr-only">Sign out</span>
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost" className="px-2 sm:px-3">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="ml-0.5 px-2 sm:ml-1 sm:px-3">
                <Link to="/auth">Get started</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src={logo} alt="D-Coramed" className="h-8 w-8" />
            <span className="font-bold text-primary">D-CORAMED</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">
            An independent SaaS marketplace by Dan Logic Web Solutions. Zero clinical liability — we provide
            secure IT infrastructure connecting NDPA-covered patients with MDCN-verified providers.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-primary mb-3">Platform</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/auth">D-Coramed Portal</Link></li>
            <li><Link to="/admin">Admin Console</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-primary mb-3">Legal</h4>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/privacy-and-terms-and-compliance">Privacy, Terms & Compliance</Link></li>
            <li><Link to="/privacy">Privacy Policy (NDPA)</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-primary mb-3">Contact</h4>
          <ul className="space-y-1 text-muted-foreground text-xs break-words">
            <li>Dan Logic Web Solutions</li>
            <li>09077329120 / 08114567946</li>
            <li>
              <a href="mailto:danlogicwebsolutions@dcoramed.com" className="break-all hover:text-primary underline-offset-2 hover:underline">
                danlogicwebsolutions@dcoramed.com
              </a>
            </li>
            <li className="pt-2">
              <a
                href="https://www.facebook.com/profile.php?id=100092007801454"
                target="_blank"
                rel="me noopener noreferrer"
                aria-label="Follow D-Coramed on Facebook (opens in a new tab)"
                className="inline-flex items-center gap-2 text-primary hover:underline underline-offset-2"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
                Follow us on Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-6 md:gap-12">
          <div className="flex items-center gap-3">
            <img src={cacLogo} alt="Corporate Affairs Commission — Registered Nigerian Business" className="h-14 w-14 shrink-0 object-contain rounded-full bg-white p-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-primary">CAC Registered</div>
              <div className="text-muted-foreground">BNR: 9473019</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <img src={ndpcLogo} alt="Nigeria Data Protection Commission — NDPA Compliant" className="h-14 shrink-0 object-contain bg-white p-1 rounded" />
            <div className="text-xs">
              <div className="font-semibold text-primary">NDPC Licensed</div>
              <div className="text-muted-foreground">NDPC/DCP/12884</div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} D-Coramed by Dan Logic Web Solutions. All rights reserved.
      </div>
    </footer>
  );
}
