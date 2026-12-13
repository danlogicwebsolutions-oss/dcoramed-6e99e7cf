// hospital-lab - FIXED CLEAN + NEUTROPHILS + SOUND + CANSEND-TRUE - PASTE-BACK
// FIX 2026-12-13: NOTHING COMPULSORY - const canSend = true; SEND always allowed. Empty result CAN be sent. No required-param block, no empty-result block.
// FIX 2026-12-11: Result saves ONLY parameter + value (+ Remarks). No TEST PARAMETER header, no table, no Not specified / Not flagged, no PREPARED footer. Neutrophils 50 - 70. Top banner + Structured-test-parameters component removed, clean Result box kept. Notification sound on new pending + on send.
// FIX 2026-12-11: Per-test send kept: sending 1 of 3 tests sends only that test, doctor sees it at once.
// @ts-nocheck - LAB PER-TEST FORMATS 2026-12-11: each test has its OWN result format + params + values (Malaria 4, Antenatal 9, FBC 14, Urinalysis 18, Culture = Organism + Sensitivity S/I/R, etc.) + reference ranges + live preview. DB lab_test_parameters still wins when present. Save to lab_order_results. No auto-navigate after save.
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { labReportError } from "@/lib/hospital-lab-report";
import { toast } from "sonner";
import { Activity, ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Clock, ExternalLink, FileCheck, FlaskConical, Loader2, Pencil, Printer, Search, Send, Sparkles, TestTube2, TrendingUp, ShieldCheck, CircleAlert } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-lab")({
  staticData: { allowedRoles: ["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin"] } as any,
  head: () => ({
    meta: [
      { title: "Hospital Laboratory - D-Coramed" },
      { name: "description", content: "Hospital diagnostic worklist - paid and approved orders only." },
      { property: "og:title", content: "Hospital Laboratory - D-Coramed" },
      { property: "og:description", content: "Hospital diagnostic worklist - paid and approved orders only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalLab,
});

type LabOrder = {
  id: string;
  hospital_id: string;
  hospital_patient_id: string;
  encounter_id: string | null;
  order_kind: string;
  tests: string[];
  test_name?: string;
  status: string;
  release_status?: string | null;
  nhis_vetting_status?: string | null;
  payer_type?: string | null;
  hmo_approval_status?: string | null;
  payment_status?: string | null;
  requires_approval?: boolean | null;
  clinical_notes: string | null;
  diagnosis?: string | null;
  doctor_diagnosis?: string | null;
  encounter_diagnosis?: string | null;
  chief_complaint?: string | null;
  assessment?: string | null;
  symptoms?: string | null;
  encounter?: any;
  results: string | null;
  result_image_url: string | null;
  created_at: string;
  handled_by?: string | null;
  result_uploaded_at?: string | null;
  patient?: any;
  _holdReason?: string;
  _holdLabel?: string;
};

type SendRecord = { id: string; order_id: string; test_name: string; sent_by_name: string; sent_by_role: string; sent_at: string; remarks?: string };

const PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
// --- FIX 2026-12-09: LAB PARAMS REQUIRED (lab_test_parameters) ---
// Primary source is DB: lab_test_parameters where test_catalog_id = order test_catalog_id, ordered by display_order.
// Fallback below is ONLY if DB returns 0 rows (so Malaria 4 / Antenatal 9 still render). DB always wins when present.
// --- PER-TEST RESULT FORMATS 2026-12-11: EACH TEST HAS ITS OWN FORMAT ---
// Every test has its OWN result format: different title, method, layout, parameters, units, reference ranges,
// and its OWN place to add values. No two tests share the same parameter list.
// DB (lab_test_parameters) still wins when it has rows. Fallback below is used when DB has 0 rows,
// so each test still shows its own format even if Admin has not set up parameters in DB.
// Format is chosen by test name (fuzzy match). The saved report is built from these params,
// so what Lab sees in the editor is exactly what Doctor sees in Completed / Print.
const TEST_FORMATS: Record<string, { title: string; format: string; method: string; layout: string; hint: string }> = {
  "malaria parasite": { title: "MALARIA PARASITE (MP) — MICROSCOPY", format: "Microscopy — Parasite Detection", method: "Thick / Thin Blood Film, Giemsa stain, Microscopy", layout: "microscopy", hint: "Look for parasites in blood film. Report Positive / Negative, species, count and density. Density + / ++ / +++ must match count." },
  "microfilaria": { title: "MICROFILARIA — MICROSCOPY", format: "Microscopy — Filarial Parasite Detection", method: "Night / Day Blood Film, Giemsa stain, Microscopy", layout: "microscopy", hint: "Night blood is best for W. bancrofti. Report species and count per mL." },
  "full blood count": { title: "FULL BLOOD COUNT (FBC / CBC) — HAEMATOLOGY TABLE", format: "Haematology Table — Cell Counts + Differentials", method: "Automated Haematology Analyser + Manual Differential", layout: "haematology_table", hint: "Fill every count. Differentials must add up to 100%. Hb and PCV must agree (PCV approx Hb x 3)." },
  "pcv / haemoglobin": { title: "PCV / HAEMOGLOBIN — HAEMATOLOGY", format: "Haematology — Packed Cell Volume + Haemoglobin", method: "Microhaematocrit / Cyanmethaemoglobin", layout: "haematology_table", hint: "PCV and Hb together. PCV approx Hb x 3. Low PCV = anaemia." },
  "blood group & genotype": { title: "BLOOD GROUP & GENOTYPE — SEROLOGY", format: "Serology — ABO + Rh + Genotype", method: "Tile / Tube Agglutination + Electrophoresis", layout: "serology", hint: "ABO + Rh (D) + Genotype are 3 separate results. Do not mix them." },
  "antenatal profile": { title: "ANTENATAL PROFILE — COMBINED PANEL", format: "Combined Panel — Haematology + Serology + Urinalysis", method: "Haematology + Serology + Dipstick Urinalysis", layout: "panel", hint: "9 fields: PCV, Hb, Blood Group, Genotype, HIV, Hep B, VDRL, Urine Protein, Urine Glucose." },
  "urinalysis": { title: "URINALYSIS — DIPSTICK + MICROSCOPY", format: "Dipstick + Urine Microscopy", method: "Dipstick + Centrifuged Urine Microscopy", layout: "dipstick", hint: "Dipstick first (pH, Protein, Glucose, Ketones, Blood...), then Microscopy (Pus cells, RBC, Casts, Crystals)." },
  "widal test": { title: "WIDAL TEST — TITRE TABLE", format: "Titre Table — Agglutination Titres", method: "Tube / Slide Agglutination", layout: "titre_table", hint: "Report each titre as 1:20, 1:40, 1:80, 1:160, 1:320. O and H separately. Interpretation is required." },
  "hiv screening": { title: "HIV SCREENING — SEROLOGY", format: "Serology — Rapid Screening + Confirmatory", method: "Rapid Test (Determine / Unigold) + Confirmatory", layout: "serology", hint: "Screening + Confirmatory are separate. Reactive on screening alone is NOT final." },
  "hepatitis b": { title: "HEPATITIS B (HBsAg) — SEROLOGY", format: "Serology — HBsAg", method: "Rapid / ELISA", layout: "serology", hint: "HBsAg Reactive = Hepatitis B surface antigen present." },
  "hepatitis c": { title: "HEPATITIS C (Anti-HCV) — SEROLOGY", format: "Serology — Anti-HCV Antibody", method: "Rapid / ELISA", layout: "serology", hint: "Anti-HCV Reactive = exposure to Hepatitis C. Confirm if needed." },
  "vdrl / syphilis": { title: "VDRL / SYPHILIS — SEROLOGY + TITRE", format: "Serology — VDRL + TPHA", method: "VDRL Slide Test + TPHA", layout: "serology", hint: "VDRL Reactive / Non-Reactive + Titre + TPHA confirmation." },
  "pregnancy test": { title: "PREGNANCY TEST — URINE / SERUM HCG", format: "Urine Dipstick + Serum Beta-HCG (if done)", method: "Urine hCG Dipstick / Serum Beta-hCG", layout: "serology", hint: "Urine PT Positive / Negative. If Beta-HCG done, enter value in mIU/mL." },
  "blood sugar": { title: "BLOOD SUGAR — BIOCHEMISTRY", format: "Biochemistry — Glucose (Fasting / Random)", method: "Glucometer / Analyser — Glucose Oxidase", layout: "chemistry_panel", hint: "Say if Fasting or Random and time collected. Fasting normal 70-99 mg/dL, Random <140 mg/dL." },
  "electrolytes & urea": { title: "ELECTROLYTES & UREA (E&U) / RENAL FUNCTION — BIOCHEMISTRY PANEL", format: "Biochemistry Panel — Electrolytes + Renal", method: "Ion Selective Electrode + Analyser", layout: "chemistry_panel", hint: "Sodium, Potassium, Chloride, Bicarbonate, Urea, Creatinine + eGFR together." },
  "liver function test": { title: "LIVER FUNCTION TEST (LFT) — BIOCHEMISTRY PANEL", format: "Biochemistry Panel — Liver Enzymes + Proteins", method: "Automated Biochemistry Analyser", layout: "chemistry_panel", hint: "Bilirubin (Total + Direct), ALT, AST, ALP, Protein, Albumin, Globulin." },
  "lipid profile": { title: "LIPID PROFILE — BIOCHEMISTRY PANEL", format: "Biochemistry Panel — Lipids", method: "Automated Biochemistry Analyser — Fasting Sample", layout: "chemistry_panel", hint: "Fasting sample. Total Cholesterol, Triglycerides, HDL, LDL, VLDL + Ratio." },
  "sputum afb": { title: "SPUTUM AFB / TB — MICROSCOPY + GENEXPERT", format: "Microscopy — Acid-Fast Bacilli + GeneXpert", method: "Ziehl-Neelsen Stain + GeneXpert (if done)", layout: "microscopy", hint: "Appearance + AFB Result + Grade (Scanty / 1+ / 2+ / 3+). GeneXpert if done." },
  "stool microscopy": { title: "STOOL MICROSCOPY — MACRO + MICRO", format: "Macroscopy + Microscopy — Ova, Cysts, Parasites", method: "Direct Wet Mount + Microscopy", layout: "microscopy", hint: "Colour, Consistency, Mucus, Blood, then Ova / Cysts / Parasites / Pus cells / RBC." },
  "urine culture & sensitivity": { title: "URINE CULTURE & SENSITIVITY (MCS) — CULTURE TABLE", format: "Culture — Organism + Colony Count + Sensitivity Table (S/I/R)", method: "Culture on CLED / Blood Agar + Disc Sensitivity", layout: "culture", hint: "One organism per line. Sensitivity: S = Sensitive, I = Intermediate, R = Resistant. Colony count decides significance." },
  "blood culture": { title: "BLOOD CULTURE & SENSITIVITY — CULTURE TABLE", format: "Culture — Blood Culture + Gram Stain + Sensitivity Table", method: "Blood Culture Bottle + Subculture + Disc Sensitivity", layout: "culture", hint: "Bottle + Gram Stain + Organism + Sensitivity (S/I/R) per antibiotic." },
  "semen analysis": { title: "SEMEN ANALYSIS — MACRO + MICRO", format: "Macroscopy + Microscopy — Sperm Count + Motility + Morphology", method: "Direct Microscopy + Counting Chamber", layout: "microscopy", hint: "Volume, Liquefaction, pH, Count, Motility (Progressive / Non-progressive / Immotile), Morphology, Pus cells." },
  "generic": { title: "LABORATORY RESULT — GENERAL", format: "General — Result + Value + Reference", method: "As per test method", layout: "generic", hint: "Enter Result, Value, Unit and Interpretation." },
};
const FALLBACK_LAB_PARAMS: Record<string, any[]> = {
  "malaria parasite": [
    { param_name: "Result", label: "Result", unit: "", allowed_values: ["Positive", "Negative"], is_required: true, display_order: 1, reference_range: "Negative" },
    { param_name: "Species", label: "Species", unit: "", allowed_values: ["P. falciparum", "P. vivax", "P. malariae", "P. ovale", "Mixed"], is_required: true, display_order: 2, reference_range: "-" },
    { param_name: "Parasite Count", label: "Parasite Count", unit: "parasites/uL", allowed_values: [], is_required: true, display_order: 3, reference_range: "0" },
    { param_name: "Parasite Density", label: "Parasite Density", unit: "", allowed_values: ["+", "++", "+++"], is_required: true, display_order: 4, reference_range: "-" },
  ],
  "microfilaria": [
    { param_name: "Result", label: "Result", unit: "", allowed_values: ["Positive", "Negative"], is_required: true, display_order: 1, reference_range: "Negative" },
    { param_name: "Species", label: "Species", unit: "", allowed_values: ["W. bancrofti", "L. loa", "O. volvulus", "M. perstans", "Other"], is_required: true, display_order: 2, reference_range: "-" },
    { param_name: "Microfilaria Count", label: "Microfilaria Count", unit: "mf/mL", allowed_values: [], is_required: true, display_order: 3, reference_range: "0" },
    { param_name: "Sample Type", label: "Sample Type", unit: "", allowed_values: ["Night Blood", "Day Blood", "Skin Snip"], is_required: true, display_order: 4, reference_range: "-" },
    { param_name: "Density", label: "Density", unit: "", allowed_values: ["+", "++", "+++"], is_required: false, display_order: 5, reference_range: "-" },
  ],
  "full blood count": [
    { param_name: "WBC", label: "WBC (White Blood Cells)", unit: "x10^9/L", allowed_values: [], is_required: true, display_order: 1, reference_range: "4.0 - 11.0" },
    { param_name: "RBC", label: "RBC (Red Blood Cells)", unit: "x10^12/L", allowed_values: [], is_required: true, display_order: 2, reference_range: "4.5 - 5.5 (M) / 3.8 - 4.8 (F)" },
    { param_name: "Haemoglobin (Hb)", label: "Haemoglobin (Hb)", unit: "g/dL", allowed_values: [], is_required: true, display_order: 3, reference_range: "12 - 16 (M) / 11 - 14 (F)" },
    { param_name: "PCV", label: "PCV / Haematocrit", unit: "%", allowed_values: [], is_required: true, display_order: 4, reference_range: "36 - 48 (M) / 33 - 42 (F)" },
    { param_name: "MCV", label: "MCV", unit: "fL", allowed_values: [], is_required: true, display_order: 5, reference_range: "80 - 100" },
    { param_name: "MCH", label: "MCH", unit: "pg", allowed_values: [], is_required: true, display_order: 6, reference_range: "27 - 33" },
    { param_name: "MCHC", label: "MCHC", unit: "g/dL", allowed_values: [], is_required: true, display_order: 7, reference_range: "32 - 36" },
    { param_name: "Platelets", label: "Platelets", unit: "x10^9/L", allowed_values: [], is_required: true, display_order: 8, reference_range: "150 - 400" },
    { param_name: "Neutrophils", label: "Neutrophils", unit: "%", allowed_values: [], is_required: true, display_order: 9, reference_range: "50 - 70%" },
    { param_name: "Lymphocytes", label: "Lymphocytes", unit: "%", allowed_values: [], is_required: true, display_order: 10, reference_range: "20 - 45%" },
    { param_name: "Monocytes", label: "Monocytes", unit: "%", allowed_values: [], is_required: true, display_order: 11, reference_range: "2 - 10%" },
    { param_name: "Eosinophils", label: "Eosinophils", unit: "%", allowed_values: [], is_required: true, display_order: 12, reference_range: "1 - 6%" },
    { param_name: "Basophils", label: "Basophils", unit: "%", allowed_values: [], is_required: true, display_order: 13, reference_range: "0 - 1%" },
    { param_name: "ESR", label: "ESR", unit: "mm/hr", allowed_values: [], is_required: false, display_order: 14, reference_range: "0 - 20" },
  ],
  "pcv / haemoglobin": [
    { param_name: "PCV", label: "PCV", unit: "%", allowed_values: [], is_required: true, display_order: 1, reference_range: "36 - 48 (M) / 33 - 42 (F)" },
    { param_name: "Haemoglobin (Hb)", label: "Haemoglobin (Hb)", unit: "g/dL", allowed_values: [], is_required: true, display_order: 2, reference_range: "12 - 16 (M) / 11 - 14 (F)" },
    { param_name: "RBC", label: "RBC", unit: "x10^12/L", allowed_values: [], is_required: false, display_order: 3, reference_range: "4.5 - 5.5" },
  ],
  "blood group & genotype": [
    { param_name: "ABO Blood Group", label: "ABO Blood Group", unit: "", allowed_values: ["A", "B", "O", "AB"], is_required: true, display_order: 1, reference_range: "-" },
    { param_name: "Rh (D)", label: "Rh (D)", unit: "", allowed_values: ["Positive (+)", "Negative (-)"], is_required: true, display_order: 2, reference_range: "-" },
    { param_name: "Full Blood Group", label: "Full Blood Group (e.g. O+)", unit: "", allowed_values: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], is_required: true, display_order: 3, reference_range: "-" },
    { param_name: "Genotype", label: "Genotype", unit: "", allowed_values: ["AA", "AS", "SS", "AC", "SC"], is_required: true, display_order: 4, reference_range: "-" },
  ],
  "antenatal profile": [
    { param_name: "PCV", label: "PCV", unit: "%", allowed_values: [], is_required: true, display_order: 1, reference_range: "33 - 42 (Pregnancy)" },
    { param_name: "Haemoglobin (Hb)", label: "Haemoglobin (Hb)", unit: "g/dL", allowed_values: [], is_required: true, display_order: 2, reference_range: "11 - 14" },
    { param_name: "Blood Group", label: "Blood Group", unit: "", allowed_values: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], is_required: true, display_order: 3, reference_range: "-" },
    { param_name: "Genotype", label: "Genotype", unit: "", allowed_values: ["AA", "AS", "SS", "AC", "SC"], is_required: true, display_order: 4, reference_range: "-" },
    { param_name: "HIV", label: "HIV", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 5, reference_range: "Non-Reactive" },
    { param_name: "Hepatitis B (HBsAg)", label: "Hepatitis B (HBsAg)", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 6, reference_range: "Non-Reactive" },
    { param_name: "VDRL/Syphilis", label: "VDRL/Syphilis", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 7, reference_range: "Non-Reactive" },
    { param_name: "Urinalysis-Protein", label: "Urinalysis-Protein", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 8, reference_range: "Nil" },
    { param_name: "Urinalysis-Glucose", label: "Urinalysis-Glucose", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 9, reference_range: "Nil" },
  ],
  "urinalysis": [
    { param_name: "Colour", label: "Colour", unit: "", allowed_values: ["Pale Yellow", "Yellow", "Amber", "Dark Yellow", "Red / Bloody", "Brown", "Colourless"], is_required: true, display_order: 1, reference_range: "Pale Yellow" },
    { param_name: "Appearance", label: "Appearance", unit: "", allowed_values: ["Clear", "Slightly Cloudy", "Cloudy", "Turbid"], is_required: true, display_order: 2, reference_range: "Clear" },
    { param_name: "pH", label: "pH", unit: "", allowed_values: ["5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5"], is_required: true, display_order: 3, reference_range: "4.5 - 8.0" },
    { param_name: "Specific Gravity", label: "Specific Gravity", unit: "", allowed_values: [], is_required: true, display_order: 4, reference_range: "1.005 - 1.030" },
    { param_name: "Protein", label: "Protein", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 5, reference_range: "Nil" },
    { param_name: "Glucose", label: "Glucose", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 6, reference_range: "Nil" },
    { param_name: "Ketones", label: "Ketones", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 7, reference_range: "Nil" },
    { param_name: "Blood", label: "Blood", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 8, reference_range: "Nil" },
    { param_name: "Bilirubin", label: "Bilirubin", unit: "", allowed_values: ["Nil", "Trace", "+", "++", "+++"], is_required: true, display_order: 9, reference_range: "Nil" },
    { param_name: "Urobilinogen", label: "Urobilinogen", unit: "", allowed_values: ["Normal", "Increased", "Absent"], is_required: true, display_order: 10, reference_range: "Normal" },
    { param_name: "Nitrite", label: "Nitrite", unit: "", allowed_values: ["Negative", "Positive"], is_required: true, display_order: 11, reference_range: "Negative" },
    { param_name: "Leukocytes", label: "Leukocytes", unit: "", allowed_values: ["Negative", "Trace", "+", "++", "+++"], is_required: true, display_order: 12, reference_range: "Negative" },
    { param_name: "Pus Cells", label: "Pus Cells (Microscopy)", unit: "/HPF", allowed_values: [], is_required: false, display_order: 13, reference_range: "0 - 5 /HPF" },
    { param_name: "RBC (Microscopy)", label: "RBC (Microscopy)", unit: "/HPF", allowed_values: [], is_required: false, display_order: 14, reference_range: "0 - 3 /HPF" },
    { param_name: "Epithelial Cells", label: "Epithelial Cells", unit: "", allowed_values: ["Nil", "Few", "Moderate", "Many"], is_required: false, display_order: 15, reference_range: "Few" },
    { param_name: "Casts", label: "Casts", unit: "", allowed_values: ["Nil", "Hyaline", "Granular", "Cellular", "Waxy"], is_required: false, display_order: 16, reference_range: "Nil" },
    { param_name: "Crystals", label: "Crystals", unit: "", allowed_values: ["Nil", "Calcium Oxalate", "Uric Acid", "Triple Phosphate", "Other"], is_required: false, display_order: 17, reference_range: "Nil" },
    { param_name: "Bacteria", label: "Bacteria", unit: "", allowed_values: ["Nil", "Few", "Moderate", "Many"], is_required: false, display_order: 18, reference_range: "Nil" },
  ],
  "widal test": [
    { param_name: "S. Typhi O", label: "S. Typhi O (Somatic)", unit: "titre", allowed_values: ["1:20", "1:40", "1:80", "1:160", "1:320", "1:640"], is_required: true, display_order: 1, reference_range: "< 1:80" },
    { param_name: "S. Typhi H", label: "S. Typhi H (Flagellar)", unit: "titre", allowed_values: ["1:20", "1:40", "1:80", "1:160", "1:320", "1:640"], is_required: true, display_order: 2, reference_range: "< 1:80" },
    { param_name: "S. Paratyphi A-H", label: "S. Paratyphi A-H", unit: "titre", allowed_values: ["1:20", "1:40", "1:80", "1:160", "1:320", "Negative"], is_required: true, display_order: 3, reference_range: "< 1:80" },
    { param_name: "S. Paratyphi B-H", label: "S. Paratyphi B-H", unit: "titre", allowed_values: ["1:20", "1:40", "1:80", "1:160", "1:320", "Negative"], is_required: true, display_order: 4, reference_range: "< 1:80" },
    { param_name: "Interpretation", label: "Interpretation", unit: "", allowed_values: ["Significant - Typhoid Fever Likely", "Not Significant", "Past Infection / Vaccination", "Inconclusive - Repeat in 7 days"], is_required: true, display_order: 5, reference_range: "-" },
  ],
  "hiv screening": [
    { param_name: "Screening Result", label: "Screening Result", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 1, reference_range: "Non-Reactive" },
    { param_name: "Confirmatory Result", label: "Confirmatory Result", unit: "", allowed_values: ["Reactive", "Non-Reactive", "Not Done"], is_required: true, display_order: 2, reference_range: "Non-Reactive" },
    { param_name: "Method", label: "Method / Kit", unit: "", allowed_values: ["Determine", "Unigold", "Stat-Pak", "ELISA", "Other"], is_required: true, display_order: 3, reference_range: "-" },
  ],
  "hepatitis b": [
    { param_name: "HBsAg Result", label: "HBsAg Result", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 1, reference_range: "Non-Reactive" },
    { param_name: "Method", label: "Method", unit: "", allowed_values: ["Rapid", "ELISA"], is_required: true, display_order: 2, reference_range: "-" },
  ],
  "hepatitis c": [
    { param_name: "Anti-HCV Result", label: "Anti-HCV Result", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 1, reference_range: "Non-Reactive" },
    { param_name: "Method", label: "Method", unit: "", allowed_values: ["Rapid", "ELISA"], is_required: true, display_order: 2, reference_range: "-" },
  ],
  "vdrl / syphilis": [
    { param_name: "VDRL Result", label: "VDRL Result", unit: "", allowed_values: ["Reactive", "Non-Reactive"], is_required: true, display_order: 1, reference_range: "Non-Reactive" },
    { param_name: "VDRL Titre", label: "VDRL Titre (if Reactive)", unit: "", allowed_values: ["1:2", "1:4", "1:8", "1:16", "1:32", "Not Applicable"], is_required: false, display_order: 2, reference_range: "-" },
    { param_name: "TPHA", label: "TPHA (Confirmatory)", unit: "", allowed_values: ["Reactive", "Non-Reactive", "Not Done"], is_required: true, display_order: 3, reference_range: "Non-Reactive" },
  ],
  "pregnancy test": [
    { param_name: "Urine PT Result", label: "Urine Pregnancy Test", unit: "", allowed_values: ["Positive", "Negative"], is_required: true, display_order: 1, reference_range: "Negative" },
    { param_name: "Beta-HCG (if done)", label: "Beta-HCG (Serum)", unit: "mIU/mL", allowed_values: [], is_required: false, display_order: 2, reference_range: "< 5 (Non-pregnant)" },
    { param_name: "Method", label: "Method", unit: "", allowed_values: ["Urine Dipstick", "Serum Beta-HCG", "Both"], is_required: true, display_order: 3, reference_range: "-" },
  ],
  "blood sugar": [
    { param_name: "Test Type", label: "Test Type", unit: "", allowed_values: ["Fasting (FBS)", "Random (RBS)", "2hr Post-Prandial"], is_required: true, display_order: 1, reference_range: "-" },
    { param_name: "Blood Sugar Value", label: "Blood Sugar Value", unit: "mg/dL", allowed_values: [], is_required: true, display_order: 2, reference_range: "Fasting 70 - 99 / Random < 140" },
    { param_name: "Time Collected", label: "Time Collected", unit: "", allowed_values: [], is_required: false, display_order: 3, reference_range: "-" },
    { param_name: "Interpretation", label: "Interpretation", unit: "", allowed_values: ["Normal", "Impaired / Pre-diabetic", "Diabetic Range", "Low (Hypoglycaemia)"], is_required: true, display_order: 4, reference_range: "-" },
  ],
  "electrolytes & urea": [
    { param_name: "Sodium (Na+)", label: "Sodium (Na+)", unit: "mmol/L", allowed_values: [], is_required: true, display_order: 1, reference_range: "135 - 145" },
    { param_name: "Potassium (K+)", label: "Potassium (K+)", unit: "mmol/L", allowed_values: [], is_required: true, display_order: 2, reference_range: "3.5 - 5.5" },
    { param_name: "Chloride (Cl-)", label: "Chloride (Cl-)", unit: "mmol/L", allowed_values: [], is_required: true, display_order: 3, reference_range: "98 - 106" },
    { param_name: "Bicarbonate (HCO3-)", label: "Bicarbonate (HCO3-)", unit: "mmol/L", allowed_values: [], is_required: true, display_order: 4, reference_range: "22 - 28" },
    { param_name: "Urea", label: "Urea", unit: "mmol/L", allowed_values: [], is_required: true, display_order: 5, reference_range: "2.5 - 6.5" },
    { param_name: "Creatinine", label: "Creatinine", unit: "umol/L", allowed_values: [], is_required: true, display_order: 6, reference_range: "62 - 106 (M) / 44 - 80 (F)" },
    { param_name: "eGFR", label: "eGFR", unit: "mL/min/1.73m2", allowed_values: [], is_required: false, display_order: 7, reference_range: "> 90" },
  ],
  "liver function test": [
    { param_name: "Total Bilirubin", label: "Total Bilirubin", unit: "umol/L", allowed_values: [], is_required: true, display_order: 1, reference_range: "3 - 21" },
    { param_name: "Direct Bilirubin", label: "Direct (Conjugated) Bilirubin", unit: "umol/L", allowed_values: [], is_required: true, display_order: 2, reference_range: "0 - 5" },
    { param_name: "ALT (SGPT)", label: "ALT (SGPT)", unit: "U/L", allowed_values: [], is_required: true, display_order: 3, reference_range: "7 - 40" },
    { param_name: "AST (SGOT)", label: "AST (SGOT)", unit: "U/L", allowed_values: [], is_required: true, display_order: 4, reference_range: "10 - 40" },
    { param_name: "ALP", label: "ALP", unit: "U/L", allowed_values: [], is_required: true, display_order: 5, reference_range: "44 - 147" },
    { param_name: "Total Protein", label: "Total Protein", unit: "g/L", allowed_values: [], is_required: true, display_order: 6, reference_range: "60 - 80" },
    { param_name: "Albumin", label: "Albumin", unit: "g/L", allowed_values: [], is_required: true, display_order: 7, reference_range: "35 - 50" },
    { param_name: "Globulin", label: "Globulin", unit: "g/L", allowed_values: [], is_required: true, display_order: 8, reference_range: "20 - 35" },
  ],
  "lipid profile": [
    { param_name: "Total Cholesterol", label: "Total Cholesterol", unit: "mg/dL", allowed_values: [], is_required: true, display_order: 1, reference_range: "< 200" },
    { param_name: "Triglycerides", label: "Triglycerides", unit: "mg/dL", allowed_values: [], is_required: true, display_order: 2, reference_range: "< 150" },
    { param_name: "HDL Cholesterol", label: "HDL Cholesterol", unit: "mg/dL", allowed_values: [], is_required: true, display_order: 3, reference_range: "> 40 (M) / > 50 (F)" },
    { param_name: "LDL Cholesterol", label: "LDL Cholesterol", unit: "mg/dL", allowed_values: [], is_required: true, display_order: 4, reference_range: "< 100" },
    { param_name: "VLDL", label: "VLDL", unit: "mg/dL", allowed_values: [], is_required: false, display_order: 5, reference_range: "2 - 30" },
    { param_name: "Chol/HDL Ratio", label: "Chol / HDL Ratio", unit: "", allowed_values: [], is_required: false, display_order: 6, reference_range: "< 5" },
  ],
  "sputum afb": [
    { param_name: "Appearance", label: "Appearance", unit: "", allowed_values: ["Mucoid", "Mucopurulent", "Purulent", "Bloody", "Salivary"], is_required: true, display_order: 1, reference_range: "-" },
    { param_name: "AFB Result", label: "AFB Result", unit: "", allowed_values: ["Positive", "Negative"], is_required: true, display_order: 2, reference_range: "Negative" },
    { param_name: "AFB Grade", label: "AFB Grade", unit: "", allowed_values: ["Scanty", "1+", "2+", "3+", "Not Applicable"], is_required: true, display_order: 3, reference_range: "-" },
    { param_name: "GeneXpert", label: "GeneXpert (if done)", unit: "", allowed_values: ["MTB Detected", "MTB Not Detected", "Not Done"], is_required: false, display_order: 4, reference_range: "MTB Not Detected" },
    { param_name: "Rifampicin Resistance", label: "Rifampicin Resistance", unit: "", allowed_values: ["Sensitive", "Resistant", "Not Applicable", "Not Done"], is_required: false, display_order: 5, reference_range: "-" },
  ],
  "stool microscopy": [
    { param_name: "Colour", label: "Colour", unit: "", allowed_values: ["Brown", "Yellow", "Green", "Black / Tarry", "Bloody", "Pale"], is_required: true, display_order: 1, reference_range: "Brown" },
    { param_name: "Consistency", label: "Consistency", unit: "", allowed_values: ["Formed", "Semi-Formed", "Loose", "Watery"], is_required: true, display_order: 2, reference_range: "Formed" },
    { param_name: "Mucus", label: "Mucus", unit: "", allowed_values: ["Nil", "Present", "Excess"], is_required: true, display_order: 3, reference_range: "Nil" },
    { param_name: "Blood", label: "Blood", unit: "", allowed_values: ["Nil", "Present", "Occult"], is_required: true, display_order: 4, reference_range: "Nil" },
    { param_name: "Ova", label: "Ova", unit: "", allowed_values: ["Nil", "Ascaris", "Hookworm", "Trichuris", "Taenia", "Schistosoma", "Other"], is_required: true, display_order: 5, reference_range: "Nil" },
    { param_name: "Cysts", label: "Cysts", unit: "", allowed_values: ["Nil", "Entamoeba histolytica", "Giardia lamblia", "Other"], is_required: true, display_order: 6, reference_range: "Nil" },
    { param_name: "Parasites Seen", label: "Parasites Seen", unit: "", allowed_values: ["Nil", "Entamoeba histolytica (Trophozoites)", "Giardia", "Other"], is_required: true, display_order: 7, reference_range: "Nil" },
    { param_name: "Pus Cells", label: "Pus Cells", unit: "/HPF", allowed_values: [], is_required: false, display_order: 8, reference_range: "0 - 5" },
    { param_name: "RBC", label: "RBC", unit: "/HPF", allowed_values: [], is_required: false, display_order: 9, reference_range: "0 - 3" },
  ],
  "urine culture & sensitivity": [
    { param_name: "Organism Isolated", label: "Organism Isolated", unit: "", allowed_values: ["No Growth", "E. coli", "Klebsiella", "Proteus", "Pseudomonas", "Staphylococcus aureus", "Enterococcus", "Candida", "Mixed Growth"], is_required: true, display_order: 1, reference_range: "No Growth" },
    { param_name: "Colony Count", label: "Colony Count", unit: "CFU/mL", allowed_values: ["< 10,000", "10,000 - 100,000", "> 100,000", "Not Applicable"], is_required: true, display_order: 2, reference_range: "< 10,000" },
    { param_name: "Sensitivity - Augmentin", label: "Sensitivity - Augmentin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 3, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Ciprofloxacin", label: "Sensitivity - Ciprofloxacin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 4, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Nitrofurantoin", label: "Sensitivity - Nitrofurantoin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 5, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Gentamicin", label: "Sensitivity - Gentamicin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 6, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Ceftriaxone", label: "Sensitivity - Ceftriaxone", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 7, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Ofloxacin", label: "Sensitivity - Ofloxacin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 8, reference_range: "S = Sensitive" },
    { param_name: "Interpretation", label: "Interpretation", unit: "", allowed_values: ["Significant Bacteriuria - Treat", "Contamination - Repeat", "No Significant Growth", "Mixed Growth - Repeat"], is_required: true, display_order: 9, reference_range: "-" },
  ],
  "blood culture": [
    { param_name: "Bottle / Sample", label: "Bottle / Sample", unit: "", allowed_values: ["Aerobic Bottle", "Anaerobic Bottle", "Both Bottles"], is_required: true, display_order: 1, reference_range: "-" },
    { param_name: "Gram Stain", label: "Gram Stain", unit: "", allowed_values: ["Gram Positive Cocci", "Gram Negative Rods", "Gram Positive Rods", "Yeast", "No Organism Seen"], is_required: true, display_order: 2, reference_range: "No Organism Seen" },
    { param_name: "Organism Isolated", label: "Organism Isolated", unit: "", allowed_values: ["No Growth", "Staphylococcus aureus", "E. coli", "Klebsiella", "Salmonella Typhi", "Pseudomonas", "Enterococcus", "Candida", "Other"], is_required: true, display_order: 3, reference_range: "No Growth" },
    { param_name: "Sensitivity - Ciprofloxacin", label: "Sensitivity - Ciprofloxacin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 4, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Gentamicin", label: "Sensitivity - Gentamicin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 5, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Ceftriaxone", label: "Sensitivity - Ceftriaxone", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 6, reference_range: "S = Sensitive" },
    { param_name: "Sensitivity - Augmentin", label: "Sensitivity - Augmentin", unit: "", allowed_values: ["S", "I", "R", "Not Tested"], is_required: false, display_order: 7, reference_range: "S = Sensitive" },
  ],
  "semen analysis": [
    { param_name: "Volume", label: "Volume", unit: "mL", allowed_values: [], is_required: true, display_order: 1, reference_range: "1.5 - 5.0" },
    { param_name: "Colour", label: "Colour", unit: "", allowed_values: ["Whitish-Grey", "Yellowish", "Reddish / Bloody"], is_required: true, display_order: 2, reference_range: "Whitish-Grey" },
    { param_name: "Liquefaction Time", label: "Liquefaction Time", unit: "mins", allowed_values: [], is_required: true, display_order: 3, reference_range: "< 60" },
    { param_name: "pH", label: "pH", unit: "", allowed_values: [], is_required: true, display_order: 4, reference_range: "7.2 - 8.0" },
    { param_name: "Sperm Count", label: "Sperm Count", unit: "million/mL", allowed_values: [], is_required: true, display_order: 5, reference_range: "> 15" },
    { param_name: "Progressive Motility", label: "Progressive Motility", unit: "%", allowed_values: [], is_required: true, display_order: 6, reference_range: "> 32%" },
    { param_name: "Non-Progressive Motility", label: "Non-Progressive Motility", unit: "%", allowed_values: [], is_required: false, display_order: 7, reference_range: "-" },
    { param_name: "Immotile", label: "Immotile", unit: "%", allowed_values: [], is_required: false, display_order: 8, reference_range: "-" },
    { param_name: "Normal Morphology", label: "Normal Morphology", unit: "%", allowed_values: [], is_required: true, display_order: 9, reference_range: "> 4%" },
    { param_name: "Pus Cells", label: "Pus Cells", unit: "/HPF", allowed_values: [], is_required: false, display_order: 10, reference_range: "0 - 5" },
  ],
  "generic": [
    { param_name: "Result", label: "Result", unit: "", allowed_values: ["Positive", "Negative", "Normal", "Abnormal"], is_required: true, display_order: 1, reference_range: "-" },
    { param_name: "Value", label: "Value", unit: "", allowed_values: [], is_required: true, display_order: 2, reference_range: "-" },
    { param_name: "Interpretation", label: "Interpretation", unit: "", allowed_values: ["Normal", "Abnormal - See Remarks", "Borderline"], is_required: true, display_order: 3, reference_range: "-" },
  ],
};
function testKeyFor(testName: string): string {
  const k = String(testName || "").toLowerCase().trim();
  if (!k) return "generic";
  if (k.includes("microfilaria") || k.includes("filaria") || k === "mf") return "microfilaria";
  if (k.includes("antenatal")) return "antenatal profile";
  if (k.includes("full blood") || k.includes("fbc") || k.includes("cbc") || k.includes("complete blood")) return "full blood count";
  if (k.includes("blood group") || k.includes("genotype") || k.includes("blood grouping") || k.includes("abo")) return "blood group & genotype";
  if (k.includes("urine culture") || k.includes("urine mcs") || k === "mcs" || (k.includes("culture") && k.includes("urine"))) return "urine culture & sensitivity";
  if (k.includes("blood culture")) return "blood culture";
  if (k.includes("urinalysis") || k.includes("urine analysis") || k.includes("urine microscopy") || k === "urine test") return "urinalysis";
  if (k.includes("widal") || k.includes("typhoid") || k.includes("salmonella")) return "widal test";
  if (k.includes("hiv")) return "hiv screening";
  if (k.includes("hepatitis b") || k.includes("hbsag") || k.includes("hbv")) return "hepatitis b";
  if (k.includes("hepatitis c") || k.includes("hcv") || k.includes("anti-hcv")) return "hepatitis c";
  if (k.includes("vdrl") || k.includes("syphilis") || k.includes("rpr") || k.includes("tpha")) return "vdrl / syphilis";
  if (k.includes("pregnancy") || k.includes("beta hcg") || k.includes("beta-hcg") || k.includes("hcg") || k.includes("urine pt") || k === "pt") return "pregnancy test";
  if (k.includes("blood sugar") || k.includes("fasting") || k.includes("random blood") || k.includes("fbs") || k.includes("rbs") || k.includes("glucose")) return "blood sugar";
  if (k.includes("electrolyte") || k.includes("renal") || k.includes("kidney") || k.includes("e&u") || k.includes("e/u") || (k.includes("urea") && !k.includes("urinalysis"))) return "electrolytes & urea";
  if (k.includes("liver") || k.includes("lft")) return "liver function test";
  if (k.includes("lipid") || k.includes("cholesterol")) return "lipid profile";
  if (k.includes("sputum") || k.includes("afb") || k.includes("gene") || k.includes("tuberculosis") || k.includes(" tb")) return "sputum afb";
  if (k.includes("stool") || k.includes("faecal") || k.includes("fecal")) return "stool microscopy";
  if (k.includes("semen") || k.includes("seminal") || k.includes("sperm")) return "semen analysis";
  if (k.includes("malaria") || k.includes("blood film") || k.includes("parasite") || k.includes("mp")) return "malaria parasite";
  if (k.includes("pcv") || k.includes("haemoglobin") || k.includes("hemoglobin") || k.includes("haematocrit") || k.includes(" hb")) return "pcv / haemoglobin";
  return "generic";
}
function formatForTest(testName: string): { title: string; format: string; method: string; layout: string; hint: string } {
  const key = testKeyFor(testName);
  return TEST_FORMATS[key] || TEST_FORMATS["generic"];
}
function fallbackParamsForTest(testName: string): any[] {
  const key = testKeyFor(testName);
  return FALLBACK_LAB_PARAMS[key] || FALLBACK_LAB_PARAMS["generic"];
}
function buildFormattedResult(testName: string, params: any[], values: Record<string, string>): string {
  const list = (params && params.length) ? params : fallbackParamsForTest(testName);
  const lines: string[] = [];
  for (const p of list) {
    const key = p.param_name || p.name;
    const label = p.label || key;
    const v = String((values && values[key]) || "").trim();
    if (!v || v === "-" || v === "Not specified" || v === "Not flagged") continue;
    const unit = p.unit ? " " + p.unit : "";
    lines.push(label + ": " + v + unit);
  }
  return lines.join("\n");
}
function parseParamValuesFromReport(reportBody: string, params: any[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!reportBody || !params || !params.length) return out;
  const lines = String(reportBody).split("\n");
  for (const p of params) {
    const key = p.param_name || p.name;
    const label = String(p.label || key).toLowerCase();
    for (const raw of lines) {
      const line = String(raw).trim();
      if (!line || !line.toLowerCase().includes(label)) continue;
      const colon = line.indexOf(":");
      if (colon < 0) continue;
      let val = line.slice(colon + 1).trim();
      const refIdx = val.indexOf(" (Ref:");
      if (refIdx >= 0) val = val.slice(0, refIdx).trim();
      if (p.unit && val.endsWith(" " + p.unit)) val = val.slice(0, -(p.unit.length + 1)).trim();
      if (val && val !== "-") { out[key] = val; break; }
    }
  }
  return out;
}

const REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";
const BLUE = "#0056D2";
const TEAL = "#00A69C";
const VIOLET = "#6D28D9";
const AMBER = "#D97706";
const PINK = "#DB2777";
const EMERALD = "#059669";
const INK = "#0F172A";
const MUTED = "#475569";

// ---------- COLOR-SAFE FOR OLD / OUTDATED SYSTEMS ----------
// Old phones / old browsers / old Windows / low-end devices often do NOT render:
// - Tailwind opacity like bg-white/20, bg-blue-50/80, text-white/85
// - Tailwind gradients alone (bg-gradient-to-r) with no fallback
// - backdrop-blur, ring, shadow with alpha
// FIX: Every coloured block below uses BOTH:
//  1) solid backgroundColor (works everywhere, even IE / old Android WebView)
//  2) backgroundImage linear-gradient on top (nice on new systems)
//  3) solid text color, no /opacity text, no transparent white text
// Never rely on gradient alone. Never use bg-*/50, text-*/80, bg-white/20.
// Use these helpers everywhere.
function solid(hex: string): any { return { backgroundColor: hex }; }
function grad(from: string, to: string): any {
  return { backgroundColor: from, backgroundImage: "linear-gradient(90deg," + from + ", " + to + ")", WebkitBackgroundImage: "-webkit-linear-gradient(90deg," + from + ", " + to + ")" };
}
function gradDiag(from: string, to: string, to2?: string): any {
  const g = to2 ? "linear-gradient(135deg," + from + ", " + to + ", " + to2 + ")" : "linear-gradient(135deg," + from + ", " + to + ")";
  const wg = to2 ? "-webkit-linear-gradient(135deg," + from + ", " + to + ", " + to2 + ")" : "-webkit-linear-gradient(135deg," + from + ", " + to + ")";
  return { backgroundColor: from, backgroundImage: g, WebkitBackgroundImage: wg };
}
const CARD_BG: any = { backgroundColor: "#FFFFFF" };
const PAGE_BG: any = { backgroundColor: "#EEF4FF", backgroundImage: "linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)", WebkitBackgroundImage: "-webkit-linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)" };

