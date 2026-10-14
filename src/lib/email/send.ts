import { z } from "zod";

// --- SECURITY FIX: Allow only verified recipients ---
const ALLOWED_DOMAINS = ["dcoramed.com", "yourdomain.com"]; // add your domains
const MAX_EMAILS_PER_HOUR = 20;

const sendSchema = z.object({
  template: z.string().min(1),
  recipient: z.string().email(),
  // SECURITY: recipient must exist in DB or be in allowlist
});

async function isRecipientAllowed(email: string, supabase: any): Promise<boolean> {
  // 1. Check if email belongs to a real user/patient in DB
  const { data } = await supabase.from("profiles").select("email").eq("email", email).limit(1);
  if (data && data.length > 0) return true;

  // 2. Check allowlisted domains
  const domain = email.split("@")[1]?.toLowerCase();
  if (ALLOWED_DOMAINS.includes(domain)) return true;

  return false;
}

export async function sendEmailAction(input: { template: string; recipient: string }, context: any) {
  const { supabase, user } = context;

  // A. Validate input
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid email data");

  const { template, recipient } = parsed.data;

  // B. SECURITY: Check admin role (existing)
  if (!context.isPlatformAdmin) throw new Error("Unauthorized");

  // C. SECURITY FIX: Rate limit
  const oneHourAgo = new Date(Date.now() - 60*60*1000).toISOString();
  const { count } = await supabase.from("email_logs").select("*", { count: "exact", head: true })
   .eq("sender_id", user.id).gte("created_at", oneHourAgo);
  if ((count || 0) >= MAX_EMAILS_PER_HOUR) throw new Error("Rate limit exceeded - max 20 emails/hour");

  // D. SECURITY FIX: Validate recipient exists - THIS FIXES THE SCAN
  const allowed = await isRecipientAllowed(recipient, supabase);
  if (!allowed) {
    throw new Error(`Recipient not allowed: Email must belong to an existing user or allowed domain`);
  }

  // E. Audit log everything
  await supabase.from("email_logs").insert({
    sender_id: user.id,
    recipient: recipient,
    template: template,
    created_at: new Date().toISOString()
  });

  // F. Only now send
  const { sendServerEmail } = await import('@/lib/email/enqueue.server')
  return await sendServerEmail({ template, recipient, auditBy: user.id });
}
