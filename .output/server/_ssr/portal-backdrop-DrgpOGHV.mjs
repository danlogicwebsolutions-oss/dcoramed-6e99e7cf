import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as hero_consult_2_default } from "./hero-consult-2-Cxa_mtop.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/portal-backdrop-DrgpOGHV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var portal_admin_default = "/assets/portal-admin-CN7M-1UV.jpg";
var portal_doctor_default = "/assets/portal-doctor-B52Pye1t.jpg";
/** Role/portal → photograph of that role at work, shown behind the sign-in panels. */
var BY_PORTAL = {
	patient: "/assets/portal-patient-C_CPvVNt.jpg",
	provider: portal_doctor_default,
	doctor: portal_doctor_default,
	nurse: "/assets/portal-nurse-DW2jX6tu.jpg",
	hospital: "/assets/portal-hospital-DEMG8p0Z.jpg",
	hmo: "/assets/portal-hmo-BT2SwIFZ.jpg",
	pharmacy: "/assets/portal-pharmacy-NuMs1OoV.jpg",
	lab: "/assets/portal-lab-tDUDHXqj.jpg",
	admin: portal_admin_default,
	default: hero_consult_2_default
};
/**
* Warm the browser cache for every portal photo once, so switching portals on
* the sign-in screen never shows a blank frame or shifts the layout.
*/
var warmed = false;
function warmCache() {
	if (warmed || typeof window === "undefined") return;
	warmed = true;
	for (const src of new Set(Object.values(BY_PORTAL))) {
		const img = new Image();
		img.decoding = "async";
		img.src = src;
	}
}
function PortalBackdrop({ portal = "default", tone = "dark" }) {
	const src = BY_PORTAL[portal] ?? BY_PORTAL.default;
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		warmCache();
	}, []);
	(0, import_react.useEffect)(() => {
		setFailed(false);
	}, [src]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": true,
		className: "pointer-events-none absolute inset-0 overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: tone === "dark" ? "absolute inset-0 bg-[#0a1120]" : "absolute inset-0 bg-background" }),
			!failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src,
				alt: "",
				role: "presentation",
				loading: "eager",
				decoding: "async",
				fetchPriority: "high",
				onError: () => setFailed(true),
				className: `absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${tone === "dark" ? "opacity-60" : "opacity-40"}`
			}),
			tone === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[#0a1120]/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[linear-gradient(180deg,rgba(10,17,32,0.72),rgba(10,17,32,0.5)_45%,rgba(10,17,32,0.88))]" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-white/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.78),rgba(255,255,255,0.45)_45%,rgba(255,255,255,0.88))]" })] })
		]
	});
}
//#endregion
export { PortalBackdrop as t };