// ---------- PAID + APPROVED GATE ----------
// RULE (what the photo proves was broken):
// Before: lab showed EVERY order, even unpaid. Then when lab tried to open/print,
// another screen showed "unpaid / unvetted warning" + blank "Not performed".
// That is backwards. Lab must NEVER receive an unpaid / unapproved order.
// New rule: Doctor sends -> order HANGS (Held) at Cashier / Vetting.
// It DROPS into Lab ONLY when:
//  - Private / Cash / Self -> payment_status = PAID (or release_status = paid / released)
//  - NHIS -> nhis_vetting_status = approved OR hmo_approval_status = approved OR release_status = released / vetted / approved
//  - HMO / Insurance -> hmo_approval_status = approved OR release_status = released / vetted / approved
//  - Completed orders -> always allowed (they already passed the gate, show history)
// Held orders are shown in a separate HELD tab, read-only, with the exact reason.
// They have NO "Enter Result" button. Lab cannot work on them.
function norm(v: any): string { return String(v ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_"); }
function isPaidValue(v: any): boolean { const n = norm(v); return n === "paid" || n === "fully_paid" || n === "paid_in_full" || n === "complete" || n === "completed"; }
function isReleasedValue(v: any): boolean { const n = norm(v); return n === "released" || n === "vetted" || n === "approved" || n === "paid"; }

function gateFor(o: any): { allowed: boolean; reason: string; label: string } {
  const st = norm(o?.status);
  if (st === "completed") return { allowed: true, reason: "", label: "Completed" };
  const payer = norm(o?.payer_type || o?.patient?.payer_type || o?.patient?.payment_type || "");
  const pay = norm(o?.payment_status);
  const rel = norm(o?.release_status);
  const vet = norm(o?.nhis_vetting_status);
  const hmoApp = norm(o?.hmo_approval_status);
  const approved = vet === "approved" || hmoApp === "approved" || isReleasedValue(rel) || isReleasedValue(o?.status);
  const paid = isPaidValue(pay) || isPaidValue(rel) || isPaidValue(o?.status) || rel === "paid";
  if (vet === "rejected" || hmoApp === "rejected" || rel === "rejected") {
    return { allowed: false, reason: "REJECTED by NHIS / HMO vetting. Send back to Front Desk. Lab must not work on it.", label: "Rejected" };
  }
  if (o?.requires_approval === true && !approved && !paid) {
    return { allowed: false, reason: "AWAITING APPROVAL - This order requires approval. It has not been approved yet.", label: "Awaiting Approval" };
  }
  if (!payer || payer === "private" || payer === "cash" || payer === "self" || payer === "out_of_pocket" || payer === "out_of_pocket_payment") {
    if (paid) return { allowed: true, reason: "", label: "PAID" };
    return { allowed: false, reason: "NOT PAID - Private patient must pay at Cashier / Front Desk first. Lab must not start until payment is PAID.", label: "Awaiting Payment" };
  }
  if (payer === "nhis" || payer === "nhia") {
    if (approved || paid) return { allowed: true, reason: "", label: "NHIS Approved" };
    return { allowed: false, reason: "AWAITING NHIS VETTING - NHIS has not approved this request yet. It is hanging at Vetting, not in Lab.", label: "Awaiting NHIS Vetting" };
  }
  if (payer === "hmo" || payer === "insurance" || payer === "claim" || payer === "hmo_insurance") {
    if (approved || paid) return { allowed: true, reason: "", label: "HMO Approved" };
    return { allowed: false, reason: "AWAITING HMO APPROVAL - HMO has not approved this request yet. It is hanging at Vetting, not in Lab.", label: "Awaiting HMO Approval" };
  }
  if (paid || approved) return { allowed: true, reason: "", label: "Paid / Approved" };
  return { allowed: false, reason: "NOT PAID OR APPROVED - Waiting for payment or approval. Do not work on it in Lab.", label: "On Hold" };
}

// ---------- PATIENT + HMO HELPERS ----------
// Patient record may store HMO under many field names. Check all of them, never show blank.
function hmoNameOf(patient: any, order?: any): string {
  const p = patient || {};
  const o = order || {};
  return p.hmo_name || p.hmo_label || p.hmo_provider || p.hmo_company || p.hmo || o.hmo_name || o.hmo_provider || o.hmo_label || o.hmo || (norm(p.payer_type) === "nhis" || norm(p.payment_type) === "nhis" ? "NHIS" : "") || "Private";
}
function hmoIdOf(patient: any): string {
  const p = patient || {};
  return p.nhis_number || p.nhis_id || p.nhis_no || p.hmo_id || p.hmo_number || p.hmo_member_id || p.hmo_enrollee_id || p.member_id || p.enrollee_id || p.insurance_id || p.payer_id_number || p.hmo_card_number || p.nhis_card_number || p.policy_number || p.enrollee_number || p.file_number || "";
}
function hmoLine(patient: any, order?: any): string {
  const name = hmoNameOf(patient, order);
  const id = hmoIdOf(patient);
  const isNhis = String(name).toLowerCase().includes("nhis") || norm(patient?.payer_type) === "nhis";
  const label = isNhis ? "NHIS" : String(name).toLowerCase() === "private" ? "Private" : "HMO";
  return label + ": " + name + " - ID: " + (id || "-");
}
function patientFullLine(patient: any, order?: any): string {
  const p = patient || {};
  return (p.full_name || "Patient") + " | MRN: " + (p.mrn || p.patient_code || "-") + " | " + (p.gender || "-") + " | DOB: " + (p.date_of_birth || "-") + " | Phone: " + (p.phone || "-") + " | " + hmoLine(p, order);
}

// ---------- LAB-ONLY ROLE GUARD ----------
// Users must stay only on their assigned role page. Lab page = Lab staff only.
// Doctor / Nurse / Cashier / Front Desk / Pharmacy / Radiology / etc. must NOT see Lab orders.
// Hospital Admin is allowed to oversee. Everyone else gets a blocked screen, no data loads.
const LAB_ROLES = ["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin", "admin"];
function isLabRoleValue(v: any): boolean {
  const n = norm(v);
  if (!n) return false;
  if (LAB_ROLES.includes(n)) return true;
  if (n.includes("lab") || n.includes("patholog")) return true;
  return false;
}

// ---------- DOCTOR DIAGNOSIS - MUST COME WITH THE ORDER ----------
// Doctor writes diagnosis in the encounter and/or on the order. Lab must see it
// with the request, not hunt for it. Check every place it can live.
function getDoctorDiagnosis(order: any): string {
  const o = order || {};
  const e = o.encounter || {};
  return o.diagnosis || o.doctor_diagnosis || o.encounter_diagnosis || o.assessment || e.diagnosis || e.doctor_diagnosis || e.assessment || e.encounter_diagnosis || e.plan_diagnosis || "";
}
function getChiefComplaint(order: any): string {
  const o = order || {};
  const e = o.encounter || {};
  return o.chief_complaint || o.symptoms || e.chief_complaint || e.symptoms || e.presenting_complaint || "";
}
function getDiagnosisText(order: any): string {
  const dx = getDoctorDiagnosis(order);
  const cc = getChiefComplaint(order);
  if (dx && cc) return dx + "  |  Complaint: " + cc;
  if (dx) return dx;
  if (cc) return "Complaint: " + cc;
  return "";
}

function cleanLabResultText(report: string | null): string[] {
  if (!report) return [];
  const out: string[] = [];
  let remarks = "";
  let inRemarks = false;
  const lines = String(report).split("\n");
  for (let raw of lines) {
    let line = String(raw || "").trim();
    if (!line) continue;
    const up = line.toUpperCase();
    if (up.indexOf("PREPARED AND SENT BY") === 0) break;
    if (up === "TEST PARAMETER VALUES & METRICS" || up === "TEST PARAMETER VALUES AND METRICS" || up === "TEST PARAMETER VALUES - SENT RESULT ONLY" || up === "PARAMETER VALUES:" || up === "PARAMETER VALUES" || up.indexOf("SENSITIVITY (S =") === 0) continue;
    if (up.indexOf("PATHOLOGIST REMARKS") === 0) { inRemarks = true; continue; }
    if (up.indexOf("ADDITIONAL NOTES") === 0) { inRemarks = false; continue; }
    if (up.indexOf("FORMAT:") === 0 || up.indexOf("METHOD:") === 0 || up.indexOf("TEST:") === 0) continue;
    if (line.indexOf("|") === 0) {
      const parts = line.split("|").map((s: string) => s.trim()).filter(Boolean);
      if (!parts.length) continue;
      if (parts[0].toLowerCase() === "parameter") continue;
      if (parts.every((p: string) => /^[-: ]+$/.test(p))) continue;
      const param = parts[0]; const val = parts[1] || "";
      if (!val || val === "-" || val === "Not specified" || val === "Not flagged") continue;
      out.push(param + ": " + val);
      continue;
    }
    if (inRemarks) { remarks = remarks ? remarks + " " + line : line; continue; }
    const ci = line.indexOf(":");
    if (ci > 0) {
      const label = line.slice(0, ci).trim();
      let val = line.slice(ci + 1).trim();
      const refIdx = val.indexOf(" (Ref:");
      if (refIdx >= 0) val = val.slice(0, refIdx).trim();
      if (val === "Not specified" || val === "Not flagged" || val === "-" || val === "") continue;
      const ll = label.toLowerCase();
      if (ll === "remarks" || ll === "remark" || ll === "notes" || ll === "additional notes") { remarks = val; continue; }
      if (ll === "format" || ll === "method" || ll === "test") continue;
      out.push(label + ": " + val);
      continue;
    }
    out.push(line);
  }
  if (remarks && remarks !== "No remarks" && remarks !== "-") out.push("Remarks: " + remarks);
  return out;
}
function reportSections(report: string | null) {
  if (!report) return { parameters: "", remarks: "" };
  const remarksIndex = report.indexOf(REMARKS_SECTION);
  if (remarksIndex >= 0) {
    const beforeRemarks = report.slice(0, remarksIndex);
    const parameterIndex = beforeRemarks.indexOf(PARAMETER_SECTION);
    const parameters = parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + PARAMETER_SECTION.length).trim() : beforeRemarks.trim();
    return { parameters, remarks: report.slice(remarksIndex + REMARKS_SECTION.length).trim() };
  }
  const legacyParameters = "PARAMETER VALUES:";
  const legacyRemarks = "PATHOLOGIST REMARKS / INTERPRETATION:";
  const legacyRemarksIndex = report.indexOf(legacyRemarks);
  if (legacyRemarksIndex >= 0) {
    const beforeRemarks = report.slice(0, legacyRemarksIndex);
    const parameterIndex = beforeRemarks.indexOf(legacyParameters);
    const parameters = parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + legacyParameters.length) : beforeRemarks;
    return { parameters: parameters.trim(), remarks: report.slice(legacyRemarksIndex + legacyRemarks.length).trim() };
  }
  return { parameters: report.trim(), remarks: "" };
}
function splitTestSections(report: string | null) {
  if (!report) return [];
  const text = String(report);
  if (!text.trim()) return [];
  const parts = text.split("=== TEST: ");
  const out: { testName: string; body: string }[] = [];
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i] || "";
    const end = part.indexOf(" ===");
    if (end < 0) continue;
    const testName = part.slice(0, end).trim();
    const body = part.slice(end + 4).trim();
    if (testName) out.push({ testName, body });
  }
  if (out.length === 0 && text.trim()) out.push({ testName: "", body: text.trim() });
  return out;
}
function filterSentSections(report: string | null, allowed: string[], exclude?: string) {
  const sections = splitTestSections(report);
  const kept: { testName: string; body: string }[] = [];
  for (const s of sections) {
    if (exclude && s.testName === exclude) continue;
    if (s.testName && allowed.length) {
      let ok = false;
      for (const t of allowed) { if (s.testName === t || s.testName.indexOf(t) >= 0 || t.indexOf(s.testName) >= 0) ok = true; }
      if (!ok) continue;
    }
    if (!s.body || !s.body.trim()) continue;
    kept.push(s);
  }
  const lines: string[] = [];
  for (const s of kept) { if (s.testName) lines.push("=== TEST: " + s.testName + " ===\n" + s.body); else lines.push(s.body); }
  return lines.join("\n\n");
}
function onlySentReport(order: LabOrder | null) { if (!order) return ""; return filterSentSections(order.results || "", order.tests || []); }
function initials(name?: string | null) { const parts = (name || "L").split(" ").filter(Boolean); const firstTwo = parts.slice(0, 2); let out = ""; for (const p of firstTwo) { if (p[0]) out += p[0].toUpperCase(); } return out; }
function fmtDateTime(s?: string | null) { if (!s) return "-"; try { return new Date(s).toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return "-"; } }
function fmtDateOnly(s?: string | null) { if (!s) return "-"; try { return new Date(s).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); } catch { return "-"; } }
function escapeHtml(s: string) { return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;"); }
function breakLines(s: string) { return s.split("\n").join("<br/>"); }

const SEND_SOLID: any = { backgroundColor: "#EA580C", backgroundImage: "linear-gradient(90deg,#FF6B00,#EC4899,#6D28D9)", WebkitBackgroundImage: "-webkit-linear-gradient(90deg,#FF6B00,#EC4899,#6D28D9)", color: "#FFFFFF", border: "0px solid #EA580C" };
const PENDING_COLORS = [
  { cardBg: "#EFF6FF", cardBorder: "#93C5FD", avatarBg: "#2563EB", avatarTo: "#4F46E5", chipBg: "#2563EB", link: "#1D4ED8" },
  { cardBg: "#F0FDFD", cardBorder: "#5EEAD4", avatarBg: "#0D9488", avatarTo: "#059669", chipBg: "#0D9488", link: "#0F766E" },
  { cardBg: "#F5F3FF", cardBorder: "#C4B5FD", avatarBg: "#7C3AED", avatarTo: "#9333EA", chipBg: "#7C3AED", link: "#6D28D9" },
  { cardBg: "#FFFBEB", cardBorder: "#FCD34D", avatarBg: "#D97706", avatarTo: "#EA580C", chipBg: "#D97706", link: "#92400E" },
  { cardBg: "#FDF2F8", cardBorder: "#F9A8D4", avatarBg: "#DB2777", avatarTo: "#E11D48", chipBg: "#DB2777", link: "#BE185D" },
  { cardBg: "#ECFEFF", cardBorder: "#67E8F9", avatarBg: "#0891B2", avatarTo: "#0284C7", chipBg: "#0891B2", link: "#0E7490" },
];

function HospitalLab() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const ha: any = (ctx as any)?.hospital || {};
  const hospitalName = ha?.name || ha?.hospital_name || "Hospital";
  const hospitalAddress = ha?.address || ha?.hospital_address || "";
  const hospitalPhone = ha?.phone || ha?.hospital_phone || ha?.phone_number || "";
  const hospitalEmail = ha?.email || ha?.hospital_email || "";
  const hospitalLogo = ha?.logo_url || ha?.logo || ha?.hospital_logo_url || ha?.logoUrl || "";

  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [heldOrders, setHeldOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [editingCompleted, setEditingCompleted] = useState(false);
  const [editInstance, setEditInstance] = useState(0);
  const [labValues, setLabValues] = useState("");
  const [parametersComplete, setParametersComplete] = useState(false);
  const [labRequiredParams, setLabRequiredParams] = useState<any[]>([]);
  const [labParamValues, setLabParamValues] = useState<Record<string, string>>({});
  const [labParamsLoading, setLabParamsLoading] = useState(false);
  const [pathologistRemarks, setPathologistRemarks] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const playNotificationSound = () => { try { const AC = (window as any).AudioContext || (window as any).webkitAudioContext; if (!AC) return; const ctx = new AC(); const beep = (freq: number, delay: number) => { try { const o = ctx.createOscillator(); const g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.type = "sine"; o.frequency.value = freq; const t0 = ctx.currentTime + delay; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55); o.start(t0); o.stop(t0 + 0.6); } catch (e) {} }; beep(880, 0); beep(1174, 0.18); } catch (e) {} };
  const prevPendingCountRef = useRef(0);
  // FIX: Fetch ALL params for this test from lab_test_parameters. Runs when Lab opens an order / picks a test.
  useEffect(() => {
    let cancelled = false;
    const loadParams = async () => {
      if (!selectedOrder) { if (!cancelled) { setLabRequiredParams([]); setLabParamValues({}); } return; }
      const testName = selectedTest || (selectedOrder.tests && selectedOrder.tests[0]) || "";
      if (!testName) { if (!cancelled) { setLabRequiredParams([]); setLabParamValues({}); } return; }
      setLabParamsLoading(true);
      try {
        let catalogId: string | null = (selectedOrder as any)?.test_catalog_id || (selectedOrder as any)?.lab_test_catalog_id || null;
        if (!catalogId) {
          try {
            const cat: any = await supabase.from("lab_test_catalog").select("id,test_name,name").ilike("test_name", testName).maybeSingle();
            if (cat && !cat.error && cat.data) catalogId = cat.data.id;
          } catch {}
          if (!catalogId) {
            try {
              const cat2: any = await supabase.from("lab_test_catalog").select("id,test_name,name").ilike("name", testName).maybeSingle();
              if (cat2 && !cat2.error && cat2.data) catalogId = cat2.data.id;
            } catch {}
          }
        }
        let params: any[] = [];
        if (catalogId) {
          try {
            const pr: any = await supabase.from("lab_test_parameters").select("*").eq("test_catalog_id", catalogId).order("display_order", { ascending: true });
            if (pr && !pr.error && Array.isArray(pr.data) && pr.data.length) params = pr.data;
          } catch {}
        }
        if (!params.length) params = fallbackParamsForTest(testName);
        if (!cancelled) {
          setLabRequiredParams(params);
          let parsed: Record<string, string> = {};
          try {
            if (editingCompleted && selectedOrder && selectedOrder.results) {
              const secs = splitTestSections(selectedOrder.results);
              const found = secs.find((s: any) => s.testName === testName) || secs[0];
              const body = found ? found.body : String(selectedOrder.results || "");
              const sec = reportSections(body);
              const toParse = (sec.parameters || body || "") + "\n" + (sec.remarks || "");
              parsed = parseParamValuesFromReport(toParse, params);
              if (!Object.keys(parsed).length) parsed = parseParamValuesFromReport(body, params);
            }
          } catch {}
          setLabParamValues((prev) => {
            const next: Record<string, string> = {};
            for (const p of params) { const key = p.param_name || p.name; if (key) next[key] = parsed[key] || (editingCompleted ? (prev[key] || "") : ""); }
            return next;
          });
        }
      } catch { if (!cancelled) setLabRequiredParams(fallbackParamsForTest(testName)); } finally { if (!cancelled) setLabParamsLoading(false); }
    };
    void loadParams();
    return () => { cancelled = true; };
  }, [selectedOrder, selectedTest, editingCompleted]);
  const [uploading, setUploading] = useState(false);
  const [myProfile, setMyProfile] = useState<any | null>(null);
  const [staffNames, setStaffNames] = useState<Record<string, string>>({});
  const [staffRoles, setStaffRoles] = useState<Record<string, string>>({});
  const [sendHistory, setSendHistory] = useState<Record<string, SendRecord[]>>({});
  const [pendingDetail, setPendingDetail] = useState<LabOrder | null>(null);
  const [completedDetail, setCompletedDetail] = useState<LabOrder | null>(null);
  const [heldDetail, setHeldDetail] = useState<LabOrder | null>(null);
  const [completedDateFilter, setCompletedDateFilter] = useState("hidden");
  const [completedCustomDate, setCompletedCustomDate] = useState("");
  const [completedPage, setCompletedPage] = useState(1);
  const [pendingPage, setPendingPage] = useState(1);
  const PAGE_SIZE = 10;

  // ---- SENT DETECTION - THE FIX FOR "ALREADY SENT BUT STILL IN PENDING" ----
  function normTestName(s: any): string { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim(); }
  function testNamesMatch(a: any, b: any): boolean {
    const na = normTestName(a); const nb = normTestName(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (na.includes(nb) || nb.includes(na)) return true;
    const aParts = na.split(" ").filter(Boolean); const bParts = nb.split(" ").filter(Boolean);
    const small = aParts.length <= bParts.length ? aParts : bParts;
    const big = aParts.length <= bParts.length ? bParts : aParts;
    if (small.length >= 2 && small.every((w) => big.includes(w))) return true;
    return false;
  }
  function rawSentNames(order: LabOrder | null): string[] {
    if (!order) return [];
    const out: string[] = [];
    if (order.results) {
      const sections = splitTestSections(order.results);
      for (const s of sections) { if (s.testName) out.push(s.testName); else if (s.body && s.body.trim()) out.push("__PLAIN_RESULT__"); }
    }
    const hist = (sendHistory as any)[order.id] as SendRecord[] | undefined;
    if (hist) { for (const r of hist) { if (r.test_name) out.push(r.test_name); } }
    return out;
  }
  function sentTestsOf(order: LabOrder | null): string[] {
    if (!order) return [];
    const all = (order.tests && order.tests.length) ? order.tests : [(order as any).test_name || "Result"];
    const raw = rawSentNames(order);
    if (all.length === 1 && order.results && String(order.results).trim()) return [...all];
    if (order.status === "completed" && order.results && String(order.results).trim()) return [...all];
    if (!raw.length) return [];
    if (raw.includes("__PLAIN_RESULT__") && order.status === "completed") return [...all];
    const out: string[] = [];
    for (const t of all) { if (raw.some((r) => r !== "__PLAIN_RESULT__" && testNamesMatch(r, t))) out.push(t); }
    for (const r of raw) { if (r !== "__PLAIN_RESULT__" && !out.includes(r) && !all.some((t) => testNamesMatch(r, t))) out.push(r); }
    return out;
  }
  function remainingTestsOf(order: LabOrder | null): string[] {
    if (!order) return [];
    const all = (order.tests && order.tests.length) ? order.tests : [(order as any).test_name || "Result"];
    if (!order.tests || !order.tests.length) { return order.results && String(order.results).trim() ? [] : all; }
    const sent = sentTestsOf(order);
    if (sent.length >= all.length && all.every((t) => sent.some((s) => testNamesMatch(s, t) || s === t))) return [];
    const out: string[] = [];
    for (const t of all) { if (!sent.some((s) => testNamesMatch(s, t) || s === t)) out.push(t); }
    return out;
  }

  const myName = myProfile?.full_name || (user as any)?.user_metadata?.full_name || (user as any)?.email || "Lab Staff";
  const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Lab Scientist";
  const myRoleNorm = norm(myProfile?.role || myProfile?.job_title || (user as any)?.user_metadata?.role || "");
  const amILab = !myProfile ? true : isLabRoleValue(myProfile?.role || myProfile?.job_title || myProfile?.department || "");
  const roleChecked = Boolean(myProfile);

  useEffect(() => {
    if (!user?.id) return;
    (async () => { try { const { data } = await supabase.from("profiles").select("id, full_name, role, job_title, department, email").eq("id", user.id).single(); if (data) setMyProfile(data); } catch {} })();
  }, [user?.id]);

  const loadSendHistory = useCallback(async (list: LabOrder[]) => {
    if (!hospitalId) return;
    try {
      const res: any = await supabase.from("hospital_lab_send_history").select("id, order_id, test_name, sent_by_name, sent_by_role, sent_at, remarks").eq("hospital_id", hospitalId).order("sent_at", { ascending: false }).limit(500);
      if (!res.error && res.data) {
        const map: Record<string, SendRecord[]> = {};
        for (const r of res.data as any[]) {
          if (!map[r.order_id]) map[r.order_id] = [];
          map[r.order_id].push({ id: String(r.id), order_id: r.order_id, test_name: r.test_name || "Result", sent_by_name: r.sent_by_name || "Lab Staff", sent_by_role: r.sent_by_role || "", sent_at: r.sent_at, remarks: r.remarks || "" });
        }
        setSendHistory(map); return;
      }
    } catch {}
    const map: Record<string, SendRecord[]> = {};
    for (const o of list) {
      const arr: SendRecord[] = [];
      if (o.handled_by) arr.push({ id: "fallback-" + o.id, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: staffNames[o.handled_by] || "Lab Staff", sent_by_role: staffRoles[o.handled_by] || "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      else if (o.status === "completed" && o.results) arr.push({ id: "fallback2-" + o.id, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: "Lab Staff", sent_by_role: "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      if (arr.length) map[o.id] = arr;
    }
    setSendHistory(map);
  }, [hospitalId, staffNames, staffRoles]);

  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    if (myProfile && !isLabRoleValue(myProfile?.role || myProfile?.job_title || myProfile?.department || "")) { setLoading(false); setOrders([]); setHeldOrders([]); return; }
    setLoading(true);
    try {
      let rows: any[] = [];
      const PAT_FULL = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, assessment, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(id, hospital_patient_id, diagnosis, doctor_diagnosis, chief_complaint, assessment, clinical_notes, patient:hospital_patients(full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type))";
      const PAT_MID = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type))";
      const PAT_MIN = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, date_of_birth, phone))";
      const attempt1 = await supabase.from("hospital_diagnostic_orders").select(PAT_FULL).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
      if (!attempt1.error) rows = (attempt1.data ?? []) as any[];
      else {
        const attemptMid = await supabase.from("hospital_diagnostic_orders").select(PAT_MID).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attemptMid.error) rows = (attemptMid.data ?? []) as any[];
        else {
        const attempt2 = await supabase.from("hospital_diagnostic_orders").select(PAT_MIN).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attempt2.error) rows = (attempt2.data ?? []) as any[];
        else {
          const attempt3 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
          if (attempt3.error) { toast.error("Could not load laboratory orders: " + attempt3.error.message); setOrders([]); setHeldOrders([]); return; }
          rows = (attempt3.data ?? []) as any[];
        }
        }
      }

      const needsEnrich = rows.some((o: any) => !o.encounter?.patient && !o.patient);
      let patById: Record<string, any> = {};
      let encById: Record<string, any> = {};
      if (needsEnrich) {
        const encIds = [...new Set(rows.map((o: any) => o.encounter_id).filter(Boolean))];
        if (encIds.length) {
          const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds as any);
          (encs ?? []).forEach((e: any) => { encById[e.id] = e; });
          const patIds = [...new Set([...rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e: any) => e.hospital_patient_id).filter(Boolean)])];
          if (patIds.length) {
            let pats: any = null;
            const p1 = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type").in("id", patIds as any);
            if (!p1.error) pats = p1.data;
            else { const p2 = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any); pats = p2.data; }
            (pats ?? []).forEach((p: any) => { patById[p.id] = p; });
          }
        } else {
          const patIds = [...new Set(rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
          if (patIds.length) {
            const p1 = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type").in("id", patIds as any);
            let pats: any = p1.data;
            if (p1.error) { const p2 = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any); pats = p2.data; }
            (pats ?? []).forEach((p: any) => { patById[p.id] = p; });
          }
        }
      }

      try {
        const encIdsAll = [...new Set(rows.map((o: any) => o.encounter_id).filter(Boolean))];
        if (encIdsAll.length) {
          let encDiag: any = null;
          const e1 = await supabase.from("hospital_encounters").select("id, diagnosis, doctor_diagnosis, chief_complaint, assessment, clinical_notes").in("id", encIdsAll as any);
          if (!e1.error) encDiag = e1.data;
          else { const e2 = await supabase.from("hospital_encounters").select("id, diagnosis").in("id", encIdsAll as any); encDiag = e2.data; }
          if (encDiag) {
            for (const r of rows as any[]) {
              const found = (encDiag as any[]).find((x: any) => x.id === r.encounter_id);
              if (found) { r.encounter = { ...(r.encounter || {}), diagnosis: found.diagnosis || r.encounter?.diagnosis || "", doctor_diagnosis: found.doctor_diagnosis || "", chief_complaint: found.chief_complaint || r.encounter?.chief_complaint || "", assessment: found.assessment || "" }; }
            }
          }
        }
      } catch {}

      const isLab = (o: any) => {
        const kind = String(o.order_kind || "").toLowerCase().trim();
        if (kind === "lab" || kind === "laboratory" || kind === "pathology" || kind === "blood" || kind === "test") return true;
        if (kind === "radiology" || kind === "imaging" || kind === "scan" || kind === "x-ray" || kind === "xray" || kind === "ultrasound" || kind === "ct" || kind === "mri" || kind === "mammogram") return false;
        const testsText = (Array.isArray(o.tests) ? o.tests.join(" ") : String(o.tests || "")) + " " + String(o.test_name || "") + " " + String(o.service || "");
        const lower = testsText.toLowerCase();
        if (lower.includes("x-ray") || lower.includes("xray") || lower.includes("ultrasound") || lower.includes("scan") || lower.includes("mri") || lower.includes("mammogram") || lower.includes("radiology") || lower.includes("imaging") || lower.includes("ct scan") || lower.includes(" doppler")) return false;
        return true;
      };

      const labRows = rows.filter(isLab);
      const allowedRows: any[] = [];
      const heldRows: any[] = [];
      for (const o of labRows) {
        const g = gateFor(o);
        if (g.allowed) allowedRows.push(o);
        else heldRows.push({ ...o, _holdReason: g.reason, _holdLabel: g.label });
      }

      const mapOrder = (order: any) => {
        const encPatId = order.encounter?.hospital_patient_id || encById[order.encounter_id]?.hospital_patient_id || order.hospital_patient_id || order.patient_id || null;
        const patient = order.encounter?.patient || order.patient || patById[encPatId] || patById[order.hospital_patient_id] || null;
        const mergedPatient = patient ? { ...patient, hmo_name: patient.hmo_name || order.hmo_name || order.hmo_provider || "", hmo_provider: patient.hmo_provider || order.hmo_provider || "" } : patient;
        return { ...order, hospital_patient_id: encPatId, patient: mergedPatient, tests: order.tests ?? [], test_name: (order.tests ?? []).join(", ") || order.test_name || "", results: order.result_notes ?? order.results ?? null, result_image_url: order.result_path || order.result_image_url || null } as LabOrder;
      };

      const hasTest = (o: any) => (Array.isArray(o.tests) && o.tests.length > 0) || (o.test_name && String(o.test_name).trim());
      const mapped = allowedRows.filter(hasTest).map(mapOrder);
      const heldMapped = heldRows.filter(hasTest).map(mapOrder);
      setOrders(mapped);
      setHeldOrders(heldMapped);

      const ids = [...new Set(mapped.map((o) => o.handled_by).filter(Boolean))] as string[];
      if (ids.length) {
        try {
          const { data: profs } = await supabase.from("profiles").select("id, full_name, role, job_title").in("id", ids as any);
          if (profs) {
            const names: Record<string, string> = {}; const roles: Record<string, string> = {};
            for (const p of profs as any[]) { names[p.id] = p.full_name || "Lab Staff"; roles[p.id] = p.role || p.job_title || ""; }
            setStaffNames((prev) => ({ ...prev, ...names })); setStaffRoles((prev) => ({ ...prev, ...roles }));
          }
        } catch {}
      }
      await loadSendHistory(mapped);
      setPendingDetail((prev) => {
        if (!prev) return null;
        const found = mapped.find((m) => m.id === prev.id);
        if (!found) return null;
        const sentNow = found.results ? splitTestSections(found.results).map((s: any) => s.testName).filter(Boolean) : [];
        const remNow = (found.tests && found.tests.length) ? found.tests.filter((t: string) => !sentNow.includes(t)) : (found.results ? [] : ["Result"]);
        return remNow.length ? found : null;
      });
      setCompletedDetail((prev) => (prev ? (mapped.find((m) => m.id === prev.id) || prev) : null));
      setHeldDetail((prev) => (prev ? (heldMapped.find((m) => m.id === prev.id) || prev) : null));
    } catch (e: any) { toast.error("Could not load laboratory orders: " + (e?.message || "Unknown error")); setOrders([]); setHeldOrders([]); } finally { setLoading(false); }
  }, [hospitalId, loadSendHistory, myProfile]);

  useEffect(() => { void loadLabOrders(); }, [loadLabOrders]);

  useEffect(() => {
    if (!hospitalId) return;
    let t: any = null;
    const reloadSoon = () => { if (t) clearTimeout(t); t = setTimeout(() => void loadLabOrders(), 300); };
    const ch = supabase.channel("lab-live-" + hospitalId).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: "hospital_id=eq." + hospitalId }, reloadSoon).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: "hospital_id=eq." + hospitalId }, reloadSoon).subscribe();
    const onFocus = () => void loadLabOrders();
    window.addEventListener("focus", onFocus);
    return () => { if (t) clearTimeout(t); window.removeEventListener("focus", onFocus); void supabase.removeChannel(ch); };
  }, [hospitalId, loadLabOrders]);

  function openOrder(order: LabOrder, editCompleted: boolean, singleTest?: string) {
    const g = gateFor(order);
    if (!g.allowed) {
      toast.error("HELD - " + g.reason);
      setHeldDetail(order);
      setTab("held");
      return;
    }
    setSelectedTest(editCompleted && !singleTest ? null : (singleTest ?? null));
    setSelectedOrder(order);
    setEditingCompleted(editCompleted);
    setEditInstance((instance) => instance + 1);
    if (editCompleted && singleTest) {
      const found = splitTestSections(order.results).find((s) => s.testName === singleTest);
      const sec = reportSections(found ? found.body : "");
      { const _cl = cleanLabResultText(sec.parameters); const _rm = _cl.find((l: string) => l.indexOf("Remarks:") === 0); setLabValues(_cl.filter((l: string) => l.indexOf("Remarks:") !== 0).join("\n")); setPathologistRemarks(sec.remarks || (_rm ? _rm.slice(8).trim() : "")); }
    } else if (editCompleted) {
      const sec = reportSections(order.results); { const _cl = cleanLabResultText(sec.parameters); const _rm = _cl.find((l: string) => l.indexOf("Remarks:") === 0); setLabValues(_cl.filter((l: string) => l.indexOf("Remarks:") !== 0).join("\n")); setPathologistRemarks(sec.remarks || (_rm ? _rm.slice(8).trim() : "")); }
    } else { setLabValues(""); setPathologistRemarks(""); }
    setParametersComplete(false); setReportFile(null);
  }
  function closeEditor() { if (uploading) return; setSelectedOrder(null); setEditingCompleted(false); }

  async function handleUploadAndSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return;
    if (!selectedOrder || !hospitalId) return;
    // FIX 2026-12-13: NOTHING COMPULSORY - SEND ALWAYS ALLOWED
    // BEFORE: const canSend = result && species && parasiteCount && parasiteDensity;
    // AFTER: const canSend = true;
    // No required-param block, no empty-result block. Lab can SEND with 0, 1, or all params filled.
    // Remarks alone, empty result, partial result - all allowed. Do NOT add a block back.
    const canSend = true;
    if (!canSend) return;
    // RE-CHECK GATE AT SEND TIME: payment / approval may have been reversed while lab was typing.
    const g = gateFor(selectedOrder);
    if (!g.allowed) { toast.error("Cannot send - HELD: " + g.reason); setSelectedOrder(null); setEditingCompleted(false); setPendingDetail(null); setCompletedDetail(null); setHeldDetail(null); await loadLabOrders(); setTab("pending"); return; }
    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;
    try {
      if (reportFile) {
        const extension = reportFile.name.split(".").pop() || "file";
        const fileName = "lab-" + hospitalId + "/" + selectedOrder.id + "-" + Date.now() + "." + extension;
        const { error: uploadError } = await supabase.storage.from("hospital-diagnostics").upload(fileName, reportFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
        uploadedUrl = data.publicUrl;
      }
      const thisTest = selectedTest ?? selectedOrder.tests.join(", ");
      const alreadySent = editingCompleted && !selectedTest ? [] : sentTestsOf(selectedOrder);
      const formattedFromParams = labRequiredParams && labRequiredParams.length ? buildFormattedResult(thisTest, labRequiredParams, labParamValues) : "";
      const extraNotes = labValues.trim() ? labValues.trim() : "";
      let safeValues = "";
      if (formattedFromParams) {
        safeValues = formattedFromParams;
        if (extraNotes && !formattedFromParams.includes(extraNotes.slice(0, 30))) safeValues += "\n" + extraNotes;
      } else {
        safeValues = extraNotes;
      }
      const thisSection = "=== TEST: " + thisTest + " ===\n" + safeValues + (pathologistRemarks.trim() ? "\nRemarks: " + pathologistRemarks.trim() : "");
      const cleaned = filterSentSections((selectedOrder.results ?? "").trim(), selectedOrder.tests, thisTest);
      let report = thisSection;
      if (cleaned) report = cleaned + "\n\n" + thisSection;
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      const allSent = selectedOrder.tests.length ? selectedOrder.tests.every((tt) => sentAfter.includes(tt)) : true;
      const basePayload: any = { status: allSent ? "completed" : "in_progress", result_notes: report, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null };
      let updateError: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
          updateError = try2.error;
        } else```tsx
        } else updateError = try1.error;
      }
      if (updateError) throw updateError;

      // Send history — one row per test sent, so Doctor sees it at once
      try {
        await supabase.from("hospital_lab_send_history").insert({
          hospital_id: hospitalId,
          order_id: selectedOrder.id,
          test_name: thisTest,
          sent_by_name: myName,
          sent_by_role: myRole,
          sent_at: new Date().toISOString(),
          remarks: pathologistRemarks.trim() || "",
        });
      } catch {}

      playNotificationSound();
      toast.success(allSent ? "Result sent — all tests completed" : "Result sent for " + thisTest);
      setSelectedOrder(null);
      setEditingCompleted(false);
      setSelectedTest(null);
      setLabValues("");
      setPathologistRemarks("");
      setReportFile(null);
      setPendingDetail(null);
      setCompletedDetail(null);
      await loadLabOrders();
      setTab(allSent ? "completed" : "pending");
    } catch (e: any) {
      toast.error("Could not send result: " + (e?.message || "Unknown error"));
    } finally {
      setUploading(false);
    }
  }

  // ---------- FILTERS ----------
  const q = query.trim().toLowerCase();
  const matches = (o: LabOrder) => {
    if (!q) return true;
    const p = o.patient || {};
    return (
      String(p.full_name || "").toLowerCase().includes(q) ||
      String(p.mrn || "").toLowerCase().includes(q) ||
      String(o.tests?.join(" ") || "").toLowerCase().includes(q) ||
      String(o.test_name || "").toLowerCase().includes(q)
    );
  };

  const pendingOrders = useMemo(() => orders.filter((o) => o.status !== "completed" && matches(o)), [orders, q]);
  const completedOrders = useMemo(() => {
    let list = orders.filter((o) => o.status === "completed" && matches(o));
    if (completedDateFilter !== "hidden" && completedDateFilter !== "all") {
      const now = new Date();
      list = list.filter((o) => {
        const d = new Date(o.result_uploaded_at || o.created_at);
        if (completedDateFilter === "today") return d.toDateString() === now.toDateString();
        if (completedDateFilter === "week") return Date.now() - d.getTime() < 7 * 24 * 60 * 60 * 1000;
        if (completedDateFilter === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        return true;
      });
    }
    if (completedCustomDate) list = list.filter((o) => String(o.result_uploaded_at || o.created_at).slice(0, 10) === completedCustomDate);
    return list;
  }, [orders, q, completedDateFilter, completedCustomDate]);

  const pendingPaged = pendingOrders.slice((pendingPage - 1) * PAGE_SIZE, pendingPage * PAGE_SIZE);
  const completedPaged = completedOrders.slice((completedPage - 1) * PAGE_SIZE, completedPage * PAGE_SIZE);

  if (roleChecked && !amILab) {
    return (
      <HospitalPortalShell title="Laboratory" subtitle="Lab staff only">
        <Card style={CARD_BG}><CardContent className="p-6"><p className="font-bold">Access blocked — Lab staff only.</p><p className="text-sm" style={{ color: MUTED }}>Your role ({myRole}) cannot open Lab orders.</p></CardContent></Card>
      </HospitalPortalShell>
    );
  }

  const canSendNow = true; // NOTHING COMPULSORY — SEND always enabled

  return (
    <HospitalPortalShell title="Hospital Laboratory" subtitle={hospitalName}>
      <StaffSessionBanner />
      <div className="space-y-4" style={PAGE_BG}>
        <div className="flex flex-wrap gap-2 items-center">
          <Input placeholder="Search patient / MRN / test..." value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-xs" style={CARD_BG} />
          <Button variant={tab === "dashboard" ? "default" : "outline"} onClick={() => setTab("dashboard")}>Dashboard</Button>
          <Button variant={tab === "pending" ? "default" : "outline"} onClick={() => setTab("pending")}>Pending ({pendingOrders.length})</Button>
          <Button variant={tab === "completed" ? "default" : "outline"} onClick={() => setTab("completed")}>Completed ({completedOrders.length})</Button>
          <Button variant={tab === "held" ? "default" : "outline"} onClick={() => setTab("held")}>Held ({heldOrders.length})</Button>
          <Button variant="outline" onClick={() => void loadLabOrders()}>Refresh</Button>
        </div>

        {tab === "dashboard" && (
          <div className="grid md:grid-cols-3 gap-3">
            <Card style={CARD_BG}><CardContent className="p-4"><p className="text-sm" style={{ color: MUTED }}>Pending</p><p className="text-2xl font-bold">{pendingOrders.length}</p></CardContent></Card>
            <Card style={CARD_BG}><CardContent className="p-4"><p className="text-sm" style={{ color: MUTED }}>Completed</p><p className="text-2xl font-bold">{completedOrders.length}</p></CardContent></Card>
            <Card style={CARD_BG}><CardContent className="p-4"><p className="text-sm" style={{ color: MUTED }}>Held — Not Paid / Not Approved</p><p className="text-2xl font-bold">{heldOrders.length}</p></CardContent></Card>
          </div>
        )}

        {tab === "pending" && (
          <div className="space-y-3">
            {loading ? <p>Loading...</p> : pendingPaged.length === 0 ? <p>No pending lab orders.</p> : pendingPaged.map((o, idx) => {
              const c = PENDING_COLORS[idx % PENDING_COLORS.length];
              const remaining = remainingTestsOf(o);
              const sent = sentTestsOf(o);
              return (
                <Card key={o.id} style={{ backgroundColor: c.cardBg, border: "1px solid " + c.cardBorder }}>
                  <CardContent className="p-4">
                    <div className="flex justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-bold">{o.patient?.full_name || "Patient"} <span className="font-normal text-sm">| MRN: {o.patient?.mrn || "-"}</span></p>
                        <p className="text-sm" style={{ color: MUTED }}>{hmoLine(o.patient, o)} | {fmtDateTime(o.created_at)}</p>
                        {getDiagnosisText(o) && <p className="text-sm mt-1"><b>Diagnosis:</b> {getDiagnosisText(o)}</p>}
                        <p className="text-sm mt-1"><b>Tests:</b> {(o.tests || []).join(", ")}</p>
                        {sent.length > 0 && <p className="text-sm"><b>Sent:</b> {sent.join(", ")}</p>}
                        {remaining.length > 0 && <p className="text-sm"><b>Remaining:</b> {remaining.join(", ")}</p>}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button onClick={() => setPendingDetail(o)}>View</Button>
                        {remaining.map((t) => (
                          <Button key={t} style={SEND_SOLID} onClick={() => openOrder(o, false, t)}>Enter Result — {t}</Button>
                        ))}
                        {remaining.length === 0 && <Button onClick={() => openOrder(o, true)}>Edit Result</Button>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            <div className="flex gap-2"><Button disabled={pendingPage <= 1} onClick={() => setPendingPage((p) => p - 1)}><ChevronLeft /> Prev</Button><span className="text-sm py-2">Page {pendingPage}</span><Button disabled={pendingPage * PAGE_SIZE >= pendingOrders.length} onClick={() => setPendingPage((p) => p + 1)}>Next <ChevronRight /></Button></div>
          </div>
        )}

        {tab === "completed" && (
          <div className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              <select value={completedDateFilter} onChange={(e) => setCompletedDateFilter(e.target.value)} className="border rounded px-2 py-2" style={CARD_BG}><option value="hidden">All dates</option><option value="today">Today</option><option value="week">This week</option><option value="month">This month</option></select>
              <Input type="date" value={completedCustomDate} onChange={(e) => setCompletedCustomDate(e.target.value)} className="max-w-" style={CARD_BG} />
            </div>
            {completedPaged.length === 0 ? <p>No completed results.</p> : completedPaged.map((o) => (
              <Card key={o.id} style={CARD_BG}><CardContent className="p-4">
                <div className="flex justify-between gap-3 flex-wrap"><div><p className="font-bold">{o.patient?.full_name || "Patient"} | {o.patient?.mrn || "-"}</p><p className="text-sm" style={{ color: MUTED }}>{(o.tests || []).join(", ")} | Sent: {fmtDateTime(o.result_uploaded_at)}</p><div className="text-sm mt-2 whitespace-pre-wrap">{cleanLabResultText(onlySentReport(o)).join("\n")}</div></div><div className="flex gap-2"><Button onClick={() => setCompletedDetail(o)}>View</Button><Button variant="outline" onClick={() => openOrder(o, true)}>Edit</Button></div></div>
              </CardContent></Card>
            ))}
            <div className="flex gap-2"><Button disabled={completedPage <= 1} onClick={() => setCompletedPage((p) => p - 1)}>Prev</Button><span className="text-sm py-2">Page {completedPage}</span><Button disabled={completedPage * PAGE_SIZE >= completedOrders.length} onClick={() => setCompletedPage((p) => p + 1)}>Next</Button></div>
          </div>
        )}

        {tab === "held" && (
          <div className="space-y-3">{heldOrders.length === 0 ? <p>No held orders.</p> : heldOrders.filter(matches).map((o) => (
            <Card key={o.id} style={CARD_BG}><CardContent className="p-4"><p className="font-bold">{o.patient?.full_name || "Patient"} | {o.patient?.mrn || "-"}</p><p className="text-sm"><b>Tests:</b> {(o.tests || []).join(", ")}</p><p className="text-sm" style={{ color: "#B45309" }}><b>{o._holdLabel}:</b> {o._holdReason}</p><Button className="mt-2" variant="outline" onClick={() => setHeldDetail(o)}>View</Button></CardContent></Card>
          ))}</div>
        )}

        {/* ---------- DETAIL DIALOGS ---------- */}
        <Dialog open={!!pendingDetail} onOpenChange={(v) => !v && setPendingDetail(null)}>
          <DialogContent className="max-w-2xl max-h- overflow-y-auto" style={CARD_BG}><DialogHeader><DialogTitle>{pendingDetail?.patient?.full_name || "Order"}</DialogTitle><DialogDescription>{pendingDetail ? patientFullLine(pendingDetail.patient, pendingDetail) : ""}</DialogDescription></DialogHeader>{pendingDetail && <div className="space-y-2 text-sm"><p><b>Tests:</b> {(pendingDetail.tests || []).join(", ")}</p><p><b>Diagnosis:</b> {getDiagnosisText(pendingDetail) || "-"}</p><p><b>Notes:</b> {pendingDetail.clinical_notes || "-"}</p><p><b>Sent:</b> {sentTestsOf(pendingDetail).join(", ") || "None yet"}</p><p><b>Remaining:</b> {remainingTestsOf(pendingDetail).join(", ") || "All sent"}</p></div>}<DialogFooter><Button variant="outline" onClick={() => setPendingDetail(null)}>Close</Button>{pendingDetail && remainingTestsOf(pendingDetail).map((t) => <Button key={t} style={SEND_SOLID} onClick={() => { const o = pendingDetail; setPendingDetail(null); openOrder(o, false, t); }}>Enter — {t}</Button>)}</DialogFooter></DialogContent>
        </Dialog>

        <Dialog open={!!completedDetail} onOpenChange={(v) => !v && setCompletedDetail(null)}>
          <DialogContent className="max-w-2xl max-h- overflow-y-auto" style={CARD_BG}><DialogHeader><DialogTitle>Completed Result</DialogTitle><DialogDescription>{completedDetail ? patientFullLine(completedDetail.patient, completedDetail) : ""}</DialogDescription></DialogHeader>{completedDetail && <div className="text-sm whitespace-pre-wrap">{cleanLabResultText(onlySentReport(completedDetail)).join("\n") || "No result text."}</div>}<DialogFooter><Button variant="outline" onClick={() => setCompletedDetail(null)}>Close</Button>{completedDetail && <Button onClick={() => { const o = completedDetail; setCompletedDetail(null); openOrder(o, true); }}>Edit</Button>}</DialogFooter></DialogContent>
        </Dialog>

        <Dialog open={!!heldDetail} onOpenChange={(v) => !v && setHeldDetail(null)}>
          <DialogContent className="max-w-lg" style={CARD_BG}><DialogHeader><DialogTitle>Held Order</DialogTitle><DialogDescription>{heldDetail ? patientFullLine(heldDetail.patient, heldDetail) : ""}</DialogDescription></DialogHeader>{heldDetail && <p className="text-sm"><b>{heldDetail._holdLabel}:</b> {heldDetail._holdReason}</p>}<DialogFooter><Button onClick={() => setHeldDetail(null)}>Close</Button></DialogFooter></DialogContent>
        </Dialog>

        {/* ---------- EDITOR ---------- */}
        <Dialog open={!!selectedOrder} onOpenChange={(v) => !v && closeEditor()}>
          <DialogContent className="max-w-3xl max-h- overflow-y-auto" style={CARD_BG}>
            <DialogHeader><DialogTitle>{selectedOrder?.patient?.full_name || "Lab Result"} — {selectedTest || (selectedOrder?.tests || []).join(", ")}</DialogTitle><DialogDescription>{selectedOrder ? patientFullLine(selectedOrder.patient, selectedOrder) : ""}</DialogDescription></DialogHeader>
            {selectedOrder && (
              <form onSubmit={handleUploadAndSubmit} className="space-y-4">
                <div style={{ backgroundColor: "#EFF6FF", border: "1px solid #93C5FD", borderRadius: 8, padding: 12 }}>
                  <p className="font-bold text-sm">{formatForTest(selectedTest || (selectedOrder.tests[0] || "")).title}</p>
                  <p className="text-sm" style={{ color: MUTED }}>{formatForTest(selectedTest || (selectedOrder.tests[0] || "")).hint}</p>
                  {getDiagnosisText(selectedOrder) && <p className="text-sm mt-1"><b>Diagnosis:</b> {getDiagnosisText(selectedOrder)}</p>}
                </div>

                {labParamsLoading ? <p className="text-sm">Loading parameters...</p> : labRequiredParams.length > 0 ? (
                  <div className="space-y-3">
                    <p className="font-bold text-sm">Fill what you have — nothing is compulsory. Leave blank if not done.</p>
                    {labRequiredParams.map((p: any) => {
                      const key = p.param_name || p.name;
                      const val = labParamValues[key] || "";
                      const opts: string[] = Array.isArray(p.allowed_values) ? p.allowed_values : [];
                      return (
                        <div key={key}>
                          <Label>{p.label || key} {p.unit ? "(" + p.unit + ")" : ""} {p.reference_range ? <span className="font-normal text-xs" style={{ color: MUTED }}>Ref: {p.reference_range}</span> : null}</Label>
                          {opts.length > 0 ? (
                            <select value={val} onChange={(e) => setLabParamValues((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full border rounded px-2 py-2 mt-1" style={CARD_BG}><option value="">— Leave blank —</option>{opts.map((o: string) => <option key={o} value={o}>{o}</option>)}</select>
                          ) : (
                            <Input value={val} onChange={(e) => setLabParamValues((prev) => ({ ...prev, [key]: e.target.value }))} placeholder="Leave blank if not done" className="mt-1" style={CARD_BG} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <div>
                  <Label>Extra Notes (optional)</Label>
                  <Textarea value={labValues} onChange={(e) => setLabValues(e.target.value)} placeholder="Optional extra notes..." style={CARD_BG} />
                </div>
                <div>
                  <Label>Remarks (optional)</Label>
                  <Textarea value={pathologistRemarks} onChange={(e) => setPathologistRemarks(e.target.value)} placeholder="Optional remarks..." style={CARD_BG} />
                </div>
                <div>
                  <Label>Attach Report File (optional)</Label>
                  <Input type="file" onChange={(e) => setReportFile(e.target.files?.[0] || null)} style={CARD_BG} />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={closeEditor} disabled={uploading}>Cancel</Button>
                  <Button type="submit" style={SEND_SOLID} disabled={uploading || !canSendNow}>{uploading ? <><Loader2 className="animate-spin mr-2" /> Sending...</> : <><Send className="mr-2" /> SEND RESULT</>}</Button>
                </DialogFooter>
                <p className="text-xs text-center" style={{ color: MUTED }}>Nothing is compulsory — SEND works even with empty / partial result.</p>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}

export default HospitalLab;
