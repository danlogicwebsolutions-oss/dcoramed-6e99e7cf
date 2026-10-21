import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Input = z.object({
  hospitalId: z.string().uuid(),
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
    const key = process.env.LOVABLE_API_KEY;
    if (!key) return { ok: false as const, error: "AI assistant is not configured." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key, Authorization: `Bearer ${key}`, "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "You are a clinical decision-support assistant for a Nigerian hospital doctor. Review the consultation notes and vitals. Reply in short plain-text sections: 1) Key concerns / red flags, 2) Differential diagnoses (with likely ICD-10 codes), 3) Suggested investigations, 4) Treatment considerations (generic drug names, typical adult doses, check allergies), 5) Missing information to document. Be concise. End with: 'Suggestions only — clinical judgement of the treating doctor prevails.'",
        input: data.context,
      }),
    });
    if (!res.ok || !res.body) {
      let msg = `AI request failed (${res.status}).`;
      try { const j = await res.json(); msg = j?.error?.message ?? j?.message ?? msg; } catch { /* ignore */ }
      if (res.status === 402) msg = "AI credits are exhausted. Add credits in workspace settings.";
      if (res.status === 429) msg = "AI is busy right now. Please try again in a minute.";
      return { ok: false as const, error: msg };
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") text += ev.delta ?? "";
          if (ev.type === "error" || ev.type === "response.failed") return { ok: false as const, error: ev?.error?.message ?? "AI request failed." };
        } catch { /* partial */ }
      }
    }
    if (!text.trim()) return { ok: false as const, error: "The AI returned no suggestions." };
    return { ok: true as const, text };
  });
