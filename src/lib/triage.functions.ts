import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const turn = z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) });
const schema = z.object({
  messages: z.array(turn).min(1).max(30),
  sessionId: z.string().uuid().optional(),
});

export type TriageResult = {
  sessionId: string;
  reply: string;
  done: boolean;
  summary: string | null;
  urgency: "emergency" | "urgent" | "routine";
  suggestedSpecialty: string | null;
  redFlags: string[];
};

const SYSTEM = `You are D-Coramed's pre-consultation triage assistant for patients in Nigeria.
You are NOT a doctor and you never diagnose or recommend medication or dosages.
Ask ONE short clarifying question at a time (onset, duration, severity, associated symptoms,
pregnancy, chronic conditions). After at most 5 questions, stop asking and summarise.
Escalate immediately (urgency "emergency") for chest pain, breathing difficulty, stroke signs,
uncontrolled bleeding, seizures, suicidal intent, or severe injury — tell the patient to go to the
nearest emergency department or call local emergency services now.
Always reply with STRICT JSON only, no markdown fences, in this shape:
{"reply": string, "done": boolean, "summary": string|null, "urgency": "emergency"|"urgent"|"routine",
 "suggested_specialty": string|null, "red_flags": string[]}
"reply" is what the patient reads. Set "done" true once you have enough for a summary.`;

/** AI symptom triage before booking. Result is stored in triage_sessions for the patient only. */
export const runTriage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data: input, context }): Promise<TriageResult> => {
    // Assistant turns are never trusted from the caller: history is rebuilt from
    // the stored transcript, and only the caller's newest user message is added.
    const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
    if (!lastUser) throw new Error("Please describe your symptoms.");
    let history: Array<{ role: "user" | "assistant"; content: string }> = [];
    if (input.sessionId) {
      const { data: prev } = await context.supabase
        .from("triage_sessions").select("transcript")
        .eq("id", input.sessionId).eq("patient_user_id", context.userId).maybeSingle();
      if (Array.isArray(prev?.transcript)) {
        history = (prev!.transcript as any[])
          .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string")
          .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }))
          .slice(-28);
      }
    }
    const data = { ...input, messages: [...history, { role: "user" as const, content: lastUser.content }] };
    const key = process.env["LOVABLE_API_KEY"];
    const { logAdminAlert } = await import("@/lib/admin-alerts.server");
    const alertFailure = async (reason: string, extra: Record<string, unknown>, severity: "warning" | "critical" = "warning") => {
      await logAdminAlert({
        kind: "triage_failure",
        severity,
        title: "AI triage failed",
        message: reason,
        actorUserId: context.userId,
        context: {
          patient_user_id: context.userId,
          session_id: data.sessionId ?? null,
          turns: data.messages.length,
          last_patient_message: data.messages.filter((m) => m.role === "user").slice(-1)[0]?.content?.slice(0, 500) ?? null,
          ...extra,
        },
      });
    };

    if (!key) {
      await alertFailure("LOVABLE_API_KEY is not configured — triage cannot run.", { stage: "config" }, "critical");
      throw new Error("AI triage is not configured yet.");
    }

    let res: Response;
    try {
      res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          messages: [{ role: "system", content: SYSTEM }, ...data.messages],
          stream: false,
        }),
      });
    } catch (e: any) {
      await alertFailure(`Triage gateway unreachable: ${e?.message ?? "network error"}`, { stage: "network" }, "critical");
      throw new Error("AI triage is temporarily unreachable. Please try again shortly.");
    }

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      await alertFailure(
        `Triage gateway returned ${res.status}.`,
        { stage: "gateway", status: res.status, body: body.slice(0, 800) },
        res.status === 402 || res.status >= 500 ? "critical" : "warning",
      );
      if (res.status === 429) throw new Error("Triage is busy right now — please try again in a moment.");
      if (res.status === 402) throw new Error("AI triage is temporarily unavailable. Please book directly.");
      throw new Error(`Triage failed (${res.status}).`);
    }

    const json = (await res.json()) as any;
    const raw = String(json?.choices?.[0]?.message?.content ?? "").trim();
    const cleaned = raw.replace(/^```(?:json)?/u, "").replace(/```$/u, "").trim();

    let parsed: any = {};
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      await alertFailure("Triage model returned unparseable output; fell back to a plain reply.", {
        stage: "parse",
        raw_output: cleaned.slice(0, 800),
      });
      parsed = { reply: cleaned || "Could you describe your symptoms a little more?", done: false };
    }

    const urgency: TriageResult["urgency"] =
      parsed.urgency === "emergency" || parsed.urgency === "urgent" ? parsed.urgency : "routine";
    const redFlags: string[] = Array.isArray(parsed.red_flags) ? parsed.red_flags.map(String).slice(0, 10) : [];

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const transcript = [...data.messages, { role: "assistant", content: String(parsed.reply ?? "") }];
    const row = {
      patient_user_id: context.userId,
      transcript: transcript as any,
      summary: parsed.summary ? String(parsed.summary).slice(0, 4000) : null,
      urgency,
      suggested_specialty: parsed.suggested_specialty ? String(parsed.suggested_specialty).slice(0, 120) : null,
      red_flags: redFlags,
    };

    let sessionId = data.sessionId ?? "";
    if (sessionId) {
      await supabaseAdmin.from("triage_sessions").update(row).eq("id", sessionId).eq("patient_user_id", context.userId);
    } else {
      const { data: created } = await supabaseAdmin.from("triage_sessions").insert(row).select("id").single();
      sessionId = created?.id ?? "";
    }

    return {
      sessionId,
      reply: String(parsed.reply ?? ""),
      done: Boolean(parsed.done),
      summary: row.summary,
      urgency,
      suggestedSpecialty: row.suggested_specialty,
      redFlags,
    };
  });

const attachSchema = z.object({ sessionId: z.string().uuid(), bookingId: z.string().uuid() });

/** Links a completed triage session to the booking it produced. */
export const attachTriageToBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => attachSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("triage_sessions")
      .update({ booking_id: data.bookingId })
      .eq("id", data.sessionId)
      .eq("patient_user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
