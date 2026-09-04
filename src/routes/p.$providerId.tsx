import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { listPublicProviders, type PublicProvider } from "@/lib/public-directory.functions";
import { ShieldCheck, CalendarDays, Stethoscope } from "lucide-react";

const SITE = "https://www.dcoramed.com";
const OG_IMAGE = `${SITE}/og-image.jpg`;

export const Route = createFileRoute("/p/$providerId")({
  loader: async ({ params }) => {
    try {
      const rows = (await listPublicProviders()) as PublicProvider[];
      const p = rows.find((r) => r.id === params.providerId) ?? null;
      return { name: p?.fullName ?? null, specialty: p?.specialty ?? null };
    } catch {
      return { name: null, specialty: null };
    }
  },
  head: ({ params, loaderData }) => {
    const name = loaderData?.name;
    const specialty = loaderData?.specialty;
    const title = name
      ? `${name}${specialty ? ` — ${specialty}` : ""} | Book Online — D-Coramed`
      : "Book a Verified Provider — D-Coramed";
    const description = name
      ? `Book a secure online consultation with ${name}${specialty ? `, ${specialty}` : ""} — verified and active on D-Coramed, Nigeria's telemedicine marketplace.`
      : "Create your D-Coramed patient account and book an online consultation with this verified provider.";
    const url = `${SITE}/p/${params.providerId}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: url },
        { property: "og:image", content: OG_IMAGE },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: OG_IMAGE },
        ...(name ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ProviderPublicProfile,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function ProviderPublicProfile() {
  const { providerId } = Route.useParams();
  const fetchProviders = useServerFn(listPublicProviders);
  const [provider, setProvider] = useState<PublicProvider | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const rows = (await fetchProviders()) as PublicProvider[];
        setProvider(rows.find((p) => p.id === providerId) ?? null);
      } catch {
        setProvider(null);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-14">
        {loading ? (
          <div className="text-center text-muted-foreground">Loading provider…</div>
        ) : !provider ? (
          <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
            <h1 className="text-2xl font-bold text-primary">This provider isn't accepting bookings</h1>
            <p className="text-sm text-muted-foreground">The link may be out of date, or the provider is not currently active on D-Coramed.</p>
            <Button asChild className="btn-gradient rounded-xl"><Link to="/booking" search={{ provider: undefined }}>Browse verified providers</Link></Button>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-8 text-center space-y-5">
            <div className="mx-auto h-24 w-24 rounded-full overflow-hidden bg-secondary flex items-center justify-center">
              {provider.photoUrl
                ? <img src={provider.photoUrl} alt={`Portrait of ${provider.fullName}`} className="h-full w-full object-cover" loading="lazy" />
                : <Stethoscope className="h-10 w-10 text-primary/60" />}
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight gradient-text">{provider.fullName}</h1>
              <p className="text-muted-foreground mt-1">
                {provider.specialty}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-white/60 px-3 py-1 text-[11px] uppercase tracking-widest text-primary/80">
              <ShieldCheck className="h-3 w-3" /> Verified &amp; active on D-Coramed
            </div>
            <div className="rounded-2xl border border-border/60 bg-white/50 p-4">
              <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Consultation fee</div>
              <div className="text-4xl font-bold text-primary mt-1">{NGN.format(Math.round((provider.feeKobo ?? 0) / 100))}</div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="btn-gradient rounded-2xl">
                <Link to="/booking" search={{ provider: provider.id }}><CalendarDays className="h-5 w-5" /> Book this provider</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-2xl">
                <Link to="/auth">Create a patient account</Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">New here? Create your free patient portal account first — you'll come straight back to book.</p>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
