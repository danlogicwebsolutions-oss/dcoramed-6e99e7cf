/**
 * Health specialties offered on D-Coramed. Doctors pick one during onboarding
 * and patients can search the directory by specialty or by name.
 */
export const HEALTH_SPECIALTIES = [
  "General Practice / Family Medicine",
  "Internal Medicine",
  "Paediatrics",
  "Obstetrics & Gynaecology",
  "General Surgery",
  "Orthopaedics",
  "Cardiology",
  "Dermatology",
  "Endocrinology",
  "Gastroenterology",
  "Nephrology",
  "Neurology",
  "Oncology",
  "Ophthalmology",
  "ENT (Otorhinolaryngology)",
  "Psychiatry & Mental Health",
  "Pulmonology / Respiratory Medicine",
  "Rheumatology",
  "Urology",
  "Infectious Diseases",
  "Haematology",
  "Radiology",
  "Anaesthesiology",
  "Emergency Medicine",
  "Public Health",
  "Nutrition & Dietetics",
  "Physiotherapy",
  "Dentistry",
  "Sexual & Reproductive Health",
  "Geriatrics",
] as const;

export type HealthSpecialty = (typeof HEALTH_SPECIALTIES)[number];

/**
 * Nursing specialisations recognised by the Nursing and Midwifery Council of
 * Nigeria (NMCN) — shown on the nurse portal instead of the medical list.
 */
export const NURSE_SPECIALTIES = [
  "General Nursing (RN)",
  "Midwifery (RM)",
  "Public Health Nursing",
  "Community Health Nursing",
  "Paediatric Nursing",
  "Neonatal / NICU Nursing",
  "Accident & Emergency Nursing",
  "Critical Care / ICU Nursing",
  "Perioperative (Theatre) Nursing",
  "Anaesthetic Nursing",
  "Medical-Surgical Nursing",
  "Cardiac Nursing",
  "Renal / Dialysis Nursing",
  "Oncology Nursing",
  "Psychiatric & Mental Health Nursing",
  "Geriatric Nursing",
  "Orthopaedic Nursing",
  "Ophthalmic Nursing",
  "ENT Nursing",
  "Burns & Plastic Nursing",
  "Wound & Ostomy Care Nursing",
  "Infection Prevention & Control Nursing",
  "Occupational Health Nursing",
  "School Health Nursing",
  "Family Planning & Reproductive Health Nursing",
  "HIV / Infectious Disease Nursing",
  "Palliative & Hospice Nursing",
  "Nurse Education",
  "Nursing Administration",
  "Home-Based & Domiciliary Nursing",
] as const;

export type NurseSpecialty = (typeof NURSE_SPECIALTIES)[number];

/**
 * Medical laboratory science specialisations registered by the Medical
 * Laboratory Science Council of Nigeria (MLSCN).
 */
export const LAB_SPECIALTIES = [
  "Chemical Pathology / Clinical Chemistry",
  "Haematology",
  "Blood Group Serology & Transfusion Science",
  "Medical Microbiology",
  "Bacteriology",
  "Virology",
  "Mycology",
  "Parasitology",
  "Histopathology",
  "Cytopathology",
  "Immunology & Serology",
  "Molecular Biology / PCR Diagnostics",
  "Genetics & Cytogenetics",
  "Endocrinology Assays",
  "Toxicology & Drug Testing",
  "Phlebotomy & Sample Management",
  "Point-of-Care Testing",
  "Public Health Laboratory Science",
  "Tuberculosis Diagnostics",
  "HIV & Viral Load Testing",
  "Malaria Diagnostics",
  "Clinical Microscopy & Urinalysis",
  "Andrology & Fertility Testing",
  "Forensic Laboratory Science",
  "Quality Assurance & Laboratory Accreditation",
  "Laboratory Management",
  "Radiography / Medical Imaging Science",
  "Anatomic Pathology Support",
  "Biomedical Research",
  "Veterinary Public Health Laboratory",
] as const;

export type LabSpecialty = (typeof LAB_SPECIALTIES)[number];

/** Picks the right specialty list for a practitioner role. */
export function specialtiesForRole(role: string | null | undefined): readonly string[] {
  if (role === "nurse") return NURSE_SPECIALTIES;
  if (role === "lab_admin") return LAB_SPECIALTIES;
  return HEALTH_SPECIALTIES;
}
