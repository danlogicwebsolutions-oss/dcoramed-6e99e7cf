import { useEffect, useState } from "react";

import hero2 from "@/assets/hero-consult-2.jpg";
import adminPhoto from "@/assets/portal-admin.jpg";
import doctorPhoto from "@/assets/portal-doctor.jpg";
import hmoPhoto from "@/assets/portal-hmo.jpg";
import hospitalPhoto from "@/assets/portal-hospital.jpg";
import labPhoto from "@/assets/portal-lab.jpg";
import nursePhoto from "@/assets/portal-nurse.jpg";
import patientPhoto from "@/assets/portal-patient.jpg";
import pharmacyPhoto from "@/assets/portal-pharmacy.jpg";

/** Role/portal → photograph of that role at work, shown behind the sign-in panels. */
const BY_PORTAL: Record<string, string> = {
  patient: patientPhoto,
  provider: doctorPhoto,
  doctor: doctorPhoto,
  nurse: nursePhoto,
  hospital: hospitalPhoto,
  hmo: hmoPhoto,
  pharmacy: pharmacyPhoto,
  lab: labPhoto,
  admin: adminPhoto,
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
