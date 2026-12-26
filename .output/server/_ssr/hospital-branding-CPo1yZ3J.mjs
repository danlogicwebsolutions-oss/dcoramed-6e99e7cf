import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as HospitalBrandingSettings } from "./hospital-branding-settings-DAc-Cw9S.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-branding-CPo1yZ3J.js
var import_jsx_runtime = require_jsx_runtime();
function HospitalBranding() {
	const ctx = useHospital();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Portal branding",
		description: "Hospital identity and contact details",
		allowed: ["hospital_admin"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalBrandingSettings, { ctx })
	});
}
//#endregion
export { HospitalBranding as component };
