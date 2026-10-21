import { createFileRoute } from "@tanstack/react-router";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { HospitalBrandingSettings } from "@/components/hospital/hospital-branding-settings";

export const Route = createFileRoute("/_authenticated/hospital-branding")({
  head: () => ({
    meta: [
      { title: "Hospital Branding — D-Coramed" },
      { name: "description", content: "Set your hospital name, address, phone, email, website and logo once, and every staff workstation shows your own branding." },
      { property: "og:title", content: "Hospital Branding — D-Coramed" },
      { property: "og:description", content: "Manage the name, contact details and logo shown across your hospital portals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalBranding,
});

function HospitalBranding() {
  const ctx = useHospital();
  return <HospitalPortalShell ctx={ctx} title="Portal branding" description="Hospital identity and contact details" allowed={["hospital_admin"]}><HospitalBrandingSettings ctx={ctx} /></HospitalPortalShell>;
}

