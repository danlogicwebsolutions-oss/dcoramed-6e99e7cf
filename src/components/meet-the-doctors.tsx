import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Star, Share2, Stethoscope, ArrowRight, Building2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { listPublicProviders, listPublicHospitals, type PublicProvider, type PublicHospital } from "@/lib/public-directory.functions";

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function ShareButton({ provider }: { provider: PublicProvider }) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://dcoramed.com";
  const url = `${origin}/p/${provider.id}`;

  async function onShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: `Book ${provider.fullName} on D-Coramed`, text: `Book a consultation with ${provider.fullName} on D-Coramed.`, url });
        return;
      } catch { /* dismissed */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Profile link copied — share it with anyone.");
    } catch {
      toast.error("Could not copy the link.");
    }
  }

  return (
    <button
      type="button"
      onClick={onShare}
      aria-label={`Share ${provider.fullName}'s profile`}
      className="absolute right-3 top-3 rounded-full border border-border bg-background/90 p-2 text-muted-foreground shadow-sm transition hover:text-primary"
    >
      <Share2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function MeetTheDoctors() {
  const fetchProviders = useServerFn(listPublicProviders);
  const fetchHospitals = useServerFn(listPublicHospitals);
  const [providers, setProviders] = useState<PublicProvider[] | null>(null);
  const [hospitals, setHospitals] = useState<PublicHospital[]>([]);
  const [tab, setTab] = useState<"all" | "doctors" | "hospitals">("all");
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    fetchProviders()
      .then((rows) => { if (alive) setProviders(rows as PublicProvider[]); })
      .catch(() => { if (alive) setProviders([]); });
    fetchHospitals()
      .then((rows) => { if (alive) setHospitals(rows as PublicHospital[]); })
      .catch(() => { if (alive) setHospitals([]); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (providers && providers.length === 0 && hospitals.length === 0) return null;

  return (
    <section className="bg-background border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Meet the Doctors</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-primary">Browse Verified Doctors, Nurses &amp; Hospitals</h2>
          <p className="mt-3 text-muted-foreground">
            Every doctor, nurse, hospital, pharmacy and laboratory below has been vetted and approved by our compliance team.
          </p>
          <div className="mt-5 inline-flex gap-1 bg-muted p-1 rounded-full">
            {(["all", "doctors", "hospitals"] as const).map((tt) => (
              <button key={tt} onClick={() => setTab(tt)} className={`px-4 py-1.5 rounded-full text-sm capitalize ${tab === tt ? "bg-primary text-white font-semibold" : "text-muted-foreground"}`}>
                {tt} {tt === "all" ? `(${(providers?.length ?? 0) + hospitals.length})` : tt === "doctors" ? `(${providers?.length ?? 0})` : `(${hospitals.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(tab === "all" || tab === "hospitals") && hospitals.map((h) => (
            <article key={`h-${h.id}`} className="relative rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition hover:shadow-md">
              <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-secondary flex items-center justify-center">
                {h.logoUrl ? <img src={h.logoUrl} alt={h.name} className="h-full w-full object-cover" loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} /> : <Building2 className="h-8 w-8 text-primary/60" aria-hidden="true" />}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-primary">{h.name}</h3>
              <p className="mt-1 inline-block rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-primary">Hospital</p>
              <p className="mt-1 text-sm text-muted-foreground flex items-center justify-center gap-1"><MapPin className="h-3 w-3" />{h.city || "Nigeria"}</p>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{h.about || "Verified hospital — book online consultation."}</p>
              <p className="mt-3 text-xl font-bold text-primary">{NGN.format(Math.round(h.feeKobo / 100))}<span className="text-xs font-normal text-muted-foreground"> / consultation</span></p>
              <div className="flex gap-2 mt-4">
                <Button asChild variant="outline" className="rounded-xl flex-1"><Link to="/hospital/$slug" params={{ slug: h.slug }}>View Profile <ArrowRight className="h-4 w-4" /></Link></Button>
                <Button className="rounded-xl flex-1 bg-orange-500 hover:bg-orange-600" onClick={() => navigate({ to: "/book-consultation", search: { hospitalId: h.id } })}>Book</Button>
              </div>
            </article>
          ))}
          {(tab === "all" || tab === "doctors") && (!providers
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl border border-border bg-muted/40 animate-pulse" />
              ))
            : providers.map((p) => (
                <article key={p.id} className="relative rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition hover:shadow-md">
                  <ShareButton provider={p} />
                  <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-secondary flex items-center justify-center">
                    {p.photoUrl
                      ? <img src={p.photoUrl} alt={`Portrait of ${p.fullName}`} className="h-full w-full object-cover" loading="lazy" />
                      : <Stethoscope className="h-8 w-8 text-primary/60" aria-hidden="true" />}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-primary">{p.fullName}</h3>
                  <p className="mt-1 inline-block rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {p.roleLabel}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.specialty}</p>
                  <div className="mt-2 flex items-center justify-center gap-1 text-sm">
                    <span className="flex" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(p.rating) ? "fill-brand-gold text-brand-gold" : "text-muted-foreground/40"}`} />
                      ))}
                    </span>
                    <span className="font-medium text-primary">{p.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">({p.reviews})</span>
                  </div>
                  {p.feeKobo > 0 ? (
                    <p className="mt-3 text-xl font-bold text-primary">
                      {NGN.format(Math.round(p.feeKobo / 100))}
                      <span className="text-xs font-normal text-muted-foreground"> / session</span>
                    </p>
                  ) : (
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Verified &amp; approved</p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button asChild variant="outline" className="rounded-xl flex-1">
                      <Link to="/p/$providerId" params={{ providerId: p.id }}>
                        View Profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button className="rounded-xl flex-1 bg-orange-500 hover:bg-orange-600" onClick={() => navigate({ to: "/book-consultation", search: { doctorId: p.id, hospitalId: p.hospitalId ?? undefined } })}>Book</Button>
                  </div>
                </article>
              )))}
        </div>
      </div>
    </section>
  );
}