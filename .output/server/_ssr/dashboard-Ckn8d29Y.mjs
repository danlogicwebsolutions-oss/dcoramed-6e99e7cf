import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth, n as ROLE_LABEL } from "./use-auth-Bhzgy-hn.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { A as Sparkles, Ct as MessageSquare, D as Stethoscope, E as Store, In as CircleAlert, K as Scissors, L as ShieldCheck, P as Shirt, Pn as CircleCheck, Pt as LoaderCircle, Ut as Landmark, Wn as ChartColumn, Zn as Building2, b as TriangleAlert, bt as Microscope, c as Video, d as Users, dn as FileCheckCorner, en as Heart, fn as Factory, g as UserCog, ht as Package, in as FlaskConical, jn as Circle, kn as ClipboardList, mr as ArrowRight, mt as Paintbrush, nn as Gauge, on as FileText, q as Scan, qn as CalendarDays, r as Wrench, s as Wallet, sr as BedDouble, st as Pill, tn as HeartPulse, u as Utensils, ur as Baby, vn as Droplets, vt as Monitor, xr as Activity, y as Truck } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as PaymentAlertBanner } from "./payment-alert-banner-OtM5G7zt.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { t as ProfileAvatar } from "./profile-avatar-BhgM5fYu.mjs";
import { n as resolveBankAccount, t as listNigerianBanks } from "./bank.functions-DvRxy-FS.mjs";
import { t as useHospitalAccount } from "./use-hospital-account-COKcfBXm.mjs";
import { n as Root, t as Indicator } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-Ckn8d29Y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var payoutSchema = objectType({
	business_name: stringType().trim().min(2, "Enter the account holder / practice name").max(120),
	bank_code: stringType().trim().min(2, "Select your bank").max(10),
	bank_name: stringType().trim().max(120).optional(),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
});
/**
* Authenticated payout setup for an existing provider record.
* Verifies the caller owns the provider row, verifies the NUBAN with Paystack,
* creates (or refreshes) the split subaccount, and writes the resulting
* ACCT_ code with the service role — providers may not self-write payout
* columns directly.
*/
var saveProviderPayoutDetails = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => payoutSchema.parse(data)).handler(createSsrRpc("1a8e1535c6528ee61fc5b6baff5e4322c67671be105c621c8bb22927b1d2cc16"));
/**
* Provider-side payout health check: confirms the stored subaccount still
* resolves on the live Paystack account. An orphaned code is cleared so the
* provider is forced back through payout setup rather than failing checkout.
*/
var verifyMyPayoutAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("2c75cfbc0ed70033799f4712ea176cca6620d5bbcf8732b993c8ced79e0cbd3d"));
var NUBAN_BANKS = [
	{
		code: "044",
		name: "Access Bank"
	},
	{
		code: "058",
		name: "Guaranty Trust Bank (GTB)"
	},
	{
		code: "057",
		name: "Zenith Bank"
	},
	{
		code: "011",
		name: "First Bank of Nigeria"
	},
	{
		code: "033",
		name: "United Bank for Africa (UBA)"
	},
	{
		code: "070",
		name: "Fidelity Bank"
	},
	{
		code: "232",
		name: "Sterling Bank"
	},
	{
		code: "032",
		name: "Union Bank"
	},
	{
		code: "221",
		name: "Stanbic IBTC"
	},
	{
		code: "215",
		name: "Unity Bank"
	},
	{
		code: "076",
		name: "Polaris Bank"
	},
	{
		code: "214",
		name: "First City Monument Bank (FCMB)"
	},
	{
		code: "035",
		name: "Wema Bank"
	},
	{
		code: "50211",
		name: "Kuda Microfinance Bank"
	},
	{
		code: "999992",
		name: "Opay Digital Services"
	},
	{
		code: "999991",
		name: "PalmPay"
	},
	{
		code: "50515",
		name: "Moniepoint MFB"
	}
];
var schema = objectType({
	business_name: stringType().trim().min(2, "Enter the account holder or practice name").max(120, "Keep this under 120 characters"),
	bank_code: stringType().trim().min(2, "Select your bank"),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
});
function PayoutForm({ approvalStatus, onSaved }) {
	const save = useServerFn(saveProviderPayoutDetails);
	const loadBanks = useServerFn(listNigerianBanks);
	const resolveAccount = useServerFn(resolveBankAccount);
	const [banks, setBanks] = (0, import_react.useState)(NUBAN_BANKS);
	const [accountName, setAccountName] = (0, import_react.useState)(null);
	const [resolving, setResolving] = (0, import_react.useState)(false);
	const [values, setValues] = (0, import_react.useState)({
		business_name: "",
		bank_code: "",
		account_number: ""
	});
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		loadBanks().then((list) => {
			if (!cancelled && Array.isArray(list) && list.length) setBanks(list);
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setAccountName(null);
		if (!values.bank_code || !/^\d{10}$/u.test(values.account_number)) return;
		let cancelled = false;
		setResolving(true);
		resolveAccount({ data: {
			bank_code: values.bank_code,
			account_number: values.account_number
		} }).then((r) => {
			if (cancelled) return;
			setAccountName(r.accountName);
			setErrors((prev) => ({
				...prev,
				account_number: void 0
			}));
			setValues((prev) => prev.business_name ? prev : {
				...prev,
				business_name: r.accountName
			});
		}).catch((err) => {
			if (!cancelled) setErrors((prev) => ({
				...prev,
				account_number: err?.message ?? "We couldn't verify that account number."
			}));
		}).finally(() => {
			if (!cancelled) setResolving(false);
		});
		return () => {
			cancelled = true;
		};
	}, [values.bank_code, values.account_number]);
	const rejected = approvalStatus === "rejected";
	const pending = approvalStatus !== "active" && !rejected;
	async function submit(e) {
		e.preventDefault();
		setErrors({});
		const parsed = schema.safeParse(values);
		if (!parsed.success) {
			const next = {};
			for (const issue of parsed.error.issues) next[issue.path[0]] = issue.message;
			setErrors(next);
			return;
		}
		if (rejected) {
			setErrors({ form: "Your provider application was rejected, so payout details cannot be saved. Contact support to appeal." });
			return;
		}
		setBusy(true);
		try {
			const bankName = banks.find((b) => b.code === parsed.data.bank_code)?.name;
			const res = await save({ data: {
				...parsed.data,
				bank_name: bankName
			} });
			toast.success(`Bank verified — ${res.accountName}. Your payout share is ${res.providerSharePercent}% of each consultation.`);
			onSaved?.();
		} catch (err) {
			const message = err?.message ?? "We couldn't verify that account. Check the details and try again.";
			if (/account|nuban/i.test(message)) setErrors({ account_number: message });
			else if (/bank/i.test(message)) setErrors({ bank_code: message });
			else setErrors({ form: message });
			toast.error(message);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "mt-4 space-y-4",
		noValidate: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-sm font-semibold text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-4 w-4 text-accent" }), " Payout bank details"]
			}),
			pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-muted-foreground",
				children: "You can save your bank details now. Settlements only begin once an administrator approves your credentials."
			}),
			rejected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive",
				children: "Your application was rejected. Payout details are locked until the decision is overturned — contact support."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "payout-business-name",
					children: "Account holder / practice name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "payout-business-name",
					name: "business_name",
					value: values.business_name,
					onChange: (e) => setValues({
						...values,
						business_name: e.target.value
					}),
					"aria-invalid": !!errors.business_name,
					"aria-describedby": errors.business_name ? "payout-business-name-error" : void 0,
					placeholder: "Dr. Amaka Obi Clinic"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
					id: "payout-business-name-error",
					message: errors.business_name
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "payout-bank",
					children: "Bank"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: values.bank_code,
					onValueChange: (v) => setValues({
						...values,
						bank_code: v
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "payout-bank",
						"aria-label": "Bank",
						"aria-invalid": !!errors.bank_code,
						"aria-describedby": errors.bank_code ? "payout-bank-error" : void 0,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select your bank" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: b.code,
						children: b.name
					}, b.code)) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
					id: "payout-bank-error",
					message: errors.bank_code
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "payout-account-number",
					children: "NUBAN account number"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "payout-account-number",
					name: "account_number",
					inputMode: "numeric",
					maxLength: 10,
					value: values.account_number,
					onChange: (e) => setValues({
						...values,
						account_number: e.target.value.replace(/\D/gu, "").slice(0, 10)
					}),
					"aria-invalid": !!errors.account_number,
					"aria-describedby": errors.account_number ? "payout-account-number-error" : void 0,
					placeholder: "0123456789"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
					id: "payout-account-number-error",
					message: errors.account_number
				}),
				resolving && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-muted-foreground flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), " Checking this account with the bank…"]
				}),
				accountName && !resolving && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-accent font-medium",
					children: ["Account confirmed: ", accountName]
				})
			] }),
			errors.form && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: "text-xs text-destructive flex items-start gap-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5 mt-0.5 shrink-0" }),
					" ",
					errors.form
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				disabled: busy || rejected,
				className: "btn-gradient rounded-xl",
				children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Verifying with your bank…"] }) : "Save & verify bank account"
			})
		]
	});
}
function FieldError({ id, message }) {
	if (!message) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		id,
		role: "alert",
		className: "mt-1 text-xs text-destructive flex items-start gap-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3.5 w-3.5 mt-0.5 shrink-0" }),
			" ",
			message
		]
	});
}
function PayoutReadiness({ userId }) {
	const [p, setP] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [reloadKey, setReloadKey] = (0, import_react.useState)(0);
	const [checking, setChecking] = (0, import_react.useState)(false);
	const verifyPayout = useServerFn(verifyMyPayoutAccount);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data } = await supabase.from("providers").select("verification_status, paystack_subaccount_code, bank_name, bank_code, nuban_account_number").eq("user_id", userId).maybeSingle();
			if (!cancelled) {
				setP(data ?? null);
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [userId, reloadKey]);
	if (loading || !p) return null;
	const approved = p.verification_status === "active";
	const bankSaved = !!p.nuban_account_number && !!p.bank_code;
	const subaccountReady = !!p.paystack_subaccount_code;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "payout-readiness-title",
		className: "glass-panel rounded-2xl p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5 text-accent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "payout-readiness-title",
						className: "font-semibold text-primary",
						children: "Payout Readiness"
					}),
					approved && bankSaved && subaccountReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "bg-accent text-accent-foreground ml-auto",
						children: "Ready"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "ml-auto",
						children: "Action needed"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "space-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusRow, {
						ok: approved,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
						label: "Admin approval",
						detail: approved ? "Verified provider" : p.verification_status === "rejected" ? "Rejected — contact support" : "Pending review"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusRow, {
						ok: bankSaved,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-4 w-4" }),
						label: "Bank details",
						detail: bankSaved ? `${p.bank_name ?? p.bank_code} • ${maskAcct(p.nuban_account_number ?? "")}` : "Add NUBAN in your profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusRow, {
						ok: subaccountReady,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
						label: "Paystack subaccount",
						detail: subaccountReady ? p.paystack_subaccount_code : "Created on approval"
					})
				]
			}),
			!bankSaved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutForm, {
				approvalStatus: p.verification_status,
				onSaved: () => setReloadKey((k) => k + 1)
			}),
			bankSaved && !subaccountReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted-foreground",
				children: "Bank details saved. Re-submit them if settlement has not activated within 24 hours."
			}),
			subaccountReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-3",
				size: "sm",
				variant: "outline",
				disabled: checking,
				onClick: async () => {
					setChecking(true);
					try {
						const r = await verifyPayout({});
						(r.live ? toast.success : toast.error)(r.message);
						if (r.cleared) setReloadKey((k) => k + 1);
					} catch (e) {
						toast.error(e instanceof Error ? e.message : "Verification failed");
					} finally {
						setChecking(false);
					}
				},
				children: checking ? "Checking with Paystack…" : "Verify payout account"
			})
		]
	});
}
function StatusRow({ ok, icon, label, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-start gap-3 rounded-lg border border-border/60 p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `mt-0.5 ${ok ? "text-accent" : "text-muted-foreground"}`,
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-medium text-foreground",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground truncate",
					children: detail
				})]
			}),
			ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4 text-amber-500" })
		]
	});
}
function maskAcct(n) {
	if (n.length < 4) return "••••";
	return `••••${n.slice(-4)}`;
}
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
	ref,
	className: cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Indicator, {
		className: "h-full w-full flex-1 bg-primary transition-all",
		style: { transform: `translateX(-${100 - (value || 0)}%)` }
	})
}));
Progress.displayName = Root.displayName;
/**
* Item 19 + 20 — smart onboarding progress tracker (providers) and health
* profile completeness score (patients), driven off live records.
*/
function ProfileCompleteness({ userId, role }) {
	const [steps, setSteps] = (0, import_react.useState)(null);
	const isProvider = role === "doctor" || role === "nurse" || role === "hospital_admin" || role === "pharmacy_admin" || role === "lab_admin";
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data: profile } = await supabase.from("profiles").select("full_name, phone, avatar_url").eq("id", userId).maybeSingle();
			if (isProvider) {
				const { data: p } = await supabase.from("providers").select("id, full_name, license_document_url, nuban_account_number, paystack_subaccount_code, verification_status, license_expiry_date").eq("user_id", userId).maybeSingle();
				let slots = 0;
				if (p?.id) {
					const { count } = await supabase.from("provider_availability").select("id", {
						head: true,
						count: "exact"
					}).eq("provider_id", p.id).eq("active", true);
					slots = count ?? 0;
				}
				if (cancelled) return;
				setSteps([
					{
						label: "Personal profile completed",
						done: Boolean(profile?.full_name && profile?.phone),
						to: "/profile"
					},
					{
						label: "Professional details submitted",
						done: Boolean(p?.full_name),
						to: "/provider-onboarding"
					},
					{
						label: "Licence document uploaded",
						done: Boolean(p?.license_document_url),
						to: "/credentials"
					},
					{
						label: "Licence expiry date recorded",
						done: Boolean(p?.license_expiry_date),
						to: "/credentials"
					},
					{
						label: "Payout account verified",
						done: Boolean(p?.paystack_subaccount_code),
						to: "/provider-onboarding"
					},
					{
						label: "Admin verification approved",
						done: [
							"active",
							"approved",
							"verified"
						].includes(p?.verification_status ?? "")
					},
					{
						label: "Weekly availability published",
						done: slots > 0,
						to: "/availability"
					}
				]);
			} else {
				const [{ count: records }, { count: bookings }] = await Promise.all([supabase.from("ehr_records").select("id", {
					head: true,
					count: "exact"
				}), supabase.from("bookings").select("id", {
					head: true,
					count: "exact"
				})]);
				if (cancelled) return;
				setSteps([
					{
						label: "Name on file",
						done: Boolean(profile?.full_name),
						to: "/profile"
					},
					{
						label: "Phone number added",
						done: Boolean(profile?.phone),
						to: "/profile"
					},
					{
						label: "Profile photo added",
						done: Boolean(profile?.avatar_url),
						to: "/profile"
					},
					{
						label: "Medical history started",
						done: (records ?? 0) > 0,
						to: "/records"
					},
					{
						label: "First consultation booked",
						done: (bookings ?? 0) > 0,
						to: "/book-consult"
					}
				]);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [userId, isProvider]);
	if (!steps) return null;
	const done = steps.filter((s) => s.done).length;
	const pct = Math.round(done / steps.length * 100);
	if (pct === 100) return null;
	const next = steps.find((s) => !s.done);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-xl bg-accent/15 text-accent grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-5 w-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-primary",
						children: isProvider ? "Onboarding progress" : "Health profile completeness"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							done,
							" of ",
							steps.length,
							" completed"
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-2xl font-bold text-primary",
					children: [pct, "%"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, { value: pct }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-1.5 sm:grid-cols-2",
				children: steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-2 text-sm",
					children: [s.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-4 w-4 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: s.done ? "text-muted-foreground line-through" : "",
						children: s.label
					})]
				}, s.label))
			}),
			next?.to && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: next.to,
					children: ["Continue: ", next.label]
				})
			})
		]
	});
}
var POLICY_VERSION = "2026-01";
/**
* Item 29 + 30 — medical licence expiry reminders and terms/privacy
* acceptance tracking, surfaced on the dashboard.
*/
function ComplianceStatus({ userId, isProvider }) {
	const [expiry, setExpiry] = (0, import_react.useState)(null);
	const [accepted, setAccepted] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [hasRead, setHasRead] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const [{ data: p }, { data: a }] = await Promise.all([isProvider ? supabase.from("providers").select("license_expiry_date").eq("user_id", userId).maybeSingle() : Promise.resolve({ data: null }), supabase.from("policy_acceptances").select("id").eq("user_id", userId).eq("policy_version", POLICY_VERSION).maybeSingle()]);
			if (cancelled) return;
			setExpiry(p?.license_expiry_date ?? null);
			setAccepted(Boolean(a));
		})();
		return () => {
			cancelled = true;
		};
	}, [userId, isProvider]);
	async function accept() {
		if (!hasRead) {
			toast.info("Please open and read the Terms & Privacy Policy first.");
			return;
		}
		setBusy(true);
		const { error } = await supabase.from("policy_acceptances").insert({
			user_id: userId,
			policy_kind: "terms_and_privacy",
			policy_version: POLICY_VERSION,
			source_hint: "dashboard"
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		setAccepted(true);
		toast.success("Acceptance recorded.");
	}
	const days = expiry ? Math.ceil((new Date(expiry).getTime() - Date.now()) / 864e5) : null;
	const licenceAlert = days !== null && days <= 60;
	if (!licenceAlert && accepted !== false) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [licenceAlert && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 border border-destructive/40",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-10 w-10 rounded-xl bg-destructive/15 text-destructive grid place-items-center shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-primary",
						children: days !== null && days < 0 ? "Your practising licence has expired" : `Your practising licence expires in ${days} days`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Renew with MDCN/SMOH and upload the updated document to keep accepting bookings."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/credentials",
						children: "Update licence"
					})
				})
			]
		}), accepted === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheckCorner, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Accept the current Terms & Privacy Policy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Version ",
								"2026-01",
								". Please read them on the compliance page before accepting."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								size: "sm",
								onClick: () => setHasRead(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/privacy-and-terms-and-compliance",
									target: "_blank",
									rel: "noopener noreferrer",
									onClick: () => setHasRead(true),
									children: "Read Terms & Privacy Policy"
								})
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: accept,
					disabled: busy || !hasRead,
					title: hasRead ? void 0 : "Open the policy first",
					children: "I accept"
				})
			]
		})]
	});
}
var TONE = {
	green: {
		wrap: "from-blue-600/15 to-blue-600/5 border-blue-600/30",
		chip: "bg-blue-600/20 text-blue-600 dark:text-blue-200",
		value: "text-blue-600 dark:text-blue-200",
		bar: "bg-blue-600"
	},
	yellow: {
		wrap: "from-amber-400/20 to-amber-400/5 border-amber-400/40",
		chip: "bg-amber-400/25 text-amber-600 dark:text-amber-300",
		value: "text-amber-600 dark:text-amber-300",
		bar: "bg-amber-400"
	},
	blue: {
		wrap: "from-sky-500/15 to-sky-500/5 border-sky-500/30",
		chip: "bg-sky-500/20 text-sky-600 dark:text-sky-300",
		value: "text-sky-600 dark:text-sky-300",
		bar: "bg-sky-500"
	},
	purple: {
		wrap: "from-violet-500/15 to-violet-500/5 border-violet-500/30",
		chip: "bg-violet-500/20 text-violet-600 dark:text-violet-300",
		value: "text-violet-600 dark:text-violet-300",
		bar: "bg-violet-500"
	}
};
async function countOf(table, build = (q) => q) {
	try {
		const { count } = await build(supabase.from(table).select("id", {
			head: true,
			count: "exact"
		}));
		return count ?? 0;
	} catch {
		return 0;
	}
}
/** Colourful, role-aware key numbers shown at the top of every dashboard. */
function DashboardStats({ role, userId }) {
	const [stats, setStats] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		let cancelled = false;
		(async () => {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			let next = [];
			if (role === "platform_admin") {
				const [providers, pending, bookings, paid] = await Promise.all([
					countOf("providers"),
					countOf("providers", (q) => q.eq("verification_status", "pending")),
					countOf("bookings"),
					countOf("payments", (q) => q.eq("status", "success"))
				]);
				next = [
					{
						label: "Providers",
						value: providers,
						hint: "Registered practitioners",
						tone: "blue",
						icon: Users
					},
					{
						label: "Awaiting vetting",
						value: pending,
						hint: "In the verification queue",
						tone: "yellow",
						icon: ShieldCheck
					},
					{
						label: "Consultations",
						value: bookings,
						hint: "All time",
						tone: "green",
						icon: CalendarDays
					},
					{
						label: "Settled payments",
						value: paid,
						hint: "Successful transactions",
						tone: "purple",
						icon: Wallet
					}
				];
			} else if (role === "doctor" || role === "nurse" || role === "hospital_admin") {
				const [upcoming, requests, slots, rx] = await Promise.all([
					countOf("bookings", (q) => q.eq("provider_id", userId).gte("scheduled_at", now)),
					countOf("bookings", (q) => q.eq("provider_id", userId).eq("status", "requested")),
					countOf("provider_availability", (q) => q.eq("provider_id", userId).eq("active", true)),
					countOf("prescriptions", (q) => q.eq("provider_user_id", userId))
				]);
				next = [
					{
						label: "Upcoming consults",
						value: upcoming,
						hint: "Scheduled ahead",
						tone: "blue",
						icon: CalendarDays
					},
					{
						label: "New requests",
						value: requests,
						hint: "Waiting for your response",
						tone: "yellow",
						icon: Activity
					},
					{
						label: "Active slots",
						value: slots,
						hint: "Weekly availability",
						tone: "green",
						icon: CalendarDays
					},
					{
						label: "Prescriptions issued",
						value: rx,
						hint: "All time",
						tone: "purple",
						icon: Pill
					}
				];
			} else if (role === "pharmacy_admin") {
				const [pending, done, stock, low] = await Promise.all([
					countOf("pharmacy_orders", (q) => q.in("status", [
						"pending",
						"accepted",
						"dispatched"
					])),
					countOf("pharmacy_orders", (q) => q.eq("status", "delivered")),
					countOf("inventory_items", (q) => q.eq("owner_user_id", userId)),
					countOf("inventory_items", (q) => q.eq("owner_user_id", userId).lte("stock", 5))
				]);
				next = [
					{
						label: "Open orders",
						value: pending,
						hint: "To fulfil",
						tone: "yellow",
						icon: Pill
					},
					{
						label: "Delivered",
						value: done,
						hint: "Completed orders",
						tone: "green",
						icon: ShieldCheck
					},
					{
						label: "Inventory lines",
						value: stock,
						hint: "Items on your shelf",
						tone: "blue",
						icon: FileText
					},
					{
						label: "Low stock",
						value: low,
						hint: "At or below 5 units",
						tone: "purple",
						icon: Activity
					}
				];
			} else if (role === "lab_admin") {
				const [open, collected, done, all] = await Promise.all([
					countOf("lab_orders", (q) => q.eq("status", "ordered")),
					countOf("lab_orders", (q) => q.eq("status", "accepted")),
					countOf("lab_orders", (q) => q.eq("status", "completed")),
					countOf("lab_orders")
				]);
				next = [
					{
						label: "New orders",
						value: open,
						hint: "Awaiting acceptance",
						tone: "yellow",
						icon: FlaskConical
					},
					{
						label: "In progress",
						value: collected,
						hint: "Samples in the lab",
						tone: "blue",
						icon: Activity
					},
					{
						label: "Results published",
						value: done,
						hint: "Completed tests",
						tone: "green",
						icon: ShieldCheck
					},
					{
						label: "Total orders",
						value: all,
						hint: "All time",
						tone: "purple",
						icon: FileText
					}
				];
			} else if (role === "hmo_admin") {
				const [submitted, approved, rejected, all] = await Promise.all([
					countOf("hmo_claims", (q) => q.eq("status", "submitted")),
					countOf("hmo_claims", (q) => q.eq("status", "approved")),
					countOf("hmo_claims", (q) => q.eq("status", "rejected")),
					countOf("hmo_claims")
				]);
				next = [
					{
						label: "Pending claims",
						value: submitted,
						hint: "Awaiting adjudication",
						tone: "yellow",
						icon: FileText
					},
					{
						label: "Approved",
						value: approved,
						hint: "Cleared for payment",
						tone: "green",
						icon: ShieldCheck
					},
					{
						label: "Rejected",
						value: rejected,
						hint: "Declined claims",
						tone: "purple",
						icon: Activity
					},
					{
						label: "Total claims",
						value: all,
						hint: "All time",
						tone: "blue",
						icon: FileText
					}
				];
			} else {
				const [upcoming, past, rx, records] = await Promise.all([
					countOf("bookings", (q) => q.gte("scheduled_at", now)),
					countOf("bookings", (q) => q.lt("scheduled_at", now)),
					countOf("prescriptions", (q) => q.eq("patient_user_id", userId)),
					countOf("ehr_records")
				]);
				next = [
					{
						label: "Upcoming visits",
						value: upcoming,
						hint: "Booked consultations",
						tone: "blue",
						icon: CalendarDays
					},
					{
						label: "Past visits",
						value: past,
						hint: "Completed consultations",
						tone: "green",
						icon: ShieldCheck
					},
					{
						label: "Prescriptions",
						value: rx,
						hint: "Issued to you",
						tone: "purple",
						icon: Pill
					},
					{
						label: "Health records",
						value: records,
						hint: "In your secure file",
						tone: "yellow",
						icon: FileText
					}
				];
			}
			if (!cancelled) setStats(next);
		})();
		return () => {
			cancelled = true;
		};
	}, [role, userId]);
	const items = stats ?? [
		{
			label: "Loading",
			value: 0,
			hint: "Fetching your numbers",
			tone: "blue",
			icon: Activity
		},
		{
			label: "Loading",
			value: 0,
			hint: "Fetching your numbers",
			tone: "green",
			icon: Activity
		},
		{
			label: "Loading",
			value: 0,
			hint: "Fetching your numbers",
			tone: "yellow",
			icon: Activity
		},
		{
			label: "Loading",
			value: 0,
			hint: "Fetching your numbers",
			tone: "purple",
			icon: Activity
		}
	];
	const max = Math.max(1, ...items.map((s) => s.value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 grid-cols-2 lg:grid-cols-4",
		children: items.map((s, i) => {
			const tone = TONE[s.tone];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rounded-2xl border bg-gradient-to-br p-4 sm:p-5 shadow-soft ${tone.wrap}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold text-muted-foreground",
							children: s.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `h-8 w-8 rounded-xl grid place-items-center ${tone.chip}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `mt-2 text-3xl font-extrabold tabular-nums ${tone.value}`,
						children: stats ? s.value.toLocaleString() : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground mt-0.5",
						children: s.hint
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 h-1.5 rounded-full bg-foreground/10 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-full rounded-full ${tone.bar}`,
							style: { width: `${Math.round(s.value / max * 100)}%` }
						})
					})
				]
			}, `${s.label}-${i}`);
		})
	});
}
function DoctorOverview({ hospitalId, onSelectVisit }) {
	const { user, profile } = useAuth();
	const [visits, setVisits] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)("");
	const [vitals, setVitals] = (0, import_react.useState)([]);
	const [patientCount, setPatientCount] = (0, import_react.useState)(null);
	const [specialty, setSpecialty] = (0, import_react.useState)("Doctor");
	const [license, setLicense] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		async function load() {
			if (!user) return;
			setLoading(true);
			setError(false);
			const { data: provider } = await supabase.from("providers").select("id, specialty, mdcn_folio").eq("user_id", user.id).maybeSingle();
			if (cancelled) return;
			setSpecialty(provider?.specialty || "Doctor");
			setLicense(provider?.mdcn_folio ?? null);
			if (hospitalId) {
				const { data, error: loadError } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, created_at, chief_complaint, stage, patient:hospital_patients(full_name)").eq("hospital_id", hospitalId).eq("status", "open").in("stage", [
					"doctor",
					"review",
					"diagnostics"
				]).order("created_at");
				const { count } = await supabase.from("hospital_patients").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId);
				if (cancelled) return;
				const next = (data ?? []).map((row) => ({
					id: row.id,
					patientId: row.hospital_patient_id,
					name: row.patient?.full_name ?? "Patient",
					time: row.created_at,
					detail: row.chief_complaint ?? "Consultation",
					status: row.stage === "review" ? "Doctor review" : row.stage === "diagnostics" ? "Diagnostics" : "Waiting"
				}));
				setVisits(next);
				setSelected((current) => next.some((v) => v.id === current) ? current : next[0]?.id ?? "");
				setPatientCount(count);
				setError(Boolean(loadError));
			} else if (provider) {
				const { data, error: loadError } = await supabase.from("bookings").select("id, patient_id, scheduled_at, reason, status, patient:patients(full_name)").eq("provider_id", provider.id).order("scheduled_at", { ascending: true });
				if (cancelled) return;
				const all = data ?? [];
				const today = (/* @__PURE__ */ new Date()).toDateString();
				const next = all.filter((row) => row.scheduled_at && new Date(row.scheduled_at).toDateString() === today && row.status !== "cancelled").map((row) => ({
					id: row.id,
					patientId: row.patient_id,
					name: row.patient?.full_name ?? "Patient",
					time: row.scheduled_at,
					detail: row.reason ?? "Consultation",
					status: row.status.replaceAll("_", " ")
				}));
				setVisits(next);
				setSelected((current) => next.some((v) => v.id === current) ? current : next[0]?.id ?? "");
				setPatientCount(new Set(all.map((row) => row.patient_id)).size);
				setError(Boolean(loadError));
			}
			setLoading(false);
		}
		load();
		const channel = hospitalId ? supabase.channel(`doctor-overview-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe() : null;
		return () => {
			cancelled = true;
			if (channel) supabase.removeChannel(channel);
		};
	}, [user?.id, hospitalId]);
	(0, import_react.useEffect)(() => {
		setVitals([]);
		if (!selected) return;
		let cancelled = false;
		(hospitalId ? supabase.from("hospital_vitals").select("recorded_at, pulse_bpm, spo2_percent, systolic_bp, diastolic_bp").eq("encounter_id", selected).order("recorded_at") : supabase.from("booking_vitals").select("recorded_at, pulse_bpm, spo2_percent, systolic_bp, diastolic_bp").eq("booking_id", selected).order("recorded_at")).then(({ data }) => {
			if (!cancelled) setVitals(data ?? []);
		});
		return () => {
			cancelled = true;
		};
	}, [selected, hospitalId]);
	const latest = vitals.at(-1);
	const selectedVisit = visits.find((v) => v.id === selected);
	const name = profile?.full_name ?? "Doctor";
	const doctorName = /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "doctor-overview space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "doctor-profile-surface",
			"aria-label": "Doctor profile",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-7",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
					path: profile?.avatar_url,
					name,
					className: "h-28 w-28 text-3xl sm:h-36 sm:w-36"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "break-words text-2xl font-bold text-primary sm:text-3xl",
							children: doctorName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm sm:text-base",
							children: [specialty, license ? ` · License: ${license}` : profile?.profile_number ? ` · ${profile.profile_number}` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 flex items-center gap-2 text-sm font-medium text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-2.5 rounded-full bg-chart-3" }),
								" Signed in · ",
								hospitalId ? "Hospital practice" : "Independent practice"
							]
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "doctor-profile-chip",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-accent text-accent-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: patientCount ?? "—" }),
							" Patients"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "doctor-profile-chip",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-primary text-primary-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: visits.length }),
							" ",
							hospitalId ? "In queue" : "Today"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "doctor-profile-chip",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-accent text-accent-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {})
						}), profile?.profile_number ?? "Clinical workspace"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "bg-accent text-accent-foreground hover:bg-accent/80 sm:ml-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/profile",
							children: "View full profile"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/messages",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {}), " Messages"]
						})
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-start gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.2fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "doctor-panel",
				"aria-label": hospitalId ? "Patient queue" : "Today's appointments",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "doctor-panel-heading",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "doctor-heading-icon",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {})
					}), hospitalId ? "Today's patient queue" : "Today's appointments"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 sm:p-6",
					children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-sm text-muted-foreground",
						children: "Loading appointments…"
					}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "py-8 text-sm text-destructive",
						children: "The patient queue could not be loaded."
					}) : visits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-sm text-muted-foreground",
						children: hospitalId ? "No patients waiting for consultation." : "No appointments scheduled for today."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "doctor-timeline",
						children: visits.slice(0, 6).map((visit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `inline-block rounded-full px-3 py-1 text-xs font-semibold ${index === 0 ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}`,
								children: visit.time ? new Date(visit.time).toLocaleTimeString([], {
									hour: "2-digit",
									minute: "2-digit"
								}) : "Unscheduled"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "link",
								className: "mt-2 h-auto max-w-full justify-start whitespace-normal p-0 text-left text-lg font-bold text-foreground",
								onClick: () => {
									setSelected(visit.id);
									onSelectVisit?.(visit.id);
								},
								children: visit.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: [
									visit.detail,
									" · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "capitalize",
										children: visit.status
									})
								]
							})
						] }, visit.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "link",
						className: "mt-4 px-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: hospitalId ? "/hospital-doctor" : "/appointments",
							children: [hospitalId ? "Open doctor workstation" : "View all appointments", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "doctor-panel p-5 sm:p-6",
					"aria-label": "Patient vitals overview",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "flex items-center gap-3 text-xl font-bold text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "doctor-heading-icon",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {})
							}), "Patient vitals overview"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "my-4",
							children: visits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: selected,
								onValueChange: setSelected,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									"aria-label": "Patient for vitals",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: visits.map((visit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: visit.id,
									children: visit.name
								}, visit.id)) })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No patient selected"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-3 sm:grid-cols-3",
							children: [
								{
									label: "Heart rate",
									value: latest?.pulse_bpm,
									unit: "bpm",
									icon: Heart
								},
								{
									label: "Blood oxygen",
									value: latest?.spo2_percent,
									unit: "%",
									icon: Activity
								},
								{
									label: "Blood pressure",
									value: latest?.systolic_bp != null && latest.diastolic_bp != null ? `${latest.systolic_bp}/${latest.diastolic_bp}` : null,
									unit: "mmHg",
									icon: Stethoscope
								}
							].map((metric) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 rounded-2xl bg-card p-3 shadow-soft",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(metric.icon, { className: "h-4 w-4 shrink-0 text-primary" }), metric.label]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-xl font-bold text-primary",
									children: [metric.value ?? "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 text-xs font-normal text-muted-foreground",
										children: metric.unit
									})]
								})]
							}, metric.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs text-muted-foreground",
							children: latest ? `Recorded ${new Date(latest.recorded_at).toLocaleString()}` : "No vitals recorded for this visit."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "doctor-panel p-5 sm:p-6",
					"aria-label": "Patient vitals trend",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-bold text-primary",
							children: "Vitals trend"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: [selectedVisit?.name ?? "Patient", " · Current visit"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VitalsTrend, { vitals })
					]
				})]
			})]
		})]
	});
}
function VitalsTrend({ vitals }) {
	if (vitals.length < 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-5 grid min-h-44 place-items-center rounded-xl border border-dashed px-4 text-center text-sm text-muted-foreground",
		children: vitals.length ? "A trend appears after a second reading for this visit." : "No recorded readings for this visit."
	});
	const points = vitals.slice(-12);
	const values = points.flatMap((v) => [v.pulse_bpm, v.spo2_percent]).filter((v) => v != null);
	if (!values.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-8 text-sm text-muted-foreground",
		children: "No heart rate or oxygen readings recorded."
	});
	const min = Math.min(...values) - 5;
	const max = Math.max(...values) + 5;
	const path = (key) => points.map((v, i) => v[key] == null ? "" : `${i === 0 || points[i - 1]?.[key] == null ? "M" : "L"}${30 + i * 440 / Math.max(1, points.length - 1)},${150 - (Number(v[key]) - min) / (max - min) * 120}`).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-wrap justify-end gap-4 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-primary" }), "Heart rate (bpm)"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-accent" }), "Blood oxygen (%)"]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 500 185",
		className: "mt-3 w-full",
		role: "img",
		"aria-label": "Heart rate and blood oxygen readings for the selected visit",
		children: [
			[
				30,
				70,
				110,
				150
			].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: "30",
				x2: "470",
				y1: y,
				y2: y,
				className: "stroke-border"
			}, y)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: path("pulse_bpm"),
				fill: "none",
				className: "stroke-primary",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: path("spo2_percent"),
				fill: "none",
				className: "stroke-accent",
				strokeWidth: "3"
			}),
			points.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: 30 + i * 440 / Math.max(1, points.length - 1),
				y: "178",
				textAnchor: "middle",
				className: "fill-muted-foreground text-[10px]",
				children: new Date(v.recorded_at).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				})
			}, `${v.recorded_at}-${i}`))
		]
	})] });
}
function Dashboard() {
	const { profile, user, roles, primaryRole } = useAuth();
	const { loading: hLoading, isHospital } = useHospitalAccount();
	const hospital = useHospital();
	const nav = useNavigate();
	const name = profile?.full_name ?? user?.email ?? "there";
	const independent = !hLoading && !isHospital;
	const nurseHome = isHospital && primaryRole === "nurse";
	(0, import_react.useEffect)(() => {
		if (nurseHome) nav({
			to: "/hospital-nurse-dashboard",
			replace: true
		});
	}, [nurseHome, nav]);
	if (nurseHome) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[50vh] items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
	});
	if (primaryRole === "doctor" && !hLoading && (!isHospital || !hospital.loading)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reference-workspace mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold text-primary sm:text-4xl",
				children: "Dashboard"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-foreground",
				children: ["Welcome back, ", name]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoctorOverview, { hospitalId: isHospital ? hospital.hospital?.id : null }),
			independent && user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComplianceStatus, {
					userId: user.id,
					isProvider: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompleteness, {
					userId: user.id,
					role: primaryRole
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutReadiness, { userId: user.id })
			] }),
			independent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderFirstRunPrompt, { userId: user?.id ?? null })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6",
		children: [
			primaryRole === "platform_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentAlertBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-2xl font-semibold text-primary",
						children: ["Welcome, ", name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: primaryRole === "hospital_admin" ? "VICAR SPECIALIST HOSPITAL - Owner: vicarclinic@gmail.com" : primaryRole === "nhis_front_desk" ? "VICAR SPECIALIST HOSPITAL - Staff: Faith Ojo (NHIS Desk)" : "Your role-tailored workspace - 39 Modules Linked to Admin."
					}),
					primaryRole === "nhis_front_desk" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "mt-2 bg-blue-600",
						children: "STAFF OF VICAR - efbdcd21-ff60-4364-ac4f-2a38b2e49ada"
					}),
					primaryRole === "hospital_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						className: "mt-2 bg-amber-500",
						children: "OWNER - vicarclinic@gmail.com"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-1.5",
					children: [roles.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						children: "No role assigned"
					}), roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: r === "platform_admin" ? "default" : "secondary",
						children: ROLE_LABEL[r]
					}, r))]
				})]
			}),
			independent && user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComplianceStatus, {
				userId: user.id,
				isProvider: primaryRole === "doctor" || primaryRole === "nurse" || primaryRole === "hospital_admin"
			}),
			independent && user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCompleteness, {
				userId: user.id,
				role: primaryRole
			}),
			independent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardStats, {
				role: primaryRole,
				userId: user?.id ?? null
			}),
			isHospital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalCards, { role: primaryRole }) : independent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleCards, { role: primaryRole }) : null
		]
	});
}
function HospitalCards({ role }) {
	const isAdmin = role === "hospital_admin" || role === "platform_admin";
	const allModules = [
		{
			title: "Hospital Hub",
			desc: "Overview & reception",
			to: "/hospital",
			icon: Building2,
			cat: "Core (8)"
		},
		{
			title: "Staff & Departments",
			desc: "Create staff, roles",
			to: "/hospital-admin",
			icon: ShieldCheck,
			cat: "Core (8)"
		},
		{
			title: "System Status",
			desc: "Health, services",
			to: "/system-status",
			icon: Monitor,
			cat: "Core (8)"
		},
		{
			title: "IT & Biomedical",
			desc: "Devices, maintenance",
			to: "/hospital-it",
			icon: Wrench,
			cat: "Core (8)"
		},
		{
			title: "Biomedical",
			desc: "Biomedical dept",
			to: "/hospital-biomedical",
			icon: Wrench,
			cat: "Core (8)"
		},
		{
			title: "Audit Logs",
			desc: "Activity history",
			to: "/audit-logs",
			icon: FileText,
			cat: "Core (8)"
		},
		{
			title: "Access Logs",
			desc: "Who accessed what",
			to: "/access-logs",
			icon: FileText,
			cat: "Core (8)"
		},
		{
			title: "Portal Branding",
			desc: "Logo, colors",
			to: "/hospital-branding",
			icon: Paintbrush,
			cat: "Core (8)"
		},
		{
			title: "Doctor Station",
			desc: "Consults, prescriptions",
			to: "/hospital-doctor",
			icon: Stethoscope,
			cat: "Clinical (11)"
		},
		{
			title: "Nurse / Triage",
			desc: "Vitals, triage",
			to: "/hospital-nurse",
			icon: ClipboardList,
			cat: "Clinical (11)"
		},
		{
			title: "ICU",
			desc: "Critical care",
			to: "/hospital-icu",
			icon: Activity,
			cat: "Clinical (11)"
		},
		{
			title: "Wards",
			desc: "Admissions, beds",
			to: "/hospital-wards",
			icon: Users,
			cat: "Clinical (11)"
		},
		{
			title: "Care Plans",
			desc: "Nursing care",
			to: "/hospital-care",
			icon: HeartPulse,
			cat: "Clinical (11)"
		},
		{
			title: "Admissions",
			desc: "Admissions",
			to: "/hospital-admissions",
			icon: BedDouble,
			cat: "Clinical (11)"
		},
		{
			title: "Surgical OT",
			desc: "Operations",
			to: "/hospital-surgical-ot",
			icon: Scissors,
			cat: "Clinical (11)"
		},
		{
			title: "Theatre / OT",
			desc: "Theatre",
			to: "/hospital-theatre",
			icon: Scissors,
			cat: "Clinical (11)"
		},
		{
			title: "Maternity",
			desc: "Labour & delivery",
			to: "/hospital-maternity",
			icon: Baby,
			cat: "Clinical (11)"
		},
		{
			title: "Injections",
			desc: "Injection room",
			to: "/hospital-injections",
			icon: Pill,
			cat: "Clinical (11)"
		},
		{
			title: "Oxygen",
			desc: "Oxygen, gas",
			to: "/hospital-oxygen",
			icon: Activity,
			cat: "Clinical (11)"
		},
		{
			title: "Lab",
			desc: "Tests, samples",
			to: "/hospital-lab",
			icon: FlaskConical,
			cat: "Diagnostics (7)"
		},
		{
			title: "Diagnostics",
			desc: "All diagnostics",
			to: "/hospital-diagnostics",
			icon: Microscope,
			cat: "Diagnostics (7)"
		},
		{
			title: "Radiology",
			desc: "X-ray, scan",
			to: "/hospital-radiology",
			icon: Scan,
			cat: "Diagnostics (7)"
		},
		{
			title: "Blood Bank",
			desc: "Blood inventory",
			to: "/hospital-blood-bank",
			icon: Droplets,
			cat: "Diagnostics (7)"
		},
		{
			title: "CSSD",
			desc: "Sterilization",
			to: "/hospital-cssd",
			icon: Sparkles,
			cat: "Diagnostics (7)"
		},
		{
			title: "Equipment",
			desc: "Medical equipment",
			to: "/hospital-equipment",
			icon: Factory,
			cat: "Diagnostics (7)"
		},
		{
			title: "Ambulance",
			desc: "Ambulance",
			to: "/hospital-ambulance",
			icon: Truck,
			cat: "Diagnostics (7)"
		},
		{
			title: "Pharmacy POS",
			desc: "Dispensing & sales",
			to: "/hospital-pos",
			icon: Pill,
			cat: "Support (6)"
		},
		{
			title: "Kitchen / Dietary",
			desc: "Meals, nutrition",
			to: "/hospital-kitchen",
			icon: Utensils,
			cat: "Support (6)"
		},
		{
			title: "Laundry",
			desc: "Linen, laundry",
			to: "/hospital-laundry",
			icon: Shirt,
			cat: "Support (6)"
		},
		{
			title: "Telemedicine",
			desc: "Virtual care",
			to: "/hospital-telemedicine",
			icon: Video,
			cat: "Support (6)"
		},
		{
			title: "Wholesale",
			desc: "Wholesale store",
			to: "/hospital-wholesale",
			icon: Store,
			cat: "Support (6)"
		},
		{
			title: "Reception",
			desc: "Front desk",
			to: "/hospital-reception",
			icon: ClipboardList,
			cat: "Support (6)"
		},
		{
			title: "Billing",
			desc: "Invoices, payments",
			to: "/hospital-billing",
			icon: FileText,
			cat: "Finance & HR (7)"
		},
		{
			title: "Inventory",
			desc: "Stock, stores",
			to: "/hospital-inventory",
			icon: Package,
			cat: "Finance & HR (7)"
		},
		{
			title: "Payroll / HR",
			desc: "Staff, payroll",
			to: "/hospital-payroll",
			icon: UserCog,
			cat: "Finance & HR (7)"
		},
		{
			title: "Analytics",
			desc: "Reports, analytics",
			to: "/hospital-analytics",
			icon: ChartColumn,
			cat: "Finance & HR (7)"
		},
		{
			title: "Hospital Modules",
			desc: "All modules list",
			to: "/hospital-modules",
			icon: Building2,
			cat: "Finance & HR (7)"
		},
		{
			title: "Accounts",
			desc: "Hospital accounts",
			to: "/hospital-accounts",
			icon: FileText,
			cat: "Finance & HR (7)"
		},
		{
			title: "Doctor Dashboard",
			desc: "Doctor analytics",
			to: "/hospital-doctor-dashboard",
			icon: Stethoscope,
			cat: "Finance & HR (7)"
		}
	];
	if (!isAdmin) {
		let staffCards = [];
		if (role === "doctor") staffCards = allModules.filter((m) => [
			"/hospital-doctor",
			"/hospital-wards",
			"/hospital-lab"
		].includes(m.to));
		else if (role === "nurse") staffCards = allModules.filter((m) => [
			"/hospital-nurse",
			"/hospital-wards",
			"/hospital-care"
		].includes(m.to));
		else if (role === "nhis_front_desk" || role === "receptionist" || role === "front_desk") staffCards = allModules.filter((m) => [
			"/hospital-reception",
			"/hospital-billing",
			"/hospital-analytics",
			"/hospital-admissions"
		].includes(m.to));
		else staffCards = allModules.filter((m) => ["/hospital-reception", "/hospital-billing"].includes(m.to));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-bold text-primary uppercase tracking-wider",
					children: role === "nhis_front_desk" ? "NHIS Desk - VICAR Staff Dashboard" : `${role} Dashboard`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "secondary",
					children: [staffCards.length, " Modules"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: staffCards.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "hover:border-primary/50 transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex flex-row items-center gap-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(c.icon, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-[13px] truncate",
								children: c.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
								className: "text-[11px] truncate",
								children: c.desc
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "pt-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "w-full h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: c.to,
								children: "Open"
							})
						})
					})]
				}, c.to))
			})]
		});
	}
	const grouped = allModules.reduce((acc, m) => {
		(acc[m.cat] ??= []).push(m);
		return acc;
	}, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-bold text-primary uppercase tracking-wider",
				children: "Hospital Admin - All 39 Modules Dashboard (OWNER: vicarclinic@gmail.com)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-amber-500 text-white",
				children: "ADMIN HAS FULL ACCESS - VICAR"
			})]
		}), Object.entries(grouped).map(([cat, mods]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-xs font-bold text-muted-foreground uppercase border-l-4 border-primary pl-2",
				children: cat
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
				children: mods.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "hover:border-primary/50 transition shadow-sm hover:shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex flex-row items-center gap-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(c.icon, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-[13px] truncate",
								children: c.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
								className: "text-[11px] truncate",
								children: c.desc
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "pt-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							className: "w-full h-8 text-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: c.to,
								children: "Open Dashboard"
							})
						})
					})]
				}, c.to))
			})]
		}, cat))]
	});
}
function ProviderFirstRunPrompt({ userId }) {
	const { primaryRole, user } = useAuth();
	const navigate = useNavigate();
	const [needsSetup, setNeedsSetup] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			if (!primaryRole || !user?.id) return;
			if (window.location.pathname !== "/dashboard") return;
			const { data: prof } = await supabase.from("profiles").select("institution_id").eq("id", user.id).maybeSingle();
			if (!!prof?.institution_id && primaryRole === "hospital_admin" && window.location.pathname === "/dashboard") return;
		})();
	}, [
		primaryRole,
		navigate,
		user?.id
	]);
	(0, import_react.useEffect)(() => {
		if (!userId) return;
		let cancelled = false;
		(async () => {
			const { count } = await supabase.from("provider_availability").select("id", {
				head: true,
				count: "exact"
			}).eq("provider_id", userId).eq("active", true);
			if (!cancelled) setNeedsSetup((count ?? 0) === 0);
		})();
		return () => {
			cancelled = true;
		};
	}, [userId]);
	if (!needsSetup) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-10 w-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Publish your first availability"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Patients cannot book you until you set weekly slots."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/availability",
					children: "Add your first availability"
				})
			})
		]
	});
}
function RoleCards({ role }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: getCardsForRole(role).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(c.icon, { className: "h-5 w-5" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: c.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
				className: "text-xs",
				children: c.desc
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			size: "sm",
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: c.to,
				children: c.cta
			})
		}) })] }, c.title))
	});
}
function getCardsForRole(role) {
	switch (role) {
		case "platform_admin": return [{
			title: "Vetting queue",
			desc: "Approve credentials.",
			to: "/admin",
			cta: "Open queue",
			icon: ShieldCheck
		}];
		case "hospital_admin": return [{
			title: "Hospital workflow hub - VICAR OWNER",
			desc: "All 39 modules - vicarclinic@gmail.com",
			to: "/hospital",
			cta: "Open hub",
			icon: Building2
		}];
		case "nhis_front_desk": return [{
			title: "NHIS Front Desk - VICAR Staff",
			desc: "Faith Ojo - Staff of vicarclinic@gmail.com",
			to: "/hospital-reception",
			cta: "Open front desk",
			icon: ClipboardList
		}];
		default: return [{
			title: "Book a consult",
			desc: "Speak to provider.",
			to: "/booking",
			cta: "Book now",
			icon: CalendarDays
		}];
	}
}
//#endregion
export { Dashboard as component };
