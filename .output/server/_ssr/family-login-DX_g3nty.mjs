import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { r as patientPhoneLogin } from "./family.functions-CwnRuDGW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/family-login-DX_g3nty.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FamilyLoginPage() {
	const [hospitalId, setHospitalId] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const loginFn = useServerFn(patientPhoneLogin);
	const navigate = useNavigate();
	async function autoHospital() {
		const { data } = await supabase.from("hospitals").select("id").limit(1).single();
		if (data) setHospitalId(data.id);
	}
	if (!hospitalId) autoHospital();
	async function handleLogin(e) {
		e.preventDefault();
		setLoading(true);
		try {
			const res = await loginFn({ data: {
				hospitalId,
				phone,
				password
			} });
			localStorage.setItem("family_patient", JSON.stringify(res));
			toast.success(`Welcome ${res.patient.full_name}`);
			navigate({ to: "/family-dashboard" });
		} catch (err) {
			toast.error(err.message);
		} finally {
			setLoading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-50 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "w-full max-w-md shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-2xl",
				children: "Family Patient Login"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Login with phone number. Password is last 6 digits of phone."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleLogin,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone Number (Username)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: true,
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "08012345678"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Password (Last 6 digits)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								type: "password",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								placeholder: "e.g. 345678",
								maxLength: 6
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "If phone is 08012345678, password is 345678"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						className: "w-full",
						disabled: loading,
						children: loading ? "Logging in..." : "Login to Top-up Wallet"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 text-xs text-center text-muted-foreground",
				children: "Family can fund wallet for treatment • Add spouse & children after login"
			})] })]
		})
	});
}
//#endregion
export { FamilyLoginPage as component };
