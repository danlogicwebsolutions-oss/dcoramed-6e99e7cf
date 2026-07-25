import { createFileRoute } from "@tanstack/react-router";
import { PharmacyQueue } from "@/components/pharmacy-queue";

export const Route = createFileRoute("/_authenticated/pharmacy/pending")({
  head: () => ({ meta: [{ title: "Pending Orders — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: () => <PharmacyQueue status="dispatched" title="Pending Orders" eyebrow="Fulfilment" description="Orders dispatched and en-route to the patient's verified delivery address." />,
});