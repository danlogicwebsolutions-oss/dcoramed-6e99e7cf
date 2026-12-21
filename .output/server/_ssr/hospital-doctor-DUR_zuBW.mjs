import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { $t as History, B as Settings, D as Stethoscope, Dn as Clock, H as Send, L as ShieldCheck, O as Star, Pn as CircleCheck, Pt as LoaderCircle, Q as RefreshCw, S as Trash2, W as Search, Wn as ChartColumn, at as Plus, b as TriangleAlert, in as FlaskConical, ir as Bell, kn as ClipboardList, n as X, on as FileText, st as Pill, xr as Activity } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as YAxis, c as Line, d as Pie, f as Cell, i as LineChart, l as CartesianGrid, m as Tooltip, n as PieChart, o as XAxis, p as ResponsiveContainer } from "../_libs/recharts+[...].mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { a as FREQUENCIES, c as SelectOrCustom, n as DOSE_UNITS, o as MedicationSearch, r as DURATIONS, s as QUANTITY_OPTIONS, t as DOSE_AMOUNTS } from "./clinical-search-19uyLMGG.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { n as useHospitalLogo } from "./use-hospital-logo-De3tFTtZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-doctor-DUR_zuBW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useIcdSearch() {
	const [results, setResults] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	return {
		results,
		loading,
		error,
		search: (0, import_react.useCallback)(async (term) => {
			const q = term.trim();
			if (q.length < 2) {
				setResults([]);
				return;
			}
			setLoading(true);
			setError(null);
			try {
				const res = await fetch(`https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(q)}&maxList=20`);
				if (!res.ok) throw new Error("ICD search failed");
				const list = ((await res.json())[3] || []).map((r) => ({
					code: r[0],
					title: r[1]
				}));
				setResults(list);
			} catch (e) {
				console.error("[ICD] error:", e);
				setError(e.message || "Failed to fetch ICD codes");
				setResults([]);
			} finally {
				setLoading(false);
			}
		}, []),
		clear: (0, import_react.useCallback)(() => {
			setResults([]);
			setError(null);
		}, [])
	};
}
var db$1 = supabase;
/** WHO ICD-10 diagnosis list saved on the visit's clinical note. */
function DoctorDiagnosisPanel({ hospitalId, encounterId, userId }) {
	const { results, loading, search } = useIcdSearch();
	const [term, setTerm] = (0, import_react.useState)("");
	const [list, setList] = (0, import_react.useState)([]);
	const [noteId, setNoteId] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setList([]);
		setNoteId(null);
		if (!hospitalId || !encounterId) return;
		db$1.from("hospital_clinical_notes").select("id, diagnoses").eq("hospital_id", hospitalId).eq("encounter_id", encounterId).order("created_at", { ascending: false }).limit(1).maybeSingle().then(({ data }) => {
			setNoteId(data?.id ?? null);
			setList(Array.isArray(data?.diagnoses) ? data.diagnoses.filter((d) => d?.code) : []);
		});
	}, [hospitalId, encounterId]);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => {
			if (term.trim().length >= 3) search(term);
		}, 300);
		return () => clearTimeout(t);
	}, [term, search]);
	const save = async (next) => {
		if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
		setSaving(true);
		const diagnosis = next.map((d) => `${d.code} ${d.title}`).join("; ") || null;
		const res = noteId ? await db$1.from("hospital_clinical_notes").update({
			diagnoses: next,
			diagnosis
		}).eq("id", noteId).select("id").single() : await db$1.from("hospital_clinical_notes").insert({
			hospital_id: hospitalId,
			encounter_id: encounterId,
			author_user_id: userId,
			diagnoses: next,
			diagnosis
		}).select("id").single();
		setSaving(false);
		if (res.error) return toast.error(res.error.message);
		setNoteId(res.data.id);
		setList(next);
	};
	const add = (d) => {
		if (list.some((x) => x.code === d.code)) return toast.info("Already added");
		setTerm("");
		save([...list, d]).then(() => toast.success(`${d.code} added`));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "doctor-diagnosis",
		className: "mt-4 border-t border-border pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-sm font-semibold uppercase tracking-wide",
				children: "Diagnosis · WHO ICD-10"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2 h-4 w-4 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: term,
						onChange: (e) => setTerm(e.target.value),
						disabled: !encounterId,
						placeholder: encounterId ? "Type 3+ letters, e.g. malaria" : "Select a patient first",
						className: "w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm"
					}),
					term.trim().length >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-popover shadow-lg",
						children: [
							loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-2 text-xs text-muted-foreground",
								children: "Searching…"
							}),
							!loading && results.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-2 text-xs text-muted-foreground",
								children: "No ICD-10 match"
							}),
							results.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => add(r),
								className: "flex w-full gap-2 px-2 py-1.5 text-left text-xs hover:bg-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "shrink-0 text-primary",
									children: r.code
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.title })]
							}, r.code))
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 space-y-1",
				children: [list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "No diagnosis recorded for this visit."
				}), list.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 rounded-md border border-border bg-background/70 px-2 py-1 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded bg-primary px-1.5 py-0.5 font-bold text-primary-foreground",
							children: d.code
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex-1",
							children: [d.title, i === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-1 text-muted-foreground",
								children: "(primary)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: saving,
							onClick: () => void save(list.filter((x) => x.code !== d.code)),
							"aria-label": `Remove ${d.code}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
						})
					]
				}, d.code))]
			})
		]
	});
}
/** Quick lab/scan request. The database routes private patients to payment and NHIS/HMO patients to vetting before the lab sees it. */
function QuickLabRequest({ hospitalId, encounterId, userId, onSent }) {
	const [catalog, setCatalog] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [notes, setNotes] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		supabase.from("hospital_catalog_items").select("id, custom_name, price, category, master_medical_items(name)").eq("hospital_id", hospitalId).in("category", ["LAB", "IMAGING"]).eq("is_active", true).then(({ data }) => setCatalog((data ?? []).flatMap((i) => {
			const name = i.custom_name ?? i.master_medical_items?.name;
			return name ? [{
				id: i.id,
				name,
				price: Number(i.price) || 0,
				kind: i.category === "IMAGING" ? "radiology" : "lab"
			}] : [];
		})));
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		setPicked([]);
		setNotes("");
	}, [encounterId]);
	const matches = (0, import_react.useMemo)(() => {
		const s = q.trim().toLowerCase();
		return s.length < 2 ? [] : catalog.filter((c) => c.name.toLowerCase().includes(s) && !picked.some((p) => p.id === c.id)).slice(0, 8);
	}, [
		q,
		catalog,
		picked
	]);
	picked.reduce((s, p) => s + p.price, 0);
	const send = async () => {
		if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
		if (!picked.length) return toast.error("Add at least one test");
		setSending(true);
		const rows = ["lab", "radiology"].flatMap((kind) => {
			const items = picked.filter((p) => p.kind === kind);
			return items.length ? [{
				hospital_id: hospitalId,
				encounter_id: encounterId,
				ordered_by: userId,
				order_kind: kind,
				tests: items.map((i) => i.name),
				clinical_notes: notes.trim() || null,
				price_kobo: Math.round(items.reduce((s, i) => s + i.price, 0) * 100)
			}] : [];
		});
		const { data, error } = await db$1.from("hospital_diagnostic_orders").insert(rows).select("release_status");
		setSending(false);
		if (error) return toast.error(error.message);
		const vetting = (data ?? []).some((r) => r.release_status === "awaiting_vetting");
		toast.success(vetting ? "Request sent to NHIS/HMO for vetting before the lab" : "Request sent to the cashier for payment before the lab");
		setPicked([]);
		setNotes("");
		onSent?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "quick-lab",
		className: "rounded-2xl border border-border bg-card/80 p-5 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "flex items-center gap-3 text-lg font-semibold uppercase tracking-wide",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-6 w-6" }), "Quick Lab Request"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2 h-4 w-4 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: q,
						onChange: (e) => setQ(e.target.value),
						disabled: !encounterId,
						placeholder: encounterId ? "Search lab or scan" : "Select a patient first",
						className: "w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm"
					}),
					matches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-lg",
						children: matches.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setPicked([...picked, m]);
								setQ("");
							},
							className: "flex w-full items-center justify-between px-2 py-1.5 text-left text-xs hover:bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 inline h-3 w-3" }),
								m.name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										"(",
										m.kind === "lab" ? "Lab" : "Scan",
										")"
									]
								})
							] })
						}, m.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-hidden rounded-lg border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted/60 text-left",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-2",
								children: "Test"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-2",
								children: "Dept"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-2" })
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [picked.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 3,
						className: "p-3 text-center text-muted-foreground",
						children: "No tests added"
					}) }), picked.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-2 font-medium",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-2",
								children: p.kind === "lab" ? "Laboratory" : "Radiology"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-2 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setPicked(picked.filter((x) => x.id !== p.id)),
									"aria-label": `Remove ${p.name}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
								})
							})
						]
					}, p.id))] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: notes,
				onChange: (e) => setNotes(e.target.value),
				placeholder: "Clinical notes for the lab (optional)",
				className: "mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				disabled: sending || !picked.length,
				onClick: () => void send(),
				className: "mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50",
				children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), "Send Request"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-[11px] text-muted-foreground",
				children: "Private patients go to the cashier first; NHIS/HMO patients go to vetting. The lab only sees it after that."
			})
		]
	});
}
var db = supabase;
var DAYS = [
	"Sun",
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat"
];
function initials(name) {
	return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function age(dob) {
	if (!dob) return null;
	const d = new Date(dob);
	return Math.floor((Date.now() - d.getTime()) / (365.25 * 864e5));
}
function hhmm(iso) {
	return new Date(iso).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false
	});
}
function DoctorWorkstation() {
	const ctx = useHospital();
	const { user } = useAuth();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [staff, setStaff] = (0, import_react.useState)(null);
	const [department, setDepartment] = (0, import_react.useState)(null);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [vital, setVital] = (0, import_react.useState)(null);
	const [labs, setLabs] = (0, import_react.useState)([]);
	const [rx, setRx] = (0, import_react.useState)([]);
	const [note, setNote] = (0, import_react.useState)("");
	const [noteId, setNoteId] = (0, import_react.useState)(null);
	const [savingNote, setSavingNote] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [reviewOnly, setReviewOnly] = (0, import_react.useState)(false);
	const [history, setHistory] = (0, import_react.useState)([]);
	const [casesCount, setCasesCount] = (0, import_react.useState)(0);
	const [rxForm, setRxForm] = (0, import_react.useState)(null);
	const [nhisDrugs, setNhisDrugs] = (0, import_react.useState)([]);
	const [showAllDrugs, setShowAllDrugs] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [now, setNow] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	(0, import_react.useEffect)(() => {
		db.from("nhis_drugs").select("id, code, name, strength, price_nhis, is_approved").eq("is_approved", true).order("name").then(({ data }) => setNhisDrugs(data ?? []));
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => setNow(/* @__PURE__ */ new Date()), 6e4);
		return () => clearInterval(t);
	}, []);
	const loadAll = (0, import_react.useCallback)(async () => {
		if (!hospitalId || !user) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const since = (/* @__PURE__ */ new Date(Date.now() - 30 * 864e5)).toISOString();
			const [staffRes, queueRes, histRes] = await Promise.all([
				db.from("hospital_staff").select("id, full_name, job_role, license_number, staff_code, department_id, created_at").eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
				db.from("hospital_encounters").select("id, created_at, chief_complaint, stage, status, hospital_patient_id, encounter_number, assigned_doctor_staff_id").eq("hospital_id", hospitalId).in("stage", ["doctor", "review"]).eq("status", "open").order("created_at", { ascending: true }).limit(60),
				db.from("hospital_encounters").select("id, created_at, closed_at, stage, status, assigned_doctor_staff_id").eq("hospital_id", hospitalId).gte("created_at", since).limit(2e3)
			]);
			if (queueRes.error) throw queueRes.error;
			const st = staffRes.data ?? null;
			setStaff(st);
			if (st?.department_id) {
				const { data: dep } = await db.from("hospital_departments").select("name").eq("id", st.department_id).maybeSingle();
				setDepartment(dep?.name ?? null);
			}
			if (st?.id) {
				const { count } = await db.from("hospital_encounters").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).eq("assigned_doctor_staff_id", st.id);
				setCasesCount(count ?? 0);
			}
			const enc = queueRes.data ?? [];
			const ids = [...new Set(enc.map((e) => e.hospital_patient_id).filter(Boolean))];
			const { data: pts } = ids.length ? await db.from("hospital_patients").select("id, full_name, mrn, gender, date_of_birth, allergies, payer_type, hmo_name, hmo_enrollee_id, nhis_id").in("id", ids) : { data: [] };
			const byId = new Map((pts ?? []).map((p) => [p.id, p]));
			const rows = enc.map((e) => ({
				...e,
				patient: byId.get(e.hospital_patient_id) ?? null
			}));
			setQueue(rows);
			setHistory(histRes.data ?? []);
			const firstId = rows[0]?.id ?? null;
			setSelectedId((cur) => cur && rows.some((r) => r.id === cur) ? cur : firstId);
		} catch (e) {
			toast.error(e.message ?? "Could not load the doctor queue");
		} finally {
			setLoading(false);
		}
	}, [hospitalId, user]);
	(0, import_react.useEffect)(() => {
		loadAll();
	}, [loadAll]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`doctor-ws-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void loadAll()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, loadAll]);
	const selected = queue.find((q) => q.id === selectedId) ?? null;
	const loadSelected = (0, import_react.useCallback)(async () => {
		if (!selectedId || !hospitalId) {
			setVital(null);
			setLabs([]);
			setRx([]);
			setNote("");
			setNoteId(null);
			return;
		}
		const [v, l, p, n] = await Promise.all([
			db.from("hospital_vitals").select("*").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
			db.from("hospital_diagnostic_orders").select("id, order_kind, tests, status, result_notes, result_uploaded_at, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }).limit(5),
			db.from("hospital_prescriptions").select("id, medication, dosage, frequency, duration, quantity, route, status, created_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).order("created_at", { ascending: false }),
			db.from("hospital_clinical_notes").select("id, plan, finalized_at").eq("hospital_id", hospitalId).eq("encounter_id", selectedId).is("finalized_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle()
		]);
		setVital(v.data ?? null);
		setLabs(l.data ?? []);
		setRx(p.data ?? []);
		setNote(n.data?.plan ?? "");
		setNoteId(n.data?.id ?? null);
	}, [selectedId, hospitalId]);
	(0, import_react.useEffect)(() => {
		loadSelected();
	}, [loadSelected]);
	const saveNote = async (finalize) => {
		if (!selected || !hospitalId || !user) return toast.error("Select a patient from the queue first");
		if (!note.trim()) return toast.error("Write the consultation note first");
		setSavingNote(true);
		const payload = {
			hospital_id: hospitalId,
			encounter_id: selected.id,
			author_user_id: user.id,
			presenting_complaint: selected.chief_complaint ?? null,
			plan: note.trim(),
			finalized_at: finalize ? (/* @__PURE__ */ new Date()).toISOString() : null
		};
		const res = noteId ? await db.from("hospital_clinical_notes").update(payload).eq("id", noteId).select("id").single() : await db.from("hospital_clinical_notes").insert(payload).select("id").single();
		setSavingNote(false);
		if (res.error) return toast.error(res.error.message);
		if (finalize) {
			setNote("");
			setNoteId(null);
			toast.success("Note added to the patient's chart");
		} else {
			setNoteId(res.data.id);
			toast.success("Draft saved");
		}
	};
	/** Joins the dose amount + unit dropdowns into the single dosage text the chart stores. */
	const buildRxItem = (form) => {
		const dose = [String(form.doseValue ?? "").trim(), String(form.doseUnit ?? "").trim()].filter(Boolean).join(" ");
		return {
			...form,
			dosage: form.dosage || dose || null
		};
	};
	const addPrescription = async (item) => {
		if (!selected || !hospitalId || !user) return toast.error("Select a patient first");
		if (!item.medication?.trim()) return toast.error("Enter the medicine name");
		setBusy(true);
		const _selPatient = (typeof selectedPatient !== "undefined" ? selectedPatient : null) ?? patients?.find((pp) => pp.id === selected?.hospital_patient_id);
		const _payer = String(_selPatient?.payer_type || "").toLowerCase();
		if (["nhis", "hmo"].includes(_payer) && !showAllDrugs && rxForm?.medication) {
			if (!nhisDrugs.some((d) => d.name.toLowerCase() === String(rxForm.medication).toLowerCase() || String(rxForm.medication).toLowerCase().includes(d.name.toLowerCase()))) {
				toast.error(`"${rxForm.medication}" is NOT on NHIS drug list. Use NHIS drug or enable "Show all drugs" override.`);
				return;
			}
		}
		const { error } = await db.from("hospital_prescriptions").insert({
			hospital_id: hospitalId,
			encounter_id: selected.id,
			prescribed_by: user.id,
			medication: item.medication.trim(),
			dosage: item.dosage || null,
			frequency: item.frequency || null,
			duration: item.duration || null,
			quantity: item.quantity ? Number(item.quantity) : null,
			route: item.route || "oral"
		});
		setBusy(false);
		if (error) return toast.error(error.message);
		toast.success("Prescription added");
		setRxForm(null);
		loadSelected();
	};
	const renewRx = () => {
		const last = rx[0];
		if (!last) return toast.error("No previous prescription to renew for this patient");
		addPrescription({ ...last });
	};
	const interactionCheck = () => {
		if (!selected) return toast.error("Select a patient first");
		const allergies = String(selected.patient?.allergies ?? "").toLowerCase();
		const meds = rx.map((r) => String(r.medication).toLowerCase());
		const allergyHits = allergies ? meds.filter((m) => allergies.split(/[,;\s]+/).some((a) => a.length > 2 && m.includes(a))) : [];
		const dupes = meds.filter((m, i) => meds.indexOf(m) !== i);
		if (allergyHits.length) toast.error(`Allergy warning: ${allergyHits.join(", ")}`);
		else if (dupes.length) toast.warning(`Duplicate medicine: ${[...new Set(dupes)].join(", ")}`);
		else toast.success(meds.length ? "No allergy or duplicate conflicts found" : "No medicines prescribed yet");
	};
	const sendToPharmacy = async () => {
		if (!selected) return toast.error("Select a patient first");
		if (!rx.length) return toast.error("Add at least one prescription first");
		setBusy(true);
		const { error } = await db.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId);
		setBusy(false);
		if (error) return toast.error(error.message);
		toast.success("Sent to pharmacy");
		loadAll();
	};
	const logout = async () => {
		await supabase.auth.signOut();
		navigate({ to: "/auth" });
	};
	const weekly = (0, import_react.useMemo)(() => {
		const out = [];
		for (let i = 6; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date();
			d.setHours(0, 0, 0, 0);
			d.setDate(d.getDate() - i);
			const next = new Date(d);
			next.setDate(d.getDate() + 1);
			const inDay = history.filter((h) => {
				const t = new Date(h.created_at);
				return t >= d && t < next;
			});
			out.push({
				day: DAYS[d.getDay()],
				all: inDay.length,
				mine: staff?.id ? inDay.filter((h) => h.assigned_doctor_staff_id === staff.id).length : 0
			});
		}
		return out;
	}, [history, staff]);
	const outcomes = (0, import_react.useMemo)(() => {
		const total = history.length || 1;
		const completed = history.filter((h) => h.status !== "open" || h.stage === "completed").length;
		const review = history.filter((h) => h.status === "open" && h.stage === "review").length;
		const follow = Math.max(0, history.length - completed - review);
		return [
			{
				name: "Completed",
				value: completed,
				pct: Math.round(completed / total * 100),
				color: "var(--primary)"
			},
			{
				name: "Pending Review",
				value: review,
				pct: Math.round(review / total * 100),
				color: "var(--accent)"
			},
			{
				name: "Follow-up",
				value: follow,
				pct: Math.round(follow / total * 100),
				color: "var(--muted-foreground)"
			}
		];
	}, [history]);
	const avgMinutes = (0, import_react.useMemo)(() => {
		const closed = history.filter((h) => h.closed_at);
		if (!closed.length) return null;
		const sum = closed.reduce((s, h) => s + (new Date(h.closed_at).getTime() - new Date(h.created_at).getTime()), 0);
		return Math.round(sum / closed.length / 6e4);
	}, [history]);
	const reviewCount = queue.filter((q) => q.stage === "review").length;
	const criticalVital = vital && (vital.spo != null && vital.spo < 92 || vital.temperature_c != null && vital.temperature_c >= 38.5 || vital.systolic_bp != null && vital.systolic_bp >= 180);
	const years = staff?.created_at ? Math.max(0, Math.floor((Date.now() - new Date(staff.created_at).getTime()) / (365.25 * 864e5))) : 0;
	const visible = queue.filter((q) => {
		if (reviewOnly && q.stage !== "review") return false;
		if (!search.trim()) return true;
		const s = search.toLowerCase();
		return [
			q.patient?.full_name,
			q.patient?.mrn,
			q.chief_complaint,
			q.encounter_number
		].some((v) => String(v ?? "").toLowerCase().includes(s));
	});
	if (ctx.loading || loading && !queue.length && hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-7 w-7 animate-spin text-primary" })
	});
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground",
		children: "Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff."
	});
	if (!ctx.isOwner && ctx.jobRole !== "doctor" && ctx.jobRole !== "hospital_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground",
		children: "The Doctor Workstation is only available to doctors and the hospital administrator."
	});
	const p = selected?.patient;
	const doctorName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Doctor";
	const card = "rounded-2xl border border-border bg-card/80 shadow-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-muted p-3 sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-background shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center gap-4 bg-gradient-to-r from-primary to-primary-bright px-5 py-4 text-primary-foreground sm:px-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: logoUrl,
						alt: ctx.hospital?.name ?? "Hospital logo",
						className: "h-11 w-11 rounded-lg bg-card object-contain p-1"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-11 w-11 items-center justify-center rounded-lg bg-primary-foreground/15",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-6 w-6 text-accent" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xl font-semibold uppercase tracking-wide text-accent sm:text-2xl",
						children: ctx.hospital?.name || "Hospital"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto flex flex-1 flex-wrap items-center justify-end gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex min-w-[200px] max-w-sm flex-1 items-center gap-2 rounded-lg bg-accent/70 px-3 py-2 text-accent-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search patient, record, lab...",
									className: "w-full bg-transparent text-sm outline-none placeholder:text-accent-foreground/70"
								}),
								search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSearch(""),
									"aria-label": "Clear search",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								setReviewOnly(true);
								document.getElementById("doctor-queue")?.scrollIntoView({ behavior: "smooth" });
							},
							className: "relative",
							"aria-label": "Patients waiting for review",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-6 w-6 text-accent" }), reviewCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-accent-foreground",
								children: reviewCount
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/workflow-guide",
							"aria-label": "Settings and guide",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "h-6 w-6 text-primary-foreground/90" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden items-center gap-1.5 border-l border-primary-foreground/30 pl-3 text-sm sm:flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-accent" }), "Online • Secure"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: logout,
							className: "rounded-lg border border-primary-foreground/50 px-4 py-1.5 text-sm font-semibold hover:bg-primary-foreground/10",
							children: "Logout"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 p-4 sm:p-8 lg:grid-cols-[1fr_1fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: `${card} relative overflow-hidden p-6 text-center`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-0 top-0 rounded-br-xl bg-primary px-4 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground",
									children: "Doctor Profile"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto mt-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-bright text-4xl font-bold text-primary-foreground ring-4 ring-accent/40",
									children: initials(doctorName)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "mt-4 text-2xl font-semibold text-primary",
									children: ["Dr. ", doctorName.replace(/^dr\.?\s*/i, "")]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										department || "General Medicine",
										" • Staff No. ",
										staff?.staff_code || "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-3 divide-x divide-border text-left",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-6 w-6" }),
											label: "Years:",
											value: `${years}${years ? "+" : ""}`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-6 w-6" }),
											label: "Cases:",
											value: casesCount.toLocaleString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-6 w-6 text-accent" }),
											label: "Today:",
											value: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1",
												children: [queue.length, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-4 w-4 fill-accent text-accent" })]
											})
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/my-profile",
									className: "mt-5 inline-block rounded-full bg-primary px-10 py-2 font-semibold text-primary-foreground hover:bg-primary-bright",
									children: "View Profile"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: `${card} p-5`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "mt-1 h-6 w-6 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-lg font-semibold uppercase tracking-wide",
										children: "Patient Vitals"
									}), p ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm",
										children: [
											p.full_name,
											age(p.date_of_birth) != null ? `, ${age(p.date_of_birth)}${(p.gender || "")[0]?.toUpperCase() ?? ""}` : "",
											" • MRN #",
											p.mrn
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											selected?.stage === "review" ? "Doctor review" : "In Consultation",
											" • Vitals ",
											vital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-primary",
												children: "● Live"
											}) : "not recorded"
										]
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "Select a patient from today's queue"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									viewBox: "0 0 400 60",
									className: "my-3 h-14 w-full text-primary",
									preserveAspectRatio: "none",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "1.6",
										points: "0,40 30,40 40,35 48,40 60,40 66,5 72,55 78,40 100,40 110,35 118,40 130,40 136,5 142,55 148,40 170,40 180,35 188,40 200,40 206,5 212,55 218,40 240,40 250,35 258,40 270,40 276,5 282,55 288,40 310,40 320,35 328,40 340,40 346,5 352,55 358,40 400,40"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-4 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vital, {
											label: "Heart Rate",
											value: vital?.pulse_bpm,
											unit: "BPM",
											status: vital?.pulse_bpm ? vital.pulse_bpm > 100 || vital.pulse_bpm < 60 ? "Check" : "Normal" : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vital, {
											label: "Blood Pressure",
											value: vital?.systolic_bp ? `${vital.systolic_bp}/${vital.diastolic_bp ?? "–"}` : null,
											unit: "mmHg",
											status: vital?.systolic_bp ? vital.systolic_bp >= 140 ? "High" : "Stable" : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vital, {
											label: "SpO2",
											value: vital?.spo,
											unit: "%",
											status: vital?.spo ? vital.spo < 94 ? "Low" : "Normal" : "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vital, {
											label: "Temperature",
											value: vital?.temperature_c,
											unit: "°C",
											status: vital?.temperature_c ? vital.temperature_c >= 37.5 ? "Fever" : "Normal" : "—"
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: `${card} p-5`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "flex items-center gap-3 text-lg font-semibold uppercase tracking-wide",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-6 w-6 text-muted-foreground" }), "Consultation Notes"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: note,
									onChange: (e) => setNote(e.target.value),
									rows: 6,
									disabled: !selected,
									placeholder: selected ? "History, examination, assessment and plan…" : "Select a patient to write notes",
									className: "mt-3 w-full resize-none rounded-lg bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: savingNote,
										onClick: () => saveNote(false),
										className: "rounded-lg border border-border py-2 font-medium hover:bg-muted disabled:opacity-50",
										children: "Save Draft"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: savingNote,
										onClick: () => saveNote(true),
										className: "rounded-lg bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50",
										children: savingNote ? "Saving…" : "Add Note"
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5 lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "doctor-queue",
							className: `${card} p-5`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "mt-0.5 h-6 w-6" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-lg font-semibold uppercase tracking-wide",
												children: "Today's Patient Queue"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm text-muted-foreground",
												children: [
													now.toLocaleDateString([], {
														weekday: "short",
														month: "short",
														day: "numeric"
													}),
													" • ",
													queue.length,
													" Patients • ",
													now.toLocaleTimeString([], {
														hour: "2-digit",
														minute: "2-digit"
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => void loadAll(),
											"aria-label": "Refresh queue",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 text-muted-foreground" })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 max-h-[440px] overflow-y-auto rounded-xl border border-border/60 bg-background/60",
									children: [visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "p-8 text-center text-sm text-muted-foreground",
										children: reviewOnly ? "No patients waiting for review" : "No patients waiting for the doctor"
									}), visible.map((q) => {
										const isSel = q.id === selectedId;
										const badge = isSel ? "Now" : q.stage === "review" ? "Review" : "Waiting";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setSelectedId(q.id),
											className: `flex w-full items-center gap-3 border-b border-border/60 px-3 py-3 text-left last:border-0 hover:bg-muted/60 ${isSel ? "bg-muted/70" : ""}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-11 text-sm text-muted-foreground",
													children: hhmm(q.created_at)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary",
													children: initials(q.patient?.full_name)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "min-w-0 flex-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block truncate font-medium",
															children: q.patient?.full_name || "Patient"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block truncate text-sm",
															children: q.chief_complaint || "No complaint recorded"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-xs text-muted-foreground",
															children: q.stage === "review" ? "Results ready" : isSel ? "In Consultation" : "Checked In"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `rounded-full px-3 py-0.5 text-xs font-semibold ${isSel ? "bg-primary text-primary-foreground" : "border border-accent bg-accent/20 text-accent-foreground"}`,
													children: badge
												})
											]
										}, q.id);
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setReviewOnly((v) => !v),
									className: "mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary underline",
									children: [
										reviewOnly ? "Show all patients" : `${reviewCount} waiting for review`,
										" →",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => window.location.href = "/hospital-patients",
											className: "ml-2 bg-[#0056D2] text-white px-3 py-1.5 rounded-full text-[11px] font-bold",
											children: "👤 View Patient Profile →"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: `${card} p-5`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "flex items-center gap-3 text-lg font-semibold uppercase tracking-wide",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-6 w-6" }), "Lab Results Preview"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 space-y-3",
											children: [
												!selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "Select a patient to see results."
												}),
												selected && labs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "No lab or scan requests for this visit."
												}),
												labs.slice(0, 3).map((l) => {
													const done = !!l.result_uploaded_at || l.status === "completed" || l.status === "reviewed";
													const tests = Array.isArray(l.tests) ? l.tests.map((t) => typeof t === "string" ? t : t?.name).filter(Boolean).join(", ") : String(l.tests ?? l.order_kind);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-3",
														children: [done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-6 w-6 shrink-0 fill-primary text-primary-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-6 w-6 shrink-0 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "truncate font-medium",
																	children: tests || l.order_kind
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "truncate text-sm",
																	children: l.result_notes || (done ? "Result ready" : `Status: ${l.status}`)
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-xs text-muted-foreground",
																	children: new Date(l.result_uploaded_at || l.created_at).toLocaleString([], {
																		dateStyle: "medium",
																		timeStyle: "short"
																	})
																})
															]
														})]
													}, l.id);
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/hospital-patients",
											search: {
												patient: selected?.hospital_patient_id ?? void 0,
												tab: "results"
											},
											className: "mt-4 block rounded-full bg-primary py-2 text-center font-semibold text-primary-foreground hover:bg-primary-bright",
											children: "View Full Labs →"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: `${card} p-5`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "flex items-center gap-3 text-lg font-semibold uppercase tracking-wide",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "h-6 w-6" }), "Prescription Quick Actions"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex flex-wrap gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: renewRx,
													disabled: busy,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), "Renew Rx"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: () => selected ? navigate({
														to: "/hospital-patients",
														search: {
															patient: selected.hospital_patient_id,
															tab: void 0
														}
													}) : toast.error("Select a patient first"),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }), "History"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: () => setRxForm({
														route: "oral",
														doseUnit: "mg"
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 rounded-full bg-accent" }), "New Prescription"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: interactionCheck,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), "Drug Interaction Check"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: sendToPharmacy,
													disabled: busy,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), "Send to Pharmacy"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: () => document.getElementById("doctor-diagnosis")?.scrollIntoView({
														behavior: "smooth",
														block: "center"
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4" }), "Diagnosis (ICD-10)"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QA, {
													onClick: () => document.getElementById("quick-lab")?.scrollIntoView({
														behavior: "smooth",
														block: "center"
													}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-4 w-4" }), "Lab Request"]
												})
											]
										}),
										rxForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 space-y-3 rounded-lg border border-border p-3 text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														className: "mb-1 block text-xs font-medium text-muted-foreground",
														children: "Medication"
													}),
													(() => {
														const _pp = patients?.find((pp) => pp.id === selected?.hospital_patient_id);
														const _pay = String(_pp?.payer_type || "").toLowerCase();
														if (!["nhis", "hmo"].includes(_pay)) return null;
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-lg border-2 border-blue-300 bg-blue-50 p-3 space-y-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-xs font-bold text-blue-900",
																	children: [
																		"🏥 ",
																		_pay.toUpperCase(),
																		" Patient — NHIS Drug List Only (",
																		nhisDrugs.length,
																		" drugs)"
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-[11px] text-blue-800",
																	children: [
																		"HMO: ",
																		_pp?.hmo_name || "—",
																		" · Enrollee: ",
																		_pp?.hmo_enrollee_id || _pp?.nhis_id || "—"
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "flex flex-wrap gap-1",
																	children: nhisDrugs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		onClick: () => setRxForm({
																			...rxForm,
																			medication: d.name,
																			generic: `${d.name} ${d.strength}`
																		}),
																		className: `rounded-full border px-2 py-1 text-[11px] ${String(rxForm.medication || "").toLowerCase() === d.name.toLowerCase() ? "bg-blue-600 text-white border-blue-600" : "bg-white border-blue-200"}`,
																		children: [
																			d.name,
																			" ",
																			d.strength,
																			" · ₦",
																			d.price_nhis,
																			" ✅"
																		]
																	}, d.id))
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
																	className: "flex items-center gap-2 text-[11px]",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																		type: "checkbox",
																		checked: showAllDrugs,
																		onChange: (e) => setShowAllDrugs(e.target.checked)
																	}), " Show all drugs (override — patient may pay out of pocket)"]
																}),
																showAllDrugs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-[11px] text-amber-700",
																	children: "⚠️ Override ON — non-NHIS drug will NOT be covered by HMO/NHIS"
																})
															]
														});
													})(),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MedicationSearch, {
														value: rxForm.medication ?? "",
														onSelect: (m) => setRxForm({
															...rxForm,
															medication: m.drugName,
															generic: m.genericName
														})
													}),
													rxForm.generic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mt-1 text-[11px] text-muted-foreground",
														children: rxForm.generic
													})
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "mb-1 block text-xs font-medium text-muted-foreground",
															children: "Dosage"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex min-w-0 gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectOrCustom, {
																ariaLabel: "Dose amount",
																inputMode: "decimal",
																placeholder: "Dose",
																className: "min-w-0 flex-1",
																value: rxForm.doseValue ?? "",
																onChange: (v) => setRxForm({
																	...rxForm,
																	doseValue: v.replace(/[^\d.]/g, "")
																}),
																items: DOSE_AMOUNTS.map((a) => ({
																	value: a,
																	label: `${a} ${rxForm.doseUnit ?? "mg"}`
																}))
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																value: rxForm.doseUnit ?? "mg",
																onValueChange: (v) => setRxForm({
																	...rxForm,
																	doseUnit: v
																}),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																	"aria-label": "Dose unit",
																	className: "w-24 shrink-0",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Unit" })
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: DOSE_UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: u,
																	children: u
																}, u)) })]
															})]
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "mb-1 block text-xs font-medium text-muted-foreground",
															children: "Frequency"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectOrCustom, {
															ariaLabel: "Frequency",
															placeholder: "Select frequency",
															value: rxForm.frequency ?? "",
															onChange: (v) => setRxForm({
																...rxForm,
																frequency: v
															}),
															items: FREQUENCIES.map((f) => ({
																value: f,
																label: f
															}))
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "mb-1 block text-xs font-medium text-muted-foreground",
															children: "Duration"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectOrCustom, {
															ariaLabel: "Duration",
															placeholder: "Select duration",
															value: rxForm.duration ?? "",
															onChange: (v) => setRxForm({
																...rxForm,
																duration: v
															}),
															items: DURATIONS.map((d) => ({
																value: d,
																label: d
															}))
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "mb-1 block text-xs font-medium text-muted-foreground",
															children: "Quantity"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectOrCustom, {
															ariaLabel: "Quantity",
															inputMode: "numeric",
															placeholder: "Select quantity",
															value: rxForm.quantity ?? "",
															onChange: (v) => setRxForm({
																...rxForm,
																quantity: v.replace(/[^\d]/g, "")
															}),
															items: QUANTITY_OPTIONS.map((q) => ({
																value: q,
																label: `${q} unit(s)`
															}))
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "mb-1 block text-xs font-medium text-muted-foreground",
															children: "Medication type"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: rxForm.route ?? "oral",
															onValueChange: (v) => setRxForm({
																...rxForm,
																route: v
															}),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																"aria-label": "Medication type",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select type" })
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "oral",
																	children: "Drugs (oral)"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "iv",
																	children: "IV injection"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: "infusion",
																	children: "Infusion"
																})
															] })]
														})] })
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => setRxForm(null),
														className: "flex-1 rounded-md border border-border py-1.5",
														children: "Cancel"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														disabled: busy,
														onClick: () => addPrescription(buildRxItem(rxForm)),
														className: "flex-1 rounded-md bg-primary py-1.5 font-semibold text-primary-foreground",
														children: "Add"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-3 rounded-lg border border-border bg-background/70 px-3 py-2 text-sm",
											children: rx.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-0.5",
												children: rx.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.medication }),
													" ",
													r.dosage ?? "",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs text-muted-foreground",
														children: [
															r.frequency ?? "",
															" ",
															r.quantity ? `· ${r.quantity} units` : ""
														]
													})
												] }, r.id))
											}) : rx[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												"Active Prescription: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
													rx[0].medication,
													" ",
													rx[0].dosage ?? ""
												] }),
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-muted-foreground",
													children: [
														rx[0].quantity ? `${rx[0].quantity} units` : "",
														" | ",
														rx[0].frequency ?? ""
													]
												}),
												rx.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-muted-foreground",
													children: [
														" +",
														rx.length - 1,
														" more"
													]
												})
											] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: "No active prescription for this visit"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoctorDiagnosisPanel, {
											hospitalId,
											encounterId: selected?.id ?? null,
											userId: user?.id ?? null
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickLabRequest, {
									hospitalId,
									encounterId: selected?.id ?? null,
									userId: user?.id ?? null,
									payer: null,
									onSent: () => void loadSelected()
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: `${card} p-5`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "flex items-center gap-3 text-lg font-semibold uppercase tracking-wide",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-6 w-6 text-primary" }), "Analytics & Trends"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setReviewOnly(true),
									className: "flex items-center gap-1 rounded-lg bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground",
									children: [
										"Waiting Review: ",
										reviewCount,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4 w-4" })
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid gap-6 md:grid-cols-[1.6fr_1fr]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-2 font-medium",
									children: "Weekly Consultations"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-48",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
										width: "100%",
										height: "100%",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
											data: weekly,
											margin: {
												left: -20,
												right: 10,
												top: 5
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
													stroke: "var(--border)",
													vertical: false
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
													dataKey: "day",
													tickLine: false,
													axisLine: false,
													fontSize: 12
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
													allowDecimals: false,
													tickLine: false,
													axisLine: false,
													fontSize: 11
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
													type: "monotone",
													dataKey: "all",
													name: "Hospital",
													stroke: "var(--primary)",
													strokeWidth: 2,
													dot: { r: 3 }
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
													type: "monotone",
													dataKey: "mine",
													name: "Mine",
													stroke: "var(--accent)",
													strokeWidth: 2,
													dot: { r: 3 }
												})
											]
										})
									})
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-border md:border-l md:pl-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-2 text-center font-medium",
										children: "Case Outcomes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-36 w-36 shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
												width: "100%",
												height: "100%",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PieChart, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
													data: outcomes.some((o) => o.value) ? outcomes : [{
														name: "None",
														value: 1,
														color: "var(--border)"
													}],
													dataKey: "value",
													innerRadius: 30,
													outerRadius: 64,
													stroke: "none",
													children: (outcomes.some((o) => o.value) ? outcomes : [{ color: "var(--border)" }]).map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: o.color }, i))
												}) })
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "space-y-2 text-sm",
											children: outcomes.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "h-3 w-3 rounded-full",
														style: { background: o.color }
													}),
													o.name,
													" ",
													o.pct,
													"%"
												]
											}, o.name))
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-border pt-4 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4" }),
											"Avg Visit Time: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: avgMinutes != null ? `${avgMinutes}min` : "—" })
										]
									}),
									"•",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Last 30 days: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [history.length, " visits"] })] }),
									"•",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4 w-4" }), criticalVital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
											className: "text-destructive",
											children: "Critical vitals for current patient"
										}) : "No Critical Alerts"]
									})
								]
							})
						]
					})]
				})]
			})]
		})]
	});
}
function Stat({ icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-center gap-2 px-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xl font-semibold",
			children: value
		})] })]
	});
}
function Vital({ label, value, unit, status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs sm:text-sm",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-lg font-semibold sm:text-2xl",
			children: [value ?? "—", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs font-normal",
				children: [" ", value != null ? unit : ""]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs",
			children: status
		})
	] });
}
function QA({ children, onClick, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		onClick,
		disabled,
		className: "flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50",
		children
	});
}
//#endregion
export { DoctorWorkstation as component };
