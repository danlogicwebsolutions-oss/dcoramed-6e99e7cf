import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { LabOrderRow } from "@/lib/lab.server";

/** Append-only NDPA accountability entry for every lab report opened. */
export async function logMedicalAccessInternal(accessorUserId: string, order: LabOrderRow) {
  const { data: roleRow } = await supabaseAdmin
    .from("user_roles").select("role").eq("user_id", accessorUserId).limit(1).maybeSingle();
  await supabaseAdmin.from("medical_access_logs").insert({
    patient_user_id: order.patient_user_id,
    accessor_user_id: accessorUserId,
    accessor_role: roleRow?.role ?? null,
    resource: "lab_orders",
    resource_id: order.id,
    booking_id: order.booking_id,
    purpose: "lab_result_download",
  });
}
