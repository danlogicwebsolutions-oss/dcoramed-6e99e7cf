import { createServerFn } from "@tanstack/react-start";
import { getSupabaseServerClient } from "@/lib/supabase-server";
export const deleteHospitalStaffFn = createServerFn({ method: "POST" })
  .validator((d: { staffUserId: string }) => d)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (!roles?.some((r:any) => ["hospital_admin","platform_admin"].includes(r.role))) throw new Error("Unauthorized");
    const sid = data.staffUserId;
    await supabase.from("user_roles").delete().eq("user_id", sid);
    await supabase.from("hospital_members").delete().eq("user_id", sid);
    await supabase.from("hospital_staff").delete().eq("user_id", sid);
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const admin = createClient(process.env.VITE_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
      await admin.auth.admin.deleteUser(sid);
    } catch {}
    return { success: true };
  });
