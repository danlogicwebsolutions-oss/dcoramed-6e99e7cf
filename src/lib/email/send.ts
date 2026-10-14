import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Platform admin "send a test / resend" for a template. Recipient must be an
 * existing D-Coramed account or provider email, so it can't be used to mail
 * arbitrary outside addresses.
 */
export const adminResendEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      templateName: z.string().trim().min(1).max(80),
      recipientEmail: z.string().trim().email().max(180),
      idempotencyKey: z.string().trim().min(1).max(200),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "platform_admin" });
    if (isAdmin !== true) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.recipientEmail.toLowerCase();
    const [{ data: prof }, { data: prov }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id").ilike("email", email).limit(1),
      supabaseAdmin.from("providers").select("id").ilike("email", email).limit(1),
    ]);
    const { data: au } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    const isSelf = (au?.user?.email ?? "").toLowerCase() === email;
    if (!isSelf && !(prof && prof.length) && !(prov && prov.length)) {
      throw new Error("Recipient must be an existing D-Coramed account email.");
    }
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");
    const r = await sendServerEmail({
      templateName: data.templateName,
      recipientEmail: email,
      idempotencyKey: data.idempotencyKey,
      category: "booking_updates",
    });
    if (!r.ok) throw new Error("We couldn't queue the email. Please retry.");
    return { ok: true };
  });
