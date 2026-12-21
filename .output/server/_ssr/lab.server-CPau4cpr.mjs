import { supabaseAdmin } from "./client.server-Dm7Nay1I.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lab.server-CPau4cpr.js
async function loadLabOrder(id) {
	const { data, error } = await supabaseAdmin.from("lab_orders").select("id, booking_id, patient_user_id, provider_user_id, tests, status, clinical_notes, result_path").eq("id", id).maybeSingle();
	if (error) throw new Error(error.message);
	if (!data) throw new Error("Lab order not found.");
	return data;
}
async function hasRole(userId, role) {
	const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).eq("role", role).maybeSingle();
	return Boolean(data);
}
async function assertLabStaff(userId) {
	if (!(await hasRole(userId, "lab_admin") || await hasRole(userId, "platform_admin"))) throw new Error("Only verified diagnostic-lab accounts can act on this order.");
}
/** NDPA-safe in-app notice: never carries test names, findings or diagnoses. */
async function notifyLab(userIds, n) {
	const rows = userIds.filter((u) => Boolean(u)).map((user_id) => ({
		user_id,
		booking_id: n.bookingId,
		kind: n.kind,
		title: n.title,
		body: n.body
	}));
	if (rows.length) await supabaseAdmin.from("notifications").insert(rows);
}
async function updateLabOrder(id, patch) {
	const { error } = await supabaseAdmin.from("lab_orders").update(patch).eq("id", id);
	if (error) throw new Error(error.message);
}
async function signResult(path, seconds = 300) {
	const { data, error } = await supabaseAdmin.storage.from("lab-results").createSignedUrl(path, seconds);
	if (error) throw new Error(error.message);
	return data.signedUrl;
}
//#endregion
export { assertLabStaff, hasRole, loadLabOrder, notifyLab, signResult, updateLabOrder };
