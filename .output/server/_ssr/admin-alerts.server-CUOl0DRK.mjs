//#region node_modules/.nitro/vite/services/ssr/assets/admin-alerts.server-CUOl0DRK.js
/** Platform owner inbox for operational alerts. */
var PLATFORM_ALERT_INBOX = "enemari2023@gmail.com";
/** Deterministic short digest, used to keep fingerprints compact and bounded. */
async function alertFingerprint(...parts) {
	const input = parts.map((p) => String(p ?? "")).join("|");
	const bytes = new TextEncoder().encode(input);
	const digest = await crypto.subtle.digest("SHA-256", bytes);
	return Array.from(new Uint8Array(digest)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function logAdminAlert(input) {
	try {
		const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
		const { error } = await supabaseAdmin.rpc("record_admin_alert", {
			_kind: input.kind,
			_severity: input.severity ?? "warning",
			_title: input.title.slice(0, 200),
			_message: input.message ? String(input.message).slice(0, 4e3) : null,
			_context: input.context ?? {},
			_fingerprint: input.fingerprint ? input.fingerprint.slice(0, 120) : null,
			_actor_user_id: input.actorUserId ?? null,
			_booking_id: input.bookingId ?? null
		});
		if (error) throw new Error(error.message);
	} catch (e) {
		console.error("logAdminAlert failed", e);
	}
	if (input.kind === "triage_failure" || input.kind === "triage_gate_block" || input.kind === "payment_failure" || input.kind === "paystack_webhook") try {
		const { sendServerEmail } = await import("./enqueue.server-BFh9tVHN.mjs");
		const contextLines = Object.entries(input.context ?? {}).slice(0, 12).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v ?? "—")}`.slice(0, 200));
		await sendServerEmail({
			templateName: "admin-alert",
			recipientEmail: PLATFORM_ALERT_INBOX,
			category: "operational",
			idempotencyKey: `admin-alert-${input.kind}-${input.fingerprint ?? crypto.randomUUID()}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 13)}`,
			templateData: {
				alertTitle: input.title,
				severity: input.severity ?? "warning",
				kind: input.kind,
				message: input.message ?? void 0,
				occurredAt: (/* @__PURE__ */ new Date()).toISOString(),
				contextLines
			}
		});
	} catch (e) {
		console.error("admin alert email failed", e);
	}
}
//#endregion
export { alertFingerprint, logAdminAlert };
