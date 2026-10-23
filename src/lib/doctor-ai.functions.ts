import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Input = z.object({
  hospitalId: z.string().uuid(),
  requestId: z.string().uuid(),
  context: z.string().min(1).max(8000),
});

/** Optional clinical review support for hospital doctors. Suggestions only; the doctor decides. */
export const doctorAiReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }) => {
    const { data: staff } = await context.supabase
      .from("hospital_staff")
      .select("job_role")
      .eq("hospital_id", data.hospitalId)
      .eq("user_id", context.userId)
      .eq("is_active", true)
      .maybeSingle();
    if (!staff || !["doctor", "hospital_admin"].includes(String(staff.job_role))) {
      return { ok: false as const, error: "Only hospital doctors can use the AI assistant." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const reserved = await supabaseAdmin.rpc("hms_reserve_ai_review", { _id: data.requestId, _hospital_id: data.hospitalId, _user_id: context.userId });
    if (reserved.error) return { ok: false as const, error: "Could not reserve hospital AI credits." };
    const reservation = reserved.data as { status: string; text?: string; error?: string };
    if (reservation.status === "succeeded" && reservation.text) return { ok: true as const, text: reservation.text };
    if (reservation.status !== "started") return { ok: false as const, error: reservation.error ?? "This review is already processing. Please check again shortly." };
    
    const finish = async (success: boolean, text: string | null, error: string | null, blockStatus: number | null = null) => {
      const result = await supabaseAdmin.rpc("hms_finish_ai_review", { _id: data.requestId, _hospital_id: data.hospitalId, _user_id: context.userId, _success: success, _text: text ?? undefined, _error: error ?? undefined, _block_status: blockStatus ?? undefined });
      if (result.error) throw new Error("Could not finalize AI review credits. Keep this review open and retry safely.");
    };

    try {
      // NEW: Use YOUR FREE Cloudflare AI instead of Lovable
      const instructions = "You are a clinical decision-support assistant for a Nigerian hospital doctor. Review the consultation notes and vitals. Reply in short plain-text sections: 1) Key concerns / red flags, 2) Differential diagnoses (with likely ICD-10 codes), 3) Suggested investigations, 4) Treatment considerations (generic drug names, typical adult doses, check allergies), 5) Missing information to document. Be concise. End with: 'Suggestions only — clinical judgement of the treating doctor prevails.'";

      const fullPrompt = `${instructions}\n\nPatient Data:\n${data.context}`;

      const res = await fetch("https://dcoramed-ai.danlogicwebsolutions.workers.dev", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fullPrompt }),
      });

      if (!res.ok) {
        const msg = "AI review is unavailable. No hospital credits were charged.";
        await finish(false, null, msg, res.status);
        return { ok: false as const, error: msg };
      }

      const json = await res.json() as any;
      const text = json.response || json.answer || "";

      if (!text.trim()) {
        const error = "The AI did not complete this review. No hospital credits were charged.";
        await finish(false, null, error);
        return { ok: false as const, error };
      }

      await finish(true, text, null);
      return { ok: true as const, text };

    } catch {
      await finish(false, null, "AI review interrupted. No hospital credits were charged.");
      return { ok: false as const, error: "AI review interrupted. No hospital credits were charged." };
    }
  });
