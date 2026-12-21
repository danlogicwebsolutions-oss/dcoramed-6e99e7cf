import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StaffSessionBanner-DieqB3ZQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WORKSTATION = {
	doctor: "/hospital-doctor",
	nurse: "/hospital-nurse",
	pharmacist: "/hospital-pharmacy",
	pharmacy: "/hospital-pharmacy",
	lab: "/hospital-lab",
	lab_scientist: "/hospital-lab",
	radiographer: "/hospital-radiology",
	radiology: "/hospital-radiology",
	receptionist: "/hospital-reception",
	front_desk: "/hospital-reception",
	biller: "/hospital-billing",
	billing: "/hospital-billing",
	billing_officer: "/hospital-billing",
	cashier: "/hospital-billing",
	accountant: "/hospital-accounts",
	hmo: "/hmo-claims",
	hmo_officer: "/hmo-claims",
	nhis_billing_officer: "/hmo-claims",
	nhis_front_desk: "/hmo-claims",
	records: "/records",
	records_officer: "/records",
	it: "/hospital-it",
	it_staff: "/hospital-it",
	admin: "/hospital-admin",
	hospital_admin: "/hospital-admin",
	hospital: "/hospital-admin"
};
function getStaffSession() {
	try {
		return JSON.parse(localStorage.getItem("hospital_staff_session") || "null");
	} catch {
		return null;
	}
}
function StaffSessionBanner() {
	const [staff, setStaff] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setStaff(getStaffSession());
	}, []);
	if (!staff) return null;
	const myRoute = WORKSTATION[String(staff.job_role || "").toLowerCase().trim().replace(/[\s-]+/g, "_")] || "/hospital-admin";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0056D2] px-4 py-3 text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-bold",
				children: staff.full_name || staff.email || "Staff"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-blue-100",
				children: [
					" • ",
					staff.job_role,
					" • ",
					staff.hospital_id || ""
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2 text-xs font-semibold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: myRoute,
				className: "rounded-lg bg-white px-3 py-1.5 text-[#0056D2]",
				children: "My Workstation"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hospital-admin",
				className: "rounded-lg bg-yellow-400 px-3 py-1.5 text-[#0056D2]",
				children: "Hospital Dashboard →"
			})]
		})]
	});
}
//#endregion
export { StaffSessionBanner as t };
