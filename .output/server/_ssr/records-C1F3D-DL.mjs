import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $t as History, L as ShieldCheck, Pt as LoaderCircle, S as Trash2, X as RotateCcw, at as Plus, cn as FileExclamationPoint, on as FileText, v as Upload, yn as Download } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as logMedicalAccess } from "./access-log.functions-BfGdzjjp.mjs";
import { o as validateUploadFile, t as DOCUMENT_TYPES } from "./credential-requirements-DB0Z1_x7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as getOrCreatePatient } from "./patient-record.functions-uw9Au-mB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/records-C1F3D-DL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BUCKET = "patient-documents";
/**
* Versioned document shelf inside the patient's own health record.
* Re-uploading under an existing document creates a new version; older
* versions stay visible as history. Removal is a soft delete so the audit
* trail (who, when) survives — the database blocks hard deletes.
*/
function PatientDocumentLibrary({ userId, patientId }) {
	const [docs, setDocs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [title, setTitle] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [openHistory, setOpenHistory] = (0, import_react.useState)(null);
	const [targetGroup, setTargetGroup] = (0, import_react.useState)(null);
	const inputRef = (0, import_react.useRef)(null);
	async function load() {
		const { data, error } = await supabase.from("patient_documents").select("*").eq("patient_user_id", userId).order("version", { ascending: false });
		if (error) toast.error(error.message);
		setDocs(data ?? []);
		setLoading(false);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [userId]);
	const groups = Object.values(docs.reduce((acc, d) => {
		(acc[d.doc_group_id] ||= []).push(d);
		return acc;
	}, {})).map((versions) => {
		const sorted = [...versions].sort((a, b) => b.version - a.version);
		return {
			groupId: sorted[0].doc_group_id,
			current: sorted[0],
			history: sorted.slice(1)
		};
	}).sort((a, b) => a.current.updated_at < b.current.updated_at ? 1 : -1);
	function beginUpload(group) {
		setTargetGroup(group);
		if (!group && !title.trim()) {
			toast.error("Give the document a title first, e.g. “Blood test — Jan 2026”.");
			return;
		}
		inputRef.current?.click();
	}
	async function upload(file) {
		const invalid = validateUploadFile(file, DOCUMENT_TYPES, 8);
		if (invalid) return toast.error(invalid);
		setBusy(true);
		const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
		const path = `${userId}/${crypto.randomUUID()}.${ext || "bin"}`;
		const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
			cacheControl: "3600",
			upsert: false,
			contentType: file.type
		});
		if (upErr) {
			setBusy(false);
			return toast.error(`Upload failed: ${upErr.message}`);
		}
		const row = targetGroup ? {
			doc_group_id: targetGroup.groupId,
			version: targetGroup.current.version + 1,
			title: targetGroup.current.title,
			note: note.trim() || targetGroup.current.note
		} : {
			version: 1,
			title: title.trim(),
			note: note.trim() || null
		};
		const { error } = await supabase.from("patient_documents").insert({
			...row,
			patient_user_id: userId,
			patient_id: patientId,
			file_path: `${BUCKET}/${path}`,
			file_name: file.name,
			content_type: file.type || null,
			size_bytes: file.size,
			uploaded_by: userId,
			uploader_role: "patient"
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		toast.success(targetGroup ? `New version saved (v${targetGroup.current.version + 1}).` : "Document added to your record.");
		setTitle("");
		setNote("");
		setTargetGroup(null);
		load();
	}
	async function download(doc) {
		const key = doc.file_path.replace(`${BUCKET}/`, "");
		const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(key, 120);
		if (error || !data) return toast.error("Could not open that file. Try again in a moment.");
		window.open(data.signedUrl, "_blank", "noopener,noreferrer");
	}
	async function remove(doc) {
		const { error } = await supabase.from("patient_documents").update({
			deleted_at: (/* @__PURE__ */ new Date()).toISOString(),
			deleted_by: userId
		}).eq("id", doc.id);
		if (error) return toast.error(error.message);
		await supabase.storage.from(BUCKET).remove([doc.file_path.replace(`${BUCKET}/`, "")]);
		toast.success("Removed from your record. The change is timestamped in your history.");
		load();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "glass-panel border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4 text-accent" }), " Document history"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Scans, lab results and referral letters you keep in your record. Every re-upload is saved as a new version with its own timestamp — you can download or remove them at any time, and only providers you have booked can view them."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: inputRef,
					type: "file",
					className: "hidden",
					accept: "image/*,application/pdf",
					onChange: (e) => {
						const f = e.target.files?.[0];
						e.target.value = "";
						if (f) upload(f);
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-[1fr_1fr_auto] items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "doc-title",
							children: "Document title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "doc-title",
							value: title,
							maxLength: 120,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "e.g. Chest X-ray report"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "doc-note",
							children: "Note (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "doc-note",
							value: note,
							maxLength: 200,
							onChange: (e) => setNote(e.target.value),
							placeholder: "e.g. from Lagos Diagnostics"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => beginUpload(null),
							disabled: busy,
							children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), " Upload"]
						})
					]
				}),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm text-muted-foreground",
					children: "Loading your documents…"
				}) : groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground",
					children: "No documents yet. Upload a scan or lab report to keep it with your record."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: groups.map((g) => {
						const removed = !!g.current.deleted_at;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-border/70 bg-background/40 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-[200px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `font-medium ${removed ? "line-through text-muted-foreground" : "text-primary"}`,
													children: g.current.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													children: ["v", g.current.version]
												}),
												removed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													className: "text-destructive",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileExclamationPoint, { className: "h-3 w-3 mr-1" }), " Removed"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-muted-foreground mt-1 break-all",
											children: [
												g.current.file_name,
												g.current.size_bytes ? ` · ${(g.current.size_bytes / 1024).toFixed(0)} KB` : "",
												" · last updated ",
												new Date(g.current.updated_at).toLocaleString()
											]
										}),
										g.current.note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted-foreground mt-1",
											children: g.current.note
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1",
									children: [!removed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => download(g.current),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Download"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => beginUpload(g),
											disabled: busy,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), " New version"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "ghost",
											"aria-label": `Remove ${g.current.title}`,
											onClick: () => remove(g.current),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
										})
									] }), g.history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setOpenHistory(openHistory === g.groupId ? null : g.groupId),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }),
											" ",
											g.history.length,
											" older"
										]
									})]
								})]
							}), openHistory === g.groupId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 border-t border-border/70 pt-3 space-y-2",
								children: g.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "outline",
											children: ["v", h.version]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex-1 break-all text-muted-foreground",
											children: [
												h.file_name,
												" · uploaded ",
												new Date(h.created_at).toLocaleString(),
												h.deleted_at && ` · removed ${new Date(h.deleted_at).toLocaleString()}`
											]
										}),
										!h.deleted_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => download(h),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), " Download"]
										})
									]
								}, h.id))
							})]
						}, g.groupId);
					})
				})
			]
		})]
	});
}
var KINDS = [
	"note",
	"diagnosis",
	"vitals",
	"allergy",
	"medication",
	"attachment"
];
function RecordsPage() {
	const { user } = useAuth();
	const logAccess = useServerFn(logMedicalAccess);
	const ensurePatientFn = useServerFn(getOrCreatePatient);
	const [patientId, setPatientId] = (0, import_react.useState)(null);
	const [records, setRecords] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [draft, setDraft] = (0, import_react.useState)({
		kind: "note",
		title: "",
		body: ""
	});
	async function ensurePatient(_uid) {
		try {
			const { id } = await ensurePatientFn({ data: { fullName: user?.user_metadata?.full_name } });
			return id;
		} catch (e) {
			toast.error(e?.message ?? "We couldn't open your health record file.");
			return null;
		}
	}
	async function load() {
		if (!user) return;
		const pid = await ensurePatient(user.id);
		if (!pid) {
			setLoading(false);
			return;
		}
		setPatientId(pid);
		const { data } = await supabase.from("ehr_records").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
		setRecords(data ?? []);
		setLoading(false);
		logAccess({ data: {
			resource: "medical_records",
			patientId: pid,
			purpose: "Opened medical record file"
		} }).catch(() => {});
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [user?.id]);
	async function addRecord() {
		if (!patientId || !draft.title) return;
		const { error } = await supabase.from("ehr_records").insert({
			patient_id: patientId,
			kind: draft.kind,
			title: draft.title,
			content: { body: draft.body },
			created_by: user.id
		});
		if (error) return toast.error(error.message);
		toast.success("Record added");
		setDraft({
			kind: "note",
			title: "",
			body: ""
		});
		load();
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Loading…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "premium-backdrop min-h-screen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl p-6 space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
									children: "Personal EHR"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "text-2xl md:text-3xl font-bold gradient-text",
									children: "My Health Records"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: "Only you and providers you have booked can view these entries. Platform admins cannot."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "outline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3 mr-1" }), " NDPA-protected"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "glass-panel border-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Add an entry"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "grid gap-3 sm:grid-cols-4 items-start",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: draft.kind,
								onValueChange: (v) => setDraft({
									...draft,
									kind: v
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: k,
									children: k
								}, k)) })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Title" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: draft.title,
									onChange: (e) => setDraft({
										...draft,
										title: e.target.value
									}),
									placeholder: "e.g. Penicillin allergy"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: draft.body,
									onChange: (e) => setDraft({
										...draft,
										body: e.target.value
									}),
									rows: 3
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-4 flex justify-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: addRecord,
									disabled: !draft.title,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add record"]
								})
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientDocumentLibrary, {
							userId: user.id,
							patientId
						})
					}), records.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "glass-panel border-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "p-6 text-sm text-muted-foreground",
							children: "No records yet."
						})
					}) : records.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "glass-panel border-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
							className: "pb-2 flex flex-row justify-between items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-sm",
								children: r.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-muted-foreground mt-0.5",
								children: [
									new Date(r.created_at).toLocaleString(),
									" · ",
									r.provider_id ? "Provider entry" : "Self-reported"
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: r.kind
							})]
						}), r.content?.body && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "text-sm whitespace-pre-wrap",
							children: r.content.body
						})]
					}, r.id))]
				})
			]
		})
	});
}
//#endregion
export { RecordsPage as component };
