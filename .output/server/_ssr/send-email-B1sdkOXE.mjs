import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as render } from "../_libs/@react-email/render+[...].mjs";
import { t as TEMPLATES } from "./registry-BrqkYOI-.mjs";
import { i as sendLovableEmail, t as EmailAPIError } from "../_libs/@lovable.dev/email-js+[...].mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/send-email-B1sdkOXE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SITE_NAME = "D-Coramed";
var SENDER_DOMAIN = "notify.dcoramed.com";
var FROM_DOMAIN = "dcoramed.com";
/**
* Renders a registered template and sends it through Lovable's managed email
* API. Suppression, retries, and rate limits are enforced by Lovable
* server-side. A suppressed recipient is an expected outcome
* ({ sent: false }); any other failure throws — EmailAPIError exposes
* .code and .status for branching.
*/
async function sendTemplateEmail(templateName, to, options = {}) {
	const apiKey = processModule.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");
	const template = TEMPLATES[templateName];
	if (!template) throw new Error(`Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(", ")}`);
	const recipient = template.to || to;
	if (!recipient) throw new Error("Recipient is required (the template defines no fixed recipient)");
	const templateData = options.templateData ?? {};
	const element = import_react.createElement(template.component, templateData);
	const html = await render(element);
	const text = await render(element, { plainText: true });
	const subject = typeof template.subject === "function" ? template.subject(templateData) : template.subject;
	try {
		await sendLovableEmail({
			to: recipient,
			from: {
				name: SITE_NAME,
				address: `noreply@${FROM_DOMAIN}`
			},
			sender_domain: SENDER_DOMAIN,
			subject,
			html,
			text,
			purpose: "transactional",
			label: templateName,
			idempotency_key: options.idempotencyKey || crypto.randomUUID(),
			...options.replyTo ? { reply_to: options.replyTo } : {}
		}, {
			apiKey,
			sendUrl: processModule.env["LOVABLE_SEND_URL"]
		});
	} catch (error) {
		if (error instanceof EmailAPIError && error.code === "recipient_suppressed") return {
			sent: false,
			reason: "recipient_suppressed"
		};
		throw error;
	}
	return { sent: true };
}
//#endregion
export { sendTemplateEmail };
