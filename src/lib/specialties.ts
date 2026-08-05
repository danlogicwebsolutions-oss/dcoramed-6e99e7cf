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
