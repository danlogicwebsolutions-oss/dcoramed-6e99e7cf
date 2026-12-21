import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { n as ensureValidSession, r as hardSignOut, s as trackAuth } from "./session-guard-C1wSKLgt.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { Kt as KeyRound, L as ShieldCheck, Mt as Lock, Pt as LoaderCircle, hr as ArrowLeft, rt as QrCode } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as PortalBackdrop } from "./portal-backdrop-DrgpOGHV.mjs";
import { t as friendlyAuthError } from "./auth-errors-DcHdZtSB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-login-Ddc3rQnX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Removes every enrolled TOTP factor for the signed-in owner account so the
* next console sign-in issues a fresh QR code to scan.
*/
var resetMyAuthenticator = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("64b5d640000db441aa39b02121d49769a715c390f9fa82bcf97135cbbcfdb11e"));
var ADMIN_EMAIL = "enemari2023@gmail.com";
/**
* Returns the strongest assurance the current session can reach.
* `next === "aal2"` means a verified TOTP factor exists and the session must
* complete a challenge before it counts as fully authenticated.
*/
async function readAal() {
	if ((await ensureValidSession()).status !== "authenticated") throw new Error("SESSION_EXPIRED");
	const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
	if (error) throw error;
	return {
		current: data?.currentLevel ?? null,
		next: data?.nextLevel ?? null
	};
}
function AdminLogin() {
	const nav = useNavigate();
	const { session, roles, loading } = useAuth();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [step, setStep] = (0, import_react.useState)("password");
	const [code, setCode] = (0, import_react.useState)("");
	const [factorId, setFactorId] = (0, import_react.useState)(null);
	const [enrollQr, setEnrollQr] = (0, import_react.useState)(null);
	const [enrollSecret, setEnrollSecret] = (0, import_react.useState)(null);
	const mfaFlowRunning = (0, import_react.useRef)(false);
	/**
	* Second factor is mandatory for the console. If the owner account has a
	* verified TOTP factor we challenge it; if it has none we force enrolment
	* before the session is allowed anywhere near /admin.
	*/
	async function requireSecondFactor() {
		if (mfaFlowRunning.current) return false;
		mfaFlowRunning.current = true;
		try {
			const aal = await readAal();
			trackAuth({
				event: "mfa_start",
				outcome: aal.current ?? "unknown",
				detail: `next:${aal.next ?? "none"}`
			});
			if (aal.current === "aal2") return true;
			const { data: existing, error: listError } = await supabase.auth.mfa.listFactors();
			if (listError) throw listError;
			const verifiedTotp = existing?.totp?.find((factor) => factor.status === "verified");
			if (aal.next === "aal2" && verifiedTotp) {
				setFactorId(verifiedTotp.id);
				setStep("verify");
				return false;
			}
			for (const factor of existing?.all ?? []) if (factor.status !== "verified") {
				const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
				if (removeError && !/not found/i.test(removeError.message)) throw removeError;
			}
			const { data, error } = await supabase.auth.mfa.enroll({
				factorType: "totp",
				friendlyName: `D-Coramed console ${crypto.randomUUID()}`
			});
			if (error || !data) throw error ?? /* @__PURE__ */ new Error("Could not start two-factor setup.");
			setFactorId(data.id);
			setEnrollQr(data.totp.qr_code);
			setEnrollSecret(data.totp.secret);
			setStep("enroll");
			trackAuth({
				event: "mfa_enroll_issued",
				outcome: "qr_issued"
			});
			return false;
		} catch (error) {
			const message = error instanceof Error ? error.message : "Could not start two-factor setup.";
			if (message === "SESSION_EXPIRED" || /missing sub|invalid claim|bad_jwt|session/i.test(message)) {
				await hardSignOut("/admin-login", "session-expired");
				return false;
			}
			toast.error(friendlyAuthError(message));
			return false;
		} finally {
			mfaFlowRunning.current = false;
		}
	}
	async function submitCode(e) {
		e.preventDefault();
		if (!factorId) return;
		const clean = code.replace(/\D/g, "");
		if (clean.length !== 6) return toast.error("Enter the 6-digit code from your authenticator app.");
		setBusy(true);
		const sessionCheck = await ensureValidSession();
		if (sessionCheck.status !== "authenticated") {
			setBusy(false);
			await hardSignOut("/admin-login", "session-expired");
			return;
		}
		const { error } = await supabase.auth.mfa.challengeAndVerify({
			factorId,
			code: clean
		});
		setBusy(false);
		if (error) {
			setCode("");
			trackAuth({
				event: "mfa_verify_failed",
				outcome: "invalid_code"
			});
			if (/missing sub|invalid claim|bad_jwt|session/i.test(error.message)) {
				await hardSignOut("/admin-login", "session-expired");
				return;
			}
			return toast.error(error.message.includes("Invalid") ? "That code is not valid. Try the next one." : error.message);
		}
		toast.success(step === "enroll" ? "Two-factor authentication enabled." : "Identity verified.");
		trackAuth({
			event: "mfa_verify_ok",
			outcome: step,
			userId: sessionCheck.userId,
			hasSub: true,
			subjectMatches: true
		});
		setStep("password");
		setCode("");
		nav({
			to: "/admin",
			replace: true
		});
	}
	async function cancelMfa() {
		mfaFlowRunning.current = true;
		trackAuth({
			event: "mfa_cancel",
			outcome: step
		});
		await hardSignOut("/admin-login");
	}
	/** Wipes the enrolled factor so a brand-new QR code is issued to scan. */
	async function resetAuthenticator() {
		setBusy(true);
		try {
			await resetMyAuthenticator();
			setFactorId(null);
			setEnrollQr(null);
			setEnrollSecret(null);
			setCode("");
			setStep("password");
			mfaFlowRunning.current = false;
			toast.success("Authenticator reset — a new QR code is being issued.");
			if (await requireSecondFactor()) nav({
				to: "/admin",
				replace: true
			});
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not reset the authenticator.");
		} finally {
			setBusy(false);
		}
	}
	(0, import_react.useEffect)(() => {
		if (loading || !session) return;
		if ((session.user.email ?? "").toLowerCase() !== ADMIN_EMAIL) {
			mfaFlowRunning.current = true;
			hardSignOut("/admin-login").then(() => {
				toast.error("Signed out — only the D-Coramed owner account can use the admin console.");
			});
			return;
		}
		if (!roles.includes("platform_admin")) return;
		if (step !== "password") return;
		(async () => {
			if (await requireSecondFactor()) nav({
				to: "/admin",
				replace: true
			});
		})();
	}, [
		loading,
		session,
		roles,
		nav,
		step
	]);
	async function submit(e) {
		e.preventDefault();
		const entered = email.trim().toLowerCase();
		if (entered !== ADMIN_EMAIL) return toast.error("This email is not authorised for the D-Coramed command console.");
		setBusy(true);
		const { data, error } = await supabase.auth.signInWithPassword({
			email: entered,
			password
		});
		if (error || !data.user) {
			setBusy(false);
			return toast.error(friendlyAuthError(error?.message ?? "Sign in failed"));
		}
		const { data: adminRow } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id).eq("role", "platform_admin").maybeSingle();
		setBusy(false);
		if (!adminRow) {
			await supabase.auth.signOut();
			return toast.error("This account does not have platform administrator access.");
		}
		toast.success("Password accepted — verifying second factor.");
	}
	async function forgot() {
		if (!email.trim()) return toast.error("Enter your admin email above first.");
		const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
		if (error) return toast.error(friendlyAuthError(error.message));
		toast.success("Password reset link sent.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0a1120] text-slate-100 relative overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalBackdrop, { portal: "admin" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.16),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(26,54,93,0.6),transparent_60%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative z-10 mx-auto max-w-5xl px-4 pt-8 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: dcoramed_logo_default,
						alt: "",
						className: "h-9 w-9"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "leading-tight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold tracking-wide",
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase tracking-[0.3em] text-blue-500/80",
							children: "Command Console"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/auth",
					className: "text-xs text-slate-400 hover:text-slate-200 inline-flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3 w-3" }), " Standard portals"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "relative z-10 mx-auto max-w-md px-4 py-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-white/10 bg-black/50 backdrop-blur-md p-8 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 mb-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-11 w-11 rounded-full bg-gradient-to-br from-blue-600 to-[#0056D2] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-white" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-semibold text-white text-lg",
								children: "Platform administrator"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-slate-400",
								children: "Restricted access · all actions are audited"
							})] })]
						}),
						step !== "password" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submitCode,
							className: "space-y-4",
							children: [
								step === "enroll" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-2 text-xs text-slate-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4 mt-0.5 text-blue-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Scan this code with Google Authenticator, 1Password or Authy, then enter the 6-digit code it shows. Two-factor authentication is required for console access." })]
										}),
										enrollQr && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: enrollQr,
											alt: "Two-factor authentication setup QR code",
											className: "mx-auto h-44 w-44 rounded-lg bg-white p-2"
										}),
										enrollSecret && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-center text-[11px] text-slate-400 break-all",
											children: [
												"Can't scan? Enter this key manually:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-blue-200",
													children: enrollSecret
												})
											]
										})
									]
								}),
								step === "verify" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-300 flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-4 w-4 mt-0.5 text-blue-500 shrink-0" }), "Enter the current 6-digit code from your authenticator app to finish signing in."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "admin-otp",
										className: "text-slate-300",
										children: "Authentication code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "admin-otp",
										inputMode: "numeric",
										autoComplete: "one-time-code",
										pattern: "[0-9]*",
										maxLength: 6,
										required: true,
										autoFocus: true,
										value: code,
										onChange: (e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
										className: "bg-white text-slate-900 tracking-[0.5em] text-center text-lg"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: busy,
									className: "w-full bg-[#00A69C] hover:bg-[#00857D] text-white font-semibold",
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 mr-2" }), step === "enroll" ? "Enable two-factor" : "Verify and continue"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: cancelMfa,
									className: "text-xs text-slate-400 hover:text-slate-200 underline w-full text-center",
									children: "Cancel and sign out"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: resetAuthenticator,
									disabled: busy,
									className: "text-xs text-blue-200 hover:text-blue-100 underline w-full text-center",
									children: "Lost your authenticator? Scan a new QR code"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submit,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "admin-email",
										className: "text-slate-300",
										children: "Admin email"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "admin-email",
										type: "email",
										autoComplete: "email",
										required: true,
										value: email,
										onChange: (e) => setEmail(e.target.value),
										className: "bg-white text-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "admin-pw",
										className: "text-slate-300",
										children: "Password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "admin-pw",
										type: "password",
										autoComplete: "current-password",
										required: true,
										value: password,
										onChange: (e) => setPassword(e.target.value),
										className: "bg-white text-slate-900"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: busy,
									className: "w-full bg-blue-600 hover:bg-blue-500 text-slate-950 font-semibold",
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 mr-2" }), " Sign in to console"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: forgot,
									className: "text-xs text-slate-400 hover:text-slate-200 underline w-full text-center",
									children: "Forgot password?"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-500 text-center mt-6",
							children: "Administrator accounts are provisioned by D-Coramed only. Unauthorised access attempts are logged."
						})
					]
				})
			})
		]
	});
}
//#endregion
export { AdminLogin as component };
