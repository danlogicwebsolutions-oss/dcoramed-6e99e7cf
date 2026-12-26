import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { J as Search, Wn as CircleCheck, ar as CalendarDays, k as Stethoscope, n as X, nt as RefreshCw, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-injections-completed-votZdjCG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROUTE_LABEL = {
	iv: "IV",
	im: "IM",
	sc: "Subcutaneous",
	infusion: "Infusion",
	intravenous: "IV",
	intramuscular: "IM",
	subcutaneous: "Subcutaneous",
	injection: "Injection"
};
var naira = (k) => {
	const n = Number(k);
	if (!Number.isFinite(n)) return "₦0";
	return `₦${(n / 100).toLocaleString("en-NG")}`;
};
var owing = (r) => {
	const due = Number(r.amount_due_kobo) || 0;
	const paid = Number(r.amount_paid_kobo) || 0;
	return Math.max(0, due - paid);
};
function payLabel(r) {
	if (r.payer_type === "hmo" && r.release_status === "released") return {
		text: "HMO approved",
		tone: "secondary"
	};
	if ((Number(r.amount_due_kobo) || 0) === 0) return {
		text: "Not billed yet",
		tone: "outline"
	};
	if (owing(r) === 0) return {
		text: "Paid",
		tone: "default"
	};
	return {
		text: (Number(r.amount_paid_kobo) || 0) > 0 ? "Part paid" : "Unpaid",
		tone: "destructive"
	};
}
function isInjectionRoute(route, med) {
	const r = String(route || "").toLowerCase().trim();
	if ([
		"iv",
		"im",
		"sc",
		"infusion",
		"intravenous",
		"intramuscular",
		"subcutaneous",
		"injection",
		"inj"
	].includes(r)) return true;
	const m = String(med || "").toLowerCase();
	if (m.includes(" inj") || m.includes("injection") || m.endsWith(" inj") || m.includes(" infusion") || m.includes(" iv ")) return true;
	return false;
}
function isFromPharmacy(r) {
	const status = String(r.status || "").toLowerCase().trim();
	const rel = String(r.release_status || "").toLowerCase().trim();
	if ([
		"cancelled",
		"canceled",
		"void",
		"voided",
		"rejected"
	].includes(status)) return false;
	if ([
		"cancelled",
		"canceled",
		"void",
		"voided",
		"rejected"
	].includes(rel)) return false;
	return true;
}
function calcAge(dob, ageNum) {
	if (ageNum) return String(ageNum);
	if (!dob) return "-";
	try {
		const d = new Date(dob);
		if (Number.isNaN(d.getTime())) return "-";
		const now = /* @__PURE__ */ new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if (m < 0 || m === 0 && now.getDate() < d.getDate()) a--;
		if (!Number.isFinite(a) || a < 0) return "-";
		return String(a);
	} catch (e) {
		return "-";
	}
}
function payerOf(r) {
	const p = String(r.payer_type || r.encounter?.patient?.payer_type || "").toLowerCase();
	if (p.includes("nhis") || p.includes("nhia")) return "NHIS";
	if (p.includes("hmo") || p.includes("insurance")) return "HMO";
	if (p) return p.toUpperCase();
	const hmo = String(r.encounter?.patient?.hmo_name || r.encounter?.patient?.hmo_provider || "");
	if (hmo.toLowerCase().includes("nhis")) return "NHIS";
	if (hmo) return "HMO";
	if (r.encounter?.patient?.nhis_id) return "NHIS";
	return "Private";
}
function rxDiagnosis(r) {
	return r?.diagnosis ?? r?.encounter?.diagnosis ?? null;
}
function rxDiagnosisCode(r) {
	return r?.diagnosis_code ?? r?.encounter?.diagnosis_code ?? null;
}
function dateKey(s) {
	if (!s) return "";
	const d = new Date(s);
	if (Number.isNaN(d.getTime())) return "";
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function useCompletedInjections(hospitalId) {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [doses, setDoses] = (0, import_react.useState)([]);
	const [names, setNames] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setRows([]);
			setDoses([]);
			setLoading(false);
			return;
		}
		setLoading(true);
		setLoadError(null);
		try {
			const joinedSelect = "id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at, encounter:hospital_encounters(id, diagnosis, diagnosis_code, chief_complaint, patient:hospital_patients(full_name, mrn, phone, sex, gender, date_of_birth, age, payer_type, hmo_name, hmo_provider, nhis_id, hmo_enrollee_id))";
			const PAGE = 1e3;
			async function fetchAllJoined(withHospital) {
				const out = [];
				let page = 0;
				while (page < 100) {
					let q = supabase.from("hospital_prescriptions").select(joinedSelect).order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
					if (withHospital) q = q.eq("hospital_id", hospitalId);
					const res = await q;
					if (res.error) return {
						data: null,
						error: res.error
					};
					out.push(...res.data ?? []);
					if ((res.data ?? []).length < PAGE) break;
					page++;
				}
				return {
					data: out,
					error: null
				};
			}
			async function fetchAllFlat(withHospital, star) {
				const cols = star ? "*" : "id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at";
				const out = [];
				let page = 0;
				while (page < 100) {
					let q = supabase.from("hospital_prescriptions").select(cols).order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
					if (withHospital) q = q.eq("hospital_id", hospitalId);
					const res = await q;
					if (res.error) return {
						data: null,
						error: res.error
					};
					out.push(...res.data ?? []);
					if ((res.data ?? []).length < PAGE) break;
					page++;
				}
				return {
					data: out,
					error: null
				};
			}
			let rowsData = null;
			const first = await fetchAllJoined(true);
			if (!first.error) rowsData = first.data ?? [];
			else {
				const retryJoined = await fetchAllJoined(false);
				if (!retryJoined.error) rowsData = retryJoined.data ?? [];
				else {
					let flatData = null;
					let flatError = null;
					const flat = await fetchAllFlat(true, false);
					flatData = flat.data;
					flatError = flat.error;
					if (flatError) {
						const flatStar = await fetchAllFlat(false, true);
						flatData = flatStar.data;
						flatError = flatStar.error;
					}
					if (flatError) throw flatError;
					const flatRows = flatData ?? [];
					const encIds = [...new Set(flatRows.map((r) => r.encounter_id).filter(Boolean))];
					const encMap = {};
					const patMap = {};
					if (encIds.length) {
						const encs = (await supabase.from("hospital_encounters").select("*").in("id", encIds)).data ?? [];
						for (const e of encs) encMap[e.id] = e;
						const patIds = [...new Set(encs.map((e) => e.patient_id ?? e.hospital_patient_id ?? e.patientId).filter(Boolean))];
						if (patIds.length) {
							const patRes = await supabase.from("hospital_patients").select("*").in("id", patIds);
							for (const p of patRes.data ?? []) patMap[p.id] = p;
						}
					}
					rowsData = flatRows.map((r) => {
						const enc = encMap[r.encounter_id] ?? null;
						const pat = enc ? patMap[enc.patient_id ?? enc.hospital_patient_id ?? enc.patientId] ?? null : null;
						return {
							...r,
							encounter: enc ? {
								id: enc.id,
								diagnosis: enc.diagnosis ?? null,
								diagnosis_code: enc.diagnosis_code ?? null,
								chief_complaint: enc.chief_complaint ?? null,
								patient: pat
							} : null
						};
					});
				}
			}
			const filtered = (rowsData ?? []).filter((r) => {
				if (!isInjectionRoute(r.route, r.medication)) return false;
				return isFromPharmacy(r);
			});
			setRows(filtered);
			const ids = filtered.map((r) => r.id);
			if (ids.length) {
				const CHUNK = 200;
				const allDoses = [];
				let dosesOk = true;
				for (let i = 0; i < ids.length; i += CHUNK) {
					const chunk = ids.slice(i, i + CHUNK);
					const dRes = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").eq("hospital_id", hospitalId).in("prescription_id", chunk).order("administered_at", { ascending: true });
					if (dRes.error && /hospital_id/i.test(String(dRes.error.message || ""))) {
						const dRetry = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").in("prescription_id", chunk).order("administered_at", { ascending: true });
						if (dRetry.error) {
							dosesOk = false;
							break;
						}
						allDoses.push(...dRetry.data ?? []);
					} else if (dRes.error) {
						dosesOk = false;
						break;
					} else allDoses.push(...dRes.data ?? []);
				}
				setDoses(dosesOk ? allDoses : []);
			} else setDoses([]);
			const docIds = [...new Set(filtered.map((r) => r.prescribed_by).filter(Boolean))];
			if (docIds.length) {
				const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
				if (p) setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
			} else setNames({});
		} catch (e) {
			const msg = e?.message || "Could not load completed injections";
			setLoadError(msg);
			toast.error("Could not load completed injections: " + msg);
		} finally {
			setLoading(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`inj-completed-live-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_injection_doses",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	return {
		rows,
		doses,
		names,
		load,
		loading,
		loadError
	};
}
var fmtDate = (s) => {
	if (!s) return "-";
	const d = new Date(s);
	if (Number.isNaN(d.getTime())) return "-";
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	});
};
var fmtTime = (s) => {
	if (!s) return "-";
	const d = new Date(s);
	if (Number.isNaN(d.getTime())) return "-";
	return d.toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
};
var initials = (n) => {
	return (String(n ?? "P").trim() || "P").split(/* @__PURE__ */ new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("") || "P";
};
function PatientCell({ name, mrn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-primary-foreground",
			children: initials(name)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate font-semibold text-foreground",
				children: name ?? "Patient"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: mrn ?? "-"
			})]
		})]
	});
}
function CompletedInjections() {
	const ctx = useHospital();
	const { user, profile } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const { rows, doses, names, load, loading, loadError } = useCompletedInjections(hospitalId);
	const [q, setQ] = (0, import_react.useState)("");
	const [dateFilter, setDateFilter] = (0, import_react.useState)("");
	const [openGroup, setOpenGroup] = (0, import_react.useState)(null);
	const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
	const match = (r) => {
		if (!q.trim()) return true;
		if (!r) return false;
		return `${r?.encounter?.patient?.full_name ?? ""} ${r?.encounter?.patient?.mrn ?? ""} ${r?.medication ?? ""} ${rxDiagnosis(r) ?? ""} ${rxDiagnosisCode(r) ?? ""} ${r?.encounter?.chief_complaint ?? ""}`.toLowerCase().includes(q.toLowerCase());
	};
	const doctorOf = (r) => r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "-";
	const dosesByRx = (0, import_react.useMemo)(() => {
		const m = {};
		for (const d of doses) (m[d.prescription_id] ??= []).push(d);
		return m;
	}, [doses]);
	const isGiven = (r) => r.injection_status === "completed" || (dosesByRx[r.id]?.length ?? 0) > 0;
	const firstDoseTime = (r) => {
		const list = dosesByRx[r.id] || [];
		if (!list.length) return 0;
		const t = new Date(list[0].administered_at).getTime();
		return Number.isNaN(t) ? 0 : t;
	};
	const completedGroups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const r of rows.filter(match)) {
			const encId = r.encounter_id || r.encounter?.id || r.id;
			const pat = r.encounter?.patient;
			const key = encId ? `enc-${encId}` : `pat-${pat?.mrn || pat?.full_name || r.id}`;
			if (!map.has(key)) map.set(key, {
				key,
				encounterId: encId,
				patient: pat,
				diagnosis: rxDiagnosis(r),
				diagnosisCode: rxDiagnosisCode(r),
				complaint: r.encounter?.chief_complaint ?? null,
				items: [],
				totalDue: 0,
				totalPaid: 0,
				totalOwing: 0,
				completedAt: null,
				firstCreated: Number.POSITIVE_INFINITY
			});
			const g = map.get(key);
			g.items.push(r);
			g.totalDue += Number(r.amount_due_kobo) || 0;
			g.totalPaid += Number(r.amount_paid_kobo) || 0;
			g.totalOwing += owing(r);
			const ct = r.created_at ? new Date(r.created_at).getTime() : Number.POSITIVE_INFINITY;
			if (Number.isFinite(ct) && ct < g.firstCreated) g.firstCreated = ct;
			if (!g.diagnosis && rxDiagnosis(r)) g.diagnosis = rxDiagnosis(r);
			if (!g.diagnosisCode && rxDiagnosisCode(r)) g.diagnosisCode = rxDiagnosisCode(r);
			if (!g.complaint && r.encounter?.chief_complaint) g.complaint = r.encounter.chief_complaint;
		}
		const out = [];
		for (const g of map.values()) {
			const remaining = g.items.filter((r) => !isGiven(r));
			const anyFinished = g.items.some((r) => r.injection_status === "completed");
			if (remaining.length > 0 && !anyFinished) continue;
			g.items.sort((a, b) => {
				const ta = firstDoseTime(a);
				const tb = firstDoseTime(b);
				if (ta !== tb) return ta - tb;
				return String(a.medication ?? "").localeCompare(String(b.medication ?? ""));
			});
			let latest = null;
			for (const r of g.items) for (const d of dosesByRx[r.id] || []) if (d.administered_at && (!latest || new Date(d.administered_at).getTime() > new Date(latest).getTime())) latest = d.administered_at;
			g.completedAt = latest;
			out.push(g);
		}
		out.sort((a, b) => {
			const ta = a.completedAt ? new Date(a.completedAt).getTime() : a.firstCreated;
			const tb = b.completedAt ? new Date(b.completedAt).getTime() : b.firstCreated;
			if (ta !== tb) return ta - tb;
			return a.firstCreated - b.firstCreated;
		});
		return out;
	}, [
		rows,
		q,
		dosesByRx
	]);
	const visibleGroups = (0, import_react.useMemo)(() => {
		if (!dateFilter) return completedGroups;
		return completedGroups.filter((g) => {
			if (g.completedAt) return dateKey(g.completedAt) === dateFilter;
			const firstDose = g.items.map((r) => (dosesByRx[r.id] || [])[0]?.administered_at).filter(Boolean)[0];
			return firstDose ? dateKey(firstDose) === dateFilter : false;
		});
	}, [
		completedGroups,
		dateFilter,
		dosesByRx
	]);
	const completedInjections = completedGroups.reduce((s, g) => s + g.items.length, 0);
	const totalCollected = completedGroups.reduce((s, g) => s + g.totalPaid, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Completed injections",
		description: "Search completed injections by date, open a patient to see the full completed treatment.",
		allowed: [
			"nurse",
			"doctor",
			"hospital_staff",
			"hospital_admin",
			"hospital_nurse",
			"hospital_doctor",
			"platform_admin"
		],
		module: "injection_portal",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6 rounded-3xl bg-gradient-to-br from-[#eef6ff] via-[#e0f2ff] to-[#d1fae5] p-3 sm:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black text-foreground",
						children: "Completed Injections"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Signed in as ",
							nurseName,
							" - Search by date, tap a patient name to open the full completed treatment. Nothing here can be changed from this page."
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-injections",
							className: "rounded-full border bg-card px-5 py-2.5 text-sm font-bold shadow-sm hover:opacity-90",
							children: "Back to Injections"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "icon",
							className: "rounded-xl",
							onClick: () => void load(),
							"aria-label": "Refresh",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-card p-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-wider text-muted-foreground",
									children: "Patients completed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-3xl font-bold tracking-tight text-foreground",
									children: completedGroups.length
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: "All completed visits, oldest first"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-card p-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-wider text-muted-foreground",
									children: "Injections completed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-3xl font-bold tracking-tight text-foreground",
									children: completedInjections
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: ["Total doses logged: ", doses.length]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-card p-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-wider text-muted-foreground",
									children: "Collected on completed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-3xl font-bold tracking-tight text-foreground",
									children: naira(totalCollected)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: "Paid on these completed visits"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: q,
									onChange: (e) => setQ(e.target.value),
									placeholder: "Search patient, folder, drug, diagnosis",
									className: "w-72 rounded-xl pl-9"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm shadow-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-4 w-4 text-primary" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-muted-foreground",
										children: "Date:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: dateFilter,
										onChange: (e) => setDateFilter(e.target.value),
										className: "bg-transparent outline-none"
									})
								]
							}),
							dateFilter ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "rounded-xl",
								onClick: () => setDateFilter(""),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "mr-1 h-4 w-4" }), "Clear date"]
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Showing ",
							visibleGroups.length,
							" of ",
							completedGroups.length,
							" patient(s)",
							dateFilter ? ` - finished on ${fmtDate(dateFilter)}` : " - oldest first"
						]
					})]
				}),
				!hospitalId && !loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "alert",
					className: "rounded-2xl border bg-card p-4 text-sm text-muted-foreground",
					children: "No hospital selected. Sign in with a hospital account to see completed injections."
				}) : null,
				loadError && !loading && visibleGroups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-5 w-5 shrink-0 text-destructive" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-destructive",
								children: "Could not load completed injections"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: loadError
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							className: "rounded-xl",
							onClick: () => void load(),
							children: "Retry"
						})
					]
				}) : null,
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-12 text-center text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mx-auto mb-2 h-8 w-8 animate-spin opacity-50" }), "Loading all completed injections…"]
				}) : null,
				!loading && visibleGroups.length === 0 && !loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-12 text-center text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mx-auto mb-2 h-8 w-8 opacity-30" }),
						dateFilter ? `No completed injections finished on ${fmtDate(dateFilter)}.` : q.trim() ? `No completed injections match "${q.trim()}".` : "No completed injections yet. Finish a patient on the Injections page and they will appear here.",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex justify-center gap-2",
							children: [dateFilter ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								className: "rounded-xl",
								onClick: () => setDateFilter(""),
								children: "Clear date - show all"
							}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hospital-injections",
								className: "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90",
								children: "Go to Injections"
							})]
						})
					]
				}) : null,
				!loading && visibleGroups.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-2xl border bg-card shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "bg-muted/20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "S/N" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Finished date" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injections" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payer" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payment" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: visibleGroups.map((g, idx) => {
						const pat = g.patient;
						const payer = g.items.length ? payerOf(g.items[0]) : "Private";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
							className: "cursor-pointer hover:bg-emerald-50/60",
							onClick: () => setOpenGroup(g),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "font-bold",
									children: completedGroups.indexOf(g) + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
									name: pat?.full_name,
									mrn: pat?.mrn
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "whitespace-nowrap",
									children: g.completedAt ? `${fmtDate(g.completedAt)} ${fmtTime(g.completedAt)}` : "-"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "secondary",
									className: "rounded-full",
									children: [g.items.length, " injection(s)"]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: payer }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: g.totalOwing > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-bold text-destructive",
									children: ["Owes ", naira(g.totalOwing)]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									className: "rounded-full",
									children: "Paid / Cleared"
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									className: "rounded-full",
									onClick: (e) => {
										e.stopPropagation();
										setOpenGroup(g);
									},
									children: "Open treatment"
								}) })
							]
						}, g.key);
					}) })] })
				}) : null
			]
		}), openGroup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompletedTreatmentDialog, {
			group: openGroup,
			doctorOf,
			dosesByRx,
			onClose: () => setOpenGroup(null)
		}) : null]
	});
}
function CompletedTreatmentDialog({ group, doctorOf, dosesByRx, onClose }) {
	const pat = group.patient;
	const payer = group.items.length ? payerOf(group.items[0]) : "Private";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => {
			if (!o) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-emerald-600" }),
						"Completed treatment - ",
						pat?.full_name || "Patient"
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted/40 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
									name: pat?.full_name,
									mrn: pat?.mrn
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										"Phone: ",
										pat?.phone || "-",
										" - Age: ",
										calcAge(pat?.date_of_birth, pat?.age),
										" - Sex: ",
										pat?.sex || pat?.gender || "-",
										" - ",
										payer,
										pat?.nhis_id ? ` - NHIS: ${pat.nhis_id}` : "",
										pat?.hmo_name ? ` - ${pat.hmo_name}` : "",
										pat?.hmo_enrollee_id ? ` - Enrollee: ${pat.hmo_enrollee_id}` : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: ["Finished: ", group.completedAt ? `${fmtDate(group.completedAt)} ${fmtTime(group.completedAt)}` : "-"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-xl border-2 px-4 py-3 ${group.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-1.5 text-sm font-black text-blue-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 text-primary" }), "Doctor's Diagnosis - why this treatment was given"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `mt-1 text-base font-bold leading-snug ${group.diagnosis ? "text-slate-900" : "text-red-700"}`,
									children: group.diagnosis || "No diagnosis recorded by doctor yet"
								}),
								group.diagnosisCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									className: "mt-1 rounded-full",
									children: group.diagnosisCode
								}) : null,
								group.complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-slate-600",
									children: ["Complaint: ", group.complaint]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "This diagnosis is saved on the prescription, so it follows the injections."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
								className: "bg-muted/20",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "S/N" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Doses given" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payment" })
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: group.items.map((r, rIdx) => {
								const givenList = dosesByRx[r.id] || [];
								const pay = payLabel(r);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "hover:bg-emerald-50/50",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "font-bold",
											children: rIdx + 1
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-bold",
											children: [
												r.medication,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													className: "ml-1 rounded-full text-xs",
													children: ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												r.dosage,
												" - ",
												r.frequency,
												" - Start: ",
												r.start_date ? fmtDate(r.start_date) : "-"
											]
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [givenList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Marked completed by FINISH"
										}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1",
											children: givenList.map((d, dIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-bold",
														children: [
															"Dose ",
															dIdx + 1,
															":"
														]
													}),
													" ",
													d.dose,
													" - ",
													d.nurse_name || "Nurse",
													" - ",
													fmtDate(d.administered_at),
													" ",
													fmtTime(d.administered_at),
													d.notes ? ` - ${d.notes}` : ""
												]
											}, d.id))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: ["Dr. ", doctorOf(r)] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: pay.tone,
											className: "rounded-full",
											children: pay.text
										}), owing(r) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-bold text-destructive",
											children: ["Owes ", naira(owing(r))]
										}) : null] })
									]
								}, r.id);
							}) })] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-4 border-t border-border pt-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total injections:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: group.items.length })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total due:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(group.totalDue) })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total paid:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: "text-emerald-700",
										children: naira(group.totalPaid)
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Total owing:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										className: group.totalOwing > 0 ? "text-destructive" : "text-emerald-600",
										children: naira(group.totalOwing)
									})
								] })
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: onClose,
					className: "rounded-full",
					children: "Close"
				}) })
			]
		})
	});
}
//#endregion
export { CompletedInjections as component };
