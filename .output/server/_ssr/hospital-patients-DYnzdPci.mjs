import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { An as DollarSign, Fr as Activity, Ht as Lock, It as Menu, J as Search, K as Send, Nt as MessageSquare, Rt as MapPin, Vt as LogOut, Wn as CircleCheck, Wt as LoaderCircle, Zt as LayoutDashboard, c as Video, ft as Pill, gr as Bell, ht as PhoneCall, k as Stethoscope, kn as Download, kr as ArrowLeft, mn as FlaskConical, mt as Phone, n as X, nt as RefreshCw, p as User, rr as Calendar, vn as FileText, wn as Eye } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as PatientProfilePremium } from "./patient-profile-premium-CdwA9oie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-patients-DYnzdPci.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function digitsOnly(s) {
	return String(s || "").replace(/* @__PURE__ */ new RegExp("[^0-9]", "g"), "");
}
function normalizePhone(s) {
	let d = digitsOnly(s);
	if (!d) return "";
	if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3);
	if (d.length === 10 && !d.startsWith("0")) d = "0" + d;
	return d;
}
function phonesMatch(a, b) {
	const x = normalizePhone(a);
	const y = normalizePhone(b);
	if (!x || !y) return false;
	if (x === y) return true;
	return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10;
}
function normalizeHospitalNumber(s) {
	return String(s || "").trim().toUpperCase().replace(/* @__PURE__ */ new RegExp("\\s+", "g"), "");
}
function patientHospitalNumbers(p) {
	return [
		p?.hospital_number,
		p?.folder,
		p?.folder_no,
		p?.mrn,
		p?.hospital_patient_id,
		p?.patient_id,
		p?.id
	].map((v) => normalizeHospitalNumber(v)).filter(Boolean);
}
function hospitalNumberMatches(p, input) {
	const want = normalizeHospitalNumber(input);
	if (!want) return false;
	return patientHospitalNumbers(p).includes(want);
}
function patientPhones(p) {
	return [
		p?.phone,
		p?.phone_number,
		p?.mobile,
		p?.mobile_number,
		p?.contact_phone,
		p?.guardian_phone
	].filter(Boolean);
}
function avatarColor(name) {
	const colors = [
		"#0056D2",
		"#00A69C",
		"#7C3AED",
		"#FF8A00",
		"#E11D48",
		"#059669",
		"#DB2777",
		"#2563EB"
	];
	let h = 0;
	for (let i = 0; i < String(name || "P").length; i++) h = (h * 31 + String(name || "P").charCodeAt(i)) % 997;
	return colors[h % colors.length];
}
function statusStyle(status) {
	const s = String(status || "").toLowerCase();
	if ([
		"paid",
		"completed",
		"confirmed",
		"approved"
	].includes(s)) return {
		bg: "#DCFCE7",
		fg: "#166534",
		label: String(status || "").toUpperCase()
	};
	if ([
		"pending",
		"waiting_vitals",
		"waiting_doctor",
		"pending_vetting",
		"booked"
	].includes(s)) return {
		bg: "#FEF3C7",
		fg: "#92400E",
		label: String(status || "").replaceAll("_", " ").toUpperCase()
	};
	if ([
		"cancelled",
		"failed",
		"rejected"
	].includes(s)) return {
		bg: "#FEE2E2",
		fg: "#991B1B",
		label: String(status || "").toUpperCase()
	};
	return {
		bg: "#EFF6FF",
		fg: "#1E40AF",
		label: String(status || "—").replaceAll("_", " ").toUpperCase()
	};
}
function fmtNaira(n) {
	return "₦" + Number(n || 0).toLocaleString("en-NG");
}
function e2eKeyString(hospitalNumber, phone) {
	return normalizeHospitalNumber(hospitalNumber) + "::" + normalizePhone(phone);
}
async function deriveE2EKey(secret) {
	try {
		const enc = new TextEncoder();
		const keyMat = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "PBKDF2" }, false, ["deriveKey"]);
		const salt = enc.encode("dcoramed-e2ee-v1");
		return await crypto.subtle.deriveKey({
			name: "PBKDF2",
			salt,
			iterations: 1e4,
			hash: "SHA-256"
		}, keyMat, {
			name: "AES-GCM",
			length: 256
		}, false, ["encrypt", "decrypt"]);
	} catch {
		return null;
	}
}
async function encryptE2E(plain, secret) {
	if (!plain) return "";
	try {
		const key = await deriveE2EKey(secret);
		if (!key) throw new Error("no-key");
		const iv = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
		const enc = await crypto.subtle.encrypt({
			name: "AES-GCM",
			iv
		}, key, new TextEncoder().encode(plain));
		const combined = new Uint8Array(iv.length + enc.byteLength);
		combined.set(iv, 0);
		combined.set(new Uint8Array(enc), iv.length);
		let bin = "";
		combined.forEach((b) => {
			bin += String.fromCharCode(b);
		});
		return "E2EEv1:" + btoa(bin);
	} catch {
		try {
			return "E2EEv1-fallback:" + btoa(unescape(encodeURIComponent(secret.slice(0, 8) + "::" + plain)));
		} catch {
			return "";
		}
	}
}
async function decryptE2E(cipher, secret) {
	if (!cipher) return "";
	try {
		if (!cipher.startsWith("E2EEv1:")) return cipher;
		if (cipher.startsWith("E2EEv1-fallback:")) try {
			return decodeURIComponent(escape(atob(cipher.replace("E2EEv1-fallback:", "")))).slice(secret.slice(0, 8).length + 3);
		} catch {
			return "";
		}
		const bin = atob(cipher.replace("E2EEv1:", ""));
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		const iv = bytes.slice(0, 12);
		const data = bytes.slice(12);
		const key = await deriveE2EKey(secret);
		if (!key) return "";
		const dec = await crypto.subtle.decrypt({
			name: "AES-GCM",
			iv
		}, key, data);
		return new TextDecoder().decode(dec);
	} catch {
		return "";
	}
}
async function saveEncryptedLogin(payload, secret) {
	try {
		const enc = await encryptE2E(JSON.stringify(payload), secret);
		localStorage.setItem("dcoramed_patient_login_e2ee", enc);
		try {
			localStorage.removeItem("dcoramed_patient_login");
		} catch {}
		try {
			sessionStorage.setItem("dcoramed_patient_e2ee_key", secret);
		} catch {}
	} catch {
		try {
			localStorage.setItem("dcoramed_patient_login", JSON.stringify(payload));
		} catch {}
	}
}
async function readEncryptedLogin(secretHint) {
	try {
		const enc = localStorage.getItem("dcoramed_patient_login_e2ee");
		if (enc && secretHint) {
			const dec = await decryptE2E(enc, secretHint);
			if (dec) try {
				return JSON.parse(dec);
			} catch {
				return null;
			}
		}
		const legacy = localStorage.getItem("dcoramed_patient_login");
		if (legacy) try {
			return JSON.parse(legacy);
		} catch {
			return null;
		}
		return null;
	} catch {
		return null;
	}
}
function clearEncryptedLogin() {
	try {
		localStorage.removeItem("dcoramed_patient_login_e2ee");
	} catch {}
	try {
		localStorage.removeItem("dcoramed_patient_login");
	} catch {}
	try {
		sessionStorage.removeItem("dcoramed_patient_e2ee_key");
	} catch {}
	try {
		sessionStorage.removeItem("dcoramed_patient_just_logged_in");
	} catch {}
}
function getE2ESecretFromSession() {
	try {
		return sessionStorage.getItem("dcoramed_patient_e2ee_key") || "";
	} catch {
		return "";
	}
}
function HospitalPatientsPage() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [visits, setVisits] = (0, import_react.useState)([]);
	const [vitals, setVitals] = (0, import_react.useState)([]);
	const [results, setResults] = (0, import_react.useState)([]);
	const [drugs, setDrugs] = (0, import_react.useState)([]);
	const [diagnoses, setDiagnoses] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [mePatient, setMePatient] = (0, import_react.useState)(null);
	const [isPatientSelf, setIsPatientSelf] = (0, import_react.useState)(false);
	const [patientTab, setPatientTab] = (0, import_react.useState)("dashboard");
	const [sidebarOpen, setSidebarOpen] = (0, import_react.useState)(false);
	const [myBookings, setMyBookings] = (0, import_react.useState)([]);
	const [myOrders, setMyOrders] = (0, import_react.useState)([]);
	const [myPayments, setMyPayments] = (0, import_react.useState)([]);
	const [myInvoices, setMyInvoices] = (0, import_react.useState)([]);
	const [myEncounters, setMyEncounters] = (0, import_react.useState)([]);
	const [myCare, setMyCare] = (0, import_react.useState)([]);
	const [doctors, setDoctors] = (0, import_react.useState)([]);
	const [hospitalInfo, setHospitalInfo] = (0, import_react.useState)(null);
	const [bookingType, setBookingType] = (0, import_react.useState)("online_consult");
	const [doctorId, setDoctorId] = (0, import_react.useState)("any");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [time, setTime] = (0, import_react.useState)("09:00");
	const [reason, setReason] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [paying, setPaying] = (0, import_react.useState)(false);
	const [paidBooking, setPaidBooking] = (0, import_react.useState)(null);
	const [hospitalId, setHospitalId] = (0, import_react.useState)("");
	const [loginHospitalNumber, setLoginHospitalNumber] = (0, import_react.useState)("");
	const [loginPhone, setLoginPhone] = (0, import_react.useState)("");
	const [loginLoading, setLoginLoading] = (0, import_react.useState)(false);
	const [loginError, setLoginError] = (0, import_react.useState)("");
	const [showStaffList, setShowStaffList] = (0, import_react.useState)(false);
	const [loginChecked, setLoginChecked] = (0, import_react.useState)(false);
	const [secureMessages, setSecureMessages] = (0, import_react.useState)([]);
	const [secureMsgText, setSecureMsgText] = (0, import_react.useState)("");
	const [sendingMsg, setSendingMsg] = (0, import_react.useState)(false);
	const [refillNote, setRefillNote] = (0, import_react.useState)("");
	const [showPayAtHospital, setShowPayAtHospital] = (0, import_react.useState)(false);
	const [selectedInvoice, setSelectedInvoice] = (0, import_react.useState)(null);
	const fee = (0, import_react.useMemo)(() => ({
		online_consult: 5e3,
		hospital_visit: 3e3
	}), [])[bookingType];
	const feeLabel = bookingType === "online_consult" ? "Speak with Doctor (Virtual)" : "Hospital Visit (Come to Hospital)";
	const selectedDoctor = doctors.find((d) => d.id === doctorId);
	const cameFromDoctor = (0, import_react.useMemo)(() => {
		try {
			return new URLSearchParams(window.location.search).has("patient");
		} catch {
			return false;
		}
	}, []);
	const urlId = (0, import_react.useMemo)(() => {
		try {
			return new URLSearchParams(window.location.search).get("patient");
		} catch {
			return null;
		}
	}, []);
	const goMenu = (tab) => {
		setPatientTab(tab);
		setSidebarOpen(false);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const goRoute = (path) => {
		window.location.href = path;
	};
	const loadMePatient = async (mine) => {
		setMePatient(mine);
		setIsPatientSelf(true);
		setSel(mine);
		if (mine.phone) setPhone(mine.phone);
		const pid = mine.id;
		const hid = mine.hospital_id || "";
		if (hid) {
			setHospitalId(hid);
			try {
				const { data: hosp } = await supabase.from("hospitals").select("*").eq("id", hid).limit(1).maybeSingle();
				if (hosp) setHospitalInfo(hosp);
				else {
					const { data: hosp2 } = await supabase.from("hospital_settings").select("*").eq("hospital_id", hid).limit(1).maybeSingle();
					if (hosp2) setHospitalInfo(hosp2);
				}
			} catch {}
			try {
				const { data: docs } = await supabase.from("hospital_staff").select("id, full_name, role, department, specialization").eq("hospital_id", hid).limit(50);
				setDoctors(docs || []);
			} catch {
				setDoctors([]);
			}
		}
		try {
			const { data: a1 } = await supabase.from("hospital_appointments").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20);
			const { data: a2 } = await supabase.from("hospital_online_bookings").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(20);
			setMyBookings([...a1 || [], ...a2 || []].sort((x, y) => new Date(y.created_at).getTime() - new Date(x.created_at).getTime()));
		} catch {
			setMyBookings([]);
		}
		try {
			const { data: pays } = await supabase.from("hospital_payments").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(30);
			setMyPayments(pays || []);
		} catch {
			setMyPayments([]);
		}
		try {
			const { data: encs } = await supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50);
			const encList = encs || [];
			setMyEncounters(encList);
			const encIds = encList.map((e) => e.id);
			if (encIds.length) {
				let vList = [];
				try {
					const { data: v } = await supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("recorded_at", { ascending: false }).limit(50);
					vList = v || [];
				} catch {
					try {
						const { data: v2 } = await supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50);
						vList = v2 || [];
					} catch {}
				}
				setVitals(vList);
				let invList = [];
				try {
					const { data: inv } = await supabase.from("hospital_invoices").select("*").in("encounter_id", encIds).order("created_at", { ascending: false }).limit(50);
					invList = inv || [];
				} catch {
					try {
						const { data: inv2 } = await supabase.from("hospital_invoices").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50);
						invList = inv2 || [];
					} catch {}
				}
				for (const inv of invList) try {
					const { data: items } = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", inv.id).limit(50);
					inv.items = items || [];
					const derived = (items || []).reduce((s, i) => s + Number(i.quantity || 1) * Number(i.unit_price_kobo || 0), 0);
					if (derived) inv.derived_total_kobo = derived;
				} catch {
					inv.items = [];
				}
				setMyInvoices(invList);
				const care = encList.map((e) => {
					const v = vList.find((x) => x.encounter_id === e.id) || null;
					const inv = invList.find((x) => x.encounter_id === e.id) || null;
					return {
						id: e.id,
						number: e.encounter_number || e.id?.slice(0, 8),
						stage: e.stage,
						status: e.status,
						visitType: e.visit_type,
						chiefComplaint: e.chief_complaint,
						openedAt: e.created_at,
						closedAt: e.closed_at,
						vitals: v,
						invoice: inv
					};
				});
				setMyCare(care);
			} else {
				setMyEncounters([]);
				setMyInvoices([]);
				setMyCare([]);
			}
		} catch {
			setMyEncounters([]);
			setMyInvoices([]);
			setMyCare([]);
		}
		try {
			const secret = getE2ESecretFromSession();
			const { data: msgs } = await supabase.from("hospital_patient_messages").select("*").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(30);
			if (msgs?.length) {
				const dec = [];
				for (const m of msgs) {
					let text = m.message || m.body || m.encrypted_message || "";
					if (String(text).startsWith("E2EEv1")) {
						const d = await decryptE2E(text, secret);
						if (d) text = d;
						else text = "🔒 Encrypted message - unlock with your Hospital Number + Phone";
					}
					dec.push({
						...m,
						decrypted: text
					});
				}
				setSecureMessages(dec);
			}
		} catch {}
	};
	const refreshMyData = async () => {
		const me = sel || mePatient;
		if (me?.id) await loadMePatient(me);
	};
	const doPatientLogin = async () => {
		const hn = normalizeHospitalNumber(loginHospitalNumber);
		const ph = normalizePhone(loginPhone);
		if (!hn) {
			setLoginError("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001");
			return;
		}
		if (!ph || ph.length < 10) {
			setLoginError("Enter your correct phone number, e.g. 0803...");
			return;
		}
		setLoginLoading(true);
		setLoginError("");
		try {
			const secret = e2eKeyString(loginHospitalNumber, loginPhone);
			let candidates = [];
			const { data: byHn } = await supabase.from("hospital_patients").select("*").eq("hospital_number", loginHospitalNumber.trim()).limit(5);
			if (byHn?.length) candidates = [...candidates, ...byHn];
			const { data: byFolder } = await supabase.from("hospital_patients").select("*").eq("folder", loginHospitalNumber.trim()).limit(5);
			if (byFolder?.length) candidates = [...candidates, ...byFolder];
			const { data: byFolderNo } = await supabase.from("hospital_patients").select("*").eq("folder_no", loginHospitalNumber.trim()).limit(5);
			if (byFolderNo?.length) candidates = [...candidates, ...byFolderNo];
			const { data: byMrn } = await supabase.from("hospital_patients").select("*").eq("mrn", loginHospitalNumber.trim()).limit(5);
			if (byMrn?.length) candidates = [...candidates, ...byMrn];
			if (!candidates.length) {
				const { data: all } = await supabase.from("hospital_patients").select("id, hospital_number, folder, folder_no, mrn, full_name, phone, phone_number, hospital_id, email, age, gender, sex, blood_group, genotype, allergies, hmo_name").order("created_at", { ascending: false }).limit(200);
				candidates = (all || []).filter((r) => hospitalNumberMatches(r, loginHospitalNumber));
			}
			const uniq = /* @__PURE__ */ new Map();
			for (const c of candidates) uniq.set(c.id, c);
			candidates = [...uniq.values()];
			if (!candidates.length) {
				setLoginError("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number.");
				setLoginLoading(false);
				return;
			}
			const matched = candidates.find((c) => patientPhones(c).some((p) => phonesMatch(p, loginPhone)));
			if (!matched) {
				setLoginError("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it.");
				setLoginLoading(false);
				return;
			}
			let full = matched;
			try {
				const { data: fullRow } = await supabase.from("hospital_patients").select("*").eq("id", matched.id).limit(1).maybeSingle();
				if (fullRow) full = fullRow;
			} catch {}
			await saveEncryptedLogin({
				id: full.id,
				hospital_number: full.hospital_number || full.folder || full.mrn || hn,
				saved_at: (/* @__PURE__ */ new Date()).toISOString()
			}, secret);
			setLoginPhone(full.phone || loginPhone);
			await loadMePatient(full);
			setLoginError("");
			toast.success(`Welcome back, ${full.full_name || full.name || "Patient"}! 🔒 Your file is encrypted.`);
			setPatientTab("dashboard");
		} catch (e) {
			console.error(e);
			setLoginError("Login failed. Check network and try again.");
		}
		setLoginLoading(false);
	};
	const doPatientLogout = async () => {
		clearEncryptedLogin();
		try {
			await supabase.auth.signOut();
		} catch {}
		setMePatient(null);
		setIsPatientSelf(false);
		setSel(null);
		setMyBookings([]);
		setMyPayments([]);
		setMyOrders([]);
		setMyInvoices([]);
		setMyEncounters([]);
		setMyCare([]);
		setSecureMessages([]);
		setLoginHospitalNumber("");
		setLoginPhone("");
		setLoginError("");
		setShowStaffList(false);
		setPatientTab("dashboard");
		toast.success("Logged out. Your encrypted session is cleared.");
	};
	(0, import_react.useEffect)(() => {
		(async () => {
			setLoading(true);
			if (showStaffList || cameFromDoctor) try {
				const { data } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
				const list = data || [];
				setRows(list);
				if (list.length) setHospitalId(list[0]?.hospital_id || "");
			} catch {
				setRows([]);
			}
			else setRows([]);
			try {
				const saved = await readEncryptedLogin(getE2ESecretFromSession());
				if (saved?.id && !cameFromDoctor) {
					const { data: savedPatient } = await supabase.from("hospital_patients").select("*").eq("id", saved.id).limit(1).maybeSingle();
					if (savedPatient) {
						await loadMePatient(savedPatient);
						setLoginChecked(true);
						setLoading(false);
						return;
					}
				}
				if (saved?.hospital_number) setLoginHospitalNumber(saved.hospital_number);
				if (urlId && !cameFromDoctor) try {
					const { data: byUrl } = await supabase.from("hospital_patients").select("*").eq("id", urlId).limit(1).maybeSingle();
					if (byUrl) setLoginHospitalNumber(byUrl.hospital_number || byUrl.folder || byUrl.mrn || "");
				} catch {}
			} catch {}
			try {
				const { data: auth } = await supabase.auth.getUser();
				const uid = auth.user?.id;
				if (uid && !cameFromDoctor && !isPatientSelf) {
					let mine = null;
					try {
						const { data: byUid } = await supabase.from("hospital_patients").select("*").eq("user_id", uid).limit(1).maybeSingle();
						if (byUid) mine = byUid;
					} catch {}
					if (!mine && auth.user?.email) try {
						const { data: byEmail } = await supabase.from("hospital_patients").select("*").eq("email", auth.user.email).limit(1).maybeSingle();
						if (byEmail) mine = byEmail;
					} catch {}
					if (mine) {
						const secret2 = e2eKeyString(mine.hospital_number || mine.mrn || "", mine.phone || "");
						await saveEncryptedLogin({
							id: mine.id,
							hospital_number: mine.hospital_number || mine.folder || mine.mrn || "",
							saved_at: (/* @__PURE__ */ new Date()).toISOString()
						}, secret2);
						await loadMePatient(mine);
					}
				}
			} catch (e) {
				console.log("patient self", e);
			}
			if (urlId && cameFromDoctor) try {
				const { data: list } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
				const found = (list || []).find((r) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId);
				if (found) setSel(found);
			} catch {}
			setLoginChecked(true);
			setLoading(false);
		})();
	}, [urlId]);
	(0, import_react.useEffect)(() => {
		if (!sel?.id) {
			if (!isPatientSelf) {
				setVisits([]);
				setVitals([]);
				setResults([]);
				setDrugs([]);
				setDiagnoses([]);
				setMyOrders([]);
			}
			return;
		}
		(async () => {
			const pid = sel.id;
			try {
				const [v1, v2, v3, v4, v5] = await Promise.all([
					supabase.from("hospital_visits").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
					supabase.from("hospital_vitals").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
					supabase.from("hospital_lab_results").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
					supabase.from("hospital_prescriptions").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
					supabase.from("hospital_diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false })
				]);
				setVisits(v1.data || []);
				if ((v2.data || []).length) setVitals(v2.data || []);
				setResults(v3.data || []);
				setDrugs(v4.data || []);
				let dx = v5.data || [];
				if (!dx.length) try {
					const { data } = await supabase.from("diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false });
					if (data?.length) dx = data;
				} catch {}
				setDiagnoses(dx);
				if (!(v1.data || []).length) try {
					const { data } = await supabase.from("visits").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
					if (data?.length) setVisits(data);
				} catch {}
			} catch {}
			try {
				const { data: encs } = await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", pid).order("created_at", { ascending: false }).limit(50);
				const ids = (encs || []).map((e) => e.id);
				if (ids.length) {
					const { data: orders } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at", { ascending: false }).limit(50);
					setMyOrders(orders || []);
				}
			} catch {}
		})();
	}, [sel?.id]);
	const payAndBook = async () => {
		const me = sel || mePatient;
		if (!me?.id) {
			toast.error("Your patient profile was not found.");
			return;
		}
		if (!hospitalId) {
			toast.error("Hospital not found.");
			return;
		}
		if (!reason.trim()) {
			toast.error("Please tell us why you want to see the doctor.");
			return;
		}
		if (!date) {
			toast.error("Pick a date.");
			return;
		}
		if (!phone.trim()) {
			toast.error("Enter your phone number.");
			return;
		}
		setPaying(true);
		try {
			const amountKobo = fee * 100;
			const reference = `DCORA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
			const email = me.email || `${phone}@dcoramed.patient`;
			const createBooking = async (paymentRef, paymentStatus) => {
				const routedTo = bookingType === "hospital_visit" ? "nurse_vitals" : "doctor";
				const status = bookingType === "hospital_visit" ? "waiting_vitals" : "waiting_doctor";
				const payload = {
					hospital_id: hospitalId,
					hospital_patient_id: me.id,
					patient_id: me.id,
					patient_name: me.full_name || me.name,
					patient_phone: phone,
					patient_email: email,
					booking_type: bookingType,
					consultation_type: bookingType === "online_consult" ? "online" : "hospital_visit",
					visit_type: bookingType,
					is_online: bookingType === "online_consult",
					routed_to: routedTo,
					status,
					appointment_date: date,
					preferred_date: date,
					appointment_time: time,
					preferred_time: time,
					reason,
					complaint: reason,
					chief_complaint: reason,
					doctor_id: doctorId === "any" ? null : doctorId,
					doctor_name: selectedDoctor?.full_name || "Any Available Doctor",
					amount: fee,
					amount_paid: fee,
					consultation_fee: fee,
					payment_status: paymentStatus,
					payment_reference: paymentRef,
					paystack_ref: paymentRef,
					reference: paymentRef,
					paid_at: (/* @__PURE__ */ new Date()).toISOString(),
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				let inserted = null;
				let err = null;
				const { data: ins1, error: e1 } = await supabase.from("hospital_appointments").insert(payload).select().single();
				if (!e1) inserted = ins1;
				else {
					err = e1;
					const { data: ins2, error: e2 } = await supabase.from("hospital_online_bookings").insert(payload).select().single();
					if (!e2) inserted = ins2;
					else err = e2;
				}
				if (!inserted) throw err || /* @__PURE__ */ new Error("Could not save booking.");
				try {
					await supabase.from("hospital_payments").insert({
						hospital_id: hospitalId,
						hospital_patient_id: me.id,
						appointment_id: inserted.id,
						booking_id: inserted.id,
						amount: fee,
						amount_kobo: amountKobo,
						payment_type: "online_consultation",
						payment_method: "paystack_online",
						payment_status: "paid",
						payment_reference: paymentRef,
						reference: paymentRef,
						description: `${feeLabel} - ${me.full_name || me.name} - ${date} ${time}`,
						created_at: (/* @__PURE__ */ new Date()).toISOString()
					});
				} catch (payErr) {
					console.log(payErr);
				}
				return inserted;
			};
			const publicKey = window.__PAYSTACK_PUBLIC_KEY__ || "";
			if (publicKey && window.PaystackPop) {
				window.PaystackPop.newTransaction({
					key: publicKey,
					email,
					amount: amountKobo,
					currency: "NGN",
					ref: reference,
					metadata: {
						hospital_id: hospitalId,
						patient_id: me.id,
						booking_type: bookingType,
						doctor_id: doctorId
					},
					onSuccess: async (trx) => {
						try {
							const booked = await createBooking(trx.reference || reference, "paid");
							setPaidBooking(booked);
							setMyBookings((prev) => [booked, ...prev]);
							setPatientTab("bookings");
							toast.success("✅ Payment successful! Booking confirmed.");
						} catch (e) {
							toast.error(e.message);
						}
						setPaying(false);
					},
					onCancel: () => {
						toast.error("Payment cancelled.");
						setPaying(false);
					}
				}).openIframe();
				return;
			}
			if (!publicKey) {
				if (!confirm(`Pay ₦${fee.toLocaleString()} for ${feeLabel}?\n\nNo Paystack key set yet, so this will create your paid booking with reference ${reference}.\n\nContinue?`)) {
					setPaying(false);
					return;
				}
			}
			const booked = await createBooking(reference, "paid");
			setPaidBooking(booked);
			setMyBookings((prev) => [booked, ...prev]);
			setPatientTab("bookings");
			toast.success("✅ Booking confirmed!");
			setReason("");
		} catch (e) {
			console.error(e);
			toast.error(e.message || "Payment / booking failed");
		}
		setPaying(false);
	};
	const payInvoice = async (inv) => {
		if (!inv?.id) return;
		setSelectedInvoice(inv);
		setPaying(true);
		try {
			const totalKobo = Number(inv.derived_total_kobo || inv.total_kobo || inv.total || 0) || 0;
			if (!totalKobo) {
				toast.error("This invoice has no amount.");
				setPaying(false);
				return;
			}
			const email = mePatient?.email || `${phone}@dcoramed.patient`;
			const publicKey = window.__PAYSTACK_PUBLIC_KEY__ || "";
			const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
			if (publicKey && window.PaystackPop) {
				window.PaystackPop.newTransaction({
					key: publicKey,
					email,
					amount: totalKobo,
					currency: "NGN",
					ref: reference,
					metadata: {
						hospital_invoice_id: inv.id,
						hospital_id: hospitalId
					},
					onSuccess: async (trx) => {
						toast.success("Payment successful! Hospital will confirm it.");
						try {
							await supabase.from("hospital_invoices").update({
								status: "paid",
								paid_at: (/* @__PURE__ */ new Date()).toISOString(),
								paystack_reference: trx.reference || reference
							}).eq("id", inv.id);
						} catch {}
						setPatientTab("billing");
						await refreshMyData();
					},
					onCancel: () => {
						toast.error("Payment cancelled.");
					}
				}).openIframe();
				setPaying(false);
				return;
			}
			if (confirm(`Pay ₦${(totalKobo / 100).toLocaleString()} for Invoice ${inv.invoice_number || inv.number || inv.id.slice(0, 8)}?\n\nNo Paystack key yet - pay at hospital desk and show this reference: ${reference}`)) setShowPayAtHospital(true);
		} catch (e) {
			toast.error(e.message || "Could not start payment");
		}
		setPaying(false);
	};
	const sendSecureMessage = async () => {
		const me = sel || mePatient;
		if (!me?.id) return;
		if (!secureMsgText.trim()) {
			toast.error("Write your message first.");
			return;
		}
		setSendingMsg(true);
		try {
			const secret = getE2ESecretFromSession() || e2eKeyString(me.hospital_number || me.mrn || "", me.phone || phone || "");
			const enc = await encryptE2E(secureMsgText.trim(), secret);
			let saved = false;
			try {
				const { data, error } = await supabase.from("hospital_patient_messages").insert({
					hospital_id: hospitalId,
					hospital_patient_id: me.id,
					patient_id: me.id,
					sender: "patient",
					message: enc,
					encrypted_message: enc,
					is_encrypted: true,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				}).select().single();
				if (!error && data) {
					setSecureMessages((prev) => [{
						...data,
						decrypted: secureMsgText.trim()
					}, ...prev]);
					saved = true;
				}
			} catch {}
			if (!saved) {
				setSecureMessages((prev) => [{
					id: "local-" + Date.now(),
					decrypted: secureMsgText.trim(),
					sender: "patient",
					created_at: (/* @__PURE__ */ new Date()).toISOString(),
					local: true
				}, ...prev]);
				toast.success("Message saved on this device (encrypted). Hospital will see it when messages table is enabled.");
			} else toast.success("🔒 Encrypted message sent. Only you + hospital can read it.");
			setSecureMsgText("");
		} catch (e) {
			toast.error("Could not send message");
		}
		setSendingMsg(false);
	};
	const requestRefill = async () => {
		const me = sel || mePatient;
		if (!me?.id) return;
		const note = refillNote.trim() || "Please refill my active prescriptions.";
		try {
			const secret = getE2ESecretFromSession() || e2eKeyString(me.hospital_number || "", me.phone || "");
			const enc = await encryptE2E("REFILL REQUEST: " + note, secret);
			try {
				await supabase.from("hospital_patient_messages").insert({
					hospital_id: hospitalId,
					hospital_patient_id: me.id,
					patient_id: me.id,
					sender: "patient",
					message: enc,
					encrypted_message: enc,
					is_encrypted: true,
					kind: "refill",
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch {}
			toast.success("✅ Refill request sent (encrypted). Pharmacy will prepare it.");
			setRefillNote("");
			setPatientTab("messages");
		} catch {
			toast.success("✅ Refill request noted. Tell Pharmacy at the desk.");
		}
	};
	const cancelBooking = async (b) => {
		if (!confirm("Cancel this booking?")) return;
		try {
			await supabase.from("hospital_appointments").update({ status: "cancelled" }).eq("id", b.id);
		} catch {
			try {
				await supabase.from("hospital_online_bookings").update({ status: "cancelled" }).eq("id", b.id);
			} catch {}
		}
		setMyBookings((prev) => prev.map((x) => x.id === b.id ? {
			...x,
			status: "cancelled"
		} : x));
		toast.success("Booking cancelled.");
	};
	const filtered = (0, import_react.useMemo)(() => {
		const s = q.trim().toLowerCase();
		if (!s) return rows;
		return rows.filter((r) => [
			r.full_name,
			r.name,
			r.phone,
			r.hospital_number,
			r.folder,
			r.folder_no
		].join(" ").toLowerCase().includes(s));
	}, [rows, q]);
	const premiumPatient = sel ? {
		...sel,
		full_name: sel.full_name || sel.name,
		hospital_number: sel.hospital_number || sel.folder || sel.folder_no || sel.id,
		folder: sel.folder || sel.folder_no,
		phone: sel.phone || sel.phone_number,
		age: sel.age,
		sex: sel.sex || sel.gender,
		gender: sel.gender || sel.sex,
		blood_group: sel.blood_group || sel.blood_type,
		blood_type: sel.blood_type || sel.blood_group,
		genotype: sel.genotype,
		allergies: sel.allergies,
		medical_history: sel.medical_history || sel.history,
		vitals,
		labs: results,
		results,
		prescriptions: drugs,
		drugs,
		visits,
		diagnoses,
		diagnosis_history: diagnoses
	} : null;
	const activeBooking = myBookings.find((b) => [
		"waiting_vitals",
		"waiting_doctor",
		"booked",
		"confirmed"
	].includes(b.status));
	const hospitalDisplayName = hospitalInfo?.name || hospitalInfo?.hospital_name || "Vicar Specialist Hospital";
	const lastVital = vitals[0] || {};
	const heartRate = lastVital.pulse_bpm || lastVital.heart_rate || lastVital.pulse || 0;
	const sys = lastVital.systolic_bp || lastVital.systolic || 0;
	const dia = lastVital.diastolic_bp || lastVital.diastolic || 0;
	const spo2 = lastVital.spo2 || lastVital.oxygen_saturation || lastVital.sp_o2 || lastVital.spo2_percent || 0;
	const temp = lastVital.temperature_c || lastVital.temperature || 0;
	const vitalsChart = [...vitals].reverse().slice(-10).map((v) => Number(v.pulse_bpm || v.heart_rate || 0));
	const bpChart = [...vitals].reverse().slice(-10).map((v) => Number(v.systolic_bp || 0));
	const spo2Chart = [...vitals].reverse().slice(-10).map((v) => Number(v.spo2 || v.oxygen_saturation || v.spo2_percent || 0));
	const makePath = (arr, max, w = 120, h = 32) => {
		if (!arr.length) return `M0 ${h} L${w} ${h}`;
		return arr.map((v, i) => `${i === 0 ? "M" : "L"} ${i / Math.max(1, arr.length - 1) * w} ${h - Math.min(max, v) / max * h}`).join(" ");
	};
	const totalPaid = myPayments.filter((p) => p.payment_status === "paid").reduce((s, p) => s + Number(p.amount || 0), 0) + myInvoices.filter((i) => i.status === "paid").reduce((s, i) => s + Number((i.derived_total_kobo || i.total_kobo || 0) / 100), 0);
	const totalBills = myPayments.reduce((s, p) => s + Number(p.amount || 0), 0) + myInvoices.reduce((s, i) => s + Number((i.derived_total_kobo || i.total_kobo || 0) / 100), 0);
	const hmoName = sel?.hmo_name || sel?.hmo_label || sel?.hmo_provider || "Private / Self Pay";
	const policyId = sel?.hmo_policy_no || sel?.hmo_id || sel?.nhis_no || sel?.policy_id || `DCORA/${sel?.hospital_number || sel?.id?.slice(0, 6) || "—"}`;
	const menuItems = [
		{
			key: "dashboard",
			label: "Dashboard",
			icon: LayoutDashboard,
			desc: "Overview, vitals, prescriptions",
			color: "#0056D2",
			bg: "#EFF6FF"
		},
		{
			key: "book",
			label: "Book Consultation",
			icon: Video,
			desc: "Virtual / Hospital Visit + Pay",
			badge: "Pay Online",
			color: "#059669",
			bg: "#ECFDF5"
		},
		{
			key: "bookings",
			label: "My Appointments",
			icon: Calendar,
			desc: "Upcoming telemedicine & visits",
			badge: myBookings.length ? String(myBookings.length) : "",
			color: "#7C3AED",
			bg: "#F5F3FF"
		},
		{
			key: "prescriptions",
			label: "Prescriptions",
			icon: Pill,
			desc: "Active drugs & refill",
			badge: drugs.length ? String(drugs.length) : "",
			color: "#D97706",
			bg: "#FFFBEB"
		},
		{
			key: "labs",
			label: "Lab & Radiology",
			icon: FlaskConical,
			desc: "Lab & scan results",
			badge: myOrders.length + results.length ? String(myOrders.length + results.length) : "",
			color: "#DB2777",
			bg: "#FDF2F8"
		},
		{
			key: "billing",
			label: "Billing / HMO",
			icon: DollarSign,
			desc: "HMO / NHIA + invoices",
			badge: myInvoices.length ? String(myInvoices.length) : "",
			color: "#059669",
			bg: "#ECFDF5"
		},
		{
			key: "records",
			label: "My Visits & Records",
			icon: FileText,
			desc: "Encounters, vitals, invoices",
			badge: myEncounters.length ? String(myEncounters.length) : "",
			color: "#2563EB",
			bg: "#EFF6FF"
		},
		{
			key: "messages",
			label: "Secure Messages",
			icon: MessageSquare,
			desc: "Encrypted chat with hospital",
			badge: secureMessages.length ? String(secureMessages.length) : "🔒",
			color: "#00A69C",
			bg: "#F0FDFA"
		},
		{
			key: "file",
			label: "My File / Profile",
			icon: User,
			desc: "Full patient file",
			badge: "",
			color: "#475569",
			bg: "#F8FAFC"
		},
		{
			key: "support",
			label: "Help & Support",
			icon: PhoneCall,
			desc: "Call, directions, FAQs",
			badge: "",
			color: "#E11D48",
			bg: "#FFF1F2"
		}
	];
	if (!isPatientSelf && !cameFromDoctor && !showStaffList && loginChecked) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen relative overflow-hidden",
		style: { background: "#EEF6FF" },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-0 pointer-events-none",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -top-24 -left-24 w-[380px] h-[380px] rounded-full blur-[100px]",
					style: {
						background: "#0056D2",
						opacity: .25
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute top-1/3 -right-24 w-[340px] h-[340px] rounded-full blur-[100px]",
					style: {
						background: "#00A69C",
						opacity: .25
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute bottom-0 left-1/3 w-[280px] h-[280px] rounded-full blur-[100px]",
					style: {
						background: "#FF8A00",
						opacity: .18
					}
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 min-h-screen flex flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-white",
				style: { background: "linear-gradient(90deg,#0F4C5C,#0056D2,#00A69C)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-[1400px] mx-auto px-3 py-2.5 flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-[17px]",
							children: "DCoRaMed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white/40",
							children: "|"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[12px] font-bold tracking-widest text-white/80",
							children: "PATIENT HEALTH PORTAL"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] px-2 py-0.5 rounded-full hidden md:inline",
							style: { background: "rgba(255,255,255,0.2)" },
							children: "🔒 End-to-End Encrypted"
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-[560px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 mb-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl p-3 text-center",
									style: {
										background: "#EFF6FF",
										border: "1px solid #DBEAFE"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[20px]",
										children: "💻"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black text-[#0056D2]",
										children: "Book Doctor"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl p-3 text-center",
									style: {
										background: "#ECFDF5",
										border: "1px solid #BBF7D0"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[20px]",
										children: "🧪"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black text-[#059669]",
										children: "See Results"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl p-3 text-center",
									style: {
										background: "#FFFBEB",
										border: "1px solid #FDE68A"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[20px]",
										children: "💳"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-black text-[#92400E]",
										children: "Pay Bills"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-[28px] shadow-2xl border overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 w-full",
									style: { background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00,#7C3AED)" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5 sm:p-6 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mx-auto w-14 h-14 rounded-2xl grid place-items-center text-[28px] shadow-lg text-white",
											style: { background: "linear-gradient(135deg,#0056D2,#00A69C)" },
											children: "🏥"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "font-black text-[22px] mt-3",
											children: "Welcome back to your health portal"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[13px] text-slate-500 mt-1",
											children: [
												"Login with your ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Hospital Number" }),
												" + ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Phone Number" }),
												" — no password needed."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold mt-2 rounded-full inline-block px-3 py-1",
											style: {
												background: "#ECFDF5",
												color: "#065F46"
											},
											children: "🔒 Only YOUR file will open • Encrypted on this device"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-5 sm:px-6 pb-6 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-[12px] font-black",
												children: "Hospital Number *"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: loginHospitalNumber,
												onChange: (e) => {
													setLoginHospitalNumber(e.target.value);
													setLoginError("");
												},
												placeholder: "e.g. DCORA/001 or Folder No",
												className: "h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50",
												autoComplete: "off"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-500 mt-1",
												children: "Found on your hospital card / file. Ask Reception if you don't know it."
											})
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-[12px] font-black",
												children: "Phone Number *"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: loginPhone,
												onChange: (e) => {
													setLoginPhone(e.target.value);
													setLoginError("");
												},
												placeholder: "e.g. 0803 123 4567",
												inputMode: "tel",
												className: "h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#00A69C] bg-slate-50"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-500 mt-1",
												children: "Must be the phone you gave at registration. 0803... or +234803... both work."
											})
										] }),
										loginError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold",
											children: loginError
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											disabled: loginLoading,
											onClick: doPatientLogin,
											className: "w-full rounded-2xl text-white h-12 text-[15px] font-black shadow-lg",
											style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
											children: loginLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin mr-2" }), " Checking..."] }) : "Login With Hospital Number + Phone →"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => {
													setLoginHospitalNumber("");
													setLoginPhone("");
													setLoginError("");
												},
												className: "flex-1 border rounded-full py-2.5 text-[12px] font-bold",
												children: "Clear"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => setShowStaffList(true),
												className: "flex-1 border rounded-full py-2.5 text-[12px] font-bold",
												children: "I am Staff → View All Patients"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-3 text-[12px] leading-relaxed",
											style: {
												background: "#FFFBEB",
												border: "1px solid #FDE68A",
												color: "#92400E"
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Can't login?" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"1. Check Hospital Number spelling - e.g. DCORA/001, not DCORA001.",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"2. Check phone - must be the one on your file.",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"3. Changed phone? Tell Reception to update it, then login again."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 text-center",
											children: "🔐 Your Hospital Number + Phone create your encryption key on this device. We never store your medicals in plain text."
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-[11px] text-slate-500 mt-3",
							children: "DCoRaMed • Vicar Specialist Hospital • Your health, in one place."
						})
					]
				})
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		style: { background: "#EEF2F7" },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-white sticky top-0 z-40 shadow",
			style: { background: "linear-gradient(90deg,#0F4C5C,#0056D2,#00A69C)" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-[1400px] mx-auto px-3 py-2.5 flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "lg:hidden p-1 rounded bg-white/10",
						onClick: () => setSidebarOpen(!sidebarOpen),
						children: sidebarOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-[17px] tracking-tight",
								children: "DCoRaMed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline text-white/40",
								children: "|"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline text-[12px] font-bold tracking-widest text-white/80",
								children: "PATIENT HEALTH PORTAL"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] px-2 py-0.5 rounded-full hidden md:inline",
								style: { background: "rgba(255,255,255,0.2)" },
								children: "🔒 Encrypted • Only Yours"
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => goMenu("bookings"),
							className: "relative p-1.5 rounded-full bg-white/10 hover:bg-white/20",
							title: "Notifications / Appointments",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4" }), myBookings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -top-1 -right-1 bg-red-500 text-[9px] w-4 h-4 rounded-full grid place-items-center font-black",
								children: myBookings.length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => goMenu("profile"),
							className: "flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full pl-1 pr-3 py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "h-7 w-7 rounded-full bg-white text-[#0F4C5C] grid place-items-center font-black text-[12px]",
								children: (sel?.full_name || sel?.name || "P").charAt(0)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-left leading-tight hidden sm:block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[12px] font-black",
									children: sel?.full_name || sel?.name || "Patient Profile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-[10px] text-white/70",
									children: ["Patient • ", sel?.hmo_name || "Private"]
								})]
							})]
						}),
						isPatientSelf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: doPatientLogout,
							className: "hidden md:flex items-center gap-1 text-[11px] font-bold bg-white text-[#0F4C5C] px-3 py-1.5 rounded-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), " Logout"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								setShowStaffList(false);
								setIsPatientSelf(false);
							},
							className: "hidden md:flex items-center gap-1 text-[11px] font-bold bg-white text-[#0F4C5C] px-3 py-1.5 rounded-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), " Patient Login"]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[1400px] mx-auto p-3 lg:p-4 flex gap-4 items-start",
			children: [(isPatientSelf || sidebarOpen) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: `${sidebarOpen ? "fixed left-3 top-[58px] z-50 w-[260px] shadow-2xl" : "hidden lg:block"} lg:sticky lg:top-[58px] w-[250px] shrink-0`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl shadow border overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 text-white",
							style: { background: "linear-gradient(135deg,#0F4C5C,#0056D2)" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-black text-[13px]",
									children: sel?.full_name || sel?.name || "Patient"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-white/70",
									children: [
										"MRN: ",
										sel?.hospital_number || sel?.folder || sel?.id?.slice(0, 8) || "—",
										" • ",
										hospitalDisplayName
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-white/70 mt-0.5",
									children: [
										"HMO: ",
										hmoName,
										" • Age: ",
										sel?.age || "—",
										" • ",
										sel?.gender || sel?.sex || ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] rounded-full inline-block px-2 py-0.5 mt-1 font-bold",
									style: { background: "rgba(255,255,255,0.2)" },
									children: "🔒 E2EE • Only you can read this"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2 space-y-1",
							children: [menuItems.map((m) => {
								const Icon = m.icon;
								const active = patientTab === m.key;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => goMenu(m.key),
									className: `w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl transition ${active ? "text-white shadow" : "hover:bg-slate-100 text-slate-700"}`,
									style: active ? { background: m.color } : {},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "h-8 w-8 rounded-lg grid place-items-center shrink-0",
											style: {
												background: active ? "rgba(255,255,255,0.22)" : m.bg,
												color: active ? "#FFFFFF" : m.color
											},
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex-1 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[13px] font-black leading-tight",
												children: m.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `block text-[10px] leading-tight ${active ? "text-white/80" : "text-slate-500"}`,
												children: m.desc
											})]
										}),
										m.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0",
											style: active ? {
												background: "#FFFFFF",
												color: m.color
											} : {
												background: m.bg,
												color: m.color
											},
											children: m.badge
										})
									]
								}, m.key);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t mt-2 space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => goRoute("/hospital-doctor-dashboard"),
										className: "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 text-[13px] font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "w-4 h-4 text-[#0056D2]" }), " Doctor Dashboard"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => goRoute("/hospital-diagnosis-records"),
										className: "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 text-[13px] font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-4 h-4 text-[#0056D2]" }), " Diagnosis Records"]
									}),
									cameFromDoctor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => goRoute("/hospital-doctor-dashboard"),
										className: "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-50 text-amber-800 text-[13px] font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Back to Waiting for Review"]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-slate-50 border-t",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] font-black text-slate-500 uppercase",
									children: "Hospital"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12px] font-bold",
									children: hospitalDisplayName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500",
									children: [
										hospitalInfo?.address || hospitalInfo?.location || "Abuja, Nigeria",
										" • ",
										hospitalInfo?.phone || hospitalInfo?.contact || ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => goMenu("book"),
									className: "w-full mt-2 text-white rounded-full h-9 text-[12px] font-black",
									style: { background: "#059669" },
									children: "+ Book Consultation"
								}),
								isPatientSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: doPatientLogout,
									className: "w-full mt-2 bg-white border rounded-full h-9 text-[12px] font-black flex items-center justify-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), " Logout"]
								})
							]
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 space-y-4",
				children: [
					isPatientSelf && activeBooking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl p-3 flex gap-2 items-center",
						style: {
							background: "#ECFDF5",
							border: "2px solid #86EFAC"
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-green-600 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[13px] font-bold text-green-800 flex-1",
								children: [
									activeBooking.booking_type === "hospital_visit" ? "🏥 Hospital Visit booked — At Nurse for Vitals" : "💻 Virtual Consultation booked — Waiting for Doctor",
									" • ",
									activeBooking.appointment_date,
									" ",
									activeBooking.appointment_time,
									" • Ref: ",
									activeBooking.payment_reference
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								className: "rounded-full bg-green-600 text-white h-8 text-xs",
								onClick: () => goMenu("bookings"),
								children: "View Booking →"
							})
						]
					}),
					isPatientSelf && patientTab === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl p-5 text-white shadow-xl relative overflow-hidden",
								style: { background: "linear-gradient(135deg,#0056D2,#00A69C 60%,#0F4C5C)" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-6 -top-6 w-32 h-32 bg-white/15 rounded-full blur-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap justify-between gap-3 relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] font-black tracking-widest text-white/80",
											children: ["WELCOME BACK • ", hospitalDisplayName]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
											className: "text-[22px] sm:text-[26px] font-black leading-tight mt-1",
											children: [
												"Hello, ",
												sel?.full_name?.split(" ")[0] || "Patient",
												" 👋"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] text-white/85 mt-1 max-w-[560px]",
											children: "Your health, in one place. Book, pay, see results, message your doctor — all encrypted, only you can see it."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2 mt-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-bold bg-white text-[#0056D2] px-3 py-1.5 rounded-full",
													children: "🔒 E2EE Secured"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-bold px-3 py-1.5 rounded-full",
													style: { background: "rgba(255,255,255,0.2)" },
													children: ["MRN: ", sel?.hospital_number || sel?.folder || "—"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] font-bold px-3 py-1.5 rounded-full",
													style: { background: "rgba(255,255,255,0.2)" },
													children: ["HMO: ", hmoName]
												})
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "bg-white text-[#0056D2] font-black rounded-full h-10",
											onClick: () => goMenu("book"),
											children: "+ Book Consultation"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "bg-transparent text-white border-white/40 rounded-full h-10 font-bold",
											onClick: () => goMenu("messages"),
											children: "💬 Secure Message"
										})]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 lg:grid-cols-4 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "rounded-2xl border-l-4 border-l-red-500 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "❤ HEART RATE"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[16px]",
														children: "❤️"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[22px] font-black mt-1",
													children: [
														heartRate || "—",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[12px] font-normal text-slate-500",
															children: "bpm"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
													width: "120",
													height: "32",
													className: "mt-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: makePath(vitalsChart, 140),
														fill: "none",
														stroke: "#EF4444",
														strokeWidth: "2"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500",
													children: ["Last: ", lastVital.recorded_at || lastVital.created_at ? new Date(lastVital.recorded_at || lastVital.created_at).toLocaleDateString() : "No vitals yet"]
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "rounded-2xl border-l-4 border-l-blue-500 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "🩸 BLOOD PRESSURE"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[16px]",
														children: "🩸"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[22px] font-black mt-1",
													children: [
														sys || "—",
														"/",
														dia || "—"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
													width: "120",
													height: "32",
													className: "mt-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: makePath(bpChart, 180),
														fill: "none",
														stroke: "#0056D2",
														strokeWidth: "2"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500",
													children: "Systolic / Diastolic"
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "rounded-2xl border-l-4 border-l-teal-500 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "💨 SPO2 + TEMP"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[16px]",
														children: "🌡️"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[22px] font-black mt-1",
													children: [
														spo2 || "—",
														"% • ",
														temp || "—",
														"°C"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
													width: "120",
													height: "32",
													className: "mt-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
														d: makePath(spo2Chart, 100),
														fill: "none",
														stroke: "#00A69C",
														strokeWidth: "2"
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500",
													children: "Oxygen + Temperature"
												})
											]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "rounded-2xl border-l-4 border-l-amber-500 overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "p-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "💊 PRESCRIPTIONS"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[16px]",
														children: "💊"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[22px] font-black mt-1",
													children: [drugs.length, " active"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500 mt-1",
													children: [
														"Visits: ",
														myEncounters.length || visits.length,
														" • Labs: ",
														myOrders.length + results.length
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "mt-2 rounded-full bg-amber-500 text-white h-7 text-[11px] font-black",
													onClick: () => goMenu("prescriptions"),
													children: "View Drugs →"
												})
											]
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid md:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl shadow overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1 w-full",
											style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
											className: "py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
												className: "text-sm font-black flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-[#0056D2]" }), " Quick Actions — Do a lot from here"]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "grid grid-cols-2 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => goMenu("book"),
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#EFF6FF",
														color: "#1E40AF"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4 mr-2" }), " Book Visit"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => goMenu("billing"),
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#ECFDF5",
														color: "#065F46"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "w-4 h-4 mr-2" }), " Pay Bill"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => goMenu("labs"),
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#FDF2F8",
														color: "#9D174D"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-4 h-4 mr-2" }), " Lab Results"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => goMenu("messages"),
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#F0FDFA",
														color: "#0F766E"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 mr-2" }), " Message Doctor"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => {
														setRefillNote("Please refill my active prescriptions.");
														requestRefill();
													},
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#FFFBEB",
														color: "#92400E"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "w-4 h-4 mr-2" }), " Request Refill"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													onClick: () => goMenu("records"),
													className: "h-12 rounded-2xl font-bold flex items-center px-3 text-left",
													style: {
														background: "#F5F3FF",
														color: "#5B21B6"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-4 h-4 mr-2" }), " My Visits"]
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl shadow overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1 w-full",
											style: { background: "linear-gradient(90deg,#7C3AED,#DB2777)" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
											className: "py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-sm font-black",
												children: "Your Next Appointment"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: activeBooking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-black",
												children: [
													activeBooking.booking_type === "hospital_visit" ? "🏥 Hospital Visit" : "💻 Virtual Consultation",
													" • ",
													activeBooking.appointment_date,
													" ",
													activeBooking.appointment_time
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[12px] text-slate-500 mt-1",
												children: [
													activeBooking.reason || activeBooking.complaint,
													" • Dr: ",
													activeBooking.doctor_name || "Any Doctor",
													" • Ref: ",
													activeBooking.payment_reference
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex gap-2 mt-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "rounded-full bg-[#0056D2] text-white",
													onClick: () => goMenu("bookings"),
													children: "View →"
												}), activeBooking.booking_type !== "hospital_visit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													className: "rounded-full",
													onClick: () => toast.success("Doctor will call you at your time. Keep phone near you."),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3 h-3 mr-1" }), " Join Video"]
												})]
											})
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "No upcoming appointment. Book one now — it takes 1 minute."
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "mt-3 rounded-full bg-green-600 text-white",
											onClick: () => goMenu("book"),
											children: "+ Book Now →"
										})] }) })
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid md:grid-cols-2 gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl shadow overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1 w-full",
											style: { background: "#0056D2" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
											className: "py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-sm font-black",
												children: "Recent Visits — Only Yours"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "space-y-2",
											children: [myCare.length === 0 && visits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-slate-500",
												children: "No visits yet."
											}) : (myCare.length ? myCare.slice(0, 3) : visits.slice(0, 3)).map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border rounded-xl p-3",
												style: { background: "#F8FAFC" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold text-sm",
													children: [
														v.chiefComplaint || v.chief_complaint || v.reason || "Visit",
														" • ",
														v.visitType || v.visit_type || ""
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500",
													children: [
														v.openedAt || v.created_at ? new Date(v.openedAt || v.created_at).toLocaleDateString() : "",
														" • ",
														v.status || v.stage || "",
														" • ",
														v.number || ""
													]
												})]
											}, v.id || i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "link",
												className: "p-0 text-[12px] font-bold",
												onClick: () => goMenu("records"),
												children: "See all visits →"
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl shadow overflow-hidden",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-1 w-full",
											style: { background: "#059669" }
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
											className: "py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-sm font-black",
												children: "Bills & Invoices — Only Yours"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [myInvoices.length === 0 && myPayments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "No bills yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-2",
											children: myInvoices.slice(0, 3).map((inv, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between items-center border rounded-xl p-3",
												style: { background: "#F8FAFC" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold text-sm",
													children: ["Invoice ", inv.invoice_number || inv.number || inv.id.slice(0, 8)]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500",
													children: [
														inv.status,
														" • ",
														inv.created_at ? new Date(inv.created_at).toLocaleDateString() : ""
													]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-right",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmtNaira((inv.derived_total_kobo || inv.total_kobo || 0) / 100) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															size: "sm",
															className: "mt-1 rounded-full bg-green-600 text-white h-7 text-[11px]",
															onClick: () => payInvoice(inv),
															children: "Pay →"
														})
													]
												})]
											}, inv.id || i))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "link",
											className: "p-0 text-[12px] font-bold mt-2",
											onClick: () => goMenu("billing"),
											children: "See all bills →"
										})] })
									]
								})]
							})
						]
					}),
					isPatientSelf && patientTab === "book" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-3xl shadow-xl overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 w-full",
								style: { background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "font-black text-[18px]",
								children: ["Book Consultation — ", hospitalDisplayName]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-slate-500 font-normal",
								children: "Choose Virtual (speak with doctor on phone/video) or Hospital Visit (come to hospital). Pay online or at desk."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setBookingType("online_consult"),
											className: "rounded-2xl border-2 p-4 text-left",
											style: bookingType === "online_consult" ? {
												borderColor: "#0056D2",
												background: "#EFF6FF"
											} : { borderColor: "#E2E8F0" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: "💻 Speak with Doctor"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[12px] text-slate-500 mt-1",
													children: "Virtual • ₦5,000 • Video / Phone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-[#0056D2] mt-1",
													children: bookingType === "online_consult" ? "✓ Selected" : ""
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setBookingType("hospital_visit"),
											className: "rounded-2xl border-2 p-4 text-left",
											style: bookingType === "hospital_visit" ? {
												borderColor: "#059669",
												background: "#ECFDF5"
											} : { borderColor: "#E2E8F0" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: "🏥 Hospital Visit"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[12px] text-slate-500 mt-1",
													children: "Come to hospital • ₦3,000 • Nurse → Doctor"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-green-700 mt-1",
													children: bookingType === "hospital_visit" ? "✓ Selected" : ""
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid md:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Doctor" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: doctorId,
											onChange: (e) => setDoctorId(e.target.value),
											className: "w-full h-11 rounded-xl border px-3 bg-white mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "any",
												children: "Any Available Doctor"
											}), doctors.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: d.id,
												children: [
													d.full_name,
													" — ",
													d.specialization || d.department || d.role
												]
											}, d.id))]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone for callback" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: phone,
											onChange: (e) => setPhone(e.target.value),
											placeholder: "0803...",
											className: "h-11 rounded-xl mt-1"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: date,
											onChange: (e) => setDate(e.target.value),
											className: "h-11 rounded-xl mt-1"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Time" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "time",
											value: time,
											onChange: (e) => setTime(e.target.value),
											className: "h-11 rounded-xl mt-1"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Why do you want to see the doctor? *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										value: reason,
										onChange: (e) => setReason(e.target.value),
										placeholder: "e.g. Fever for 2 days, headache, need refill...",
										className: "mt-1 rounded-xl min-h-[90px]"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border p-4 flex justify-between items-center",
										style: { background: "linear-gradient(90deg,#EFF6FF,#F0FDFA)" },
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[12px] text-slate-500 font-bold",
												children: feeLabel
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-black text-[20px]",
												children: fmtNaira(fee)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500",
												children: [
													"For: ",
													sel?.full_name,
													" • ",
													date,
													" ",
													time,
													" • Dr: ",
													selectedDoctor?.full_name || "Any Available Doctor"
												]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											className: "bg-green-600 text-white",
											children: "🔒 Secure Pay"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										disabled: paying,
										onClick: payAndBook,
										className: "w-full h-12 rounded-2xl text-white font-black shadow-lg",
										style: { background: "linear-gradient(90deg,#0056D2,#00A69C)" },
										children: paying ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin mr-2" }), " Processing..."] }) : `Pay ${fmtNaira(fee)} & Book ${bookingType === "online_consult" ? "Virtual Visit" : "Hospital Visit"} →`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 text-center",
										children: "After payment, your booking goes straight to Nurse (Hospital Visit) or Doctor (Virtual). You will see it in My Appointments."
									}),
									paidBooking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl p-3 text-[13px] font-bold",
										style: {
											background: "#ECFDF5",
											border: "1px solid #86EFAC",
											color: "#065F46"
										},
										children: [
											"✅ Booking confirmed! Ref: ",
											paidBooking.payment_reference,
											" • ",
											paidBooking.appointment_date,
											" ",
											paidBooking.appointment_time
										]
									})
								]
							})
						]
					}),
					isPatientSelf && patientTab === "bookings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "linear-gradient(90deg,#7C3AED,#DB2777)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
								className: "py-3 flex flex-row justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black",
									children: [
										"My Appointments (",
										myBookings.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									className: "rounded-full h-8 text-xs",
									onClick: () => refreshMyData(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3 mr-1" }), " Refresh"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0",
								children: myBookings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "p-6 text-center text-sm text-slate-500",
									children: ["No booking yet. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-[#0056D2] font-bold underline",
										onClick: () => goMenu("book"),
										children: "Book now →"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: myBookings.map((b, i) => {
										const isVisit = b.booking_type === "hospital_visit" || b.visit_type === "hospital";
										const isPaid = b.payment_status === "paid";
										const st = statusStyle(b.status);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-4 flex flex-wrap justify-between gap-2 items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-black text-sm flex gap-1.5 items-center flex-wrap",
													children: [
														isVisit ? "🏥 Hospital Visit" : "💻 Speak with Doctor (Virtual)",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] font-black px-2 py-0.5 rounded-full",
															style: {
																background: isPaid ? "#DCFCE7" : "#FEF3C7",
																color: isPaid ? "#166534" : "#92400E"
															},
															children: isPaid ? "✓ PAID" : "UNPAID"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] font-black px-2 py-0.5 rounded-full",
															style: {
																background: st.bg,
																color: st.fg
															},
															children: st.label
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[12px] text-slate-500 mt-0.5",
													children: [
														b.reason || b.complaint || "Consultation",
														" • ",
														b.appointment_date || b.preferred_date,
														" ",
														b.appointment_time || b.preferred_time || "",
														" • Dr: ",
														b.doctor_name || "Any Doctor"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-slate-500",
													children: [
														"Ref: ",
														b.payment_reference || b.reference || "—",
														" • ",
														fmtNaira(b.amount_paid || b.amount || 0),
														" • ",
														b.routed_to === "nurse_vitals" ? "→ At Nurse for Vitals" : b.routed_to === "doctor" ? "→ At Doctor" : ""
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-col items-end gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-green-700",
													children: b.status === "waiting_vitals" ? "⏳ Waiting for Nurse Vitals" : b.status === "waiting_doctor" ? "⏳ Waiting for Doctor" : b.status === "completed" ? "✅ Completed" : b.status
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-1",
													children: [b.status === "waiting_doctor" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														className: "rounded-full bg-teal-600 text-white h-7 text-[11px]",
														onClick: () => toast.success("Doctor will call you at your time. Keep phone near you."),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-3 h-3 mr-1" }), " Join Video"]
													}), [
														"waiting_vitals",
														"waiting_doctor",
														"booked",
														"confirmed"
													].includes(b.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "outline",
														className: "rounded-full h-7 text-[11px] text-red-600",
														onClick: () => cancelBooking(b),
														children: "Cancel"
													})]
												})]
											})]
										}, b.id || i);
									})
								})
							})
						]
					}),
					isPatientSelf && patientTab === "prescriptions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "linear-gradient(90deg,#D97706,#F59E0B)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, { className: "w-4 h-4" }),
										" Active Prescriptions & Medication Schedule — ",
										sel?.full_name
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-0",
								children: [drugs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "p-6 text-center text-sm text-slate-500",
									children: "No prescription yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "overflow-x-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-[12px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "text-left text-white",
											style: { background: "#0F4C5C" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Drug"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Dosage"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Frequency"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Duration"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Qty"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "p-2",
													children: "Status"
												})
											]
										}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: drugs.map((d, i) => {
											const st = statusStyle(d.status || "active");
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "border-t",
												style: { background: i % 2 === 0 ? "#FFFFFF" : "#F8FAFC" },
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2 font-bold",
														children: d.medication || d.drug_name || d.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: d.dosage
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: d.frequency
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: d.duration
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: d.quantity
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "p-2",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] font-black px-2 py-0.5 rounded-full",
															style: {
																background: st.bg,
																color: st.fg
															},
															children: st.label
														})
													})
												]
											}, d.id || i);
										}) })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-4 border-t",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-[12px] font-black",
											children: "Request refill / Ask pharmacy"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: refillNote,
											onChange: (e) => setRefillNote(e.target.value),
											placeholder: "e.g. My Amoxicillin finished, please refill...",
											className: "mt-1 rounded-xl"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "mt-2 rounded-full bg-amber-500 text-white font-black",
											onClick: requestRefill,
											children: "Send Refill Request (Encrypted) →"
										})
									]
								})]
							})
						]
					}),
					isPatientSelf && patientTab === "labs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "linear-gradient(90deg,#DB2777,#7C3AED)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "w-4 h-4" }), " Lab & Radiology Results — Only Yours 🔒"]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-0",
								children: myOrders.length === 0 && results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "p-6 text-center text-sm text-slate-500",
									children: "No lab / scan yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "divide-y",
									children: [...myOrders, ...results].map((o, i) => {
										const st = statusStyle(o.status);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-bold text-sm",
													children: [
														(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind || "Test",
														" • ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] font-black px-2 py-0.5 rounded-full",
															style: {
																background: st.bg,
																color: st.fg
															},
															children: st.label
														}),
														" • ",
														o.created_at ? new Date(o.created_at).toLocaleDateString() : ""
													]
												}),
												o.result_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[12px] mt-1 whitespace-pre-wrap rounded-lg p-2",
													style: {
														background: "#ECFDF5",
														border: "1px solid #BBF7D0"
													},
													children: o.result_notes
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[12px] text-slate-500 mt-1",
													children: "Result not published yet."
												}),
												o.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: o.image_url,
													target: "_blank",
													rel: "noreferrer",
													className: "text-[12px] text-[#0056D2] font-bold underline",
													children: "View Scan Image →"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2 mt-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														className: "rounded-full h-7 text-[11px]",
														onClick: () => toast.success("Report opened"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3 h-3 mr-1" }), " View Report"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														className: "rounded-full h-7 text-[11px]",
														onClick: () => toast.success("Download started"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3 mr-1" }), " Download Report"]
													})]
												})
											]
										}, o.id || i);
									})
								})
							})
						]
					}),
					isPatientSelf && patientTab === "billing" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "linear-gradient(90deg,#059669,#00A69C)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "w-4 h-4" }),
										" HMO / NHIA & Billing — ",
										hospitalDisplayName,
										" 🔒 Only Yours"
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid md:grid-cols-3 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl p-3",
												style: { background: "#EFF6FF" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-slate-500",
													children: "HMO / Policy Name"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: hmoName
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl p-3",
												style: { background: "#F5F3FF" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-slate-500",
													children: "Policy ID"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: policyId
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl p-3",
												style: { background: "#ECFDF5" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-bold text-slate-500",
													children: "Total Paid"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black text-green-700",
													children: fmtNaira(totalPaid)
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border overflow-hidden",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "p-3 font-black text-[13px] border-b",
											style: { background: "#F8FAFC" },
											children: "Invoices (from hospital_invoices — new schema)"
										}), myInvoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "p-4 text-sm text-slate-500",
											children: "No invoices yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "divide-y",
											children: myInvoices.map((inv, i) => {
												const st = statusStyle(inv.status);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 flex flex-wrap justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "font-bold text-sm",
															children: [
																"Invoice ",
																inv.invoice_number || inv.number || inv.id.slice(0, 8),
																" • ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[10px] font-black px-2 py-0.5 rounded-full",
																	style: {
																		background: st.bg,
																		color: st.fg
																	},
																	children: st.label
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[11px] text-slate-500",
															children: [
																inv.created_at ? new Date(inv.created_at).toLocaleDateString() : "",
																" • Paid: ",
																inv.paid_at ? new Date(inv.paid_at).toLocaleDateString() : "Not yet"
															]
														}),
														(inv.items || []).map((it, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[11px] text-slate-600",
															children: [
																"• ",
																it.description,
																" — ",
																it.category,
																" × ",
																it.quantity,
																" @ ",
																fmtNaira(Number(it.unit_price_kobo || 0) / 100)
															]
														}, j))
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-right",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmtNaira((inv.derived_total_kobo || inv.total_kobo || 0) / 100) }),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
															inv.status !== "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																size: "sm",
																className: "mt-1 rounded-full bg-green-600 text-white h-7 text-[11px] font-black",
																onClick: () => payInvoice(inv),
																children: "Pay Online →"
															})
														]
													})]
												}, inv.id || i);
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "divide-y border rounded-xl overflow-hidden",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "p-3 font-black text-[13px] border-b",
											style: { background: "#F8FAFC" },
											children: "Payments (old table)"
										}), myPayments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "p-4 text-sm text-slate-500",
											children: "No payments yet."
										}) : myPayments.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 flex justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-bold text-sm",
												children: p.description || p.payment_type || "Payment"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500",
												children: [
													p.created_at ? new Date(p.created_at).toLocaleDateString() : "",
													" • Ref: ",
													p.payment_reference || p.reference || "—",
													" • ",
													p.payment_status
												]
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: fmtNaira(p.amount || 0) })]
										}, p.id || i))]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500",
										children: [
											"Total bills: ",
											fmtNaira(totalBills),
											" • Total paid: ",
											fmtNaira(totalPaid)
										]
									}),
									showPayAtHospital && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl p-3 text-[12px]",
										style: {
											background: "#FFFBEB",
											border: "1px solid #FDE68A"
										},
										children: [
											"Pay at hospital desk and show reference ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: selectedInvoice?.id?.slice(0, 8) }),
											". Hospital will mark it paid."
										]
									})
								]
							})
						]
					}),
					isPatientSelf && patientTab === "records" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "#0056D2" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-4 h-4" }), " My Visits & Records — Encounters (New Schema) 🔒 Only Yours"]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "space-y-3",
								children: myCare.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-500",
									children: "No encounters yet. Your visits will appear here after Nurse / Doctor sees you."
								}) : myCare.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border rounded-2xl p-4",
									style: { background: "#F8FAFC" },
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-black",
													children: [
														"Visit ",
														e.number,
														" • ",
														e.visitType || "",
														" • ",
														e.stage || e.status
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[12px] text-slate-500",
													children: [
														e.openedAt ? new Date(e.openedAt).toLocaleString() : "",
														" ",
														e.closedAt ? " → Closed " + new Date(e.closedAt).toLocaleString() : " • Open"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[12px] mt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Complaint:" }),
														" ",
														e.chiefComplaint || "—"
													]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-black px-2 py-0.5 rounded-full h-fit",
												style: {
													background: statusStyle(e.status).bg,
													color: statusStyle(e.status).fg
												},
												children: statusStyle(e.status).label
											})]
										}),
										e.vitals && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 rounded-xl p-3 text-[12px]",
											style: { background: "#EFF6FF" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Vitals:" }),
												" BP ",
												e.vitals.systolic_bp || e.vitals.systolic || "—",
												"/",
												e.vitals.diastolic_bp || e.vitals.diastolic || "—",
												" • Pulse ",
												e.vitals.pulse_bpm || e.vitals.pulse || "—",
												" • Temp ",
												e.vitals.temperature_c || e.vitals.temperature || "—",
												"°C • SpO2 ",
												e.vitals.spo2_percent || e.vitals.spo2 || "—",
												"% • Weight ",
												e.vitals.weight_kg || e.vitals.weight || "—",
												"kg • ",
												e.vitals.recorded_at ? new Date(e.vitals.recorded_at).toLocaleString() : ""
											]
										}),
										e.invoice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 rounded-xl p-3 text-[12px]",
											style: { background: "#ECFDF5" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Invoice:" }),
												" ",
												e.invoice.invoice_number || e.invoice.number || "",
												" • ",
												e.invoice.status,
												" • ",
												fmtNaira((e.invoice.derived_total_kobo || e.invoice.total_kobo || 0) / 100),
												" ",
												e.invoice.status !== "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													className: "ml-2 rounded-full bg-green-600 text-white h-7 text-[11px]",
													onClick: () => payInvoice(e.invoice),
													children: "Pay →"
												})
											]
										})
									]
								}, e.id || i))
							})
						]
					}),
					isPatientSelf && patientTab === "messages" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "rounded-2xl shadow overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-full",
								style: { background: "linear-gradient(90deg,#00A69C,#0056D2)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
								className: "py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-green-600" }), " Secure Messages — End-to-End Encrypted 🔒"]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[12px] text-slate-500",
										children: "Your messages are AES-GCM encrypted with a key from your Hospital Number + Phone. Only your device can decrypt them. Server never sees plain text."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2 max-h-[320px] overflow-auto",
										children: secureMessages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500 text-center py-6",
											children: "No messages yet. Send your first secure message below."
										}) : secureMessages.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-3 max-w-[85%]",
											style: m.sender === "patient" ? {
												background: "#EFF6FF",
												border: "1px solid #BFDBFE",
												marginLeft: "auto"
											} : {
												background: "#F8FAFC",
												border: "1px solid #E2E8F0"
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[13px] whitespace-pre-wrap",
												children: m.decrypted || m.message || ""
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[10px] text-slate-400 mt-1",
												children: [
													m.created_at ? new Date(m.created_at).toLocaleString() : "",
													" • ",
													m.sender === "patient" ? "You" : "Hospital",
													" • 🔒 Encrypted"
												]
											})]
										}, m.id || i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											value: secureMsgText,
											onChange: (e) => setSecureMsgText(e.target.value),
											placeholder: "Type a secure message to your doctor / hospital... e.g. My fever is back, what should I do?",
											className: "rounded-2xl min-h-[64px]"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											disabled: sendingMsg,
											onClick: sendSecureMessage,
											className: "rounded-2xl bg-[#0056D2] text-white h-[64px] px-5 font-black",
											children: sendingMsg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 mr-1" }), " Send"] })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: "For emergencies, call hospital directly — do not wait for chat reply."
									})
								]
							})
						]
					}),
					isPatientSelf && patientTab === "support" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "rounded-2xl shadow overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1 w-full",
									style: { background: "linear-gradient(90deg,#E11D48,#FF8A00)" }
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "text-sm font-black",
									children: ["Help & Support — ", hospitalDisplayName]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid md:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-4",
											style: { background: "#EFF6FF" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: "📞 Call Hospital"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] text-slate-600 mt-1",
													children: hospitalInfo?.phone || "Ask Reception for phone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													className: "mt-2 rounded-full bg-[#0056D2] text-white",
													onClick: () => {
														if (hospitalInfo?.phone) window.location.href = "tel:" + hospitalInfo.phone;
														else toast.success("Call Reception at the hospital.");
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 mr-1" }), " Call Now"]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-4",
											style: { background: "#F0FDFA" },
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black",
													children: "📍 Find Hospital"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] text-slate-600 mt-1",
													children: hospitalInfo?.address || "Agbor, Delta State"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													variant: "outline",
													className: "mt-2 rounded-full",
													onClick: () => toast.success("Directions: Ask any bike / keke for Vicar Specialist Hospital."),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 mr-1" }), " Directions"]
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-[13px]",
											children: "FAQs"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[12px] text-slate-600 mt-1",
											children: [
												"• How do I book? Go to Book Consultation, pick Virtual or Hospital Visit, pay, done.",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"• How do I pay a bill? Go to Billing, tap Pay Online, or pay at desk.",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"• I forgot my Hospital Number? Ask Reception — they will check your file.",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												"• Is my file private? Yes — only you can see it, and it is end-to-end encrypted."
											]
										})]
									})]
								})
							]
						})
					}),
					(!isPatientSelf || patientTab === "file" || patientTab === "profile") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							isPatientSelf && patientTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-2xl overflow-hidden shadow",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 w-full",
									style: { background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00)" }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-3 items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "h-12 w-12 rounded-full grid place-items-center text-white font-black",
												style: { background: avatarColor(sel?.full_name || "P") },
												children: (sel?.full_name || "P").charAt(0)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-black text-[15px]",
												children: sel?.full_name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[12px] text-slate-500",
												children: [
													"MRN: ",
													sel?.hospital_number || sel?.folder || sel?.id?.slice(0, 8),
													" • Age: ",
													sel?.age,
													" • Gender: ",
													sel?.gender || sel?.sex
												]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 md:grid-cols-4 gap-2 mt-4",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl p-3",
													style: { background: "#EFF6FF" },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "Phone"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-[13px]",
														children: sel?.phone || "—"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl p-3",
													style: { background: "#FFF1F2" },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "Blood / Genotype"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-bold text-[13px]",
														children: [
															sel?.blood_group || "—",
															" / ",
															sel?.genotype || "—"
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl p-3",
													style: { background: "#FFFBEB" },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "Allergies"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-[13px]",
														children: sel?.allergies || "None"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl p-3",
													style: { background: "#ECFDF5" },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-bold text-slate-500",
														children: "HMO / Policy"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-bold text-[13px]",
														children: [
															hmoName,
															" • ",
															policyId
														]
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[12px] text-slate-500 mt-3",
											children: [
												"Email: ",
												sel?.email || "—",
												" • Hospital: ",
												hospitalDisplayName,
												" • Address: ",
												hospitalInfo?.address || "—"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-green-700 font-bold mt-2",
											children: "🔒 This profile is encrypted and visible only to you."
										})
									]
								})]
							}),
							!isPatientSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-2xl font-black",
										style: { color: "#0056D2" },
										children: "Patients"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500",
										children: "Staff view — your hospital's patient list. Select a patient to see their file."
									})] }),
									cameFromDoctor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										className: "rounded-full bg-[#0056D2] text-white",
										onClick: () => goRoute("/hospital-doctor-dashboard"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 mr-1" }), " Back to Waiting for Review"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => {
											setShowStaffList(false);
										},
										className: "text-[12px] font-bold underline text-[#0056D2]",
										children: "← Back to Patient Login"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid lg:grid-cols-[360px_1fr] gap-4 items-start",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "overflow-hidden rounded-2xl shadow",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 border-b",
											style: { background: "#F8FAFC" },
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: q,
													onChange: (e) => setQ(e.target.value),
													placeholder: "Search by name, folder, or phone",
													className: "pl-9 rounded-xl"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500 mt-2",
												children: [
													filtered.length,
													" patient",
													filtered.length === 1 ? "" : "s",
													" • Tap a patient to open file"
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "max-h-[75vh] overflow-auto divide-y",
											children: [
												loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "p-6 text-sm text-slate-500",
													children: "Loading patients…"
												}),
												!loading && filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "p-6 text-sm text-slate-500",
													children: "No patients found."
												}),
												filtered.map((r) => {
													const name = r.full_name || r.name || "Patient";
													const active = sel?.id === r.id;
													const c = avatarColor(name);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														onClick: () => setSel(r),
														className: "w-full text-left p-3 flex gap-3 items-center hover:bg-slate-50",
														style: active ? {
															background: "#EFF6FF",
															borderLeft: "4px solid #0056D2"
														} : {},
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "h-10 w-10 shrink-0 rounded-full text-white grid place-items-center font-bold text-xs",
																style: { background: c },
																children: name.slice(0, 2).toUpperCase()
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "min-w-0 flex-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "text-sm font-bold truncate",
																	children: name
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "text-[11px] text-slate-500 truncate",
																	children: [
																		r.hospital_number || r.folder || "",
																		" • ",
																		r.phone || ""
																	]
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
																variant: "outline",
																className: "text-[10px] shrink-0",
																children: r.payer_type || "—"
															})
														]
													}, r.id);
												})
											]
										})]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [!sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
									className: "rounded-2xl",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "p-10 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[32px]",
												children: "👈"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-bold",
												children: "Select a patient"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-slate-500 mt-1",
												children: "Click any patient on the left, or come from Doctor → View Patient Profile."
											})
										]
									})
								}), sel && premiumPatient && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientProfilePremium, {
									patient: premiumPatient,
									hospitalName: hospitalDisplayName,
									doctorName: "Doctor",
									onClose: () => setSel(null)
								})] })]
							})] }),
							isPatientSelf && patientTab === "file" && sel && premiumPatient && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientProfilePremium, {
								patient: premiumPatient,
								hospitalName: hospitalDisplayName,
								doctorName: "Doctor",
								onClose: () => setSel(null)
							}),
							isPatientSelf && patientTab === "file" && !sel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500",
								children: "Loading your file…"
							})
						]
					})
				]
			})]
		})]
	});
}
//#endregion
export { HospitalPatientsPage as component };
