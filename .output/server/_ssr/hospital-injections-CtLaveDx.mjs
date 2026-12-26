import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Bn as ClipboardCheck, D as Syringe, Fr as Activity, J as Search, Ln as Clock, M as SquareCheckBig, Wn as CircleCheck, j as Square, k as Stethoscope, m as UserRound, mt as Phone, nt as RefreshCw, s as Wallet, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-injections-CtLaveDx.js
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
	if (r.pharmacy_vetted_at) return true;
	if (r.dispensed_at) return true;
	if (status === "dispensed") return true;
	if ([
		"vetted",
		"released",
		"paid",
		"partial",
		"awaiting_payment"
	].includes(rel)) return true;
	if (r.injection_status) return true;
	return true;
}
function calcAge(dob, ageNum) {
	if (ageNum) return String(ageNum);
	if (!dob) return "—";
	try {
		const d = new Date(dob);
		if (Number.isNaN(d.getTime())) return "—";
		const now = /* @__PURE__ */ new Date();
		let a = now.getFullYear() - d.getFullYear();
		const m = now.getMonth() - d.getMonth();
		if (m < 0 || m === 0 && now.getDate() < d.getDate()) a--;
		if (!Number.isFinite(a) || a < 0) return "—";
		return String(a);
	} catch {
		return "—";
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
function useInjections(hospitalId) {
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
			let rowsData = null;
			const first = await supabase.from("hospital_prescriptions").select(joinedSelect).eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(800);
			if (!first.error) rowsData = first.data ?? [];
			else {
				const retryJoined = await supabase.from("hospital_prescriptions").select(joinedSelect).order("created_at", { ascending: false }).limit(800);
				if (!retryJoined.error) rowsData = retryJoined.data ?? [];
				else {
					let flatData = null;
					let flatError = null;
					const flat = await supabase.from("hospital_prescriptions").select("id, encounter_id, medication, dosage, frequency, route, start_date, end_date, injection_status, diagnosis, diagnosis_code, amount_due_kobo, amount_paid_kobo, release_status, payer_type, prescribed_by, pharmacy_vetted_at, dispensed_at, status, created_at").order("created_at", { ascending: false }).limit(800);
					flatData = flat.data;
					flatError = flat.error;
					if (flatError) {
						const flatStar = await supabase.from("hospital_prescriptions").select("*").order("created_at", { ascending: false }).limit(800);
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
				let dData = null;
				let dErr = null;
				const dRes = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").eq("hospital_id", hospitalId).in("prescription_id", ids).order("administered_at", { ascending: false });
				dData = dRes.data;
				dErr = dRes.error;
				if (dErr && /hospital_id/i.test(String(dErr.message || ""))) {
					const dRetry = await supabase.from("hospital_injection_doses").select("id, prescription_id, administered_at, dose, nurse_name, prescriber_name, notes, administered_by, diagnosis, diagnosis_code, encounter_id").in("prescription_id", ids).order("administered_at", { ascending: false });
					dData = dRetry.data;
					dErr = dRetry.error;
				}
				if (!dErr) setDoses(dData ?? []);
				else setDoses([]);
			} else setDoses([]);
			const docIds = [...new Set(filtered.map((r) => r.prescribed_by).filter(Boolean))];
			if (docIds.length) {
				const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", docIds);
				if (p) setNames(Object.fromEntries((p ?? []).map((x) => [x.id, x.full_name ?? "Doctor"])));
			} else setNames({});
		} catch (e) {
			const msg = e?.message || "Could not load injections";
			setLoadError(msg);
			toast.error("Could not load injections: " + msg);
		} finally {
			setLoading(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`inj-live-${hospitalId}`).on("postgres_changes", {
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
	if (!s) return "—";
	const d = new Date(s);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	});
};
var fmtTime = (s) => {
	if (!s) return "—";
	const d = new Date(s);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
};
var initials = (n) => {
	return (String(n ?? "P").trim() || "P").split(/* @__PURE__ */ new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("") || "P";
};
function Kpi({ icon: Icon, label, value, sub, tone, onClick, to }) {
	const ring = {
		primary: "bg-primary/10 text-primary",
		destructive: "bg-destructive/10 text-destructive",
		accent: "bg-accent/30 text-accent-foreground",
		success: "bg-primary/15 text-primary"
	}[tone];
	const cls = "group relative block w-full overflow-hidden rounded-2xl border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-2 hover:ring-primary/30";
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 transition group-hover:scale-125" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${ring}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-medium uppercase tracking-wider text-muted-foreground",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-3xl font-bold tracking-tight text-foreground",
			children: value
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: sub
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs font-bold text-primary",
			children: "Tap to view →"
		})
	] });
	if (to) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to,
		className: cls,
		children: inner
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: cls,
		children: inner
	});
}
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
				children: mrn ?? "—"
			})]
		})]
	});
}
function diagnosisOf(r) {
	return {
		diagnosis: r.diagnosis ?? r.encounter?.diagnosis ?? null,
		diagnosis_code: r.diagnosis_code ?? r.diagnosis_code ?? r.encounter?.diagnosis_code ?? null,
		encounter_id: r.encounter_id ?? r.encounter?.id ?? null
	};
}
function doseNotes(r, extra, base) {
	const d = diagnosisOf(r);
	const diagLine = d.diagnosis ? `Diagnosis: ${d.diagnosis}${d.diagnosis_code ? ` (${d.diagnosis_code})` : ""}` : "Diagnosis: Not recorded by Doctor";
	const noteLine = (extra || "").trim();
	return `${diagLine}${noteLine ? ` | Notes: ${noteLine}` : ""} | ${base}`;
}
async function insertDose(r, fields, baseNote) {
	const d = diagnosisOf(r);
	const notes = doseNotes(r, fields.notes ?? null, baseNote);
	const full = {
		hospital_id: fields.hospital_id,
		prescription_id: r.id,
		dose: fields.dose,
		administered_by: fields.administered_by,
		nurse_name: fields.nurse_name,
		prescriber_name: fields.prescriber_name,
		notes,
		diagnosis: d.diagnosis,
		diagnosis_code: d.diagnosis_code,
		encounter_id: d.encounter_id
	};
	const first = await supabase.from("hospital_injection_doses").insert(full);
	if (!first.error) return first;
	const msg = String(first.error.message || "");
	if (/column .*hospital_id/i.test(msg)) {
		const { hospital_id, ...noHosp } = full;
		const retry = await supabase.from("hospital_injection_doses").insert(noHosp);
		if (!retry.error) return retry;
		const m2 = String(retry.error.message || "");
		if (/column .*diagnosis|column .*encounter_id/i.test(m2)) {
			const { diagnosis, diagnosis_code, encounter_id, ...bare } = noHosp;
			return await supabase.from("hospital_injection_doses").insert(bare);
		}
		return retry;
	}
	if (/column .*diagnosis|column .*encounter_id/i.test(msg)) {
		const { hospital_id, prescription_id, dose, administered_by, nurse_name, prescriber_name } = full;
		const fallback = await supabase.from("hospital_injection_doses").insert({
			hospital_id,
			prescription_id,
			dose,
			administered_by,
			nurse_name,
			prescriber_name,
			notes
		});
		if (fallback.error && /column .*hospital_id/i.test(fallback.error.message)) return await supabase.from("hospital_injection_doses").insert({
			prescription_id,
			dose,
			administered_by,
			nurse_name,
			prescriber_name,
			notes
		});
		return fallback;
	}
	if (/row-level security|RLS|violates row-level/i.test(msg)) return { error: {
		...first.error,
		message: "Could not save dose — permission blocked (RLS). Run fix-injections-rls-and-diagnosis.sql in Supabase SQL Editor, then try again."
	} };
	return first;
}
function InjectionDesk() {
	const ctx = useHospital();
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = (0, import_react.useState)("pending");
	const { user, profile } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const { rows, doses, names, load, loading, loadError } = useInjections(hospitalId);
	const [q, setQ] = (0, import_react.useState)("");
	const [active, setActive] = (0, import_react.useState)(null);
	const [tickBusy, setTickBusy] = (0, import_react.useState)(null);
	const [finishBusy, setFinishBusy] = (0, import_react.useState)(null);
	const [cashierBusy, setCashierBusy] = (0, import_react.useState)(null);
	const [expanded, setExpanded] = (0, import_react.useState)({});
	const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
	const match = (r) => {
		if (!q.trim()) return true;
		if (!r) return false;
		return `${r?.encounter?.patient?.full_name ?? ""} ${r?.encounter?.patient?.mrn ?? ""} ${r?.medication ?? ""} ${r?.diagnosis ?? r?.encounter?.diagnosis ?? ""} ${r?.diagnosis_code ?? r?.encounter?.diagnosis_code ?? ""} ${r?.encounter?.chief_complaint ?? ""}`.toLowerCase().includes(q.toLowerCase());
	};
	const doseMatch = (d) => {
		if (!q.trim()) return true;
		const r = rows.find((x) => x.id === d.prescription_id);
		if (r && match(r)) return true;
		return `${d.dose ?? ""} ${d.nurse_name ?? ""} ${d.prescriber_name ?? ""} ${d.notes ?? ""} ${d.diagnosis ?? ""} ${d.diagnosis_code ?? ""}`.toLowerCase().includes(q.toLowerCase());
	};
	const doctorOf = (r) => r?.prescribed_by ? names[r.prescribed_by] ?? "Doctor" : "—";
	const dosesByRx = (0, import_react.useMemo)(() => {
		const m = {};
		for (const d of doses) (m[d.prescription_id] ??= []).push(d);
		return m;
	}, [doses]);
	const isGiven = (r) => r.injection_status === "completed" || (dosesByRx[r.id]?.length ?? 0) > 0;
	const pending = rows.filter((r) => r.injection_status !== "completed");
	const done = rows.filter((r) => r.injection_status === "completed");
	const owingRows = rows.filter((r) => owing(r) > 0);
	const totalOwing = owingRows.reduce((s, r) => s + owing(r), 0);
	const today = (/* @__PURE__ */ new Date()).toDateString();
	const givenToday = doses.filter((d) => d.administered_at && !Number.isNaN(new Date(d.administered_at).getTime()) && new Date(d.administered_at).toDateString() === today).length;
	const routeMix = (0, import_react.useMemo)(() => {
		const m = {};
		pending.forEach((r) => {
			const k = ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Other";
			m[k] = (m[k] ?? 0) + 1;
		});
		return Object.entries(m);
	}, [pending]);
	const bulkGroups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const r of rows.filter(match)) {
			const encId = r.encounter_id || r.encounter?.id || r.id;
			const pat = r.encounter?.patient;
			const key = encId ? `enc-${encId}` : `pat-${pat?.mrn || pat?.full_name || r.id}`;
			if (!map.has(key)) map.set(key, {
				key,
				encounterId: encId,
				patient: pat,
				diagnosis: r.diagnosis ?? r.encounter?.diagnosis ?? null,
				diagnosisCode: r.diagnosis_code ?? r.encounter?.diagnosis_code ?? null,
				complaint: r.encounter?.chief_complaint ?? null,
				items: [],
				given: [],
				remaining: [],
				totalDue: 0,
				totalPaid: 0,
				totalOwing: 0
			});
			const g = map.get(key);
			g.items.push(r);
			g.totalDue += Number(r.amount_due_kobo) || 0;
			g.totalPaid += Number(r.amount_paid_kobo) || 0;
			g.totalOwing += owing(r);
			if (!g.diagnosis && (r.diagnosis ?? r.encounter?.diagnosis)) g.diagnosis = r.diagnosis ?? r.encounter?.diagnosis;
			if (!g.diagnosisCode && (r.diagnosis_code ?? r.encounter?.diagnosis_code)) g.diagnosisCode = r.diagnosis_code ?? r.encounter?.diagnosis_code;
			if (!g.complaint && r.encounter?.chief_complaint) g.complaint = r.encounter.chief_complaint;
		}
		for (const g of map.values()) {
			g.given = g.items.filter((r) => isGiven(r));
			g.remaining = g.items.filter((r) => !isGiven(r));
			g.items.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
			g.given.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
			g.remaining.sort((a, b) => String(a.medication ?? "").localeCompare(String(b.medication ?? "")));
		}
		return [...map.values()].sort((a, b) => b.items.length - a.items.length);
	}, [
		rows,
		q,
		dosesByRx
	]);
	const pendingGroups = bulkGroups.filter((g) => g.remaining.length > 0);
	const completedGroups = bulkGroups.filter((g) => g.remaining.length === 0 && g.items.length > 0);
	const owingGroups = (0, import_react.useMemo)(() => {
		return bulkGroups.map((g) => {
			const owingItems = g.items.filter((r) => owing(r) > 0);
			return {
				...g,
				items: owingItems,
				totalDue: owingItems.reduce((s, r) => s + (Number(r.amount_due_kobo) || 0), 0),
				totalPaid: owingItems.reduce((s, r) => s + (Number(r.amount_paid_kobo) || 0), 0),
				totalOwing: owingItems.reduce((s, r) => s + owing(r), 0)
			};
		}).filter((g) => g.items.length > 0);
	}, [bulkGroups]);
	async function sendToCashier(items, patient, scopeKey) {
		if (!hospitalId) {
			toast.error("No hospital selected");
			return;
		}
		if (!items.length) return;
		const totalOwingForItems = items.reduce((s, r) => s + owing(r), 0);
		const totalDueForItems = items.reduce((s, r) => s + (Number(r.amount_due_kobo) || 0), 0);
		const totalPaidForItems = items.reduce((s, r) => s + (Number(r.amount_paid_kobo) || 0), 0);
		const patientName = patient?.full_name || "Patient";
		const mrn = patient?.mrn || "";
		const diagnosis = (items[0]?.diagnosis ?? items[0]?.encounter?.diagnosis) || null;
		const diagnosisCode = (items[0]?.diagnosis_code ?? items[0]?.encounter?.diagnosis_code) || null;
		setCashierBusy(scopeKey);
		try {
			const payload = {
				hospital_id: hospitalId,
				patient_name: patientName,
				mrn,
				phone: patient?.phone ?? "",
				diagnosis,
				diagnosis_code: diagnosisCode,
				items: items.map((r) => ({
					id: r.id,
					medication: r.medication,
					dosage: r.dosage,
					frequency: r.frequency,
					route: r.route,
					amount_due_kobo: Number(r.amount_due_kobo) || 0,
					amount_paid_kobo: Number(r.amount_paid_kobo) || 0,
					owing_kobo: owing(r)
				})),
				total_due_kobo: totalDueForItems,
				total_paid_kobo: totalPaidForItems,
				total_owing_kobo: totalOwingForItems,
				sent_by: nurseName,
				sent_at: (/* @__PURE__ */ new Date()).toISOString(),
				source: "hospital-injections-owing"
			};
			try {
				sessionStorage.setItem("dcoramed-send-to-cashier", JSON.stringify(payload));
			} catch {}
			try {
				localStorage.setItem("dcoramed-send-to-cashier", JSON.stringify(payload));
			} catch {}
			try {
				await supabase.from("hospital_cashier_queue").insert({
					hospital_id: hospitalId,
					patient_mrn: mrn,
					patient_name: patientName,
					amount_due_kobo: totalOwingForItems,
					reason: `Injection owing - ${payload.items.map((i) => i.medication).join(", ")}`,
					status: "pending",
					created_by: user?.id ?? null
				});
			} catch {}
			toast.success(`Sent to Cashier - ${patientName} • ${naira(totalOwingForItems)} owing`);
			navigate({
				to: "/hospital-cashier",
				search: {
					patient: mrn,
					mrn,
					tab: "pending"
				}
			});
		} catch (e) {
			toast.error(e?.message || "Could not send to Cashier");
		} finally {
			setCashierBusy(null);
		}
	}
	async function tickGiven(r) {
		if (!hospitalId || !user) return;
		if (isGiven(r)) {
			toast.info(`${r.medication} already marked as given`);
			return;
		}
		if (owing(r) > 0 && !confirm(`This patient still owes ${naira(owing(r))} for ${r.medication}. Mark as GIVEN anyway?`)) return;
		setTickBusy(r.id);
		const { error } = await insertDose(r, {
			hospital_id: hospitalId,
			dose: (r.dosage || "As prescribed").trim(),
			administered_by: user.id,
			nurse_name: nurseName,
			prescriber_name: doctorOf(r),
			notes: null
		}, "Marked as Given from patient card by nurse");
		if (error) {
			setTickBusy(null);
			toast.error(error.message);
			return;
		}
		setTickBusy(null);
		toast.success(`✓ ${r.medication} marked GIVEN by ${nurseName} — Remaining updated`);
		await load();
	}
	async function untickGiven(r) {
		if (!hospitalId) return;
		const list = dosesByRx[r.id] || [];
		if (!list.length) return;
		if (!confirm(`Undo the last GIVEN record for ${r.medication} (${list[0].nurse_name || "nurse"} at ${fmtTime(list[0].administered_at)})? This corrects a mistaken entry.`)) return;
		setTickBusy(r.id);
		const { error } = await supabase.from("hospital_injection_doses").delete().eq("id", list[0].id).eq("hospital_id", hospitalId);
		setTickBusy(null);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`Undone — ${r.medication} moved back to Remaining`);
		await load();
	}
	async function finishBulk(g) {
		if (!hospitalId) return;
		if (g.remaining.length > 0) {
			if (!confirm(`FINISH ${g.patient?.full_name || "patient"}? ${g.remaining.length} injection(s) still NOT ticked as given: ${g.remaining.map((x) => x.medication).join(", ")}. Finish anyway and mark them completed?`)) return;
		} else if (!confirm(`FINISH ${g.patient?.full_name || "patient"}? Mark all ${g.items.length} injection(s)/IV as completed and close this visit?`)) return;
		setFinishBusy(g.key);
		try {
			for (const r of g.remaining) {
				const { error: ie } = await insertDose(r, {
					hospital_id: hospitalId,
					dose: (r.dosage || "As prescribed").trim(),
					administered_by: user?.id,
					nurse_name: nurseName,
					prescriber_name: doctorOf(r),
					notes: null
				}, "Marked as Given on Finish by nurse");
				if (ie) throw ie;
			}
			for (const r of g.items) {
				const { error } = await supabase.rpc("hms_complete_injection", { _rx_id: r.id });
				if (error) {
					const { error: updErr } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" }).eq("id", r.id).eq("hospital_id", hospitalId);
					if (updErr) {
						const { error: updErr2 } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" }).eq("id", r.id);
						if (updErr2) throw updErr2;
					}
				}
			}
			toast.success(`✓ FINISHED — ${g.patient?.full_name || "Patient"}: ${g.items.length} injection(s)/IV completed by ${nurseName}`);
			await load();
		} catch (e) {
			toast.error(e.message || "Could not finish");
		} finally {
			setFinishBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		ctx,
		title: "Injection & IV administration",
		description: "Every injection a doctor prescribes lands here. Check payment, give the dose, and log it.",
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
					className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: Syringe,
							label: "Patients Waiting",
							value: pendingGroups.length,
							sub: `${pending.length} injections / IV remaining`,
							tone: "primary",
							onClick: () => setActiveTab("pending")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: CircleCheck,
							label: "Given Today",
							value: givenToday,
							sub: `Total: ${doses.length} doses logged`,
							tone: "success",
							onClick: () => setActiveTab("history")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: Wallet,
							label: "Patients Owing",
							value: owingRows.length,
							sub: `Total owing: ${naira(totalOwing)}`,
							tone: "destructive",
							onClick: () => setActiveTab("owing")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							icon: ClipboardCheck,
							label: "Completed",
							value: done.length,
							sub: `Total: ${completedGroups.length} patients completed`,
							tone: "accent",
							to: "/hospital-injections-completed"
						})
					]
				}),
				routeMix.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 rounded-2xl border bg-card px-4 py-3 text-sm shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4 text-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-foreground",
							children: "Pending by route:"
						}),
						routeMix.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "secondary",
							className: "rounded-full",
							children: [
								k,
								" · ",
								v
							]
						}, k))
					]
				}) : null,
				owingRows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-5 w-5 shrink-0 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold text-destructive",
						children: [
							owingRows.length,
							" patient(s) owing — ",
							naira(totalOwing),
							" outstanding"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Confirm payment with the cashier before giving these doses."
					})] })]
				}) : null,
				!hospitalId && !loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "alert",
					className: "rounded-2xl border bg-card p-4 text-sm text-muted-foreground",
					children: "No hospital selected. Sign in with a hospital account to see injections."
				}) : null,
				loadError && !loading && rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 h-5 w-5 shrink-0 text-destructive" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-destructive",
								children: "Could not load injections"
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "overflow-hidden rounded-2xl border bg-card shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						value: activeTab,
						onValueChange: setActiveTab,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-3 border-b bg-muted/30 p-4 md:flex-row md:items-center md:justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
									className: "h-auto flex-wrap rounded-xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "pending",
											className: "rounded-lg",
											children: [
												"Pending (",
												pendingGroups.length,
												" patients • ",
												pending.length,
												" injections)"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "owing",
											className: "rounded-lg",
											children: [
												"Patients owing (",
												owingRows.length,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "history",
											className: "rounded-lg",
											children: [
												"Administration log (",
												doses.length,
												")"
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: q,
											onChange: (e) => setQ(e.target.value),
											placeholder: "Search patient, folder, drug, diagnosis",
											className: "w-64 rounded-xl pl-9"
										})]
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "pending",
								className: "m-0 p-4 space-y-4",
								children: [
									loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-12 text-center text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mx-auto mb-2 h-8 w-8 animate-spin opacity-50" }), "Loading injections…"]
									}) : null,
									!loading && pendingGroups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-12 text-center text-muted-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "mx-auto mb-2 h-8 w-8 opacity-30" }),
											q.trim() ? `No injections match “${q.trim()}”.` : "No injections waiting.",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "outline",
													size: "sm",
													className: "rounded-xl",
													onClick: () => void load(),
													children: "Refresh"
												})
											})
										]
									}) : null,
									pendingGroups.map((g) => {
										const pat = g.patient;
										const payer = g.items.length ? payerOf(g.items[0]) : "Private";
										const isOpen = expanded[g.key] !== false;
										const pct = g.items.length ? Math.round(g.given.length / g.items.length * 100) : 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border-2 border-primary/20 bg-white shadow-sm overflow-hidden",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setExpanded((s) => ({
													...s,
													[g.key]: !isOpen
												})),
												className: "w-full text-left p-4 flex flex-wrap justify-between gap-3 items-start hover:bg-primary/5 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start gap-3 min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-sm font-bold text-primary-foreground",
														children: initials(pat?.full_name)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0 flex-1",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "font-black text-base truncate",
																children: [
																	pat?.full_name || "Patient",
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-xs font-normal text-muted-foreground",
																		children: ["• MRN: ", pat?.mrn || "—"]
																	})
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xs text-muted-foreground flex flex-wrap gap-2 mt-0.5",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "inline-flex items-center gap-1",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }), pat?.phone || "No phone"]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		"Age: ",
																		calcAge(pat?.date_of_birth, pat?.age),
																		" • Sex: ",
																		pat?.sex || pat?.gender || "—"
																	] }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "font-bold text-primary",
																		children: [
																			payer,
																			pat?.nhis_id ? ` • NHIS: ${pat.nhis_id}` : "",
																			pat?.hmo_name ? ` • ${pat.hmo_name}` : "",
																			pat?.hmo_enrollee_id ? ` • Enrollee: ${pat.hmo_enrollee_id}` : ""
																		]
																	})
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: `mt-3 rounded-xl border-2 px-4 py-3 ${g.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`,
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																		className: "flex items-center gap-1.5 text-sm font-black text-blue-900",
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 text-primary" }), "Doctor's Diagnosis"]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: `mt-1 text-base font-bold leading-snug ${g.diagnosis ? "text-slate-900" : "text-red-700"}`,
																		children: g.diagnosis || "No diagnosis recorded by doctor yet"
																	}),
																	g.diagnosisCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																		variant: "secondary",
																		className: "mt-1 rounded-full",
																		children: g.diagnosisCode
																	}) : null,
																	g.complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																		className: "mt-1 text-xs text-slate-600",
																		children: ["Complaint: ", g.complaint]
																	}) : null
																]
															})
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col items-end gap-1 shrink-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-1 flex-wrap justify-end",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																	className: "rounded-full bg-emerald-600",
																	children: ["✓ Given ", g.given.length]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																	variant: "destructive",
																	className: "rounded-full",
																	children: ["Remaining ", g.remaining.length]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																	variant: "secondary",
																	className: "rounded-full",
																	children: ["Total ", g.items.length]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "w-40 h-2 bg-muted rounded-full overflow-hidden mt-1",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "h-full bg-emerald-500",
																style: { width: `${pct}%` }
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs text-muted-foreground",
															children: [
																pct,
																"% given • ",
																isOpen ? "▲ Collapse" : "▼ Expand"
															]
														}),
														g.totalOwing > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs font-bold text-destructive",
															children: ["Owing ", naira(g.totalOwing)]
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs font-bold text-emerald-600",
															children: "Cleared / Paid"
														})
													]
												})]
											}), isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "px-4 pb-4 space-y-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border bg-amber-50/60 p-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xs font-black uppercase tracking-wider text-amber-800 mb-2",
																children: [
																	"⏳ Remaining — Give, then tap Mark as Given (",
																	g.remaining.length,
																	")"
																]
															}),
															g.remaining.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-sm text-emerald-700 font-bold",
																children: "✓ All given — tap FINISH below."
															}) : null,
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "space-y-2",
																children: g.remaining.map((r) => {
																	const pay = payLabel(r);
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex flex-wrap items-center gap-3 rounded-xl border-2 border-amber-300 bg-white p-3",
																		children: [
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																				type: "button",
																				disabled: tickBusy === r.id,
																				onClick: () => void tickGiven(r),
																				className: "flex items-center gap-2 rounded-xl border-2 border-primary px-3 py-2.5 text-sm font-black text-primary hover:bg-primary hover:text-white cursor-pointer disabled:opacity-50 shrink-0",
																				"aria-label": `Tick ${r.medication} as given`,
																				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "h-5 w-5" }), tickBusy === r.id ? "SAVING..." : "✓ MARK AS GIVEN"]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "min-w-0 flex-1",
																				children: [
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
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
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "text-xs text-muted-foreground",
																						children: [
																							r.dosage,
																							" • ",
																							r.frequency,
																							" • Start: ",
																							r.start_date ? fmtDate(r.start_date) : "—",
																							" • Dr. ",
																							doctorOf(r)
																						]
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "text-xs text-muted-foreground",
																						children: [
																							"From Pharmacy: ",
																							r.pharmacy_vetted_at ? `Vetted ${fmtDate(r.pharmacy_vetted_at)}` : r.dispensed_at ? `Dispensed ${fmtDate(r.dispensed_at)}` : "From Pharmacy",
																							" • Payment: ",
																							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																								variant: pay.tone,
																								className: "rounded-full text-xs",
																								children: pay.text
																							}),
																							owing(r) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																								className: "text-destructive font-bold ml-1",
																								children: ["Owes ", naira(owing(r))]
																							}) : null
																						]
																					})
																				]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																				size: "sm",
																				variant: "outline",
																				className: "rounded-xl shrink-0",
																				onClick: () => setActive(r),
																				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "mr-1 h-4 w-4" }), "Give with notes"]
																			})
																		]
																	}, r.id);
																})
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border bg-emerald-50/60 p-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xs font-black uppercase tracking-wider text-emerald-800 mb-2",
																children: [
																	"✓ Given — Given by Nurse (",
																	g.given.length,
																	")"
																]
															}),
															g.given.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-sm text-muted-foreground",
																children: "Nothing given yet. Give an injection above, then tap Mark as Given."
															}) : null,
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "space-y-2",
																children: g.given.map((r) => {
																	const givenList = dosesByRx[r.id] || [];
																	const last = givenList[0];
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "flex flex-wrap items-center gap-3 rounded-xl border border-emerald-300 bg-white p-3 opacity-90",
																		children: [
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																				className: "flex items-center gap-2 rounded-xl bg-emerald-600 text-white px-3 py-2.5 text-sm font-black shrink-0",
																				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "h-5 w-5" }), "✓ GIVEN"]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "min-w-0 flex-1",
																				children: [
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "font-bold line-through decoration-emerald-600/60",
																						children: [
																							r.medication,
																							" ",
																							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																								variant: "outline",
																								className: "ml-1 rounded-full text-xs",
																								children: ROUTE_LABEL[String(r.route || "").toLowerCase()] ?? r.route ?? "Injection"
																							})
																						]
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "text-xs text-muted-foreground",
																						children: [
																							r.dosage,
																							" • ",
																							r.frequency,
																							" • Dr. ",
																							doctorOf(r)
																						]
																					}),
																					last ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "text-xs font-bold text-emerald-700",
																						children: [
																							"Given by ",
																							last.nurse_name || "Nurse",
																							" • ",
																							fmtDate(last.administered_at),
																							" ",
																							fmtTime(last.administered_at),
																							" • Dose: ",
																							last.dose,
																							last.notes ? ` • ${last.notes}` : ""
																						]
																					}) : null,
																					givenList.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																						className: "text-xs text-muted-foreground",
																						children: [givenList.length, " doses logged for this prescription"]
																					}) : null
																				]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																				type: "button",
																				disabled: tickBusy === r.id,
																				onClick: () => void untickGiven(r),
																				className: "text-xs font-bold text-destructive underline cursor-pointer shrink-0 disabled:opacity-50",
																				children: "Undo (correct a mistake)"
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																				size: "sm",
																				variant: "ghost",
																				className: "rounded-xl shrink-0",
																				onClick: () => setActive(r),
																				children: "+ Another dose"
																			})
																		]
																	}, r.id);
																})
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border-2 border-slate-200 bg-white p-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex flex-wrap gap-4 text-sm",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Total injections:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																			className: "text-base",
																			children: g.items.length
																		})
																	] }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Given:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																			className: "text-base text-emerald-700",
																			children: g.given.length
																		})
																	] }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Remaining:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																			className: "text-base text-amber-700",
																			children: g.remaining.length
																		})
																	] })
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "mt-2 flex flex-wrap gap-4 border-t border-border pt-2 text-sm",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Total due:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: naira(g.totalDue) })
																	] }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Total paid:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																			className: "text-emerald-700",
																			children: naira(g.totalPaid)
																		})
																	] }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-muted-foreground",
																			children: "Total owing:"
																		}),
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																			className: g.totalOwing > 0 ? "text-destructive text-base" : "text-emerald-600 text-base",
																			children: naira(g.totalOwing)
																		})
																	] })
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "mt-2 flex flex-wrap justify-between gap-2 items-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	disabled: finishBusy === g.key,
																	onClick: () => void finishBulk(g),
																	className: "rounded-full font-black px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50",
																	children: finishBusy === g.key ? "FINISHING..." : g.remaining.length === 0 ? "✓ FINISH — All Given →" : `FINISH (${g.given.length}/${g.items.length} Given) →`
																})
															})
														]
													})
												]
											}) : null]
										}, g.key);
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "owing",
								className: "m-0 p-4 space-y-4",
								children: [
									loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-12 text-center text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mx-auto mb-2 h-8 w-8 animate-spin opacity-50" }), "Loading owing list…"]
									}) : null,
									!loading && owingGroups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "py-12 text-center text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "mx-auto mb-2 h-8 w-8 opacity-30" }), q.trim() ? `No owing injections match “${q.trim()}”.` : "Nobody owing."]
									}) : null,
									owingGroups.map((g) => {
										const pat = g.patient;
										const payer = g.items.length ? payerOf(g.items[0]) : "Private";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl border-2 border-destructive/20 bg-white shadow-sm overflow-hidden",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-4 flex flex-wrap justify-between gap-3 items-start",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-start gap-3 min-w-0 flex-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-sm font-bold text-primary-foreground",
															children: initials(pat?.full_name)
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0 flex-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "font-black text-base truncate",
																	children: [
																		pat?.full_name || "Patient",
																		" ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "text-xs font-normal text-muted-foreground",
																			children: ["• MRN: ", pat?.mrn || "—"]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-xs text-muted-foreground flex flex-wrap gap-2 mt-0.5",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "inline-flex items-center gap-1",
																			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }), pat?.phone || "No phone"]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																			"Age: ",
																			calcAge(pat?.date_of_birth, pat?.age),
																			" • Sex: ",
																			pat?.sex || pat?.gender || "—"
																		] }),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "font-bold text-primary",
																			children: [
																				payer,
																				pat?.nhis_id ? ` • NHIS: ${pat.nhis_id}` : "",
																				pat?.hmo_name ? ` • ${pat.hmo_name}` : "",
																				pat?.hmo_enrollee_id ? ` • Enrollee: ${pat.hmo_enrollee_id}` : ""
																			]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-xs text-muted-foreground mt-1",
																	children: [
																		"Payer: ",
																		payer,
																		" • DOB: ",
																		pat?.date_of_birth ? fmtDate(pat.date_of_birth) : "—"
																	]
																})
															]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-col items-end gap-1 shrink-0",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-xs text-muted-foreground",
																children: "Total owing for this patient"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-xl font-black text-destructive",
																children: naira(g.totalOwing)
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-xs text-muted-foreground",
																children: [
																	"Due ",
																	naira(g.totalDue),
																	" • Paid ",
																	naira(g.totalPaid)
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																disabled: cashierBusy === `group-${g.key}`,
																onClick: () => void sendToCashier(g.items, pat, `group-${g.key}`),
																className: "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50",
																children: cashierBusy === `group-${g.key}` ? "Sending…" : "Send to Cashier →"
															})
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "px-4 pb-3",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: `rounded-xl border-2 px-4 py-3 ${g.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "flex items-center gap-1.5 text-sm font-black text-blue-900",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 text-primary" }), "Doctor's Diagnosis — Why this injection is being given"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: `mt-1 text-base font-bold leading-snug ${g.diagnosis ? "text-slate-900" : "text-red-700"}`,
																children: g.diagnosis || "No diagnosis recorded by doctor yet"
															}),
															g.diagnosisCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																variant: "secondary",
																className: "mt-1 rounded-full",
																children: g.diagnosisCode
															}) : null,
															g.complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "mt-1 text-xs text-slate-600",
																children: ["Complaint: ", g.complaint]
															}) : null
														]
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "px-4 pb-4 overflow-x-auto",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
														className: "bg-muted/20",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Diagnosis / Why" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Billed" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Paid" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Owing" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
														]
													}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: g.items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
														className: "hover:bg-destructive/5",
														children: [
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
																	" • ",
																	r.frequency,
																	" • Start: ",
																	r.start_date ? fmtDate(r.start_date) : "—"
																]
															})] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-sm font-semibold",
																	children: (r.diagnosis ?? r.encounter?.diagnosis) || "No diagnosis recorded"
																}),
																r.diagnosis_code ?? r.encounter?.diagnosis_code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																	variant: "secondary",
																	className: "mt-1 rounded-full text-xs",
																	children: r.diagnosis_code ?? r.encounter?.diagnosis_code
																}) : null,
																r.encounter?.chief_complaint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-xs text-muted-foreground mt-1",
																	children: ["Complaint: ", r.encounter.chief_complaint]
																}) : null
															] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: ["Dr. ", doctorOf(r)] }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(r.amount_due_kobo) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: naira(r.amount_paid_kobo) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
																className: "font-bold text-destructive",
																children: naira(owing(r))
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																variant: "destructive",
																className: "rounded-full",
																children: payLabel(r).text
															}) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "sm",
																disabled: cashierBusy === `rx-${r.id}`,
																onClick: () => void sendToCashier([r], pat, `rx-${r.id}`),
																className: "rounded-full whitespace-nowrap disabled:opacity-50",
																children: cashierBusy === `rx-${r.id}` ? "Sending…" : "Send to Cashier →"
															}) })
														]
													}, r.id)) })] })
												})
											]
										}, g.key);
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "history",
								className: "m-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
									className: "bg-muted/20",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Time" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Injection" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dose" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Administered by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prescribed by" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payment" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
									]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [doses.filter(doseMatch).map((d) => {
									const r = rows.find((x) => x.id === d.prescription_id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
										className: "hover:bg-primary/5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "whitespace-nowrap",
												children: fmtDate(d.administered_at)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
												className: "whitespace-nowrap",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 text-muted-foreground" }), fmtTime(d.administered_at)]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
												name: r?.encounter?.patient?.full_name,
												mrn: r?.encounter?.patient?.mrn
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
												r?.medication ?? "Injection",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-muted-foreground block",
													children: (r?.diagnosis ?? r?.encounter?.diagnosis) || "—"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs text-muted-foreground",
													children: ROUTE_LABEL[String(r?.route ?? "").toLowerCase()] ?? "Injection"
												})
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.dose }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-3 w-3 text-primary" }), d.nurse_name ?? "—"]
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: d.prescriber_name ? `Dr. ${d.prescriber_name}` : "—" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r ? owing(r) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-semibold text-destructive",
												children: ["Owes ", naira(owing(r))]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												className: "rounded-full",
												children: payLabel(r).text
											}) : "—" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: r?.injection_status === "completed" ? "default" : "outline",
												className: "rounded-full",
												children: r?.injection_status === "completed" ? "Completed" : "In progress"
											}) })
										]
									}, d.id);
								}), doses.filter(doseMatch).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyRow, {
									cols: 9,
									text: loading ? "Loading doses…" : q.trim() ? `No doses match “${q.trim()}”.` : "No doses logged yet."
								}) : null] })] })
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end px-4 pb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-injections-completed",
							className: "rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow hover:opacity-90",
							children: "View Completed Injections →"
						})
					})]
				})
			]
		}), active && hospitalId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdministerDialog, {
			row: active,
			doctor: doctorOf(active),
			hospitalId,
			given: doses.filter((d) => d.prescription_id === active.id),
			onClose: () => setActive(null),
			onDone: load
		}, active.id) : null]
	});
}
function EmptyRow({ cols, text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
		colSpan: cols,
		className: "py-12 text-center text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "mx-auto mb-2 h-8 w-8 opacity-30" }), text]
	}) });
}
function AdministerDialog({ row, doctor, hospitalId, given, onClose, onDone }) {
	const { user, profile } = useAuth();
	const [dose, setDose] = (0, import_react.useState)(row.dosage ?? "");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [finish, setFinish] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDose(row.dosage ?? "");
		setNotes("");
		setFinish(false);
	}, [row.id]);
	const pay = payLabel(row);
	const nurseName = profile?.full_name ?? user?.email ?? "Nurse";
	async function administer() {
		if (!user) {
			toast.error("You must be signed in to give a dose");
			return;
		}
		if (!dose.trim()) {
			toast.error("Enter the dose given");
			return;
		}
		if (owing(row) > 0 && !confirm(`This patient still owes ${naira(owing(row))}. Give the dose anyway?`)) return;
		setBusy(true);
		const { error } = await insertDose(row, {
			hospital_id: hospitalId,
			dose: dose.trim(),
			administered_by: user.id,
			nurse_name: nurseName,
			prescriber_name: doctor,
			notes: notes.trim() || null
		}, "Given with notes by nurse");
		if (error) {
			setBusy(false);
			toast.error(error.message);
			return;
		}
		if (finish) {
			const { error: e2 } = await supabase.rpc("hms_complete_injection", { _rx_id: row.id });
			if (e2) {
				const { error: updErr } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" }).eq("id", row.id).eq("hospital_id", hospitalId);
				if (updErr) {
					const { error: updErr2 } = await supabase.from("hospital_prescriptions").update({ injection_status: "completed" }).eq("id", row.id);
					if (updErr2) {
						setBusy(false);
						toast.error(updErr2.message);
						return;
					}
				}
			}
		}
		setBusy(false);
		toast.success(finish ? "Dose saved — treatment completed" : "Dose saved — marked as Given by " + nurseName);
		onClose();
		await onDone();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => {
			if (!o) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Syringe, { className: "h-5 w-5 text-primary" }),
						"Administer ",
						row.medication
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted/40 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientCell, {
									name: row.encounter?.patient?.full_name,
									mrn: row.encounter?.patient?.mrn
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground mt-1",
									children: [
										"Phone: ",
										row.encounter?.patient?.phone || "—",
										" • Age: ",
										calcAge(row.encounter?.patient?.date_of_birth, row.encounter?.patient?.age),
										" • Sex: ",
										row.encounter?.patient?.sex || row.encounter?.patient?.gender || "—",
										" • ",
										payerOf(row)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `mt-1 rounded-xl border-2 px-3 py-2 ${row.diagnosis ?? row.encounter?.diagnosis ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-black text-blue-900",
											children: "Doctor's Diagnosis"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: `text-base font-bold ${row.diagnosis ?? row.encounter?.diagnosis ? "text-slate-900" : "text-red-700"}`,
											children: [(row.diagnosis ?? row.encounter?.diagnosis) || "No diagnosis recorded by doctor yet", row.diagnosis_code ?? row.encounter?.diagnosis_code ? ` (${row.diagnosis_code ?? row.encounter?.diagnosis_code})` : ""]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600",
											children: "This diagnosis will be saved with this dose."
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Prescribed:"
									}),
									" ",
									row.dosage
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Route:"
									}),
									" ",
									ROUTE_LABEL[String(row.route || "").toLowerCase()] ?? row.route ?? "Injection"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Frequency:"
									}),
									" ",
									row.frequency
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Doctor:"
									}),
									" Dr. ",
									doctor
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Doses given:"
									}),
									" ",
									given.length
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Payment:"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: pay.tone,
										className: "rounded-full",
										children: pay.text
									})
								] })
							]
						}),
						owing(row) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-lg bg-destructive/10 p-2 text-destructive",
							children: ["Patient owes ", naira(owing(row))]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Administered by ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: nurseName }),
								" · ",
								(/* @__PURE__ */ new Date()).toLocaleString("en-NG")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "dose-given",
								children: "Dose given"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "dose-given",
								value: dose,
								onChange: (e) => setDose(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "dose-notes",
								children: "Notes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "dose-notes",
								rows: 2,
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Injection site, reaction, observations…"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: finish,
								onChange: (e) => setFinish(e.target.checked)
							}), " Last dose — mark regimen completed"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: onClose,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					onClick: administer,
					children: busy ? "Saving…" : "Save dose"
				})] })
			]
		})
	});
}
//#endregion
export { InjectionDesk as component };
