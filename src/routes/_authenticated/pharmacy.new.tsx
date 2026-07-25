import { createFileRoute } from "@tanstack/react-router";
import { PharmacyQueue } from "@/components/pharmacy-queue";

export const Route = createFileRoute("/_authenticated/pharmacy/new")({
  head: () => ({ meta: [{ title: "New Prescriptions — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: () => <PharmacyQueue status="pending" title="New Prescriptions" eyebrow="Fulfilment" description="Freshly signed e-prescriptions awaiting your review and dispatch." />,
});