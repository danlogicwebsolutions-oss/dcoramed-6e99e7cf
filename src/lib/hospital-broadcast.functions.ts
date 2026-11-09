import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Hospital admin → message every registered patient by SMS, email and in-app notification.
 * Authority is proven by inserting the announcement as the caller (RLS: hospital admin only).
 */
export const broadcastToPatients = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      hospitalId: z.string().uuid(),
      title: z.string().trim().min(2).max(120),
      message: z.string().trim().min(2).max(480),
      channels: z.object({ sms: z.boolean(), email: z.boolean(), inApp: z.boolean() }),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    // Explicit admin check (owner or active hospital_admin staff).
    const { data: hospRow } = await context.supabase.from("hospitals").select("owner_user_id").eq("id", data.hospitalId).maybeSingle();
    if (!hospRow) throw new Error("Hospital not found.");
    if (hospRow.owner_user_id !== context.userId) {
      const { data: adm } = await context.supabase.from("hospital_staff").select("id").eq("hospital_id", data.hospitalId).eq("user_id", context.userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
      if (!adm) throw new Error("Only the hospital admin can send messages to all patients.");
    }
    // Block links and contact details in patient blasts to prevent phishing.
    const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|ng|net|org|io|co|xyz|link|ly)\b|@)/iu;
    if (LINKISH.test(data.title) || LINKISH.test(data.message)) {
      throw new Error("Patient broadcasts cannot contain links or email addresses.");
    }
    const { supabaseAdmin: adminForAnn } = await import("@/integrations/supabase/client.server");
    const { data: ann, error } = await adminForAnn
      .from("hospital_announcements")
      .insert({ hospital_id: data.hospitalId, message: `${data.title}: ${data.message}`, kind: "update", audience: "all", created_by: context.userId, starts_at: new Date().toISOString(), ends_at: new Date(Date.now() + 7 * 864e5).toISOString() })
      .select("id")
      .single();
    if (error || !ann) throw new Error("Could not create announcement: " + (error?.message || "unknown"));

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendSms } = await import("@/lib/sms.server");
    const { sendServerEmail } = await import("@/lib/email/enqueue.server");
    const { data: hosp } = await supabaseAdmin.from("hospitals").select("name").eq("id", data.hospitalId).maybeSingle();
    const hospitalName = hosp?.name ?? "Your hospital";
    const { data: patients } = await supabaseAdmin
      .from("hospital_patients").select("id, full_name, phone, email, user_id").eq("hospital_id", data.hospitalId).limit(5000);

    let texted = 0, emailed = 0, notified = 0;
    const smsErrors: string[] = []; const emailErrors: string[] = [];
    const list = patients ?? [];
    const skippedNoUserId = list.filter((x:any)=>!x.user_id).length;
    const skippedNoPhone = list.filter((x:any)=>!x.phone).length;
    const skippedNoEmail = list.filter((x:any)=>!x.email).length;
    for (let i = 0; i < list.length; i += 20) {
      await Promise.all(list.slice(i, i + 20).map(async (p) => {
        if (data.channels.sms && p.phone) {
          try { const ok = await sendSms({ to: p.phone, template: "hospital_broadcast", recipientUserId: p.user_id, body: `${hospitalName}: ${data.title}. ${data.message}`.slice(0, 600) }); if (ok) texted++; else smsErrors.push(String(p.phone).slice(-4)); }
          catch(e:any){ smsErrors.push(e?.message || "sms failed"); }
        }
        if (data.channels.email && p.email) {
          try { const r = await sendServerEmail({ templateName: "hospital-broadcast", recipientEmail: p.email, idempotencyKey: `hospital-broadcast:${ann.id}:${p.id}`, category: "platform_announcements", recipientUserId: p.user_id, templateData: { hospitalName, title: data.title, message: data.message, fullName: p.full_name } }); if (r.ok) emailed++; else emailErrors.push("email failed"); }
          catch(e:any){ emailErrors.push(e?.message || "email failed"); }
        }
      }));
    }
    if (data.channels.inApp) {
      const rows = list.filter((p) => p.user_id).map((p) => ({ user_id: p.user_id!, kind: "hospital_broadcast", title: `${hospitalName}: ${data.title}`, body: data.message }));
      for (let i = 0; i < rows.length; i += 500) {
        const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
        if (!e) notified += rows.slice(i, i + 500).length;
      }
    }
    // In-app via notifications (only patients WITH login) + announcement above covers patients WITHOUT login via news bar
    if (data.channels.inApp) {
      const rows = list.filter((p) => p.user_id).map((p) => ({ user_id: p.user_id!, kind: "hospital_broadcast", title: `${hospitalName}: ${data.title}`, body: data.message }));
      for (let i = 0; i < rows.length; i += 500) {
        const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
        if (!e) notified += rows.slice(i, i + 500).length; else console.error("broadcast in-app error", e.message);
      }
    }
    return { total: list.length, texted, emailed, notified, skippedNoUserId, skippedNoPhone, skippedNoEmail, smsErrors: smsErrors.slice(0,3), emailErrors: emailErrors.slice(0,3) };
  });
