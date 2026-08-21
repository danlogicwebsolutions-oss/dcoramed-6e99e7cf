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
  hmo: team,
  pharmacy: pharmacy,
  lab: hero3,
  admin: hero4,
  default: hero2,
};

export function PortalBackdrop({ portal = "default" }: { portal?: string }) {
  const src = BY_PORTAL[portal] ?? BY_PORTAL.default;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover opacity-[0.16] transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-[#0a1120]/70" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,17,32,0.85),rgba(10,17,32,0.55)_40%,rgba(10,17,32,0.92))]" />
    </div>
  );
}
