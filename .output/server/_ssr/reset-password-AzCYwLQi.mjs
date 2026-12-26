import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Dr as ArrowRight, H as ShieldCheck, Ht as Lock, Tn as EyeOff, U as ShieldAlert, Wn as CircleCheck, Wt as LoaderCircle, nt as RefreshCw, tn as Key, wn as Eye, zt as Mail } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-AzCYwLQi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function getPasswordChecks(pw) {
	return {
		length: pw.length >= 8,
		upper: /[A-Z]/.test(pw),
		lower: /[a-z]/.test(pw),
		number: /\d/.test(pw),
		special: /[^A-Za-z0-9]/.test(pw)
	};
}
function isValidEmail(v) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}
function cleanResetUrl() {
	try {
		window.history.replaceState({}, document.title, "/reset-password");
	} catch {}
}
function friendlyAuthError(raw) {
	const lower = raw.toLowerCase();
	if (lower.includes("otp_expired") || lower.includes("expired") || lower.includes("invalid") || lower.includes("not found")) return "This reset link has expired or was already used. Request a fresh link below — links expire quickly to protect your account.";
	if (lower.includes("access_denied") || lower.includes("denied")) return "This reset link was denied. Request a fresh link below.";
	return raw || "This reset link is invalid. Request a fresh link below.";
}
function ResetPasswordPage() {
	const [newPass, setNewPass] = (0, import_react.useState)("");
	const [confirmPass, setConfirmPass] = (0, import_react.useState)("");
	const [showNew, setShowNew] = (0, import_react.useState)(false);
	const [showConfirm, setShowConfirm] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const [hasSession, setHasSession] = (0, import_react.useState)(false);
	const [checking, setChecking] = (0, import_react.useState)(true);
	const [authError, setAuthError] = (0, import_react.useState)("");
	const [formError, setFormError] = (0, import_react.useState)("");
	const [resendEmail, setResendEmail] = (0, import_react.useState)("");
	const [resending, setResending] = (0, import_react.useState)(false);
	const [resendNotice, setResendNotice] = (0, import_react.useState)("");
	const [resendError, setResendError] = (0, import_react.useState)("");
	const [resendCooldown, setResendCooldown] = (0, import_react.useState)(0);
	const [redirectCountdown, setRedirectCountdown] = (0, import_react.useState)(5);
	(0, import_react.useEffect)(() => {
		if (resendCooldown <= 0) return;
		const t = window.setTimeout(() => setResendCooldown((c) => c - 1), 1e3);
		return () => window.clearTimeout(t);
	}, [resendCooldown]);
	(0, import_react.useEffect)(() => {
		if (!done) return;
		if (redirectCountdown <= 0) {
			window.location.href = "/auth";
			return;
		}
		const t = window.setTimeout(() => setRedirectCountdown((c) => c - 1), 1e3);
		return () => window.clearTimeout(t);
	}, [done, redirectCountdown]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function init() {
			const hashParams = new URLSearchParams(window.location.hash.substring(1));
			const queryParams = new URLSearchParams(window.location.search);
			const emailFromUrl = queryParams.get("email") || hashParams.get("email");
			if (emailFromUrl && isValidEmail(emailFromUrl)) setResendEmail(emailFromUrl.trim().toLowerCase());
			const urlError = hashParams.get("error") || queryParams.get("error");
			const urlErrorCode = hashParams.get("error_code") || queryParams.get("error_code");
			const urlErrorDesc = hashParams.get("error_description") || queryParams.get("error_description");
			if (urlError || urlErrorCode) {
				cleanResetUrl();
				if (!cancelled) {
					setAuthError(friendlyAuthError(`${urlErrorCode || urlError} ${urlErrorDesc || ""}`.trim()));
					setHasSession(false);
					setChecking(false);
				}
				return;
			}
			try {
				const { data } = await supabase.auth.getSession();
				if (cancelled) return;
				if (data.session) {
					setHasSession(true);
					setChecking(false);
					if (window.location.hash || window.location.search) cleanResetUrl();
					return;
				}
			} catch {}
			const accessToken = hashParams.get("access_token");
			const refreshToken = hashParams.get("refresh_token");
			const authCode = queryParams.get("code");
			if (accessToken && refreshToken) {
				const { data, error } = await supabase.auth.setSession({
					access_token: accessToken,
					refresh_token: refreshToken
				});
				if (cancelled) return;
				if (data?.session && !error) {
					setHasSession(true);
					setAuthError("");
					cleanResetUrl();
				} else {
					setAuthError(friendlyAuthError(error?.message || "expired"));
					setHasSession(false);
				}
				setChecking(false);
				return;
			}
			if (authCode) {
				const { data, error } = await supabase.auth.exchangeCodeForSession(authCode);
				if (cancelled) return;
				if (data?.session && !error) {
					setHasSession(true);
					setAuthError("");
					cleanResetUrl();
					setChecking(false);
					return;
				}
				const { data: retry } = await supabase.auth.getSession();
				if (cancelled) return;
				if (retry.session) {
					setHasSession(true);
					setAuthError("");
					cleanResetUrl();
				} else {
					setAuthError(friendlyAuthError(error?.message || "expired"));
					setHasSession(false);
				}
				setChecking(false);
				return;
			}
			if (!cancelled) {
				setHasSession(false);
				setChecking(false);
			}
		}
		init();
		const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
			if (cancelled) return;
			if (event === "PASSWORD_RECOVERY" && session) {
				setHasSession(true);
				setAuthError("");
				setChecking(false);
				cleanResetUrl();
			}
		});
		return () => {
			cancelled = true;
			listener.subscription.unsubscribe();
		};
	}, []);
	const checks = getPasswordChecks(newPass);
	const strengthCount = [
		checks.length,
		checks.upper,
		checks.lower,
		checks.number,
		checks.special
	].filter(Boolean).length;
	const passwordsMismatch = confirmPass.length > 0 && newPass !== confirmPass;
	const strengthLabel = newPass.length === 0 ? "" : strengthCount <= 2 ? "Weak" : strengthCount === 3 ? "Fair" : strengthCount === 4 ? "Good" : "Strong";
	const strengthColor = strengthCount <= 2 ? "bg-[#DC2626]" : strengthCount === 3 ? "bg-[#F59E0B]" : strengthCount === 4 ? "bg-[#2563EB]" : "bg-[#16A34A]";
	const saveNewPassword = async () => {
		setFormError("");
		if (!newPass) {
			setFormError("Enter a new password.");
			return;
		}
		if (!checks.length) {
			setFormError("Password must be at least 8 characters.");
			return;
		}
		if (strengthCount < 3) {
			setFormError("Use at least 3 of: uppercase, lowercase, number, symbol — plus 8+ characters.");
			return;
		}
		if (!confirmPass) {
			setFormError("Confirm your new password.");
			return;
		}
		if (newPass !== confirmPass) {
			setFormError("Passwords do not match.");
			return;
		}
		const { data: { session } } = await supabase.auth.getSession();
		if (!session && !hasSession) {
			setAuthError("Your reset link expired while you were typing. Request a fresh link below.");
			setHasSession(false);
			return;
		}
		setLoading(true);
		const { error } = await supabase.auth.updateUser({ password: newPass });
		setLoading(false);
		if (error) {
			const msg = error.message.toLowerCase();
			if (msg.includes("session missing") || msg.includes("expired") || msg.includes("invalid") || msg.includes("not authenticated") || msg.includes("jwt")) {
				setAuthError("Your reset link expired. Request a fresh link below.");
				setHasSession(false);
			} else if (msg.includes("same password") || msg.includes("should be different")) setFormError("Choose a password different from your old one.");
			else setFormError(error.message);
			return;
		}
		setDone(true);
		setRedirectCountdown(5);
		try {
			await supabase.auth.signOut();
		} catch {}
	};
	const handleRequestNewLink = async (e) => {
		e.preventDefault();
		setResendError("");
		setResendNotice("");
		const email = resendEmail.trim().toLowerCase();
		if (!email) {
			setResendError("Enter your email address.");
			return;
		}
		if (!isValidEmail(email)) {
			setResendError("Enter a valid email address.");
			return;
		}
		if (resendCooldown > 0) return;
		setResending(true);
		const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
		setResending(false);
		if (error) setResendError(error.message);
		else {
			setResendNotice(`A fresh password reset link has been sent to ${email}. Check your inbox and spam folder — it expires quickly.`);
			setResendCooldown(60);
		}
	};
	if (checking) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-sm border border-[#FEF3C7]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin text-[#0D5C5B]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-bold text-[#0D5C5B] text-sm",
				children: "Verifying security token..."
			})]
		})
	});
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-4 shadow-xl border border-[#FEF3C7]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-14 h-14 bg-[#DBEAFE] text-[#2563EB] rounded-2xl mx-auto flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-7 h-7" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[#2563EB] text-2xl font-black",
					children: "Password Updated!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#64748B] leading-relaxed",
					children: "Your old password has been invalidated. You can now access your account with your new password."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/auth",
					className: "block w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition shadow-md",
					children: "Login to Portal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-[#94A3B8]",
					children: [
						"Redirecting to login in ",
						redirectCountdown,
						"s..."
					]
				})
			]
		})
	});
	if (!hasSession) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-5 shadow-xl border border-[#FEF3C7]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 bg-[#FEF2F2] text-[#DC2626] rounded-2xl mx-auto flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-[#DC2626] text-xl font-black",
						children: "Reset Link Expired or Invalid"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#64748B] leading-relaxed",
						children: authError || "Security links expire quickly to protect your account. Enter your email below to receive a fresh password reset link."
					})]
				}),
				resendNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] p-4 rounded-2xl text-xs font-semibold leading-relaxed",
					children: resendNotice
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleRequestNewLink,
					className: "space-y-3 pt-2 text-left",
					noValidate: true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "resend-email",
								className: "block text-[11px] font-bold text-[#475569] uppercase mb-1",
								children: "Registered Email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "resend-email",
									type: "email",
									autoComplete: "email",
									value: resendEmail,
									onChange: (e) => {
										setResendEmail(e.target.value);
										setResendError("");
									},
									placeholder: "Enter your registered email",
									className: "w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
								})]
							}),
							resendError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#DC2626] font-medium mt-1.5",
								children: resendError
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: resending || resendCooldown > 0,
							className: "w-full py-3 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50",
							children: [resending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), resending ? "Sending Link..." : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Request New Reset Link"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-[#94A3B8] text-center",
							children: "If that email has an account, a link is on its way. Check spam if you do not see it."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 border-t border-[#F1F5F9]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/auth",
						className: "text-xs font-bold text-[#0D5C5B] hover:underline flex items-center justify-center gap-1",
						children: ["Return to Portal Login ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
					})
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#FEF9EC] flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white p-8 rounded-3xl max-w-md w-full space-y-5 shadow-xl border border-[#FEF3C7]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 bg-[#DBEAFE] text-[#0D5C5B] rounded-xl flex items-center justify-center mb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-black text-[#0D5C5B]",
							children: "Set New Password"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#64748B]",
							children: "After saving, your old password stops working across all modules."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-2 py-1.5 w-fit",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), " Verified reset link — session active"]
						})
					]
				}),
				formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] p-3 rounded-xl text-xs font-semibold",
					children: formError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "new-password",
								className: "block text-[11px] font-bold text-[#475569] uppercase mb-1",
								children: "New Password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "new-password",
										type: showNew ? "text" : "password",
										autoComplete: "new-password",
										value: newPass,
										onChange: (e) => {
											setNewPass(e.target.value);
											setFormError("");
										},
										placeholder: "Enter new password (min. 8 chars)",
										className: "w-full pl-10 pr-11 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": showNew ? "Hide password" : "Show password",
										onClick: () => setShowNew((v) => !v),
										className: "absolute right-3 top-3 text-[#94A3B8] hover:text-[#0D5C5B]",
										children: showNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
									})
								]
							}),
							newPass.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-1",
									children: [
										0,
										1,
										2,
										3,
										4
									].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-1.5 flex-1 rounded-full ${i < strengthCount ? strengthColor : "bg-[#E2E8F0]"}` }, i))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-bold text-[#475569] mt-1",
									children: ["Strength: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#0F172A]",
										children: strengthLabel
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-1 text-[11px] font-medium",
								children: [
									["8+ characters", checks.length],
									["Uppercase letter", checks.upper],
									["Lowercase letter", checks.lower],
									["Number", checks.number],
									["Symbol (e.g. ! @ #)", checks.special]
								].map(([label, ok]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: `flex items-center gap-1.5 ${ok ? "text-[#15803D]" : "text-[#94A3B8]"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }),
										" ",
										label
									]
								}, label))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "confirm-password",
								className: "block text-[11px] font-bold text-[#475569] uppercase mb-1",
								children: "Confirm Password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "confirm-password",
										type: showConfirm ? "text" : "password",
										autoComplete: "new-password",
										value: confirmPass,
										onChange: (e) => {
											setConfirmPass(e.target.value);
											setFormError("");
										},
										placeholder: "Re-enter password to confirm",
										className: "w-full pl-10 pr-11 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium focus:outline-none focus:border-[#0D5C5B] text-[#0F172A]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": showConfirm ? "Hide confirm password" : "Show confirm password",
										onClick: () => setShowConfirm((v) => !v),
										className: "absolute right-3 top-3 text-[#94A3B8] hover:text-[#0D5C5B]",
										children: showConfirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
									})
								]
							}),
							passwordsMismatch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#DC2626] font-medium mt-1.5",
								children: "Passwords do not match."
							}),
							!passwordsMismatch && confirmPass.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#15803D] font-medium mt-1.5",
								children: "Passwords match."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: saveNewPassword,
							disabled: loading,
							className: "w-full py-3.5 bg-[#0D5C5B] text-white rounded-xl text-xs font-bold hover:bg-[#0056D2] transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2",
							children: [loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), loading ? "Saving Password..." : "Save New Password"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-[#94A3B8] text-center",
							children: "You will be signed out and asked to log in with your new password."
						})
					]
				})
			]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };
