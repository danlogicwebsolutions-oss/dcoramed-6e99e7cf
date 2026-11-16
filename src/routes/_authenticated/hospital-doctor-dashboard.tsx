// src/pages/HospitalDoctorDashboard.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer, FileText, Activity, Eye, X } from "lucide-react";

// ---------- Types ----------
type Hospital = {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  logo_url: string | null;
  city?: string;
  state?: string;
};

type Patient = {
  id: string;
  full_name: string;
  hospital_no: string;
  age?: number | null;
  date_of_birth?: string | null;
  sex?: string | null;
  gender?: string | null;
  phone?: string | null;
  address?: string | null;
  blood_group?: string | null;
  genotype?: string | null;
  allergies?: string | null;
  email?: string | null;
};

type Doctor = {
  id: string;
  full_name: string;
  qualification?: string;
  license_number?: string;
  mdcn_number?: string;
  specialty?: string;
  signature_url?: string | null;
};

type ReportData = {
  diagnosis: string;
  clinical_findings: string;
  treatment_given: string;
  doctor_advice: string;
  follow_up: string;
  date: string;
  fitness_status?: string;
  fitness_remarks?: string;
  valid_until?: string;
};

export default function HospitalDoctorDashboard() {
  const navigate = useNavigate();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // view: dashboard | profile | report | fitness
  const [view, setView] = useState<"dashboard" | "profile" | "report" | "fitness">("dashboard");
  const [report, setReport] = useState<ReportData>({
    diagnosis: "",
    clinical_findings: "",
    treatment_given: "",
    doctor_advice: "",
    follow_up: "",
    date: new Date().toLocaleDateString("en-GB"),
    fitness_status: "FIT",
    fitness_remarks: "",
    valid_until: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Doctor profile
    const { data: doc } = await supabase
      .from("providers")
      .select("id, full_name, qualification, license_number, mdcn_number, specialty, signature_url, hospital_id")
      .eq("user_id", user.id)
      .single();
    if (doc) {
      setDoctor({
        id: doc.id,
        full_name: doc.full_name,
        qualification: doc.qualification || "MBBS",
        license_number: doc.license_number || doc.mdcn_number || "",
        mdcn_number: doc.mdcn_number || doc.license_number || "",
        specialty: doc.specialty,
        signature_url: doc.signature_url,
      });
      // Hospital profile - use hospital_id from doctor
      const { data: hosp } = await supabase
        .from("hospitals")
        .select("*")
        .eq("id", doc.hospital_id)
        .single();
      if (hosp) setHospital(hosp);
    }

    // Patients for this hospital
    const { data: pats } = await supabase
      .from("hospital_patients")
      .select("*")
      .order("created_at", { ascending: false });
    if (pats) setPatients(pats as Patient[]);
  }

  const goBack = () => {
    if (view === "report" || view === "fitness") setView("profile");
    else setView("dashboard");
  };

  const openProfile = (p: Patient) => {
    setSelectedPatient(p);
    setView("profile");
  };

  const handlePrint = () => window.print();

  // ================= FULL PAGE: PATIENT PROFILE =================
  if (view === "profile" && selectedPatient) {
    const p = selectedPatient;
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 py-6 print:hidden">
          <Button variant="outline" onClick={() => setView("dashboard")} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Go Back to Dashboard
          </Button>
        </div>

        <div className="max-w-5xl mx-auto px-4 pb-10">
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                {p.full_name?.charAt(0)}
              </div>
              <div>
                <CardTitle className="text-2xl">{p.full_name}</CardTitle>
                <p className="text-slate-500">Hospital No: {p.hospital_no} • {p.sex || p.gender || "-"} • {p.age ? `${p.age} years` : p.date_of_birth || "-"}</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <ProfileField label="Full Name" value={p.full_name} />
                <ProfileField label="Hospital No" value={p.hospital_no} />
                <ProfileField label="Date of Birth" value={p.date_of_birth || "-"} />
                <ProfileField label="Age" value={p.age ? `${p.age} years` : "-"} />
                <ProfileField label="Sex" value={p.sex || p.gender || "-"} />
                <ProfileField label="Phone" value={p.phone || "-"} />
                <ProfileField label="Email" value={p.email || "-"} />
                <ProfileField label="Blood Group" value={p.blood_group || "-"} />
                <ProfileField label="Genotype" value={p.genotype || "-"} />
                <ProfileField label="Allergies" value={p.allergies || "None recorded"} />
                <ProfileField label="Address" value={p.address || "-"} />
              </div>

              <div className="flex gap-3 mt-8 print:hidden">
                <Button onClick={() => setView("report")}><FileText className="w-4 h-4 mr-2" /> + Medical Report</Button>
                <Button variant="secondary" onClick={() => setView("fitness")}><Activity className="w-4 h-4 mr-2" /> + Fitness Cert.</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ================= FULL PAGE: MEDICAL REPORT / FITNESS CERT =================
  if ((view === "report" || view === "fitness") && selectedPatient) {
    const p = selectedPatient;
    const isFitness = view === "fitness";
    return (
      <div className="min-h-screen bg-slate-100">
        {/* Top bar - hidden on print */}
        <div className="max-w-[850px] mx-auto px-4 py-4 flex justify-between print:hidden">
          <Button variant="outline" onClick={goBack}><ArrowLeft className="w-4 h-4 mr-2" /> Go Back</Button>
          <div className="flex gap-2">
            <Button onClick={handlePrint}><Printer className="w-4 h-4 mr-2" /> Print {isFitness ? "Certificate" : "Report"}</Button>
            <Button variant="outline" onClick={() => setView("profile")}><X className="w-4 h-4 mr-2" /> Close</Button>
          </div>
        </div>

        {/* ===== EDIT FORM - hidden on print ===== */}
        <div className="max-w-[850px] mx-auto px-4 pb-4 print:hidden">
          <Card>
            <CardContent className="pt-6 space-y-3">
              {!isFitness ? (
                <>
                  <ReportInput label="Diagnosis" value={report.diagnosis} onChange={(v) => setReport({ ...report, diagnosis: v })} />
                  <ReportInput label="Clinical Findings" textarea value={report.clinical_findings} onChange={(v) => setReport({ ...report, clinical_findings: v })} />
                  <ReportInput label="Treatment Given" textarea value={report.treatment_given} onChange={(v) => setReport({ ...report, treatment_given: v })} />
                  <ReportInput label="Doctor Advice" textarea value={report.doctor_advice} onChange={(v) => setReport({ ...report, doctor_advice: v })} />
                  <ReportInput label="Follow-Up" value={report.follow_up} onChange={(v) => setReport({ ...report, follow_up: v })} />
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm font-medium">Fitness Status
                      <select value={report.fitness_status} onChange={(e) => setReport({ ...report, fitness_status: e.target.value })} className="w-full border rounded px-3 py-2 mt-1">
                        <option>FIT</option><option>FIT WITH RESTRICTIONS</option><option>UNFIT</option><option>REQUIRES FURTHER EVALUATION</option>
                      </select>
                    </label>
                    <ReportInput label="Valid Until" type="date" value={report.valid_until || ""} onChange={(v) => setReport({ ...report, valid_until: v })} />
                  </div>
                  <ReportInput label="Clinical Findings" textarea value={report.clinical_findings} onChange={(v) => setReport({ ...report, clinical_findings: v })} />
                  <ReportInput label="Remarks / Restrictions" textarea value={report.fitness_remarks || ""} onChange={(v) => setReport({ ...report, fitness_remarks: v })} />
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ===== PRINTABLE DOCUMENT ===== */}
        <div className="max-w-[850px] mx-auto px-4 pb-10">
          <div className="bg-white shadow-lg p-8 md:p-10 print:shadow-none print:p-0 print:m-0" id="print-area">
            {/* HOSPITAL HEADER - NO D-CORAMED */}
            <div className="flex items-start gap-4 border-b-[3px] border-blue-800 pb-4">
              {hospital?.logo_url ? (
                <img src={hospital.logo_url} alt={hospital.name} className="w-20 h-20 object-contain" />
              ) : (
                <div className="w-20 h-20 bg-blue-800 text-white flex items-center justify-center font-bold text-2xl rounded">
                  {hospital?.name?.charAt(0) || "H"}
                </div>
              )}
              <div className="flex-1 text-center">
                <h1 className="text-[26px] leading-tight font-bold tracking-wide text-blue-800 uppercase">{hospital?.name || "Hospital Name"}</h1>
                <p className="text-[13px] text-slate-600">{hospital?.address || "Hospital Address"}</p>
                <p className="text-[13px] text-slate-600">
                  Tel: {hospital?.phone || "-"} {hospital?.email ? `• Email: ${hospital.email}` : ""} {hospital?.city ? `• ${hospital.city}, ${hospital.state || ""}` : ""}
                </p>
                <p className="text-[11px] tracking-[0.2em] text-slate-500 mt-1 uppercase">
                  {isFitness ? "Medical Fitness Certificate • Confidential" : "Medical Report • Confidential"}
                </p>
              </div>
              <div className="w-20 hidden md:block" />
            </div>

            {/* TITLE */}
            <h2 className="text-center font-bold text-lg underline my-4 uppercase tracking-wide">
              {isFitness ? "Certificate of Medical Fitness" : "Medical Report"}
            </h2>

            {/* PATIENT FULL DETAILS */}
            <div className="border border-slate-300 rounded p-4 mb-5">
              <p className="font-bold text-sm mb-2 bg-slate-100 px-2 py-1 -mx-2 -mt-2">PATIENT DETAILS</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[13.5px]">
                <span><b>Full Name:</b> {p.full_name}</span>
                <span><b>Hospital No:</b> {p.hospital_no}</span>
                <span><b>Age / Sex:</b> {p.age ? `${p.age} years` : "-"} / {p.sex || p.gender || "-"}</span>
                <span><b>Date of Birth:</b> {p.date_of_birth || "-"}</span>
                <span><b>Phone:</b> {p.phone || "-"}</span>
                <span><b>Email:</b> {p.email || "-"}</span>
                <span className="col-span-2"><b>Address:</b> {p.address || "-"}</span>
                <span><b>Blood Group:</b> {p.blood_group || "-"}</span>
                <span><b>Genotype:</b> {p.genotype || "-"}</span>
                <span className="col-span-2"><b>Allergies:</b> {p.allergies || "None recorded"}</span>
                <span><b>Date:</b> {report.date}</span>
                <span><b>Report No:</b> {isFitness ? "FIT" : "MR"}/{p.hospital_no}/{new Date().getFullYear()}</span>
              </div>
            </div>

            {/* BODY */}
            {!isFitness ? (
              <div className="space-y-4 text-[14px] leading-relaxed">
                <Section title="Diagnosis" value={report.diagnosis} />
                <Section title="Clinical Findings" value={report.clinical_findings} />
                <Section title="Treatment Given" value={report.treatment_given} />
                <Section title="Doctor Advice" value={report.doctor_advice} />
                <Section title="Follow-Up" value={report.follow_up || "As advised / if symptoms worsen, return immediately."} />
              </div>
            ) : (
              <div className="space-y-4 text-[14px] leading-relaxed">
                <p>This is to certify that <b>{p.full_name}</b> (Hospital No: {p.hospital_no}, Age/Sex: {p.age || "-"} / {p.sex || p.gender || "-"}) was examined at <b>{hospital?.name}</b> on <b>{report.date}</b> and was found to be:</p>
                <p className="text-center font-bold text-xl border-2 border-blue-800 py-3 uppercase">{report.fitness_status}</p>
                <Section title="Clinical Findings" value={report.clinical_findings} />
                <Section title="Remarks / Restrictions" value={report.fitness_remarks || "No restrictions."} />
                {report.valid_until && <p><b>Valid Until:</b> {report.valid_until}</p>}
                <p className="text-[12px] text-slate-500 italic">This certificate is issued based on clinical examination on the date above and is valid only for the purpose stated.</p>
              </div>
            )}

            {/* DOCTOR SIGN-OFF AT DOWNSIDE */}
            <div className="mt-14 pt-4 border-t border-slate-200">
              <div className="flex justify-between items-end gap-8">
                <div className="text-[13.5px]">
                  <p className="text-slate-500 text-xs mb-6">Doctor's Signature & Stamp</p>
                  <div className="border-t border-slate-800 w-56 pt-1">
                    {doctor?.signature_url && <img src={doctor.signature_url} alt="signature" className="h-12 object-contain -mt-12 mb-1" />}
                    <p className="font-bold text-[15px]">Dr. {doctor?.full_name || "Doctor Name"}</p>
                    <p className="text-slate-600">{doctor?.qualification || "MBBS"} {doctor?.specialty ? `• ${doctor.specialty}` : ""}</p>
                    <p className="text-slate-600">MDCN No: {doctor?.mdcn_number || doctor?.license_number || "-"}</p>
                    <p className="text-slate-600">Date: {report.date}</p>
                  </div>
                </div>
                <div className="text-[13.5px] text-right">
                  <p className="text-slate-500 text-xs mb-6">Patient Signature</p>
                  <div className="border-t border-slate-800 w-48 pt-1">
                    <p className="font-medium">{p.full_name}</p>
                    <p className="text-slate-600">Date: {report.date}</p>
                  </div>
                </div>
              </div>
              {/* Hospital footer - no D-Coramed */}
              <p className="text-center text-[11px] text-slate-500 mt-8 border-t pt-2">
                {hospital?.name} • {hospital?.address} • Tel: {hospital?.phone} {hospital?.email ? `• ${hospital.email}` : ""} — This is an official document from {hospital?.name}. Verify with the hospital using Hospital No: {p.hospital_no}.
              </p>
            </div>
          </div>
        </div>

        <style>{`
          @media print {
            body * { visibility: hidden; }
            #print-area, #print-area * { visibility: visible; }
            #print-area { position: absolute; left: 0; top: 0; width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  // ================= DASHBOARD =================
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          {hospital?.logo_url && <img src={hospital.logo_url} className="w-12 h-12 object-contain rounded" alt="" />}
          <div>
            <h1 className="text-2xl font-bold">{hospital?.name || "Hospital Doctor Dashboard"}</h1>
            <p className="text-slate-500 text-sm">{hospital?.address} • {hospital?.phone}</p>
          </div>
        </div>

        <div className="grid gap-4">
          {patients.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold">{p.full_name}</p>
                  <p className="text-sm text-slate-500">{p.hospital_no} • {p.sex || p.gender} • {p.age} yrs</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => openProfile(p)}><Eye className="w-4 h-4 mr-2" /> View Patient Profile</Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {patients.length === 0 && <p className="text-slate-500">No patients yet.</p>}
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return <div><p className="text-slate-500 text-xs">{label}</p><p className="font-medium">{value}</p></div>;
}
function Section({ title, value }: { title: string; value: string }) {
  return <div><p className="font-bold uppercase text-[13px] tracking-wide">{title}</p><p className="whitespace-pre-wrap border-b border-dotted border-slate-300 pb-2 min-h-[28px]">{value || "—"}</p></div>;
}
function ReportInput({ label, value, onChange, textarea, type }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; type?: string }) {
  return (
    <label className="block text-sm font-medium">{label}
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={2} className="w-full border rounded px-3 py-2 mt-1 font-normal" />
      ) : (
        <input type={type || "text"} value={value} onChange={(e) => onChange(e.target.value)} className="w-full border rounded px-3 py-2 mt-1 font-normal" />
      )}
    </label>
  );
}
