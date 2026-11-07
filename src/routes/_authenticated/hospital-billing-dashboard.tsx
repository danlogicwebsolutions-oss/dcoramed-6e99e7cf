import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/_authenticated/hospital-billing-dashboard")({
  beforeLoad: () => {
    throw redirect({ to: "/hospital-billing" });
  },
  component: () => null,
});
