import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface EmailAuditRow {
  id: string;
  messageId: string | null;
  templateName: string;
  recipientEmail: string;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

export interface EmailAuditResult {
  rows: EmailAuditRow[];
  counts: Record<string, number>;
  total: number;
}

/**
 * Platform-admin audit trail of every email the platform attempted to send:
 * who it went to, which template, when, and how it ended (sent, failed,
 * suppressed, bounced, complained). Read with the service role because the
 * log table is deliberately closed to end users.
 */
export const listEmailAuditLog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        search: z.string().trim().max(200).optional(),
        status: z.string().trim().max(40).optional(),
        template: z.string().trim().max(120).optional(),
        limit: z.number().int().min(10).max(500).optional(),
      })
      .parse(data ?? {}),
  )
  .handler(async ({ data, context }): Promise<EmailAuditResult> => {
    const { data: adminRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "platform_admin")
      .maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let query = supabaseAdmin
      .from("email_send_log")
      .select("id, message_id, template_name, recipient_email, status, error_message, created_at")
      .order("created_at", { ascending: false })
      .limit(data.limit ?? 200);

    if (data.status && data.status !== "all") query = query.eq("status", data.status);
    if (data.template && data.template !== "all") query = query.eq("template_name", data.template);
    if (data.search) query = query.ilike("recipient_email", `%${data.search}%`);

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);

    const counts: Record<string, number> = {};
    for (const r of rows ?? []) counts[r.status] = (counts[r.status] ?? 0) + 1;

    return {
      rows: (rows ?? []).map((r) => ({
        id: r.id,
        messageId: r.message_id,
        templateName: r.template_name,
        recipientEmail: r.recipient_email,
        status: r.status,
        errorMessage: r.error_message,
        createdAt: r.created_at,
      })),
      counts,
      total: (rows ?? []).length,
    };
  });
