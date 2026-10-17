import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/hospital-billing/rejected")({
  head: () => pageMeta("Rejected Hospital Claims", "Review rejected D-Coramed hospital claims."),
  beforeLoad: async () => {
    // Redirect to main billing page - rejected claims view
    throw redirect({ to: "/hospital-billing", search: { tab: "rejected" } as never });
  },
});
