import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-hospital-BZOZAwVE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var JOB_ROLES = [
	{
		value: "hospital_admin",
		label: "Hospital administrator"
	},
	{
		value: "receptionist",
		label: "Receptionist"
	},
	{
		value: "nurse",
		label: "Nurse"
	},
	{
		value: "doctor",
		label: "Doctor"
	},
	{
		value: "lab_scientist",
		label: "Lab scientist"
	},
	{
		value: "radiographer",
		label: "Radiographer"
	},
	{
		value: "pharmacist",
		label: "Pharmacist"
	},
	{
		value: "cashier",
		label: "Cashier / billing"
	},
	{
		value: "records_officer",
		label: "Records officer"
	},
	{
		value: "accountant",
		label: "Accountant"
	},
	{
		value: "nhis_front_desk",
		label: "NHIS front desk officer"
	},
	{
		value: "billing_officer",
		label: "Billing officer"
	},
	{
		value: "nhis_billing_officer",
		label: "NHIS billing officer"
	}
];
var JOB_ROLE_LABEL = JOB_ROLES.reduce((acc, r) => ({
	...acc,
	[r.value]: r.label
}), {});
var STAGES = [
	"reception",
	"triage",
	"doctor",
	"diagnostics",
	"review",
	"pharmacy",
	"billing",
	"completed"
];
var STAGE_LABEL = {
	reception: "Reception",
	triage: "Triage / vitals",
	doctor: "Doctor",
	diagnostics: "Lab & radiology",
	review: "Doctor review",
	pharmacy: "Pharmacy",
	billing: "Billing",
	completed: "Completed"
};
function useHospital() {
	const { user, loading: authLoading } = useAuth();
	const userId = user?.id ?? null;
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [hospital, setHospital] = (0, import_react.useState)(null);
	const [jobRole, setJobRole] = (0, import_react.useState)(null);
	const [staffId, setStaffId] = (0, import_react.useState)(null);
	const [isOwner, setIsOwner] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		if (!userId) {
			setHospital(null);
			setJobRole(null);
			setStaffId(null);
			setIsOwner(false);
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			let staff = null;
			const { data: staffData, error: staffErr } = await supabase.from("hospital_staff").select("id, hospital_id, job_role, role").eq("user_id", userId).eq("is_active", true).order("created_at", { ascending: false }).limit(1).maybeSingle();
			if (staffErr) console.error("[useHospital] staff error:", staffErr);
			else staff = staffData;
			let hospitalIdToUse = null;
			let roleToUse = "hospital_admin";
			let ownerFlag = false;
			if (staff?.hospital_id) {
				hospitalIdToUse = staff.hospital_id;
				roleToUse = staff.job_role || staff.role || "hospital_admin";
				setStaffId(staff.id);
			} else {
				const { data: owned, error: ownedErr } = await supabase.from("hospitals").select("id, owner_user_id").eq("owner_user_id", userId).limit(1).maybeSingle();
				if (ownedErr) console.error("[useHospital] owned error:", ownedErr);
				if (owned?.id) {
					hospitalIdToUse = owned.id;
					roleToUse = "hospital_admin";
					ownerFlag = true;
					console.log("[useHospital] Found hospital via owner:", hospitalIdToUse);
				}
			}
			if (!hospitalIdToUse) {
				console.warn("[useHospital] No active staff or owned hospital for", userId);
				setHospital(null);
				setJobRole(null);
				setStaffId(null);
				setIsOwner(false);
				setLoading(false);
				return;
			}
			const { data: h, error: hErr } = await supabase.from("hospitals").select("*").eq("id", hospitalIdToUse).maybeSingle();
			if (hErr) {
				console.error("[useHospital] hospital error:", JSON.stringify(hErr, null, 2));
				setHospital(null);
				setJobRole(null);
				setIsOwner(false);
				setLoading(false);
				return;
			}
			if (!h) {
				console.warn("[useHospital] Hospital not found for id", hospitalIdToUse);
				setHospital(null);
				setJobRole(null);
				setIsOwner(false);
				setLoading(false);
				return;
			}
			const isActuallyOwner = ownerFlag || h.owner_user_id === userId || roleToUse === "hospital_admin";
			setHospital(h);
			setJobRole(roleToUse);
			setIsOwner(isActuallyOwner);
			if (!staff) setStaffId(hospitalIdToUse);
		} catch (e) {
			console.error("[useHospital] Unexpected error:", e);
		} finally {
			setLoading(false);
		}
	}, [userId]);
	(0, import_react.useEffect)(() => {
		if (authLoading) return;
		refresh();
	}, [authLoading, refresh]);
	return {
		loading: loading || authLoading,
		hospital,
		jobRole,
		staffId,
		isOwner,
		refresh
	};
}
//#endregion
export { useHospital as a, STAGE_LABEL as i, JOB_ROLE_LABEL as n, STAGES as r, JOB_ROLES as t };
