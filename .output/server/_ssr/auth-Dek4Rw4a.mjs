import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth, n as ROLE_LABEL, r as homeForRole } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { D as Stethoscope, Nt as LockKeyhole, Pt as LoaderCircle, Zn as Building2, d as Users, hn as EyeOff, in as FlaskConical, kt as Mail, mn as Eye, st as Pill, tn as HeartPulse, yr as Apple } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as friendlyAuthError } from "./auth-errors-DcHdZtSB.mjs";
import { a as useHospital, n as JOB_ROLE_LABEL } from "./use-hospital-BZOZAwVE.mjs";
import { t as WORKSTATION_FOR_JOB } from "./hospital-staff.functions-DxYRMEAK.mjs";
import { n as submitSupportMessage } from "./support.functions-CyUhaq_v.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-Dek4Rw4a.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		redirect_uri: opts?.redirect_uri,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
var PORTALS = [
	{
		key: "patient",
		title: "Patient / Enrollee Login",
		blurb: "View your health benefits",
		icon: HeartPulse,
		tone: "from-blue-600 to-[#0056D2]",
		defaultRole: "patient"
	},
	{
		key: "doctor",
		title: "Doctor Login",
		blurb: "Run consultations",
		icon: Stethoscope,
		tone: "from-sky-500 to-sky-700",
		defaultRole: "doctor"
	},
	{
		key: "nurse",
		title: "Nurse Login",
		blurb: "Take patient vitals",
		icon: Users,
		tone: "from-rose-500 to-rose-700",
		defaultRole: "nurse"
	},
	{
		key: "hospital",
		title: "Hospital Staff Login",
		blurb: "Reception, records, billing",
		icon: Building2,
		tone: "from-blue-500 to-blue-800",
		defaultRole: "hospital_admin"
	},
	{
		key: "hmo",
		title: "HMO Login",
		blurb: "Adjudicate claims",
		icon: Building2,
		tone: "from-blue-600 to-[#0056D2]",
		defaultRole: "hmo_admin"
	},
	{
		key: "pharmacy",
		title: "Pharmacy Login",
		blurb: "Fulfil e-prescriptions",
		icon: Pill,
		tone: "from-amber-500 to-amber-700",
		defaultRole: "pharmacy_admin"
	},
	{
		key: "radiology",
		title: "Radiology Login",
		blurb: "Receive radiology orders",
		icon: FlaskConical,
		tone: "from-blue-500 to-[#0056D2]",
		defaultRole: "radiology_admin"
	},
	{
		key: "it",
		title: "IT Support Login",
		blurb: "Monitor system health",
		icon: Building2,
		tone: "from-slate-600 to-slate-800",
		defaultRole: "it_admin"
	},
	{
		key: "lab",
		title: "Laboratory Login",
		blurb: "Receive lab orders",
		icon: FlaskConical,
		tone: "from-indigo-500 to-indigo-700",
		defaultRole: "lab_admin"
	}
];
var SAFE_WORKSTATION = {
	hospital_admin: "/dashboard",
	doctor: "/dashboard",
	nurse: "/dashboard",
	front_desk: "/dashboard",
	receptionist: "/dashboard",
	records: "/dashboard",
	records_officer: "/dashboard",
	cashier: "/dashboard",
	billing: "/dashboard",
	biller: "/dashboard",
	billing_officer: "/dashboard",
	accountant: "/dashboard",
	nhis_front_desk: "/dashboard",
	nhis_billing_officer: "/dashboard",
	hmo_officer: "/dashboard",
	hmo: "/dashboard",
	lab: "/dashboard",
	lab_scientist: "/dashboard",
	radiographer: "/dashboard",
	radiology: "/dashboard",
	pharmacy: "/dashboard",
	pharmacist: "/dashboard",
	it: "/dashboard",
	it_staff: "/dashboard"
};
var BAD_ROUTES = [
	"/hospital-admin-dashboard",
	"/hospital-nhis-dashboard",
	"/hospital-front-desk",
	"/hospital-billing",
	"/hospital-dashboard",
	"/lab-dashboard",
	"/pharmacy-dashboard",
	"/hmo-dashboard",
	"/hospital-reception-dashboard",
	"/hospital-billing",
	"/hospital-accounts-dashboard",
	"/hospital-it-dashboard",
	"/hospital-diagnostics-dashboard",
	"/hospital-radiology-dashboard",
	"/hospital-pharmacy-dashboard",
	"/hospital-lab-dashboard",
	"/hospital-doctor-dashboard",
	"/hospital-doctor"
];
function safeHome(role, fallback) {
	const key = role?.toLowerCase() || "";
	if (SAFE_WORKSTATION[key]) return SAFE_WORKSTATION[key];
	if (SAFE_WORKSTATION[role]) return SAFE_WORKSTATION[role];
	try {
		const h = homeForRole(role);
		if (!h || BAD_ROUTES.includes(h)) return fallback;
		return h;
	} catch {
		return fallback;
	}
}
function AuthPage() {
	const nav = useNavigate();
	const { session, loading, roles, primaryRole } = useAuth();
	const hospital = useHospital();
	const [portal, setPortal] = (0, import_react.useState)(PORTALS[0]);
	const [mode, setMode] = (0, import_react.useState)("signin");
	(0, import_react.useEffect)(() => {
		if (loading || !session) return;
		if (hospital.loading) return;
		if (hospital.hospital && hospital.jobRole && primaryRole !== "platform_admin") {
			const job = hospital.jobRole.toLowerCase();
			const safeTarget = WORKSTATION_FOR_JOB[hospital.jobRole] ?? WORKSTATION_FOR_JOB[job] ?? "/dashboard";
			toast.success(`Welcome ${JOB_ROLE_LABEL[hospital.jobRole] ?? hospital.jobRole} at ${hospital.hospital.name}`);
			nav({
				to: safeTarget,
				replace: true
			});
			return;
		}
		if (roles.length === 0) return;
		const dest = safeHome(primaryRole ?? "", "/dashboard");
		nav({
			to: dest,
			replace: true
		});
	}, [
		loading,
		session,
		roles,
		primaryRole,
		nav,
		hospital.loading,
		hospital.hospital,
		hospital.jobRole
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "login-split",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "login-photo",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/login-team.jpg",
					alt: "team",
					className: "absolute inset-0 w-full h-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "login-photo-overlay" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "login-photo-brand",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: dcoramed_logo_default,
						alt: "logo"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "D-CORAMED" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "login-photo-copy",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "TRUSTED CARE" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your health is our priority" })]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "login-form-side",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "login-topbar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "login-brand",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: dcoramed_logo_default,
							alt: "logo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "D-CORAMED" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							children: "Contact"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/faq",
							children: "Help"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							onClick: () => setMode("signin"),
							children: "Login"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "login-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: mode === "signin" ? "Welcome back" : "Create account" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5 mt-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Your role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: portal.key,
								onValueChange: (key) => {
									if (key === "admin") {
										nav({ to: "/admin-login" });
										return;
									}
									const chosen = PORTALS.find((p) => p.key === key);
									if (chosen) {
										setPortal(chosen);
										setMode("signin");
									}
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [PORTALS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: p.key,
									children: p.title.replace(" Login", "")
								}, p.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "admin",
									children: "Platform administrator"
								})] })]
							})]
						}),
						mode === "signin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInForm, {}) : portal.key === "hospital" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalRequestForm, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignUpForm, {
							defaultRole: portal.defaultRole,
							portal: portal.key
						}, portal.key),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							className: "w-full mt-3 font-semibold",
							onClick: () => setMode(mode === "signin" ? "signup" : "signin"),
							children: mode === "signin" ? "Create account" : "Already have an account? Log in"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "login-footer",
					children: [
						"© ",
						(/* @__PURE__ */ new Date()).getFullYear(),
						" D-Coramed"
					]
				})
			]
		})]
	});
}
function SignInForm() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [googleBusy, setGoogleBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signInWithPassword({
			email: email.trim(),
			password
		});
		setBusy(false);
		if (error) return toast.error(friendlyAuthError(error.message));
		toast.success("Welcome back.");
	}
	async function google() {
		setGoogleBusy(true);
		const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
		if (result.error) {
			setGoogleBusy(false);
			toast.error(friendlyAuthError(result.error.message));
			return;
		}
		if (result.redirected) return;
		toast.success("Signed in with Google.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "login-input-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { "aria-hidden": "true" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "login-input-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { "aria-hidden": "true" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: showPassword ? "text" : "password",
							required: true,
							value: password,
							onChange: (e) => setPassword(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setShowPassword(!showPassword),
							children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full",
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Login"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					onClick: google,
					disabled: googleBusy,
					children: [googleBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "G" }), "Google"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					disabled: true,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Apple, { className: "h-4 w-4" }), "Apple"]
				})]
			})
		]
	});
}
function SignUpForm({ defaultRole, portal }) {
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)(defaultRole);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.signUp({
			email: email.trim(),
			password,
			options: {
				emailRedirectTo: `${window.location.origin}/auth`,
				data: {
					full_name: fullName,
					phone,
					requested_role: role
				}
			}
		});
		setBusy(false);
		if (error) return toast.error(friendlyAuthError(error.message));
		toast.success(`${ROLE_LABEL[role]} account created`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4 mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Full name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				required: true,
				value: fullName,
				onChange: (e) => setFullName(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "email",
				required: true,
				value: email,
				onChange: (e) => setEmail(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: phone,
				onChange: (e) => setPhone(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "password",
				required: true,
				value: password,
				onChange: (e) => setPassword(e.target.value)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full",
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Create account"]
			})
		]
	});
}
var HOSPITAL_CONSENT = "I agree that D-Coramed may store these details";
function HospitalRequestForm() {
	const send = useServerFn(submitSupportMessage);
	const [f, setF] = (0, import_react.useState)({
		hospital: "",
		contact: "",
		email: "",
		phone: "",
		address: "",
		note: ""
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const set = (k) => (e) => setF((s) => ({
		...s,
		[k]: e.target.value
	}));
	const submit = async (e) => {
		e.preventDefault();
		setBusy(true);
		try {
			await send({ data: {
				fullName: f.contact,
				email: f.email,
				phone: f.phone,
				topic: "provider_onboarding",
				message: `Hospital: ${f.hospital}`,
				consent: true,
				consentText: HOSPITAL_CONSENT,
				sourcePath: "/auth#hospital-request"
			} });
			setDone(true);
		} catch (err) {
			toast.error(err?.message ?? "Error");
		} finally {
			setBusy(false);
		}
	};
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 p-5 border rounded-xl bg-muted/40",
		children: ["Request sent to ", f.email]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "mt-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Hospital name *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: f.hospital,
				onChange: set("hospital")
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Contact person *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: f.contact,
				onChange: set("contact")
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "email",
					value: f.email,
					onChange: set("email")
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: f.phone,
					onChange: set("phone")
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				className: "w-full",
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Send request"]
			})
		]
	});
}
//#endregion
export { AuthPage as component };
