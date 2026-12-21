import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/forgot-password-CD5KjlWd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ForgotPasswordPage() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [sent, setSent] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const sendReset = async () => {
		if (!email) return alert("Enter email");
		setLoading(true);
		const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
		setLoading(false);
		if (error) alert(error.message);
		else {
			setSent(true);
			alert("✅ Reset link sent to " + email + " - Check inbox/spam");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		style: {
			minHeight: "100vh",
			background: "#FEF9EC",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			padding: 16
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			style: {
				background: "white",
				padding: 24,
				borderRadius: 16,
				width: "100%",
				maxWidth: 400,
				boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					style: {
						fontSize: 22,
						fontWeight: 900,
						color: "#0D5C5B",
						marginBottom: 8
					},
					children: "🔑 Forgot Password?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					style: {
						fontSize: 13,
						color: "#666",
						marginBottom: 16
					},
					children: "Enter your email. We will send you a link to create your preferred password. Old password will stop working after change."
				}),
				!sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "Enter your email (staff/patient/admin)",
						style: {
							width: "100%",
							padding: 12,
							borderRadius: 8,
							border: "1px solid #ddd",
							marginBottom: 12
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: sendReset,
						disabled: loading,
						style: {
							width: "100%",
							padding: 12,
							background: "#0D5C5B",
							color: "white",
							borderRadius: 8,
							fontWeight: 700
						},
						children: loading ? "Sending..." : "Send Reset Link"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						style: {
							fontSize: 12,
							marginTop: 12,
							textAlign: "center"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "text-primary",
							children: "Back to Login"
						})
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					style: {
						background: "#DCFCE7",
						padding: 16,
						borderRadius: 12,
						textAlign: "center"
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							style: {
								fontWeight: 700,
								color: "#16A34A"
							},
							children: "✅ Email Sent!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							style: { fontSize: 13 },
							children: [
								"Reset link sent to ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: email }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Click link in email to set new preferred password.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Old password will be invalid after you change."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setSent(false),
							style: {
								marginTop: 10,
								padding: "8px 12px",
								background: "white",
								borderRadius: 8
							},
							children: "Resend"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { ForgotPasswordPage as component };
