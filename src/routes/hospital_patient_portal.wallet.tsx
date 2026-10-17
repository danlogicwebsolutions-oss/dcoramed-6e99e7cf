import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/hospital_patient_portal/wallet")({
  head: () => pageMeta("Hospital Patient Wallet", "Secure D-Coramed wallet funding and payment history."),
  beforeLoad: () => { throw redirect({ to: "/my-wallet", statusCode: 301 }); },
});
