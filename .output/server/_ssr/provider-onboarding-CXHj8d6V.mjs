import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, n as booleanType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { D as Stethoscope, Dn as Clock, En as CloudUpload, F as Shield, Mn as CircleX, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, Ut as Landmark, Zn as Building2, dn as FileCheckCorner } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { i as roleProfile, n as missingRequirements, r as onboardingRoleFor, t as documentsFor } from "./onboarding-documents-CWktLPYS.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as FileUpload } from "./file-upload-JPws5g5E.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as PortalBackdrop } from "./portal-backdrop-DrgpOGHV.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BMdcX_eB.mjs";
import { n as specialtiesForRole } from "./specialties-DBQUi0W3.mjs";
import { t as createPaystackSubaccount } from "./paystack.functions-DQWhmBjq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/provider-onboarding-CXHj8d6V.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var applicationSchema = objectType({
	provider_type: enumType(["independent_doctor", "hospital_facility"]),
	full_name: stringType().trim().min(2).max(160),
	email: stringType().trim().email().max(180),
	bank_code: stringType().trim().max(10),
	bank_name: stringType().trim().max(120).nullable().optional(),
	nuban_account_number: stringType().trim().regex(/^\d{10}$/u),
	paystack_subaccount_code: stringType().trim().max(80),
	mdcn_folio: stringType().trim().max(40).nullable().optional(),
	smoh_license_number: stringType().trim().max(60).nullable().optional(),
	cac_rc_number: stringType().trim().max(40).nullable().optional(),
	ndpc_registration_number: stringType().trim().max(60).nullable().optional(),
	medical_director_name: stringType().trim().max(120).nullable().optional(),
	medical_director_mdcn: stringType().trim().max(40).nullable().optional(),
	license_document_url: stringType().trim().max(400).nullable().optional(),
	cac_document_url: stringType().trim().max(400).nullable().optional(),
	ndpc_document_url: stringType().trim().max(400).nullable().optional(),
	photo_url: stringType().trim().max(400).nullable().optional(),
	signature_url: stringType().trim().max(400).nullable().optional(),
	specialty: stringType().trim().max(120).nullable().optional(),
	mdcn_license_issue_date: stringType().trim().max(20).nullable().optional(),
	mdcn_license_expiry_date: stringType().trim().max(20).nullable().optional(),
	gov_id_type: enumType([
		"nin",
		"passport",
		"drivers_license"
	]).nullable().optional(),
	gov_id_number: stringType().trim().max(40).nullable().optional(),
	gov_id_document_url: stringType().trim().max(400).nullable().optional(),
	mdcn_full_reg_certificate_url: stringType().trim().max(400).nullable().optional(),
	degree_certificate_url: stringType().trim().max(400).nullable().optional(),
	indemnity_document_url: stringType().trim().max(400).nullable().optional(),
	indemnity_expiry_date: stringType().trim().max(20).nullable().optional(),
	is_consultant: booleanType().nullable().optional(),
	fellowship_certificate_url: stringType().trim().max(400).nullable().optional()
});
/**
* Creates the caller's provider application, or updates the record already
* attached to their account / their own email address.
*
* `providers.email` is unique, so a practitioner who signed up with an email
* that already has a (partial or earlier) provider row previously hit
* "an account with this email is already registered". Re-using the same email
* as the portal account is the expected flow, so we claim that row for the
* caller instead of rejecting the submission.
*/
var submitProviderApplication = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => applicationSchema.parse(data)).handler(createSsrRpc("907fbb21007bfa81559ec1ef3a23fadfe67eaee7985096eaebeea6a1946043f8"));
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
		code: "50211",
		name: "Kuda Microfinance Bank"
	},
	{
		code: "999992",
		name: "Opay Digital Services"
	},
	{
		code: "50515",
		name: "Moniepoint MFB"
	},
	{
		code: "50746",
		name: "PalmPay"
	}
];
function ProviderOnboarding() {
	const { user, primaryRole } = useAuth();
	const [existing, setExisting] = (0, import_react.useState)(void 0);
	const profile = roleProfile(onboardingRoleFor(primaryRole));
	const isFacility = profile.isFacility;
	const providerType = isFacility ? "hospital_facility" : "independent_doctor";
	async function reload() {
		if (!user) return;
		const { data } = await supabase.from("providers").select("*").eq("user_id", user.id).maybeSingle();
		setExisting(data ?? null);
	}
	(0, import_react.useEffect)(() => {
		reload();
	}, [user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: Shield,
		eyebrow: "NDPA-compliant · MDCN-verified",
		title: "Provider onboarding & verification",
		description: "Complete your practice profile, verify your settlement account and upload your credentials. Our admin team reviews every submission against the official registers.",
		children: existing === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-3xl p-10 text-center text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin mx-auto mb-2" }), " Loading your onboarding status…"]
		}) : existing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingStatus, {
			provider: existing,
			onUpdated: reload
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepRail, { active: 1 }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 flex items-center gap-2 rounded-2xl border border-white/60 bg-white/60 backdrop-blur shadow-soft px-4 py-3 text-sm font-semibold text-primary",
					children: [
						isFacility ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4" }),
						profile.label,
						" onboarding · vetted against ",
						profile.register
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderForm, {
					type: providerType,
					profile,
					onSubmitted: reload
				})
			]
		})
	});
}
var STEPS = [
	{
		label: "Practice profile",
		icon: Stethoscope
	},
	{
		label: "Bank verification",
		icon: Landmark
	},
	{
		label: "Document upload",
		icon: CloudUpload
	},
	{
		label: "Admin review",
		icon: FileCheckCorner
	}
];
function StepRail({ active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-6",
		children: STEPS.map((s, i) => {
			const state = i + 1 < active ? "done" : i + 1 === active ? "current" : "todo";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: `rounded-2xl border p-3 flex items-center gap-2 text-xs ${state === "done" ? "border-accent/50 bg-accent/10 text-accent" : state === "current" ? "border-primary/40 bg-primary/5 text-primary font-semibold" : "border-border bg-white/40 text-muted-foreground"}`,
				children: [state === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					i + 1,
					". ",
					s.label
				] })]
			}, s.label);
		})
	});
}
function OnboardingStatus({ provider, onUpdated }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingStatusInner, {
		provider,
		onUpdated
	});
}
var STATUS_STAGES = [
	{
		key: "submitted",
		label: "Submitted",
		hint: "We received your application and documents."
	},
	{
		key: "pending",
		label: "Under review",
		hint: "Our compliance team is checking your credentials against the official registers."
	},
	{
		key: "decision",
		label: "Decision",
		hint: "Approved and live, or returned to you with the reasons."
	}
];
function VerificationStatusSection({ provider }) {
	const status = provider.verification_status ?? "pending";
	const rejected = status === "rejected" || status === "suspended";
	const verified = status === "verified" || status === "approved" || status === "active";
	const [history, setHistory] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("provider_verification_audit").select("id, action, note, previous_status, new_status, created_at").eq("provider_id", provider.id).order("created_at", { ascending: false }).limit(20);
			setHistory(data ?? []);
		})();
	}, [provider.id]);
	const stageIndex = verified || rejected ? 2 : 1;
	const tone = verified ? {
		chip: "bg-accent/15 text-accent border-accent/40",
		Icon: CircleCheck,
		label: "Approved"
	} : rejected ? {
		chip: "bg-destructive/10 text-destructive border-destructive/40",
		Icon: CircleX,
		label: status === "suspended" ? "Suspended" : "Rejected"
	} : {
		chip: "bg-primary/10 text-primary border-primary/40",
		Icon: Clock,
		label: "Pending review"
	};
	const lastDecision = (history ?? []).find((h) => h.action === "approved" || h.action === "rejected" || h.action === "suspended");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-3xl p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold text-primary text-sm flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheckCorner, { className: "h-4 w-4" }), " Verification status"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: "Live status of your submission with D-Coramed compliance."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone.chip}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(tone.Icon, { className: "h-3.5 w-3.5" }),
						" ",
						tone.label
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "grid gap-3 md:grid-cols-3",
				children: STATUS_STAGES.map((s, i) => {
					const done = i < stageIndex || i === 2 && (verified || rejected);
					const current = i === stageIndex && !(i === 2 && !verified && !rejected);
					const failed = i === 2 && rejected;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `rounded-2xl border p-3 ${failed ? "border-destructive/40 bg-destructive/5" : done ? "border-accent/40 bg-accent/10" : current ? "border-primary/40 bg-primary/5" : "border-border bg-white/40"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-center gap-2 text-xs font-semibold ${failed ? "text-destructive" : done ? "text-accent" : current ? "text-primary" : "text-muted-foreground"}`,
							children: [failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }) : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" }), s.label]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground mt-1 leading-snug",
							children: s.hint
						})]
					}, s.key);
				})
			}),
			rejected && lastDecision?.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: "Reviewer note:"
					}),
					" ",
					lastDecision.note
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[11px] uppercase tracking-widest text-muted-foreground mb-2",
				children: "Review history"
			}), history === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-muted-foreground flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), " Loading review history…"]
			}) : history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "No review activity recorded yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-border bg-background/60 px-3 py-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-primary capitalize",
								children: h.action.replace(/_/g, " ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
								className: "text-muted-foreground",
								dateTime: h.created_at,
								children: new Date(h.created_at).toLocaleString("en-NG", {
									dateStyle: "medium",
									timeStyle: "short"
								})
							})]
						}),
						(h.previous_status || h.new_status) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-muted-foreground mt-0.5",
							children: [
								(h.previous_status ?? "—").replace(/_/g, " "),
								" → ",
								(h.new_status ?? "—").replace(/_/g, " ")
							]
						}),
						h.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mt-1",
							children: h.note
						})
					]
				}, h.id))
			})] })
		]
	});
}
function OnboardingStatusInner({ provider, onUpdated }) {
	const { user, primaryRole } = useAuth();
	const specialtyOptions = specialtiesForRole(primaryRole);
	const roleSpec = roleProfile(onboardingRoleFor(primaryRole));
	const isFacility = roleSpec.isFacility;
	const roleDocs = documentsFor(roleSpec, !!provider.is_consultant);
	const status = provider.verification_status ?? "pending";
	const rejected = status === "rejected" || status === "suspended";
	const verified = status === "verified" || status === "approved" || status === "active";
	const [docs, setDocs] = (0, import_react.useState)(() => Object.fromEntries(roleDocs.map((d) => [d.field, provider[d.field] ?? ""])));
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [specialty, setSpecialty] = (0, import_react.useState)(provider.specialty ?? "");
	(0, import_react.useEffect)(() => {
		setDocs(Object.fromEntries(roleDocs.map((d) => [d.field, provider[d.field] ?? ""])));
	}, [roleSpec.role, provider.id]);
	const missing = [!provider.paystack_subaccount_code && "Paystack settlement subaccount", ...roleDocs.filter((d) => d.required && !docs[d.field]).map((d) => d.label)].filter(Boolean);
	async function resubmit() {
		setSaving(true);
		const patch = { specialty: specialty || null };
		for (const d of roleDocs) patch[d.field] = docs[d.field] || null;
		const { error } = await supabase.from("providers").update(patch).eq("id", provider.id);
		setSaving(false);
		if (error) return toast.error(error.message);
		await supabase.from("provider_verification_audit").insert({
			provider_id: provider.id,
			actor_user_id: user?.id ?? null,
			action: "resubmitted",
			previous_status: status,
			new_status: status,
			paystack_subaccount_code: provider.paystack_subaccount_code ?? null
		});
		toast.success("Documents resubmitted — your application is back in the admin verification queue.");
		onUpdated();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepRail, { active: verified ? 4 : rejected ? 3 : 4 }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `glass-panel rounded-3xl p-6 flex flex-col md:flex-row md:items-center gap-4 border ${verified ? "border-accent/50" : rejected ? "border-destructive/50" : "border-primary/30"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `h-12 w-12 rounded-2xl grid place-items-center shrink-0 ${verified ? "bg-accent/15 text-accent" : rejected ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`,
						children: verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-6 w-6" }) : rejected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-6 w-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-6 w-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] uppercase tracking-widest text-muted-foreground",
								children: "Verification status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-lg font-bold text-primary capitalize",
								children: status.replace(/_/g, " ")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground mt-1",
								children: verified ? "Your practice is verified and live. Patients can now book and pay you directly through split settlement." : rejected ? "Our compliance team could not verify this submission. Replace the affected documents below and resubmit — your credential identifiers stay locked for audit integrity." : "Your submission is in the admin verification queue. We check your credentials against the MDCN, CAC and NDPC registers."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-right text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: provider.provider_type === "independent_doctor" ? "Independent doctor" : "Hospital / facility" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1",
							children: ["Settlement: ", provider.paystack_subaccount_code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono text-accent",
								children: provider.paystack_subaccount_code
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-destructive",
								children: "not provisioned"
							})]
						})]
					})
				]
			}),
			missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive",
				children: [
					"Outstanding items blocking approval: ",
					missing.join(", "),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationStatusSection, { provider }),
			verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormCard, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-accent/50 bg-accent/10 p-4 flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-accent shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-semibold text-accent text-sm",
						children: "Onboarding accepted & successful"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Your submission has been approved and is now locked for audit integrity. Uploaded documents can no longer be edited or replaced — contact support if a credential needs to be updated."
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold text-primary text-sm flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheckCorner, { className: "h-4 w-4" }), " Locked submission"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "grid md:grid-cols-2 gap-3 text-xs",
					children: [!isFacility && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-border bg-background/60 px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: "Health specialty"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-medium text-primary mt-0.5",
							children: provider.specialty || "—"
						})]
					}), roleDocs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-border bg-background/60 px-3 py-2 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: d.label
						}), (() => {
							const value = docs[d.field];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: `font-medium ${value ? "text-accent" : "text-muted-foreground"}`,
								children: value ? "Uploaded &amp; locked" : "Not provided"
							});
						})()]
					}, d.field))]
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormCard, { children: [
				!isFacility && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "st_specialty",
						children: "Health specialty"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: specialty,
						onValueChange: setSpecialty,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "st_specialty",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select your specialty" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
							className: "max-h-72",
							children: specialtyOptions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: s,
								children: s
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Shown to patients when they search the doctor directory."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold text-primary text-sm flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "h-4 w-4" }), " Credential documents"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Upload a replacement at any time — the newest file is what the admin reviewer sees."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid md:grid-cols-2 gap-4",
					children: roleDocs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUpload, {
						bucket: d.bucket,
						folder: d.folder,
						label: `${d.label}${d.required ? "" : " (optional)"}`,
						accept: d.accept ?? (d.imagesOnly ? "image/*" : void 0),
						imagesOnly: d.imagesOnly,
						value: docs[d.field] ?? "",
						onChange: (v) => setDocs({
							...docs,
							[d.field]: v
						})
					}, d.field))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: resubmit,
					disabled: saving,
					className: "w-full btn-gradient rounded-xl",
					children: saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Saving…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }),
						" ",
						rejected ? "Resubmit for verification" : "Save & update my submission"
					] })
				})
			] })
		]
	});
}
function FormCard({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-3xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalBackdrop, {
			portal: "provider",
			tone: "light"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "glass-panel rounded-3xl p-6 md:p-8 space-y-4 relative z-10",
			children
		})]
	});
}
function ProviderForm({ type, profile: roleSpec, onSubmitted }) {
	const { user, profile, primaryRole } = useAuth();
	const specialtyOptions = specialtiesForRole(primaryRole);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		full_name: profile?.full_name ?? "",
		email: user?.email ?? "",
		bank_code: "",
		nuban_account_number: "",
		mdcn_folio: "",
		smoh_license_number: "",
		cac_rc_number: "",
		ndpc_registration_number: "",
		medical_director_name: "",
		medical_director_mdcn: "",
		license_document_url: "",
		photo_url: "",
		signature_url: "",
		cac_document_url: "",
		ndpc_document_url: "",
		specialty: "",
		mdcn_license_issue_date: "",
		mdcn_license_expiry_date: "",
		gov_id_type: "nin",
		gov_id_number: "",
		gov_id_document_url: "",
		mdcn_full_reg_certificate_url: "",
		degree_certificate_url: "",
		indemnity_document_url: "",
		indemnity_expiry_date: "",
		is_consultant: false,
		fellowship_certificate_url: ""
	});
	const [submitError, setSubmitError] = (0, import_react.useState)(null);
	const [subaccount, setSubaccount] = (0, import_react.useState)(null);
	const [verifying, setVerifying] = (0, import_react.useState)(false);
	const [verifyError, setVerifyError] = (0, import_react.useState)(null);
	const createSubaccount = useServerFn(createPaystackSubaccount);
	const submitApplication = useServerFn(submitProviderApplication);
	const canVerify = form.full_name.trim().length >= 2 && !!form.bank_code && /^\d{10}$/.test(form.nuban_account_number);
	function updateBankField(patch) {
		setSubaccount(null);
		setVerifyError(null);
		setForm({
			...form,
			...patch
		});
	}
	async function verifyBank() {
		setVerifying(true);
		setVerifyError(null);
		try {
			const res = await createSubaccount({ data: {
				business_name: form.full_name.trim(),
				bank_code: form.bank_code,
				account_number: form.nuban_account_number,
				primary_contact_email: form.email || void 0
			} });
			setSubaccount({
				code: res.subaccountCode,
				accountName: res.accountName,
				bankName: res.bankName
			});
			toast.success(`Bank verified: ${res.accountName}`);
		} catch (e) {
			const msg = e?.message || "Bank verification failed";
			setVerifyError(msg);
			toast.error(msg);
		} finally {
			setVerifying(false);
		}
	}
	async function submit(e) {
		e.preventDefault();
		if (!subaccount) {
			toast.error("You must verify your bank account with Paystack before submitting.");
			return;
		}
		setLoading(true);
		const bank = NUBAN_BANKS.find((b) => b.code === form.bank_code);
		const payload = {
			provider_type: type,
			user_id: user?.id ?? null,
			full_name: form.full_name,
			email: form.email,
			bank_code: form.bank_code,
			bank_name: bank?.name ?? null,
			nuban_account_number: form.nuban_account_number,
			paystack_subaccount_code: subaccount.code,
			license_document_url: form.license_document_url || null,
			photo_url: form.photo_url || null,
			signature_url: form.signature_url || null,
			specialty: form.specialty || null,
			cac_document_url: form.cac_document_url || null,
			ndpc_document_url: form.ndpc_document_url || null,
			ndpc_registration_number: form.ndpc_registration_number || null,
			mdcn_license_issue_date: form.mdcn_license_issue_date || null,
			mdcn_license_expiry_date: form.mdcn_license_expiry_date || null,
			gov_id_type: form.gov_id_type || null,
			gov_id_number: form.gov_id_number || null,
			gov_id_document_url: form.gov_id_document_url || null,
			mdcn_full_reg_certificate_url: form.mdcn_full_reg_certificate_url || null,
			degree_certificate_url: form.degree_certificate_url || null,
			indemnity_document_url: form.indemnity_document_url || null,
			indemnity_expiry_date: form.indemnity_expiry_date || null,
			is_consultant: !!form.is_consultant,
			fellowship_certificate_url: form.fellowship_certificate_url || null
		};
		for (const spec of roleSpec.identifiers) payload[spec.field] = form[spec.field] || null;
		for (const doc of documentsFor(roleSpec, !!form.is_consultant)) payload[doc.field] = form[doc.field] || null;
		const missing = missingRequirements(roleSpec, form, !!form.is_consultant);
		if (missing.length > 0) {
			setLoading(false);
			setSubmitError(`Please complete these ${roleSpec.register} requirements first: ${missing.join(", ")}.`);
			return;
		}
		try {
			delete payload.user_id;
			setSubmitError(null);
			await submitApplication({ data: payload });
			toast.success("Application submitted. Our admin team will verify your credentials against the MDCN portal.");
			onSubmitted();
		} catch (err) {
			setSubmitError(err?.message || "We couldn't save your application. Please try again or contact support@dcoramed.com.");
		} finally {
			setLoading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormCard, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: !!submitError,
			onOpenChange: (o) => {
				if (!o) setSubmitError(null);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "We couldn't save your application" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
				submitError,
				" If this keeps happening, email",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "underline",
					href: "mailto:support@dcoramed.com",
					children: "support@dcoramed.com"
				}),
				" with your full name and MDCN folio."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: () => setSubmitError(null),
				children: "Try again"
			}) })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3 p-4 rounded-xl bg-accent/10 border border-accent/30 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-5 w-5 text-accent shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-primary",
				children: "Your credentials will be verified against the official MDCN register before activation. Please ensure all details exactly match your practicing license."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: type === "hospital_facility" ? "Facility Name" : "Full Name (as on MDCN register)",
					id: "pr_name",
					value: form.full_name,
					onChange: (v) => setForm({
						...form,
						full_name: v
					}),
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Email",
					id: "pr_email",
					type: "email",
					value: form.email,
					onChange: (v) => setForm({
						...form,
						email: v
					}),
					required: true
				}),
				!roleSpec.isFacility && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "pr_specialty",
						children: "Health specialty"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form.specialty,
						onValueChange: (v) => setForm({
							...form,
							specialty: v
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "pr_specialty",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select your specialty" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
							className: "max-h-72",
							children: specialtyOptions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: s,
								children: s
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Patients search the directory by specialty, so pick the one you practise."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-2 gap-4",
					children: [roleSpec.identifiers.map((spec) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						id: `pr_${spec.field}`,
						label: spec.label,
						type: spec.type ?? "text",
						value: form[spec.field] ?? "",
						required: spec.required,
						pattern: spec.pattern,
						placeholder: spec.placeholder,
						onChange: (v) => setForm({
							...form,
							[spec.field]: spec.uppercase ? v.toUpperCase() : v
						})
					}, spec.field)), roleSpec.identifiers.some((s) => s.field === "gov_id_number") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "pr_gov_type",
						children: "Government ID type"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form.gov_id_type,
						onValueChange: (v) => setForm({
							...form,
							gov_id_type: v
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "pr_gov_type",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select ID type" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "nin",
								children: "NIN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "passport",
								children: "International passport"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "drivers_license",
								children: "Driver's licence"
							})
						] })]
					})] })]
				}),
				roleSpec.hasConsultantOption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: !!form.is_consultant,
						onChange: (e) => setForm({
							...form,
							is_consultant: e.target.checked
						})
					}), "I am a consultant / specialist (fellowship certificate required)"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bank" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: form.bank_code,
					onValueChange: (v) => updateBankField({ bank_code: v }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choose NUBAN-compatible bank" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: NUBAN_BANKS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: b.code,
						children: b.name
					}, b.code)) })]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Local Bank Account Number (NUBAN)",
					id: "pr_acct",
					value: form.nuban_account_number,
					onChange: (v) => updateBankField({ nuban_account_number: v.replace(/\D/g, "") }),
					pattern: "^\\d{10}$",
					placeholder: "0123456789",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-primary",
								children: "Verify Paystack settlement account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-0.5",
								children: "We verify your NUBAN with Paystack and create your settlement subaccount before you can submit. Split payouts will be sent here on every consultation."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: verifyBank,
								disabled: !canVerify || verifying || !!subaccount,
								variant: subaccount ? "outline" : "default",
								children: verifying ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Verifying…"] }) : subaccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Verified"] }) : "Verify bank account"
							})]
						}),
						subaccount && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-background/70 border border-accent/40 px-3 py-2 text-xs text-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 font-medium",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-accent" }),
										" Account holder: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: subaccount.accountName })
									]
								}),
								subaccount.bankName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-muted-foreground mt-0.5",
									children: subaccount.bankName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-muted-foreground mt-0.5",
									children: ["Subaccount: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono",
										children: subaccount.code
									})]
								})
							]
						}),
						verifyError && !subaccount && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg bg-destructive/10 border border-destructive/40 px-3 py-2 text-xs text-destructive",
							children: verifyError
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-semibold text-primary text-sm mb-3",
						children: ["Credential documents · ", roleSpec.register]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid md:grid-cols-2 gap-4",
						children: documentsFor(roleSpec, !!form.is_consultant).map((doc) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUpload, {
							bucket: doc.bucket,
							folder: doc.folder,
							label: `${doc.label}${doc.required ? "" : " (optional)"}`,
							accept: doc.accept ?? (doc.imagesOnly ? "image/*" : void 0),
							imagesOnly: doc.imagesOnly,
							value: form[doc.field] ?? "",
							onChange: (v) => setForm({
								...form,
								[doc.field]: v
							})
						}, doc.field))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: loading || !subaccount,
					className: "w-full",
					children: loading ? "Submitting..." : subaccount ? "Submit for Verification" : "Verify bank account to continue"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground text-center",
					children: "By submitting you consent to NDPA-compliant processing of your credentials for verification purposes only."
				})
			]
		})
	] });
}
function Field(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: props.id,
		children: props.label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		id: props.id,
		type: props.type ?? "text",
		value: props.value,
		onChange: (e) => props.onChange(e.target.value),
		required: props.required,
		pattern: props.pattern,
		placeholder: props.placeholder
	})] });
}
//#endregion
export { ProviderOnboarding as component };
