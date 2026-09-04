import { useEffect, useState } from "react";

import hero1 from "@/assets/hero-consult-1.jpg";
import hero2 from "@/assets/hero-consult-2.jpg";
import hero3 from "@/assets/hero-consult-3.jpg";
import hero4 from "@/assets/hero-consult-4.jpg";
import portrait from "@/assets/public-doctor-portrait.jpg";
import pharmacy from "@/assets/public-pharmacy.jpg";
import team from "@/assets/public-team.jpg";

/** Role/portal → dimmed clinical photograph shown behind the sign-in panels. */
const BY_PORTAL: Record<string, string> = {
  patient: hero1,
  provider: portrait,
  doctor: portrait,
  nurse: hero4,
  hospital: team,
  hmo: team,
  pharmacy: pharmacy,
  lab: hero3,
  admin: hero4,
  default: hero2,
};

/**
 * Warm the browser cache for every portal photo once, so switching portals on
 * the sign-in screen never shows a blank frame or shifts the layout.
 */
let warmed = false;
function warmCache() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  for (const src of new Set(Object.values(BY_PORTAL))) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

type Tone = "dark" | "light";

export function PortalBackdrop({
  portal = "default",
  tone = "dark",
}: {
  portal?: string;
  tone?: Tone;
}) {
  const src = BY_PORTAL[portal] ?? BY_PORTAL.default;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    warmCache();
  }, []);

  // Reset the failure flag when the portal (and therefore the photo) changes.
  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Solid base keeps text contrast compliant even before the photo loads
          or when it fails entirely — the panels always sit on a known colour. */}
      <div className={tone === "dark" ? "absolute inset-0 bg-[#0a1120]" : "absolute inset-0 bg-background"} />
      {!failed && (
        <img
          src={src}
          alt=""
          role="presentation"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            tone === "dark" ? "opacity-[0.16]" : "opacity-[0.10]"
          }`}
        />
      )}
      {tone === "dark" ? (
        <>
          <div className="absolute inset-0 bg-[#0a1120]/70" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,17,32,0.85),rgba(10,17,32,0.55)_40%,rgba(10,17,32,0.92))]" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-white/80" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.7)_40%,rgba(255,255,255,0.95))]" />
        </>
      )}
    </div>
  );
}
