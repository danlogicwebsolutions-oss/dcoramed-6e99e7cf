import { jsPDF } from "jspdf";

function header(doc: jsPDF, title: string, patientName: string) {
  doc.setFillColor(26, 54, 93);
  doc.rect(0, 0, 210, 24, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text("D-CORAMED", 12, 12);
  doc.setFontSize(9);
  doc.text("Operated by Dan Logic Web Solutions", 12, 18);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text(title, 12, 34);
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text(`Patient: ${patientName}`, 12, 41);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 12, 46);
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.6);
  doc.line(12, 49, 198, 49);
}

function footer(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      "NDPA-protected. This document was generated from your D-Coramed record. Clinical liability rests with the prescribing provider.",
      12, 290,
    );
    doc.text(`Page ${i} / ${pages}`, 180, 290);
  }
}

function block(doc: jsPDF, lines: string[], y: number): number {
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  for (const l of lines) {
    if (y > 275) { doc.addPage(); y = 20; }
    const wrapped = doc.splitTextToSize(l, 186);
    doc.text(wrapped, 12, y);
    y += wrapped.length * 5 + 1;
  }
  return y + 3;
}

function auditSection(doc: jsPDF, y: number, logs: any[], scope: string): number {
  if (y > 250) { doc.addPage(); y = 20; }
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.4);
  doc.line(12, y, 198, y);
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Immutable clinical audit trail — ${scope}`, 12, y);
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text(
    "Append-only log per NDPA 2023 & MDCN record-keeping standards. Entries cannot be modified or deleted.",
    12, y,
  );
  y += 6;
  if (!logs.length) return block(doc, ["No audit entries recorded for this scope."], y);
  for (const l of logs) {
    const when = l.created_at ? new Date(l.created_at).toLocaleString() : "—";
    y = block(doc, [
      `• [${(l.action ?? "").toUpperCase()}] ${l.entity_type} #${String(l.entity_id ?? "").slice(0, 8)}`,
      `   Actor: ${l.actor_role ?? "—"}   |   When: ${when}`,
      l.booking_id ? `   Booking: ${String(l.booking_id).slice(0, 8)}` : "",
    ].filter(Boolean), y);
  }
  return y;
}

export type PrescriberIdentity = {
  name: string;
  folio?: string | null;
  profileNumber?: string | null;
  signatureDataUrl?: string | null;
};

/** Renders the prescribing clinician's name, profile number and signature image. */
function prescriberBlock(doc: jsPDF, prescribers: PrescriberIdentity[], y: number): number {
  if (!prescribers.length) return y;
  if (y > 220) { doc.addPage(); y = 20; }
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.4);
  doc.line(12, y, 198, y);
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Prescribing clinician(s)", 12, y);
  y += 5;
  for (const p of prescribers) {
    if (y > 240) { doc.addPage(); y = 20; }
    y = block(doc, [
      `Name: ${p.name}`,
      p.folio ? `MDCN folio: ${p.folio}` : "",
      p.profileNumber ? `D-Coramed profile number: ${p.profileNumber}` : "",
    ].filter(Boolean), y);
    if (p.signatureDataUrl) {
      try {
        doc.addImage(p.signatureDataUrl, "PNG", 12, y, 45, 18);
        y += 20;
      } catch { /* unsupported image — skip gracefully */ }
    }
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.3);
    doc.line(12, y, 70, y);
    y += 4;
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("Authorised signature", 12, y);
    doc.setTextColor(0, 0, 0);
    y += 8;
  }
  return y;
}

export function downloadPrescriptionsPdf(
  patientName: string,
  rows: any[],
  audit: any[] = [],
  prescribers: PrescriberIdentity[] = [],
) {
  const doc = new jsPDF();
  header(doc, "Prescription History", patientName);
  let y = 58;
  if (!rows.length) y = block(doc, ["No prescriptions on file."], y);
  for (const r of rows) {
    y = block(doc, [
      `• ${r.medication}  —  ${r.dosage ?? ""} / ${r.frequency ?? ""} / ${r.duration ?? ""}`,
      `   Prescribed by: ${r.providers?.full_name ?? "—"}${r.providers?.mdcn_folio ? `  (MDCN ${r.providers.mdcn_folio})` : ""}`,
      `   Instructions: ${r.instructions ?? "—"}`,
      `   Issued: ${new Date(r.created_at).toLocaleString()}${r.is_controlled ? "   [CONTROLLED]" : ""}`,
      " ",
    ], y);
  }
  y = prescriberBlock(doc, prescribers, y + 2);
  y = auditSection(doc, y + 4, audit, "Prescriptions");
  footer(doc);
  doc.save(`d-coramed-prescriptions-${Date.now()}.pdf`);
}

export function downloadLabResultsPdf(patientName: string, rows: any[], audit: any[] = []) {
  const doc = new jsPDF();
  header(doc, "Laboratory Results", patientName);
  let y = 58;
  if (!rows.length) y = block(doc, ["No lab orders on file."], y);
  for (const r of rows) {
    y = block(doc, [
      `Order #${String(r.id).slice(0, 8)}  —  Status: ${r.status}`,
      `Tests: ${(r.tests ?? []).join(", ") || "—"}`,
      `Clinical notes: ${r.clinical_notes ?? "—"}`,
      `Results: ${r.results ? JSON.stringify(r.results) : "Pending"}`,
      `Ordered: ${new Date(r.created_at).toLocaleString()}`,
      " ",
    ], y);
  }
  y = auditSection(doc, y + 4, audit, "Lab orders");
  footer(doc);
  doc.save(`d-coramed-lab-results-${Date.now()}.pdf`);
}

export function downloadVisitSummaryPdf(patientName: string, bookings: any[], audit: any[] = []) {
  const doc = new jsPDF();
  header(doc, "Visit Summary", patientName);
  let y = 58;
  if (!bookings.length) y = block(doc, ["No consultations on file."], y);
  for (const b of bookings) {
    y = block(doc, [
      `Consultation #${String(b.id).slice(0, 8)}`,
      `Provider: ${b.providers?.full_name ?? "—"}`,
      `Scheduled: ${b.scheduled_at ? new Date(b.scheduled_at).toLocaleString() : "On-demand"}`,
      `Status: ${b.status}   |   Payment: ${b.payment_status}`,
      `Reason: ${b.reason ?? "—"}`,
      " ",
    ], y);
  }
  y = auditSection(doc, y + 4, audit, "Consultations & messages");
  footer(doc);
  doc.save(`d-coramed-visits-${Date.now()}.pdf`);
}

export function downloadRecordsPdf(patientName: string, records: any[], audit: any[] = []) {
  return recordsPdf(patientName, records, audit);
}

function recordsPdf(patientName: string, records: any[], audit: any[] = []) {
  const doc = new jsPDF();
  header(doc, "Personal Health Records", patientName);
  let y = 58;
  if (!records.length) y = block(doc, ["No records on file."], y);
  for (const r of records) {
    y = block(doc, [
      `[${r.kind.toUpperCase()}] ${r.title}`,
      r.content?.body ? `   ${r.content.body}` : "",
      `   ${new Date(r.created_at).toLocaleString()}`,
      " ",
    ].filter(Boolean), y);
  }
  y = auditSection(doc, y + 4, audit, "Health records");
  footer(doc);
  doc.save(`d-coramed-records-${Date.now()}.pdf`);
}

export type ConsultSummary = {
  bookingId: string;
  providerName: string;
  scheduledAt: string | null;
  finalizedAt: string | null;
  presentingComplaint: string;
  examinationFindings: string;
  assessment: string;
  plan: string;
  followUp: string;
};

export function downloadConsultSummaryPdf(patientName: string, s: ConsultSummary) {
  const doc = new jsPDF();
  header(doc, "Consultation Summary", patientName);
  let y = 58;
  y = block(doc, [
    `Consultation #${s.bookingId.slice(0, 8)}`,
    `Attending provider: ${s.providerName}`,
    `Scheduled: ${s.scheduledAt ? new Date(s.scheduledAt).toLocaleString() : "On-demand"}`,
    `Status: ${s.finalizedAt ? `Finalized ${new Date(s.finalizedAt).toLocaleString()}` : "Draft — not yet finalized by the provider"}`,
    " ",
  ], y);
  const sections: Array<[string, string]> = [
    ["Presenting complaint", s.presentingComplaint],
    ["Examination findings", s.examinationFindings],
    ["Assessment", s.assessment],
    ["Plan", s.plan],
    ["Follow-up", s.followUp],
  ];
  for (const [label, body] of sections) {
    y = block(doc, [label.toUpperCase(), body?.trim() ? body : "—", " "], y);
  }
  footer(doc);
  doc.save(`d-coramed-consult-summary-${s.bookingId.slice(0, 8)}.pdf`);
}
export type ErxDocument = {
  bookingId: string;
  version: number;
  issuedAt: string;
  patientName: string;
  patientNumber?: string | null;
  providerName: string;
  providerFolio?: string | null;
  clinicalNotes?: string | null;
  lines: Array<{
    medication: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string | null;
  }>;
  superseded?: boolean;
};

