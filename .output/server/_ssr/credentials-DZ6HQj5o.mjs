import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, i as literalType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Dn as Clock, H as Send, Jn as CalendarClock, L as ShieldCheck, Mn as CircleX, Mt as Lock, Nn as CircleDashed, Pn as CircleCheck, Pt as LoaderCircle, b as TriangleAlert, lr as BadgeCheck, mn as Eye, v as Upload } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { a as providerKindLabel, i as evaluateCredentials, r as credentialItems } from "./credential-requirements-DB0Z1_x7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as FileUpload } from "./file-upload-JPws5g5E.mjs";
import { n as expiryTone, t as expiryStatus } from "./credential-expiry-C9pt_k0z.mjs";
import { n as notifyCredentialEvent, t as logCredentialEvent } from "./credential-notify.functions-CDMzS0QH.mjs";
import { t as ProviderStatusTimeline } from "./provider-status-timeline-6P2lwbtN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/credentials-DZ6HQj5o.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var storedPath = stringType().trim().regex(/^(avatars|credentials)\/[\w./-]+$/u, "Unrecognised upload reference").optional().or(literalType(""));
var submissionSchema = objectType({
	mdcn_folio: stringType().trim().max(40).optional().or(literalType("")),
	smoh_license_number: stringType().trim().max(60).optional().or(literalType("")),
	cac_rc_number: stringType().trim().max(40).optional().or(literalType("")),
	ndpc_registration_number: stringType().trim().max(60).optional().or(literalType("")),
	medical_director_name: stringType().trim().max(120).optional().or(literalType("")),
	medical_director_mdcn: stringType().trim().max(40).optional().or(literalType("")),
	gov_id_number: stringType().trim().max(60).optional().or(literalType("")),
	mdcn_license_issue_date: stringType().trim().max(20).optional().or(literalType("")),
	mdcn_license_expiry_date: stringType().trim().max(20).optional().or(literalType("")),
	indemnity_expiry_date: stringType().trim().max(20).optional().or(literalType("")),
	license_document_url: storedPath,
	cac_document_url: storedPath,
	ndpc_document_url: storedPath,
	photo_url: storedPath,
	signature_url: storedPath,
	gov_id_document_url: storedPath,
	mdcn_full_reg_certificate_url: storedPath,
	degree_certificate_url: storedPath,
	indemnity_document_url: storedPath,
	fellowship_certificate_url: storedPath
});
/** Read-only view of the caller's own credential record. */
var getMyCredentials = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("4911fc26cab8a3a9468a326a3fe562a26684b57a4369a139a855ce799df075fc"));
/**
* Submits or updates the caller's credentials for admin verification.
*
* Identifier fields (MDCN folio, SMOH, CAC, NDPC) are write-once: once a value
* exists it is immutable and only a platform admin can change it. Supporting
* documents and photos can always be re-uploaded so a rejected applicant can
* supply a clearer scan without opening a support ticket.
*/
var submitMyCredentials = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => submissionSchema.parse(data)).handler(createSsrRpc("f5eb3fa9616a2ba7a7f5695f85437713f320bee9d140a6759659231f3e071428"));
/**
* Provider-facing licence expiry banner. Shown on the credential file so the
* re-upload prompt sits directly above the upload fields.
*/
function CredentialExpiryAlert({ date }) {
	const s = expiryStatus(date);
	if (s.tier === "ok") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-2xl border p-4 flex items-start gap-3 ${expiryTone(s.tier)}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "font-semibold text-sm",
			children: ["Licence current · ", s.label]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-xs opacity-90 mt-0.5",
			children: [
				"Expires ",
				s.date,
				". We'll email you 60, 30 and 7 days before that date."
			]
		})] })]
	});
	const Icon = s.tier === "unknown" ? CalendarClock : TriangleAlert;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-2xl border p-4 flex items-start gap-3 ${expiryTone(s.tier)}`,
		role: "alert",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-semibold text-sm",
				children: s.tier === "unknown" ? "Licence expiry not recorded" : `Licence ${s.label.toLowerCase()}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs opacity-90 mt-0.5",
				children: s.message
			}),
			s.date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[11px] opacity-75 mt-1",
				children: ["Recorded expiry date: ", s.date]
			})
		] })]
	});
}
var EMPTY = {};
function Credentials() {
	const load = useServerFn(getMyCredentials);
	const save = useServerFn(submitMyCredentials);
	const notify = useServerFn(notifyCredentialEvent);
	const { user, primaryRole } = useAuth();
	const [record, setRecord] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(EMPTY);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [missing, setMissing] = (0, import_react.useState)(false);
	async function refresh() {
		try {
			const data = await load({});
			setRecord(data);
			setMissing(!data);
		} catch (e) {
			toast.error(e?.message ?? "Could not load your credentials.");
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	const locked = record?.verification_status === "active";
	const kind = primaryRole ?? record?.provider_type ?? null;
	const isConsultant = !!record?.is_consultant;
	(0, import_react.useEffect)(() => {
		if (!record) return;
		const next = {};
		for (const item of credentialItems(kind, isConsultant)) next[item.field] = record[item.field] ?? "";
		setForm(next);
	}, [
		record,
		kind,
		isConsultant
	]);
	const items = credentialItems(kind, isConsultant);
	const identifiers = items.filter((i) => i.kind === "identifier");
	const documents = items.filter((i) => i.kind === "document");
	const { rows: checklist, missingRequired, completion } = evaluateCredentials(kind, form, isConsultant);
	function validate() {
		const next = {};
		if (form.mdcn_folio && !/^[A-Za-z0-9/-]{4,40}$/.test(form.mdcn_folio.trim())) next.mdcn_folio = "Use the folio exactly as printed on your MDCN licence.";
		if (form.cac_rc_number && !/^[A-Za-z0-9/-]{4,40}$/.test(form.cac_rc_number.trim())) next.cac_rc_number = "Enter a valid CAC registration number.";
		for (const miss of missingRequired) next[miss.field] = miss.kind === "document" ? `Required — ${miss.hint}` : `Required for a ${providerKindLabel(kind).toLowerCase()}.`;
		setErrors(next);
		return Object.keys(next).length === 0;
	}
	async function submit(e) {
		e.preventDefault();
		if (!validate()) return toast.error("Please fix the highlighted fields.");
		setBusy(true);
		try {
			const res = await save({ data: form });
			if (res.skipped.length) toast.warning("Some identifiers are locked after first submission and were left unchanged. Contact support to correct them.");
			toast.success(res.updated === 0 ? "Nothing new to submit — your file is already up to date." : "Credentials submitted. Our verification team will review them shortly.");
			if (record?.id) {
				logCredentialEvent({
					providerId: record.id,
					actorUserId: user?.id ?? null,
					action: "documents_submitted",
					note: `${res.updated} field(s) submitted for review`,
					previousStatus: record.verification_status ?? null,
					newStatus: res.status ?? null
				});
				notify({ data: {
					providerId: record.id,
					event: "documents_submitted",
					detail: `${res.updated} field(s) submitted for review`,
					missingItems: missingRequired.map((m) => m.label)
				} }).catch(() => {});
			}
			refresh();
		} catch (e) {
			toast.error(e?.message ?? "Submission failed.");
		} finally {
			setBusy(false);
		}
	}
	function set(k, v) {
		setForm((f) => ({
			...f,
			[k]: v
		}));
		setErrors((e) => ({
			...e,
			[k]: void 0
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: BadgeCheck,
		eyebrow: "Verification",
		title: "My Credentials",
		description: "Upload your practising licence, registration documents and identity photo. Our verification team reviews every submission before your profile goes live.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderStatusTimeline, { userId: user?.id })
		}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-8 text-sm text-muted-foreground flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Loading your credential file…"]
		}) : missing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "glass-panel rounded-2xl p-8 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-primary font-semibold mb-2",
					children: "No practitioner profile yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Credentials attach to a practitioner profile. Complete practitioner onboarding first, then return here to upload your documents."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/provider-onboarding",
						children: "Start practitioner onboarding"
					})
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBanner, { status: record?.verification_status }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CredentialExpiryAlert, { date: record?.license_expiry_date }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressTracker, {
					status: record?.verification_status,
					completion,
					missing: missingRequired,
					uploadedCount: checklist.filter((r) => r.kind === "document" && r.done).length,
					documentCount: checklist.filter((r) => r.kind === "document").length
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChecklistPanel, {
					kindLabel: providerKindLabel(kind),
					rows: checklist,
					completion,
					missingCount: missingRequired.length
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "glass-panel rounded-2xl p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-semibold text-primary flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-accent" }), " Registration details"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground -mt-2",
							children: "Identifiers are write-once. Once submitted they can only be corrected by our support team."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid sm:grid-cols-2 gap-4",
							children: identifiers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: `${item.label}${item.required ? " *" : ""}`,
								value: form[item.field] ?? "",
								onChange: (v) => set(item.field, v),
								error: errors[item.field],
								hint: item.hint,
								locked: locked || !!record?.[item.field]
							}, item.field))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "glass-panel rounded-2xl p-6 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Documents & photos"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground -mt-3",
							children: "Stored in an encrypted private bucket. Only you and D-Coramed verification administrators can open them."
						}),
						documents.map((item) => {
							const imagesOnly = !!item.imagesOnly || item.field === "photo_url" || item.field === "signature_url";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
								item,
								bucket: item.bucket ?? (item.field === "photo_url" ? "avatars" : "credentials"),
								folder: item.folder ?? FOLDERS[item.field] ?? "misc",
								imagesOnly,
								value: form[item.field] ?? "",
								onChange: (v) => set(item.field, v),
								error: errors[item.field],
								onUploaded: (path, fileName) => {
									if (!record?.id) return;
									logCredentialEvent({
										providerId: record.id,
										actorUserId: user?.id ?? null,
										action: "document_uploaded",
										note: `${item.label}: ${fileName} → ${path}`,
										previousStatus: record.verification_status ?? null,
										newStatus: record.verification_status ?? null
									});
									notify({ data: {
										providerId: record.id,
										event: "upload_received",
										detail: `${item.label} — ${fileName}`
									} }).catch(() => {});
								}
							}, item.field);
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LicenceExpiry, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							disabled: busy || locked,
							size: "lg",
							children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), locked ? "Verified — locked" : "Submit for verification"]
						}),
						!locked && missingRequired.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-destructive",
							children: [
								missingRequired.length,
								" required item",
								missingRequired.length > 1 ? "s" : "",
								" still missing."
							]
						}),
						locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Contact support to amend verified credentials."
						})
					]
				})
			]
		})]
	});
}
var FOLDERS = {
	license_document_url: "licenses",
	cac_document_url: "cac",
	ndpc_document_url: "ndpc",
	photo_url: "providers",
	signature_url: "signatures"
};
/**
* Onboarding progress across the four stages a provider passes through, driven
* entirely by the dynamic credential checklist for their provider type.
*/
function ProgressTracker({ status, completion, missing, uploadedCount, documentCount }) {
	const s = (status ?? "pending").toLowerCase();
	const verified = s === "active" || s === "verified";
	const ready = missing.length === 0;
	const steps = [
		{
			icon: ShieldCheck,
			label: "Practitioner profile",
			done: true,
			detail: "Created"
		},
		{
			icon: Upload,
			label: "Documents uploaded",
			done: uploadedCount > 0,
			detail: `${uploadedCount} of ${documentCount} files`
		},
		{
			icon: Send,
			label: "Submitted for review",
			done: ready,
			detail: ready ? "All required items present" : `${missing.length} item(s) outstanding`
		},
		{
			icon: Eye,
			label: "Admin verification",
			done: verified,
			detail: verified ? "Verified" : s === "rejected" ? "Changes requested" : "Awaiting reviewer"
		}
	];
	const stagesDone = steps.filter((st) => st.done).length;
	const overall = Math.round(stagesDone / steps.length * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass-panel rounded-2xl p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Onboarding progress"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: verified ? "Your file is verified — nothing further is required." : ready ? "Everything required is attached. Submit to move into the review queue." : `${missing.length} required item${missing.length === 1 ? "" : "s"} left before you can submit.`
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: overall === 100 ? "default" : "outline",
					className: "text-[11px]",
					children: [overall, "% complete"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 rounded-full bg-muted overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-gradient-to-r from-primary to-accent transition-all",
					style: { width: `${overall}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "grid sm:grid-cols-4 gap-3",
				children: steps.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `rounded-xl border p-3 ${st.done ? "border-accent/40 bg-accent/5" : "border-border"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(st.icon, { className: `h-4 w-4 ${st.done ? "text-accent" : "text-muted-foreground"}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1.5 text-xs font-medium text-primary",
							children: st.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-muted-foreground",
							children: st.detail
						})
					]
				}, st.label))
			}),
			missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-amber-500/40 bg-amber-500/10 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-semibold text-amber-700",
					children: [
						"Still missing before submission (",
						completion,
						"% of required items done)"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 space-y-0.5",
					children: missing.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "text-[11px] text-amber-700",
						children: [
							"• ",
							m.label,
							" — ",
							m.hint
						]
					}, m.field))
				})]
			})
		]
	});
}
function ChecklistPanel({ kindLabel, rows, completion, missingCount }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass-panel rounded-2xl p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: "Your verification checklist"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"Tailored to your account type: ",
						kindLabel,
						"."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: missingCount === 0 ? "default" : "outline",
					className: "text-[11px]",
					children: [completion, "% of required items complete"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 rounded-full bg-muted overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-gradient-to-r from-primary to-accent transition-all",
					style: { width: `${completion}%` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid sm:grid-cols-2 gap-2",
				children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-2 text-xs",
					children: [r.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-accent mt-0.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleDashed, { className: `h-4 w-4 mt-0.5 shrink-0 ${r.required ? "text-destructive" : "text-muted-foreground"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: r.done ? "text-muted-foreground line-through" : "text-primary font-medium",
							children: r.label
						}),
						!r.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1 text-[10px] uppercase tracking-wider text-muted-foreground",
							children: "optional"
						}),
						!r.done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-muted-foreground",
							children: r.hint
						})
					] })]
				}, r.field))
			})
		]
	});
}
function LicenceExpiry() {
	const [date, setDate] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const { data: auth } = await supabase.auth.getUser();
			if (!auth.user) return;
			const { data } = await supabase.from("providers").select("license_expiry_date").eq("user_id", auth.user.id).maybeSingle();
			if (!cancelled && data?.license_expiry_date) setDate(data.license_expiry_date);
		})();
		return () => {
			cancelled = true;
		};
	}, []);
	async function save() {
		const { data: auth } = await supabase.auth.getUser();
		if (!auth.user || !date) return;
		setSaving(true);
		const { error } = await supabase.from("providers").update({ license_expiry_date: date }).eq("user_id", auth.user.id);
		setSaving(false);
		if (error) return toast.error(error.message);
		toast.success("Licence expiry saved — we'll remind you 60 days before it lapses.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass-panel rounded-2xl p-6 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-primary",
				children: "Licence validity"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground -mt-2",
				children: "Record when your practising licence expires. Your dashboard warns you 60 days before the date, and again once it lapses."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "date",
					value: date,
					onChange: (e) => setDate(e.target.value),
					className: "w-48"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: save,
					disabled: saving || !date,
					children: "Save expiry date"
				})]
			})
		]
	});
}
function StatusBanner({ status }) {
	const map = {
		active: {
			icon: BadgeCheck,
			tone: "border-accent/40 bg-accent/10 text-accent",
			title: "Verified",
			body: "Your credentials have been verified. You can accept bookings."
		},
		pending: {
			icon: Clock,
			tone: "border-amber-500/40 bg-amber-500/10 text-amber-600",
			title: "Under review",
			body: "Our verification team is reviewing your submission. You'll get an email as soon as a decision is made."
		},
		rejected: {
			icon: CircleX,
			tone: "border-destructive/40 bg-destructive/10 text-destructive",
			title: "Action required",
			body: "Your last submission was rejected. Upload clearer documents below and resubmit — it goes straight back into the queue."
		}
	};
	const s = map[status ?? "pending"] ?? map.pending;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-2xl border p-4 flex items-start gap-3 ${s.tone}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "h-5 w-5 mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-semibold text-sm",
			children: s.title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs opacity-90 mt-0.5",
			children: s.body
		})] })]
	});
}
function Field({ label, value, onChange, error, locked, placeholder, hint }) {
	const id = label.replace(/\W+/g, "-").toLowerCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
				htmlFor: id,
				className: "flex items-center gap-1.5",
				children: [label, locked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
					className: "h-3 w-3 text-muted-foreground",
					"aria-label": "Locked"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				id,
				value,
				placeholder,
				disabled: locked,
				onChange: (e) => onChange(e.target.value),
				"aria-invalid": !!error,
				"aria-describedby": error ? `${id}-err` : void 0
			}),
			hint && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: hint
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: `${id}-err`,
				className: "text-xs text-destructive",
				children: error
			})
		]
	});
}
function UploadField({ item, folder, bucket, imagesOnly, value, onChange, error, onUploaded }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUpload, {
			bucket,
			folder,
			label: `${item.label}${item.required ? " *" : ""}`,
			hint: item.hint,
			imagesOnly,
			accept: imagesOnly ? "image/*" : "image/*,application/pdf",
			value,
			onChange,
			onUploaded
		}),
		value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "outline",
			className: "mt-1.5 text-[10px]",
			children: "Ready to submit"
		}),
		error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-destructive mt-1",
			children: error
		})
	] });
}
//#endregion
export { Credentials as component };
