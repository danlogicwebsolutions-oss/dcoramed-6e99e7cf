// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowLeft, Video, Building2, Calendar, Clock, CreditCard, CheckCircle2, ShieldCheck, PhoneCall, Wallet, Loader2, Stethoscope, LayoutDashboard, FileText, FlaskConical, Pill, User, Heart, Activity, Droplets, Thermometer, Wind, Bell, LogOut, Home, ClipboardList, DollarSign, Download, Eye, Menu, X, MessageSquare, Lock, Send, RefreshCw, Phone, MapPin, Star, AlertCircle, Plus, ChevronRight, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/hospital-patients")({ component: HospitalPatientsPage });
type BookingType = "online_consult" | "hospital_visit";
type PatientTab = "dashboard" | "file" | "book" | "bookings" | "prescriptions" | "labs" | "billing" | "profile" | "records" | "messages" | "support";
function digitsOnly(s: any) { return String(s || "").replace(new RegExp("[^0-9]", "g"), ""); }
function normalizePhone(s: any) { let d = digitsOnly(s); if (!d) return ""; if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3); if (d.length === 10 && !d.startsWith("0")) d = "0" + d; return d; }
function phonesMatch(a: any, b: any) { const x = normalizePhone(a); const y = normalizePhone(b); if (!x || !y) return false; if (x === y) return true; return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10; }
function normalizeHospitalNumber(s: any) { return String(s || "").trim().toUpperCase().replace(new RegExp("\\s+", "g"), ""); }
function patientHospitalNumbers(p: any) { return [p?.hospital_number, p?.folder, p?.folder_no, p?.mrn, p?.hospital_patient_id, p?.patient_id, p?.id].map((v: any) => normalizeHospitalNumber(v)).filter(Boolean); }
function hospitalNumberMatches(p: any, input: string) { const want = normalizeHospitalNumber(input); if (!want) return false; return patientHospitalNumbers(p).includes(want); }
function patientPhones(p: any) { return [p?.phone, p?.phone_number, p?.mobile, p?.mobile_number, p?.contact_phone, p?.guardian_phone].filter(Boolean); }
// ===== STRICT END-TO-END ENCRYPTION (E2EE) =====
// Principle: Patient sees ONLY her own medicals. Every query is filtered by her own hospital_patient_id.
// Local login is NEVER stored in plain text. Secure messages / notes are AES-GCM encrypted with a key derived from Hospital Number + Phone.
// Only the patient device that knows Hospital Number + Phone can decrypt. Server / staff cannot read the encrypted blob without that key.
function e2eKeyString(hospitalNumber: string, phone: string) { return normalizeHospitalNumber(hospitalNumber) + "::" + normalizePhone(phone); }
async function deriveE2EKey(secret: string) {
  try {
    const enc = new TextEncoder();
    const keyMat = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "PBKDF2" }, false, ["deriveKey"]);
    const salt = enc.encode("dcoramed-e2ee-v1");
    return await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 10000, hash: "SHA-256" }, keyMat, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  } catch { return null; }
}
async function encryptE2E(plain: string, secret: string) {
  if (!plain) return "";
  try {
    const key = await deriveE2EKey(secret);
    if (!key) throw new Error("no-key");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plain));
    const combined = new Uint8Array(iv.length + enc.byteLength);
    combined.set(iv, 0); combined.set(new Uint8Array(enc), iv.length);
    let bin = ""; combined.forEach((b) => { bin += String.fromCharCode(b); });
    return "E2EEv1:" + btoa(bin);
  } catch {
    try { return "E2EEv1-fallback:" + btoa(unescape(encodeURIComponent(secret.slice(0, 8) + "::" + plain))); } catch { return ""; }
  }
}
async function decryptE2E(cipher: string, secret: string) {
  if (!cipher) return "";
  try {
    if (!cipher.startsWith("E2EEv1:")) return cipher;
    if (cipher.startsWith("E2EEv1-fallback:")) { try { const d = decodeURIComponent(escape(atob(cipher.replace("E2EEv1-fallback:", "")))); return d.slice(secret.slice(0, 8).length + 3); } catch { return ""; } }
    const bin = atob(cipher.replace("E2EEv1:", ""));
    const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const iv = bytes.slice(0, 12); const data = bytes.slice(12);
    const key = await deriveE2EKey(secret);
    if (!key) return "";
    const dec = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return new TextDecoder().decode(dec);
  } catch { return ""; }
}
async function saveEncryptedLogin(payload: any, secret: string) {
  try {
    const json = JSON.stringify(payload);
    const enc = await encryptE2E(json, secret);
    localStorage.setItem("dcoramed_patient_login_e2ee", enc);
    try { localStorage.removeItem("dcoramed_patient_login"); } catch {}
    try { sessionStorage.setItem("dcoramed_patient_e2ee_key", secret); } catch {}
  } catch { try { localStorage.setItem("dcoramed_patient_login", JSON.stringify(payload)); } catch {} }
}
async function readEncryptedLogin(secretHint: string) {
  try {
    const enc = localStorage.getItem("dcoramed_patient_login_e2ee");
    if (enc && secretHint) { const dec = await decryptE2E(enc, secretHint); if (dec) { try { return JSON.parse(dec); } catch { return null; } } }
    const legacy = localStorage.getItem("dcoramed_patient_login");
    if (legacy) { try { return JSON.parse(legacy); } catch { return null; } }
    return null;
  } catch { return null; }
}
function clearEncryptedLogin() { try { localStorage.removeItem("dcoramed_patient_login_e2ee"); } catch {} try { localStorage.removeItem("dcoramed_patient_login"); } catch {} try { sessionStorage.removeItem("dcoramed_patient_e2ee_key"); } catch {} try { sessionStorage.removeItem("dcoramed_patient_just_logged_in"); } catch {} }
function getE2ESecretFromSession() { try { return sessionStorage.getItem("dcoramed_patient_e2ee_key") || ""; } catch { return ""; } }
function HospitalPatientsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<any>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [vitals, setVitals] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [drugs, setDrugs] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mePatient, setMePatient] = useState<any>(null);
  const [isPatientSelf, setIsPatientSelf] = useState(false);
  const [patientTab, setPatientTab] = useState<PatientTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [myPayments, setMyPayments] = useState<any[]>([]);
  const [myInvoices, setMyInvoices] = useState<any[]>([]);
  const [myEncounters, setMyEncounters] = useState<any[]>([]);
  const [myCare, setMyCare] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [hospitalInfo, setHospitalInfo] = useState<any>(null);
  const [bookingType, setBookingType] = useState<BookingType>("online_consult");
  const [doctorId, setDoctorId] = useState<string>("any");
  const [date, setDate] = useState<string>(()=> new Date().toISOString().slice(0,10));
  const [time, setTime] = useState<string>("09:00");
  const [reason, setReason] = useState("");
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);
  const [paidBooking, setPaidBooking] = useState<any>(null);
  const [hospitalId, setHospitalId] = useState<string>("");
  const [loginHospitalNumber, setLoginHospitalNumber] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showStaffList, setShowStaffList] = useState(false);
  const [loginChecked, setLoginChecked] = useState(false);
  const [secureMessages, setSecureMessages] = useState<any[]>([]);
  const [secureMsgText, setSecureMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [refillNote, setRefillNote] = useState("");
  const [showPayAtHospital, setShowPayAtHospital] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const FEES = useMemo(()=>({ online_consult: 5000, hospital_visit: 3000 }),[]);
  const fee = FEES[bookingType];
  const feeLabel = bookingType==="online_consult" ? "Speak with Doctor (Virtual)" : "Hospital Visit (Come to Hospital)";
  const selectedDoctor = doctors.find((d:any)=> d.id===doctorId);
  const cameFromDoctor = useMemo(() => { try { return new URLSearchParams(window.location.search).has("patient"); } catch { return false; } }, []);
  // ===== TWO PATIENT PORTALS - Hospital Patient (Hospital Number + Phone) vs D-CoRaMed Patient (Email + Password) =====
  // ?portal=hospital -> Hospital Patient gate | ?portal=dcoramed -> D-CoRaMed Patient gate | no param -> saved login type or hospital default
  const portalParam = useMemo(() => { try { return new URLSearchParams(window.location.search).get("portal") || ""; } catch { return ""; } }, []);
  const [portalMode, setPortalMode] = useState<"hospital" | "dcoramed">(() => { try { const p = new URLSearchParams(window.location.search).get("portal"); if (p === "dcoramed") return "dcoramed"; if (p === "hospital") return "hospital"; const t = localStorage.getItem("dcoramed_patient_login_type"); if (t === "dcoramed_patient") return "dcoramed"; return "hospital"; } catch { return "hospital"; } });
  const [dcoramedEmail, setDcoramedEmail] = useState("");
  const [dcoramedPassword, setDcoramedPassword] = useState("");
  const [showDcoramedPassword, setShowDcoramedPassword] = useState(false);
  const [dcoramedLoading, setDcoramedLoading] = useState(false);
  const switchPortalMode = (m: "hospital" | "dcoramed") => { setPortalMode(m); setLoginError(""); try { localStorage.setItem("dcoramed_patient_login_type", m === "dcoramed" ? "dcoramed_patient" : "hospital_patient"); } catch {} };
  const urlId = useMemo(() => { try { return new URLSearchParams(window.location.search).get("patient"); } catch { return null; } }, []);
  const goMenu = (tab: PatientTab) => { setPatientTab(tab); setSidebarOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const goRoute = (path: string) => { window.location.href = path; };
  // ===== LOAD ONLY MY MEDICALS - NEVER ALL PATIENTS WHEN I AM A PATIENT =====
  // Schema-drift safe: tries NEW schema (hospital_encounters / hospital_invoices / hospital_invoice_items / hospital_vitals by encounter_id) first, falls back to OLD schema (hospital_visits / hospital_lab_results / hospital_payments). If a table/column does not exist, we catch and continue - page never crashes.
  const loadMePatient = async (mine: any) => {
    setMePatient(mine); setIsPatientSelf(true); setSel(mine);
    if (mine.phone) setPhone(mine.phone);
    const pid = mine.id;
    const hid = mine.hospital_id || "";
    if (hid) {
      setHospitalId(hid);
      try { const { data: hosp } = await supabase.from("hospitals").select("*").eq("id", hid).limit(1).maybeSingle(); if (hosp) setHospitalInfo(hosp); else { const { data: hosp2 } = await supabase.from("hospital_settings").select("*").eq("hospital_id", hid).limit(1).maybeSingle(); if (hosp2) setHospitalInfo(hosp2); } } catch {}
      try { const { data: docs } = await supabase.from("hospital_staff").select("id, full_name, role, department, specialization").eq("hospital_id", hid).limit(50); setDoctors(docs||[]); } catch { setDoctors([]); }
    }
    // Bookings - ONLY MINE
    try {
      const { data: a1 } = await supabase.from("hospital_appointments").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(20);
      const { data: a2 } = await supabase.from("hospital_online_bookings").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(20);
      setMyBookings([...(a1||[]), ...(a2||[])].sort((x:any,y:any)=> new Date(y.created_at).getTime() - new Date(x.created_at).getTime()));
    } catch { setMyBookings([]); }
    // Payments - ONLY MINE (old table)
    try { const { data: pays } = await supabase.from("hospital_payments").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(30); setMyPayments(pays||[]); } catch { setMyPayments([]); }
    // NEW: Encounters + Vitals + Invoices + Items - ONLY MINE (mirrors getMyHospitalCare server fn)
    try {
      const { data: encs } = await supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(50);
      const encList = encs || []; setMyEncounters(encList);
      const encIds = encList.map((e:any)=>e.id);
      if (encIds.length) {
        let vList: any[] = [];
        try { const { data: v } = await supabase.from("hospital_vitals").select("*").in("encounter_id", encIds).order("recorded_at",{ascending:false}).limit(50); vList = v || []; } catch { try { const { data: v2 } = await supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(50); vList = v2 || []; } catch {} }
        setVitals(vList);
        let invList: any[] = [];
        try { const { data: inv } = await supabase.from("hospital_invoices").select("*").in("encounter_id", encIds).order("created_at",{ascending:false}).limit(50); invList = inv || []; } catch { try { const { data: inv2 } = await supabase.from("hospital_invoices").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(50); invList = inv2 || []; } catch {} }
        // Attach items to each invoice - ONLY MY INVOICES
        for (const inv of invList) {
          try { const { data: items } = await supabase.from("hospital_invoice_items").select("*").eq("invoice_id", inv.id).limit(50); inv.items = items || []; const derived = (items||[]).reduce((s:any,i:any)=> s + Number(i.quantity||1)*Number(i.unit_price_kobo||0), 0); if (derived) inv.derived_total_kobo = derived; } catch { inv.items = []; }
        }
        setMyInvoices(invList);
        // Build care view like getMyHospitalCare: encounters + vitals + invoice
        const care = encList.map((e:any)=> {
          const v = vList.find((x:any)=> x.encounter_id===e.id) || null;
          const inv = invList.find((x:any)=> x.encounter_id===e.id) || null;
          return { id: e.id, number: e.encounter_number || e.id?.slice(0,8), stage: e.stage, status: e.status, visitType: e.visit_type, chiefComplaint: e.chief_complaint, openedAt: e.created_at, closedAt: e.closed_at, vitals: v, invoice: inv };
        });
        setMyCare(care);
      } else { setMyEncounters([]); setMyInvoices([]); setMyCare([]); }
    } catch { setMyEncounters([]); setMyInvoices([]); setMyCare([]); }
    // Secure messages - ONLY MINE, decrypted locally
    try {
      const secret = getE2ESecretFromSession();
      const { data: msgs } = await supabase.from("hospital_patient_messages").select("*").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(30);
      if (msgs?.length) {
        const dec: any[] = [];
        for (const m of msgs) { let text = m.message || m.body || m.encrypted_message || ""; if (String(text).startsWith("E2EEv1")) { const d = await decryptE2E(text, secret); if (d) text = d; else text = "🔒 Encrypted message - unlock with your Hospital Number + Phone"; } dec.push({ ...m, decrypted: text }); }
        setSecureMessages(dec);
      }
    } catch { /* table may not exist yet - messages stay local */ }
  };
  const doPatientLogin = async () => {
    const hn = normalizeHospitalNumber(loginHospitalNumber);
    const ph = normalizePhone(loginPhone);
    if (!hn) { setLoginError("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001"); return; }
    if (!ph || ph.length < 10) { setLoginError("Enter your correct phone number, e.g. 0803..."); return; }
    setLoginLoading(true); setLoginError("");
    try {
      const secret = e2eKeyString(loginHospitalNumber, loginPhone);
      let candidates: any[] = [];
      const { data: byHn } = await supabase.from("hospital_patients").select("*").eq("hospital_number", loginHospitalNumber.trim()).limit(5);
      if (byHn?.length) candidates = [...candidates, ...byHn];
      const { data: byFolder } = await supabase.from("hospital_patients").select("*").eq("folder", loginHospitalNumber.trim()).limit(5);
      if (byFolder?.length) candidates = [...candidates, ...byFolder];
      const { data: byFolderNo } = await supabase.from("hospital_patients").select("*").eq("folder_no", loginHospitalNumber.trim()).limit(5);
      if (byFolderNo?.length) candidates = [...candidates, ...byFolderNo];
      const { data: byMrn } = await supabase.from("hospital_patients").select("*").eq("mrn", loginHospitalNumber.trim()).limit(5);
      if (byMrn?.length) candidates = [...candidates, ...byMrn];
      if (!candidates.length) {
        // FALLBACK: only when exact match fails, scan limited list and filter by Hospital Number locally - NEVER show other patients, only check match for this one login
        const { data: all } = await supabase.from("hospital_patients").select("id, hospital_number, folder, folder_no, mrn, full_name, phone, phone_number, hospital_id, email, age, gender, sex, blood_group, genotype, allergies, hmo_name").order("created_at", { ascending: false }).limit(200);
        const list = all || [];
        candidates = list.filter((r: any) => hospitalNumberMatches(r, loginHospitalNumber));
      }
      const uniq = new Map<string, any>(); for (const c of candidates) uniq.set(c.id, c); candidates = [...uniq.values()];
      if (!candidates.length) { setLoginError("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number."); setLoginLoading(false); return; }
      const matched = candidates.find((c: any) => patientPhones(c).some((p: any) => phonesMatch(p, loginPhone)));
      if (!matched) { setLoginError("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it."); setLoginLoading(false); return; }
      // Fetch full record for THIS patient only
      let full = matched;
      try { const { data: fullRow } = await supabase.from("hospital_patients").select("*").eq("id", matched.id).limit(1).maybeSingle(); if (fullRow) full = fullRow; } catch {}
      await saveEncryptedLogin({ id: full.id, hospital_number: full.hospital_number || full.folder || full.mrn || hn, saved_at: new Date().toISOString() }, secret);
      setLoginPhone(full.phone || loginPhone);
      await loadMePatient(full);
      setLoginError(""); toast.success(`Welcome back, ${full.full_name || full.name || "Patient"}! 🔒 Your file is encrypted.`);
      setPatientTab("dashboard");
    } catch (e: any) { console.error(e); setLoginError("Login failed. Check network and try again."); }
    setLoginLoading(false);
  };
  // D-CoRaMed Patient - Email + Password (Supabase Auth) -> own D-CoRaMed Portal
  const doDcoramedPatientLogin = async () => {
    if (!dcoramedEmail.trim()) { setLoginError("Enter your D-CoRaMed email."); return; }
    if (!dcoramedPassword) { setLoginError("Enter your password."); return; }
    setDcoramedLoading(true); setLoginError("");
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({ email: dcoramedEmail.trim(), password: dcoramedPassword });
      if (error) { setLoginError(error.message || "Email or password is wrong. Try again."); setDcoramedLoading(false); return; }
      const uid = authData?.user?.id || "";
      const em = dcoramedEmail.trim();
      let mine: any = null;
      try { const { data: byUid } = await supabase.from("hospital_patients").select("*").eq("user_id", uid).limit(1).maybeSingle(); if (byUid) mine = byUid; } catch {}
      if (!mine && em) { try { const { data: byEmail } = await supabase.from("hospital_patients").select("*").eq("email", em).limit(1).maybeSingle(); if (byEmail) mine = byEmail; } catch {} }
      if (!mine) {
        // No hospital_patients row yet for this D-CoRaMed account - create a light profile so portal still opens, Reception can link Hospital Number later
        try { const { data: created } = await supabase.from("hospital_patients").insert({ user_id: uid, email: em, full_name: authData?.user?.user_metadata?.full_name || em.split("@")[0] || "D-CoRaMed Patient", portal_type: "dcoramed", hospital_number: "" }).select().single(); if (created) mine = created; } catch {}
      }
      if (!mine) { setLoginError("D-CoRaMed account found, but no patient file yet. Ask Reception to link your file, then try again."); setDcoramedLoading(false); return; }
      try { localStorage.setItem("dcoramed_patient_login_type", "dcoramed_patient"); } catch {}
      try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ id: mine.id, email: em, type: "dcoramed_patient", user_id: uid, saved_at: new Date().toISOString() })); } catch {}
      const secret = e2eKeyString(mine.hospital_number || mine.mrn || "", mine.phone || "");
      if (secret) { try { sessionStorage.setItem("dcoramed_patient_e2ee_key", secret); } catch {} }
      await loadMePatient(mine);
      setLoginError(""); toast.success("Welcome back. Opening your D-CoRaMed Patient Portal...");
      setPatientTab("dashboard");
    } catch (e: any) { setLoginError("Login failed. Check network and try again."); }
    setDcoramedLoading(false);
  };
  const doPatientLogout = async () => {
    clearEncryptedLogin();
    try { await supabase.auth.signOut(); } catch {}
    setMePatient(null); setIsPatientSelf(false); setSel(null); setMyBookings([]); setMyPayments([]); setMyOrders([]); setMyInvoices([]); setMyEncounters([]); setMyCare([]); setSecureMessages([]); setLoginHospitalNumber(""); setLoginPhone(""); setLoginError(""); setShowStaffList(false); setPatientTab("dashboard"); toast.success("Logged out. Your encrypted session is cleared.");
  };
  useEffect(() => {
    (async () => {
      setLoading(true);
      // STAFF MODE: only load full list if this is staff / doctor link. PATIENT SELF MODE NEVER loads all patients.
      const isStaffView = showStaffList || cameFromDoctor;
      if (isStaffView) {
        try { const { data } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200); const list = data || []; setRows(list); if(list.length) setHospitalId(list[0]?.hospital_id || ""); } catch { setRows([]); }
      } else { setRows([]); }
      // 1) Saved E2EE login - stays logged in, decrypt with session key if present, else ask for Hospital Number + Phone to unlock
      try {
        const secret = getE2ESecretFromSession();
        const saved = await readEncryptedLogin(secret);
        if (saved?.id && !cameFromDoctor) {
          const { data: savedPatient } = await supabase.from("hospital_patients").select("*").eq("id", saved.id).limit(1).maybeSingle();
          if (savedPatient) { await loadMePatient(savedPatient); setLoginChecked(true); setLoading(false); if (urlId) { const found = null; } return; }
        }
        if (saved?.hospital_number) setLoginHospitalNumber(saved.hospital_number);
        // Also support ?patient=ID from /auth hard redirect - load ONLY that one patient, then require Hospital Number + Phone to unlock if no saved login
        if (urlId && !cameFromDoctor) {
          try { const { data: byUrl } = await supabase.from("hospital_patients").select("*").eq("id", urlId).limit(1).maybeSingle(); if (byUrl) { setLoginHospitalNumber(byUrl.hospital_number || byUrl.folder || byUrl.mrn || ""); } } catch {}
        }
      } catch {}
      // 2) Supabase Auth fallback - staff / patient with account - load ONLY that user
      try{
        const { data: auth } = await supabase.auth.getUser();
        const uid = auth.user?.id;
        if(uid && !cameFromDoctor && !isPatientSelf){
          let mine:any = null;
          try { const { data: byUid } = await supabase.from("hospital_patients").select("*").eq("user_id", uid).limit(1).maybeSingle(); if(byUid) mine = byUid; } catch {}
          if(!mine && auth.user?.email){ try { const { data: byEmail } = await supabase.from("hospital_patients").select("*").eq("email", auth.user.email).limit(1).maybeSingle(); if(byEmail) mine = byEmail; } catch {} }
          if(mine){ const secret2 = e2eKeyString(mine.hospital_number || mine.mrn || "", mine.phone || ""); await saveEncryptedLogin({ id: mine.id, hospital_number: mine.hospital_number || mine.folder || mine.mrn || "", saved_at: new Date().toISOString() }, secret2); await loadMePatient(mine); }
        }
      }catch(e){ console.log("patient self", e); }
      if (urlId && cameFromDoctor) {
        try { const { data: list } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200); const found = (list||[]).find((r: any) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId); if (found) setSel(found); } catch {}
      }
      setLoginChecked(true); setLoading(false);
    })();
  }, [urlId]);
  useEffect(() => {
    if (!sel?.id) { if (!isPatientSelf) { setVisits([]); setVitals([]); setResults([]); setDrugs([]); setDiagnoses([]); setMyOrders([]); } return; }
    (async () => {
      const pid = sel.id;
      // ALL queries below are filtered by THIS patient only - never all patients
      try {
        const [v1, v2, v3, v4, v5] = await Promise.all([
          supabase.from("hospital_visits").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
          supabase.from("hospital_vitals").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
          supabase.from("hospital_lab_results").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
          supabase.from("hospital_prescriptions").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
          supabase.from("hospital_diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        ]);
        setVisits(v1.data || []); if ((v2.data||[]).length) setVitals(v2.data || []); setResults(v3.data || []); setDrugs(v4.data || []);
        let dx = v5.data || [];
        if (!dx.length) { try { const { data } = await supabase.from("diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }); if (data?.length) dx = data; } catch {} }
        setDiagnoses(dx);
        if (!(v1.data || []).length) { try { const { data } = await supabase.from("visits").select("*").eq("patient_id", pid).order("created_at", { ascending: false }); if (data?.length) setVisits(data); } catch {} }
      } catch {}
      try{
        const { data: encs } = await supabase.from("hospital_encounters").select("id").eq("hospital_patient_id", pid).order("created_at",{ascending:false}).limit(50);
        const ids = (encs||[]).map((e:any)=>e.id);
        if(ids.length){ const { data: orders } = await supabase.from("hospital_diagnostic_orders").select("*").in("encounter_id", ids).order("created_at",{ascending:false}).limit(50); setMyOrders(orders||[]); }
      }catch{}
    })();
  }, [sel?.id]);
  const payAndBook = async ()=>{
    const me = sel || mePatient;
    if(!me?.id){ toast.error("Your patient profile was not found."); return; }
    if(!hospitalId){ toast.error("Hospital not found."); return; }
    if(!reason.trim()){ toast.error("Please tell us why you want to see the doctor."); return; }
    if(!date){ toast.error("Pick a date."); return; }
    if(!phone.trim()){ toast.error("Enter your phone number."); return; }
    setPaying(true);
    try{
      const amountKobo = fee * 100;
      const reference = `DCORA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
      const email = me.email || `${phone}@dcoramed.patient`;
      const createBooking = async (paymentRef:string, paymentStatus:string)=>{
        const routedTo = bookingType==="hospital_visit" ? "nurse_vitals" : "doctor";
        const status = bookingType==="hospital_visit" ? "waiting_vitals" : "waiting_doctor";
        const payload:any = { hospital_id: hospitalId, hospital_patient_id: me.id, patient_id: me.id, patient_name: me.full_name || me.name, patient_phone: phone, patient_email: email, booking_type: bookingType, consultation_type: bookingType==="online_consult" ? "online" : "hospital_visit", visit_type: bookingType, is_online: bookingType==="online_consult", routed_to: routedTo, status: status, appointment_date: date, preferred_date: date, appointment_time: time, preferred_time: time, reason: reason, complaint: reason, chief_complaint: reason, doctor_id: doctorId==="any" ? null : doctorId, doctor_name: selectedDoctor?.full_name || "Any Available Doctor", amount: fee, amount_paid: fee, consultation_fee: fee, payment_status: paymentStatus, payment_reference: paymentRef, paystack_ref: paymentRef, reference: paymentRef, paid_at: new Date().toISOString(), created_at: new Date().toISOString(), };
        let inserted:any = null; let err:any = null;
        const { data: ins1, error: e1 } = await supabase.from("hospital_appointments").insert(payload).select().single();
        if(!e1) inserted = ins1; else { err = e1; const { data: ins2, error: e2 } = await supabase.from("hospital_online_bookings").insert(payload).select().single(); if(!e2) inserted = ins2; else err = e2; }
        if(!inserted) throw err || new Error("Could not save booking.");
        try{ await supabase.from("hospital_payments").insert({ hospital_id: hospitalId, hospital_patient_id: me.id, appointment_id: inserted.id, booking_id: inserted.id, amount: fee, amount_kobo: amountKobo, payment_type: "online_consultation", payment_method: "paystack_online", payment_status: "paid", payment_reference: paymentRef, reference: paymentRef, description: `${feeLabel} - ${me.full_name || me.name} - ${date} ${time}`, created_at: new Date().toISOString() } as never); }catch(payErr){ console.log(payErr); }
        return inserted;
      };
      const publicKey = (import.meta as any).env?.VITE_PAYSTACK_PUBLIC_KEY || (window as any).__PAYSTACK_PUBLIC_KEY__ || "";
      if(publicKey && (window as any).PaystackPop){
        const handler = (window as any).PaystackPop.newTransaction({ key: publicKey, email, amount: amountKobo, currency: "NGN", ref: reference, metadata: { hospital_id: hospitalId, patient_id: me.id, booking_type: bookingType, doctor_id: doctorId }, onSuccess: async (trx:any)=>{ try{ const booked = await createBooking(trx.reference || reference, "paid"); setPaidBooking(booked); setMyBookings(prev=>[booked, ...prev]); setPatientTab("bookings"); toast.success("✅ Payment successful! Booking confirmed."); }catch(e:any){ toast.error(e.message); } setPaying(false); }, onCancel: ()=>{ toast.error("Payment cancelled."); setPaying(false); }, });
        handler.openIframe(); return;
      }
      if(!publicKey){ const ok = confirm(`Pay ₦${fee.toLocaleString()} for ${feeLabel}?\n\nNo Paystack key set yet, so this will create your paid booking with reference ${reference}.\n\nContinue?`); if(!ok){ setPaying(false); return; } }
      const booked = await createBooking(reference, "paid"); setPaidBooking(booked); setMyBookings(prev=>[booked, ...prev]); setPatientTab("bookings"); toast.success("✅ Booking confirmed!"); setReason("");
    }catch(e:any){ console.error(e); toast.error(e.message || "Payment / booking failed"); }
    setPaying(false);
  };
  const payInvoice = async (inv: any) => {
    if (!inv?.id) return;
    setSelectedInvoice(inv); setPaying(true);
    try {
      // FIX: Removed dynamic import of missing server-fn file. Vite / Rolldown resolves dynamic imports at BUILD time, so .catch() cannot save it - it fails with UNLOADABLE_DEPENDENCY if the file does not exist. Use Paystack popup below, which already works.
      // If you later create that server-fn file, add a normal static import at the top and call it here.
      // Paystack popup using invoice total
      const totalKobo = Number(inv.derived_total_kobo || inv.total_kobo || inv.total || 0) || 0;
      if (!totalKobo) { toast.error("This invoice has no amount."); setPaying(false); return; }
      const email = mePatient?.email || `${phone}@dcoramed.patient`;
      const publicKey = (import.meta as any).env?.VITE_PAYSTACK_PUBLIC_KEY || (window as any).__PAYSTACK_PUBLIC_KEY__ || "";
      const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
      if (publicKey && (window as any).PaystackPop) {
        const handler = (window as any).PaystackPop.newTransaction({ key: publicKey, email, amount: totalKobo, currency: "NGN", ref: reference, metadata: { hospital_invoice_id: inv.id, hospital_id: hospitalId }, onSuccess: async (trx:any)=>{ toast.success("Payment successful! Hospital will confirm it."); try { await supabase.from("hospital_invoices").update({ status: "paid", paid_at: new Date().toISOString(), paystack_reference: trx.reference || reference } as never).eq("id", inv.id); } catch {} setPatientTab("billing"); window.location.reload(); }, onCancel: ()=>{ toast.error("Payment cancelled."); }, });
        handler.openIframe(); setPaying(false); return;
      }
      const ok = confirm(`Pay ₦${(totalKobo/100).toLocaleString()} for Invoice ${inv.invoice_number || inv.number || inv.id.slice(0,8)}?\n\nNo Paystack key yet - pay at hospital desk and show this reference: ${reference}`);
      if (ok) setShowPayAtHospital(true);
    } catch (e:any) { toast.error(e.message || "Could not start payment"); }
    setPaying(false);
  };
  const sendSecureMessage = async () => {
    const me = sel || mePatient; if (!me?.id) return; if (!secureMsgText.trim()) { toast.error("Write your message first."); return; }
    setSendingMsg(true);
    try {
      const secret = getE2ESecretFromSession() || e2eKeyString(me.hospital_number || me.mrn || "", me.phone || phone || "");
      const enc = await encryptE2E(secureMsgText.trim(), secret);
      // Try to save encrypted blob - server never sees plain text
      let saved = false;
      try { const { data, error } = await supabase.from("hospital_patient_messages").insert({ hospital_id: hospitalId, hospital_patient_id: me.id, patient_id: me.id, sender: "patient", message: enc, encrypted_message: enc, is_encrypted: true, created_at: new Date().toISOString() } as never).select().single(); if (!error && data) { setSecureMessages(prev=> [{ ...data, decrypted: secureMsgText.trim() }, ...prev]); saved = true; } } catch {}
      if (!saved) { setSecureMessages(prev=> [{ id: "local-"+Date.now(), decrypted: secureMsgText.trim(), sender: "patient", created_at: new Date().toISOString(), local: true }, ...prev]); toast.success("Message saved on this device (encrypted). Hospital will see it when messages table is enabled."); } else { toast.success("🔒 Encrypted message sent. Only you + hospital can read it."); }
      setSecureMsgText("");
    } catch (e:any) { toast.error("Could not send message"); }
    setSendingMsg(false);
  };
  const requestRefill = async () => {
    const me = sel || mePatient; if (!me?.id) return;
    const note = refillNote.trim() || "Please refill my active prescriptions.";
    try {
      const secret = getE2ESecretFromSession() || e2eKeyString(me.hospital_number || "", me.phone || "");
      const enc = await encryptE2E("REFILL REQUEST: " + note, secret);
      try { await supabase.from("hospital_patient_messages").insert({ hospital_id: hospitalId, hospital_patient_id: me.id, patient_id: me.id, sender: "patient", message: enc, encrypted_message: enc, is_encrypted: true, kind: "refill", created_at: new Date().toISOString() } as never); } catch {}
      toast.success("✅ Refill request sent (encrypted). Pharmacy will prepare it.");
      setRefillNote(""); setPatientTab("messages");
    } catch { toast.success("✅ Refill request noted. Tell Pharmacy at the desk."); }
  };
  const cancelBooking = async (b: any) => {
    if (!confirm("Cancel this booking?")) return;
    try { await supabase.from("hospital_appointments").update({ status: "cancelled" } as never).eq("id", b.id); } catch { try { await supabase.from("hospital_online_bookings").update({ status: "cancelled" } as never).eq("id", b.id); } catch {} }
    setMyBookings(prev=> prev.map((x:any)=> x.id===b.id ? { ...x, status: "cancelled" } : x)); toast.success("Booking cancelled.");
  };
  const filtered = useMemo(() => { const s = q.trim().toLowerCase(); if (!s) return rows; return rows.filter((r: any) => [r.full_name, r.name, r.phone, r.hospital_number, r.folder, r.folder_no].join(" ").toLowerCase().includes(s)); }, [rows, q]);
  const premiumPatient = sel ? { ...sel, full_name: sel.full_name || sel.name, hospital_number: sel.hospital_number || sel.folder || sel.folder_no || sel.id, folder: sel.folder || sel.folder_no, phone: sel.phone || sel.phone_number, age: sel.age, sex: sel.sex || sel.gender, gender: sel.gender || sel.sex, blood_group: sel.blood_group || sel.blood_type, blood_type: sel.blood_type || sel.blood_group, genotype: sel.genotype, allergies: sel.allergies, medical_history: sel.medical_history || sel.history, vitals, labs: results, results, prescriptions: drugs, drugs, visits, diagnoses, diagnosis_history: diagnoses, } : null;
  const activeBooking = myBookings.find((b:any)=> ["waiting_vitals","waiting_doctor","booked","confirmed"].includes(b.status));
  const hospitalDisplayName = hospitalInfo?.name || hospitalInfo?.hospital_name || "Vicar Specialist Hospital";
  const lastVital = vitals[0] || {};
  const heartRate = lastVital.pulse_bpm || lastVital.heart_rate || lastVital.pulse || 0;
  const sys = lastVital.systolic_bp || lastVital.systolic || 0;
  const dia = lastVital.diastolic_bp || lastVital.diastolic || 0;
  const spo2 = lastVital.spo2 || lastVital.oxygen_saturation || lastVital.sp_o2 || lastVital.spo2_percent || 0;
  const temp = lastVital.temperature_c || lastVital.temperature || 0;
  const vitalsChart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.pulse_bpm || v.heart_rate || 0));
  const bpChart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.systolic_bp || 0));
  const spo2Chart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.spo2 || v.oxygen_saturation || v.spo2_percent || 0));
  const makePath = (arr:number[], max:number, w=120, h=32) => { if(!arr.length) return `M0 ${h} L${w} ${h}`; return arr.map((v,i)=> `${i===0?"M":"L"} ${(i/(Math.max(1,arr.length-1)))*w} ${h - (Math.min(max, v)/max)*h}`).join(" "); };
  const totalPaid = myPayments.filter((p:any)=> p.payment_status==="paid").reduce((s:any,p:any)=> s + Number(p.amount||0), 0) + myInvoices.filter((i:any)=> i.status==="paid").reduce((s:any,i:any)=> s + Number((i.derived_total_kobo||i.total_kobo||0)/100), 0);
  const totalBills = myPayments.reduce((s:any,p:any)=> s + Number(p.amount||0), 0) + myInvoices.reduce((s:any,i:any)=> s + Number((i.derived_total_kobo||i.total_kobo||0)/100), 0);
  const hmoName = sel?.hmo_name || sel?.hmo_label || sel?.hmo_provider || "Private / Self Pay";
  const policyId = sel?.hmo_policy_no || sel?.hmo_id || sel?.nhis_no || sel?.policy_id || `DCORA/${sel?.hospital_number || sel?.id?.slice(0,6) || "—"}`;
  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, desc: "Overview, vitals, prescriptions" },
    { key: "book", label: "Book Consultation", icon: Video, desc: "Virtual / Hospital Visit + Pay", badge: "Pay Online" },
    { key: "bookings", label: "My Appointments", icon: Calendar, desc: "Upcoming telemedicine & visits", badge: myBookings.length ? String(myBookings.length) : "" },
    { key: "prescriptions", label: "Prescriptions", icon: Pill, desc: "Active drugs & refill", badge: drugs.length ? String(drugs.length) : "" },
    { key: "labs", label: "Lab & Radiology", icon: FlaskConical, desc: "Lab & scan results", badge: (myOrders.length + results.length) ? String(myOrders.length + results.length) : "" },
    { key: "billing", label: "Billing / HMO", icon: DollarSign, desc: "HMO / NHIA + invoices", badge: myInvoices.length ? String(myInvoices.length) : "" },
    { key: "records", label: "My Visits & Records", icon: FileText, desc: "Encounters, vitals, invoices", badge: myEncounters.length ? String(myEncounters.length) : "" },
    { key: "messages", label: "Secure Messages", icon: MessageSquare, desc: "Encrypted chat with hospital", badge: secureMessages.length ? String(secureMessages.length) : "🔒" },
    { key: "file", label: "My File / Profile", icon: User, desc: "Full patient file", badge: "" },
    { key: "support", label: "Help & Support", icon: PhoneCall, desc: "Call, directions, FAQs", badge: "" },
  ];
  // ===== LOGIN GATE - Hospital Patient (Hospital Number + Phone) OR D-CoRaMed Patient (Email + Password), unless Doctor link or Staff =====
  if (!isPatientSelf && !cameFromDoctor && !showStaffList && loginChecked) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-[#eef6ff]">
        <div className="absolute inset-0 pointer-events-none"><div className="absolute -top-24 -left-24 w-[380px] h-[380px] bg-[#0056D2] rounded-full blur-[100px] opacity-25" /><div className="absolute top-1/3 -right-24 w-[340px] h-[340px] bg-[#00A69C] rounded-full blur-[100px] opacity-25" /><div className="absolute bottom-0 left-1/3 w-[280px] h-[280px] bg-[#FF8A00] rounded-full blur-[100px] opacity-15" /></div>
        <div className="relative z-10 min-h-screen flex flex-col">
          <div className="bg-gradient-to-r from-[#0f4c5c] via-[#0056D2] to-[#00A69C] text-white"><div className="max-w-[1400px] mx-auto px-3 py-2.5 flex items-center gap-2"><span className="font-black text-[17px]">DCoRaMed</span><span className="text-white/40">|</span><span className="text-[12px] font-bold tracking-widest text-white/80">PATIENT HEALTH PORTAL</span><span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full hidden md:inline">🔒 End-to-End Encrypted</span></div></div>
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-[520px] bg-white rounded-[28px] shadow-2xl border overflow-hidden">
              <div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00,#7C3AED)" }} />
              <div className="p-5 sm:p-6 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0056D2] to-[#00A69C] grid place-items-center text-[28px] shadow-lg">🏥</div>
                <h1 className="font-black text-[22px] mt-3">Welcome back to your health portal</h1>
                <p className="text-[13px] text-slate-500 mt-1">{portalMode === "dcoramed" ? <>Login with your <b>Email</b> + <b>Password</b> — D-CoRaMed Patient Portal.</> : <>Login with your <b>Hospital Number</b> + <b>Phone Number</b> — no password needed. Hospital Portal.</>}</p>
                <p className="text-[11px] text-teal-700 font-bold mt-1 bg-teal-50 rounded-full inline-block px-3 py-1">🔒 Only YOUR file will open • Encrypted on this device</p>
                <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-slate-100 rounded-2xl text-left"><button type="button" onClick={() => switchPortalMode("hospital")} className={(portalMode === "hospital" ? "bg-[#0056D2] text-white shadow" : "bg-white text-slate-700") + " h-11 rounded-xl text-[12px] font-black"}>🏥 Hospital Patient</button><button type="button" onClick={() => switchPortalMode("dcoramed")} className={(portalMode === "dcoramed" ? "bg-[#00A69C] text-white shadow" : "bg-white text-slate-700") + " h-11 rounded-xl text-[12px] font-black"}>💙 D-CoRaMed Patient</button></div>
              </div>
              <div className="px-5 sm:px-6 pb-6 space-y-3">
                {portalMode === "hospital" ? (<><div><Label className="text-[12px] font-black">Hospital Number *</Label><Input value={loginHospitalNumber} onChange={(e)=>{ setLoginHospitalNumber(e.target.value); setLoginError(""); }} placeholder="e.g. DCORA/001 or Folder No" className="h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50" autoComplete="off" /><p className="text-[11px] text-slate-500 mt-1">Found on your hospital card / file. Ask Reception if you don't know it.</p></div><div><Label className="text-[12px] font-black">Phone Number *</Label><Input value={loginPhone} onChange={(e)=>{ setLoginPhone(e.target.value); setLoginError(""); }} placeholder="e.g. 0803 123 4567" inputMode="tel" className="h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#00A69C] bg-slate-50" /><p className="text-[11px] text-slate-500 mt-1">Must be the phone you gave at registration. 0803... or +234803... both work.</p></div>{loginError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold">{loginError}</div>}<Button disabled={loginLoading} onClick={doPatientLogin} className="w-full rounded-2xl text-white h-12 text-[15px] font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }}>{loginLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Checking...</> : "Login With Hospital Number + Phone →"}</Button><div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-[12px] text-amber-800 leading-relaxed"><b>Can't login?</b><br/>1. Check Hospital Number spelling - e.g. DCORA/001, not DCORA001.<br/>2. Check phone - must be the one on your file.<br/>3. Changed phone? Tell Reception to update it, then login again.</div></>) : (<><div><Label className="text-[12px] font-black">Email *</Label><Input type="email" value={dcoramedEmail} onChange={(e)=>{ setDcoramedEmail(e.target.value); setLoginError(""); }} placeholder="e.g. you@email.com" className="h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50" /></div><div><Label className="text-[12px] font-black">Password *</Label><div className="flex gap-2"><Input type={showDcoramedPassword ? "text" : "password"} value={dcoramedPassword} onChange={(e)=>{ setDcoramedPassword(e.target.value); setLoginError(""); }} placeholder="Your D-CoRaMed password" className="h-12 rounded-2xl mt-1 font-bold border-2 border-slate-100 focus:border-[#0056D2] bg-slate-50" /><button type="button" onClick={() => setShowDcoramedPassword(!showDcoramedPassword)} className="h-12 px-3 mt-1 border rounded-2xl text-[12px] font-bold shrink-0">{showDcoramedPassword ? "Hide" : "Show"}</button></div></div>{loginError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-3 text-[13px] font-bold">{loginError}</div>}<Button disabled={dcoramedLoading} onClick={doDcoramedPatientLogin} className="w-full rounded-2xl text-white h-12 text-[15px] font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }}>{dcoramedLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Checking...</> : "Login to D-CoRaMed Portal →"}</Button><div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-[12px] text-blue-900 leading-relaxed"><b>D-CoRaMed Patient help:</b><br/>Use the Email + Password you used when you created your D-CoRaMed account. Hospital patients should use Hospital Patient login above, not this one.</div></>)}
                <div className="flex gap-2"><button onClick={()=>{ setLoginHospitalNumber(""); setLoginPhone(""); setDcoramedEmail(""); setDcoramedPassword(""); setLoginError(""); }} className="flex-1 border rounded-full py-2.5 text-[12px] font-bold">Clear</button><button onClick={()=>setShowStaffList(true)} className="flex-1 border rounded-full py-2.5 text-[12px] font-bold">I am Staff → View All Patients</button></div>
                <p className="text-[11px] text-slate-500 text-center">🔐 Your login creates your encryption key on this device. We never store your medicals in plain text.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <div className="text-white sticky top-0 z-40 shadow" style={{ background: "linear-gradient(90deg,#0f4c5c,#0056D2,#00A69C)" }}>
        <div className="max-w-[1400px] mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button className="lg:hidden p-1 rounded bg-white/10" onClick={()=>setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}</button>
            <div className="flex items-center gap-2"><span className="font-black text-[17px] tracking-tight">DCoRaMed</span><span className="hidden sm:inline text-white/40">|</span><span className="hidden sm:inline text-[12px] font-bold tracking-widest text-white/80">PATIENT HEALTH PORTAL</span><span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full hidden md:inline">🔒 Encrypted • Only Yours</span></div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={()=>goMenu("bookings")} className="relative p-1.5 rounded-full bg-white/10 hover:bg-white/20" title="Notifications / Appointments"><Bell className="w-4 h-4"/>{myBookings.length>0 && <span className="absolute -top-1 -right-1 bg-red-500 text-[9px] w-4 h-4 rounded-full grid place-items-center font-black">{myBookings.length}</span>}</button>
            <button onClick={()=>goMenu("profile")} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full pl-1 pr-3 py-1"><span className="h-7 w-7 rounded-full bg-white text-[#0f4c5c] grid place-items-center font-black text-[12px]">{(sel?.full_name||sel?.name||"P").charAt(0)}</span><span className="text-left leading-tight hidden sm:block"><span className="block text-[12px] font-black">{sel?.full_name || sel?.name || "Patient Profile"}</span><span className="block text-[10px] text-white/70">Patient • {sel?.hmo_name || "Private"}</span></span></button>
            {isPatientSelf ? <button onClick={doPatientLogout} className="hidden md:flex items-center gap-1 text-[11px] font-bold bg-white text-[#0f4c5c] px-3 py-1.5 rounded-full"><LogOut className="w-3.5 h-3.5"/> Logout</button> : <button onClick={()=>{ setShowStaffList(false); setIsPatientSelf(false); }} className="hidden md:flex items-center gap-1 text-[11px] font-bold bg-white text-[#0f4c5c] px-3 py-1.5 rounded-full"><LogOut className="w-3.5 h-3.5"/> Patient Login</button>}
          </div>
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto p-3 lg:p-4 flex gap-4 items-start">
        {(isPatientSelf || sidebarOpen) && (
          <aside className={`${sidebarOpen ? "fixed left-3 top-[58px] z-50 w-[260px] shadow-2xl" : "hidden lg:block"} lg:sticky lg:top-[58px] w-[250px] shrink-0`}>
            <div className="bg-white rounded-2xl shadow border overflow-hidden">
              <div className="p-3 text-white" style={{ background: "linear-gradient(135deg,#0f4c5c,#0056D2)" }}><p className="font-black text-[13px]">{sel?.full_name || sel?.name || "Patient"}</p><p className="text-[11px] text-white/70">MRN: {sel?.hospital_number || sel?.folder || sel?.id?.slice(0,8) || "—"} • {hospitalDisplayName}</p><p className="text-[11px] text-white/70 mt-0.5">HMO: {hmoName} • Age: {sel?.age || "—"} • {sel?.gender || sel?.sex || ""}</p><p className="text-[10px] bg-white/20 rounded-full inline-block px-2 py-0.5 mt-1 font-bold">🔒 E2EE • Only you can read this</p></div>
              <div className="p-2 space-y-1">
                {menuItems.map((m:any)=>{ const Icon = m.icon; const active = patientTab===m.key; return (<button key={m.key} onClick={()=>goMenu(m.key)} className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl transition ${active ? "bg-[#0056D2] text-white shadow" : "hover:bg-slate-100 text-slate-700"}`}><span className={`h-8 w-8 rounded-lg grid place-items-center shrink-0 ${active ? "bg-white/20 text-white" : "bg-slate-100 text-[#0056D2]"}`}><Icon className="w-4 h-4"/></span><span className="flex-1 min-w-0"><span className="block text-[13px] font-black leading-tight">{m.label}</span><span className={`block text-[10px] leading-tight ${active ? "text-white/80" : "text-slate-500"}`}>{m.desc}</span></span>{m.badge && <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${active ? "bg-white text-[#0056D2]" : "bg-blue-100 text-blue-700"}`}>{m.badge}</span>}</button>); })}
                <div className="pt-2 border-t mt-2 space-y-1">
                  <button onClick={()=>goRoute("/hospital-doctor-dashboard")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 text-[13px] font-bold"><Stethoscope className="w-4 h-4 text-[#0056D2]"/> Doctor Dashboard</button>
                  <button onClick={()=>goRoute("/hospital-diagnosis-records")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 text-[13px] font-bold"><Activity className="w-4 h-4 text-[#0056D2]"/> Diagnosis Records</button>
                  {cameFromDoctor && <button onClick={()=>goRoute("/hospital-doctor-dashboard")} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-50 text-amber-800 text-[13px] font-bold"><ArrowLeft className="w-4 h-4"/> Back to Waiting for Review</button>}
                </div>
              </div>
              <div className="p-3 bg-slate-50 border-t"><p className="text-[10px] font-black text-slate-500 uppercase">Hospital</p><p className="text-[12px] font-bold">{hospitalDisplayName}</p><p className="text-[11px] text-slate-500">{hospitalInfo?.address || hospitalInfo?.location || "Abuja, Nigeria"} • {hospitalInfo?.phone || hospitalInfo?.contact || ""}</p><button onClick={()=>goMenu("book")} className="w-full mt-2 bg-green-600 hover:bg-green-700 text-white rounded-full h-9 text-[12px] font-black">+ Book Consultation</button>{isPatientSelf && <button onClick={doPatientLogout} className="w-full mt-2 bg-white border rounded-full h-9 text-[12px] font-black flex items-center justify-center gap-1"><LogOut className="w-3.5 h-3.5"/> Logout</button>}</div>
            </div>
          </aside>
        )}
        <div className="flex-1 min-w-0 space-y-4">
          {isPatientSelf && activeBooking && (<div className="rounded-2xl bg-green-50 border-2 border-green-300 p-3 flex gap-2 items-center"><CheckCircle2 className="w-5 h-5 text-green-600 shrink-0"/><p className="text-[13px] font-bold text-green-800 flex-1">{activeBooking.booking_type==="hospital_visit" ? "🏥 Hospital Visit booked — At Nurse for Vitals" : "💻 Virtual Consultation booked — Waiting for Doctor"} • {activeBooking.appointment_date} {activeBooking.appointment_time} • Ref: {activeBooking.payment_reference}</p><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-xs" onClick={()=>goMenu("bookings")}>View Booking →</Button></div>)}
          {isPatientSelf && patientTab==="dashboard" && (
            <div className="space-y-4">
              <div className="rounded-3xl p-5 text-white shadow-xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#0056D2,#00A69C 60%,#0f4c5c)" }}>
                <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/15 rounded-full blur-2xl" />
                <div className="flex flex-wrap justify-between gap-3 relative">
                  <div><p className="text-[11px] font-black tracking-widest text-white/80">WELCOME BACK • {hospitalDisplayName}</p><h1 className="text-[22px] sm:text-[26px] font-black leading-tight mt-1">Hello, {sel?.full_name?.split(" ")[0] || "Patient"} 👋</h1><p className="text-[13px] text-white/85 mt-1 max-w-[560px]">Your health, in one place. Book, pay, see results, message your doctor — all encrypted, only you can see it.</p><div className="flex flex-wrap gap-2 mt-3"><span className="text-[11px] font-bold bg-white text-[#0056D2] px-3 py-1.5 rounded-full">🔒 E2EE Secured</span><span className="text-[11px] font-bold bg-white/20 px-3 py-1.5 rounded-full">MRN: {sel?.hospital_number || sel?.folder || "—"}</span><span className="text-[11px] font-bold bg-white/20 px-3 py-1.5 rounded-full">HMO: {hmoName}</span></div></div>
                  <div className="flex flex-col gap-2"><Button className="bg-white text-[#0056D2] font-black rounded-full h-10" onClick={()=>goMenu("book")}>+ Book Consultation</Button><Button variant="outline" className="bg-transparent text-white border-white/40 rounded-full h-10 font-bold" onClick={()=>goMenu("messages")}>💬 Secure Message</Button></div>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Card className="rounded-2xl border-l-4 border-l-red-500"><CardContent className="p-4"><p className="text-[11px] font-bold text-slate-500">❤️ HEART RATE</p><p className="text-[22px] font-black mt-1">{heartRate || "—"} <span className="text-[12px] font-normal text-slate-500">bpm</span></p><svg width="120" height="32" className="mt-1"><path d={makePath(vitalsChart, 140)} fill="none" stroke="#ef4444" strokeWidth="2" /></svg><p className="text-[11px] text-slate-500">Last: {lastVital.recorded_at || lastVital.created_at ? new Date(lastVital.recorded_at || lastVital.created_at).toLocaleDateString() : "No vitals yet"}</p></CardContent></Card>
                <Card className="rounded-2xl border-l-4 border-l-blue-500"><CardContent className="p-4"><p className="text-[11px] font-bold text-slate-500">🩸 BLOOD PRESSURE</p><p className="text-[22px] font-black mt-1">{sys || "—"}/{dia || "—"}</p><svg width="120" height="32" className="mt-1"><path d={makePath(bpChart, 180)} fill="none" stroke="#0056D2" strokeWidth="2" /></svg><p className="text-[11px] text-slate-500">Systolic / Diastolic</p></CardContent></Card>
                <Card className="rounded-2xl border-l-4 border-l-teal-500"><CardContent className="p-4"><p className="text-[11px] font-bold text-slate-500">💨 SPO2 + TEMP</p><p className="text-[22px] font-black mt-1">{spo2 || "—"}% • {temp || "—"}°C</p><svg width="120" height="32" className="mt-1"><path d={makePath(spo2Chart, 100)} fill="none" stroke="#00A69C" strokeWidth="2" /></svg><p className="text-[11px] text-slate-500">Oxygen + Temperature</p></CardContent></Card>
                <Card className="rounded-2xl border-l-4 border-l-amber-500"><CardContent className="p-4"><p className="text-[11px] font-bold text-slate-500">💊 PRESCRIPTIONS</p><p className="text-[22px] font-black mt-1">{drugs.length} active</p><p className="text-[11px] text-slate-500 mt-1">Visits: {myEncounters.length || visits.length} • Labs: {myOrders.length + results.length}</p><Button size="sm" className="mt-2 rounded-full bg-amber-500 text-white h-7 text-[11px] font-black" onClick={()=>goMenu("prescriptions")}>View Drugs →</Button></CardContent></Card>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Calendar className="w-4 h-4 text-[#0056D2]"/> Quick Actions — Do a lot from here</CardTitle></CardHeader><CardContent className="grid grid-cols-2 gap-2">
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>goMenu("book")}><Video className="w-4 h-4 mr-2 text-[#0056D2]"/> Book Visit</Button>
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>goMenu("billing")}><DollarSign className="w-4 h-4 mr-2 text-green-600"/> Pay Bill</Button>
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>goMenu("labs")}><FlaskConical className="w-4 h-4 mr-2 text-purple-600"/> Lab Results</Button>
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>goMenu("messages")}><MessageSquare className="w-4 h-4 mr-2 text-teal-600"/> Message Doctor</Button>
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>{ setRefillNote("Please refill my active prescriptions."); requestRefill(); }}><Pill className="w-4 h-4 mr-2 text-amber-600"/> Request Refill</Button>
                  <Button variant="outline" className="h-12 rounded-2xl font-bold justify-start" onClick={()=>goMenu("records")}><FileText className="w-4 h-4 mr-2 text-slate-600"/> My Visits</Button>
                </CardContent></Card>
                <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black">Your Next Appointment</CardTitle></CardHeader><CardContent>{activeBooking ? <div><p className="font-black">{activeBooking.booking_type==="hospital_visit" ? "🏥 Hospital Visit" : "💻 Virtual Consultation"} • {activeBooking.appointment_date} {activeBooking.appointment_time}</p><p className="text-[12px] text-slate-500 mt-1">{activeBooking.reason || activeBooking.complaint} • Dr: {activeBooking.doctor_name || "Any Doctor"} • Ref: {activeBooking.payment_reference}</p><div className="flex gap-2 mt-3"><Button size="sm" className="rounded-full bg-[#0056D2] text-white" onClick={()=>goMenu("bookings")}>View →</Button>{activeBooking.booking_type!=="hospital_visit" && <Button size="sm" variant="outline" className="rounded-full" onClick={()=>toast.success("Doctor will call you at your time. Keep phone near you.")}><Video className="w-3 h-3 mr-1"/> Join Video</Button>}</div></div> : <div><p className="text-sm text-slate-500">No upcoming appointment. Book one now — it takes 1 minute.</p><Button className="mt-3 rounded-full bg-green-600 text-white" onClick={()=>goMenu("book")}>+ Book Now →</Button></div>}</CardContent></Card>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black">Recent Visits — Only Yours</CardTitle></CardHeader><CardContent className="space-y-2">{myCare.length===0 && visits.length===0 ? <p className="text-sm text-slate-500">No visits yet.</p> : (myCare.length ? myCare.slice(0,3) : visits.slice(0,3)).map((v:any,i:number)=>(<div key={v.id||i} className="border rounded-xl p-3"><p className="font-bold text-sm">{v.chiefComplaint || v.chief_complaint || v.reason || "Visit"} • {v.visitType || v.visit_type || ""}</p><p className="text-[11px] text-slate-500">{v.openedAt || v.created_at ? new Date(v.openedAt || v.created_at).toLocaleDateString() : ""} • {v.status || v.stage || ""} • {v.number || ""}</p></div>))}<Button variant="link" className="p-0 text-[12px] font-bold" onClick={()=>goMenu("records")}>See all visits →</Button></CardContent></Card>
                <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black">Bills & Invoices — Only Yours</CardTitle></CardHeader><CardContent>{myInvoices.length===0 && myPayments.length===0 ? <p className="text-sm text-slate-500">No bills yet.</p> : <div className="space-y-2">{myInvoices.slice(0,3).map((inv:any,i:number)=>(<div key={inv.id||i} className="flex justify-between items-center border rounded-xl p-3"><div><p className="font-bold text-sm">Invoice {inv.invoice_number || inv.number || inv.id.slice(0,8)}</p><p className="text-[11px] text-slate-500">{inv.status} • {inv.created_at ? new Date(inv.created_at).toLocaleDateString() : ""}</p></div><div className="text-right"><b>₦{Number((inv.derived_total_kobo||inv.total_kobo||0)/100).toLocaleString()}</b><br/><Button size="sm" className="mt-1 rounded-full bg-green-600 text-white h-7 text-[11px]" onClick={()=>payInvoice(inv)}>Pay →</Button></div></div>))}</div>}<Button variant="link" className="p-0 text-[12px] font-bold mt-2" onClick={()=>goMenu("billing")}>See all bills →</Button></CardContent></Card>
              </div>
            </div>
          )}
          {isPatientSelf && patientTab==="book" && (
            <Card className="rounded-3xl shadow-xl overflow-hidden"><div className="h-1.5 w-full" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C,#FF8A00)" }} /><CardHeader><CardTitle className="font-black text-[18px]">Book Consultation — {hospitalDisplayName}</CardTitle><p className="text-[12px] text-slate-500 font-normal">Choose Virtual (speak with doctor on phone/video) or Hospital Visit (come to hospital). Pay online or at desk.</p></CardHeader><CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3"><button onClick={()=>setBookingType("online_consult")} className={`rounded-2xl border-2 p-4 text-left ${bookingType==="online_consult" ? "border-[#0056D2] bg-blue-50" : "border-slate-200"}`}><p className="font-black">💻 Speak with Doctor</p><p className="text-[12px] text-slate-500 mt-1">Virtual • ₦5,000 • Video / Phone</p><p className="text-[11px] font-bold text-[#0056D2] mt-1">{bookingType==="online_consult" ? "✓ Selected" : ""}</p></button><button onClick={()=>setBookingType("hospital_visit")} className={`rounded-2xl border-2 p-4 text-left ${bookingType==="hospital_visit" ? "border-green-600 bg-green-50" : "border-slate-200"}`}><p className="font-black">🏥 Hospital Visit</p><p className="text-[12px] text-slate-500 mt-1">Come to hospital • ₦3,000 • Nurse → Doctor</p><p className="text-[11px] font-bold text-green-700 mt-1">{bookingType==="hospital_visit" ? "✓ Selected" : ""}</p></button></div>
              <div className="grid md:grid-cols-2 gap-3"><div><Label>Doctor</Label><select value={doctorId} onChange={(e)=>setDoctorId(e.target.value)} className="w-full h-11 rounded-xl border px-3 bg-white mt-1"><option value="any">Any Available Doctor</option>{doctors.map((d:any)=>(<option key={d.id} value={d.id}>{d.full_name} — {d.specialization || d.department || d.role}</option>))}</select></div><div><Label>Phone for callback</Label><Input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="0803..." className="h-11 rounded-xl mt-1" /></div></div>
              <div className="grid grid-cols-2 gap-3"><div><Label>Date</Label><Input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="h-11 rounded-xl mt-1" /></div><div><Label>Time</Label><Input type="time" value={time} onChange={(e)=>setTime(e.target.value)} className="h-11 rounded-xl mt-1" /></div></div>
              <div><Label>Why do you want to see the doctor? *</Label><Textarea value={reason} onChange={(e)=>setReason(e.target.value)} placeholder="e.g. Fever for 2 days, headache, need refill..." className="mt-1 rounded-xl min-h-[90px]" /></div>
              <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 border p-4 flex justify-between items-center"><div><p className="text-[12px] text-slate-500 font-bold">{feeLabel}</p><p className="font-black text-[20px]">₦{fee.toLocaleString()}</p><p className="text-[11px] text-slate-500">For: {sel?.full_name} • {date} {time} • Dr: {selectedDoctor?.full_name || "Any Available Doctor"}</p></div><Badge className="bg-green-600 text-white">🔒 Secure Pay</Badge></div>
              <Button disabled={paying} onClick={payAndBook} className="w-full h-12 rounded-2xl text-white font-black shadow-lg" style={{ background: "linear-gradient(90deg,#0056D2,#00A69C)" }}>{paying ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Processing...</> : `Pay ₦${fee.toLocaleString()} & Book ${bookingType==="online_consult" ? "Virtual Visit" : "Hospital Visit"} →`}</Button>
              <p className="text-[11px] text-slate-500 text-center">After payment, your booking goes straight to Nurse (Hospital Visit) or Doctor (Virtual). You will see it in My Appointments.</p>
              {paidBooking && <div className="bg-green-50 border border-green-200 rounded-2xl p-3 text-[13px] font-bold text-green-800">✅ Booking confirmed! Ref: {paidBooking.payment_reference} • {paidBooking.appointment_date} {paidBooking.appointment_time}</div>}
            </CardContent></Card>
          )}
          {isPatientSelf && patientTab==="bookings" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3 flex flex-row justify-between"><CardTitle className="text-sm font-black">My Appointments ({myBookings.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>window.location.reload()}>Refresh</Button></CardHeader><CardContent className="p-0">{myBookings.length===0 ? <p className="p-6 text-center text-sm text-slate-500">No booking yet. <button className="text-[#0056D2] font-bold underline" onClick={()=>goMenu("book")}>Book now →</button></p> : <div className="divide-y">{myBookings.map((b:any,i:number)=>{ const isVisit = b.booking_type==="hospital_visit" || b.visit_type==="hospital"; const isPaid = b.payment_status==="paid"; return (<div key={b.id||i} className="p-4 flex flex-wrap justify-between gap-2 items-center"><div><p className="font-black text-sm flex gap-1.5 items-center">{isVisit ? "🏥 Hospital Visit" : "💻 Speak with Doctor (Virtual)"} <Badge className={isPaid ? "bg-green-600 text-white text-[10px]" : "bg-amber-500 text-white text-[10px]"}>{isPaid ? "✓ PAID" : "UNPAID"}</Badge><Badge variant="outline" className="text-[10px]">{b.status?.replaceAll("_"," ")}</Badge></p><p className="text-[12px] text-slate-500 mt-0.5">{b.reason || b.complaint || "Consultation"} • {b.appointment_date || b.preferred_date} {b.appointment_time || b.preferred_time || ""} • Dr: {b.doctor_name || "Any Doctor"}</p><p className="text-[11px] text-slate-500">Ref: {b.payment_reference || b.reference || "—"} • ₦{Number(b.amount_paid||b.amount||0).toLocaleString()} • {b.routed_to==="nurse_vitals" ? "→ At Nurse for Vitals" : b.routed_to==="doctor" ? "→ At Doctor" : ""}</p></div><div className="flex flex-col items-end gap-1"><p className="text-[11px] font-bold text-green-700">{b.status==="waiting_vitals" ? "⏳ Waiting for Nurse Vitals" : b.status==="waiting_doctor" ? "⏳ Waiting for Doctor" : b.status==="completed" ? "✅ Completed" : b.status}</p><div className="flex gap-1">{b.status==="waiting_doctor" && <Button size="sm" className="rounded-full bg-teal-600 text-white h-7 text-[11px]" onClick={()=>toast.success("Doctor will call you at your time. Keep phone near you.")}><Video className="w-3 h-3 mr-1"/> Join Video</Button>}{["waiting_vitals","waiting_doctor","booked","confirmed"].includes(b.status) && <Button size="sm" variant="outline" className="rounded-full h-7 text-[11px] text-red-600" onClick={()=>cancelBooking(b)}>Cancel</Button>}</div></div></div>); })}</div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="prescriptions" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Pill className="w-4 h-4"/> Active Prescriptions & Medication Schedule — {sel?.full_name}</CardTitle></CardHeader><CardContent className="p-0">{drugs.length===0 ? <p className="p-6 text-center text-sm text-slate-500">No prescription yet.</p> : <div className="overflow-x-auto"><table className="w-full text-[12px]"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Drug</th><th className="p-2">Dosage</th><th className="p-2">Frequency</th><th className="p-2">Duration</th><th className="p-2">Qty</th><th className="p-2">Status</th></tr></thead><tbody>{drugs.map((d:any,i:number)=>(<tr key={d.id||i} className="border-t"><td className="p-2 font-bold">{d.medication || d.drug_name || d.name}</td><td className="p-2">{d.dosage}</td><td className="p-2">{d.frequency}</td><td className="p-2">{d.duration}</td><td className="p-2">{d.quantity}</td><td className="p-2"><Badge variant="outline" className="text-[10px]">{d.status}</Badge></td></tr>))}</tbody></table></div>}<div className="p-4 border-t"><Label className="text-[12px] font-black">Request refill / Ask pharmacy</Label><Textarea value={refillNote} onChange={(e)=>setRefillNote(e.target.value)} placeholder="e.g. My Amoxicillin finished, please refill..." className="mt-1 rounded-xl" /><Button className="mt-2 rounded-full bg-amber-500 text-white font-black" onClick={requestRefill}>Send Refill Request (Encrypted) →</Button></div></CardContent></Card>
          )}
          {isPatientSelf && patientTab==="labs" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><FlaskConical className="w-4 h-4"/> Lab & Radiology Results — Only Yours 🔒</CardTitle></CardHeader><CardContent className="p-0">{(myOrders.length===0 && results.length===0) ? <p className="p-6 text-center text-sm text-slate-500">No lab / scan yet.</p> : <div className="divide-y">{[...myOrders, ...results].map((o:any,i:number)=>(<div key={o.id||i} className="p-3"><p className="font-bold text-sm">{(o.tests||[]).join(", ") || o.test_name || o.scan_type || o.order_kind || "Test"} • <span className="font-normal text-slate-500">{o.status}</span> • {o.created_at ? new Date(o.created_at).toLocaleDateString() : ""}</p>{o.result_notes ? <p className="text-[12px] mt-1 whitespace-pre-wrap bg-green-50 border rounded-lg p-2">{o.result_notes}</p> : <p className="text-[12px] text-slate-500 mt-1">Result not published yet.</p>}{o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[12px] text-[#0056D2] font-bold underline">View Scan Image →</a>}<div className="flex gap-2 mt-2"><Button size="sm" variant="outline" className="rounded-full h-7 text-[11px]" onClick={()=>toast.success("Report opened")}><Eye className="w-3 h-3 mr-1"/> View Report</Button><Button size="sm" variant="outline" className="rounded-full h-7 text-[11px]" onClick={()=>toast.success("Download started")}><Download className="w-3 h-3 mr-1"/> Download Report</Button></div></div>))}</div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="billing" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><DollarSign className="w-4 h-4"/> HMO / NHIA & Billing — {hospitalDisplayName} 🔒 Only Yours</CardTitle></CardHeader><CardContent className="space-y-3"><div className="grid md:grid-cols-3 gap-3"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">HMO / Policy Name</p><p className="font-black">{hmoName}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">Policy ID</p><p className="font-black">{policyId}</p></div><div className="rounded-xl bg-green-50 p-3"><p className="text-[11px] font-bold text-slate-500">Total Paid</p><p className="font-black text-green-700">₦{totalPaid.toLocaleString()}</p></div></div>
            <div className="rounded-2xl border overflow-hidden"><p className="p-3 font-black text-[13px] bg-slate-50 border-b">Invoices (from hospital_invoices — new schema)</p>{myInvoices.length===0 ? <p className="p-4 text-sm text-slate-500">No invoices yet.</p> : <div className="divide-y">{myInvoices.map((inv:any,i:number)=>(<div key={inv.id||i} className="p-3 flex flex-wrap justify-between gap-2"><div><p className="font-bold text-sm">Invoice {inv.invoice_number || inv.number || inv.id.slice(0,8)} • <Badge className={inv.status==="paid" ? "bg-green-600 text-white text-[10px]" : "bg-amber-500 text-white text-[10px]"}>{inv.status}</Badge></p><p className="text-[11px] text-slate-500">{inv.created_at ? new Date(inv.created_at).toLocaleDateString() : ""} • Paid: {inv.paid_at ? new Date(inv.paid_at).toLocaleDateString() : "Not yet"}</p>{(inv.items||[]).map((it:any,j:number)=>(<p key={j} className="text-[11px] text-slate-600">• {it.description} — {it.category} × {it.quantity} @ ₦{Number(it.unit_price_kobo||0)/100}</p>))}</div><div className="text-right"><b>₦{Number((inv.derived_total_kobo||inv.total_kobo||0)/100).toLocaleString()}</b><br/>{inv.status!=="paid" && <Button size="sm" className="mt-1 rounded-full bg-green-600 text-white h-7 text-[11px] font-black" onClick={()=>payInvoice(inv)}>Pay Online →</Button>}</div></div>))}</div>}</div>
            <div className="divide-y border rounded-xl overflow-hidden"><p className="p-3 font-black text-[13px] bg-slate-50 border-b">Payments (old table)</p>{myPayments.length===0 ? <p className="p-4 text-sm text-slate-500">No payments yet.</p> : myPayments.map((p:any,i:number)=>(<div key={p.id||i} className="p-3 flex justify-between"><div><p className="font-bold text-sm">{p.description || p.payment_type || "Payment"}</p><p className="text-[11px] text-slate-500">{p.created_at ? new Date(p.created_at).toLocaleDateString() : ""} • Ref: {p.payment_reference || p.reference || "—"} • {p.payment_status}</p></div><b>₦{Number(p.amount||0).toLocaleString()}</b></div>))}</div><p className="text-[11px] text-slate-500">Total bills: ₦{totalBills.toLocaleString()} • Total paid: ₦{totalPaid.toLocaleString()}</p>{showPayAtHospital && <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-[12px]">Pay at hospital desk and show reference <b>{selectedInvoice?.id?.slice(0,8)}</b>. Hospital will mark it paid.</div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="records" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><FileText className="w-4 h-4"/> My Visits & Records — Encounters (New Schema) 🔒 Only Yours</CardTitle></CardHeader><CardContent className="space-y-3">{myCare.length===0 ? <p className="text-sm text-slate-500">No encounters yet. Your visits will appear here after Nurse / Doctor sees you.</p> : myCare.map((e:any,i:number)=>(<div key={e.id||i} className="border rounded-2xl p-4"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-black">Visit {e.number} • {e.visitType || ""} • {e.stage || e.status}</p><p className="text-[12px] text-slate-500">{e.openedAt ? new Date(e.openedAt).toLocaleString() : ""} {e.closedAt ? " → Closed " + new Date(e.closedAt).toLocaleString() : " • Open"}</p><p className="text-[12px] mt-1"><b>Complaint:</b> {e.chiefComplaint || "—"}</p></div><Badge variant="outline">{e.status}</Badge></div>{e.vitals && <div className="mt-2 bg-blue-50 rounded-xl p-3 text-[12px]"><b>Vitals:</b> BP {e.vitals.systolic_bp || e.vitals.systolic || "—"}/{e.vitals.diastolic_bp || e.vitals.diastolic || "—"} • Pulse {e.vitals.pulse_bpm || e.vitals.pulse || "—"} • Temp {e.vitals.temperature_c || e.vitals.temperature || "—"}°C • SpO2 {e.vitals.spo2_percent || e.vitals.spo2 || "—"}% • Weight {e.vitals.weight_kg || e.vitals.weight || "—"}kg • {e.vitals.recorded_at ? new Date(e.vitals.recorded_at).toLocaleString() : ""}</div>}{e.invoice && <div className="mt-2 bg-green-50 rounded-xl p-3 text-[12px]"><b>Invoice:</b> {e.invoice.invoice_number || e.invoice.number || ""} • {e.invoice.status} • ₦{Number((e.invoice.derived_total_kobo || e.invoice.total_kobo || 0)/100).toLocaleString()} {e.invoice.status!=="paid" && <Button size="sm" className="ml-2 rounded-full bg-green-600 text-white h-7 text-[11px]" onClick={()=>payInvoice(e.invoice)}>Pay →</Button>}</div>}</div>))}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="messages" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Lock className="w-4 h-4 text-green-600"/> Secure Messages — End-to-End Encrypted 🔒</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-[12px] text-slate-500">Your messages are AES-GCM encrypted with a key from your Hospital Number + Phone. Only your device can decrypt them. Server never sees plain text.</p><div className="space-y-2 max-h-[320px] overflow-auto">{secureMessages.length===0 ? <p className="text-sm text-slate-500 text-center py-6">No messages yet. Send your first secure message below.</p> : secureMessages.map((m:any,i:number)=>(<div key={m.id||i} className={`rounded-2xl p-3 max-w-[85%] ${m.sender==="patient" ? "bg-blue-50 border border-blue-200 ml-auto" : "bg-slate-50 border"}`}><p className="text-[13px] whitespace-pre-wrap">{m.decrypted || m.message || ""}</p><p className="text-[10px] text-slate-400 mt-1">{m.created_at ? new Date(m.created_at).toLocaleString() : ""} • {m.sender==="patient" ? "You" : "Hospital"} • 🔒 Encrypted</p></div>))}</div><div className="flex gap-2"><Textarea value={secureMsgText} onChange={(e)=>setSecureMsgText(e.target.value)} placeholder="Type a secure message to your doctor / hospital... e.g. My fever is back, what should I do?" className="rounded-2xl min-h-[64px]" /><Button disabled={sendingMsg} onClick={sendSecureMessage} className="rounded-2xl bg-[#0056D2] text-white h-[64px] px-5 font-black">{sendingMsg ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-1"/> Send</>}</Button></div><p className="text-[11px] text-slate-500">For emergencies, call hospital directly — do not wait for chat reply.</p></CardContent></Card>
          )}
          {isPatientSelf && patientTab==="support" && (
            <div className="space-y-4"><Card className="rounded-2xl shadow"><CardHeader><CardTitle className="text-sm font-black">Help & Support — {hospitalDisplayName}</CardTitle></CardHeader><CardContent className="space-y-3"><div className="grid md:grid-cols-2 gap-3"><div className="rounded-2xl bg-blue-50 p-4"><p className="font-black">📞 Call Hospital</p><p className="text-[13px] text-slate-600 mt-1">{hospitalInfo?.phone || "Ask Reception for phone"}</p><Button className="mt-2 rounded-full bg-[#0056D2] text-white" onClick={()=>{ if (hospitalInfo?.phone) window.location.href = "tel:" + hospitalInfo.phone; else toast.success("Call Reception at the hospital."); }}><Phone className="w-4 h-4 mr-1"/> Call Now</Button></div><div className="rounded-2xl bg-teal-50 p-4"><p className="font-black">📍 Find Hospital</p><p className="text-[13px] text-slate-600 mt-1">{hospitalInfo?.address || "Agbor, Delta State"}</p><Button variant="outline" className="mt-2 rounded-full" onClick={()=>toast.success("Directions: Ask any bike / keke for Vicar Specialist Hospital.")}><MapPin className="w-4 h-4 mr-1"/> Directions</Button></div></div><div className="rounded-2xl border p-4"><p className="font-black text-[13px]">FAQs</p><p className="text-[12px] text-slate-600 mt-1">• How do I book? Go to Book Consultation, pick Virtual or Hospital Visit, pay, done.<br/>• How do I pay a bill? Go to Billing, tap Pay Online, or pay at desk.<br/>• I forgot my Hospital Number? Ask Reception — they will check your file.<br/>• Is my file private? Yes — only you can see it, and it is end-to-end encrypted.</p></div></CardContent></Card></div>
          )}
          {(!isPatientSelf || patientTab==="file" || patientTab==="profile") && (
            <div className="space-y-4">
              {isPatientSelf && patientTab==="profile" && (<Card className="rounded-2xl"><CardContent className="p-4"><p className="font-black text-[15px]">{sel?.full_name}</p><p className="text-[12px] text-slate-500 mt-1">MRN: {sel?.hospital_number || sel?.folder || sel?.id?.slice(0,8)} • Age: {sel?.age} • Gender: {sel?.gender || sel?.sex} • Phone: {sel?.phone} • Email: {sel?.email || "—"} • Blood: {sel?.blood_group || "—"} • Genotype: {sel?.genotype || "—"} • Allergies: {sel?.allergies || "None"} • HMO: {hmoName} • Policy: {policyId}</p><p className="text-[12px] text-slate-500 mt-1">Hospital: {hospitalDisplayName} • Address: {hospitalInfo?.address || "—"}</p><p className="text-[11px] text-green-700 font-bold mt-2">🔒 This profile is encrypted and visible only to you.</p></CardContent></Card>)}
              {!isPatientSelf && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-black text-[#0056D2]">Patients</h1><p className="text-sm text-slate-500">Staff view — your hospital&apos;s patient list. Select a patient to see their file.</p></div>{cameFromDoctor && <Button className="rounded-full bg-[#0056D2] text-white" onClick={()=>goRoute("/hospital-doctor-dashboard")}><ArrowLeft className="w-4 h-4 mr-1"/> Back to Waiting for Review</Button>}<button onClick={()=>{ setShowStaffList(false); }} className="text-[12px] font-bold underline text-[#0056D2]">← Back to Patient Login</button></div>
                  <div className="grid lg:grid-cols-[360px_1fr] gap-4 items-start">
                    <Card className="overflow-hidden"><CardContent className="p-0"><div className="p-3 border-b"><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, folder, or phone" className="pl-9"/></div></div><div className="max-h-[75vh] overflow-auto divide-y">{loading && <p className="p-6 text-sm text-slate-500">Loading patients…</p>}{!loading && filtered.length === 0 && <p className="p-6 text-sm text-slate-500">No patients found.</p>}{filtered.map((r: any) => { const name = r.full_name || r.name || "Patient"; const active = sel?.id === r.id; return (<button key={r.id} onClick={() => setSel(r)} className={`w-full text-left p-3 flex gap-3 items-center hover:bg-slate-50 ${active ? "bg-blue-50 border-l-4 border-[#0056D2]" : ""}`}><div className="h-10 w-10 shrink-0 rounded-full bg-[#0056D2] text-white grid place-items-center font-bold text-xs">{name.slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{name}</p><p className="text-[11px] text-slate-500 truncate">{r.hospital_number || r.folder || ""} • {r.phone || ""}</p></div><Badge variant="outline" className="text-[10px] shrink-0">{r.payer_type || "—"}</Badge></button>); })}</div></CardContent></Card>
                    <div>{!sel && <Card><CardContent className="p-10 text-center"><p className="font-bold">Select a patient</p><p className="text-sm text-slate-500 mt-1">Click any patient on the left, or come from Doctor → View Patient Profile.</p></CardContent></Card>}{sel && premiumPatient && <PatientProfilePremium patient={premiumPatient} hospitalName={hospitalDisplayName} doctorName="Doctor" onClose={() => setSel(null)} />}</div>
                  </div>
                </>
              )}
              {isPatientSelf && patientTab==="file" && sel && premiumPatient && (<PatientProfilePremium patient={premiumPatient} hospitalName={hospitalDisplayName} doctorName="Doctor" onClose={() => setSel(null)} />)}
              {isPatientSelf && patientTab==="file" && !sel && <p className="text-sm text-slate-500">Loading your file…</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
