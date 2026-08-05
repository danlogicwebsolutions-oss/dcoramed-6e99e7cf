import { supabase } from "@/integrations/supabase/client";

export type CredentialAuditAction =
  | "document_uploaded"
  | "documents_submitted"
  | "document_viewed"
  | "approved"
  | "rejected";

/**
 * Append-only trail of who touched a provider's credential file and when.
 * Row-level security limits inserts to the provider themselves or a platform
 * admin, and nobody can update or delete entries.
 */
export async function logCredentialEvent(input: {
  providerId: string;
  actorUserId: string | null;
  action: CredentialAuditAction;
  note?: string | null;
  previousStatus?: string | null;
  newStatus?: string | null;
  checklist?: Record<string, unknown> | null;
}): Promise<void> {
  if (!input.providerId || !input.actorUserId) return;
  const { error } = await supabase.from("provider_verification_audit").insert({
    provider_id: input.providerId,
    actor_user_id: input.actorUserId,
    action: input.action,
    note: input.note ?? null,
    previous_status: input.previousStatus ?? null,
    new_status: input.newStatus ?? null,
    checklist: (input.checklist ?? null) as never,
  });
  if (error) console.warn("credential audit write failed", error.message);
}
