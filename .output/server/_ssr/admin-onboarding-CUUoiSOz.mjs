import { i as __toESM } from "../_runtime.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, i as literalType, n as booleanType, o as objectType, r as enumType, s as recordType, t as arrayType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { J as Search, K as Send, Wt as LoaderCircle, g as UserPlus, nt as RefreshCw, zn as ClipboardList, zt as Mail } from "../_libs/lucide-react.mjs";
import { a as SiteHeader, i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { i as roleProfile, r as onboardingRoleFor, t as documentsFor } from "./onboarding-documents-CWktLPYS.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as FileUpload } from "./file-upload-CpDk58Ef.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-onboarding-CUUoiSOz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Roles that must complete a credential file before going live. */
/**
* Every practitioner / facility account and where it sits in onboarding —
* including accounts that never submitted anything, which is exactly the
* group the verification queue could not previously see.
*/
var listOnboardingPipeline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("3a8a921fcf3ad6d4d31e6ff2b9e9d7b8fdaeeed2816d183a72430a1039b8fc16"));
var chaseSchema = objectType({
	email: stringType().trim().email(),
	fullName: stringType().trim().max(160).optional(),
	missing: arrayType(stringType().max(160)).max(30).default([]),
	note: stringType().trim().max(500).optional()
});
/** Emails an applicant a reminder listing what is still outstanding. */
var chaseOnboarding = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => chaseSchema.parse(d)).handler(createSsrRpc("cf1dab8b9291be03aadb91b43af6eae1e564073813cbc29d91a2b10086d2abd4"));
var submitSchema = objectType({
	userId: stringType().uuid().nullable().optional(),
	role: enumType([
		"doctor",
		"nurse",
		"hospital_admin",
		"lab_admin",
		"pharmacy_admin",
		"hmo_admin"
	]),
	full_name: stringType().trim().min(2).max(160),
	email: stringType().trim().email().max(180),
	specialty: stringType().trim().max(120).optional().or(literalType("")),
	is_consultant: booleanType().optional(),
	values: recordType(stringType(), stringType().max(400)).default({})
});
/**
* Admin-side intake. Lets a verification officer capture a nurse's, lab's or
* hospital's registration numbers and documents on their behalf and drop the
* file straight into the pending review queue.
*/
var adminSubmitOnboarding = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => submitSchema.parse(d)).handler(createSsrRpc("4f1937ceeadb005d7fe534433913d9c3ab433e8435322730458ad4fc1ce0bca6"));
var STATUS_META = {
	not_started: {
		label: "Never started",
		className: "bg-destructive/15 text-destructive"
	},
	incomplete: {
		label: "Incomplete",
		className: "bg-amber-500/15 text-amber-600"
	},
	pending: {
		label: "Awaiting review",
		className: "bg-blue-500/15 text-blue-600"
	},
	verified: {
		label: "Approved",
		className: "bg-[#00A69C]/15 text-blue-600"
	},
	rejected: {
		label: "Rejected",
		className: "bg-destructive/15 text-destructive"
	}
};
var ROLE_LABEL = {
	doctor: "Doctor",
	nurse: "Nurse",
	hospital_admin: "Hospital",
	lab_admin: "Laboratory",
	pharmacy_admin: "Pharmacy",
	hmo_admin: "HMO"
};
function AdminOnboarding() {
	const { primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const loadPipeline = useServerFn(listOnboardingPipeline);
	const [rows, setRows] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("outstanding");
	const [intakeFor, setIntakeFor] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/dashboard",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	const load = (0, import_react.useCallback)(async () => {
		setError(null);
		try {
			setRows(await loadPipeline({ data: void 0 }));
		} catch (e) {
			setError(e?.message ?? "Could not load the queue.");
			setRows([]);
		}
	}, [loadPipeline]);
	(0, import_react.useEffect)(() => {
		if (primaryRole === "platform_admin") load();
	}, [primaryRole, load]);
	const visible = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return (rows ?? []).filter((r) => filter === "all" ? true : filter === "submitted" ? r.status === "pending" || r.status === "verified" : r.status === "not_started" || r.status === "incomplete" || r.status === "rejected").filter((r) => q ? r.fullName.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || (ROLE_LABEL[r.role] ?? r.role).toLowerCase().includes(q) : true).sort((a, b) => a.status.localeCompare(b.status) || a.fullName.localeCompare(b.fullName));
	}, [
		rows,
		query,
		filter
	]);
	const counts = (0, import_react.useMemo)(() => {
		const c = {};
		for (const r of rows ?? []) c[r.status] = (c[r.status] ?? 0) + 1;
		return c;
	}, [rows]);
	if (authLoading || primaryRole !== "platform_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen premium-backdrop grid place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-muted-foreground text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-accent" }), " Confirming your administrator session…"]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen premium-backdrop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
				icon: ClipboardList,
				eyebrow: "Verification operations",
				title: "Onboarding Queue",
				description: "Every doctor, nurse, hospital, laboratory, pharmacy and HMO account, and exactly what each one still owes you.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-2" }), " Refresh"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => setIntakeFor("new"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4 mr-2" }), " Capture documents"]
				})] }),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 md:grid-cols-5 gap-3",
						children: Object.keys(STATUS_META).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "glass-panel rounded-xl p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-2xl font-bold text-primary",
								children: counts[s] ?? 0
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: STATUS_META[s].label
							})]
						}, s))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Search by name, email or role",
								className: "pl-9"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: filter === "outstanding" ? "default" : "outline",
									size: "sm",
									onClick: () => setFilter("outstanding"),
									children: "Needs attention"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: filter === "submitted" ? "default" : "outline",
									size: "sm",
									onClick: () => setFilter("submitted"),
									children: "Submitted"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: filter === "all" ? "default" : "outline",
									size: "sm",
									onClick: () => setFilter("all"),
									children: "All accounts"
								})
							]
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "glass-panel rounded-2xl p-4 text-sm text-destructive",
						children: error
					}),
					rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass-panel rounded-2xl p-10 grid place-items-center text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-accent mb-2" }), " Loading accounts…"]
					}) : visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						icon: ClipboardList,
						title: "Nothing waiting",
						description: "Every account in this view has a complete, approved credential file."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: visible.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipelineCard, {
							row: r,
							onIntake: () => setIntakeFor(r),
							onDone: load
						}, r.userId))
					}),
					intakeFor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntakeForm, {
						row: intakeFor === "new" ? null : intakeFor,
						onClose: () => setIntakeFor(null),
						onSaved: () => {
							setIntakeFor(null);
							load();
						}
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function PipelineCard({ row, onIntake, onDone }) {
	const chase = useServerFn(chaseOnboarding);
	const [sending, setSending] = (0, import_react.useState)(false);
	const meta = STATUS_META[row.status];
	async function sendReminder() {
		if (!row.email) return toast.error("This account has no email address on file.");
		setSending(true);
		try {
			await chase({ data: {
				email: row.email,
				fullName: row.fullName,
				missing: row.missing
			} });
			toast.success(`Reminder sent to ${row.email}`);
			onDone();
		} catch (e) {
			toast.error(e?.message ?? "The reminder could not be sent.");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "glass-panel rounded-2xl p-4 sm:p-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-primary",
								children: row.fullName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: ROLE_LABEL[row.role] ?? row.role
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[11px] font-semibold rounded-full px-2.5 py-0.5 ${meta.className}`,
								children: meta.label
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground mt-1 break-all",
						children: row.email || "No email on file"
					}),
					row.missing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Outstanding: "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-primary",
								children: row.missing.slice(0, 8).join(", ")
							}),
							row.missing.length > 8 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground",
								children: [
									" +",
									row.missing.length - 8,
									" more"
								]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => void sendReminder(),
					disabled: sending,
					children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-2" }), " Chase"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: onIntake,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), " Capture on their behalf"]
				})]
			})]
		})
	});
}
function IntakeForm({ row, onClose, onSaved }) {
	const submit = useServerFn(adminSubmitOnboarding);
	const [role, setRole] = (0, import_react.useState)(onboardingRoleFor(row?.role ?? "doctor"));
	const [fullName, setFullName] = (0, import_react.useState)(row?.fullName ?? "");
	const [email, setEmail] = (0, import_react.useState)(row?.email ?? "");
	const [specialty, setSpecialty] = (0, import_react.useState)("");
	const [isConsultant, setIsConsultant] = (0, import_react.useState)(false);
	const [values, setValues] = (0, import_react.useState)({});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const spec = (0, import_react.useMemo)(() => roleProfile(role), [role]);
	const docs = (0, import_react.useMemo)(() => documentsFor(spec, isConsultant), [spec, isConsultant]);
	async function save() {
		setSaving(true);
		try {
			await submit({ data: {
				userId: row?.userId ?? null,
				role,
				full_name: fullName,
				email,
				specialty,
				is_consultant: isConsultant,
				values
			} });
			toast.success("Credential file saved and queued for review.");
			onSaved();
		} catch (e) {
			toast.error(e?.message ?? "Could not save this credential file.");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5 sm:p-6 space-y-5 border-2 border-accent/40",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold text-primary",
					children: row ? `Capture documents for ${row.fullName}` : "Capture documents for a new applicant"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: onClose,
					children: "Close"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid sm:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Account type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: role,
							onChange: (e) => setRole(e.target.value),
							disabled: Boolean(row),
							className: "w-full h-10 rounded-md border border-border bg-background px-3 text-sm disabled:opacity-60",
							children: Object.keys(ROLE_LABEL).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: onboardingRoleFor(r),
								children: ROLE_LABEL[r]
							}, r))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Registered with" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: spec.register,
							readOnly: true,
							className: "bg-muted/40"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "io-name",
							children: spec.isFacility ? "Facility name" : "Full name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "io-name",
							value: fullName,
							onChange: (e) => setFullName(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "io-email",
							children: "Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "io-email",
							type: "email",
							value: email,
							onChange: (e) => setEmail(e.target.value)
						})]
					}),
					!spec.isFacility && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "io-spec",
							children: "Specialty"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "io-spec",
							value: specialty,
							onChange: (e) => setSpecialty(e.target.value)
						})]
					}),
					spec.hasConsultantOption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm mt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							checked: isConsultant,
							onCheckedChange: (v) => setIsConsultant(Boolean(v))
						}), "Consultant / specialist"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold uppercase tracking-widest text-accent mb-2",
				children: "Registration numbers"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid sm:grid-cols-2 gap-4",
				children: spec.identifiers.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: `io-${i.field}`,
						children: [
							i.label,
							" ",
							i.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-destructive",
								children: "*"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `io-${i.field}`,
						type: i.type === "date" ? "date" : "text",
						placeholder: i.placeholder ?? "",
						value: values[i.field] ?? "",
						onChange: (e) => setValues((v) => ({
							...v,
							[i.field]: i.uppercase ? e.target.value.toUpperCase() : e.target.value
						}))
					})]
				}, i.field))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold uppercase tracking-widest text-accent mb-2",
				children: "Documents"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid sm:grid-cols-2 gap-4",
				children: docs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUpload, {
					bucket: d.bucket,
					folder: d.folder,
					label: `${d.label}${d.required ? " *" : ""}`,
					...d.accept ? { accept: d.accept } : {},
					...d.imagesOnly ? { imagesOnly: true } : {},
					...values[d.field] ? { value: values[d.field] } : {},
					onChange: (path) => setValues((v) => ({
						...v,
						[d.field]: path
					}))
				}, d.field))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => void save(),
					disabled: saving || !fullName.trim() || !email.trim(),
					children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), " Save to review queue"]
				})]
			})
		]
	});
}
//#endregion
export { AdminOnboarding as component };
