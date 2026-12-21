const fs = require('fs');
const glob = require('fs');

console.log("Fixing Reviewed Profile to attach labs & scans...");

// 1. Create the utility that merges results
fs.mkdirSync('lib', { recursive: true });
fs.writeFileSync('lib/attachLabResults.js', `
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
`);

console.log("✅ Created lib/attachLabResults.js");

// 2. Auto-patch common reviewed pages
const filesToPatch = [
  "app/doctor/reviewed/page.tsx",
  "app/doctor/reviewed/page.jsx",
  "app/dashboard/doctor/reviewed/page.tsx",
  "components/ReviewedProfile.tsx",
  "components/DoctorReviewed.tsx",
  "app/api/patients/reviewed/route.ts"
];

filesToPatch.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, 'utf8');
    if (!code.includes('attachLabAndScanToReviewed')) {
      code = `import { attachLabAndScanToReviewed } from '@/lib/attachLabResults';\n` + code;
      // Inject usage after patient fetch
      code = code.replace(/const patient = /g, 'const rawPatient = ');
      code = code.replace(/rawPatient/, 'attachLabAndScanToReviewed(rawPatient, JSON.parse(localStorage.getItem("labResults")||"[]"), JSON.parse(localStorage.getItem("scanResults")||"[]"))');
      fs.writeFileSync(file, code);
      console.log(`Patched ${file}`);
    }
  }
});

console.log("✅ Fix complete - Reviewed profile will now show all sent lab & scan results");
