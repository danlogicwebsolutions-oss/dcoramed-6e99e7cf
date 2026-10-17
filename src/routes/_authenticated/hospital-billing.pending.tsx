import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/hospital-billing/pending")({
  head: () => pageMeta("Pending Hospital Bills", "Review pending D-Coramed hospital billing requests."),
  beforeLoad: async () => {
    // Redirect to main billing page - pending review view
    throw redirect({ to: "/hospital-billing", search: { tab: "pending" } as never });
  },
});
