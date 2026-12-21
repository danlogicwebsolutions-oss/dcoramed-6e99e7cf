import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lab.functions-CqturDIK.js
var decideSchema = objectType({
	orderId: stringType().uuid(),
	decision: enumType(["accept", "reject"]),
	reason: stringType().max(400).optional()
});
var collectSchema = objectType({ orderId: stringType().uuid() });
var resultSchema = objectType({
	orderId: stringType().uuid(),
	resultPath: stringType().min(3).max(400),
	resultNotes: stringType().max(2e3).optional()
});
var viewSchema = objectType({ orderId: stringType().uuid() });
/** Lab accepts or rejects an incoming order. Rejections must carry a reason. */
var decideLabOrder_createServerFn_handler = createServerRpc({
	id: "badbaab290ea606e56abc0a3a003a9efe00b7ab11b03ddfcb39c4b089ed00663",
	name: "decideLabOrder",
	filename: "src/lib/lab.functions.ts"
}, (opts) => decideLabOrder.__executeServer(opts));
var decideLabOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => decideSchema.parse(d)).handler(decideLabOrder_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./lab.server-CPau4cpr.mjs");
	await lib.assertLabStaff(context.userId);
	const order = await lib.loadLabOrder(data.orderId);
	if (order.status === "completed") throw new Error("This order is already completed.");
	if (data.decision === "reject") {
		if (!data.reason) throw new Error("Add a reason so the ordering clinician can resubmit.");
		await lib.updateLabOrder(order.id, {
			status: "rejected",
			rejection_reason: data.reason,
			lab_user_id: context.userId
		});
		await lib.notifyLab([order.provider_user_id, order.patient_user_id], {
			orderId: order.id,
			bookingId: order.booking_id,
			kind: "lab_rejected",
			title: "Lab request declined",
			body: "A diagnostic lab could not process a request. Open your lab orders for the next step."
		});
		return {
			ok: true,
			status: "rejected"
		};
	}
	await lib.updateLabOrder(order.id, {
		status: "accepted",
		accepted_at: (/* @__PURE__ */ new Date()).toISOString(),
		lab_user_id: context.userId,
		rejection_reason: null
	});
	await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
		orderId: order.id,
		bookingId: order.booking_id,
		kind: "lab_accepted",
		title: "Lab request accepted",
		body: "A diagnostic lab accepted a request. You will be notified when it is ready."
	});
	return {
		ok: true,
		status: "accepted"
	};
});
var markSampleCollected_createServerFn_handler = createServerRpc({
	id: "713b7c81a3145ead5ce484f8c76176372ea101004da73e4e2a2473dea065f52c",
	name: "markSampleCollected",
	filename: "src/lib/lab.functions.ts"
}, (opts) => markSampleCollected.__executeServer(opts));
var markSampleCollected = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => collectSchema.parse(d)).handler(markSampleCollected_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./lab.server-CPau4cpr.mjs");
	await lib.assertLabStaff(context.userId);
	const order = await lib.loadLabOrder(data.orderId);
	await lib.updateLabOrder(order.id, {
		status: "sample_collected",
		sample_collected_at: (/* @__PURE__ */ new Date()).toISOString(),
		lab_user_id: context.userId
	});
	await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
		orderId: order.id,
		bookingId: order.booking_id,
		kind: "lab_sample",
		title: "Sample collected",
		body: "Your sample is now with the laboratory. Results follow shortly."
	});
	return { ok: true };
});
var publishLabResult_createServerFn_handler = createServerRpc({
	id: "180d8c2f212ecf926a85a7c9e20067eda9410e6260d2c444083457ddaba0fff3",
	name: "publishLabResult",
	filename: "src/lib/lab.functions.ts"
}, (opts) => publishLabResult.__executeServer(opts));
var publishLabResult = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => resultSchema.parse(d)).handler(publishLabResult_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./lab.server-CPau4cpr.mjs");
	await lib.assertLabStaff(context.userId);
	const order = await lib.loadLabOrder(data.orderId);
	if (!data.resultPath.startsWith(`${order.id}/`)) throw new Error("Result file does not belong to this order.");
	await lib.updateLabOrder(order.id, {
		status: "completed",
		result_path: data.resultPath,
		result_notes: data.resultNotes ?? null,
		result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
		lab_user_id: context.userId
	});
	await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
		orderId: order.id,
		bookingId: order.booking_id,
		kind: "lab_result",
		title: "Lab result ready",
		body: "A diagnostic report is now available in your lab orders."
	});
	return { ok: true };
});
var updateLabOrder_createServerFn_handler = createServerRpc({
	id: "52525058c3b35c99a31cb416c22382de722e54246cef989fdb9be27c369f458b",
	name: "updateLabOrder",
	filename: "src/lib/lab.functions.ts"
}, (opts) => updateLabOrder.__executeServer(opts));
var updateLabOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	orderId: stringType().uuid(),
	resultNotes: stringType().max(2e3).optional(),
	doctorReviewNote: stringType().max(2e3).optional()
}).parse(d)).handler(updateLabOrder_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./lab.server-CPau4cpr.mjs");
	const order = await lib.loadLabOrder(data.orderId);
	if (order.status !== "completed") throw new Error("Only published results can be updated.");
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: owner } = await supabaseAdmin.from("lab_orders").select("lab_user_id").eq("id", order.id).maybeSingle();
	const isAdmin = await lib.hasRole(context.userId, "platform_admin");
	const isAssignedLab = Boolean(owner?.lab_user_id) && owner?.lab_user_id === context.userId;
	const isOrderingDoctor = order.provider_user_id === context.userId;
	const patch = {};
	if (data.resultNotes !== void 0) {
		if (!isAdmin && !isAssignedLab) throw new Error("Only the lab that published this result can edit it.");
		patch.result_notes = data.resultNotes;
	}
	if (data.doctorReviewNote !== void 0) {
		if (!isAdmin && !isOrderingDoctor && !isAssignedLab) throw new Error("Only the ordering doctor can add a review note.");
		patch.doctor_review_note = data.doctorReviewNote;
	}
	if (Object.keys(patch).length === 0) return { ok: true };
	await lib.updateLabOrder(order.id, patch);
	await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
		orderId: order.id,
		bookingId: order.booking_id,
		kind: "lab_result_updated",
		title: "Lab result updated",
		body: "A lab result has been updated. Open your lab orders for the latest version."
	});
	return { ok: true };
});
var getLabResultLink_createServerFn_handler = createServerRpc({
	id: "806e610a09ab1c55f63706c917f7e951026e471956cfcb384fc8c544d52f97f4",
	name: "getLabResultLink",
	filename: "src/lib/lab.functions.ts"
}, (opts) => getLabResultLink.__executeServer(opts));
var getLabResultLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => viewSchema.parse(d)).handler(getLabResultLink_createServerFn_handler, async ({ data, context }) => {
	const lib = await import("./lab.server-CPau4cpr.mjs");
	const order = await lib.loadLabOrder(data.orderId);
	if (!(order.patient_user_id === context.userId || order.provider_user_id === context.userId || await lib.hasRole(context.userId, "lab_admin") || await lib.hasRole(context.userId, "platform_admin"))) throw new Error("You do not have access to this report.");
	if (!order.result_path) throw new Error("No report has been uploaded yet.");
	const { logMedicalAccessInternal } = await import("./lab.audit.server-CAxAcDUy.mjs");
	await logMedicalAccessInternal(context.userId, order);
	return { url: await lib.signResult(order.result_path) };
});
//#endregion
export { decideLabOrder_createServerFn_handler, getLabResultLink_createServerFn_handler, markSampleCollected_createServerFn_handler, publishLabResult_createServerFn_handler, updateLabOrder_createServerFn_handler };
