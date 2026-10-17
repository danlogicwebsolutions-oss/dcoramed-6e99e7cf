import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/page-meta";
import { Diagnostics } from "./hospital-diagnostics";
export const Route = createFileRoute("/_authenticated/hospital-radiology")({
  head: () => pageMeta("Hospital Radiology", "D-Coramed hospital imaging requests, reports and doctor review."),
  component: () => <Diagnostics radiologyOnly />,
});
