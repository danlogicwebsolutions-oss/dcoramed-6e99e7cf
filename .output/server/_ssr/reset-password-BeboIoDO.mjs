import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Gt as Key, Mt as Lock, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, R as ShieldAlert, mr as ArrowRight } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-BeboIoDO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const [newPass, setNewPass] = (0, import_react.useState)("");
	const [confirmPass, setConfirmPass] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const [hasSession, setHasSession] = (0, import_react.useState)(false);
	const [checking, setChecking] = (0, import_react.useState)(true);
	const [resendEmail, setResendEmail] = (0, import_react.useState)("");
	const [resending, setResending] = (0, import_react.useState)(false);
	const [resendNotice, setResendNotice] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		supabase.auth.getSession().then(({ data }) => {
			if (data.session) setHasSession(true);
			setChecking(false);
		});
		const handleUrlToken = async () => {
			const hashParams = new URLSearchParams(window.location.hash.substring(1));
			const queryParams = new URLSearchParams(window.location.search);
			const accessToken = hashParams.get("access_token");
			const refreshToken = hashParams.get("refresh_token");
			const authCode = queryParams.get("code");
			if (accessToken && refreshToken) {
				const { data, error } = await supabase.auth.setSession({
					access_token: accessToken,
					refresh_token: refreshToken
				});
				if (data?.session && !error) {
					setHasSession(true);
					setChecking(false);
				}
			} else if (authCode) {
				const { data, error } = await supabase.auth.exchangeCodeForSession(authCode);
				if (data?.session && !error) {
					setHasSession(true);
					setChecking(false);
				}
			}
		};
		handleUrlToken();
		const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
			if ((event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") && session) {
				setHasSession(true);
				setChecking(false);
			}
		});
		return () => {
			listener.subscription.unsubscribe();
		};
	}, []);
	const saveNewPassword = async () => {
		if (!newPass) return alert("Enter new password");
		if (newPass.length < 6) return alert("Min 6 chars");
		if (newPass !== confirmPass) return alert("Passwords do not match");
		const { data: { session } } = await supabase.auth.getSession();
		if (!session && !hasSession) return alert("Link expired or invalid session.");
		setLoading(true);
		const { error } = await supabase.auth.updateUser({ password: newPass });
		setLoading(false);
		if (error) alert(error.message);
		else {
			setDone(true);
			alert("Password Changed Successfully!");
			await supabase.auth.signOut();
		}
	};
	const handleRequestNewLink = async (e) => {
		e.preventDefault();
		if (!resendEmail) return alert("Please enter your email address.");
		setResending(true);
		const { error } = await supabase.auth.resetPasswordForEmail(resendEmail, { redirectTo: `${window.location.origin}/reset-password` });
		setResending(false);
		if (error) alert(`Error: ${error.message}`);
		else {
			setResendNotice(`A fresh password reset link has been dispatched to ${resendEmail}. Please check your inbox!`);
			setResendEmail("");
		}
	};
	if (checking) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-sm border border-amber-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#0D5C5B]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-bold text-[#0D5C5B] text-sm",
				children: "Verifying security token..."
			})]
		})
	});
	if (!hasSession) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-5 shadow-xl border border-amber-100",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl mx-auto flex items-center justify-center shadow-inner",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-rose-600 text-xl font-black",
						children: "Reset Link Expired or Invalid"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 leading-relaxed",
						children: "Security links expire quickly to protect your account. Enter your email below to receive a fresh password reset link."
					})]
				}),
				resendNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-blue-50 border border-blue-100 text-[#0056D2] p-4 rounded-2xl text-xs font-semibold",
					children: resendNotice
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleRequestNewLink,
					className: "space-y-3 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						value: resendEmail,
						onChange: (e) => setResendEmail(e.target.value),
						placeholder: "Enter your registered email",
						className: "w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: resending,
						className: "w-full py-3 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50",
						children: [resending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), resending ? "Sending Link..." : "Request New Reset Link"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-2 border-t border-slate-100",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/auth",
						className: "text-xs font-bold text-[#0D5C5B] hover:underline flex items-center justify-center gap-1",
						children: ["Return to Portal Login ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
					})
				})
			]
		})
	});
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-4 shadow-xl border border-amber-100",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-inner",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-blue-600 text-2xl font-black",
					children: "Password Updated!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500",
					children: "Your old password has been invalidated. You can now access your account with your new password."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/auth",
					className: "block w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition shadow-md",
					children: "Login to Portal"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full space-y-5 shadow-xl border border-amber-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 bg-blue-50 text-[#0D5C5B] rounded-xl flex items-center justify-center mb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "w-5 h-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black text-[#0D5C5B]",
						children: "Set New Preferred Password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "After saving, your old password stops working across all modules."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 pt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-bold text-slate-600 uppercase mb-1",
						children: "New Password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							value: newPass,
							onChange: (e) => setNewPass(e.target.value),
							placeholder: "Enter new password (min. 6 chars)",
							className: "w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-bold text-slate-600 uppercase mb-1",
						children: "Confirm Password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							value: confirmPass,
							onChange: (e) => setConfirmPass(e.target.value),
							placeholder: "Re-enter password to confirm",
							className: "w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: saveNewPassword,
						disabled: loading,
						className: "w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2",
						children: [loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), loading ? "Saving Password..." : "Save New Password"]
					})
				]
			})]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };
