import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type LabOrderRow = {
  id: string;
  booking_id: string | null;
  patient_user_id: string | null;
  provider_user_id: string | null;
  tests: string[];
  status: string;
  clinical_notes: string | null;
  result_path: string | null;
};

export async function loadLabOrder(id: string): Promise<LabOrderRow> {
  const { data, error } = await supabaseAdmin
    .from("lab_orders")
    .select("id, booking_id, patient_user_id, provider_user_id, tests, status, clinical_notes, result_path")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Lab order not found.");
  return data as LabOrderRow;
}

type AppRole = "doctor" | "hmo_admin" | "hospital_admin" | "lab_admin" | "nurse" | "patient" | "pharmacy_admin" | "platform_admin";

export async function hasRole(userId: string, role: AppRole) {
  const { data } = await supabaseAdmin
    .from("user_roles").select("role").eq("user_id", userId).eq("role", role).maybeSingle();
  return Boolean(data);
}

export async function assertLabStaff(userId: string) {
  const ok = (await hasRole(userId, "lab_admin")) || (await hasRole(userId, "platform_admin"));
  if (!ok) throw new Error("Only verified diagnostic-lab accounts can act on this order.");
}

/** NDPA-safe in-app notice: never carries test names, findings or diagnoses. */
export async function notifyLab(
  userIds: Array<string | null>,
  n: { orderId: string; bookingId: string | null; kind: string; title: string; body: string },
) {
  const rows = userIds
    .filter((u): u is string => Boolean(u))
    .map((user_id) => ({
      user_id,
      booking_id: n.bookingId,
      kind: n.kind,
      title: n.title,
      body: n.body,
    }));
  if (rows.length) await supabaseAdmin.from("notifications").insert(rows);
}

export async function updateLabOrder(id: string, patch: Record<string, unknown>) {
  const { error } = await supabaseAdmin.from("lab_orders").update(patch as never).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function signResult(path: string, seconds = 300) {
  const { data, error } = await supabaseAdmin.storage.from("lab-results").createSignedUrl(path, seconds);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
