import { createFileRoute } from "@tanstack/react-router";
import { PharmacyQueue } from "@/components/pharmacy-queue";

export const Route = createFileRoute("/_authenticated/pharmacy/completed")({
  head: () => ({ meta: [{ title: "Completed Orders — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: () => <PharmacyQueue status="delivered" title="Completed Orders" eyebrow="Fulfilment" description="Successfully delivered prescriptions with signed proof of receipt." />,
});