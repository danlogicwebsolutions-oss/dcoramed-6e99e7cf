import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/patient-login-DgWNemaQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cleanPhone(phone) {
	let p = (phone || "").replace(/\D/g, "");
	if (p.startsWith("234") && p.length === 13) p = "0" + p.slice(3);
	if (p.startsWith("234") && p.length === 12) p = "0" + p.slice(3);
	return p;
}
function patientEmailFromPhone(phone) {
	return `${cleanPhone(phone)}@dcoramed.patient`;
}
function patientPasswordFromHospitalNo(hospitalNo) {
	return (hospitalNo || "").trim().toUpperCase();
}
async function loginPatientWithHospitalNo(supabase, phone, hospitalNo) {
	const email = patientEmailFromPhone(phone);
	const password = patientPasswordFromHospitalNo(hospitalNo);
	if (cleanPhone(phone).length < 10) throw new Error("Enter a valid phone number e.g. 08031234567");
	if (password.length < 3) throw new Error("Enter your Hospital Number e.g. DC-2026-0142");
	const { data, error } = await supabase.auth.signInWithPassword({
		email,
		password
	});
	if (error) throw new Error("Wrong phone or Hospital Number. Ask reception to confirm your Hospital Number. (" + error.message + ")");
	return data;
}
function PatientLogin() {
	const nav = useNavigate();
	const [phone, setPhone] = (0, import_react.useState)("");
	const [hospitalNo, setHospitalNo] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setErr("");
		setLoading(true);
		try {
			await loginPatientWithHospitalNo(supabase, phone, hospitalNo);
			nav({ to: "/hospital-care" });
		} catch (e) {
			setErr(e.message);
		} finally {
			setLoading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center bg-[#0056D2] p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "w-full max-w-md rounded-3xl shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto h-14 w-14 rounded-full bg-[#0056D2] text-white font-black text-2xl flex items-center justify-center",
						children: "D"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-2xl font-black text-[#0056D2]",
						children: "Dcoramed Patient Login"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500",
						children: "No email needed. Use your phone + Hospital Number."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm font-bold",
						children: "Phone Number"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "08031234567",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						inputMode: "tel",
						autoComplete: "tel"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-bold",
							children: ["Hospital Number ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-normal text-slate-500",
								children: "(this is your password)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "DC-2026-0142",
							value: hospitalNo,
							onChange: (e) => setHospitalNo(e.target.value.toUpperCase()),
							autoCapitalize: "characters"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 mt-1",
							children: "Found on your card / receipt. Ask reception if you forgot it."
						})
					] }),
					err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold text-red-600 bg-red-50 p-3 rounded-xl",
						children: err
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full h-11 bg-[#0056D2] font-black",
						disabled: loading,
						children: loading ? "Logging in…" : "Login as Patient"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-center text-xs text-slate-500",
						children: ["Staff? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/auth",
							className: "font-bold text-[#0056D2] underline",
							children: "Staff Login"
						})]
					})
				]
			}) })]
		})
	});
}
//#endregion
export { PatientLogin as component };
