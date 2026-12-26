import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { En as ExternalLink, Fr as Activity, J as Search, K as Send, Ln as Clock, S as TrendingUp, Wt as LoaderCircle, Xn as ChevronLeft, Yn as ChevronRight, _t as Pencil, ar as CalendarDays, bn as FileCheck, ct as Printer, kr as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as labReportError } from "./hospital-lab-report-CB3qJhmF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-radiology-DavMSGTx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BLUE = "#0056D2";
var TEAL = "#00A69C";
function reportSections(report) {
	if (!report) return {
		findings: "",
		impression: "",
		remarks: ""
	};
	const impIndex = report.indexOf("IMPRESSION");
	if (impIndex < 0) return {
		findings: report.trim(),
		impression: "",
		remarks: ""
	};
	let findings = report.slice(0, impIndex);
	findings = findings.split("FINDINGS").join("").trim();
	const recIndex = report.indexOf("RECOMMENDATION");
	if (recIndex < 0) {
		const impression = report.slice(impIndex).split("IMPRESSION").join("").trim();
		return {
			findings,
			impression,
			remarks: ""
		};
	}
	const impression = report.slice(impIndex, recIndex).split("IMPRESSION").join("").trim();
	const remarks = report.slice(recIndex).split("RECOMMENDATION").join("").trim();
	return {
		findings,
		impression,
		remarks
	};
}
function splitTestSections(report) {
	if (!report) return [];
	const text = String(report);
	if (!text.trim()) return [];
	const parts = text.split("=== TEST: ");
	const out = [];
	for (let i = 1; i < parts.length; i++) {
		const part = parts[i] || "";
		const end = part.indexOf(" ===");
		if (end < 0) continue;
		const testName = part.slice(0, end).trim();
		const body = part.slice(end + 4).trim();
		if (testName) out.push({
			testName,
			body
		});
	}
	if (out.length === 0 && text.trim()) out.push({
		testName: "",
		body: text.trim()
	});
	return out;
}
function filterSentSections(report, allowed, exclude) {
	const sections = splitTestSections(report);
	const kept = [];
	for (const s of sections) {
		if (exclude && s.testName === exclude) continue;
		if (s.testName && allowed.length) {
			let ok = false;
			for (const t of allowed) if (s.testName === t || s.testName.indexOf(t) >= 0 || t.indexOf(s.testName) >= 0) ok = true;
			if (!ok) continue;
		}
		if (!s.body || s.body.length < 3) continue;
		kept.push(s);
	}
	const lines = [];
	for (const s of kept) if (s.testName) lines.push("=== TEST: " + s.testName + " ===\n" + s.body);
	else lines.push(s.body);
	return lines.join("\n\n");
}
function onlySentReport(order) {
	if (!order) return "";
	return filterSentSections(order.results || "", order.tests || []);
}
function initials(name) {
	const firstTwo = (name || "R").split(" ").filter(Boolean).slice(0, 2);
	let out = "";
	for (const p of firstTwo) if (p[0]) out += p[0].toUpperCase();
	return out;
}
function normalizeTests(o) {
	const raw = o?.tests ?? o?.test_name ?? o?.test ?? [];
	if (Array.isArray(raw)) return raw.map((t) => String(t ?? "").trim()).filter(Boolean);
	if (typeof raw === "string") {
		const t = raw.trim();
		if (!t) return [];
		if (t.indexOf(",") >= 0) return t.split(",").map((x) => x.trim()).filter(Boolean);
		return [t];
	}
	return [];
}
function resolvePatient(o, patById) {
	const direct = o?.encounter?.patient || o?.patient || null;
	const fallback = patById[o?.encounter?.hospital_patient_id || null] || patById[o?.hospital_patient_id] || patById[o?.patient_id] || null;
	const base = direct && typeof direct === "object" ? { ...direct } : fallback && typeof fallback === "object" ? { ...fallback } : {};
	const name = (base.full_name || base.name || base.patient_name || o?.patient_name || o?.patientName || o?.full_name || o?.name || direct?.full_name || fallback?.full_name || "").toString().trim();
	const mrn = (base.mrn || base.hospital_number || base.hospitalNumber || o?.mrn || o?.hospital_number || fallback?.mrn || "").toString().trim();
	const phone = (base.phone || base.phone_number || o?.phone || fallback?.phone || "").toString().trim();
	const dob = base.date_of_birth || base.dob || o?.date_of_birth || fallback?.date_of_birth || null;
	const gender = base.gender || fallback?.gender || o?.gender || null;
	if (!name && !mrn && !phone) return null;
	return {
		full_name: name,
		mrn,
		phone,
		date_of_birth: dob,
		gender
	};
}
function patientName(o) {
	return (o?.patient?.full_name || o?.patient?.name || o?.patient_name || "").toString().trim() || "Patient";
}
function fmtDateTime(s) {
	if (!s) return "-";
	try {
		return new Date(s).toLocaleString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return "-";
	}
}
function fmtDateOnly(s) {
	if (!s) return "-";
	try {
		return new Date(s).toLocaleDateString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
	} catch {
		return "-";
	}
}
function escapeHtml(s) {
	return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}
