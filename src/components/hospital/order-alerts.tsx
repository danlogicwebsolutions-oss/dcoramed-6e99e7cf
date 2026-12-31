import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { JobRole } from "@/hooks/use-hospital";

type Rule = { table: string; roles: JobRole[]; title: (r: Record<string, unknown>) => string | null };

const RULES: Rule[] = [
  {
    table: "hospital_diagnostic_orders",
    roles: ["lab_scientist", "radiographer", "cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "hospital_admin"],
    title: (r) => `New ${r.order_kind === "radiology" ? "scan" : "lab"} request: ${Array.isArray(r.tests) ? (r.tests as string[]).join(", ") : ""}`,
  },
  {
    table: "hospital_prescriptions",
    roles: ["pharmacist", "nurse", "cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "hospital_admin"],
    title: (r) => `New ${["iv", "im", "sc", "infusion"].includes(String(r.route)) ? "injection" : "prescription"}: ${r.medication ?? ""}`,
  },
  {
    table: "hospital_oxygen_orders",
    roles: ["nurse", "pharmacist", "cashier", "reception_cashier", "billing_officer", "nhis_billing_officer", "hospital_admin"],
    title: () => "New oxygen therapy request",
  },
];

/** Live pop-up on the receiving desks whenever a doctor places a request. */
export function OrderAlerts({ hospitalId, jobRole }: { hospitalId: string; jobRole: JobRole | null }) {
  useEffect(() => {
    if (!jobRole) return;
    const rules = RULES.filter((r) => r.roles.includes(jobRole));
    if (!rules.length) return;
    const ch = supabase.channel(`order-alerts-${hospitalId}`);
    for (const rule of rules) {
      ch.on("postgres_changes", { event: "INSERT", schema: "public", table: rule.table, filter: `hospital_id=eq.${hospitalId}` }, (payload) => {
        const t = rule.title(payload.new as Record<string, unknown>);
        if (t) toast.info(t, { description: "Sent by the doctor — check your queue.", duration: 10000 });
      });
    }
    ch.subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [hospitalId, jobRole]);
  return null;
}
