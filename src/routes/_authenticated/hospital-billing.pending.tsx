import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/hospital-billing/pending")({
  head: () => pageMeta("Pending Hospital Bills", "Review pending D-Coramed hospital billing requests."),
  beforeLoad: async () => {
    // Tasks = Pending Cashier in Billing page - there is no "pending" tab, cashier IS pending
    throw redirect({ to: "/hospital-billing", search: { tab: "cashier" } as never });
  },
});
