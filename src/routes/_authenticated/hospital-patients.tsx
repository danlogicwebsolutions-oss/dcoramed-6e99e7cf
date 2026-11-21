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
import { Search, ArrowLeft, Video, Building2, Calendar, Clock, CreditCard, CheckCircle2, ShieldCheck, PhoneCall, Wallet, Loader2, Stethoscope, LayoutDashboard, FileText, FlaskConical, Pill, User, Heart, Activity, Droplets, Thermometer, Wind, Bell, LogOut, Home, ClipboardList, DollarSign, Download, Eye, Menu, X } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/hospital-patients")({ component: HospitalPatientsPage });
type BookingType = "online_consult" | "hospital_visit";
type PatientTab = "dashboard" | "file" | "book" | "bookings" | "prescriptions" | "labs" | "billing" | "profile";
function digitsOnly(s: any) { return String(s || "").replace(new RegExp("[^0-9]", "g"), ""); }
function normalizePhone(s: any) { let d = digitsOnly(s); if (!d) return ""; if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3); if (d.length === 10 && !d.startsWith("0")) d = "0" + d; return d; }
function phonesMatch(a: any, b: any) { const x = normalizePhone(a); const y = normalizePhone(b); if (!x || !y) return false; if (x === y) return true; return x.slice(-10) === y.slice(-10) && x.slice(-10).length === 10; }
function normalizeHospitalNumber(s: any) { return String(s || "").trim().toUpperCase().replace(new RegExp("\\s+", "g"), ""); }
function patientHospitalNumbers(p: any) { return [p?.hospital_number, p?.folder, p?.folder_no, p?.mrn, p?.hospital_patient_id, p?.patient_id, p?.id].map((v: any) => normalizeHospitalNumber(v)).filter(Boolean); }
function hospitalNumberMatches(p: any, input: string) { const want = normalizeHospitalNumber(input); if (!want) return false; return patientHospitalNumbers(p).includes(want); }
function patientPhones(p: any) { return [p?.phone, p?.phone_number, p?.mobile, p?.mobile_number, p?.contact_phone, p?.guardian_phone].filter(Boolean); }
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
  // ===== PATIENT LOGIN - Hospital Number + Phone Number =====
  const [loginHospitalNumber, setLoginHospitalNumber] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showStaffList, setShowStaffList] = useState(false);
  const [loginChecked, setLoginChecked] = useState(false);
  const FEES = useMemo(()=>({ online_consult: 5000, hospital_visit: 3000 }),[]);
  const fee = FEES[bookingType];
  const feeLabel = bookingType==="online_consult" ? "Speak with Doctor (Virtual)" : "Hospital Visit (Come to Hospital)";
  const selectedDoctor = doctors.find((d:any)=> d.id===doctorId);
  const cameFromDoctor = useMemo(() => { try { return new URLSearchParams(window.location.search).has("patient"); } catch { return false; } }, []);
  const urlId = useMemo(() => { try { return new URLSearchParams(window.location.search).get("patient"); } catch { return null; } }, []);
  const goMenu = (tab: PatientTab) => { setPatientTab(tab); setSidebarOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const goRoute = (path: string) => { window.location.href = path; };
  const loadMePatient = async (mine: any) => {
    setMePatient(mine); setIsPatientSelf(true); setSel(mine);
    if (mine.phone) setPhone(mine.phone);
    if (mine.hospital_id) {
      setHospitalId(mine.hospital_id);
      const { data: hosp } = await supabase.from("hospitals").select("*").eq("id", mine.hospital_id).limit(1).maybeSingle();
      if (hosp) setHospitalInfo(hosp);
      else { const { data: hosp2 } = await supabase.from("hospital_settings").select("*").eq("hospital_id", mine.hospital_id).limit(1).maybeSingle(); if (hosp2) setHospitalInfo(hosp2); }
      const { data: docs } = await supabase.from("hospital_staff").select("id, full_name, role, department, specialization").eq("hospital_id", mine.hospital_id).limit(50);
      setDoctors(docs||[]);
    }
    const { data: a1 } = await supabase.from("hospital_appointments").select("*").eq("hospital_patient_id", mine.id).order("created_at",{ascending:false}).limit(20);
    const { data: a2 } = await supabase.from("hospital_online_bookings").select("*").eq("hospital_patient_id", mine.id).order("created_at",{ascending:false}).limit(20);
    setMyBookings([...(a1||[]), ...(a2||[])].sort((x:any,y:any)=> new Date(y.created_at).getTime() - new Date(x.created_at).getTime()));
    const { data: pays } = await supabase.from("hospital_payments").select("*").eq("hospital_patient_id", mine.id).order("created_at",{ascending:false}).limit(30);
    setMyPayments(pays||[]);
  };
  const doPatientLogin = async () => {
    const hn = normalizeHospitalNumber(loginHospitalNumber);
    const ph = normalizePhone(loginPhone);
    if (!hn) { setLoginError("Enter your Hospital Number. It is on your card / file, e.g. DCORA/001"); return; }
    if (!ph || ph.length < 10) { setLoginError("Enter your correct phone number, e.g. 0803..."); return; }
    setLoginLoading(true); setLoginError("");
    try {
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
        const { data: all } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
        const list = all || []; setRows(list);
        candidates = list.filter((r: any) => hospitalNumberMatches(r, loginHospitalNumber));
      }
      const uniq = new Map<string, any>(); for (const c of candidates) uniq.set(c.id, c); candidates = [...uniq.values()];
      if (!candidates.length) { setLoginError("Hospital Number not found. Check it again or ask Reception for your correct Hospital Number."); setLoginLoading(false); return; }
      const matched = candidates.find((c: any) => patientPhones(c).some((p: any) => phonesMatch(p, loginPhone)));
      if (!matched) { setLoginError("Hospital Number and Phone Number do not match. Check both and try again. If you changed your phone, tell Reception to update it."); setLoginLoading(false); return; }
      try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ id: matched.id, hospital_number: matched.hospital_number || matched.folder || matched.mrn || hn, saved_at: new Date().toISOString() })); } catch {}
      setLoginPhone(matched.phone || loginPhone);
      await loadMePatient(matched);
      setLoginError(""); toast.success(`Welcome back, ${matched.full_name || matched.name || "Patient"}!`);
      setPatientTab("dashboard");
    } catch (e: any) { console.error(e); setLoginError("Login failed. Check network and try again."); }
    setLoginLoading(false);
  };
  const doPatientLogout = async () => {
    try { localStorage.removeItem("dcoramed_patient_login"); } catch {}
    try { await supabase.auth.signOut(); } catch {}
    setMePatient(null); setIsPatientSelf(false); setSel(null); setMyBookings([]); setMyPayments([]); setMyOrders([]); setLoginHospitalNumber(""); setLoginPhone(""); setLoginError(""); setShowStaffList(false); setPatientTab("dashboard"); toast.success("Logged out. See you again.");
  };
  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase.from("hospital_patients").select("*").order("created_at", { ascending: false }).limit(200);
      const list = data || []; setRows(list);
      if(list.length) setHospitalId(list[0]?.hospital_id || "");
      // 1) Saved Hospital Number + Phone login - stays logged in
      try {
        const savedRaw = localStorage.getItem("dcoramed_patient_login");
        if (savedRaw && !cameFromDoctor) {
          const saved = JSON.parse(savedRaw);
          if (saved?.id) {
            const { data: savedPatient } = await supabase.from("hospital_patients").select("*").eq("id", saved.id).limit(1).maybeSingle();
            if (savedPatient) { await loadMePatient(savedPatient); setLoginChecked(true); setLoading(false); if (urlId) { const found = list.find((r: any) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId); if (found) setSel(found); } return; }
          }
          if (saved?.hospital_number) setLoginHospitalNumber(saved.hospital_number);
        }
      } catch {}
      // 2) Supabase Auth fallback - if staff / patient already has account
      try{
        const { data: auth } = await supabase.auth.getUser();
        const uid = auth.user?.id;
        if(uid && !cameFromDoctor){
          let mine:any = null;
          const { data: byUid } = await supabase.from("hospital_patients").select("*").eq("user_id", uid).limit(1).maybeSingle();
          if(byUid) mine = byUid;
          if(!mine && auth.user?.email){
            const { data: byEmail } = await supabase.from("hospital_patients").select("*").eq("email", auth.user.email).limit(1).maybeSingle();
            if(byEmail) mine = byEmail;
          }
          if(mine){ await loadMePatient(mine); try { localStorage.setItem("dcoramed_patient_login", JSON.stringify({ id: mine.id, hospital_number: mine.hospital_number || mine.folder || mine.mrn || "", saved_at: new Date().toISOString() })); } catch {} }
        }
      }catch(e){ console.log("patient self", e); }
      if (urlId) { const found = list.find((r: any) => r.id === urlId || r.hospital_patient_id === urlId || r.patient_id === urlId); if (found) setSel(found); }
      setLoginChecked(true); setLoading(false);
    })();
  }, [urlId]);
  useEffect(() => {
    if (!sel?.id) { setVisits([]); setVitals([]); setResults([]); setDrugs([]); setDiagnoses([]); setMyOrders([]); return; }
    (async () => {
      const pid = sel.id;
      const [v1, v2, v3, v4, v5] = await Promise.all([
        supabase.from("hospital_visits").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_vitals").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_lab_results").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_prescriptions").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
        supabase.from("hospital_diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }),
      ]);
      setVisits(v1.data || []); setVitals(v2.data || []); setResults(v3.data || []); setDrugs(v4.data || []);
      let dx = v5.data || [];
      if (!dx.length) { const { data } = await supabase.from("diagnoses").select("*").or(`hospital_patient_id.eq.${pid},patient_id.eq.${pid}`).order("created_at", { ascending: false }); if (data?.length) dx = data; }
      setDiagnoses(dx);
      if (!(v1.data || []).length) { const { data } = await supabase.from("visits").select("*").eq("patient_id", pid).order("created_at", { ascending: false }); if (data?.length) setVisits(data); }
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
  const filtered = useMemo(() => { const s = q.trim().toLowerCase(); if (!s) return rows; return rows.filter((r: any) => [r.full_name, r.name, r.phone, r.hospital_number, r.folder, r.folder_no].join(" ").toLowerCase().includes(s)); }, [rows, q]);
  const premiumPatient = sel ? { ...sel, full_name: sel.full_name || sel.name, hospital_number: sel.hospital_number || sel.folder || sel.folder_no || sel.id, folder: sel.folder || sel.folder_no, phone: sel.phone || sel.phone_number, age: sel.age, sex: sel.sex || sel.gender, gender: sel.gender || sel.sex, blood_group: sel.blood_group || sel.blood_type, blood_type: sel.blood_type || sel.blood_group, genotype: sel.genotype, allergies: sel.allergies, medical_history: sel.medical_history || sel.history, vitals, labs: results, results, prescriptions: drugs, drugs, visits, diagnoses, diagnosis_history: diagnoses, } : null;
  const activeBooking = myBookings.find((b:any)=> ["waiting_vitals","waiting_doctor","booked","confirmed"].includes(b.status));
  const hospitalDisplayName = hospitalInfo?.name || hospitalInfo?.hospital_name || "Vicar Specialist Hospital";
  const lastVital = vitals[0] || {};
  const heartRate = lastVital.pulse_bpm || lastVital.heart_rate || lastVital.pulse || 0;
  const sys = lastVital.systolic_bp || lastVital.systolic || 0;
  const dia = lastVital.diastolic_bp || lastVital.diastolic || 0;
  const spo2 = lastVital.spo2 || lastVital.oxygen_saturation || lastVital.sp_o2 || 0;
  const temp = lastVital.temperature_c || lastVital.temperature || 0;
  const vitalsChart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.pulse_bpm || v.heart_rate || 0));
  const bpChart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.systolic_bp || 0));
  const spo2Chart = [...vitals].reverse().slice(-10).map((v:any)=> Number(v.spo2 || v.oxygen_saturation || 0));
  const makePath = (arr:number[], max:number, w=120, h=32) => { if(!arr.length) return `M0 ${h} L${w} ${h}`; return arr.map((v,i)=> `${i===0?"M":"L"} ${(i/(Math.max(1,arr.length-1)))*w} ${h - (Math.min(max, v)/max)*h}`).join(" "); };
  const totalPaid = myPayments.filter((p:any)=> p.payment_status==="paid").reduce((s:any,p:any)=> s + Number(p.amount||0), 0);
  const totalBills = myPayments.reduce((s:any,p:any)=> s + Number(p.amount||0), 0);
  const hmoName = sel?.hmo_name || sel?.hmo_label || sel?.hmo_provider || "Private / Self Pay";
  const policyId = sel?.hmo_policy_no || sel?.hmo_id || sel?.nhis_no || sel?.policy_id || `DCORA/${sel?.hospital_number || sel?.id?.slice(0,6) || "—"}`;
  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, desc: "Overview, vitals, prescriptions" },
    { key: "book", label: "Book Consultation", icon: Video, desc: "Virtual / Hospital Visit + Pay", badge: "Pay Online" },
    { key: "bookings", label: "My Appointments", icon: Calendar, desc: "Upcoming telemedicine & visits", badge: myBookings.length ? String(myBookings.length) : "" },
    { key: "prescriptions", label: "Prescriptions", icon: Pill, desc: "Active drugs & schedule", badge: drugs.length ? String(drugs.length) : "" },
    { key: "labs", label: "Lab & Radiology", icon: FlaskConical, desc: "Lab & scan results", badge: (myOrders.length + results.length) ? String(myOrders.length + results.length) : "" },
    { key: "billing", label: "Billing / HMO", icon: DollarSign, desc: "HMO / NHIA + payments", badge: "" },
    { key: "file", label: "My File / Profile", icon: User, desc: "Full patient file", badge: "" },
  ];
  // ===== LOGIN GATE - Patient must login with Hospital Number + Phone, unless Doctor link or Staff =====
  if (!isPatientSelf && !cameFromDoctor && !showStaffList && loginChecked) {
    return (
      <div className="min-h-screen bg-[#eef2f7] flex flex-col">
        <div className="bg-[#0f4c5c] text-white"><div className="max-w-[1400px] mx-auto px-3 py-2.5 flex items-center gap-2"><span className="font-black text-[17px]">DCoRaMed</span><span className="text-white/40">|</span><span className="text-[12px] font-bold tracking-widest text-white/80">PATIENT HEALTH PORTAL</span><span className="text-[11px] bg-white/15 px-2 py-0.5 rounded-full hidden md:inline">{hospitalDisplayName}</span></div></div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-xl border overflow-hidden">
            <div className="bg-[#0f4c5c] text-white p-5 text-center"><div className="text-[34px]">🏥</div><h1 className="font-black text-[20px] mt-1">Patient Login</h1><p className="text-[13px] text-white/80 mt-1">Login with your <b>Hospital Number</b> + <b>Phone Number</b></p><p className="text-[11px] text-white/60 mt-1">No password needed. Only your own file will open.</p></div>
            <div className="p-5 space-y-3">
              <div><Label className="text-[12px] font-black">Hospital Number *</Label><Input value={loginHospitalNumber} onChange={(e)=>{ setLoginHospitalNumber(e.target.value); setLoginError(""); }} placeholder="e.g. DCORA/001 or Folder No" className="h-11 rounded-xl mt-1 font-bold" autoComplete="off" /><p className="text-[11px] text-slate-500 mt-1">Found on your hospital card / file. Ask Reception if you don't know it.</p></div>
              <div><Label className="text-[12px] font-black">Phone Number *</Label><Input value={loginPhone} onChange={(e)=>{ setLoginPhone(e.target.value); setLoginError(""); }} placeholder="e.g. 0803 123 4567" inputMode="tel" className="h-11 rounded-xl mt-1 font-bold" /><p className="text-[11px] text-slate-500 mt-1">Must be the phone number you gave at registration. 0803... or +234803... both work.</p></div>
              {loginError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-[13px] font-bold">{loginError}</div>}
              <Button disabled={loginLoading} onClick={doPatientLogin} className="w-full rounded-full bg-[#0056D2] hover:bg-[#0046B0] text-white h-12 text-sm font-black shadow-lg">{loginLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Checking...</> : "Login With Hospital Number + Phone →"}</Button>
              <div className="flex gap-2"><button onClick={()=>{ setLoginHospitalNumber(""); setLoginPhone(""); setLoginError(""); }} className="flex-1 border rounded-full py-2.5 text-[12px] font-bold">Clear</button><button onClick={()=>setShowStaffList(true)} className="flex-1 border rounded-full py-2.5 text-[12px] font-bold">I am Staff → View All Patients</button></div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[12px] text-amber-800"><b>Can't login?</b><br/>1. Check Hospital Number spelling - e.g. DCORA/001, not DCORA001.<br/>2. Check phone - must be the one on your file.<br/>3. Changed phone? Tell Reception to update it, then login again.</div>
              <p className="text-[11px] text-slate-500 text-center">Your hospital number + phone number are only used to open YOUR file. No one else can see it.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <div className="bg-[#0f4c5c] text-white sticky top-0 z-40 shadow">
        <div className="max-w-[1400px] mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button className="lg:hidden p-1 rounded bg-white/10" onClick={()=>setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}</button>
            <div className="flex items-center gap-2"><span className="font-black text-[17px] tracking-tight">DCoRaMed</span><span className="hidden sm:inline text-white/40">|</span><span className="hidden sm:inline text-[12px] font-bold tracking-widest text-white/80">PATIENT HEALTH PORTAL</span><span className="text-[11px] bg-white/15 px-2 py-0.5 rounded-full hidden md:inline">{hospitalDisplayName}</span></div>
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
              <div className="p-3 bg-[#0f4c5c] text-white"><p className="font-black text-[13px]">{sel?.full_name || sel?.name || "Patient"}</p><p className="text-[11px] text-white/70">MRN: {sel?.hospital_number || sel?.folder || sel?.id?.slice(0,8) || "—"} • {hospitalDisplayName}</p><p className="text-[11px] text-white/70 mt-0.5">HMO: {hmoName} • Age: {sel?.age || "—"} • {sel?.gender || sel?.sex || ""}</p></div>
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
          {paidBooking && (<div className="rounded-2xl bg-green-50 border-2 border-green-300 p-4 flex gap-3"><CheckCircle2 className="w-8 h-8 text-green-600 shrink-0"/><div className="flex-1"><p className="font-black text-green-800 text-[15px]">✅ Payment Successful — Booking Confirmed!</p><p className="text-[13px] text-green-700 mt-1">Ref: <b>{paidBooking.payment_reference}</b> • ₦{Number(paidBooking.amount_paid||fee).toLocaleString()} • {paidBooking.booking_type==="hospital_visit" ? "Hospital Visit" : "Speak with Doctor (Virtual)"}</p><p className="text-[13px] text-green-700 font-bold">{paidBooking.booking_type==="hospital_visit" ? "→ Dropped at NURSE for Vitals." : "→ Dropped DIRECT at DOCTOR. Keep phone near you."}</p></div><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-xs" onClick={()=>setPaidBooking(null)}>Dismiss</Button></div>)}
          {isPatientSelf && patientTab==="dashboard" && sel && (
            <div className="space-y-4">
              <div className="grid lg:grid-cols-12 gap-4">
                <Card className="lg:col-span-7 rounded-2xl overflow-hidden shadow border-0"><CardHeader className="bg-[#0f4c5c] text-white py-2.5 px-4"><CardTitle className="text-[13px] font-black">Vital Signs & Health Metrics</CardTitle></CardHeader><CardContent className="p-4"><div className="grid grid-cols-3 gap-3"><button onClick={()=>goMenu("file")} className="text-left rounded-xl border p-3 hover:border-[#0056D2]"><p className="text-[11px] font-bold flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-500"/> Heart Rate</p><svg viewBox="0 0 120 32" className="w-full h-[36px] mt-1"><path d={makePath(vitalsChart, 180)} fill="none" stroke="#0f766e" strokeWidth="2"/></svg><p className="text-[10px] text-slate-400">90 100 110 120</p></button><button onClick={()=>goMenu("file")} className="text-left rounded-xl border p-3 hover:border-[#0056D2]"><p className="text-[11px] font-bold flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-blue-500"/> Blood Pressure</p><svg viewBox="0 0 120 32" className="w-full h-[36px] mt-1"><path d={makePath(bpChart, 180)} fill="none" stroke="#2563eb" strokeWidth="2"/></svg><p className="text-[10px] text-slate-400">90 100 110 120</p></button><button onClick={()=>goMenu("file")} className="text-left rounded-xl border p-3 hover:border-[#0056D2]"><p className="text-[11px] font-bold flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-teal-500"/> SpO2</p><svg viewBox="0 0 120 32" className="w-full h-[36px] mt-1"><path d={makePath(spo2Chart, 100)} fill="none" stroke="#059669" strokeWidth="2"/></svg><p className="text-[10px] text-slate-400">70 80 90 100</p></button></div><div className="grid grid-cols-3 gap-3 mt-3"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">Heart Rate</p><p className="font-black text-[20px]">{heartRate ? `${heartRate} ` : "— "}<span className="text-[11px] font-normal">bpm</span></p><p className="text-[10px] text-slate-400">Last: {lastVital.created_at ? new Date(lastVital.created_at).toLocaleDateString() : "No vitals yet"}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">Blood Pressure</p><p className="font-black text-[20px]">{sys && dia ? `${sys}/${dia}` : "—"} <span className="text-[11px] font-normal">mmHg</span></p><p className="text-[10px] text-slate-400">{sys ? "From Nurse Vitals" : "Nurse will take vitals"}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500 flex items-center gap-1"><Thermometer className="w-3 h-3"/> Temperature</p><p className="font-black text-[20px]">{temp ? `${temp} ` : "— "}<span className="text-[11px] font-normal">°C</span></p><p className="text-[10px] text-slate-400">SpO2: {spo2 ? `${spo2}%` : "—"}</p></div></div>{vitals.length===0 && <p className="text-[11px] text-slate-500 mt-2">No vitals yet — book a Hospital Visit, nurse will take vitals, then it shows here. <button className="text-[#0056D2] font-bold underline" onClick={()=>goMenu("book")}>Book Hospital Visit →</button></p>}</CardContent></Card>
                <Card className="lg:col-span-5 rounded-2xl overflow-hidden shadow border-0"><CardHeader className="bg-[#0f4c5c] text-white py-2.5 px-4"><CardTitle className="text-[13px] font-black">Upcoming Telemedicine & Hospital Appointments</CardTitle></CardHeader><CardContent className="p-3 space-y-2">{myBookings.length===0 ? <div className="text-center py-4"><p className="text-sm text-slate-500">No appointment yet.</p><Button size="sm" className="mt-2 rounded-full bg-green-600 text-white" onClick={()=>goMenu("book")}>+ Book Consultation</Button></div> : myBookings.slice(0,3).map((b:any,i:number)=>(<button key={b.id||i} onClick={()=>goMenu("bookings")} className="w-full flex items-center gap-2 rounded-xl border p-2.5 text-left hover:border-[#0056D2]"><span className={`h-9 w-9 rounded-lg grid place-items-center shrink-0 ${b.booking_type==="hospital_visit" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>{b.booking_type==="hospital_visit" ? <Building2 className="w-4 h-4"/> : <Video className="w-4 h-4"/>}</span><span className="flex-1 min-w-0"><span className="block text-[12px] font-black truncate">{b.booking_type==="hospital_visit" ? "Hospital Visit" : "Virtual Visit"} • {b.doctor_name || "Any Doctor"}</span><span className="block text-[11px] text-slate-500">{b.appointment_date || b.preferred_date} • {b.reason || b.complaint || "Consultation"}</span></span><span className="text-right shrink-0"><span className="block text-[12px] font-black">{b.appointment_time || b.preferred_time || ""}</span><span className="block text-[10px] text-green-700 font-bold">{b.payment_status==="paid" ? "✓ PAID" : b.status}</span></span></button>))}<Button className="w-full rounded-full bg-[#0f766e] hover:bg-[#0d5c55] text-white h-9 text-[12px] font-black" onClick={()=>goMenu("bookings")}>Join Video Visit →</Button><button onClick={()=>goMenu("book")} className="w-full text-[11px] text-[#0056D2] font-bold underline">+ Book new appointment</button></CardContent></Card>
              </div>
              <div className="grid lg:grid-cols-3 gap-4">
                <Card className="rounded-2xl overflow-hidden shadow border-0"><CardHeader className="bg-[#0f4c5c] text-white py-2.5 px-4"><CardTitle className="text-[13px] font-black">Active Prescriptions & Medication Schedule</CardTitle></CardHeader><CardContent className="p-0">{drugs.length===0 ? <p className="p-4 text-sm text-slate-500">No prescription yet. <button className="text-[#0056D2] font-bold underline" onClick={()=>goMenu("book")}>Book doctor →</button></p> : <table className="w-full text-[11px]"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Drug</th><th className="p-2">Dosage</th><th className="p-2">Mon Tue Wed</th></tr></thead><tbody>{drugs.slice(0,4).map((d:any,i:number)=>(<tr key={d.id||i} className="border-t"><td className="p-2 font-bold">{d.medication}</td><td className="p-2">{d.dosage} • {d.frequency}</td><td className="p-2"><span className="flex gap-0.5">{[1,2,3].map((n:number)=>(<span key={n} className="w-4 h-4 rounded-full bg-teal-600 text-white grid place-items-center text-[8px]">✓</span>))}</span></td></tr>))}</tbody></table>}<button onClick={()=>goMenu("prescriptions")} className="w-full text-left px-3 py-2 text-[11px] font-bold text-[#0056D2] hover:bg-slate-50">View all prescriptions →</button></CardContent></Card>
                <Card className="rounded-2xl overflow-hidden shadow border-0"><CardHeader className="bg-[#0f4c5c] text-white py-2.5 px-4"><CardTitle className="text-[13px] font-black">Recent Laboratory & Radiology Results</CardTitle></CardHeader><CardContent className="p-0">{(myOrders.length===0 && results.length===0) ? <p className="p-4 text-sm text-slate-500">No lab / scan yet.</p> : <table className="w-full text-[11px]"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Test</th><th className="p-2">Result</th><th className="p-2"></th></tr></thead><tbody>{[...myOrders, ...results].slice(0,4).map((o:any,i:number)=>(<tr key={o.id||i} className="border-t"><td className="p-2 font-bold">{(o.tests||[]).join(", ") || o.test_name || o.scan_type || o.order_kind || "Test"}</td><td className="p-2">{o.result_notes ? String(o.result_notes).slice(0,30) + "..." : o.status || "Pending"}</td><td className="p-2"><button onClick={()=>goMenu("labs")} className="text-[10px] font-bold text-[#0056D2] bg-blue-50 px-2 py-1 rounded-full">View Report</button></td></tr>))}</tbody></table>}<button onClick={()=>goMenu("labs")} className="w-full text-left px-3 py-2 text-[11px] font-bold text-[#0056D2] hover:bg-slate-50">View all results →</button></CardContent></Card>
                <Card className="rounded-2xl overflow-hidden shadow border-0"><CardHeader className="bg-[#0f4c5c] text-white py-2.5 px-4"><CardTitle className="text-[13px] font-black">HMO / NHIA Insurance Coverage & Billing Summary</CardTitle></CardHeader><CardContent className="p-3 space-y-2 text-[12px]"><div className="grid grid-cols-2 gap-2"><div><p className="text-[10px] text-slate-500 font-bold">Policy Name</p><p className="font-black">{hmoName}</p></div><div><p className="text-[10px] text-slate-500 font-bold">Policy ID</p><p className="font-black">{policyId}</p></div></div><div className="grid grid-cols-2 gap-2"><div><p className="text-[10px] text-slate-500 font-bold">Coverage Status</p><p className="font-bold text-green-700">{hmoName!=="Private / Self Pay" ? "Covered" : "Self Pay"}</p></div><div><p className="text-[10px] text-slate-500 font-bold">HMO Status</p><p className="font-bold text-green-700">{hmoName!=="Private / Self Pay" ? "Active" : "—"}</p></div></div><div className="border-t pt-2 space-y-1">{myPayments.slice(0,3).map((p:any,i:number)=>(<div key={p.id||i} className="flex justify-between"><span className="text-slate-600">{p.description?.slice(0,28) || p.payment_type || "Payment"}</span><b>₦{Number(p.amount||0).toLocaleString()}</b></div>))}{myPayments.length===0 && <p className="text-slate-500">No bills yet. Book a consultation to see billing here.</p>}</div><div className="flex justify-between font-black border-t pt-2"><span>Summary / Total Paid</span><span>₦{totalPaid.toLocaleString()}</span></div><button onClick={()=>goMenu("billing")} className="w-full text-left text-[11px] font-bold text-[#0056D2]">View full billing →</button></CardContent></Card>
              </div>
            </div>
          )}
          {isPatientSelf && patientTab==="book" && sel && (
            <div className="max-w-[900px] mx-auto space-y-4">
              <div className="grid md:grid-cols-2 gap-3">
                <button onClick={()=>setBookingType("online_consult")} className={`text-left rounded-2xl border-2 p-4 ${bookingType==="online_consult" ? "border-green-600 bg-green-50 shadow-lg" : "border-slate-200 bg-white"}`}><div className="flex justify-between"><Video className="w-8 h-8 text-green-600"/><Badge className={bookingType==="online_consult" ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600"}>{bookingType==="online_consult" ? "✓ SELECTED" : "Select"}</Badge></div><p className="font-black text-[15px] mt-2">💻 Speak with Doctor (Virtual)</p><p className="text-[12px] text-slate-600 mt-1">Video / Phone / Chat from home.</p><p className="text-[12px] mt-2 font-bold text-green-700">→ Drops DIRECT at Doctor List after payment</p><p className="font-black text-[20px] mt-2">₦{FEES.online_consult.toLocaleString()}</p></button>
                <button onClick={()=>setBookingType("hospital_visit")} className={`text-left rounded-2xl border-2 p-4 ${bookingType==="hospital_visit" ? "border-blue-600 bg-blue-50 shadow-lg" : "border-slate-200 bg-white"}`}><div className="flex justify-between"><Building2 className="w-8 h-8 text-blue-600"/><Badge className={bookingType==="hospital_visit" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}>{bookingType==="hospital_visit" ? "✓ SELECTED" : "Select"}</Badge></div><p className="font-black text-[15px] mt-2">🏥 Hospital Visit (Come to Hospital)</p><p className="text-[12px] text-slate-600 mt-1">Nurse takes vitals first, then doctor sees you.</p><p className="text-[12px] mt-2 font-bold text-blue-700">→ Drops at NURSE for Vitals after payment, then Doctor</p><p className="font-black text-[20px] mt-2">₦{FEES.hospital_visit.toLocaleString()}</p></button>
              </div>
              <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black">Book {feeLabel} — {hospitalDisplayName}</CardTitle></CardHeader><CardContent className="space-y-3"><div className="grid md:grid-cols-2 gap-3"><div><Label className="text-[11px] font-black">Choose Doctor (Optional)</Label><select value={doctorId} onChange={e=>setDoctorId(e.target.value)} className="w-full h-10 rounded-xl border bg-white px-3 text-sm mt-1"><option value="any">Any Available Doctor</option>{doctors.map((d:any)=>(<option key={d.id} value={d.id}>{d.full_name} {d.specialization ? `• ${d.specialization}` : ""}</option>))}</select></div><div><Label className="text-[11px] font-black">Your Phone (Doctor will call you)</Label><Input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="0803..." className="h-10 rounded-xl mt-1"/></div></div><div className="grid md:grid-cols-2 gap-3"><div><Label className="text-[11px] font-black flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> Date</Label><Input type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={e=>setDate(e.target.value)} className="h-10 rounded-xl mt-1"/></div><div><Label className="text-[11px] font-black flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> Time</Label><select value={time} onChange={e=>setTime(e.target.value)} className="w-full h-10 rounded-xl border bg-white px-3 text-sm mt-1"><option value="08:00">08:00 AM</option><option value="09:00">09:00 AM</option><option value="10:00">10:00 AM</option><option value="11:00">11:00 AM</option><option value="12:00">12:00 PM</option><option value="13:00">01:00 PM</option><option value="14:00">02:00 PM</option><option value="15:00">03:00 PM</option><option value="16:00">04:00 PM</option><option value="17:00">05:00 PM</option></select></div></div><div><Label className="text-[11px] font-black">Why do you want to see the doctor? *</Label><Textarea value={reason} onChange={e=>setReason(e.target.value)} placeholder="e.g. Fever for 3 days, headache, cough..." className="min-h-[80px] mt-1 rounded-xl"/></div><div className="rounded-xl bg-slate-50 border p-3 flex flex-wrap justify-between gap-2 items-center"><div><p className="text-[12px] text-slate-500">You are paying for</p><p className="font-black text-[14px]">{feeLabel} — {date} {time} {selectedDoctor ? `• Dr. ${selectedDoctor.full_name}` : "• Any Doctor"}</p><p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-green-600"/> Secure online payment • Money goes to {hospitalDisplayName} account</p></div><div className="text-right"><p className="text-[11px] text-slate-500">Total to pay</p><p className="font-black text-[22px]">₦{fee.toLocaleString()}</p></div></div><Button className="w-full rounded-full bg-[#0056D2] hover:bg-[#0046B0] text-white h-12 text-sm font-black shadow-lg" disabled={paying} onClick={payAndBook}>{paying ? <><Loader2 className="w-4 h-4 animate-spin mr-2"/> Processing...</> : <><CreditCard className="w-4 h-4 mr-2"/> Pay ₦{fee.toLocaleString()} Online & Confirm Booking →</>}</Button><p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1"><Wallet className="w-3.5 h-3.5"/> Pay with Card / Transfer / USSD via Paystack.</p></CardContent></Card>
            </div>
          )}
          {isPatientSelf && patientTab==="bookings" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3 flex flex-row justify-between"><CardTitle className="text-sm font-black">My Appointments ({myBookings.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={()=>window.location.reload()}>Refresh</Button></CardHeader><CardContent className="p-0">{myBookings.length===0 ? <p className="p-6 text-center text-sm text-slate-500">No booking yet. <button className="text-[#0056D2] font-bold underline" onClick={()=>goMenu("book")}>Book now →</button></p> : <div className="divide-y">{myBookings.map((b:any,i:number)=>{ const isVisit = b.booking_type==="hospital_visit" || b.visit_type==="hospital"; const isPaid = b.payment_status==="paid"; return (<div key={b.id||i} className="p-4 flex flex-wrap justify-between gap-2 items-center"><div><p className="font-black text-sm flex gap-1.5 items-center">{isVisit ? "🏥 Hospital Visit" : "💻 Speak with Doctor (Virtual)"} <Badge className={isPaid ? "bg-green-600 text-white text-[10px]" : "bg-amber-500 text-white text-[10px]"}>{isPaid ? "✓ PAID" : "UNPAID"}</Badge><Badge variant="outline" className="text-[10px]">{b.status?.replaceAll("_"," ")}</Badge></p><p className="text-[12px] text-slate-500 mt-0.5">{b.reason || b.complaint || "Consultation"} • {b.appointment_date || b.preferred_date} {b.appointment_time || b.preferred_time || ""} • Dr: {b.doctor_name || "Any Doctor"}</p><p className="text-[11px] text-slate-500">Ref: {b.payment_reference || b.reference || "—"} • ₦{Number(b.amount_paid||b.amount||0).toLocaleString()} • {b.routed_to==="nurse_vitals" ? "→ At Nurse for Vitals" : b.routed_to==="doctor" ? "→ At Doctor" : ""}</p></div><div className="flex flex-col items-end gap-1"><p className="text-[11px] font-bold text-green-700">{b.status==="waiting_vitals" ? "⏳ Waiting for Nurse Vitals" : b.status==="waiting_doctor" ? "⏳ Waiting for Doctor" : b.status==="completed" ? "✅ Completed" : b.status}</p>{b.status==="waiting_doctor" && <Button size="sm" className="rounded-full bg-teal-600 text-white h-7 text-[11px]" onClick={()=>toast.success("Doctor will call you at your time. Keep phone near you.")}><Video className="w-3 h-3 mr-1"/> Join Video Visit</Button>}</div></div>); })}</div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="prescriptions" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Pill className="w-4 h-4"/> Active Prescriptions & Medication Schedule — {sel?.full_name}</CardTitle></CardHeader><CardContent className="p-0">{drugs.length===0 ? <p className="p-6 text-center text-sm text-slate-500">No prescription yet.</p> : <div className="overflow-x-auto"><table className="w-full text-[12px]"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Drug</th><th className="p-2">Dosage</th><th className="p-2">Frequency</th><th className="p-2">Duration</th><th className="p-2">Qty</th><th className="p-2">Status</th></tr></thead><tbody>{drugs.map((d:any,i:number)=>(<tr key={d.id||i} className="border-t"><td className="p-2 font-bold">{d.medication}</td><td className="p-2">{d.dosage}</td><td className="p-2">{d.frequency}</td><td className="p-2">{d.duration}</td><td className="p-2">{d.quantity}</td><td className="p-2"><Badge variant="outline" className="text-[10px]">{d.status}</Badge></td></tr>))}</tbody></table></div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="labs" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><FlaskConical className="w-4 h-4"/> Lab & Radiology Results — Only Yours</CardTitle></CardHeader><CardContent className="p-0">{(myOrders.length===0 && results.length===0) ? <p className="p-6 text-center text-sm text-slate-500">No lab / scan yet.</p> : <div className="divide-y">{[...myOrders, ...results].map((o:any,i:number)=>(<div key={o.id||i} className="p-3"><p className="font-bold text-sm">{(o.tests||[]).join(", ") || o.test_name || o.scan_type || o.order_kind || "Test"} • <span className="font-normal text-slate-500">{o.status}</span> • {o.created_at ? new Date(o.created_at).toLocaleDateString() : ""}</p>{o.result_notes ? <p className="text-[12px] mt-1 whitespace-pre-wrap bg-green-50 border rounded-lg p-2">{o.result_notes}</p> : <p className="text-[12px] text-slate-500 mt-1">Result not published yet.</p>}{o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[12px] text-[#0056D2] font-bold underline">View Scan Image →</a>}<div className="flex gap-2 mt-2"><Button size="sm" variant="outline" className="rounded-full h-7 text-[11px]" onClick={()=>toast.success("Report opened")}><Eye className="w-3 h-3 mr-1"/> View Report</Button><Button size="sm" variant="outline" className="rounded-full h-7 text-[11px]" onClick={()=>toast.success("Download started")}><Download className="w-3 h-3 mr-1"/> Download Report</Button></div></div>))}</div>}</CardContent></Card>
          )}
          {isPatientSelf && patientTab==="billing" && (
            <Card className="rounded-2xl shadow"><CardHeader className="py-3"><CardTitle className="text-sm font-black flex items-center gap-2"><DollarSign className="w-4 h-4"/> HMO / NHIA & Billing — {hospitalDisplayName}</CardTitle></CardHeader><CardContent className="space-y-3"><div className="grid md:grid-cols-3 gap-3"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">HMO / Policy Name</p><p className="font-black">{hmoName}</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold text-slate-500">Policy ID</p><p className="font-black">{policyId}</p></div><div className="rounded-xl bg-green-50 p-3"><p className="text-[11px] font-bold text-slate-500">Total Paid</p><p className="font-black text-green-700">₦{totalPaid.toLocaleString()}</p></div></div><div className="divide-y border rounded-xl overflow-hidden">{myPayments.length===0 ? <p className="p-4 text-sm text-slate-500">No bills yet.</p> : myPayments.map((p:any,i:number)=>(<div key={p.id||i} className="p-3 flex justify-between"><div><p className="font-bold text-sm">{p.description || p.payment_type || "Payment"}</p><p className="text-[11px] text-slate-500">{p.created_at ? new Date(p.created_at).toLocaleDateString() : ""} • Ref: {p.payment_reference || p.reference || "—"} • {p.payment_status}</p></div><b>₦{Number(p.amount||0).toLocaleString()}</b></div>))}</div><p className="text-[11px] text-slate-500">Total bills: ₦{totalBills.toLocaleString()} • Total paid: ₦{totalPaid.toLocaleString()}</p></CardContent></Card>
          )}
          {(!isPatientSelf || patientTab==="file" || patientTab==="profile") && (
            <div className="space-y-4">
              {isPatientSelf && patientTab==="profile" && (<Card className="rounded-2xl"><CardContent className="p-4"><p className="font-black text-[15px]">{sel?.full_name}</p><p className="text-[12px] text-slate-500 mt-1">MRN: {sel?.hospital_number || sel?.folder || sel?.id?.slice(0,8)} • Age: {sel?.age} • Gender: {sel?.gender || sel?.sex} • Phone: {sel?.phone} • Email: {sel?.email || "—"} • Blood: {sel?.blood_group || "—"} • Genotype: {sel?.genotype || "—"} • Allergies: {sel?.allergies || "None"} • HMO: {hmoName} • Policy: {policyId}</p><p className="text-[12px] text-slate-500 mt-1">Hospital: {hospitalDisplayName} • Address: {hospitalInfo?.address || "—"}</p></CardContent></Card>)}
              {!isPatientSelf && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-black text-[#0056D2]">Patients</h1><p className="text-sm text-slate-500">Your hospital&apos;s patient list. Select a patient to see their file.</p></div>{cameFromDoctor && <Button className="rounded-full bg-[#0056D2] text-white" onClick={()=>goRoute("/hospital-doctor-dashboard")}><ArrowLeft className="w-4 h-4 mr-1"/> Back to Waiting for Review</Button>}<button onClick={()=>{ setShowStaffList(false); }} className="text-[12px] font-bold underline text-[#0056D2]">← Back to Patient Login</button></div>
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