/** Patient-friendly prescription sheet generated from the saved eRx record. */
export function downloadErxPdf(doc_: ErxDocument) {
  const doc = new jsPDF();
  header(doc, `E-Prescription — Version ${doc_.version}`, doc_.patientName);
  let y = 58;

  y = block(doc, [
    `Consultation: #${doc_.bookingId.slice(0, 8)}`,
    `Prescribing physician: ${doc_.providerName}`,
    `MDCN folio: ${doc_.providerFolio ?? "—"}`,
    doc_.patientNumber ? `Patient ID: ${doc_.patientNumber}` : "",
    `Issued: ${new Date(doc_.issuedAt).toLocaleString()}`,
    doc_.superseded ? "STATUS: SUPERSEDED — a newer version of this prescription exists." : "STATUS: Current version",
    " ",
  ].filter(Boolean), y);

  if (doc_.clinicalNotes?.trim()) {
    y = block(doc, ["CLINICAL NOTES", doc_.clinicalNotes.trim(), " "], y);
  }

  y = block(doc, ["YOUR MEDICINES"], y);
  if (!doc_.lines.length) {
    y = block(doc, ["No medicines were issued on this prescription."], y);
  }
  doc_.lines.forEach((l, i) => {
    y = block(doc, [
      `${i + 1}. ${l.medication}`,
      `   How much: ${l.dosage}`,
      `   How often: ${l.frequency}`,
      `   For how long: ${l.duration}`,
      l.instructions ? `   Directions: ${l.instructions}` : "",
      " ",
    ].filter(Boolean), y);
  });

  y = block(doc, [
    "HOW TO USE THIS PRESCRIPTION",
    "• Take each medicine exactly as written above. Do not change the dose yourself.",
    "• Finish the full course even if you start feeling better, unless your doctor tells you to stop.",
    "• Present this sheet at any registered pharmacy. Keep a copy for your records.",
    "• If you notice a rash, swelling, breathing difficulty or any severe reaction, stop the medicine and seek urgent care.",
  ], y + 2);

  footer(doc);
  doc.save(`d-coramed-prescription-${doc_.bookingId.slice(0, 8)}-v${doc_.version}.pdf`);
}

export type HospitalConsultDoc = {
  hospitalName: string;
  patientName: string;
  mrn: string;
  ageGender?: string;
  bloodGroup?: string | null;
  allergies?: string | null;
  encounterNumber?: string | null;
  visitDate: string;
  chiefComplaint?: string | null;
  note: {
    presenting_complaint?: string | null;
    history?: string | null;
    examination_findings?: string | null;
    assessment?: string | null;
    diagnosis?: string | null;
    plan?: string | null;
  };
  vitals?: string[];
  results?: string[];
  medications?: string[];
  clinician: PrescriberIdentity;
};

/** Full consultation summary a hospital doctor can print or hand to the patient. */
export function downloadHospitalConsultPdf(d: HospitalConsultDoc) {
  const doc = new jsPDF();
  header(doc, `Consultation summary — ${d.hospitalName}`, d.patientName);
  let y = 58;
  y = block(doc, [
    `MRN: ${d.mrn}`,
    d.encounterNumber ? `Visit number: ${d.encounterNumber}` : "",
    `Visit date: ${d.visitDate}`,
    d.ageGender ? `Age / sex: ${d.ageGender}` : "",
    d.bloodGroup ? `Blood group: ${d.bloodGroup}` : "",
    d.allergies ? `ALLERGIES: ${d.allergies}` : "Allergies: none recorded",
    d.chiefComplaint ? `Chief complaint: ${d.chiefComplaint}` : "",
  ].filter(Boolean), y);

  const n = d.note;
  const sections: [string, string | null | undefined][] = [
    ["Presenting complaint", n.presenting_complaint],
    ["History", n.history],
    ["Examination findings", n.examination_findings],
    ["Assessment", n.assessment],
    ["Diagnosis", n.diagnosis],
    ["Plan", n.plan],
  ];
  for (const [label, value] of sections) {
    if (!value) continue;
    y = block(doc, [`${label.toUpperCase()}`, value, " "], y);
  }
  if (d.vitals?.length) y = block(doc, ["VITALS", ...d.vitals, " "], y);
  if (d.results?.length) y = block(doc, ["INVESTIGATIONS", ...d.results, " "], y);
  if (d.medications?.length) y = block(doc, ["MEDICATIONS", ...d.medications, " "], y);

  prescriberBlock(doc, [d.clinician], y);
  footer(doc);
  doc.save(`consultation-${d.mrn}-${Date.now()}.pdf`);
}

export type MedicalCertificateDoc = {
  hospitalName: string;
  patientName: string;
  mrn: string;
  kind: "sick_leave" | "fitness";
  diagnosis?: string | null;
  fromDate: string;
  toDate: string;
  remarks?: string | null;
  clinician: PrescriberIdentity;
};

/** Sick-leave or fitness-to-work certificate signed by the attending doctor. */
export function downloadMedicalCertificatePdf(d: MedicalCertificateDoc) {
  const doc = new jsPDF();
  const title = d.kind === "sick_leave" ? "Medical certificate — sick leave" : "Certificate of fitness";
  header(doc, `${title} — ${d.hospitalName}`, d.patientName);
  let y = 58;
  y = block(doc, [
    `MRN: ${d.mrn}`,
    `Issued: ${new Date().toLocaleDateString()}`,
    " ",
    d.kind === "sick_leave"
      ? `This is to certify that ${d.patientName} was examined at ${d.hospitalName} and is medically unfit for work or school from ${d.fromDate} to ${d.toDate}.`
      : `This is to certify that ${d.patientName} was examined at ${d.hospitalName} and is medically fit to resume work or school with effect from ${d.fromDate}.`,
    " ",
    d.diagnosis ? `Clinical summary: ${d.diagnosis}` : "",
    d.remarks ? `Remarks: ${d.remarks}` : "",
  ].filter(Boolean), y);
  prescriberBlock(doc, [d.clinician], y + 4);
  footer(doc);
  doc.save(`medical-certificate-${d.mrn}-${Date.now()}.pdf`);
}
