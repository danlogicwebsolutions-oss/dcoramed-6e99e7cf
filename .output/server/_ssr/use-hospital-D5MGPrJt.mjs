import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-hospital-D5MGPrJt.js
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
	},
	{
		value: "it_staff",
		label: "IT staff"
	}
];
var JOB_ROLE_LABEL = {
	...JOB_ROLES.reduce((acc, r) => ({
		...acc,
		[r.value]: r.label
	}), {}),
	hospital_staff: "Hospital staff"
};
var JOB_ROLE_ALIASES = {
	hospital_admin: "hospital_admin",
	admin: "hospital_admin",
	super_admin: "hospital_admin",
	hospital_administrator: "hospital_admin",
	doctor: "doctor",
	hospital_doctor: "doctor",
	hospitaldoctor: "doctor",
	nurse: "nurse",
	hospital_nurse: "nurse",
	ward_nurse: "nurse",
	matron: "nurse",
	midwife: "nurse",
	ward: "nurse",
	receptionist: "receptionist",
	reception: "receptionist",
	front_desk: "receptionist",
	records: "records_officer",
	records_officer: "records_officer",
	medical_records: "records_officer",
	medical_records_officer: "records_officer",
	nhis_front_desk: "nhis_front_desk",
	cashier: "cashier",
	billing: "billing_officer",
	biller: "billing_officer",
	billing_officer: "billing_officer",
	accountant: "accountant",
	accounts: "accountant",
	nhis_billing_officer: "nhis_billing_officer",
	hmo_officer: "nhis_billing_officer",
	hmo: "nhis_billing_officer",
	hmo_admin: "nhis_billing_officer",
	nhis: "nhis_billing_officer",
	nhis_desk: "nhis_billing_officer",
	lab: "lab_scientist",
	lab_scientist: "lab_scientist",
	lab_admin: "lab_scientist",
	lab_technician: "lab_scientist",
	lab_tech: "lab_scientist",
	laboratory: "lab_scientist",
	radiographer: "radiographer",
	radiology: "radiographer",
	radiology_admin: "radiographer",
	pharmacist: "pharmacist",
	pharmacy: "pharmacist",
	pharmacy_admin: "pharmacist",
	it: "it_staff",
	it_staff: "it_staff",
	it_admin: "it_staff",
	hospital_it: "it_staff",
	hr_manager: "hospital_staff",
	hospital_staff: "hospital_staff",
	staff: "hospital_staff",
	hospitalstaff: "hospital_staff",
	hospital_staff_login: "hospital_staff",
	general_staff: "hospital_staff",
	support_staff: "hospital_staff",
	clerk: "hospital_staff",
	admin_staff: "hospital_staff"
};
function normalizeJobRole(raw) {
	const key = String(raw || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
	if (!key) return null;
	return JOB_ROLE_ALIASES[key] ?? null;
}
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
			const pickStaff = (rows) => {
				const list = (rows || []).filter((r) => r?.hospital_id);
				return list.find((r) => {
					const jr = normalizeJobRole(r.job_role);
					return jr && jr !== "hospital_staff";
				}) || list.find((r) => normalizeJobRole(r.role) && normalizeJobRole(r.role) !== "hospital_staff") || list[0] || null;
			};
			const { data: staffRows, error: staffErr } = await supabase.from("hospital_staff").select("id, hospital_id, job_role, role").eq("user_id", userId).eq("is_active", true).order("created_at", { ascending: false }).limit(10);
			if (staffErr) console.error("[useHospital] staff error:", staffErr);
			else staff = pickStaff(staffRows);
			if (!staff) {
				const { data: nullActiveRows, error: nullActiveErr } = await supabase.from("hospital_staff").select("id, hospital_id, job_role, role").eq("user_id", userId).is("is_active", null).order("created_at", { ascending: false }).limit(10);
				if (nullActiveErr) console.error("[useHospital] staff (is_active null) error:", nullActiveErr);
				else staff = pickStaff(nullActiveRows);
			}
			let hospitalIdToUse = null;
			let roleToUse = "hospital_staff";
			let ownerFlag = false;
			if (staff?.hospital_id) {
				hospitalIdToUse = staff.hospital_id;
				roleToUse = normalizeJobRole(staff.job_role) || normalizeJobRole(staff.role) || "hospital_staff";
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
