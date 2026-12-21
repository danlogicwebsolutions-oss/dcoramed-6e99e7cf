import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $n as Brain, $t as History, An as ClipboardCheck, D as Stethoscope, Fn as CircleCheckBig, H as Send, Pt as LoaderCircle, S as Trash2, St as MicOff, W as Search, Wn as ChartColumn, at as Plus, d as Users, gt as PackageCheck, in as FlaskConical, kn as ClipboardList, mn as Eye, n as X, on as FileText, ot as Play, q as Scan, st as Pill, xr as Activity, xt as Mic } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { t as HospitalPortalShell } from "./portal-shell-DjLgO9yC.mjs";
import { t as PatientProfilePremium } from "./patient-profile-premium-CdwA9oie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-doctor-dashboard-Bw_bbxd-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MED_TYPE_OPTIONS = [
	["oral", "Oral tablet/capsule"],
	["syrup", "Oral syrup/suspension"],
	["iv", "IV injection"],
	["im", "IM injection"],
	["sc", "Subcutaneous (SC)"],
	["id", "Intradermal (ID)"],
	["infusion", "IV infusion/drip"],
	["sublingual", "Sublingual"],
	["topical", "Topical cream/ointment"],
	["inhalation", "Inhaler/Nebuliser"],
	["eye", "Eye drops"],
	["ear", "Ear drops"],
	["nasal", "Nasal spray/drops"],
	["rectal", "Rectal/Suppository"],
	["vaginal", "Vaginal pessary"],
	["transdermal", "Transdermal patch"]
];
function parseLabReport(result_notes) {
	if (!result_notes) return [];
	const out = [];
	const parts = String(result_notes).split(/=== TEST:\s*/);
	for (const part of parts) {
		if (!part.trim()) continue;
		const end = part.indexOf(" ===");
		if (end === -1) continue;
		const test = part.slice(0, end).trim();
		const paramSec = part.slice(end + 4).split(/REMARKS_SECTION|REMARKS/i);
		const params = (paramSec[0] || "").split("\n").map((l) => l.trim()).filter((l) => l && !/PARAMETER/i.test(l) && l.includes(":")).map((l) => {
			const i = l.indexOf(":");
			return {
				name: l.slice(0, i).trim(),
				value: l.slice(i + 1).trim()
			};
		});
		const remarks = (paramSec[1] || "").replace(/^[:\s]+/, "").trim();
		out.push({
			test,
			params,
			remarks
		});
	}
	return out;
}
var TIME_FREQ_OPTIONS = [
	"OD",
	"BD",
	"TDS",
	"QID",
	"QDS",
	"PRN",
	"STAT",
	"Nocte",
	"Mane"
];
var FREQ_PERIOD_OPTIONS = [
	"Hour",
	"Day",
	"Week"
];
var PRESC_PERIOD_OPTIONS = [
	"1",
	"3",
	"5",
	"7",
	"10",
	"14",
	"21",
	"30",
	"60",
	"90"
];
var QTY_ONCE_OPTIONS = [
	"0.5",
	"1",
	"2",
	"1 tab",
	"2 tabs",
	"5ml",
	"10ml"
];
function DoctorBeautifulDashboard() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id;
	const myStaffId = ctx.staffId || null;
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [reviewQueue, setReviewQueue] = (0, import_react.useState)([]);
	const [pharmacyReview, setPharmacyReview] = (0, import_react.useState)([]);
	const [pharmacyBusy, setPharmacyBusy] = (0, import_react.useState)(null);
	const [search, setSearch] = (0, import_react.useState)("");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [view, setView] = (0, import_react.useState)("queue");
	const [note, setNote] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [savingRx, setSavingRx] = (0, import_react.useState)(false);
	const [icdSearch, setIcdSearch] = (0, import_react.useState)("");
	const [icdResults, setIcdResults] = (0, import_react.useState)([]);
	const [diagnoses, setDiagnoses] = (0, import_react.useState)([]);
	const [drugSearch, setDrugSearch] = (0, import_react.useState)("");
	const [drugResults, setDrugResults] = (0, import_react.useState)([]);
	const [prescriptionRows, setPrescriptionRows] = (0, import_react.useState)([]);
	const [labSearch, setLabSearch] = (0, import_react.useState)("");
	const [labResults, setLabResults] = (0, import_react.useState)([]);
	const [labs, setLabs] = (0, import_react.useState)([]);
	const [scanSearch, setScanSearch] = (0, import_react.useState)("");
	const [scanResults, setScanResults] = (0, import_react.useState)([]);
	const [scans, setScans] = (0, import_react.useState)([]);
	const [procedureSearch, setProcedureSearch] = (0, import_react.useState)("");
	const [procedureResults, setProcedureResults] = (0, import_react.useState)([]);
	const [procedures, setProcedures] = (0, import_react.useState)([]);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [rxSent, setRxSent] = (0, import_react.useState)(false);
	const [fullProfile, setFullProfile] = (0, import_react.useState)(null);
	const [showProfile, setShowProfile] = (0, import_react.useState)(false);
	const hospitalName = fullProfile?.hospital_name || "Dcoramed Hospital";
	const doctorName = fullProfile?.doctor_name || "Doctor";
	(0, import_react.useEffect)(() => {
		if (!selected) {
			setFullProfile(null);
			setShowProfile(false);
		}
	}, [selected]);
	const [analytics, setAnalytics] = (0, import_react.useState)({
		queue: 0,
		todaySeen: 0,
		totalSeen: 0,
		diagnoses: 0,
		prescriptions: 0,
		labs: 0,
		scans: 0,
		procedures: 0,
		privateQueue: 0,
		hmoQueue: 0,
		nhisQueue: 0,
		avgWait: 0,
		topDiagnosis: "-",
		review: 0
	});
	const [icdLoading, setIcdLoading] = (0, import_react.useState)(false);
	const [chiefComplaint, setChiefComplaint] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)("");
	const [severity, setSeverity] = (0, import_react.useState)("Moderate");
	const [onset, setOnset] = (0, import_react.useState)("Acute");
	const [symptoms, setSymptoms] = (0, import_react.useState)([]);
	const [historyText, setHistoryText] = (0, import_react.useState)("");
	const [examText, setExamText] = (0, import_react.useState)("");
	const [addDiagText, setAddDiagText] = (0, import_react.useState)("");
	const [planText, setPlanText] = (0, import_react.useState)("");
	const [followupText, setFollowupText] = (0, import_react.useState)("");
	const toggleSymptom = (s) => {
		setSymptoms((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
	};
	const attachedResults = (0, import_react.useMemo)(() => {
		if (!fullProfile) return {
			labs: [],
			scans: [],
			all: []
		};
		const diag = fullProfile.diagnosticOrders || fullProfile.labs || [];
		const labRes = fullProfile.labResults || [];
		const scanRes = fullProfile.scanResults || [];
		const scanOrd = fullProfile.scanOrders || [];
		const all = [
			...diag,
			...labRes,
			...scanRes,
			...scanOrd
		];
		const labsOnly = all.filter((o) => o.order_kind === "lab" || o.tests || o.lab_name || o.test_name);
		const scansOnly = all.filter((o) => o.order_kind === "scan" || o.scan_type || o.image_url);
		return {
			labs: labsOnly.length ? labsOnly : diag,
			scans: scansOnly,
			all: all.length ? all : diag
		};
	}, [fullProfile]);
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const { data: encounters } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).eq("stage", "doctor").neq("status", "completed").order("created_at", { ascending: true }).limit(100);
			let enriched = [];
			if (encounters?.length) {
				const patientIds = [...new Set(encounters.map((e) => e.hospital_patient_id))].filter(Boolean);
				const encIds = encounters.map((e) => e.id);
				const [patientsRes, vitalsRes] = await Promise.all([supabase.from("hospital_patients").select("*").in("id", patientIds), supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("created_at", { ascending: false })]);
				const byPatient = new Map((patientsRes.data || []).map((p) => [p.id, p]));
				const byEnc = /* @__PURE__ */ new Map();
				(vitalsRes.data || []).forEach((v) => {
					if (!byEnc.has(v.encounter_id)) byEnc.set(v.encounter_id, []);
					byEnc.get(v.encounter_id).push(v);
				});
				enriched = encounters.map((e) => ({
					...e,
					patient: byPatient.get(e.hospital_patient_id),
					vital: (byEnc.get(e.id) || [])[0] || null
				}));
			}
			setQueue(enriched);
			try {
				const { data: reviewEnc } = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result,status.eq.pending_review").order("created_at", { ascending: false }).limit(100);
				let reviewEnriched = [];
				if (reviewEnc?.length) {
					const pIds = [...new Set(reviewEnc.map((e) => e.hospital_patient_id))].filter(Boolean);
					const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
					const byP = new Map((reviewPatients || []).map((p) => [p.id, p]));
					reviewEnriched = reviewEnc.map((e) => ({
						...e,
						patient: byP.get(e.hospital_patient_id)
					}));
				}
				setReviewQueue(reviewEnriched);
			} catch {}
			try {
				const { data: pr } = await supabase.from("hospital_prescriptions").select("*").eq("hospital_id", hospitalId).eq("status", "requires_doctor_review").order("created_at", { ascending: true }).limit(100);
				let prEnriched = pr || [];
				if (prEnriched.length) {
					const pIds = [...new Set(prEnriched.map((x) => x.hospital_patient_id))].filter(Boolean);
					const { data: prPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
					const byP = new Map((prPatients || []).map((x) => [x.id, x]));
					prEnriched = prEnriched.map((x) => ({
						...x,
						patient: byP.get(x.hospital_patient_id)
					}));
				}
				setPharmacyReview(prEnriched);
			} catch {}
			try {
				const [todayEncounters, allDoctorEncounters, diagnosesCount, prescriptionsCount, labsCount] = await Promise.all([
					supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").eq("assigned_doctor_staff_id", myStaffId),
					supabase.from("hospital_encounters").select("id", { count: "exact" }).eq("hospital_id", hospitalId).eq("stage", "doctor").eq("status", "completed"),
					supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"),
					supabase.from("hospital_prescriptions").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00"),
					supabase.from("hospital_diagnostic_orders").select("id, order_kind", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00")
				]);
				const privateQueue = enriched.filter((e) => !e.patient?.hmo_name || e.patient.hmo_name.toLowerCase() === "private").length;
				const nhisQueue = enriched.filter((e) => e.patient?.hmo_name?.toLowerCase().includes("nhis")).length;
				const hmoQueue = enriched.length - privateQueue - nhisQueue;
				const labsToday = labsCount.data?.filter((x) => x.order_kind === "lab").length || 0;
				const scansToday = labsCount.data?.filter((x) => x.order_kind === "scan").length || 0;
				const procToday = labsCount.data?.filter((x) => x.order_kind === "procedure").length || 0;
				let topDiag = "-";
				try {
					const { data: diagData } = await supabase.from("hospital_diagnoses").select("description").eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00").limit(50);
					if (diagData?.length) {
						const counts = {};
						diagData.forEach((d) => {
							const key = d.description || "Unknown";
							counts[key] = (counts[key] || 0) + 1;
						});
						topDiag = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]?.substring(0, 20) || "-";
					}
				} catch {}
				setAnalytics({
					queue: enriched.length,
					todaySeen: todayEncounters.count || 0,
					totalSeen: allDoctorEncounters.count || 0,
					diagnoses: diagnosesCount.count || 0,
					prescriptions: prescriptionsCount.count || 0,
					labs: labsToday,
					scans: scansToday,
					procedures: procToday,
					privateQueue,
					hmoQueue,
					nhisQueue,
					avgWait: enriched.length > 0 ? Math.round(enriched.reduce((acc, e) => acc + (Date.now() - new Date(e.created_at).getTime()) / 6e4, 0) / enriched.length) : 0,
					topDiagnosis: topDiag,
					review: reviewQueue.length
				});
			} catch (e) {
				console.error("analytics error", e);
			}
		} catch (e) {
			toast.error(e.message);
		} finally {
			setLoading(false);
		}
	}, [hospitalId, reviewQueue.length]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const getTariff = () => {
		const pat = selected?.patient || selected || {};
		const rawHmo = pat.hmo_name || pat.hmo || selected?.hmo_name || "";
		const pay = String(pat.payment_type || pat.payer_type || pat.payerType || "").toLowerCase();
		const isNhis = pay === "nhis" || String(rawHmo).toLowerCase().includes("nhis");
		return {
			hmo: isNhis ? "NHIS" : rawHmo,
			isPrivate: pay === "private" || pay === "cash" || pay === "self" || pay === "out-of-pocket",
			isNhis,
			payerType: isNhis ? "nhis" : pay
		};
	};
	const handleOpenPatient = async (item) => {
		if (myStaffId && !item.assigned_doctor_staff_id) {
			await supabase.from("hospital_encounters").update({ assigned_doctor_staff_id: myStaffId }).eq("id", item.id);
			item = {
				...item,
				assigned_doctor_staff_id: myStaffId
			};
		}
		setSelected(item);
		setShowProfile(false);
		setView("consult");
		setRxSent(false);
		setPrescriptionRows([]);
		setLabs([]);
		setScans([]);
		setProcedures([]);
		setDiagnoses([]);
		setNote("");
		setChiefComplaint(item.chief_complaint || "");
		setDuration("");
		setSymptoms([]);
		setHistoryText("");
		setExamText("");
		setAddDiagText("");
		setPlanText("");
		setFollowupText("");
		await loadFullProfile(item.patient, item.id);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleBackToQueue = () => {
		setShowProfile(false);
		setSelected(null);
		setView("queue");
		load();
	};
	const pharmacyAccept = async (rx) => {
		setPharmacyBusy(rx.id);
		try {
			const { error } = await supabase.rpc("doctor_accept_pharmacy_review", { p_rx_id: rx.id });
			if (error) throw error;
			toast.success(`Accepted — ${rx.medication} back to Pharmacy for re-check`);
			await load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setPharmacyBusy(null);
		}
	};
	const pharmacyCancel = async (rx) => {
		if (!confirm(`Cancel ${rx.medication}? Visit will continue without it.`)) return;
		setPharmacyBusy(rx.id);
		try {
			const { error } = await supabase.rpc("doctor_cancel_pharmacy_review", { p_rx_id: rx.id });
			if (error) throw error;
			toast.success(`Cancelled — ${rx.medication}`);
			await load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setPharmacyBusy(null);
		}
	};
	const pharmacyOpenPatient = async (rx) => {
		const enc = queue.find((e) => e.id === rx.encounter_id) || reviewQueue.find((e) => e.id === rx.encounter_id);
		if (enc) {
			await handleOpenPatient(enc);
			return;
		}
		const { data: e2 } = await supabase.from("hospital_encounters").select("*").eq("id", rx.encounter_id).single();
		if (e2) await handleOpenPatient({
			...e2,
			patient: rx.patient
		});
		else toast.error("Encounter not found — use Accept / Cancel here");
	};
	const loadFullProfile = async (patient, encounterId) => {
		try {
			const pid = patient.id;
			const [patientFull, vitals, encounters, pres, notes, admissions] = await Promise.all([
				supabase.from("hospital_patients").select("*").eq("id", pid).single().then((r) => r.data || patient).catch(() => patient),
				supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then((r) => {
					if (r.error) console.error("vitals ERROR:", r.error);
					return r.data || [];
				}),
				supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then((r) => {
					if (r.error) console.error("encounters ERROR:", r.error);
					return r.data || [];
				}),
				supabase.from("hospital_prescriptions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50).then((r) => {
					if (r.error) console.error("prescriptions ERROR:", r.error);
					return r.data || [];
				}),
				supabase.from("hospital_clinical_notes").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(100).then((r) => {
					if (r.error) console.error("notes ERROR:", r.error);
					return r.data || [];
				}),
				supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20).then((r) => {
					if (r.error) console.error("admissions ERROR:", r.error);
					return r.data || [];
				})
			]);
			const encIds = (encounters || []).map((e) => e.id).filter(Boolean);
			let diagnosticOrders = [];
			if (encIds.length) {
				const { data, error } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }).limit(100);
				if (error) console.error("diagnostic_orders ERROR:", error);
				diagnosticOrders = data || [];
			}
			const labResults = diagnosticOrders.filter((d) => d.order_kind === "lab").map((d) => ({
				...d,
				parsed: parseLabReport(d.result_notes)
			}));
			const scanResults = diagnosticOrders.filter((d) => d.order_kind === "scan" || d.order_kind === "radiology" || d.order_kind === "imaging");
			const scanOrders = scanResults;
			const allLabs = diagnosticOrders;
			console.log("DEBUG ATTACHED RESULTS:", {
				pid,
				diagnosticOrders,
				labResults,
				scanResults,
				allLabs
			});
			setFullProfile({
				patient: patientFull,
				vitals,
				encounters,
				prescriptions: pres,
				labs: allLabs,
				diagnosticOrders,
				labResults,
				scanResults,
				scanOrders,
				notes,
				admissions
			});
		} catch (e) {
			console.error("loadFullProfile failed", e);
		}
	};
	const searchICD = async (q) => {
		setIcdSearch(q);
		if (q.length < 1) {
			setIcdResults([]);
			return;
		}
		setIcdLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("who-icd-search", { body: {
				query: q,
				limit: 30
			} });
			if (error) throw error;
			if (data?.results?.length) {
				const mapped = data.results.map((d) => ({
					code: d.code || d.id?.split("/").pop() || "",
					description: (d.title || d.description || "").replace(/<[^>]*>/g, ""),
					source: "WHO ICD-10"
				})).filter((r) => r.code);
				const unique = Array.from(new Map(mapped.map((r) => [r.code, r])).values());
				setIcdResults(unique.slice(0, 30));
			} else setIcdResults([]);
		} catch (e) {
			console.error("WHO ICD search failed:", e);
			toast.error("WHO ICD API failed - check function logs");
			setIcdResults([]);
		} finally {
			setIcdLoading(false);
		}
	};
	const tariffSearch = async (kind, q) => {
		if (!selected || !hospitalId) return [];
		const { hmo, isPrivate } = getTariff();
		const term = q.trim();
		const catPat = {
			drug: [
				"drug",
				"pharm",
				"medic"
			],
			lab: ["lab"],
			scan: [
				"radio",
				"imag",
				"scan",
				"x-ray",
				"xray"
			],
			procedure: ["proced", "surg"]
		};
		let out = [];
		const low = term.toLowerCase();
		if (!isPrivate && hmo) try {
			const key = hmo.replace(/hmo/gi, "").trim() || hmo;
			if (String(selected?.patient?.payment_type || selected?.patient?.payer_type || selected?.payer_type || "").toLowerCase() === "nhis" || String(hmo || "").toLowerCase().includes("nhis") || getTariff().isNhis) {
				let qb = supabase.from("hospital_nhis_price_list").select("code,service_name,category,nhis_price,private_price,is_nhis_covered").eq("hospital_id", hospitalId).eq("requires_approval", false).order("service_name").limit(200);
				if (term) qb = qb.or(`service_name.ilike.%${term}%,code.ilike.%${term}%`);
				const { data, error } = await qb;
				if (error) throw error;
				out = (data || []).filter((d) => catPat[kind].some((x) => String(d.category || "").toLowerCase().includes(x))).slice(0, 60).map((d) => ({
					name: d.service_name,
					code: d.code,
					price: Number(d.is_nhis_covered ? d.nhis_price : d.private_price || 0),
					percentage: d.is_nhis_covered ? 10 : 100,
					source: d.is_nhis_covered ? "NHIS tariff · patient 10%" : "Not NHIS covered · private price",
					hmo: "NHIS"
				}));
				return out;
			} else {
				let qb = supabase.from("hmo_tariffs").select("code,name,category,price,hmo").eq("hospital_id", hospitalId).ilike("hmo", `%${key}%`).order("name").limit(1e3);
				if (term) qb = qb.or(`name.ilike.%${term}%,code.ilike.%${term}%`);
				const { data } = await qb;
				out = (data || []).filter((d) => {
					const c = (d.category || "").toLowerCase();
					return !c || catPat[kind].some((x) => c.includes(x));
				}).slice(0, 60).map((d) => ({
					name: d.name,
					code: d.code,
					price: Number(d.price || 0),
					source: `${d.hmo} tariff`,
					hmo: d.hmo
				}));
			}
		} catch (e) {
			console.error(e);
		}
		if (!isPrivate && hmo && out.length === 0) try {
			const key = hmo.replace(/hmo/gi, "").trim() || hmo;
			const { data: hm } = await supabase.from("hmos").select("id,name").ilike("name", `%${key}%`).limit(5);
			const ids = (hm || []).map((h) => h.id);
			if (ids.length) {
				let qb = supabase.from("hospital_hmo_tariffs").select("item_name,category,amount_kobo").eq("hospital_id", hospitalId).in("hmo_id", ids).order("item_name").limit(200);
				if (term) qb = qb.ilike("item_name", `%${term}%`);
				const { data } = await qb;
				out = (data || []).filter((d) => {
					const c = (d.category || "").toLowerCase();
					return !c || catPat[kind].some((x) => c.includes(x));
				}).slice(0, 40).map((d) => ({
					name: d.item_name,
					code: d.item_name.substring(0, 8).toUpperCase(),
					price: Math.round((d.amount_kobo || 0) / 100),
					source: `${hmo} tariff`,
					hmo
				}));
			}
		} catch (e) {
			console.error(e);
		}
		if (out.length === 0) try {
			if (kind === "drug") {
				let qb = supabase.from("hospital_drugs").select("name,code,strength,form,unit_price_kobo,stock_on_hand").eq("hospital_id", hospitalId).eq("is_active", true).order("name").limit(40);
				if (term) qb = qb.ilike("name", `%${term}%`);
				const { data } = await qb;
				out = (data || []).map((d) => ({
					name: [d.name, d.strength].filter(Boolean).join(" "),
					code: d.code || d.name.substring(0, 6).toUpperCase(),
					price: Math.round((d.unit_price_kobo || 0) / 100),
					source: isPrivate ? "Hospital tariff" : `Hospital list (no ${hmo} price)`
				}));
			} else {
				const cat = {
					lab: "LAB",
					scan: "IMAGING",
					procedure: "PROCEDURE"
				}[kind];
				const { data } = await supabase.from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("category", cat).eq("is_active", true).limit(500);
				out = (data || []).map((d) => ({
					name: d.custom_name || d.master_medical_items?.name || "",
					code: d.custom_code || d.master_medical_items?.code || "",
					price: Number(d.price || 0),
					source: isPrivate ? "Hospital tariff" : `Hospital list (no ${hmo} price)`
				})).filter((d) => d.name && (!low || d.name.toLowerCase().includes(low) || String(d.code).toLowerCase().includes(low))).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 60);
			}
		} catch (e) {
			console.error(e);
		}
		return out;
	};
	const searchDrugs = async (q) => {
		setDrugSearch(q);
		setDrugResults(await tariffSearch("drug", q));
	};
	const searchLabs = async (q) => {
		setLabSearch(q);
		setLabResults(await tariffSearch("lab", q));
	};
	const searchScans = async (q) => {
		setScanSearch(q);
		setScanResults(await tariffSearch("scan", q));
	};
	const searchProcedures = async (q) => {
		setProcedureSearch(q);
		setProcedureResults(await tariffSearch("procedure", q));
	};
	const addPrescriptionRow = (drug) => {
		const newRow = {
			id: Math.random().toString(36).substring(2),
			drug_code: drug.code || drug.name.substring(0, 6).toUpperCase(),
			drug_description: drug.name,
			price: drug.price,
			percentage: drug.percentage ?? 10,
			source: drug.source,
			hmo: drug.hmo || "",
			qty_once: "1",
			time_freq: "BD",
			freq_period: "Day",
			presc_period: "5",
			total_qty: "10",
			remarks: "",
			route: "oral"
		};
		setPrescriptionRows([...prescriptionRows, newRow]);
		setDrugSearch("");
		setDrugResults([]);
		toast.success(`${drug.name} added`);
	};
	const updateRow = (id, field, value) => {
		setPrescriptionRows((rows) => rows.map((r) => {
			if (r.id !== id) return r;
			const updated = {
				...r,
				[field]: value
			};
			if ([
				"qty_once",
				"time_freq",
				"presc_period"
			].includes(field)) {
				const qty = parseFloat(updated.qty_once) || 1;
				const freq = {
					OD: 1,
					BD: 2,
					TDS: 3,
					QID: 4,
					QDS: 4
				}[updated.time_freq] || 2;
				const days = parseInt(updated.presc_period) || 5;
				updated.total_qty = Math.ceil(qty * freq * days).toString();
			}
			return updated;
		}));
	};
	const voiceRef = (0, import_react.useRef)(null);
	const toggleVoice = () => {
		if (listening) {
			try {
				voiceRef.current?.stop();
			} catch {}
			setListening(false);
			return;
		}
		const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
		if (!SR) {
			toast.error("Voice typing needs Chrome / Edge");
			return;
		}
		const rec = new SR();
		rec.continuous = true;
		rec.interimResults = false;
		rec.lang = "en-NG";
		rec.onstart = () => setListening(true);
		rec.onend = () => setListening(false);
		rec.onerror = () => setListening(false);
		rec.onresult = (e) => {
			let txt = "";
			for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) txt += e.results[i][0].transcript + " ";
			txt = txt.trim();
			if (!txt) return;
			setNote((prev) => prev ? prev.endsWith(" ") || prev.endsWith("\n") ? prev + txt : prev + " " + txt : txt);
		};
		voiceRef.current = rec;
		try {
			rec.start();
		} catch {
			setListening(false);
		}
	};
	const runAiSuggest = async () => {
		if (!selected) return;
		setAiLoading(true);
		try {
			const c = ((chiefComplaint || selected.chief_complaint || "") + " " + symptoms.join(" ") + " " + historyText + " " + examText).toLowerCase();
			const temp = Number(selected?.vital?.temperature_c || 0);
			const sys = Number(selected?.vital?.systolic_bp || 0);
			const out = [];
			let drugQ = "";
			let plan = "";
			if (c.includes("fever") || c.includes("chills") || temp >= 37.5) {
				out.push({
					code: "B54",
					description: "Malaria",
					source: "WHO ICD-10"
				});
				drugQ = "artemether";
				plan += "Consider MP test. ";
			}
			if (c.includes("cough") || c.includes("catarrh") || c.includes("sore throat")) {
				out.push({
					code: "J06.9",
					description: "Acute upper respiratory infection",
					source: "WHO ICD-10"
				});
				if (!drugQ) drugQ = "paracetamol";
				plan += "Check chest, consider chest X-ray if persistent. ";
			}
			if (c.includes("headache") || c.includes("dizziness")) {
				out.push({
					code: "R51",
					description: "Headache",
					source: "WHO ICD-10"
				});
				plan += "Check BP + blood sugar. ";
			}
			if (c.includes("abdominal") || c.includes("stomach pain") || c.includes("diarrh") || c.includes("vomit")) {
				out.push({
					code: "A09",
					description: "Infectious gastroenteritis",
					source: "WHO ICD-10"
				});
				if (!drugQ) drugQ = "ORS";
				plan += "Check hydration, stool test if diarrhoea. ";
			}
			if (sys >= 140 || c.includes("hypertension") || c.includes("high bp")) {
				out.push({
					code: "I10",
					description: "Essential hypertension",
					source: "WHO ICD-10"
				});
				if (!drugQ) drugQ = "amlodipine";
			}
			if (c.includes("diabetes") || c.includes("high sugar") || c.includes("polyuria")) {
				out.push({
					code: "E11",
					description: "Type 2 diabetes mellitus",
					source: "WHO ICD-10"
				});
				plan += "Check fasting blood sugar / HbA1c. ";
			}
			if (!out.length) {
				toast.error("AI: add complaint / symptoms first - e.g. fever, cough, headache");
				return;
			}
			setDiagnoses((prev) => {
				const seen = new Set(prev.map((d) => d.code));
				return [...prev, ...out.filter((d) => !seen.has(d.code))];
			});
			if (drugQ) await searchDrugs(drugQ);
			if (plan) setPlanText((prev) => prev ? prev + "\nAI suggestion (review before saving): " + plan : "AI suggestion (review before saving): " + plan);
			toast.success(`AI: ${out.map((d) => d.description).join(", ")} - review + approve before saving`);
		} finally {
			setAiLoading(false);
		}
	};
	const checkStock = async () => {
		if (prescriptionRows.length === 0) return true;
		try {
			for (const row of prescriptionRows) {
				const { data } = await supabase.from("hospital_pharmacy_stock").select("drug_name, quantity_available").ilike("drug_name", `%${row.drug_description.split(" ")[0]}%`).limit(1);
				if (data?.[0] && Number(data[0].quantity_available) < Number(row.total_qty)) {
					toast.error(`NOT AVAILABLE: ${row.drug_description} - Need ${row.total_qty}, Available ${data[0].quantity_available}`, { duration: 6e3 });
					return false;
				}
			}
			return true;
		} catch {
			return true;
		}
	};
	const sendPrescriptionsToPharmacy = async () => {
		if (prescriptionRows.length === 0) {
			toast.error("Add drugs first");
			return;
		}
		setSavingRx(true);
		try {
			if (!await checkStock()) {
				setSavingRx(false);
				return;
			}
			const hmo = selected.patient?.hmo_name || "Private";
			const isPrivate = !hmo || hmo.toLowerCase() === "private";
			const { data: authData } = await supabase.auth.getUser();
			const batch = `RX-${Date.now().toString(36).toUpperCase()}`;
			isPrivate || String(selected?.patient?.payment_type || selected?.patient?.payer_type || selected?.payer_type || "").toLowerCase() === "nhis" || String(hmo || "").toLowerCase().includes("nhis");
			const bulk = prescriptionRows.map((r) => {
				const unitKobo = Math.round((Number(r.price) || 0) * 100);
				const qty = Number(r.total_qty) || 1;
				const isNhis = getTariff().isNhis;
				const copayPct = isNhis ? Number(r.percentage ?? 10) : 0;
				const due = isNhis ? Math.round(unitKobo * qty * (copayPct / 100)) : unitKobo * qty;
				return {
					encounter_id: selected.id,
					hospital_id: hospitalId,
					prescribed_by: authData.user?.id ?? null,
					medication: r.drug_description,
					dosage: r.qty_once,
					frequency: `${r.time_freq} / ${r.freq_period}`,
					duration: `${r.presc_period} days`,
					quantity: qty,
					route: r.route || "oral",
					instructions: r.remarks || null,
					batch_number: batch,
					unit_price_kobo: unitKobo,
					payer_type: getTariff().isNhis ? "nhis" : getTariff().hmo ? "hmo" : "private",
					copay_percent: copayPct,
					amount_due_kobo: due,
					amount_paid_kobo: 0,
					status: "pending_vetting",
					release_status: "awaiting_vetting",
					pharmacy_vetted_at: null
				};
			});
			const { error } = await supabase.from("hospital_prescriptions").insert(bulk);
			if (error) throw error;
			await supabase.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId);
			toast.success(isPrivate ? `✅ ${prescriptionRows.length} drugs sent to Pharmacy for vet & check, then Cashier` : `✅ ${prescriptionRows.length} drugs sent to Pharmacy for vet & check, then NHIS desk, then Cashier`);
			setRxSent(true);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setSavingRx(false);
		}
	};
	const [diagSent, setDiagSent] = (0, import_react.useState)(false);
	const [sendingDiag, setSendingDiag] = (0, import_react.useState)(null);
	const sendDiagnostics = async (kind, items) => {
		if (!selected || items.length === 0) return false;
		const { data: authData } = await supabase.auth.getUser();
		const { error } = await supabase.from("hospital_diagnostic_orders").insert({
			hospital_id: hospitalId,
			encounter_id: selected.id,
			order_kind: kind,
			tests: items.map((i) => i.name),
			status: "requested",
			ordered_by: authData.user?.id ?? null
		});
		if (error) throw error;
		return true;
	};
	const sendLabsNow = async (kind) => {
		const items = kind === "lab" ? [...labs, ...procedures] : scans;
		if (items.length === 0) {
			toast.error(kind === "lab" ? "Add lab tests first" : "Add scans first");
			return;
		}
		setSendingDiag(kind);
		try {
			await sendDiagnostics(kind, items);
			await supabase.from("hospital_encounters").update({ stage: "diagnostics" }).eq("id", selected.id).eq("hospital_id", hospitalId);
			const isPrivate = !selected.patient?.hmo_name || String(selected.patient.hmo_name).toLowerCase() === "private";
			toast.success(`${items.length} ${kind === "lab" ? "lab test(s)" : "scan(s)"} sent — ${isPrivate ? "awaiting payment at billing" : "awaiting NHIS/HMO vetting"} before ${kind === "lab" ? "the lab" : "radiology"}`);
			if (kind === "lab") {
				setLabs([]);
				setProcedures([]);
			} else setScans([]);
			setDiagSent(true);
		} catch (e) {
			toast.error(e.message);
		} finally {
			setSendingDiag(null);
		}
	};
	const finishConsultation = async () => {
		if (!selected) return;
		if (!rxSent && prescriptionRows.length > 0) {
			toast.error("Send prescriptions first");
			return;
		}
		if (diagnoses.length === 0 && !note.trim() && !chiefComplaint.trim()) {
			toast.error("Add diagnosis or notes");
			return;
		}
		setSaving(true);
		try {
			const patient = selected.patient;
			if (labs.length || procedures.length) await sendDiagnostics("lab", [...labs, ...procedures]);
			if (scans.length) await sendDiagnostics("radiology", scans);
			const hasLabServices = diagSent || labs.length > 0 || scans.length > 0 || procedures.length > 0;
			const nextStage = hasLabServices ? "diagnostics" : rxSent ? "pharmacy" : "completed";
			const diagText = diagnoses.map((d) => `${d.code} ${d.description}`).join(", ") + (addDiagText ? ` | Add: ${addDiagText}` : "");
			const fullClinicalNote = `CC: ${chiefComplaint || selected.chief_complaint} | DUR: ${duration} | ONSET: ${onset} | SEV: ${severity} | SYMPT: ${symptoms.join(", ")} | FU: ${followupText} | NOTES: ${note}`.trim();
			const { data: authData } = await supabase.auth.getUser();
			const { error: noteErr } = await supabase.from("hospital_clinical_notes").insert({
				encounter_id: selected.id,
				hospital_id: hospitalId,
				author_user_id: authData.user?.id ?? null,
				presenting_complaint: chiefComplaint || selected.chief_complaint || null,
				history: historyText || null,
				examination_findings: examText || null,
				assessment: fullClinicalNote,
				diagnosis: diagText || null,
				plan: planText || null,
				diagnoses,
				finalized_at: (/* @__PURE__ */ new Date()).toISOString()
			});
			if (noteErr) throw noteErr;
			const upd = {
				stage: nextStage,
				updated_at: (/* @__PURE__ */ new Date()).toISOString(),
				assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null
			};
			if (nextStage === "diagnostics") upd.status = "awaiting_lab_result";
			if (nextStage === "completed") {
				upd.status = "completed";
				upd.closed_at = (/* @__PURE__ */ new Date()).toISOString();
			}
			const { error: encError } = await supabase.from("hospital_encounters").update(upd).eq("id", selected.id).eq("hospital_id", hospitalId);
			if (encError) throw encError;
			toast.success(hasLabServices ? "Consultation saved — tests sent, patient waiting for results" : `Consultation completed: ${patient.full_name}`);
			setSelected(null);
			setView("queue");
			setFullProfile(null);
			setPrescriptionRows([]);
			setLabs([]);
			setScans([]);
			setProcedures([]);
			setDiagnoses([]);
			setNote("");
			setChiefComplaint("");
			setDuration("");
			setSymptoms([]);
			setHistoryText("");
			setExamText("");
			setAddDiagText("");
			setPlanText("");
			setFollowupText("");
			setRxSent(false);
			setDiagSent(false);
			await load();
		} catch (e) {
			console.error(e);
			toast.error(e.message || "Failed to finish consultation");
		} finally {
			setSaving(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Doctor Work Station",
		allowed: ["hospital_admin", "doctor"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex min-h-[50vh] items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
		})
	});
	const filteredQueue = queue.filter((q) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
	const filteredReview = reviewQueue.filter((q) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Doctor Dashboard",
		description: "Clinical consultations and patient care",
		allowed: [
			"hospital_admin",
			"hospital_it",
			"doctor",
			"hospital_doctor"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-[70vh]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#FFFFFF] min-w-0 rounded-[26px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 lg:p-5 space-y-5",
					children: [
						view !== "consult" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-[20px] bg-gradient-to-br from-[#0056D2] via-[#0056D2] to-[#0056D2] p-5 text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col md:flex-row justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-blue-100 text-[11px] font-black uppercase flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4" }), " Doctor Analytics"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
										className: "text-[20px] font-black mt-1 flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-5 h-5 text-yellow-300" }),
											" ",
											view === "review" ? "Waiting for Review" : "Doctor Dashboard"
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: load,
										size: "sm",
										className: "rounded-full bg-white text-[#0056D2] font-black h-9 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-3 h-3 mr-1" }), " Refresh"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 md:grid-cols-4 gap-3 mt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											onClick: () => {
												setView("queue");
												setSelected(null);
											},
											className: "rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-blue-100 font-bold uppercase",
													children: "Live Queue"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-yellow-300" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[32px] font-black mt-1",
												children: analytics.queue
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											onClick: () => {
												setView("review");
												setSelected(null);
											},
											className: "rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-amber-200 font-bold uppercase",
													children: "Waiting Review"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4 text-amber-300" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[32px] font-black mt-1",
												children: reviewQueue.length
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-blue-100 font-bold uppercase",
													children: "Today Seen"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-blue-200" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[32px] font-black mt-1",
												children: analytics.todaySeen
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-blue-100 font-bold uppercase",
													children: "Diagnoses Today"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-cyan-300" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[32px] font-black mt-1",
												children: analytics.diagnoses
											})]
										})
									]
								})]
							})
						}),
						pharmacyReview.length > 0 && view === "queue" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-black text-sm text-amber-900",
										children: [
											"⚠️ Pharmacy Review — ",
											pharmacyReview.length,
											" drug(s) sent back by Pharmacy"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-amber-500 text-white",
										children: pharmacyReview.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-amber-800 mt-1",
									children: "Out of stock / substitute suggested. Accept sends it back to Pharmacy for re-check, Replace opens the patient to prescribe a different drug, Cancel drops it."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 space-y-2",
									children: pharmacyReview.map((rx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[12px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold",
													children: [
														rx.patient?.full_name || "Patient",
														" · ",
														rx.patient?.mrn || "",
														" · ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "uppercase",
															children: rx.payer_type
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: rx.medication }),
													" — ",
													rx.dosage,
													" ",
													rx.frequency,
													" × ",
													rx.quantity
												] }),
												rx.pharmacy_note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-amber-700 italic text-[11px]",
													children: ["Pharmacy: ", rx.pharmacy_note]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1 shrink-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "h-9 px-3 text-xs font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow",
													disabled: pharmacyBusy === rx.id,
													onClick: () => pharmacyAccept(rx),
													children: "✓ Accept → Pharmacy"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow",
													onClick: () => pharmacyOpenPatient(rx),
													children: "✏️ Replace"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "destructive",
													className: "h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow",
													disabled: pharmacyBusy === rx.id,
													onClick: () => pharmacyCancel(rx),
													children: "✕ Cancel"
												})
											]
										})]
									}, rx.id))
								})
							]
						}),
						view === "queue" && !selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-[22px] border-slate-200 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-slate-50 border-b flex flex-row justify-between py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-blue-600" }),
										" Live Queue (",
										filteredQueue.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search...",
										className: "h-8 w-40 rounded-full pl-8 text-xs"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0 max-h-[600px] overflow-auto",
								children: filteredQueue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-16 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-10 h-10 mx-auto text-slate-300 mb-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 font-bold",
										children: "No patients in queue"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: filteredQueue.map((item) => {
										const name = item.patient?.full_name || "Patient";
										const hmo = item.patient?.hmo_name || "Private";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex justify-between items-center hover:bg-[#00A69C]/50 transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3 items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-10 w-10 rounded-xl overflow-hidden bg-[#00A69C] text-white grid place-items-center font-bold text-xs",
													children: name.charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-black",
													children: [
														name,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															className: "text-[9px]",
															children: hmo
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500",
													children: item.chief_complaint || "Consult"
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white text-xs font-black h-9 px-5 shadow",
												onClick: () => handleOpenPatient(item),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 mr-1.5" }), " OPEN"]
											})]
										}, item.id);
									})
								})
							})]
						}),
						(view === "review" || view === "consult") && selected && fullProfile && showProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fixed inset-0 z-50 flex justify-end",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 bg-black/40",
								onClick: () => setShowProfile(false)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-full max-w-[560px] h-full bg-white shadow-2xl overflow-y-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sticky top-0 z-10 bg-white border-b px-3 py-2 flex justify-between items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setShowProfile(false),
										className: "text-xs font-bold bg-slate-100 px-3 py-2 rounded-full",
										children: "← Back to Consultation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setShowProfile(false),
										className: "text-xs font-bold px-3 py-2 rounded-full border",
										children: "✕ Close"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientProfilePremium, {
									patient: {
										...fullProfile,
										...selected,
										full_name: fullProfile?.full_name || selected?.full_name || selected?.name,
										hospital_number: fullProfile?.hospital_number || fullProfile?.hospital_no || selected?.hospital_number,
										phone: fullProfile?.phone || selected?.phone
									},
									hospitalName,
									doctorName,
									onClose: () => {
										setShowProfile(false);
									}
								})]
							})]
						}),
						(view === "review" || view === "consult") && selected && !fullProfile && showProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-4 bg-amber-50 border rounded-xl text-sm font-bold",
							children: "Loading patient profile…"
						}),
						view === "review" && !selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-[22px] border-amber-200 shadow-xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-amber-50 border-b flex flex-row justify-between py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4 text-amber-600" }),
										" Waiting for Review (",
										filteredReview.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full h-8 text-xs",
									onClick: () => setView("queue"),
									children: "Back to Queue"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0 max-h-[600px] overflow-auto",
								children: filteredReview.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-16 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-10 h-10 mx-auto text-amber-300 mb-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-600 font-bold",
										children: "No patients waiting for review"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: filteredReview.map((item) => {
										const name = item.patient?.full_name || "Patient";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex justify-between items-center hover:bg-amber-50/50",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-3 items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs",
													children: name.charAt(0)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-black",
													children: name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500",
													children: item.chief_complaint || "Review"
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													className: "rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow",
													onClick: () => handleOpenPatient(item),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5 mr-1.5" }), " REVIEW"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full text-[11px] h-8 px-4 font-bold",
													onClick: () => window.location.href = `/hospital-patients?patient=${item.hospital_patient_id || item.patient?.id}`,
													children: "👤 View Patient Profile"
												})]
											})]
										}, item.id);
									})
								})
							})]
						}),
						view === "consult" && selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "bg-gradient-to-r from-blue-50 to-blue-50 border-b py-3 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-3 items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-8 px-3 text-xs font-bold mr-1",
											onClick: handleBackToQueue,
											children: "← Go Back"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-14 w-14 rounded-2xl overflow-hidden bg-blue-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow",
											children: selected.patient?.full_name?.charAt(0)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "text-sm font-black",
											children: [
												selected.patient?.full_name,
												" • ",
												getTariff().displayType
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-600 mt-1",
											children: ["Complaint: ", chiefComplaint || selected.chief_complaint || "General"]
										})] })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "rounded-full h-8 px-3 text-xs font-bold border-blue-300",
										onClick: () => setShowProfile(true),
										children: "👤 View Patient Profile"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										className: "rounded-full",
										onClick: handleBackToQueue,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-0 space-y-0",
								children: [
									view === "review" && (attachedResults?.all || []).filter((o) => [
										"completed",
										"ready",
										"reported"
									].includes(String(o.status || "").toLowerCase())).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4 bg-[#F4F7F9] border-b border-[#0056D2]/10",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-[16px] border border-[#0056D2]/15 bg-white shadow-sm overflow-hidden",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-gradient-to-r from-[#0056D2] to-[#0056D2] p-4 text-white flex justify-between items-center",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-8 w-8 rounded-xl bg-white/20 grid place-items-center",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-5 h-5" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[13px] font-black",
															children: "📋 Attached Lab & Scan Results for Final Consultation"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] text-blue-50",
															children: "All sent results automatically linked to reviewed profile"
														})] })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														className: "bg-white text-[#0056D2] font-black text-[11px] rounded-full px-3",
														children: [(attachedResults?.all || []).length, " RESULTS"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "p-4 grid md:grid-cols-2 gap-3 max-h-[320px] overflow-auto",
													children: (attachedResults?.all || []).map((order, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														onClick: () => {
															const u = order.image_url || order.file_url || order.result_url;
															if (u) window.open(u, "_blank");
															else toast.success("Result: " + (typeof order.result === "string" ? order.result : JSON.stringify(order.result || "Ready")));
														},
														className: "rounded-xl border border-slate-200 bg-[#FFFFFF] p-3 shadow-sm hover:shadow-md transition cursor-pointer hover:border-blue-600",
														title: "Click to open result",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between items-start",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: `text-[10px] font-black px-2 py-0.5 rounded-full ${order.order_kind === "scan" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`,
																	children: [
																		order.order_kind === "scan" ? "🩻 SCAN" : "🧪 LAB",
																		" • ",
																		order.status?.toUpperCase()
																	]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-[10px] text-slate-500",
																	children: [
																		new Date(order.created_at).toLocaleDateString(),
																		" ",
																		new Date(order.created_at).toLocaleTimeString()
																	]
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[12px] font-bold text-[#0056D2] mt-2",
																children: order.tests?.join(", ") || order.test_name || "Test"
															}),
															order.result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "mt-2 text-[11px] bg-white border rounded-lg p-2",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-slate-500",
																		children: "Result:"
																	}),
																	" ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-semibold",
																		children: typeof order.result === "string" ? order.result : JSON.stringify(order.result)
																	})
																]
															}),
															order.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-[11px] mt-1 text-slate-600 italic",
																children: order.notes
															}),
															order.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																src: order.image_url,
																alt: "scan",
																className: "mt-2 rounded-lg w-full h-24 object-cover border"
															}),
															order.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "mt-2 flex items-center gap-1 text-[10px] font-bold text-[#0056D2]",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3 h-3" }), " Result Ready for Treatment"]
															})
														]
													}, idx))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-[#0056D2] text-white p-3 flex justify-between items-center text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-medium",
														children: [
															"✅ ",
															(attachedResults?.all || []).filter((o) => [
																"completed",
																"ready",
																"reported"
															].includes(String(o.status || "").toLowerCase())).length,
															" Ready — Click any result to open"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-blue-100 text-[10px]",
														children: "Auto-synced from Lab/Radiology"
													})]
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 flex flex-wrap gap-2 bg-gradient-to-r from-indigo-50 to-blue-50 border-b",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											className: `rounded-full h-9 px-4 text-xs font-black gap-1 shadow ${listening ? "bg-red-600 text-white" : "bg-[#0056D2] hover:bg-[#0056D2] text-white"}`,
											onClick: toggleVoice,
											children: listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "w-3 h-3" }), " Stop"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3 h-3" }), " Voice Fill"] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full h-9 px-4 text-xs font-black gap-1 bg-violet-600 hover:bg-violet-700 text-white shadow",
											disabled: aiLoading,
											onClick: runAiSuggest,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brain, { className: "w-3 h-3" }), " AI Assist"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-2 border-b bg-blue-50/30 border-blue-100",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-[11px] font-black flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4 text-[#0056D2]" }),
													" Diagnosis - WHO ICD-10 (Standard API Only) ",
													icdLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: icdSearch,
													onChange: (e) => searchICD(e.target.value),
													placeholder: "Search WHO ICD-10 Standard - e.g. Typhoid A01.0, Malaria B54, Diabetes E11",
													className: "pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm focus:border-blue-600"
												})]
											}),
											icdResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0",
													children: [
														icdResults.length,
														" WHO results - Standard API ",
														icdLoading ? "(Searching...)" : ""
													]
												}), icdResults.map((icd) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer group",
													onClick: () => {
														if (!diagnoses.find((d) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]);
														setIcdSearch("");
														setIcdResults([]);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-medium",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
																className: "text-[#0056D2]",
																children: icd.code
															}),
															" ",
															icd.description
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600 group-hover:bg-blue-600 group-hover:text-white rounded-full p-0.5" })]
												}, icd.code))]
											}),
											icdSearch.length > 1 && icdResults.length === 0 && !icdLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-500 p-3 border rounded-xl bg-white",
												children: [
													"No WHO results for \"",
													icdSearch,
													"\" - try \"typhoid\", \"malaria\", \"diabetes\", \"hypertension\""
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2 pt-1",
												children: [diagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full",
													children: [
														d.code,
														" ",
														d.description,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "icon",
															variant: "ghost",
															className: "h-4 w-4 rounded-full hover:bg-white/20",
															onClick: () => setDiagnoses(diagnoses.filter((_, idx) => idx !== i)),
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
														})
													]
												}, i)), diagnoses.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] text-slate-500 italic py-1",
													children: "Type to search WHO ICD-10 Standard - e.g. Typhoid will show A01.0 Typhoid fever"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-0 border-y bg-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-[#f8fafc] border-b px-4 py-3 flex justify-between items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-8 w-8 rounded-xl bg-[#00A69C] text-white grid place-items-center shadow",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "w-4 h-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[12px] font-black text-slate-800",
													children: "Clinical Assessment & Patient Complaint"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-slate-500",
													children: "Complete history and physical findings"
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "bg-white border text-slate-600 text-[10px]",
												children: "SOAP NOTE"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 space-y-4",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid md:grid-cols-12 gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "md:col-span-7",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
														className: "text-[10px] font-bold uppercase text-slate-600 flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3 h-3" }), " Chief Complaint *"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														value: chiefComplaint,
														onChange: (e) => setChiefComplaint(e.target.value),
														placeholder: "e.g. Fever, headache and body weakness for 3 days...",
														className: "min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl focus:bg-white"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "md:col-span-5 grid grid-cols-2 gap-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-[10px] font-bold uppercase text-slate-600",
																children: "Duration"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: duration,
																onChange: (e) => setDuration(e.target.value),
																placeholder: "e.g. 3 days",
																className: "h-9 text-xs rounded-lg bg-slate-50"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-[10px] font-bold uppercase text-slate-600",
																children: "Onset"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																value: onset,
																onValueChange: setOnset,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																	className: "h-8 text-xs rounded-lg bg-slate-50",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Acute",
																		children: "Acute"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Chronic",
																		children: "Chronic"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Recurrent",
																		children: "Recurrent"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Sudden",
																		children: "Sudden"
																	})
																] })]
															})
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-[10px] font-bold uppercase text-slate-600",
																children: "Severity"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																value: severity,
																onValueChange: setSeverity,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																	className: "h-9 text-xs rounded-lg bg-slate-50",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Mild",
																		children: "Mild"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Moderate",
																		children: "Moderate"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Severe",
																		children: "Severe"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "Critical",
																		children: "Critical"
																	})
																] })]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-[10px] font-bold uppercase text-slate-600",
																children: "Symptoms"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex flex-wrap gap-1",
																children: [
																	"Fever",
																	"Cough",
																	"Vomiting",
																	"Diarrhea",
																	"Chest pain",
																	"Headache",
																	"Fatigue",
																	"Dizziness"
																].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																	variant: "outline",
																	onClick: () => toggleSymptom(s),
																	className: `text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`,
																	children: [
																		s,
																		" ",
																		symptoms.includes(s) ? "✓" : "+"
																	]
																}, s))
															})
														]
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid md:grid-cols-3 gap-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border p-3 bg-slate-50/50 shadow-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
															className: "text-[10px] font-black uppercase flex items-center gap-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3 h-3 text-blue-600" }), " History & Symptoms"]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															value: historyText,
															onChange: (e) => setHistoryText(e.target.value),
															placeholder: "HPI, PMH, Allergies, Social...",
															className: "min-h-[110px] text-[11px] mt-2 bg-white rounded-lg"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border p-3 bg-white shadow-sm",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
																className: "text-[10px] font-black uppercase flex items-center gap-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-3 h-3 text-blue-600" }), " Physical Examination"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
																value: examText,
																onChange: (e) => setExamText(e.target.value),
																placeholder: "O/E: Chest clear, Abd soft...",
																className: "min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "grid grid-cols-3 gap-1 mt-2",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		placeholder: "BP",
																		className: "h-7 text-[10px]",
																		defaultValue: selected?.vital?.systolic_bp ? `${selected.vital.systolic_bp}/${selected.vital.diastolic_bp}` : ""
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		placeholder: "Temp",
																		className: "h-7 text-[10px]",
																		defaultValue: selected?.vital?.temperature_c || ""
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																		placeholder: "Pulse",
																		className: "h-7 text-[10px]",
																		defaultValue: selected?.vital?.pulse_bpm || ""
																	})
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-xl border border-blue-100 p-3 bg-gradient-to-br from-blue-50 to-blue-50 shadow-sm",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
																className: "text-[10px] font-black uppercase flex items-center gap-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-3 h-3 text-[#0056D2]" }), " Additional Diagnosis"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
																value: addDiagText,
																onChange: (e) => setAddDiagText(e.target.value),
																placeholder: "Additional impression, differential...",
																className: "min-h-[110px] text-[11px] mt-2 bg-white rounded-lg border-blue-100"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "mt-2 flex flex-wrap gap-1",
																children: diagnoses.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																	className: "bg-[#0056D2] text-white text-[8px] rounded-full",
																	children: d.code
																}, i))
															})
														]
													})
												]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-2 border-b",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-[11px] font-black flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-4 h-4" }), " Procedure"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: procedureSearch,
													onChange: (e) => searchProcedures(e.target.value),
													onFocus: () => searchProcedures(procedureSearch),
													placeholder: "Search procedures",
													className: "pl-7 h-8 text-xs rounded-lg bg-white border-blue-200"
												})]
											}),
											procedureResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs",
												children: procedureResults.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => {
														if (!procedures.find((x) => x.name === p.name)) setProcedures([...procedures, p]);
														setProcedureSearch("");
														setProcedureResults([]);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [p.name, " • "] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })]
												}, i))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1",
												children: procedures.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													className: "text-[10px] bg-blue-50 gap-1 pr-1",
													children: [
														p.name,
														"  ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "icon",
															variant: "ghost",
															className: "h-3 w-3",
															onClick: () => setProcedures(procedures.filter((_, idx) => idx !== i)),
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-2 h-2" })
														})
													]
												}, i))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-[#0056D2] text-white px-4 py-2 font-black text-sm flex justify-between items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drugs Prescribed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-white text-[#0056D2] text-[10px]",
													children: [prescriptionRows.length, " drugs"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "p-3 bg-slate-50 border-b flex gap-2 items-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: drugSearch,
														onChange: (e) => searchDrugs(e.target.value),
														onFocus: () => searchDrugs(drugSearch),
														placeholder: getTariff().isPrivate ? "Search drugs" : `Search drugs - ${getTariff().hmo}`,
														className: "pl-7 h-9 text-xs rounded-lg bg-white border-blue-100"
													})]
												})
											}),
											drugResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mx-3 border rounded-xl max-h-[180px] overflow-auto bg-white shadow-xl text-xs",
												children: drugResults.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
													onClick: () => addPrescriptionRow(d),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold",
														children: d.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-slate-500",
														children: [d.code, " • "]
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-blue-600" })]
												}, i))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "overflow-x-auto",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
													className: "w-full text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
														className: "bg-[#EDE7FF] text-[#0056D2] font-bold",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-left border",
																children: "Drug Code"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-left border min-w-[180px]",
																children: "Drug Description"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Type"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Qty Once"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Time Freq"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Freq Period"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Presc Period"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 text-center border",
																children: "Total Qty"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																className: "p-2 border",
																children: "Action"
															})
														] })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: prescriptionRows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														colSpan: 9,
														className: "p-6 text-center text-slate-400 text-xs",
														children: "No drugs yet"
													}) }) : prescriptionRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
														className: "hover:bg-yellow-50/50",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	value: row.drug_code,
																	onChange: (e) => updateRow(row.id, "drug_code", e.target.value),
																	className: "h-7 text-[11px] w-[70px]"
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																className: "p-1 border",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "font-bold text-xs",
																	children: row.drug_description
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "text-[9px] text-slate-500" })]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: row.route,
																	onValueChange: (v) => updateRow(row.id, "route", v),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																		className: "h-7 text-[11px] w-[130px]",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: MED_TYPE_OPTIONS.map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: v,
																		className: "text-[11px]",
																		children: l
																	}, v)) })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: row.qty_once,
																	onValueChange: (v) => updateRow(row.id, "qty_once", v),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																		className: "h-7 text-[11px] w-[70px]",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: QTY_ONCE_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: o,
																		className: "text-[11px]",
																		children: o
																	}, o)) })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: row.time_freq,
																	onValueChange: (v) => updateRow(row.id, "time_freq", v),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																		className: "h-7 text-[11px] w-[70px]",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TIME_FREQ_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: o,
																		className: "text-[11px]",
																		children: o
																	}, o)) })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: row.freq_period,
																	onValueChange: (v) => updateRow(row.id, "freq_period", v),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																		className: "h-7 text-[11px] w-[60px]",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FREQ_PERIOD_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: o,
																		className: "text-[11px]",
																		children: o
																	}, o)) })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center gap-1",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																		value: row.presc_period,
																		onValueChange: (v) => updateRow(row.id, "presc_period", v),
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
																			className: "h-7 text-[11px] w-[60px]",
																			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PRESC_PERIOD_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																			value: o,
																			className: "text-[11px]",
																			children: o
																		}, o)) })]
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[10px]",
																		children: "Day"
																	})]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	value: row.total_qty,
																	onChange: (e) => updateRow(row.id, "total_qty", e.target.value),
																	className: "h-7 text-[11px] w-[50px] font-bold"
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-1 border",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "icon",
																	variant: "ghost",
																	className: "h-6 w-6",
																	onClick: () => setPrescriptionRows(prescriptionRows.filter((r) => r.id !== row.id)),
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3 text-red-500" })
																})
															})
														]
													}, row.id)) })]
												})
											}),
											prescriptionRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-amber-50 border-t flex flex-col md:flex-row gap-2 justify-between items-center",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-bold",
														children: [
															"Selected: ",
															prescriptionRows.length,
															" drugs"
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-slate-600",
														children: ["Patient: ", selected.patient?.full_name]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													disabled: savingRx || rxSent,
													onClick: sendPrescriptionsToPharmacy,
													className: `rounded-full h-9 text-xs font-black px-6 ${rxSent ? "bg-blue-600" : "bg-[#0056D2] hover:bg-[#0056D2]"} text-white`,
													children: savingRx ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }), " Sending..."] }) : rxSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageCheck, { className: "w-4 h-4 mr-2" }), " ✓ Sent"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "w-4 h-4 mr-2" }),
														" Send ",
														prescriptionRows.length,
														" Drugs"
													] })
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid md:grid-cols-2 gap-0 border-t",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 space-y-2 border-r",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													className: "text-xs font-black flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-4 h-4" }), " Lab Tests"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: labSearch,
														onChange: (e) => searchLabs(e.target.value),
														onFocus: () => searchLabs(labSearch),
														placeholder: "Search labs",
														className: "pl-7 h-8 text-xs bg-white rounded-lg"
													})]
												}),
												labResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs",
													children: labResults.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-2 hover:bg-amber-50 flex justify-between border-b cursor-pointer",
														onClick: () => {
															if (!labs.find((x) => x.name === l.name)) setLabs([...labs, l]);
															setLabSearch("");
															setLabResults([]);
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [l.name, " • "] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })]
													}, i))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1",
													children: labs.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														variant: "outline",
														className: "text-[10px] gap-1 pr-1",
														children: [
															l.name,
															"  ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "icon",
																variant: "ghost",
																className: "h-3 w-3",
																onClick: () => setLabs(labs.filter((_, idx) => idx !== i)),
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-2 h-2" })
															})
														]
													}, i))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													disabled: sendingDiag === "lab" || labs.length === 0,
													onClick: () => sendLabsNow("lab"),
													className: "h-7 rounded-full bg-primary text-primary-foreground text-[11px] font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3 h-3 mr-1" }), sendingDiag === "lab" ? "Sending…" : `Send to Lab (${labs.length})`]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													className: "text-xs font-black flex items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scan, { className: "w-4 h-4" }), " Scans & Imaging"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: scanSearch,
														onChange: (e) => searchScans(e.target.value),
														onFocus: () => searchScans(scanSearch),
														placeholder: "Search scans",
														className: "pl-7 h-8 text-xs bg-white rounded-lg"
													})]
												}),
												scanResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "border rounded-lg max-h-[120px] overflow-auto bg-white shadow text-xs",
													children: scanResults.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-2 hover:bg-blue-50 flex justify-between border-b cursor-pointer",
														onClick: () => {
															if (!scans.find((x) => x.name === s.name)) setScans([...scans, s]);
															setScanSearch("");
															setScanResults([]);
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [s.name, " • "] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })]
													}, i))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-wrap gap-1",
													children: scans.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														variant: "outline",
														className: "text-[10px] gap-1 pr-1",
														children: [
															s.name,
															"  ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "icon",
																variant: "ghost",
																className: "h-3 w-3",
																onClick: () => setScans(scans.filter((_, idx) => idx !== i)),
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-2 h-2" })
															})
														]
													}, i))
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													disabled: sendingDiag === "radiology" || scans.length === 0,
													onClick: () => sendLabsNow("radiology"),
													className: "h-7 rounded-full bg-primary text-primary-foreground text-[11px] font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3 h-3 mr-1" }), sendingDiag === "radiology" ? "Sending…" : `Send to Radiology (${scans.length})`]
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 border-t",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-[11px] font-black mb-2 block",
											children: "Clinical Notes - WHO Standard Only"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: note,
											onChange: (e) => setNote(e.target.value),
											placeholder: "Additional clinical notes...",
											className: "min-h-[80px] text-xs"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 bg-slate-50 border-t flex justify-between items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "rounded-full h-9 text-xs",
											onClick: handleBackToQueue,
											children: "Back to Queue"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											disabled: saving,
											onClick: finishConsultation,
											className: "rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white h-9 px-8 text-xs font-black",
											children: saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }), " Saving..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 mr-2" }), " Finish Consultation"] })
										})]
									})
								]
							})]
						})
					]
				})
			})
		})
	});
}
//#endregion
export { DoctorBeautifulDashboard as component, parseLabReport };
