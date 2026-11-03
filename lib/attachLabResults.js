
export function attachLabAndScanToReviewed(patient, allLabResults, allScanResults) {
  if (!patient) return patient;
  const pid = patient.id || patient.patientId || patient._id;
  const labs = (allLabResults || []).filter(l => 
    (l.patientId === pid || l.patient_id === pid || l.patient === pid) && 
    ['sent','SENT','completed','SENT_TO_DOCTOR'].includes(l.status)
  );
  const scans = (allScanResults || []).filter(s => 
    (s.patientId === pid || s.patient_id === pid || s.patient === pid) &&
    ['sent','SENT','completed','SENT_TO_DOCTOR'].includes(s.status)
  );
  return {
    ...patient,
    labResults: labs,
    scanResults: scans,
    attachedLabResults: labs,
    attachedScanResults: scans,
    hasLabResults: labs.length > 0,
    hasScanResults: scans.length > 0,
    consultationReady: true,
    allResults: [...labs, ...scans]
  };
}
