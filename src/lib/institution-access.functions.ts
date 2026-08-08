import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertPlatformAdmin(supabase: any, userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "platform_admin")
    .maybeSingle();
  if (!data) throw new Error("Forbidden");
}

/** Pending/approved institutional (pharmacy, lab, HMO) access requests. */
export const listInstitutionAccessRequests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPlatformAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: reqs } = await supabaseAdmin
      .from("institution_access_requests")
      .select("id, user_id, requested_role, status, organisation_name, note, created_at, reviewed_at")
      .order("created_at", { ascending: false });
    const rows = reqs ?? [];
    const ids = [...new Set(rows.map((r: any) => r.user_id))];
    const { data: profiles } = ids.length
      ? await supabaseAdmin.from("profiles").select("id, full_name, profile_number").in("id", ids)
      : { data: [] as any[] };
    const byId = new Map((profiles ?? []).map((p: any) => [p.id, p]));
    return rows.map((r: any) => ({
      ...r,
      full_name: byId.get(r.user_id)?.full_name ?? null,
      profile_number: byId.get(r.user_id)?.profile_number ?? null,
    }));
  });

/** Approve or reject an institutional access request. Approval grants the role. */
export const decideInstitutionAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        id: z.string().uuid(),
        decision: z.enum(["approved", "rejected"]),
        note: z.string().trim().max(500).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertPlatformAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row } = await supabaseAdmin
      .from("institution_access_requests")
      .select("id, user_id, requested_role, status")
      .eq("id", data.id)
      .maybeSingle();
    if (!row) throw new Error("Request not found");

    await supabaseAdmin
      .from("institution_access_requests")
      .update({
        status: data.decision,
        note: data.note ?? null,
        reviewed_by: context.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", data.id);

    if (data.decision === "approved") {
      await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: row.user_id, role: row.requested_role }, { onConflict: "user_id,role" });
    } else {
      await supabaseAdmin
        .from("user_roles")
        .delete()
        .eq("user_id", row.user_id)
        .eq("role", row.requested_role);
    }

    return { ok: true, status: data.decision };
  });