function breakLines(s) {
	return s.split("\n").join("<br/>");
}
function HospitalRadiology() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const ha = ctx?.hospital || {};
	const hospitalName = ha?.name || ha?.hospital_name || "Hospital";
	const hospitalAddress = ha?.address || ha?.hospital_address || "";
	const hospitalPhone = ha?.phone || ha?.hospital_phone || ha?.phone_number || "";
	const hospitalEmail = ha?.email || ha?.hospital_email || "";
	const hospitalLogo = ha?.logo_url || ha?.logo || ha?.hospital_logo_url || ha?.logoUrl || "";
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedOrder, setSelectedOrder] = (0, import_react.useState)(null);
	const [editingCompleted, setEditingCompleted] = (0, import_react.useState)(false);
	const [findings, setFindings] = (0, import_react.useState)("");
	const [impression, setImpression] = (0, import_react.useState)("");
	const [recommendations, setRecommendations] = (0, import_react.useState)("");
	const [reportFile, setReportFile] = (0, import_react.useState)(null);
	const [selectedTest, setSelectedTest] = (0, import_react.useState)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [myProfile, setMyProfile] = (0, import_react.useState)(null);
	const [staffNames, setStaffNames] = (0, import_react.useState)({});
	const [staffRoles, setStaffRoles] = (0, import_react.useState)({});
	const [sendHistory, setSendHistory] = (0, import_react.useState)({});
	const [pendingDetail, setPendingDetail] = (0, import_react.useState)(null);
	const [completedDetail, setCompletedDetail] = (0, import_react.useState)(null);
	const [completedDateFilter, setCompletedDateFilter] = (0, import_react.useState)("all");
	const [completedCustomDate, setCompletedCustomDate] = (0, import_react.useState)("");
	const [completedPage, setCompletedPage] = (0, import_react.useState)(1);
	const [pendingPage, setPendingPage] = (0, import_react.useState)(1);
	const PAGE_SIZE = 10;
	function sentTestsOf(order) {
		if (!order || !order.results) return [];
		const sections = splitTestSections(order.results);
		const out = [];
		for (const s of sections) if (s.testName) out.push(s.testName);
		return out;
	}
	const myName = myProfile?.full_name || user?.user_metadata?.full_name || user?.email || "Radiology Staff";
	const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Radiographer";
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		(async () => {
			try {
				const { data } = await supabase.from("profiles").select("id, full_name, role, job_title, department, email").eq("id", user.id).single();
				if (data) setMyProfile(data);
			} catch {}
		})();
	}, [user?.id]);
	const loadSendHistory = (0, import_react.useCallback)(async (list) => {
		if (!hospitalId) return;
		try {
			const res = await supabase.from("hospital_lab_send_history").select("id, order_id, test_name, sent_by_name, sent_by_role, sent_at, remarks").eq("hospital_id", hospitalId).order("sent_at", { ascending: false }).limit(500);
			if (!res.error && res.data) {
				const map = {};
				for (const r of res.data) {
					if (!map[r.order_id]) map[r.order_id] = [];
					map[r.order_id].push({
						id: String(r.id),
						order_id: r.order_id,
						test_name: r.test_name || "Result",
						sent_by_name: r.sent_by_name || "Radiology Staff",
						sent_by_role: r.sent_by_role || "",
						sent_at: r.sent_at,
						remarks: r.remarks || ""
					});
				}
				setSendHistory(map);
			}
		} catch {}
	}, [hospitalId]);
	const loadOrders = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			let rows = [];
			const attempt1 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, date_of_birth, phone))").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
			if (!attempt1.error) rows = attempt1.data ?? [];
			else {
				const attempt2 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
				if (!attempt2.error) rows = attempt2.data ?? [];
				else {
					const attempt3 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, test_name, status, clinical_notes, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
					if (attempt3.error) {
						toast.error("Could not load scans: " + attempt3.error.message);
						setOrders([]);
						return;
					}
					rows = attempt3.data ?? [];
				}
			}
			const needsEnrich = rows.some((o) => !o.encounter?.patient && !o.patient);
			let patById = {};
			let encById = {};
			if (needsEnrich) {
				const encIds = [...new Set(rows.map((o) => o.encounter_id).filter(Boolean))];
				if (encIds.length) {
					const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds);
					(encs ?? []).forEach((e) => {
						encById[e.id] = e;
					});
					const patIds = [.../* @__PURE__ */ new Set([...rows.map((o) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e) => e.hospital_patient_id).filter(Boolean)])];
					if (patIds.length) {
						const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds);
						(pats ?? []).forEach((p) => {
							patById[p.id] = p;
						});
					}
				} else {
					const patIds = [...new Set(rows.map((o) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
					if (patIds.length) {
						const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds);
						(pats ?? []).forEach((p) => {
							patById[p.id] = p;
						});
					}
				}
			}
			const isRad = (o) => {
				const kind = String(o.order_kind || "").toLowerCase().trim();
				if (kind === "radiology" || kind === "imaging" || kind === "scan" || kind === "x-ray" || kind === "xray" || kind === "ultrasound" || kind === "ct" || kind === "mri" || kind === "mammogram") return true;
				if (kind === "lab" || kind === "laboratory" || kind === "pathology" || kind === "blood" || kind === "test") return false;
				const txt = ((Array.isArray(o.tests) ? o.tests.join(" ") : String(o.tests || "")) + " " + String(o.test_name || "") + " " + String(o.service || "")).toLowerCase();
				if (txt.includes("x-ray") || txt.includes("xray") || txt.includes("ultrasound") || txt.includes("scan") || txt.includes("mri") || txt.includes("mammogram") || txt.includes("radiology") || txt.includes("imaging") || txt.includes("ct scan") || txt.includes(" doppler")) return true;
				return false;
			};
			const isAllowed = (o) => {
				const vet = String(o.nhis_vetting_status || "").toLowerCase();
				const st = String(o.status || "").toLowerCase();
				const rel = String(o.release_status || "").toLowerCase();
				const hmo = String(o.hmo_approval_status || "").toLowerCase();
				const pay = String(o.payment_status || "").toLowerCase();
				if (vet === "approved" || st === "approved" || hmo === "approved") return true;
				if (rel === "released" || rel === "vetted") return true;
				if (vet === "rejected") return false;
				if (o.requires_approval === true) return pay === "approved" || pay === "paid";
				if (o.release_status) return false;
				return true;
			};
			for (const o of rows) {
				const eid = o?.encounter?.hospital_patient_id || encById[o?.encounter_id]?.hospital_patient_id || null;
				if (eid && !patById[eid]) {}
			}
			{
				const missingIds = /* @__PURE__ */ new Set();
				for (const o of rows) {
					const pid = o?.encounter?.hospital_patient_id || encById[o?.encounter_id]?.hospital_patient_id || o?.hospital_patient_id || o?.patient_id || null;
					const hasName = o?.encounter?.patient?.full_name || o?.patient?.full_name || pid && patById[pid]?.full_name;
					if (pid && !hasName) missingIds.add(String(pid));
				}
				if (missingIds.size) try {
					const { data: pats2 } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", [...missingIds]);
					(pats2 ?? []).forEach((pp) => {
						patById[pp.id] = pp;
					});
				} catch {}
			}
			const mapped = rows.filter(isRad).filter(isAllowed).map((order) => {
				const encPatId = order.encounter?.hospital_patient_id || encById[order.encounter_id]?.hospital_patient_id || order.hospital_patient_id || order.patient_id || null;
				const tests = normalizeTests(order);
				const patient = resolvePatient(order, patById);
				return {
					...order,
					hospital_patient_id: encPatId,
					patient,
					tests,
					test_name: tests.join(", ") || order.test_name || "",
					results: order.result_notes ?? order.results ?? null,
					result_image_url: order.result_path || order.result_image_url || null
				};
			});
			setOrders(mapped);
			const ids = [...new Set(mapped.map((o) => o.handled_by).filter(Boolean))];
			if (ids.length) try {
				const { data: profs } = await supabase.from("profiles").select("id, full_name, role, job_title").in("id", ids);
				if (profs) {
					const names = {};
					const roles = {};
					for (const p of profs) {
						names[p.id] = p.full_name || "Radiology Staff";
						roles[p.id] = p.role || p.job_title || "";
					}
					setStaffNames((prev) => ({
						...prev,
						...names
					}));
					setStaffRoles((prev) => ({
						...prev,
						...roles
					}));
				}
			} catch {}
			await loadSendHistory(mapped);
			setPendingDetail((prev) => prev ? mapped.find((m) => m.id === prev.id) || prev : null);
			setCompletedDetail((prev) => prev ? mapped.find((m) => m.id === prev.id) || prev : null);
		} catch (e) {
			toast.error("Could not load scans: " + (e?.message || "Unknown error"));
			setOrders([]);
		} finally {
			setLoading(false);
		}
	}, [hospitalId, loadSendHistory]);
	(0, import_react.useEffect)(() => {
		loadOrders();
	}, [loadOrders]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let t = null;
		const reloadSoon = () => {
			if (t) clearTimeout(t);
			t = setTimeout(() => void loadOrders(), 300);
		};
		const ch = supabase.channel("rad-live-" + hospitalId).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders",
			filter: "hospital_id=eq." + hospitalId
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: "hospital_id=eq." + hospitalId
		}, reloadSoon).subscribe();
		const onFocus = () => void loadOrders();
		window.addEventListener("focus", onFocus);
		return () => {
			if (t) clearTimeout(t);
			window.removeEventListener("focus", onFocus);
			supabase.removeChannel(ch);
		};
	}, [hospitalId, loadOrders]);
	function openOrder(order, edit, single) {
		setSelectedTest(single ?? null);
		setSelectedOrder(order);
		setEditingCompleted(edit);
		if (edit && single) {
			const found = splitTestSections(order.results).find((s) => s.testName === single);
			const sec = reportSections(found ? found.body : "");
			setFindings(sec.findings);
			setImpression(sec.impression);
			setRecommendations(sec.remarks);
		} else if (edit) {
			const sec = reportSections(order.results);
			setFindings(sec.findings);
			setImpression(sec.impression);
			setRecommendations(sec.remarks);
		} else {
			setFindings("");
			setImpression("");
			setRecommendations("");
		}
		setReportFile(null);
	}
	function closeEditor() {
		if (uploading) return;
		setSelectedOrder(null);
		setEditingCompleted(false);
	}
	async function handleUploadAndSubmit(e) {
		e.preventDefault();
		if (uploading) return;
		if (!selectedOrder || !hospitalId) return;
		setUploading(true);
		let uploadedUrl = selectedOrder.result_image_url;
		try {
			if (reportFile) {
				const ext = reportFile.name.split(".").pop() || "file";
				const fileName = "rad-" + hospitalId + "/" + selectedOrder.id + "-" + Date.now() + "." + ext;
				const { error: upErr } = await supabase.storage.from("hospital-diagnostics").upload(fileName, reportFile, { upsert: true });
				if (upErr) throw upErr;
				const { data } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
				uploadedUrl = data.publicUrl;
			}
			const thisTest = selectedTest ?? selectedOrder.tests.join(", ");
			const already = editingCompleted ? [] : sentTestsOf(selectedOrder);
			const footer = "\n\nPREPARED AND SENT BY: " + myName + " (" + myRole + ") on " + (/* @__PURE__ */ new Date()).toLocaleString("en-NG");
			const safeFindings = findings.trim() ? findings.trim() : "No findings entered for this scan - see impression.";
			const safeImpression = impression.trim() ? impression.trim() : "No impression entered.";
			const thisSection = "=== TEST: " + thisTest + " ===\nFINDINGS\n" + safeFindings + "\n\nIMPRESSION\n" + safeImpression + "\n\nRECOMMENDATION\n" + recommendations.trim() + footer;
			const cleaned = filterSentSections((selectedOrder.results ?? "").trim(), selectedOrder.tests, thisTest);
			let report = thisSection;
			if (editingCompleted && !selectedTest) report = thisSection;
			else if (cleaned) report = cleaned + "\n\n" + thisSection;
			const sentAfter = Array.from(/* @__PURE__ */ new Set([...already, thisTest]));
			const allSent = editingCompleted || selectedOrder.tests.every((tt) => sentAfter.includes(tt));
			const base = {
				status: allSent ? "completed" : "in_progress",
				result_notes: report,
				result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
				handled_by: user?.id ?? null
			};
			let updErr = null;
			const t1 = await supabase.from("hospital_diagnostic_orders").update({
				...base,
				result_path: uploadedUrl,
				result_image_url: uploadedUrl,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
			if (t1.error) {
				const m = String(t1.error.message || "").toLowerCase();
				if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) updErr = (await supabase.from("hospital_diagnostic_orders").update({ ...base }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single()).error;
				else updErr = t1.error;
			}
			if (updErr) {
				const dm = String(updErr?.message || "").toLowerCase();
				if (dm.includes("one_open_visit_per_patient") || dm.includes("duplicate key")) {
					toast.success("Result already sent - Doctor already has this patient open. No need to send again.");
					setSelectedOrder(null);
					setEditingCompleted(false);
					await loadOrders();
					return;
				}
				throw updErr;
			}
			try {
				await supabase.from("hospital_lab_send_history").insert({
					hospital_id: hospitalId,
					order_id: selectedOrder.id,
					encounter_id: selectedOrder.encounter_id,
					hospital_patient_id: selectedOrder.hospital_patient_id,
					test_name: thisTest,
					sent_by_name: myName,
					sent_by_role: myRole,
					sent_by_id: user?.id ?? null,
					sent_at: (/* @__PURE__ */ new Date()).toISOString(),
					remarks: recommendations.trim() || null
				});
			} catch {}
			const rec = {
				id: "local-" + Date.now(),
				order_id: selectedOrder.id,
				test_name: thisTest,
				sent_by_name: myName,
				sent_by_role: myRole,
				sent_at: (/* @__PURE__ */ new Date()).toISOString(),
				remarks: recommendations.trim()
			};
			setSendHistory((prev) => ({
				...prev,
				[selectedOrder.id]: [rec, ...prev[selectedOrder.id] || []]
			}));
			if (allSent && selectedOrder.encounter_id) {
				const { error: encErr } = await supabase.from("hospital_encounters").update({
					stage: "review",
					status: "waiting_for_review"
				}).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
				if (encErr) {
					const em = String(encErr.message || "").toLowerCase();
					if (!(em.includes("one_open_visit_per_patient") || em.includes("duplicate key"))) toast.error("Result saved but encounter not moved to review: " + encErr.message);
				}
			}
			if (allSent) toast.success(editingCompleted ? "Corrected report saved and RE-SENT TO DOCTOR." : "Result SENT TO DOCTOR - order completed, doctor can now review.");
			else toast.success("Result for " + thisTest + " SENT TO DOCTOR (" + sentAfter.length + "/" + selectedOrder.tests.length + "). " + (selectedOrder.tests.length - sentAfter.length) + " scan(s) remaining.");
			setSelectedOrder(null);
			setEditingCompleted(false);
			await loadOrders();
		} catch (err) {
			const em = String(err?.message || err || "").toLowerCase();
			if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
				toast.success("Result already sent - Doctor already has this patient open.");
				setSelectedOrder(null);
				setEditingCompleted(false);
				await loadOrders();
			} else toast.error(labReportError(err));
		} finally {
			setUploading(false);
		}
	}
	function preparerNameFor(o) {
		const h = sendHistory[o.id];
		if (h && h.length) return h[0].sent_by_name + (h[0].sent_by_role ? " (" + h[0].sent_by_role + ")" : "");
		if (o.handled_by && staffNames[o.handled_by]) return staffNames[o.handled_by] + (staffRoles[o.handled_by] ? " (" + staffRoles[o.handled_by] + ")" : "");
		if (o.handled_by === user?.id) return myName + " (" + myRole + ")";
		return "Radiology Staff";
	}
	function printOrder(order) {
		const sentOnly = onlySentReport(order);
		const sec = reportSections(sentOnly);
		const hist = sendHistory[order.id] || [];
		const prep = preparerNameFor(order);
		const logoHtml = hospitalLogo ? "<img src=\"" + hospitalLogo + "\" style=\"height:64px;width:64px;object-fit:contain;border-radius:8px;\" />" : "<div style=\"width:64px;height:64px;background:#0056D2;color:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;\">H</div>";
		let histHtml = "";
		if (hist.length) for (const h of hist) histHtml += "<tr><td style='padding:6px;border:1px solid #ddd;'>" + h.test_name + "</td><td style='padding:6px;border:1px solid #ddd;'>" + h.sent_by_name + (h.sent_by_role ? " (" + h.sent_by_role + ")" : "") + "</td><td style='padding:6px;border:1px solid #ddd;'>" + fmtDateTime(h.sent_at) + "</td></tr>";
		else histHtml = "<tr><td colspan='3' style='padding:8px;border:1px solid #ddd;'>" + prep + " - " + fmtDateTime(order.result_uploaded_at || order.created_at) + "</td></tr>";
		const lines = [];
		lines.push("<!DOCTYPE html><html><head><title>Scan Result - " + (order.patient?.full_name || "Patient") + "</title>");
		lines.push("<style>body{font-family:Arial,sans-serif;padding:24px;color:#111} .head{display:flex;gap:16px;align-items:center;border-bottom:4px solid #0056D2;padding-bottom:12px} .blue{color:#0056D2} table{width:100%;border-collapse:collapse;margin-top:12px} th{background:#0056D2;color:#fff;padding:8px;text-align:left} td{padding:6px;border:1px solid #ddd} .box{border:2px solid #0056D2;border-radius:12px;padding:14px;margin-top:12px} .footer{margin-top:24px;display:flex;justify-content:space-between;border-top:2px solid #0056D2;padding-top:12px} @media print{.noprint{display:none}}</style></head><body>");
		lines.push("<button class='noprint' onclick='window.print()' style='background:#0056D2;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-weight:900;cursor:pointer;'>Print / Save PDF</button>");
		lines.push("<div class='head'>" + logoHtml + "<div><h1 style='margin:0;font-size:26px;'>" + hospitalName + "</h1>");
		lines.push("<p style='margin:2px 0;color:#444;'>" + hospitalAddress + (hospitalPhone ? " - Tel: " + hospitalPhone : "") + (hospitalEmail ? " - " + hospitalEmail : "") + "</p>");
		lines.push("<p style='margin:2px 0;font-weight:900;color:#0056D2;'>IMAGING AND SCAN RESULT</p></div></div>");
		lines.push("<div class='box'><b>Patient:</b> " + (order.patient?.full_name || "-") + " | <b>MRN:</b> " + (order.patient?.mrn || "-") + " | <b>Phone:</b> " + (order.patient?.phone || "-") + " | <b>DOB:</b> " + fmtDateOnly(order.patient?.date_of_birth) + "<br/><b>Scans:</b> " + (order.tests || []).join(", ") + "<br/><b>Requested:</b> " + fmtDateTime(order.created_at) + " | <b>Reported:</b> " + fmtDateTime(order.result_uploaded_at || order.created_at) + "<br/><b>Clinical notes:</b> " + (order.clinical_notes || "-") + "</div>");
		lines.push("<h3 class='blue'>FINDINGS - SENT RESULT ONLY</h3>");
		lines.push("<pre style='white-space:pre-wrap;background:#F0F7FF;border:1px solid #BFD9FF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;'>" + escapeHtml(sec.findings || sentOnly || "No findings recorded") + "</pre>");
		lines.push("<h3 class='blue'>IMPRESSION</h3><div style='background:#FFFDF0;border:1px solid #F5D67A;border-radius:10px;padding:14px;'>" + breakLines(escapeHtml(sec.impression || "No impression")) + "</div>");
		lines.push("<h3 class='blue'>RECOMMENDATION</h3><div style='background:#F0FFF4;border:1px solid #A7F3D0;border-radius:10px;padding:14px;'>" + breakLines(escapeHtml(sec.remarks || "No recommendation")) + "</div>");
		if (order.result_image_url) lines.push("<p><a href='" + order.result_image_url + "' target='_blank'>View attached scan</a></p>");
		lines.push("<h3 class='blue'>SEND HISTORY - WHO PREPARED / SENT THIS RESULT</h3><table><tr><th>Scan</th><th>Prepared and Sent By (Staff Profile Name)</th><th>Date / Time Sent</th></tr>" + histHtml + "</table>");
		lines.push("<div class='footer'><div><b>Prepared / Worked on scan by:</b><br/><span style='font-size:18px;font-weight:900;'>" + prep + "</span><br/><span style='color:#555;'>Radiographer / Radiologist</span><br/><br/>Signature: ___________________</div><div><b>Hospital:</b><br/>" + hospitalName + "<br/>" + hospitalAddress + "<br/>" + (hospitalPhone || "") + "</div></div>");
		lines.push("<p style='text-align:center;color:#777;font-size:12px;margin-top:16px;'>This result was generated from " + hospitalName + " Imaging. Verify with hospital stamp.</p></body></html>");
		const html = lines.join("");
		const w = window.open("", "_blank");
		if (!w) {
			toast.error("Popup blocked - allow popups to print");
			return;
		}
		w.document.write(html);
		w.document.close();
		w.focus();
	}
	const pendingOrders = orders.filter((o) => o.status !== "completed");
	const completedOrders = orders.filter((o) => o.status === "completed");
	const pendingSent = pendingDetail ? sentTestsOf(pendingDetail) : [];
	const completedSentOnly = completedDetail ? onlySentReport(completedDetail) : "";
	const completedSections = reportSections(completedSentOnly);
	const pendingSentOnly = pendingDetail ? onlySentReport(pendingDetail) : "";
	function filteredBySearch(list) {
		const term = query.trim().toLowerCase();
		if (!term) return list;
		return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
	}
	const completedFiltered = (0, import_react.useMemo)(() => {
		let list = filteredBySearch(completedOrders);
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		const yest = new Date(today);
		yest.setDate(yest.getDate() - 1);
		const d7 = new Date(today);
		d7.setDate(d7.getDate() - 7);
		const d30 = new Date(today);
		d30.setDate(d30.getDate() - 30);
		if (completedDateFilter === "today") list = list.filter((o) => new Date(o.created_at) >= today);
		else if (completedDateFilter === "yesterday") list = list.filter((o) => {
			const d = new Date(o.created_at);
			return d >= yest && d < today;
		});
		else if (completedDateFilter === "7days") list = list.filter((o) => new Date(o.created_at) >= d7);
		else if (completedDateFilter === "30days") list = list.filter((o) => new Date(o.created_at) >= d30);
		else if (completedDateFilter === "custom" && completedCustomDate) list = list.filter((o) => String(o.created_at || "").slice(0, 10) === completedCustomDate);
		return list;
	}, [
		completedOrders,
		query,
		completedDateFilter,
		completedCustomDate
	]);
	const pendingFiltered = (0, import_react.useMemo)(() => filteredBySearch(pendingOrders), [pendingOrders, query]);
	const completedTotalPages = Math.max(1, Math.ceil(completedFiltered.length / PAGE_SIZE));
	const completedSafePage = Math.min(completedPage, completedTotalPages);
	const completedPageItems = completedFiltered.slice((completedSafePage - 1) * PAGE_SIZE, completedSafePage * PAGE_SIZE);
	const pendingTotalPages = Math.max(1, Math.ceil(pendingFiltered.length / PAGE_SIZE));
	const pendingSafePage = Math.min(pendingPage, pendingTotalPages);
	const pendingPageItems = pendingFiltered.slice((pendingSafePage - 1) * PAGE_SIZE, pendingSafePage * PAGE_SIZE);
	(0, import_react.useEffect)(() => {
		setCompletedPage(1);
	}, [
		query,
		completedDateFilter,
		completedCustomDate
	]);
	(0, import_react.useEffect)(() => {
		setPendingPage(1);
	}, [query]);
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const todayOrders = (0, import_react.useMemo)(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
	const inProgress = (0, import_react.useMemo)(() => orders.filter((o) => o.status === "in_progress"), [orders]);
	const trend = (0, import_react.useMemo)(() => {
		const out = [];
		for (let i = 6; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date();
			d.setDate(d.getDate() - i);
			const key = d.toISOString().slice(0, 10);
			const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key);
			out.push({
				label: d.toLocaleDateString("en-NG", { weekday: "short" }),
				total: day.length,
				completed: day.filter((x) => x.status === "completed").length
			});
		}
		return out;
	}, [orders]);
	const maxTrend = Math.max(1, ...trend.map((t) => t.total));
	const byTest = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const o of orders) for (const t of o.tests) m.set(t, (m.get(t) || 0) + 1);
		const total = Math.max(1, [...m.values()].reduce((a, b) => a + b, 0));
		return [...m.entries()].map(([name, count]) => ({
			name,
			count,
			pct: Math.round(count / total * 100)
		})).sort((a, b) => b.count - a.count).slice(0, 5);
	}, [orders]);
	const completionPct = orders.length ? Math.round(completedOrders.length / orders.length * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Radiology",
		description: "Pending and completed scans.",
		allowed: [
			"lab_scientist",
			"hospital_admin",
			"doctor",
			"nurse"
		],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6 bg-gradient-to-br from-[#EEF4FF] via-[#FDF4FF] to-[#E6FFFB] rounded-[28px] p-4 sm:p-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: tab,
					onValueChange: (v) => {
						setTab(v);
						setPendingDetail(null);
						setCompletedDetail(null);
					},
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col justify-between gap-3 sm:flex-row sm:items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "h-auto rounded-2xl border bg-white p-1.5 flex flex-wrap shadow-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "dashboard",
										className: "rounded-xl cursor-pointer",
										children: "Dashboard"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "pending",
										className: "rounded-xl cursor-pointer",
										children: [
											"Pending (",
											pendingOrders.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "completed",
										className: "rounded-xl cursor-pointer",
										children: [
											"Completed (",
											completedOrders.length,
											")"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 w-full sm:w-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1 sm:w-64",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: query,
										onChange: (e) => setQuery(e.target.value),
										placeholder: "Search patient, MRN, or scan",
										className: "rounded-xl bg-white pl-9"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => void loadOrders(),
									variant: "outline",
									className: "rounded-xl bg-white font-black text-xs gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), " Refresh"]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "dashboard",
							className: "mt-0 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Scans Today",
											value: todayOrders.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-6 w-6" }),
											tone: "blue",
											hint: "Open pending queue",
											onClick: () => setTab("pending")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Pending scans",
											value: pendingOrders.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-6 w-6" }),
											tone: "amber",
											hint: "Open pending queue",
											onClick: () => setTab("pending")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "In Progress",
											value: inProgress.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-6 w-6" }),
											tone: "violet",
											hint: "Open pending queue",
											onClick: () => setTab("pending")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Completed reports",
											value: completedOrders.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck, { className: "h-6 w-6" }),
											tone: "teal",
											hint: "Open completed",
											onClick: () => setTab("completed")
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "rounded-3xl border-0 bg-white shadow-lg overflow-hidden cursor-pointer",
										onClick: () => setTab("pending"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white px-5 py-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
												className: "text-sm font-black flex gap-2 items-center text-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4" }), " Throughput - Last 7 Days"]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "pt-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-end gap-2",
												children: trend.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 flex flex-col items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold",
															children: [
																t.completed,
																"/",
																t.total
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "w-full rounded-t-lg",
															style: {
																height: Math.max(8, t.total / maxTrend * 90) + "px",
																background: t.completed === t.total && t.total > 0 ? TEAL : BLUE,
																opacity: t.total === 0 ? .25 : 1
															}
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-500",
															children: t.label
														})
													]
												}, t.label))
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "rounded-3xl border-0 bg-white shadow-lg overflow-hidden cursor-pointer",
										onClick: () => setTab("pending"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "bg-gradient-to-r from-[#6D28D9] to-[#EC4899] text-white px-5 py-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-sm font-black text-white",
												children: "Scan Volume by Scan"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "space-y-2 pt-4",
											children: [
												byTest.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-gray-500",
													children: "No scans yet."
												}),
												byTest.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate mr-2",
														children: d.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
														d.count,
														" - ",
														d.pct,
														"%"
													] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full rounded-full",
														style: {
															width: d.pct + "%",
															background: BLUE
														}
													})
												})] }, d.name)),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-xs font-bold border-t pt-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Completion Rate" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [completionPct, "%"] })]
												})
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-3xl border-2 border-slate-300 bg-white shadow-lg overflow-hidden",
									style: { background: "#FFFFFF" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "px-5 py-4",
										style: { background: "#F97316" },
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
											className: "text-sm font-black",
											style: { color: "#FFFFFF" },
											children: "Recent Pending"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-2 pt-4",
										children: [
											pendingOrders.slice(0, 5).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3",
												children: "Nothing pending. All reports sent."
											}),
											pendingOrders.slice(0, 5).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => {
													setPendingDetail(o);
													setTab("pending");
												},
												type: "button",
												style: {
													background: "#FFFFFF",
													color: "#0F172A"
												},
												className: "w-full text-left flex items-center gap-3 border-2 border-slate-300 rounded-2xl p-3 bg-white hover:border-[#0056D2] shadow-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-11 w-11 rounded-full text-white grid place-items-center font-black shrink-0 text-sm",
														style: { background: "#0056D2" },
														children: initials(o.patient?.full_name)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex-1 min-w-0",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "block text-[16px] leading-snug font-black break-words",
																style: { color: "#0F172A" },
																children: patientName(o)
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block text-xs font-semibold truncate mt-0.5",
																style: { color: "#334155" },
																children: ["MRN: ", o.patient?.mrn || "-"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block text-xs truncate",
																style: { color: "#475569" },
																children: [
																	(o.tests || []).join(", "),
																	" - ",
																	fmtDateTime(o.created_at)
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "shrink-0 text-xs font-black px-4 py-2 rounded-full",
														style: {
															background: "#0056D2",
															color: "#FFFFFF"
														},
														children: "OPEN"
													})
												]
											}, o.id)),
											pendingOrders.length > 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												size: "sm",
												variant: "outline",
												className: "w-full rounded-full font-bold cursor-pointer",
												onClick: () => setTab("pending"),
												children: [
													"View all ",
													pendingOrders.length,
													" pending"
												]
											}) : null
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "pending",
							className: "mt-0",
							children: pendingDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-3xl border-0 bg-white shadow-lg overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-r from-[#0056D2] to-[#6D28D9] text-white px-5 py-4 flex flex-wrap justify-between gap-3 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											onClick: () => setPendingDetail(null),
											className: "rounded-full h-9 text-xs font-black gap-1 bg-white text-[#0056D2] border-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Back to Pending Names"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-lg font-black mt-3",
											children: [patientName(pendingDetail), " - Patient Request Only"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-white/85 mt-0.5",
											children: [
												"MRN: ",
												pendingDetail.patient?.mrn || "-",
												" - Phone: ",
												pendingDetail.patient?.phone || "-",
												" - DOB: ",
												fmtDateOnly(pendingDetail.patient?.date_of_birth),
												" - Requested: ",
												fmtDateTime(pendingDetail.created_at)
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-white text-[#0056D2] font-black rounded-full",
										children: pendingDetail.status.replaceAll("_", " ")
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-4 pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-black",
													style: { color: BLUE },
													children: "Scans for this patient only:"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm mt-1",
													children: pendingDetail.tests.join(", ") || "No scans listed"
												}),
												pendingDetail.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm text-slate-600 mt-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Doctor notes:" }),
														" ",
														pendingDetail.clinical_notes
													]
												}) : null
											]
										}),
										pendingDetail.tests.map((testName) => {
											const isSent = pendingSent.includes(testName);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-100 p-4 bg-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black text-sm",
													children: testName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-slate-500",
													children: isSent ? "Already sent to doctor" : "Not sent yet - enter report for this scan only"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [isSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "bg-blue-50 text-[#0056D2] font-black rounded-full",
														children: "Sent"
													}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														type: "button",
														disabled: isSent,
														onClick: () => openOrder(pendingDetail, false, testName),
														className: "gap-2 rounded-full font-black cursor-pointer disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm shadow-md whitespace-nowrap",
														style: {
															background: isSent ? "#94A3B8" : "#0056D2",
															color: "#FFFFFF"
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), isSent ? "SENT" : "ISSUE REPORT"]
													})]
												})]
											}, testName);
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500",
											children: "Only the scan you send is saved. Unsent scans are not saved."
										}),
										pendingDetail.results ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-black mb-2",
											children: "Already sent result (sent only):"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
											className: "whitespace-pre-wrap rounded-2xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700 max-h-[220px] overflow-y-auto",
											children: pendingSentOnly || "-"
										})] }) : null
									]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center mb-3 flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold",
										children: [
											"Pending - Page ",
											pendingSafePage,
											" of ",
											pendingTotalPages,
											" - ",
											pendingFiltered.length,
											" order(s)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: pendingSafePage <= 1,
											onClick: () => setPendingPage((p) => Math.max(1, p - 1)),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Prev"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: pendingSafePage >= pendingTotalPages,
											onClick: () => setPendingPage((p) => Math.min(pendingTotalPages, p + 1)),
											children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
										})]
									})]
								}),
								loading && !pendingPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-8 text-center text-sm text-muted-foreground",
									children: "Loading scans…"
								}) }) : null,
								!loading && !pendingPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-10 text-center text-sm text-muted-foreground",
									children: "No pending scans found."
								}) }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: pendingPageItems.map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setPendingDetail(order),
										type: "button",
										style: {
											background: "#FFFFFF",
											color: "#0F172A"
										},
										className: "w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl border-2 border-slate-300 bg-white hover:border-[#0056D2] shadow-sm transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-11 w-11 shrink-0 rounded-full text-white grid place-items-center font-black",
												style: { background: "#0056D2" },
												children: initials(order.patient?.full_name)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black text-[16px] leading-snug break-words",
														style: { color: "#0F172A" },
														children: patientName(order)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs font-semibold truncate",
														style: { color: "#334155" },
														children: ["MRN: ", order.patient?.mrn || "-"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs truncate",
														style: { color: "#475569" },
														children: [
															order.tests.join(", "),
															" - ",
															fmtDateTime(order.created_at)
														]
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col items-end gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-black px-2.5 py-1 rounded-full",
												style: {
													background: "#FEF3C7",
													color: "#92400E"
												},
												children: order.status.replaceAll("_", " ").toUpperCase()
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center justify-center text-xs font-black px-4 py-2.5 rounded-full shadow-sm",
												style: {
													background: "#0056D2",
													color: "#FFFFFF"
												},
												children: "OPEN"
											})]
										})]
									}, order.id))
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "completed",
							className: "mt-0",
							children: completedDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-3xl border-0 bg-white shadow-lg overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-4 flex flex-wrap justify-between gap-3 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											onClick: () => setCompletedDetail(null),
											className: "rounded-full h-9 text-xs font-black gap-1 bg-white text-emerald-700 border-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Back to Completed Names"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-lg font-black mt-3",
											children: [patientName(completedDetail), " - Completed Result Only"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-white/85 mt-0.5",
											children: [
												"MRN: ",
												completedDetail.patient?.mrn || "-",
												" - Phone: ",
												completedDetail.patient?.phone || "-",
												" - DOB: ",
												fmtDateOnly(completedDetail.patient?.date_of_birth),
												" - Reported: ",
												fmtDateTime(completedDetail.result_uploaded_at || completedDetail.created_at)
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: () => printOrder(completedDetail),
										className: "gap-2 rounded-full font-black bg-white text-emerald-700 hover:bg-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), " Print Result"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-4 pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-black text-emerald-800",
													children: "Patient Information"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-1",
													children: [
														completedDetail.patient?.full_name,
														" - MRN: ",
														completedDetail.patient?.mrn,
														" - Phone: ",
														completedDetail.patient?.phone || "-"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Scans:" }),
														" ",
														completedDetail.tests.join(", ")
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-slate-500 mt-1",
													children: [
														"Worked on by: ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
															style: { color: BLUE },
															children: preparerNameFor(completedDetail)
														}),
														" - Only sent result shown."
													]
												})
											]
										}),
										completedDetail.tests.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-3 rounded-2xl border p-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-sm font-bold",
												children: [
													t,
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "bg-emerald-600 text-white ml-1 rounded-full",
														children: "Sent"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: "outline",
												onClick: () => openOrder(completedDetail, true, t),
												className: "gap-2 rounded-xl border-blue-100 text-[#0056D2] hover:bg-blue-50 cursor-pointer",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" }),
													" Edit and Resend ",
													t
												]
											})]
										}, t)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-sm mb-2",
											style: { color: BLUE },
											children: "FINDINGS - SENT RESULT ONLY"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
											className: "whitespace-pre-wrap rounded-2xl border bg-[#F0F7FF] p-4 font-mono text-xs leading-relaxed text-slate-700 max-h-[300px] overflow-y-auto",
											children: completedSections.findings || completedSentOnly || "No findings recorded"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-sm mb-2",
											children: "IMPRESSION"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-2xl bg-[#FFFDF0] border border-amber-200 p-4 text-sm whitespace-pre-wrap",
											children: completedSections.impression || "No impression"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-sm mb-2",
											children: "RECOMMENDATION"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm whitespace-pre-wrap",
											children: completedSections.remarks || "No recommendation"
										})] }),
										completedDetail.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: completedDetail.result_image_url,
											target: "_blank",
											rel: "noreferrer",
											className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#0056D2] hover:underline",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), " View attached scan"]
										}) : null
									]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4 mb-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2 items-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-sm font-black flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
													className: "h-4 w-4",
													style: { color: BLUE }
												}), " Filter Completed by Date:"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: completedDateFilter,
												onChange: (e) => setCompletedDateFilter(e.target.value),
												className: "rounded-full border-2 px-3 py-2 bg-white font-bold text-sm cursor-pointer",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "all",
														children: "All dates"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "today",
														children: "Today"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "yesterday",
														children: "Yesterday"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "7days",
														children: "Last 7 days"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "30days",
														children: "Last 30 days"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "custom",
														children: "Pick a date..."
													})
												]
											}),
											completedDateFilter === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: completedCustomDate,
												onChange: (e) => setCompletedCustomDate(e.target.value),
												className: "w-[160px] rounded-full bg-white"
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-sm font-bold ml-auto",
												children: [
													"Page ",
													completedSafePage,
													" of ",
													completedTotalPages,
													" - ",
													completedFiltered.length,
													" result(s)"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full cursor-pointer",
													disabled: completedSafePage <= 1,
													onClick: () => setCompletedPage((p) => Math.max(1, p - 1)),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Prev"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full cursor-pointer",
													disabled: completedSafePage >= completedTotalPages,
													onClick: () => setCompletedPage((p) => Math.min(completedTotalPages, p + 1)),
													children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
												})]
											})
										]
									})
								}),
								loading && !completedPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-8 text-center text-sm text-muted-foreground",
									children: "Loading completed reports…"
								}) }) : null,
								!loading && !completedPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-10 text-center text-sm text-muted-foreground",
									children: "No completed reports found."
								}) }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: completedPageItems.map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setCompletedDetail(order),
										type: "button",
										style: {
											background: "#FFFFFF",
											color: "#0F172A"
										},
										className: "w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl border-2 border-slate-300 bg-white hover:border-emerald-600 shadow-sm transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-11 w-11 shrink-0 rounded-full text-white grid place-items-center font-black",
												style: { background: "#059669" },
												children: initials(order.patient?.full_name)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black text-[16px] leading-snug break-words",
														style: { color: "#0F172A" },
														children: patientName(order)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs font-semibold truncate",
														style: { color: "#334155" },
														children: [
															"MRN: ",
															order.patient?.mrn || "-",
															" - Phone: ",
															order.patient?.phone || "-"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs truncate",
														style: { color: "#475569" },
														children: order.tests.join(", ")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs",
														style: { color: "#475569" },
														children: [
															"Date: ",
															fmtDateTime(order.result_uploaded_at || order.created_at),
															" - By: ",
															preparerNameFor(order)
														]
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col items-end gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-black px-2.5 py-1 rounded-full",
												style: {
													background: "#D1FAE5",
													color: "#065F46"
												},
												children: "COMPLETED"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center justify-center text-xs font-black px-4 py-2.5 rounded-full shadow-sm",
												style: {
													background: "#059669",
													color: "#FFFFFF"
												},
												children: "VIEW"
											})]
										})]
									}, order.id))
								})
							] })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(selectedOrder),
				onOpenChange: (open) => {
					if (!open) closeEditor();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-5xl max-h-[90dvh] overflow-y-auto rounded-3xl p-0 overflow-hidden bg-gradient-to-b from-white via-[#EEF4FF] to-[#F5F0FF] border-2 border-indigo-100 flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-gradient-to-r from-[#0056D2] via-[#6D28D9] to-[#00A69C] text-white p-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2 text-base font-extrabold text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-5 w-5" }), editingCompleted ? "Edit and Resend Completed Report" : selectedTest ? "Issue Report - " + selectedTest : "Issue Report - Send to Doctor"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "text-white/90 text-xs",
							children: [
								"Patient: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: selectedOrder?.patient?.full_name ?? "Unknown patient"
								}),
								" (",
								selectedOrder?.patient?.mrn ?? "No MRN",
								") - Scan: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: selectedTest ?? selectedOrder?.tests.join(", ")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Fill what you have - fields are not mandatory. Only the scan you send will be saved."
							]
						})] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleUploadAndSubmit,
						className: "space-y-4 pt-2 flex flex-col min-h-0 p-5",
						children: [
							selectedOrder?.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Doctor instructions / notes:" }),
									" ",
									selectedOrder.clinical_notes
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "rad-findings",
									className: "font-bold",
									children: "Findings"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "rad-findings",
									rows: 6,
									value: findings,
									onChange: (e) => setFindings(e.target.value),
									placeholder: "Enter findings for this scan only (optional)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "rad-impression",
									className: "font-bold",
									children: "Impression"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "rad-impression",
									rows: 3,
									value: impression,
									onChange: (e) => setImpression(e.target.value),
									placeholder: "Impression (optional)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "rad-rec",
									className: "font-bold",
									children: "Recommendation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "rad-rec",
									rows: 3,
									value: recommendations,
									onChange: (e) => setRecommendations(e.target.value),
									placeholder: "Recommendation (optional)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "rad-file",
										className: "font-bold",
										children: "Attach scan image / PDF (optional)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "rad-file",
										type: "file",
										accept: "image/*,application/pdf",
										onChange: (e) => setReportFile(e.target.files?.[0] ?? null)
									}),
									reportFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500",
										children: ["Selected: ", reportFile.name]
									}) : selectedOrder?.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Current attachment will remain unless you upload a replacement."
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
								className: "flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sticky bottom-0 bg-white pt-3 pb-1 border-t mt-2 -mx-5 px-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									disabled: uploading,
									onClick: closeEditor,
									className: "rounded-full w-full sm:w-auto",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: uploading,
									className: "gap-2 rounded-full font-black text-white px-5 py-3 text-sm sm:text-base cursor-pointer disabled:opacity-50 shadow-lg w-full sm:w-auto justify-center",
									style: { background: BLUE },
									children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-5 w-5" }), uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " TO DOCTOR" : "SEND TO DOCTOR"]
								})]
							})
						]
					})]
				})
			})
		]
	});
}
function MetricCard({ title, value, icon, tone, hint, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		onClick,
		className: "rounded-3xl border-0 shadow-lg bg-gradient-to-br " + (tone === "amber" ? "from-amber-400 via-orange-400 to-rose-400" : tone === "teal" ? "from-emerald-400 via-teal-500 to-cyan-600" : tone === "violet" ? "from-violet-500 via-purple-500 to-fuchsia-500" : "from-blue-500 via-indigo-500 to-violet-600") + " text-white cursor-pointer hover:shadow-xl transition-shadow overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex items-center justify-between p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-black uppercase tracking-wide text-white/90",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-3xl font-black",
					children: value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold text-white/85 mt-1",
					children: hint
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid h-14 w-14 place-items-center rounded-2xl bg-white/25 text-white shrink-0",
				children: icon
			})]
		})
	});
}
//#endregion
export { HospitalRadiology as component };
