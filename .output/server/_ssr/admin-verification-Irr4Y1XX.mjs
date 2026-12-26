import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as isAuthClaimError, n as ensureValidSession, r as hardSignOut } from "./session-guard-DRlqfnfN.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { $t as Landmark, En as ExternalLink, H as ShieldCheck, Hn as CircleX, J as Search, Ln as Clock, U as ShieldAlert, Wn as CircleCheck, Wt as LoaderCircle, Xn as ChevronLeft, Yn as ChevronRight, an as ImageOff, cn as History, in as Images, kn as Download, kr as ArrowLeft, nt as RefreshCw, vn as FileText, wn as Eye } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as csvSafe } from "./csv-safe-BwgVT80r.mjs";
import { n as PageShell, t as EmptyState } from "./page-shell-As-1xlSs.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { i as roleProfile, r as onboardingRoleFor, t as documentsFor } from "./onboarding-documents-CWktLPYS.mjs";
import { a as providerKindLabel, i as evaluateCredentials } from "./credential-requirements-DB0Z1_x7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as getSignedFileUrl } from "./file-upload-CpDk58Ef.mjs";
import { t as expiryStatus } from "./credential-expiry-C9pt_k0z.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as notifyCredentialEvent, t as logCredentialEvent } from "./credential-notify.functions-CV13gDPv.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BMdcX_eB.mjs";
import { t as E } from "../_libs/jspdf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-verification-Irr4Y1XX.js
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
function expiryToneSolid(tier) {
	if (tier === "expired") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
	if (tier === "expiring") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
	if (tier === "warning") return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
	return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
}
function statusBadge(status) {
	if (status === "verified" || status === "approved" || status === "active") return "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]";
	if (status === "rejected" || status === "suspended") return "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]";
	return "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]";
}
function AdminVerification() {
	const { user, primaryRole, loading: authLoading } = useAuth();
	const nav = useNavigate();
	const notify = useServerFn(notifyCredentialEvent);
	const [rows, setRows] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("pending");
	const [q, setQ] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)("newest");
	const [selected, setSelected] = (0, import_react.useState)({});
	const [bulk, setBulk] = (0, import_react.useState)(null);
	const [bulkBusy, setBulkBusy] = (0, import_react.useState)(false);
	const [bulkNote, setBulkNote] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [refreshing, setRefreshing] = (0, import_react.useState)(false);
	const loadGuard = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!authLoading && primaryRole !== "platform_admin") nav({
			to: "/admin-login",
			replace: true
		});
	}, [
		authLoading,
		primaryRole,
		nav
	]);
	const load = (0, import_react.useCallback)(async (showRefreshing = false) => {
		if (showRefreshing) setRefreshing(true);
		else setLoading(true);
		setLoadError(null);
		const check = await ensureValidSession();
		if (check.status === "expired") {
			await hardSignOut("/admin-login", "session-expired");
			return;
		}
		if (check.status === "anonymous") {
			nav({
				to: "/admin-login",
				replace: true
			});
			return;
		}
		const { data, error } = await supabase.from("providers").select("*").order("created_at", { ascending: false });
		if (error) {
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
			setLoadError(error.message);
			setLoading(false);
			setRefreshing(false);
			return;
		}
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
		setLoading(false);
		setRefreshing(false);
	}, [nav]);
	(0, import_react.useEffect)(() => {
		if (primaryRole === "platform_admin" && !loadGuard.current) {
			loadGuard.current = true;
			load();
		}
	}, [primaryRole, load]);
	const filtered = (0, import_react.useMemo)(() => {
		return (rows ?? []).filter((p) => {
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
			].filter(Boolean).some((v) => String(v).toLowerCase().includes(needle));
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
	}, [
		rows,
		filter,
		q,
		sort
	]);
	const selectedRows = filtered.filter((p) => selected[p.id]);
	const blocked = bulk === "approved" ? selectedRows.filter((p) => !p.paystack_subaccount_code || evaluateCredentials(p.provider_type, p).missingRequired.length > 0) : [];
	const total = rows?.length ?? 0;
	const pendingCount = (rows ?? []).filter((p) => ["pending", "submitted"].includes(String(p.verification_status ?? "pending").toLowerCase())).length;
	const verifiedCount = (rows ?? []).filter((p) => [
		"verified",
		"approved",
		"active"
	].includes(String(p.verification_status ?? "").toLowerCase())).length;
	const rejectedCount = (rows ?? []).filter((p) => ["rejected", "suspended"].includes(String(p.verification_status ?? "").toLowerCase())).length;
	const deactivatedCount = (rows ?? []).filter((p) => p.is_active === false).length;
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
		setRows((list) => (list ?? []).map((p) => targets.some((t) => t.id === p.id) ? {
			...p,
			verification_status: bulk === "approved" ? "active" : "rejected"
		} : p));
		setBulkBusy(false);
		setBulk(null);
		setBulkNote("");
		toast.success(`${ok} application${ok === 1 ? "" : "s"} ${bulk}.`);
		load(true);
	}
	if (authLoading || primaryRole !== "platform_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-[#0F766E]" }), " Confirming your super admin session…"]
		})
	});
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-[#64748B] text-sm bg-white border border-[#E2E8F0] rounded-2xl px-5 py-4 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-[#0F766E]" }), " Loading verification queue…"]
		})
	});
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-[#F0FDF9] grid place-items-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-8 w-8 text-[#DC2626] mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-bold text-[#0F172A]",
					children: "Verification queue didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#64748B]",
					children: "Providers could not be reached. Try again."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-[#64748B] break-words bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2",
					children: loadError
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => void load(),
						className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-2" }), " Retry"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void hardSignOut("/admin-login"),
						className: "bg-white border-[#CBD5E1] text-[#334155]",
						children: "Sign out"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		icon: ShieldCheck,
		eyebrow: "Platform administration",
		title: "Provider verification queue",
		description: "Review credentials against the official registers, inspect uploaded documents, confirm Paystack settlement provisioning and record every decision to the immutable audit trail.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin",
							className: "inline-flex items-center gap-1 text-sm font-bold text-[#0F766E] hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back to Admin Console"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin-hospitals",
							className: "inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline",
							children: "Hospitals"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-auto text-xs text-[#64748B]",
							children: refreshing ? "Refreshing…" : "Decisions save to the audit trail instantly"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						{
							label: "Total applications",
							value: String(total),
							sub: `${deactivatedCount} deactivated`,
							box: "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
						},
						{
							label: "Pending review",
							value: String(pendingCount),
							sub: "Needs a decision",
							box: "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
						},
						{
							label: "Verified / active",
							value: String(verifiedCount),
							sub: "Bookable once availability is set",
							box: "bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]"
						},
						{
							label: "Rejected / suspended",
							value: String(rejectedCount),
							sub: "Can resubmit documents",
							box: "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
						}
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `h-11 w-11 shrink-0 rounded-xl grid place-items-center border ${s.box}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#64748B] font-semibold",
								children: s.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xl font-extrabold text-[#0F172A] leading-tight",
								children: s.value
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[#64748B]",
								children: s.sub
							})
						] })]
					}, s.label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex flex-col md:flex-row md:items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1.5 flex-wrap",
							children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => setFilter(f),
								className: filter === f ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold capitalize rounded-xl" : "bg-white text-[#334155] border border-[#E2E8F0] font-bold capitalize rounded-xl hover:border-[#0F766E]",
								children: [f, f === "pending" ? ` (${pendingCount})` : f === "verified" ? ` (${verifiedCount})` : f === "rejected" ? ` (${rejectedCount})` : ""]
							}, f))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Search providers",
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "Search name, email, MDCN folio, CAC RC or subaccount code",
								className: "pl-9 bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "sort",
									className: "text-xs text-[#64748B] whitespace-nowrap font-semibold",
									children: "Sort by"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "sort",
									value: sort,
									onChange: (e) => setSort(e.target.value),
									className: "h-9 rounded-xl border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A]",
									children: Object.entries(SORTS).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: k,
										children: label
									}, k))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => void load(true),
									disabled: refreshing,
									className: "bg-white border border-[#E2E8F0] text-[#334155] font-bold",
									children: [refreshing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Refresh"]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditExportPanel, { providers: rows ?? [] }),
				selectedRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-[#92400E] font-bold shrink-0",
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
							className: "flex-1 bg-white border-[#E2E8F0] text-[#0F172A]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: () => setBulk("approved"),
									className: "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve selected"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: () => setBulk("rejected"),
									className: "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject selected"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => setSelected({}),
									className: "bg-white border border-[#E2E8F0] text-[#334155]",
									children: "Clear"
								})
							]
						})
					]
				}),
				rows !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-[#64748B] px-1",
					children: [
						"Showing ",
						filtered.length,
						" of ",
						rows.length,
						" provider application",
						rows.length === 1 ? "" : "s",
						".",
						filtered.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "ml-2 underline font-bold text-[#0F766E]",
							onClick: () => setSelected(Object.fromEntries(filtered.map((p) => [p.id, true]))),
							children: "Select all shown"
						})
					]
				}),
				rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center text-sm text-[#64748B]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin mx-auto mb-2 text-[#0F766E]" }), " Loading applications…"]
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
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
						className: "bg-white border-[#E2E8F0] text-[#0F172A]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, {
							className: "text-[#0F172A]",
							children: [
								bulk === "approved" ? "Approve and activate" : "Reject",
								" ",
								selectedRows.length,
								" application",
								selectedRows.length === 1 ? "" : "s",
								"?"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 text-xs text-[#64748B]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every decision is written to the immutable audit trail and the provider is emailed their new status." }), blocked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[#DC2626] font-semibold bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-2",
									children: [
										blocked.length,
										" will be skipped — incomplete credential file or missing Paystack subaccount: ",
										blocked.map((b) => b.full_name).join(", ")
									]
								})]
							})
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
							disabled: bulkBusy,
							className: "bg-white border-[#E2E8F0] text-[#334155]",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogAction, {
							disabled: bulkBusy,
							onClick: (e) => {
								e.preventDefault();
								runBulk();
							},
							className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white",
							children: [bulkBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Confirm"]
						})] })]
					})
				})
			]
		})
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
		className: "bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex flex-col lg:flex-row lg:items-end gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs font-bold text-[#0F172A] mb-1 flex items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-3.5 w-3.5 text-[#0F766E]" }), " Verification audit export"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-[#64748B]",
				children: "Upload and admin-action timestamps with acting user IDs, for a provider and/or a date range."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "exp-prov",
					className: "block text-[10px] uppercase tracking-wider text-[#64748B] font-bold",
					children: "Provider"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					id: "exp-prov",
					value: providerId,
					onChange: (e) => setProviderId(e.target.value),
					className: "h-9 rounded-xl border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A] max-w-[200px]",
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
					className: "block text-[10px] uppercase tracking-wider text-[#64748B] font-bold",
					children: "From"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "exp-from",
					type: "date",
					value: from,
					onChange: (e) => setFrom(e.target.value),
					className: "h-9 w-36 bg-white border-[#E2E8F0] text-[#0F172A]"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "exp-to",
					className: "block text-[10px] uppercase tracking-wider text-[#64748B] font-bold",
					children: "To"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "exp-to",
					type: "date",
					value: to,
					onChange: (e) => setTo(e.target.value),
					className: "h-9 w-36 bg-white border-[#E2E8F0] text-[#0F172A]"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					disabled: busy,
					onClick: async () => {
						const r = await fetchRows();
						if (r) exportAuditCsv(r, scope);
					},
					className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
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
					className: "bg-white border-[#E2E8F0] text-[#334155] font-bold",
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
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const status = (provider.verification_status ?? "pending").toLowerCase();
	const isActive = provider.is_active !== false;
	const checkList = checksForRole(provider.account_role ?? provider.provider_type, provider.is_consultant === true);
	const checkedCount = checkList.filter((c) => checks[c.key]).length;
	const allChecked = checkList.every((c) => checks[c.key]);
	const hasSubaccount = !!provider.paystack_subaccount_code;
	const submission = evaluateCredentials(provider.provider_type, provider);
	const exp = expiryStatus(provider.license_expiry_date);
	async function loadAudit() {
		const { data } = await supabase.from("provider_verification_audit").select("*").eq("provider_id", provider.id).order("created_at", { ascending: false });
		setAudit(data ?? []);
	}
	async function decide(decision) {
		if (decision === "approved" && (!allChecked || !hasSubaccount)) return toast.error("Complete the checklist and confirm the Paystack subaccount before approving.");
		if (decision === "rejected" && !note.trim()) return toast.error("Add a short reason in the note field before rejecting.");
		const newStatus = decision === "approved" ? "active" : "rejected";
		setBusy(true);
		const { error } = await supabase.from("providers").update({ verification_status: newStatus }).eq("id", provider.id);
		if (error) {
			setBusy(false);
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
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
		setConfirm(null);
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
			if (isAuthClaimError(error)) return void hardSignOut("/admin-login", "session-expired");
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
		setConfirm(null);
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
		className: "bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-5",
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
									className: "font-bold text-[#0F172A]",
									children: provider.full_name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${statusBadge(status)}`,
									children: status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${isActive ? "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]" : "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"}`,
									children: isActive ? "visible to patients" : "deactivated"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] uppercase tracking-widest text-[#64748B] font-semibold",
									children: providerKindLabel(provider.provider_type)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${submission.missingRequired.length === 0 ? "bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]" : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]"}`,
									children: [submission.completion, "% submitted"]
								}),
								exp.tier !== "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-[10px] uppercase tracking-widest rounded-full border px-2 py-0.5 font-bold ${expiryToneSolid(exp.tier)}`,
									title: exp.message,
									children: ["Licence: ", exp.label]
								})
							]
						}),
						exp.actionRequired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 text-[11px] text-[#DC2626] font-semibold",
							children: exp.message
						}),
						submission.missingRequired.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 text-[11px] text-[#92400E] font-semibold bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2",
							children: ["Missing: ", submission.missingRequired.map((m) => m.label).join(" · ")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-[#64748B] mt-1",
							children: [
								provider.email,
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3" }),
										" Applied ",
										provider.created_at ? new Date(provider.created_at).toLocaleDateString("en-NG", {
											day: "numeric",
											month: "short",
											year: "numeric"
										}) : "—"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-0.5 text-[#0F172A]",
							children: [
								provider.mdcn_folio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "MDCN:"
									}),
									" ",
									provider.mdcn_folio
								] }),
								provider.smoh_license_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "SMOH:"
									}),
									" ",
									provider.smoh_license_number
								] }),
								provider.cac_rc_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "CAC RC:"
									}),
									" ",
									provider.cac_rc_number
								] }),
								provider.ndpc_registration_number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "NDPC:"
									}),
									" ",
									provider.ndpc_registration_number
								] }),
								provider.medical_director_name && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "Med. director:"
									}),
									" ",
									provider.medical_director_name
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "Bank:"
									}),
									" ",
									provider.bank_name ?? provider.bank_code
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#64748B]",
										children: "Checklist:"
									}),
									" ",
									checkedCount,
									"/",
									checkList.length,
									" checked"
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `mt-3 rounded-xl border p-3 text-xs ${hasSubaccount ? "border-[#BBF7D0] bg-[#F0FDF4]" : "border-[#FECACA] bg-[#FEF2F2]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-bold text-[#0F172A]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-3.5 w-3.5 text-[#0F766E]" }), " Paystack subaccount provisioning"]
							}), hasSubaccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-[#334155]",
								children: [
									"Provisioned · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono text-[#166534] font-bold",
										children: provider.paystack_subaccount_code
									}),
									" · settlement to ",
									provider.bank_name ?? provider.bank_code,
									" ••••",
									String(provider.nuban_account_number ?? "").slice(-4)
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 text-[#DC2626] font-semibold",
								children: "Not provisioned — the provider must verify their NUBAN in onboarding before approval."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setPreview(true),
									className: "inline-flex items-center gap-1 text-[11px] font-bold rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] px-2 py-1 hover:bg-[#DCFCE7]",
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
					className: "lg:w-56 flex flex-col gap-2 shrink-0",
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
							onClick: () => setConfirm("approved"),
							title: allChecked && hasSubaccount ? "" : "Complete the checklist and subaccount provisioning first",
							className: "bg-[#16A34A] hover:bg-[#15803D] text-white font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Approve & activate"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy,
							onClick: () => setConfirm("rejected"),
							className: "bg-white border border-[#E2E8F0] text-[#334155] font-bold hover:border-[#DC2626] hover:text-[#DC2626]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Reject"]
						}),
						isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy,
							onClick: () => setConfirm("deactivate"),
							title: "Hide this provider from patients (reason required in the note field)",
							className: "bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Deactivate provider"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							disabled: busy,
							onClick: () => setConfirm("reactivate"),
							className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Reactivate provider"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => {
								setShowAudit((s) => !s);
								if (!audit) loadAudit();
							},
							className: "bg-white border border-[#E2E8F0] text-[#334155] font-bold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }),
								" ",
								showAudit ? "Hide" : "View",
								" audit log"
							]
						}),
						confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold text-[#92400E]",
									children: confirm === "approved" ? `Approve ${provider.full_name}?` : confirm === "rejected" ? `Reject ${provider.full_name}?` : confirm === "deactivate" ? `Deactivate ${provider.full_name}?` : `Reactivate ${provider.full_name}?`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[#64748B]",
									children: confirm === "approved" ? "They become active and bookable once availability is set. A note is stored on the audit trail." : confirm === "rejected" ? "They can resubmit documents. Add a reason in the note field below first." : confirm === "deactivate" ? "Hidden from patients immediately. Verification and payout account are untouched." : "Visible to patients again."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										disabled: busy,
										onClick: () => {
											if (confirm === "approved") decide("approved");
											if (confirm === "rejected") decide("rejected");
											if (confirm === "deactivate") setActive(false);
											if (confirm === "reactivate") setActive(true);
										},
										className: "bg-[#0F766E] hover:bg-[#0D5C56] text-white font-bold",
										children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : "Confirm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setConfirm(null),
										className: "bg-white border border-[#E2E8F0] text-[#334155]",
										children: "Cancel"
									})]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 pt-3 border-t border-[#E2E8F0]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold text-[#0F172A]",
							children: "Credential vetting checklist (all required to approve)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-bold text-[#64748B]",
							children: [
								checkedCount,
								"/",
								checkList.length
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-[#0F766E] transition-all",
							style: { width: `${checkList.length ? Math.round(checkedCount / checkList.length * 100) : 0}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid md:grid-cols-2 gap-2 text-xs mt-2",
						children: checkList.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: `${c.key}-${provider.id}`,
							className: "flex items-start gap-2 cursor-pointer bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								id: `${c.key}-${provider.id}`,
								checked: !!checks[c.key],
								onCheckedChange: (v) => setChecks({
									...checks,
									[c.key]: Boolean(v)
								}),
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: checks[c.key] ? "text-[#0F172A] font-semibold" : "text-[#64748B]",
								children: c.label
							})]
						}, c.key))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Reviewer note",
						value: note,
						onChange: (e) => setNote(e.target.value),
						className: "mt-3 bg-white border-[#E2E8F0] text-[#0F172A]",
						placeholder: "Reviewer note (stored on the audit trail, e.g. reason for rejection)"
					}),
					!allChecked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-[#92400E] mt-1 font-semibold",
						children: "Approve stays disabled until every checklist item is ticked and the Paystack subaccount is confirmed."
					})
				]
			}),
			showAudit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 pt-3 border-t border-[#E2E8F0]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs font-bold text-[#0F172A] mb-2",
					children: "Verification audit trail"
				}), audit === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-[#64748B]",
					children: "Loading…"
				}) : audit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-[#64748B]",
					children: "No decisions recorded yet for this application."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: audit.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-[#0F172A] capitalize",
									children: a.action
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#64748B]",
									children: new Date(a.created_at).toLocaleString()
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[#64748B] mt-0.5",
								children: [
									a.previous_status,
									" → ",
									a.new_status,
									a.paystack_subaccount_code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono text-[#0F172A]",
										children: a.paystack_subaccount_code
									})] })
								]
							}),
							a.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-[#0F172A]",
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
		className: "inline-flex items-center gap-1 text-[11px] font-semibold rounded-lg border border-[#E2E8F0] bg-white text-[#334155] px-2 py-1 hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed",
		children: [
			icon,
			" ",
			label,
			" ",
			!ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[#94A3B8]",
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
		className: "inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg border border-[#E2E8F0] bg-white text-[#334155] px-3 py-2 hover:bg-[#F1F5F9] hover:text-[#0F766E]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }),
			" ",
			label
		]
	});
}
//#endregion
export { AdminVerification as component };
