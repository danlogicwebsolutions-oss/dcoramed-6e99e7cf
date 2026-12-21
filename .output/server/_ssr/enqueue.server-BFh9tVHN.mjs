//#region node_modules/.nitro/vite/services/ssr/assets/enqueue.server-BFh9tVHN.js
function redact(email) {
	const [local, domain] = email.split("@");
	return local && domain ? `${local[0]}***@${domain}` : "***";
}
async function sendServerEmail(input) {
	try {
		const [{ supabaseAdmin }, { TEMPLATES }, { sendTemplateEmail }] = await Promise.all([
			import("./client.server-Dm7Nay1I.mjs"),
			import("./registry-BrqkYOI-.mjs").then((n) => n.n),
			import("./send-email-B1sdkOXE.mjs")
		]);
		const template = TEMPLATES[input.templateName];
		if (!template) return {
			ok: false,
			reason: "template_not_found"
		};
		const recipient = (template.to || input.recipientEmail || "").trim();
		if (!recipient) return {
			ok: false,
			reason: "no_recipient"
		};
		if (input.recipientUserId && input.category !== "operational" && input.category !== "account_security") {
			const { data: prefs } = await supabaseAdmin.from("email_preferences").select(input.category).eq("user_id", input.recipientUserId).maybeSingle();
			if (prefs && prefs[input.category] === false) return {
				ok: false,
				reason: "opted_out"
			};
		}
		const log = async (status, error_message) => {
			const { error } = await supabaseAdmin.from("email_send_log").insert({
				message_id: null,
				template_name: input.templateName,
				recipient_email: recipient,
				status,
				...error_message ? { error_message } : {}
			});
			if (error) console.error("email_send_log insert failed", {
				code: error.code,
				message: error.message
			});
		};
		try {
			if (!(await sendTemplateEmail(input.templateName, recipient, {
				templateData: input.templateData ?? {},
				idempotencyKey: input.idempotencyKey,
				replyTo: input.replyTo ?? void 0
			})).sent) {
				await log("suppressed");
				return {
					ok: false,
					reason: "email_suppressed"
				};
			}
			await log("sent");
			console.log("server email sent", {
				template: input.templateName,
				to: redact(recipient)
			});
			return { ok: true };
		} catch (e) {
			await log("failed", e instanceof Error ? e.message : String(e));
			console.error("sendServerEmail send failed", { template: input.templateName });
			return {
				ok: false,
				reason: "send_failed"
			};
		}
	} catch (e) {
		console.error("sendServerEmail failed", e);
		return {
			ok: false,
			reason: "exception"
		};
	}
}
//#endregion
export { sendServerEmail };
