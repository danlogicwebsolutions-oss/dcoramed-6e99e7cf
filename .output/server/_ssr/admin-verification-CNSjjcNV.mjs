import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { $t as History, Bn as ChevronLeft, L as ShieldCheck, Mn as CircleX, Pn as CircleCheck, Pt as LoaderCircle, Ut as Landmark, W as Search, Xt as ImageOff, Yt as Images, gn as ExternalLink, mn as Eye, on as FileText, yn as Download, zn as ChevronRight } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
import { i as roleProfile, r as onboardingRoleFor, t as documentsFor } from "./onboarding-documents-CWktLPYS.mjs";
import { a as providerKindLabel, i as evaluateCredentials } from "./credential-requirements-DB0Z1_x7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as getSignedFileUrl } from "./file-upload-JPws5g5E.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { n as expiryTone, t as expiryStatus } from "./credential-expiry-C9pt_k0z.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as notifyCredentialEvent, t as logCredentialEvent } from "./credential-notify.functions-CDMzS0QH.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BMdcX_eB.mjs";
import { t as E } from "../_libs/jspdf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-verification-CNSjjcNV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function isPdf(path) {
	return path.toLowerCase().endsWith(".pdf");
}
/**
* Admin document inspector: thumbnail strip of every uploaded credential plus
* page-by-page navigation inside multi-page PDFs (via the viewer's #page
* anchor). Every open is reported back so it can be written to the audit log.
*/
function CredentialPreview({ open, onOpenChange, providerName, docs, onViewed }) {
	const available = docs.filter((d) => !!d.path);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [urls, setUrls] = (0, import_react.useState)({});
	const [page, setPage] = (0, import_react.useState)(1);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const current = available[index];
	(0, import_react.useEffect)(() => {
		if (open) {
			setIndex(0);
			setPage(1);
		}
	}, [open]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let cancelled = false;
		(async () => {
			setLoading(true);
			const entries = await Promise.all(available.map(async (d) => [d.path, await getSignedFileUrl(d.path, 600)]));
			if (!cancelled) {
				setUrls(Object.fromEntries(entries));
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [open, docs.map((d) => d.path).join("|")]);
	(0, import_react.useEffect)(() => {
		if (open && current) onViewed?.(current.label);
	}, [open, index]);
	const url = current ? urls[current.path] ?? null : null;
	function step(delta) {
		setIndex((i) => (i + delta + available.length) % available.length);
		setPage(1);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-4xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
				className: "text-base",
				children: ["Credential documents — ", providerName]
			}) }), available.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "py-12 text-center text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageOff, { className: "h-6 w-6 mx-auto mb-2" }), " This applicant has not uploaded any documents yet."]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-1",
						children: available.map((d, i) => {
							const thumb = urls[d.path];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setIndex(i);
									setPage(1);
								},
								className: `shrink-0 w-24 rounded-lg border p-1 text-left transition ${i === index ? "border-accent ring-1 ring-accent" : "border-border hover:bg-secondary"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-16 w-full rounded bg-muted overflow-hidden flex items-center justify-center",
									children: thumb && !isPdf(d.path) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: thumb,
										alt: d.label,
										className: "h-full w-full object-cover",
										loading: "lazy"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-5 w-5 text-muted-foreground" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-[10px] leading-tight text-muted-foreground line-clamp-2",
									children: d.label
								})]
							}, d.path);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => step(-1),
								disabled: available.length < 2,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Previous"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-primary font-medium truncate",
								children: [
									current?.label,
									" · ",
									index + 1,
									" of ",
									available.length
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								onClick: () => step(1),
								disabled: available.length < 2,
								children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-border overflow-hidden bg-muted h-[52vh] flex items-center justify-center",
						children: loading || !url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Preparing secure preview…"]
						}) : current && isPdf(current.path) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							title: current.label,
							src: `${url}#page=${page}&view=FitH`,
							className: "h-full w-full bg-white"
						}, `${current.path}-${page}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: current?.label ?? "document",
							className: "max-h-full max-w-full object-contain"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [current && isPdf(current.path) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									onClick: () => setPage((p) => Math.max(1, p - 1)),
									disabled: page <= 1,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-3.5 w-3.5" }), " Page"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: ["Page ", page]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									onClick: () => setPage((p) => p + 1),
									children: ["Page ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3.5 w-3.5" })]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-muted-foreground",
							children: "Image document"
						}), url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: url,
							target: "_blank",
							rel: "noreferrer",
							className: "inline-flex items-center gap-1.5 text-xs rounded-md border border-border px-3 py-1.5 hover:bg-secondary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " Open full size"]
						})]
					})
				]
			})]
		})
	});
}
var COLUMNS = [
	"created_at",
	"provider_id",
	"action",
	"previous_status",
	"new_status",
	"actor_user_id",
	"paystack_subaccount_code",
	"note"
];
function csvCell(v) {
	return csvSafe(v);
}
function download(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function exportAuditCsv(rows, scope) {
	const body = rows.map((r) => COLUMNS.map((c) => csvCell(r[c])).join(",")).join("\n");
	const csv = `${COLUMNS.join(",")}\n${body}\n`;
	download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `dcoramed-verification-audit-${scope}.csv`);
}
function exportAuditPdf(rows, scope, providerLabel) {
	const doc = new E();
	doc.setFillColor(15, 23, 42);
	doc.rect(0, 0, 210, 24, "F");
	doc.setTextColor(255, 255, 255);
	doc.setFontSize(16);
	doc.text("D-CORAMED", 12, 12);
	doc.setFontSize(9);
	doc.text("Provider verification audit trail", 12, 18);
	doc.setTextColor(0, 0, 0);
	doc.setFontSize(11);
	doc.text(providerLabel ? `Provider: ${providerLabel}` : "Scope: all providers", 12, 34);
	doc.setFontSize(9);
	doc.setTextColor(90, 90, 90);
	doc.text(`Range: ${scope}`, 12, 40);
	doc.text(`Generated: ${(/* @__PURE__ */ new Date()).toLocaleString()} · ${rows.length} entr${rows.length === 1 ? "y" : "ies"}`, 12, 45);
	doc.setDrawColor(20, 184, 166);
	doc.line(12, 48, 198, 48);
	let y = 56;
	doc.setFontSize(8);
	for (const r of rows) {
		if (y > 272) {
			doc.addPage();
			y = 20;
		}
		doc.setTextColor(15, 23, 42);
		doc.text(`${new Date(r.created_at).toLocaleString()} · ${r.action.toUpperCase()}`, 12, y);
		y += 4;
		doc.setTextColor(90, 90, 90);
		const meta = [
			`provider: ${r.provider_id}`,
			`actor: ${r.actor_user_id ?? "system"}`,
			r.previous_status || r.new_status ? `status: ${r.previous_status ?? "—"} → ${r.new_status ?? "—"}` : "",
			r.paystack_subaccount_code ? `subaccount: ${r.paystack_subaccount_code}` : ""
		].filter(Boolean).join("  |  ");
		for (const line of doc.splitTextToSize(meta, 186)) {
			doc.text(line, 12, y);
			y += 4;
		}
		if (r.note) for (const line of doc.splitTextToSize(`note: ${r.note}`, 186)) {
			doc.text(line, 12, y);
			y += 4;
		}
		y += 3;
	}
	const pages = doc.getNumberOfPages();
	for (let i = 1; i <= pages; i++) {
		doc.setPage(i);
		doc.setFontSize(7);
		doc.setTextColor(120, 120, 120);
		doc.text("Immutable NDPA-compliant audit export · D-Coramed / Dan Logic Web Solutions", 12, 290);
		doc.text(`Page ${i} / ${pages}`, 180, 290);
	}
	doc.save(`dcoramed-verification-audit-${scope}.pdf`);
}
/**
* Register-specific vetting checklist. The provider's account role decides
* which identifiers and documents the reviewer must confirm, so nurses are
* checked against NMCN, labs against MLSCN, pharmacies against PCN and so on
* instead of everybody being checked against MDCN/CAC.
*/
function checksForRole(role, isConsultant) {
	const spec = roleProfile(onboardingRoleFor(role));
	const identifierChecks = spec.identifiers.filter((i) => i.required).map((i) => ({
		key: `id_${i.field}`,
		label: `${i.label} verified against the ${spec.register} register`
	}));
	const documentChecks = documentsFor(spec, isConsultant).filter((d) => d.required).map((d) => ({
		key: `doc_${d.field}`,
		label: `${d.label} reviewed`
	}));
	return [
		...identifierChecks,
		...documentChecks,
		{
			key: "bank",
			label: "Paystack settlement subaccount provisioned & validated"
		}
	];
}
var FILTERS = [
	"pending",
	"verified",
	"rejected",
	"all"
];
var SORTS = {
	newest: "Newest first",
	oldest: "Oldest first",
	name: "Name (A–Z)",
	completeness: "Least complete first",
	status: "Status"
};
function AdminVerification() {
	const { user } = useAuth();
	const notify = useServerFn(notifyCredentialEvent);
	const [rows, setRows] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("pending");
	const [q, setQ] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)("newest");
	const [selected, setSelected] = (0, import_react.useState)({});
	const [bulk, setBulk] = (0, import_react.useState)(null);
	const [bulkBusy, setBulkBusy] = (0, import_react.useState)(false);
	const [bulkNote, setBulkNote] = (0, import_react.useState)("");
	async function load() {
		const { data, error } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
		if (error) toast.error(error.message);
		const list = data ?? [];
		const userIds = list.map((p) => p.user_id).filter(Boolean);
		let roleByUser = {};
		if (userIds.length > 0) {
			const { data: roles } = await supabase.from("user_roles").select("user_id, role").in("user_id", userIds);
			for (const r of roles ?? []) {
				const role = String(r.role);
				if (role !== "patient" || !roleByUser[r.user_id]) roleByUser[r.user_id] = role;
			}
		}
		setRows(list.map((p) => ({
			...p,
			account_role: p.user_id ? roleByUser[p.user_id] ?? null : null
		})));
		setSelected({});
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const filtered = (rows ?? []).filter((p) => {
		const s = (p.verification_status ?? "pending").toLowerCase();
		const matchStatus = filter === "all" ? true : filter === "pending" ? s === "pending" || s === "submitted" : filter === "verified" ? s === "verified" || s === "approved" || s === "active" : s === "rejected" || s === "suspended";
		const needle = q.trim().toLowerCase();
		const matchQ = !needle || [
			p.full_name,
			p.email,
			p.mdcn_folio,
			p.smoh_license_number,
			p.cac_rc_number,
			p.paystack_subaccount_code
		].filter(Boolean).some((v) => v.toLowerCase().includes(needle));
		return matchStatus && matchQ;
	}).sort((a, b) => {
		switch (sort) {
			case "oldest": return String(a.created_at).localeCompare(String(b.created_at));
			case "name": return String(a.full_name ?? "").localeCompare(String(b.full_name ?? ""));
			case "status": return String(a.verification_status ?? "").localeCompare(String(b.verification_status ?? ""));
			case "completeness": return evaluateCredentials(a.provider_type, a).completion - evaluateCredentials(b.provider_type, b).completion;
			default: return String(b.created_at).localeCompare(String(a.created_at));
		}
	});
	const selectedRows = filtered.filter((p) => selected[p.id]);
	const blocked = bulk === "approved" ? selectedRows.filter((p) => !p.paystack_subaccount_code || evaluateCredentials(p.provider_type, p).missingRequired.length > 0) : [];
	async function runBulk() {
		if (!bulk) return;
		const targets = bulk === "approved" ? selectedRows.filter((p) => !blocked.includes(p)) : selectedRows;
		if (targets.length === 0) {
			setBulk(null);
			return toast.error("No eligible applications in the selection.");
		}
		setBulkBusy(true);
		let ok = 0;
		for (const p of targets) {
			const newStatus = bulk === "approved" ? "active" : "rejected";
			const prev = (p.verification_status ?? "pending").toLowerCase();
			const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", p.id);
			if (error) {
				toast.error(`${p.full_name}: ${error.message}`);
				continue;
			}
			ok += 1;
			await supabase.from("provider_verification_audit").insert({
				provider_id: p.id,
				actor_user_id: user?.id ?? null,
				action: bulk,
				note: bulkNote ? `Bulk action — ${bulkNote}` : "Bulk action",
				previous_status: prev,
				new_status: newStatus,
				paystack_subaccount_code: p.paystack_subaccount_code ?? null
			});
			notify({ data: {
				providerId: p.id,
				event: bulk,
				reason: bulkNote || void 0
			} }).catch(() => {});
		}
		setBulkBusy(false);
		setBulk(null);
		setBulkNote("");
		toast.success(`${ok} application${ok === 1 ? "" : "s"} ${bulk}.`);
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: ShieldCheck,
		eyebrow: "Platform administration",
		title: "Provider verification queue",
		description: "Review credentials against the official registers, inspect uploaded documents, confirm Paystack settlement provisioning and record every decision to the immutable audit trail.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1.5 flex-wrap",
						children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: filter === f ? "default" : "outline",
							onClick: () => setFilter(f),
							className: "capitalize rounded-xl",
							children: f
						}, f))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": "Search providers",
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Search name, email, MDCN folio, CAC RC or subaccount code",
							className: "pl-9 bg-white/70"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "sort",
							className: "text-xs text-muted-foreground whitespace-nowrap",
							children: "Sort by"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "sort",
							value: sort,
							onChange: (e) => setSort(e.target.value),
							className: "h-9 rounded-xl border border-border bg-white/70 px-2 text-xs text-primary",
							children: Object.entries(SORTS).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: k,
								children: label
							}, k))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditExportPanel, { providers: rows ?? [] }),
			selectedRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-primary font-medium",
						children: [
							selectedRows.length,
							" application",
							selectedRows.length === 1 ? "" : "s",
							" selected"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Bulk reviewer note",
						value: bulkNote,
						onChange: (e) => setBulkNote(e.target.value),
						placeholder: "Reviewer note applied to every selected application",
						className: "flex-1 bg-white/70"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => setBulk("approved"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve selected"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => setBulk("rejected"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject selected"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => setSelected({}),
								children: "Clear"
							})
						]
					})
				]
			}),
			rows !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-muted-foreground px-1",
				children: [
					"Showing ",
					filtered.length,
					" of ",
					rows.length,
					" provider application",
					rows.length === 1 ? "" : "s",
					".",
					filtered.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "ml-2 underline",
						onClick: () => setSelected(Object.fromEntries(filtered.map((p) => [p.id, true]))),
						children: "Select all shown"
					})
				]
			}),
			rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-10 text-center text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin mx-auto mb-2" }), " Loading applications…"]
			}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: ShieldCheck,
				title: "Nothing in this queue",
				description: "No provider applications match this filter right now.",
				hint: "MDCN · CAC · NDPC vetting"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: filtered.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderReviewCard, {
					provider: p,
					actorId: user?.id ?? null,
					onDone: load,
					selected: !!selected[p.id],
					onSelect: (v) => setSelected((s) => ({
						...s,
						[p.id]: v
					}))
				}, p.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: bulk !== null,
				onOpenChange: (o) => !o && setBulk(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
					bulk === "approved" ? "Approve and activate" : "Reject",
					" ",
					selectedRows.length,
					" application",
					selectedRows.length === 1 ? "" : "s",
					"?"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every decision is written to the immutable audit trail and the provider is emailed their new status." }), blocked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-destructive",
							children: [
								blocked.length,
								" will be skipped — incomplete credential file or missing Paystack subaccount:",
								" ",
								blocked.map((b) => b.full_name).join(", ")
							]
						})]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: bulkBusy,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
					disabled: bulkBusy,
					onClick: (e) => {
						e.preventDefault();
						runBulk();
					},
					children: [bulkBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Confirm"]
				})] })] })
			})
		]
	});
}
async function openSigned(path, label, providerId, actorId) {
	if (!path) return toast.error(`${label} was not uploaded.`);
	const [bucket, ...rest] = path.split("/");
	const { data, error } = await supabase.storage.from(bucket).createSignedUrl(rest.join("/"), 120);
	if (error || !data) return toast.error(`Could not open ${label}: ${error?.message}`);
	if (providerId) logCredentialEvent({
		providerId,
		actorUserId: actorId ?? null,
		action: "document_viewed",
		note: `Admin opened ${label}`
	});
	window.open(data.signedUrl, "_blank", "noopener");
}
function AuditExportPanel({ providers }) {
	const [providerId, setProviderId] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function fetchRows() {
		setBusy(true);
		let query = supabase.from("provider_verification_audit").select("*").order("created_at", { ascending: false });
		if (providerId) query = query.eq("provider_id", providerId);
		if (from) query = query.gte("created_at", (/* @__PURE__ */ new Date(`${from}T00:00:00`)).toISOString());
		if (to) query = query.lte("created_at", (/* @__PURE__ */ new Date(`${to}T23:59:59`)).toISOString());
		const { data, error } = await query;
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return null;
		}
		if (!data?.length) {
			toast.error("No audit entries match that scope.");
			return null;
		}
		return data;
	}
	const scope = `${providerId ? "provider" : "all"}-${from || "start"}_${to || "today"}`;
	const label = providers.find((p) => p.id === providerId)?.full_name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-end gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold text-primary mb-1",
				children: "Verification audit export"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "Upload and admin-action timestamps with acting user IDs, for a provider and/or a date range."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "exp-prov",
					className: "block text-[10px] uppercase tracking-wider text-muted-foreground",
					children: "Provider"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					id: "exp-prov",
					value: providerId,
					onChange: (e) => setProviderId(e.target.value),
					className: "h-9 rounded-xl border border-border bg-white/70 px-2 text-xs text-primary max-w-[200px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "All providers"
					}), providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: p.id,
						children: p.full_name
					}, p.id))]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "exp-from",
					className: "block text-[10px] uppercase tracking-wider text-muted-foreground",
					children: "From"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "exp-from",
					type: "date",
					value: from,
					onChange: (e) => setFrom(e.target.value),
					className: "h-9 w-36 bg-white/70"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "exp-to",
					className: "block text-[10px] uppercase tracking-wider text-muted-foreground",
					children: "To"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "exp-to",
					type: "date",
					value: to,
					onChange: (e) => setTo(e.target.value),
					className: "h-9 w-36 bg-white/70"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					disabled: busy,
					onClick: async () => {
						const r = await fetchRows();
						if (r) exportAuditCsv(r, scope);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " CSV"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					disabled: busy,
					onClick: async () => {
						const r = await fetchRows();
						if (r) exportAuditPdf(r, scope, label);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " PDF"]
				})
			]
		})]
	});
}
function ProviderReviewCard({ provider, actorId, onDone, selected, onSelect }) {
	const notify = useServerFn(notifyCredentialEvent);
	const [checks, setChecks] = (0, import_react.useState)({});
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [audit, setAudit] = (0, import_react.useState)(null);
	const [showAudit, setShowAudit] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(false);
	const status = (provider.verification_status ?? "pending").toLowerCase();
	const isActive = provider.is_active !== false;
	const checkList = checksForRole(provider.account_role ?? provider.provider_type, provider.is_consultant === true);
	const allChecked = checkList.every((c) => checks[c.key]);
	const hasSubaccount = !!provider.paystack_subaccount_code;
	const submission = evaluateCredentials(provider.provider_type, provider);
	async function loadAudit() {
		const { data } = await supabase.from("provider_verification_audit").select("*").eq("provider_id", provider.id).order("created_at", { ascending: false });
		setAudit(data ?? []);
	}
	async function decide(decision) {
		if (decision === "approved" && (!allChecked || !hasSubaccount)) return toast.error("Complete the checklist and confirm the Paystack subaccount before approving.");
		const newStatus = decision === "approved" ? "active" : "rejected";
		setBusy(true);
		const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", provider.id);
		if (error) {
			setBusy(false);
			return toast.error(error.message);
		}
		const { error: aErr } = await supabase.from("provider_verification_audit").insert({
			provider_id: provider.id,
			actor_user_id: actorId,
			action: decision,
			note: note || null,
			checklist: checks,
			previous_status: status,
			new_status: newStatus,
			paystack_subaccount_code: provider.paystack_subaccount_code ?? null
		});
		setBusy(false);
		if (aErr) toast.error(`Decision saved, but audit entry failed: ${aErr.message}`);
		else toast.success(decision === "approved" ? "Provider approved and activated." : "Application rejected — the provider can resubmit documents.");
		notify({ data: {
			providerId: provider.id,
			event: decision,
			reason: note || void 0
		} }).catch(() => {});
		if (decision === "approved") notify({ data: {
			providerId: provider.id,
			event: "availability_required"
		} }).catch(() => {});
		setNote("");
		onDone();
	}
	async function setActive(next) {
		if (!next && !note.trim()) return toast.error("Add a short reason in the note field before deactivating this provider.");
		setBusy(true);
		const { error } = await supabase.from("providers").update({
			is_active: next,
			deactivated_at: next ? null : (/* @__PURE__ */ new Date()).toISOString(),
			deactivation_reason: next ? null : note.trim()
		}).eq("id", provider.id);
		if (error) {
			setBusy(false);
			return toast.error(error.message);
		}
		await supabase.from("provider_verification_audit").insert({
			provider_id: provider.id,
			actor_user_id: actorId,
			action: next ? "reactivated" : "deactivated",
			note: next ? note || null : note.trim(),
			previous_status: status,
			new_status: status,
			paystack_subaccount_code: provider.paystack_subaccount_code ?? null
		});
		setBusy(false);
		toast.success(next ? "Provider reactivated — visible to patients again." : "Provider deactivated — hidden from patients.");
		notify({ data: {
			providerId: provider.id,
			event: next ? "account_active" : "deactivated",
			reason: next ? void 0 : note.trim()
		} }).catch(() => {});
		setNote("");
		onDone();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col lg:flex-row gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									"aria-label": `Select ${provider.full_name}`,
									checked: selected,
									onCheckedChange: (v) => onSelect(Boolean(v))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-primary",
									children: provider.full_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${status === "verified" ? "bg-accent/15 text-accent" : status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`,
									children: status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${isActive ? "bg-accent/15 text-accent" : "bg-destructive/10 text-destructive"}`,
									children: isActive ? "visible to patients" : "deactivated"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] uppercase tracking-widest text-muted-foreground",
									children: providerKindLabel(provider.provider_type)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${submission.missingRequired.length === 0 ? "bg-accent/15 text-accent" : "bg-amber-500/15 text-amber-600"}`,
									children: [submission.completion, "% submitted"]
								}),
								(() => {
									const exp = expiryStatus(provider.license_expiry_date);
									if (exp.tier === "ok") return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 ${expiryTone(exp.tier)}`,
										title: exp.message,
										children: ["Licence: ", exp.label]
									});
								})()
							]
						}),
						expiryStatus(provider.license_expiry_date).actionRequired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 text-[11px] text-destructive",
							children: expiryStatus(provider.license_expiry_date).message
						}),
						submission.missingRequired.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 text-[11px] text-amber-600",
							children: ["Missing: ", submission.missingRequired.map((m) => m.label).join(" · ")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground mt-1",
							children: provider.email
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-0.5",
							children: [
								provider.mdcn_folio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "MDCN:"
									}),
									" ",
									provider.mdcn_folio
								] }),
								provider.smoh_license_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "SMOH:"
									}),
									" ",
									provider.smoh_license_number
								] }),
								provider.cac_rc_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "CAC RC:"
									}),
									" ",
									provider.cac_rc_number
								] }),
								provider.ndpc_registration_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "NDPC:"
									}),
									" ",
									provider.ndpc_registration_number
								] }),
								provider.medical_director_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Med. director:"
									}),
									" ",
									provider.medical_director_name
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Bank:"
									}),
									" ",
									provider.bank_name ?? provider.bank_code
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `mt-3 rounded-xl border p-3 text-xs ${hasSubaccount ? "border-accent/40 bg-accent/5" : "border-destructive/40 bg-destructive/5"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-medium text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-3.5 w-3.5" }), " Paystack subaccount provisioning"]
							}), hasSubaccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-muted-foreground",
								children: [
									"Provisioned · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono text-accent",
										children: provider.paystack_subaccount_code
									}),
									" · settlement to ",
									provider.bank_name ?? provider.bank_code,
									" ••••",
									String(provider.nuban_account_number ?? "").slice(-4)
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 text-destructive",
								children: "Not provisioned — the provider must verify their NUBAN in onboarding before approval."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setPreview(true),
									className: "inline-flex items-center gap-1 text-[11px] rounded border border-accent/50 bg-accent/10 px-2 py-1 hover:bg-accent/20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, { className: "h-3 w-3" }), " Preview documents"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
									ok: !!provider.license_document_url,
									label: "Practicing license",
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
									onClick: () => openSigned(provider.license_document_url, "license", provider.id, actorId)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
									ok: !!provider.cac_document_url,
									label: "CAC certificate",
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
									onClick: () => openSigned(provider.cac_document_url, "CAC certificate", provider.id, actorId)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
									ok: !!provider.ndpc_document_url,
									label: "NDPC document",
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3 w-3" }),
									onClick: () => openSigned(provider.ndpc_document_url, "NDPC document", provider.id, actorId)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
									ok: !!provider.photo_url,
									label: "Profile photo",
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" }),
									onClick: () => openSigned(provider.photo_url, "profile photo", provider.id, actorId)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBtn, {
									ok: !!provider.signature_url,
									label: "Signature",
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" }),
									onClick: () => openSigned(provider.signature_url, "signature", provider.id, actorId)
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:w-56 flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegLink, {
							href: "https://portal.mdcn.gov.ng",
							label: "MDCN portal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegLink, {
							href: "https://search.cac.gov.ng",
							label: "CAC registry"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegLink, {
							href: "https://ndpc.gov.ng",
							label: "NDPC portal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy || !allChecked || !hasSubaccount,
							onClick: () => decide("approved"),
							title: allChecked && hasSubaccount ? "" : "Complete the checklist and subaccount provisioning first",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve & activate"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							disabled: busy,
							onClick: () => decide("rejected"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject"]
						}),
						isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "destructive",
							disabled: busy,
							onClick: () => setActive(false),
							title: "Hide this provider from patients (reason required in the note field)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Deactivate provider"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "secondary",
							disabled: busy,
							onClick: () => setActive(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Reactivate provider"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => {
								setShowAudit((s) => !s);
								if (!audit) loadAudit();
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }),
								" ",
								showAudit ? "Hide" : "View",
								" audit log"
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 pt-3 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-semibold text-primary mb-2",
						children: "Credential vetting checklist (all required to approve)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid md:grid-cols-2 gap-2 text-xs",
						children: checkList.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: `${c.key}-${provider.id}`,
							className: "flex items-start gap-2 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								id: `${c.key}-${provider.id}`,
								checked: !!checks[c.key],
								onCheckedChange: (v) => setChecks({
									...checks,
									[c.key]: Boolean(v)
								}),
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: checks[c.key] ? "text-primary" : "text-muted-foreground",
								children: c.label
							})]
						}, c.key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Reviewer note",
						value: note,
						onChange: (e) => setNote(e.target.value),
						className: "mt-3 bg-white/70",
						placeholder: "Reviewer note (stored on the audit trail, e.g. reason for rejection)"
					})
				]
			}),
			showAudit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 pt-3 border-t border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs font-semibold text-primary mb-2",
					children: "Verification audit trail"
				}), audit === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: "Loading…"
				}) : audit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: "No decisions recorded yet for this application."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: audit.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-border bg-white/50 px-3 py-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-primary capitalize",
									children: a.action
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: new Date(a.created_at).toLocaleString()
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-muted-foreground mt-0.5",
								children: [
									a.previous_status,
									" → ",
									a.new_status,
									a.paystack_subaccount_code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono",
										children: a.paystack_subaccount_code
									})] })
								]
							}),
							a.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-primary",
								children: [
									"“",
									a.note,
									"”"
								]
							})
						]
					}, a.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CredentialPreview, {
				open: preview,
				onOpenChange: setPreview,
				providerName: provider.full_name ?? "Provider",
				docs: [
					{
						label: "Practising licence",
						path: provider.license_document_url
					},
					{
						label: "CAC certificate",
						path: provider.cac_document_url
					},
					{
						label: "NDPC certificate",
						path: provider.ndpc_document_url
					},
					{
						label: "Identity photo",
						path: provider.photo_url
					},
					{
						label: "Signature",
						path: provider.signature_url
					}
				],
				onViewed: (label) => {
					logCredentialEvent({
						providerId: provider.id,
						actorUserId: actorId,
						action: "document_viewed",
						note: `Admin previewed ${label}`
					});
					notify({ data: {
						providerId: provider.id,
						event: "document_viewed",
						detail: label
					} }).catch(() => {});
				}
			})
		]
	});
}
function DocBtn({ ok, label, icon, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick,
		disabled: !ok,
		className: "inline-flex items-center gap-1 text-[11px] rounded border border-border px-2 py-1 hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed",
		children: [
			icon,
			" ",
			label,
			" ",
			!ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted-foreground",
				children: "(missing)"
			})
		]
	});
}
function RegLink({ href, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		target: "_blank",
		rel: "noreferrer",
		className: "inline-flex items-center justify-center gap-1.5 text-xs rounded-md border border-border px-3 py-2 hover:bg-secondary",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }),
			" ",
			label
		]
	});
}
//#endregion
export { AdminVerification as component };
