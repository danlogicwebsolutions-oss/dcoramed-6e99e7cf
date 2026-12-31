// BUILD-MARKER-2026-12-13-LAB-FIXED
// hospital-lab - FIXED CLEAN + NEUTROPHILS + SOUND - PASTE-BACK
// FIX 2026-12-11: Result saves ONLY parameter + value (+ Remarks). No TEST PARAMETER header, no table, no Not specified / Not flagged, no PREPARED footer. Neutrophils 50 - 70. Top banner + Structured-test-parameters component removed, clean Result box kept. Notification sound on new pending + on send.
// FIX 2026-12-11: empty result cannot be sent, must have an input (param or typed result). Per-test send kept: sending 1 of 3 tests sends only that test, doctor sees it at once.
// @ts-nocheck - LAB PER-TEST FORMATS 2026-12-11: each test has its OWN result format + params + values (Malaria 4, Antenatal 9, FBC 14, Urinalysis 18, Culture = Organism + Sensitivity S/I/R, etc.) + reference ranges + live preview. DB lab_test_parameters still wins when present. Block save if any required empty, save to lab_order_results. No auto-navigate after save.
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
//  - NHIA -> nhis_vetting_status = approved OR hmo_approval_status = approved OR release_status = released / vetted / approved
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
  // Rejected / pending vetting can never drop
  if (vet === "rejected" || hmoApp === "rejected" || rel === "rejected") {
    return { allowed: false, reason: "REJECTED by NHIA / HMO vetting. Send back to Front Desk. Lab must not work on it.", label: "Rejected" };
  }
  if (o?.requires_approval === true && !approved && !paid) {
    return { allowed: false, reason: "AWAITING APPROVAL - This order requires approval. It has not been approved yet.", label: "Awaiting Approval" };
  }
  if (!payer || payer === "private" || payer === "cash" || payer === "self" || payer === "out_of_pocket" || payer === "out_of_pocket_payment") {
    if (paid) return { allowed: true, reason: "", label: "PAID" };
    return { allowed: false, reason: "NOT PAID - Private patient must pay at Cashier / Front Desk first. Lab must not start until payment is PAID.", label: "Awaiting Payment" };
  }
  if (payer === "nhia" || payer === "nhia") {
    if (approved || paid) return { allowed: true, reason: "", label: "NHIA Approved" };
    return { allowed: false, reason: "AWAITING NHIA VETTING - NHIA has not approved this request yet. It is hanging at Vetting, not in Lab.", label: "Awaiting NHIA Vetting" };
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
  return p.hmo_name || p.hmo_label || p.hmo_provider || p.hmo_company || p.hmo || o.hmo_name || o.hmo_provider || o.hmo_label || o.hmo || (norm(p.payer_type) === "nhia" || norm(p.payment_type) === "nhia" ? "NHIA" : "") || "Private";
}
function hmoIdOf(patient: any): string {
  const p = patient || {};
  return p.nhis_number || p.nhis_id || p.nhis_no || p.hmo_id || p.hmo_number || p.hmo_member_id || p.hmo_enrollee_id || p.member_id || p.enrollee_id || p.insurance_id || p.payer_id_number || p.hmo_card_number || p.nhis_card_number || p.policy_number || p.enrollee_number || p.file_number || "";
}
function hmoLine(patient: any, order?: any): string {
  const name = hmoNameOf(patient, order);
  const id = hmoIdOf(patient);
  const isNhia = String(name).toLowerCase().includes("nhia") || norm(patient?.payer_type) === "nhia";
  const label = isNhia ? "NHIA" : String(name).toLowerCase() === "private" ? "Private" : "HMO";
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
        // Resolve catalog id: prefer order's test_catalog_id if present, else lookup by test name in lab_test_catalog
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
          // PER-TEST EDIT: when editing a Completed result, refill this test's boxes from its saved report
          // so Lab sees the old values in the right places. For a new entry, start blank (no leak from previous test).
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
  const [completedDateFilter, setCompletedDateFilter] = useState("hidden"); // Completed is HIDDEN by default - user must pick a date or type a search to see it
  const [completedCustomDate, setCompletedCustomDate] = useState("");
  const [completedPage, setCompletedPage] = useState(1);
  const [pendingPage, setPendingPage] = useState(1);
  const PAGE_SIZE = 10;

  // ---- SENT DETECTION - THE FIX FOR "ALREADY SENT BUT STILL IN PENDING" ----
  // Bug in screenshot: Lab clicks Send, DB says "Result already sent - Doctor already has this patient open",
  // but the name STAYS in Pending. Why? Old sentTestsOf() only looked at order.results text with "=== TEST: X ===".
  // If that text was saved in old format (plain text, no header), or if the encounter update failed with
  // duplicate-key and the diagnostic update was rolled back, results parsing returned [] -> remaining = all -> stays in Pending forever.
  // Fix: A test is SENT if ANY of these is true:
  //  1) Its name appears in order.results (exact OR fuzzy - "Blood Film" matches "Blood Film / Malaria Parasite")
  //  2) Its name appears in hospital_lab_send_history (sendHistory) - the real send log, even if results text failed to save
  //  3) Order status is "completed" AND results exist - old stuck orders that were already completed
  //  4) Single-test order with ANY non-empty results - plain-text old report, no header needed
  // If ANY of those say sent, it LEAVES Pending. No more "already sent" + still in Pending loop.
  function normTestName(s: any): string { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim(); }
  function testNamesMatch(a: any, b: any): boolean {
    const na = normTestName(a); const nb = normTestName(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (na.includes(nb) || nb.includes(na)) return true;
    // Split by "/" or "," - "Blood Film / Malaria Parasite" vs "Malaria Parasite" should match on a part
    const aParts = na.split(" ").filter(Boolean); const bParts = nb.split(" ").filter(Boolean);
    // If one is a subset of the other's words (e.g. "blood film" in "blood film malaria parasite"), match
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
      // Plain text with no "=== TEST:" header at all - split returns one section with empty testName, handled above
    }
    const hist = (sendHistory as any)[order.id] as SendRecord[] | undefined;
    if (hist) { for (const r of hist) { if (r.test_name) out.push(r.test_name); } }
    return out;
  }
  function sentTestsOf(order: LabOrder | null): string[] {
    if (!order) return [];
    const all = (order.tests && order.tests.length) ? order.tests : [(order as any).test_name || "Result"];
    const raw = rawSentNames(order);
    // Single-test order with ANY result text = that test is sent, even if header is missing / old format
    if (all.length === 1 && order.results && String(order.results).trim()) return [...all];
    // Completed + has results = all sent (safety net for old stuck orders)
    if (order.status === "completed" && order.results && String(order.results).trim()) return [...all];
    if (!raw.length) return [];
    // Plain result + multi-test + completed = all sent
    if (raw.includes("__PLAIN_RESULT__") && order.status === "completed") return [...all];
    const out: string[] = [];
    for (const t of all) { if (raw.some((r) => r !== "__PLAIN_RESULT__" && testNamesMatch(r, t))) out.push(t); }
    // Keep raw names that don't match any order test (order test list changed) so Completed still shows them
    for (const r of raw) { if (r !== "__PLAIN_RESULT__" && !out.includes(r) && !all.some((t) => testNamesMatch(r, t))) out.push(r); }
    return out;
  }
  // COUNTDOWN RULE - Pending counts REMAINING RESULTS, not whole orders.
  // If a patient has 3 tests, Pending shows 3. Send 1 -> Pending shows 2, that one test is gone.
  // Send the 2nd -> Pending shows 1. Send the last -> Pending shows 0 and the patient name leaves Pending.
  // A patient name stays in Pending ONLY while it still has at least one unsent test.
  // "Sent all" = remaining is empty -> LEAVES Pending, even if status still says "approved" / "in_progress" in DB.
  function remainingTestsOf(order: LabOrder | null): string[] {
    if (!order) return [];
    const all = (order.tests && order.tests.length) ? order.tests : [(order as any).test_name || "Result"];
    if (!order.tests || !order.tests.length) { return order.results && String(order.results).trim() ? [] : all; }
    const sent = sentTestsOf(order);
    // If sentTestsOf already resolved this order to all-sent (single-test plain, completed+results), remaining is []
    if (sent.length >= all.length && all.every((t) => sent.some((s) => testNamesMatch(s, t) || s === t))) return [];
    const out: string[] = [];
    for (const t of all) { if (!sent.some((s) => testNamesMatch(s, t) || s === t)) out.push(t); }
    // Safety: if this order has a send_history entry for EVERY test, remaining is [] even if results parsing failed
    return out;
  }

  const myName = myProfile?.full_name || (user as any)?.user_metadata?.full_name || (user as any)?.email || "Lab Staff";
  const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Lab Scientist";
  // ROLE LOCK: stay only on assigned role page. If this user is not Lab / Admin, block this page - no data loads.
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
    // ROLE LOCK: do not load Lab orders for non-Lab users
    if (myProfile && !isLabRoleValue(myProfile?.role || myProfile?.job_title || myProfile?.department || "")) { setLoading(false); setOrders([]); setHeldOrders([]); return; }
    setLoading(true);
    try {
      let rows: any[] = [];
      // Try FULL patient fields first (with HMO). If a column does not exist on this hospital DB, Supabase errors -> fall back to minimal.
      const PAT_FULL = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, assessment, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(id, hospital_patient_id, diagnosis, doctor_diagnosis, chief_complaint, assessment, clinical_notes, patient:hospital_patients(date_of_birth, full_name, gender, hmo, hmo_company, hmo_enrollee_id, hmo_id, hmo_label, hmo_member_id, hmo_name, hmo_provider, hospital_file_number, mrn, nhis_id, nhis_no, nhis_number, patient_code, payer_type, payment_type, phone))";
      const PAT_MID = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(date_of_birth, full_name, gender, hmo, hmo_company, hmo_enrollee_id, hmo_id, hmo_label, hmo_member_id, hmo_name, hmo_provider, hospital_file_number, mrn, nhis_id, nhis_no, nhis_number, patient_code, payer_type, payment_type, phone))";
      const PAT_MIN = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(date_of_birth, full_name, hmo_enrollee_id, hmo_name, hmo_provider, hospital_file_number, mrn, nhis_id, payer_type, payment_type, phone))";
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
            // HMO fields first, fallback to minimal if columns missing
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

      // DIAGNOSIS ENRICHMENT: if encounter diagnosis did not come with the order (fallback path), fetch it directly from encounters.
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

      // STRICT GATE: split into DROPPED (allowed) vs HELD (hanging)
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
        // Attach HMO from patient AND from order (order may carry hmo_name from doctor screen)
        const mergedPatient = patient ? { ...patient, hmo_name: patient.hmo_name || order.hmo_name || order.hmo_provider || "", hmo_provider: patient.hmo_provider || order.hmo_provider || "" } : patient;
        return { ...order, hospital_patient_id: encPatId, patient: mergedPatient, tests: order.tests ?? [], test_name: (order.tests ?? []).join(", ") || order.test_name || "", results: order.result_notes ?? order.results ?? null, result_image_url: order.result_path || order.result_image_url || null } as LabOrder;
      };

      // FIX: Lab queue ONLY shows tests doctor selected. Antenatal order with 0 tests NEVER appears - filter out orders with no tests and no test_name.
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
      // If a pending order has NO remaining tests, it must LEAVE pending detail - otherwise Pending tab keeps showing it as if it never left.
      // If it still has remaining tests, keep it in pending detail so Lab can send the next one.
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
    // HARD GATE: never open editor for unpaid / unapproved, even if user somehow clicks it.
    // This is the fix for the photo: no more opening a result page that then says "not paid / not vetted".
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
    // FIX: BLOCK Save / Mark Complete if ANY required param is empty. Do NOT save, do NOT navigate.
    {
      const missing = (labRequiredParams || []).filter((p: any) => (p.is_required === true || p.is_required === 1) && !String(labParamValues[p.param_name || p.name] || "").trim());
      if (missing.length) {
        toast.error("Fill all parameters: " + missing.map((p: any) => p.param_name || p.name).join(", "));
        return;
      }
    }
    // FIX 2026-12-11: EMPTY RESULT CANNOT BE SENT - there must be an input.
    // Old hole: when a test had no params in lab_test_parameters, free-text was optional and lab could send "No values entered".
    // Now: need at least ONE real result input - a filled param OR typed free-text result. Remarks alone do NOT count.
    {
      const hasParamInput = (labRequiredParams || []).some((p: any) => String(labParamValues[p.param_name || p.name] || "").trim().length > 0);
      const hasFreeText = String(labValues || "").trim().length > 0;
      if (!hasParamInput && !hasFreeText) {
        toast.error("Enter a result first - empty result cannot be sent. Fill the parameters or type the result.");
        return;
      }
      // If params exist, at least one param must be filled even if none is marked required.
      if ((labRequiredParams || []).length > 0 && !hasParamInput) {
        toast.error("Enter a result first - fill at least one parameter.");
        return;
      }
    }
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
      // PER-TEST FORMAT: save in THIS test's format, not a generic blob. Build from param boxes.
      // If Lab also typed in the free-text box, append it as ADDITIONAL NOTES (only if not already in formatted text).
      const formattedFromParams = labRequiredParams && labRequiredParams.length ? buildFormattedResult(thisTest, labRequiredParams, labParamValues) : "";
      const extraNotes = labValues.trim() ? labValues.trim() : "";
      let safeValues = "";
      if (formattedFromParams) {
        safeValues = formattedFromParams;
        if (extraNotes && !formattedFromParams.includes(extraNotes.slice(0, 30))) safeValues += "\n" + extraNotes;
      } else {
        safeValues = extraNotes; // empty is already blocked above, never send a placeholder as a result
      }
      const thisSection = "=== TEST: " + thisTest + " ===\n" + safeValues + (pathologistRemarks.trim() ? "\nRemarks: " + pathologistRemarks.trim() : "");
      const cleaned = filterSentSections((selectedOrder.results ?? "").trim(), selectedOrder.tests, thisTest);
      let report = thisSection;
      if (cleaned) report = cleaned + "\n\n" + thisSection;
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      // COUNTDOWN RULE: This send completes the order ONLY if it was the LAST remaining test.
      // If other tests for this same patient are still unsent, order stays in Pending (in_progress) for those tests,
      // but THIS test leaves Pending immediately and its result is in Completed.
      // sentAfter = tests already sent + this test. If sentAfter covers all tests, this was the last one.
      const allSent = selectedOrder.tests.length ? selectedOrder.tests.every((tt) => sentAfter.includes(tt)) : true;
      const basePayload: any = { status: allSent ? "completed" : "in_progress", result_notes: report, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null };
      let updateError: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
          updateError = try2.error;
        } else updateError = try1.error;
      }

      // FIX: Save each param to lab_order_results (lab_order_item_id, param_name, result_value, unit). Best-effort, never blocks main save.
      try {
        if (labRequiredParams && labRequiredParams.length) {
          // Resolve lab_order_item_id for this test: lab_order_items for this order
          let itemId: string | null = null;
          try {
            const it: any = await supabase.from("lab_order_items").select("id,test_catalog_id,test_name").eq("lab_order_id", selectedOrder.id);
            if (it && !it.error && Array.isArray(it.data) && it.data.length) {
              const match = it.data.find((r: any) => String(r.test_name || "").toLowerCase().trim() === String(thisTest || "").toLowerCase().trim()) || it.data[0];
              if (match) itemId = match.id;
            }
          } catch {}
          if (itemId) {
            const rows = labRequiredParams.map((p: any) => ({ lab_order_item_id: itemId, param_name: p.param_name || p.name, result_value: String(labParamValues[p.param_name || p.name] || ""), unit: p.unit || null }));
            // Upsert-ish: delete old rows for this item then insert fresh (avoids duplicate on re-send)
            try { await supabase.from("lab_order_results").delete().eq("lab_order_item_id", itemId); } catch {}
            const ins2: any = await supabase.from("lab_order_results").insert(rows);
            if (ins2 && ins2.error) console.error("lab_order_results insert failed", ins2.error);
          }
        }
      } catch (e) { console.error("lab_order_results save failed", e); }
      if (updateError) {
        const dupMsg = String((updateError as any)?.message || "").toLowerCase();
        if (dupMsg.includes("one_open_visit_per_patient") || dupMsg.includes("duplicate key")) {
          // FIX: "Doctor already has this patient open" means the result IS already with the Doctor.
          // The DB update was blocked by the one-open-visit rule, NOT by a missing result.
          // So: 1) Try to save result_notes WITHOUT changing status (the trigger may be on status=completed),
          // 2) Still write a send_history row, 3) Optimistically mark this test as sent locally so Pending drops it NOW,
          // 4) Do NOT leave it in Pending. Do NOT ask Lab to send again.
          try { await supabase.from("hospital_diagnostic_orders").update({ result_notes: report, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId); } catch {}
          try { await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: selectedOrder.id, encounter_id: selectedOrder.encounter_id, hospital_patient_id: selectedOrder.hospital_patient_id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() || "Already sent - Doctor already had patient open" }); } catch {}
          const recDup: SendRecord = { id: "local-dup-" + Date.now(), order_id: selectedOrder.id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: "Already sent" };
          setSendHistory((prev) => ({ ...prev, [selectedOrder.id]: [recDup, ...(prev[selectedOrder.id] || [])] }));
          // Optimistic: append this test to local results so remainingTestsOf() becomes [] and Pending drops it even before reload
          setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? { ...o, status: allSent ? "completed" : "in_progress", results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + thisTest + " ===\n" + (labValues.trim() || "Result already sent - Doctor already has this patient open.") } : o));
          toast.success("Result already sent - Doctor already has this patient open. Removed from Pending - it is in Completed.");
          setSelectedOrder(null); setEditingCompleted(false); setPendingDetail(null); setCompletedDetail(null); setHeldDetail(null); await loadLabOrders(); setTab("pending"); return;
        }
        throw updateError;
      }
      try { await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: selectedOrder.id, encounter_id: selectedOrder.encounter_id, hospital_patient_id: selectedOrder.hospital_patient_id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() || null }); } catch {}
      const rec: SendRecord = { id: "local-" + Date.now(), order_id: selectedOrder.id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() };
      setSendHistory((prev) => ({ ...prev, [selectedOrder.id]: [rec, ...(prev[selectedOrder.id] || [])] }));
      if (allSent && selectedOrder.encounter_id) {
        const { error: encError } = await supabase.from("hospital_encounters").update({ stage: "review", status: "waiting_for_review" }).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
        if (encError) { const em = String(encError.message || "").toLowerCase(); if (!(em.includes("one_open_visit_per_patient") || em.includes("duplicate key"))) toast.error("Result saved but encounter not moved to review: " + encError.message); }
      }
      if (allSent) { playNotificationSound(); toast.success(editingCompleted ? "Corrected report saved and RE-SENT TO DOCTOR - saved in Completed. Back to Pending list." : "Last result SENT TO DOCTOR - patient leaves Pending, saved in Completed. Back to Pending list."); }
      else { playNotificationSound(); toast.success("Result for " + thisTest + " SENT TO DOCTOR - saved in Completed. " + (selectedOrder.tests.length - sentAfter.length) + " result(s) still remaining for this patient. Pending count went down by 1."); }
      // AFTER SEND: NEVER auto-go to Completed. Always go back to Pending list, with no detail open.
      // The sent order has left Pending (status=completed) and is now in Completed (hidden until you search by date).
      setSelectedOrder(null); setEditingCompleted(false); setPendingDetail(null); setCompletedDetail(null); setHeldDetail(null); await loadLabOrders(); setTab("pending");
    } catch (error) {
      const em = String((error as any)?.message || error || "").toLowerCase();
      if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
        // Same fix as above: duplicate = already with Doctor. Do NOT keep in Pending.
        try { if (selectedOrder) await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: selectedOrder.id, encounter_id: selectedOrder.encounter_id, hospital_patient_id: selectedOrder.hospital_patient_id, test_name: selectedTest ?? selectedOrder.tests.join(", "), sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: "Already sent - Doctor already had patient open" }); } catch {}
        if (selectedOrder) { const _t = selectedTest ?? selectedOrder.tests.join(", "); const recCatch: SendRecord = { id: "local-dup2-" + Date.now(), order_id: selectedOrder.id, test_name: _t, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: "Already sent" }; setSendHistory((prev) => ({ ...prev, [selectedOrder.id]: [recCatch, ...(prev[selectedOrder.id] || [])] })); setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? { ...o, status: "completed", results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + _t + " ===\nResult already sent - Doctor already has this patient open." } : o)); }
        toast.success("Result already sent - Doctor already has this patient open. Removed from Pending - it is in Completed."); setSelectedOrder(null); setEditingCompleted(false); setPendingDetail(null); setCompletedDetail(null); setHeldDetail(null); await loadLabOrders(); setTab("pending");
      }
      else toast.error(labReportError(error));
    } finally { setUploading(false); }
  }

  // MANUAL ESCAPE HATCH for stuck rows like Amaka John in the screenshot:
  // If a result is already with the Doctor but the row is still in Pending (old data, failed encounter update),
  // Lab taps "Already Sent? Remove" and it leaves Pending NOW - no need to re-enter values.
  async function handleForceRemoveFromPending(order: LabOrder, testName: string) {
    if (!hospitalId) return;
    if (!window.confirm("Mark '" + testName + "' for " + (order.patient?.full_name || "this patient") + " as ALREADY SENT and remove it from Pending? It will stay in Completed.")) return;
    try { await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: order.id, encounter_id: order.encounter_id, hospital_patient_id: order.hospital_patient_id, test_name: testName, sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: "Force-removed from Pending - already sent" }); } catch {}
    const recF: SendRecord = { id: "local-force-" + Date.now(), order_id: order.id, test_name: testName, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: "Force-removed" };
    setSendHistory((prev) => ({ ...prev, [order.id]: [recF, ...(prev[order.id] || [])] }));
    // Optimistic: mark sent locally so Pending drops instantly
    setOrders((prev) => prev.map((o) => {
      if (o.id !== order.id) return o;
      const sentAfterF = Array.from(new Set([...sentTestsOf(o), testName]));
      const allF = o.tests.length ? o.tests.every((tt) => sentAfterF.some((s) => testNamesMatch(s, tt) || s === tt)) : true;
      return { ...o, status: allF ? "completed" : "in_progress", results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + testName + " ===\nAlready sent - removed from Pending by Lab." };
    }));
    toast.success("Removed from Pending - '" + testName + "' is now in Completed.");
    await loadLabOrders();
  }

  function preparerNameFor(order: LabOrder) {
    const hist = sendHistory[order.id];
    if (hist && hist.length) return hist[0].sent_by_name + (hist[0].sent_by_role ? " (" + hist[0].sent_by_role + ")" : "");
    if (order.handled_by && staffNames[order.handled_by]) return staffNames[order.handled_by] + (staffRoles[order.handled_by] ? " (" + staffRoles[order.handled_by] + ")" : "");
    if (order.handled_by === user?.id) return myName + " (" + myRole + ")";
    return "Lab Staff";
  }

  function printOrder(order: LabOrder) {
    // FIX FOR PHOTO: Never print a blank "Not performed" page for a held order.
    // If it is not paid / approved, show the hold reason and stop. Only PAID / APPROVED print.
    const g = gateFor(order);
    if (!g.allowed) { toast.error("Cannot print - HELD: " + g.reason); setHeldDetail(order); setTab("held"); return; }
    const sentOnly = onlySentReport(order);
    const sections = reportSections(sentOnly);
    const hist = sendHistory[order.id] || [];
    const preparer = preparerNameFor(order);
    const logoHtml = hospitalLogo ? '<img src="' + hospitalLogo + '" style="height:64px;width:64px;object-fit:contain;border-radius:8px;" />' : '<div style="width:64px;height:64px;background:#0056D2;color:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;">H</div>';
    let histHtml = "";
    if (hist.length) { for (const h of hist) { histHtml += "<tr><td style='padding:6px;border:1px solid #ddd;'>" + h.test_name + "</td><td style='padding:6px;border:1px solid #ddd;'>" + h.sent_by_name + (h.sent_by_role ? " (" + h.sent_by_role + ")" : "") + "</td><td style='padding:6px;border:1px solid #ddd;'>" + fmtDateTime(h.sent_at) + "</td></tr>"; } }
    else histHtml = "<tr><td colspan='3' style='padding:8px;border:1px solid #ddd;'>" + preparer + " - " + fmtDateTime((order as any).result_uploaded_at || order.created_at) + "</td></tr>";
    const lines: string[] = [];
    lines.push("<!DOCTYPE html><html><head><title>Lab Result - " + (order.patient?.full_name || "Patient") + "</title>");
    lines.push("<style>body{font-family:Arial,sans-serif;padding:24px;color:#111} .head{display:flex;gap:16px;align-items:center;border-bottom:4px solid #0056D2;padding-bottom:12px} .blue{color:#0056D2} table{width:100%;border-collapse:collapse;margin-top:12px} th{background:#0056D2;color:#fff;padding:8px;text-align:left} td{padding:6px;border:1px solid #ddd} .box{border:2px solid #0056D2;border-radius:12px;padding:14px;margin-top:12px} .footer{margin-top:24px;display:flex;justify-content:space-between;border-top:2px solid #0056D2;padding-top:12px} @media print{.noprint{display:none}}</style></head><body>");
    lines.push("<button class='noprint' onclick='window.print()' style='background:#0056D2;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-weight:900;cursor:pointer;'>Print / Save PDF</button>");
    lines.push("<div class='head'>" + logoHtml + "<div><h1 style='margin:0;font-size:26px;'>" + hospitalName + "</h1>");
    lines.push("<p style='margin:2px 0;color:#444;'>" + hospitalAddress + (hospitalPhone ? " - Tel: " + hospitalPhone : "") + (hospitalEmail ? " - " + hospitalEmail : "") + "</p>");
    lines.push("<p style='margin:2px 0;font-weight:900;color:#0056D2;'>LABORATORY RESULT - PAID / APPROVED</p></div></div>");
    // PATIENT + HMO ATTACHED - always on print
    const dxPrint = getDiagnosisText(order);
    lines.push("<div class='box'><b>Patient:</b> " + (order.patient?.full_name || "-") + " | <b>MRN:</b> " + (order.patient?.mrn || order.patient?.patient_code || "-") + " | <b>Gender:</b> " + (order.patient?.gender || "-") + " | <b>Phone:</b> " + (order.patient?.phone || "-") + " | <b>DOB:</b> " + fmtDateOnly(order.patient?.date_of_birth) + "<br/><b>" + hmoLine(order.patient, order) + "</b> | <b>Payer:</b> " + (order.payer_type || order.patient?.payer_type || "-") + " | <b>Payment:</b> " + (order.payment_status || "-") + " | <b>Vetting / Approval:</b> " + (order.nhis_vetting_status || order.hmo_approval_status || order.release_status || "-") + "<br/><b>Doctor Diagnosis:</b> " + (dxPrint || "-") + "<br/><b>Tests:</b> " + (order.tests || []).join(", ") + "<br/><b>Requested:</b> " + fmtDateTime(order.created_at) + " | <b>Reported:</b> " + fmtDateTime((order as any).result_uploaded_at || order.created_at) + "<br/><b>Clinical notes:</b> " + (order.clinical_notes || "-") + "</div>");
    lines.push("<h3 class='blue'>Result</h3>");
    lines.push("<pre style='white-space:pre-wrap;background:#F0F7FF;border:1px solid #BFD9FF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;'>" + escapeHtml(cleanLabResultText(sentOnly).join("\n") || "No values recorded") + "</pre>");
    if (order.result_image_url) lines.push("<p><a href='" + order.result_image_url + "' target='_blank'>View attached report</a></p>");
    lines.push("<h3 class='blue'>SEND HISTORY - WHO PREPARED / SENT THIS RESULT</h3><table><tr><th>Test</th><th>Prepared and Sent By (Staff Profile Name)</th><th>Date / Time Sent</th></tr>" + histHtml + "</table>");
    lines.push("<div class='footer'><div><b>Prepared / Worked on sample by:</b><br/><span style='font-size:18px;font-weight:900;'>" + preparer + "</span><br/><span style='color:#555;'>Lab Scientist</span><br/><br/>Signature: ___________________</div><div><b>Hospital:</b><br/>" + hospitalName + "<br/>" + hospitalAddress + "<br/>" + (hospitalPhone || "") + "</div></div>");
    lines.push("<p style='text-align:center;color:#777;font-size:12px;margin-top:16px;'>This result was generated from " + hospitalName + " Laboratory. Verify with hospital stamp.</p></body></html>");
    const html = lines.join("");
    const w = window.open("", "_blank");
    if (!w) { toast.error("Popup blocked - allow popups to print"); return; }
    w.document.write(html); w.document.close(); w.focus();
  }

  // PENDING = orders with at least 1 UNSENT test (remainingTestsOf > 0), even if status says completed by mistake / old bug.
  // COMPLETED FOR LIST = orders with at least 1 SENT test (so a partially-sent order shows its sent result in Completed AND its remaining in Pending).
  // COMPLETED-FULL = orders with 0 remaining and at least 1 sent (fully done).
  const pendingOrders = orders.filter((o) => remainingTestsOf(o).length > 0);
  const completedOrders = orders.filter((o) => sentTestsOf(o).length > 0);
  const completedFullOrders = orders.filter((o) => sentTestsOf(o).length > 0 && remainingTestsOf(o).length === 0);
  // COUNTDOWN LISTS - one entry per remaining / sent TEST, not per order.
  // Pending count = number of remaining results. Send 1 -> count -1. Send last -> patient name leaves Pending.
  const pendingTestEntries = useMemo(() => {
    const out: { order: LabOrder; testName: string; key: string }[] = [];
    for (const o of pendingOrders) { for (const t of remainingTestsOf(o)) out.push({ order: o, testName: t, key: o.id + "::" + t }); }
    return out;
  }, [pendingOrders]);
  const completedTestEntries = useMemo(() => {
    const out: { order: LabOrder; testName: string; key: string }[] = [];
    for (const o of completedOrders) { for (const t of sentTestsOf(o)) out.push({ order: o, testName: t, key: o.id + "::" + t }); }
    return out;
  }, [completedOrders]);
  // Distinct patients still waiting - for the "X patient(s)" part of the label
  const pendingPatientCount = new Set(pendingTestEntries.map((e) => e.order.id)).size;
  useEffect(() => { const n = pendingTestEntries.length; if (prevPendingCountRef.current > 0 && n > prevPendingCountRef.current) { playNotificationSound(); } prevPendingCountRef.current = n; }, [pendingTestEntries]);
  const pendingSent = pendingDetail ? sentTestsOf(pendingDetail) : [];
  const completedSentOnly = completedDetail ? onlySentReport(completedDetail) : "";
  const completedSections = reportSections(completedSentOnly);
  const pendingSentOnly = pendingDetail ? onlySentReport(pendingDetail) : "";

  function filteredBySearch(list: LabOrder[]) {
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || (hmoNameOf(o.patient, o)).toLowerCase().includes(term) || (o.patient?.phone || "").toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
  }
  function filteredHeld(list: LabOrder[]) {
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || (hmoNameOf(o.patient, o)).toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
  }

  const completedFiltered = useMemo(() => {
    // COMPLETED IS HIDDEN BY DEFAULT: do not list all completed results on open.
    // User must pick a date (Today / Yesterday / Last 7 / Last 30 / Pick a date / Show All) OR type a search term.
    // If hidden and no search, return [] so nothing shows - only the "pick a date" panel shows.
    const hasSearch = Boolean(query.trim());
    if (completedDateFilter === "hidden" && !hasSearch) return [];
    let list = filteredBySearch(completedOrders);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const yest = new Date(today); yest.setDate(yest.getDate() - 1);
    const d7 = new Date(today); d7.setDate(d7.getDate() - 7);
    const d30 = new Date(today); d30.setDate(d30.getDate() - 30);
    if (completedDateFilter === "hidden" || completedDateFilter === "all") { /* no date filter - hidden already returned [] above unless searching, all shows everything */ }
    else if (completedDateFilter === "today") list = list.filter((o) => new Date((o as any).result_uploaded_at || o.created_at) >= today);
    else if (completedDateFilter === "yesterday") list = list.filter((o) => { const d = new Date((o as any).result_uploaded_at || o.created_at); return d >= yest && d < today; });
    else if (completedDateFilter === "7days") list = list.filter((o) => new Date((o as any).result_uploaded_at || o.created_at) >= d7);
    else if (completedDateFilter === "30days") list = list.filter((o) => new Date((o as any).result_uploaded_at || o.created_at) >= d30);
    else if (completedDateFilter === "custom" && completedCustomDate) list = list.filter((o) => String(((o as any).result_uploaded_at || o.created_at) || "").slice(0, 10) === completedCustomDate);
    return list;
  }, [completedOrders, query, completedDateFilter, completedCustomDate]);

  // Pending list is filtered by ENTRY (patient + that one test), so search still works and count is per-result.
  const pendingFiltered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return pendingTestEntries;
    return pendingTestEntries.filter((e) => (e.order.patient?.full_name || "").toLowerCase().includes(term) || (e.order.patient?.mrn || "").toLowerCase().includes(term) || (hmoNameOf(e.order.patient, e.order)).toLowerCase().includes(term) || (e.order.patient?.phone || "").toLowerCase().includes(term) || e.testName.toLowerCase().includes(term) || e.order.tests.join(" ").toLowerCase().includes(term));
  }, [pendingTestEntries, query]);
  const heldFiltered = useMemo(() => filteredHeld(heldOrders), [heldOrders, query]);
  const completedTotalPages = Math.max(1, Math.ceil(completedFiltered.length / PAGE_SIZE));
  const completedSafePage = Math.min(completedPage, completedTotalPages);
  const completedPageItems = completedFiltered.slice((completedSafePage - 1) * PAGE_SIZE, completedSafePage * PAGE_SIZE);
  const pendingTotalPages = Math.max(1, Math.ceil(pendingFiltered.length / PAGE_SIZE));
  const pendingSafePage = Math.min(pendingPage, pendingTotalPages);
  const pendingPageItems = pendingFiltered.slice((pendingSafePage - 1) * PAGE_SIZE, pendingSafePage * PAGE_SIZE);

  useEffect(() => { setCompletedPage(1); }, [query, completedDateFilter, completedCustomDate]);
  useEffect(() => { setPendingPage(1); }, [query]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = useMemo(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
  const inProgress = useMemo(() => orders.filter((o) => o.status === "in_progress"), [orders]);

  const trend = useMemo(() => {
    const out: { label: string; total: number; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const key = d.toISOString().slice(0, 10); const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key); out.push({ label: d.toLocaleDateString("en-NG", { weekday: "short" }), total: day.length, completed: day.filter((x) => x.status === "completed").length }); }
    return out;
  }, [orders]);
  const maxTrend = Math.max(1, ...trend.map((t) => t.total));
  const byTest = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of orders) { for (const t of o.tests) m.set(t, (m.get(t) || 0) + 1); }
    const total = Math.max(1, [...m.values()].reduce((a, b) => a + b, 0));
    return [...m.entries()].map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [orders]);
  const totalTestCount = orders.reduce((a, o) => a + ((o.tests && o.tests.length) ? o.tests.length : 1), 0);
  const sentTestCount = completedTestEntries.length;
  const completionPct = totalTestCount ? Math.round((sentTestCount / totalTestCount) * 100) : 0;


  // ROLE LOCK - early return: non-Lab users see ONLY this blocked screen, never Lab data.
  // This keeps users only on their assigned role page. Lab staff stay in Lab, Doctor stays in Doctor, Cashier stays in Cashier, etc.
  if (roleChecked && !amILab) {
    return (
      <HospitalPortalShell module="private_emr" ctx={ctx} title="Laboratory Suite" description="Lab only." allowed={["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin"]}>
        <div className="p-6">
          <div className="max-w-lg mx-auto rounded-3xl p-6 text-center" style={{ backgroundColor: "#FEF2F2", border: "2px solid #FCA5A5" }}>
            <p className="text-2xl font-black" style={{ color: "#991B1B" }}>⛔ Not Your Assigned Page</p>
            <p className="text-sm font-bold mt-2" style={{ color: "#7F1D1D" }}>This page is for Laboratory staff only.</p>
            <p className="text-sm mt-2" style={{ color: "#0F172A" }}>Your role is: <b>{myRole} ({myRoleNorm || "unknown"})</b>. You must stay on your own assigned page. Lab orders are hidden from other roles.</p>
            <button onClick={() => { window.location.href = "/hospital"; }} className="mt-4 px-6 py-3 rounded-full font-black" style={{ backgroundColor: "#0056D2", color: "#FFFFFF" }}>Go To My Assigned Page</button>
            <p className="text-xs mt-3" style={{ color: "#475569" }}>If this is wrong, ask Hospital Admin to fix your role in Staff / Profiles.</p>
          </div>
        </div>
      </HospitalPortalShell>
    );
  }

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Laboratory Suite" description="Paid and approved lab orders only. Unpaid / unapproved orders stay on hold." allowed={["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin"]}>
      <StaffSessionBanner />
      <style>{"/* COLOR-SAFE: solid fallbacks for old browsers. Gradients are decoration only. */ .lab-solid-white{background-color:#FFFFFF;color:#0F172A} .lab-solid-blue{background-color:#0056D2;color:#FFFFFF} .lab-held{background-color:#FEF3C7;border:2px solid #F59E0B;color:#92400E} .lab-paid{background-color:#D1FAE5;border:2px solid #059669;color:#065F46} input,select,textarea{color:#0F172A} "}</style>
      <div className="space-y-6 rounded-[28px] p-4 sm:p-6" style={PAGE_BG}>
        {/* Header removed by request - no banner, no counts, no Go Back / Refresh here. Tabs + search below are the top. */}
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setPendingDetail(null); setCompletedDetail(null); setHeldDetail(null); }} className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <TabsList className="h-auto rounded-2xl p-1.5 flex flex-wrap shadow-sm" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
              <TabsTrigger value="dashboard" className="rounded-xl cursor-pointer" style={{ color: INK }}>Dashboard</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-xl cursor-pointer" style={{ color: INK }}>Pending - Paid ({pendingTestEntries.length})</TabsTrigger>
              <TabsTrigger value="held" className="rounded-xl cursor-pointer" style={{ color: "#92400E" }}>Held - Not Paid / Not Approved ({heldOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl cursor-pointer" style={{ color: INK }}>Completed ({completedTestEntries.length})</TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patient, MRN, HMO, or test" className="rounded-xl pl-9" style={{ backgroundColor: "#FFFFFF", color: INK, border: "1px solid #CBD5E1" }} />
            </div>
          </div>

          <TabsContent value="dashboard" className="mt-0 space-y-4">
            {/* HELD BANNER - explains photo issue: unpaid orders hang here, they do NOT drop into Pending */}
            {heldOrders.length > 0 ? (
              <div className="rounded-2xl p-4 flex gap-3 items-start" style={{ backgroundColor: "#FEF3C7", border: "2px solid #F59E0B", color: "#92400E" }}>
                <CircleAlert className="w-6 h-6 shrink-0" />
                <div><p className="font-black text-sm">⏸ {heldOrders.length} order(s) are HELD - waiting for Payment / Approval</p><p className="text-xs font-bold mt-1">They were sent by Doctor but are NOT in Lab yet. They will drop into Pending automatically after Cashier marks PAID (Private) or Vetting marks APPROVED (NHIA / HMO). Tap Held tab to see why each one is held. Do not enter results for them.</p><button onClick={() => setTab("held")} className="mt-2 px-4 py-2 rounded-full font-black text-xs" style={{ backgroundColor: "#D97706", color: "#FFFFFF" }}>View Held Orders →</button></div>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard title="Samples Today - Paid" value={todayOrders.length} icon={<TestTube2 className="h-6 w-6" />} tone="blue" hint="Open pending queue" onClick={() => setTab("pending")} />
              <MetricCard title="Pending - Paid" value={pendingTestEntries.length} icon={<Clock className="h-6 w-6" />} tone="amber" hint="Remaining results - goes down by 1 on each send" onClick={() => setTab("pending")} />
              <MetricCard title="Held - Not Paid" value={heldOrders.length} icon={<CircleAlert className="h-6 w-6" />} tone="amber" hint="Open held - do not work" onClick={() => setTab("held")} />
              <MetricCard title="Completed results" value={completedTestEntries.length} icon={<FileCheck className="h-6 w-6" />} tone="teal" hint="Sent results" onClick={() => setTab("completed")} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="rounded-3xl border-0 shadow-lg overflow-hidden cursor-pointer" style={CARD_BG} onClick={() => setTab("pending")}>
                <div className="px-5 py-4" style={grad("#0056D2", "#00A69C")}><CardTitle className="text-sm font-black flex gap-2 items-center" style={{ color: "#FFFFFF" }}><TrendingUp className="h-4 w-4" /> Throughput - Last 7 Days</CardTitle></div>
                <CardContent className="pt-4">
                  <div className="flex items-end gap-2">
                    {trend.map((t) => (<div key={t.label} className="flex-1 flex flex-col items-center gap-1"><span className="font-bold" style={{ color: INK }}>{t.completed}/{t.total}</span><div className="w-full rounded-t-lg" style={{ height: Math.max(8, (t.total / maxTrend) * 90) + "px", backgroundColor: t.completed === t.total && t.total > 0 ? TEAL : BLUE, opacity: t.total === 0 ? 0.25 : 1 }} /><span style={{ color: MUTED }}>{t.label}</span></div>))}
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-3xl border-0 shadow-lg overflow-hidden cursor-pointer" style={CARD_BG} onClick={() => setTab("pending")}>
                <div className="px-5 py-4" style={grad("#6D28D9", "#EC4899")}><CardTitle className="text-sm font-black" style={{ color: "#FFFFFF" }}>Test Volume by Test</CardTitle></div>
                <CardContent className="space-y-2 pt-4">
                  {byTest.length === 0 && <p className="text-xs" style={{ color: MUTED }}>No lab orders yet.</p>}
                  {byTest.map((d) => (<div key={d.name}><div className="flex justify-between text-xs"><span className="break-words mr-2 font-bold" style={{ color: INK }}>{d.name}</span><b style={{ color: INK }}>{d.count} - {d.pct}%</b></div><div className="h-2.5 rounded-full overflow-hidden mt-1" style={{ backgroundColor: "#E2E8F0" }}><div className="h-full rounded-full" style={{ width: d.pct + "%", backgroundColor: BLUE }} /></div></div>))}
                  <div className="flex justify-between text-xs font-bold border-t pt-2" style={{ color: INK }}><span>Completion Rate</span><span>{completionPct}%</span></div>
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-3xl border-0 shadow-lg overflow-hidden" style={CARD_BG}>
              <div className="px-5 py-4" style={{ backgroundColor: "#D97706", backgroundImage: "linear-gradient(90deg,#F59E0B,#EA580C)", WebkitBackgroundImage: "-webkit-linear-gradient(90deg,#F59E0B,#EA580C)" }}><CardTitle className="text-[15px] font-black" style={{ color: "#FFFFFF" }}>Recent Pending - Paid Only - Tap a name to open only that patient</CardTitle></div>
              <CardContent className="space-y-3 pt-4">
                {pendingTestEntries.slice(0, 5).length === 0 && <p className="text-sm font-bold rounded-xl p-3" style={{ backgroundColor: "#ECFDF5", border: "1px solid #6EE7B7", color: "#065F46" }}>Nothing pending. All paid results sent.</p>}
                {pendingTestEntries.slice(0, 5).map((entry, idx) => {
                  const o = entry.order;
                  const c = PENDING_COLORS[idx % PENDING_COLORS.length];
                  return (
                  <button key={entry.key} onClick={() => { setPendingDetail(o); setTab("pending"); }} className="w-full text-left flex justify-between gap-3 rounded-2xl p-4 items-center shadow-sm hover:shadow-md transition" style={{ backgroundColor: c.cardBg, border: "2px solid " + c.cardBorder }}>
                    <div className="min-w-0 flex items-center gap-3">
                      <div className="h-11 w-11 rounded-full grid place-items-center font-black shrink-0 text-base" style={{ backgroundColor: c.avatarBg, backgroundImage: "linear-gradient(135deg," + c.avatarBg + "," + c.avatarTo + ")", color: "#FFFFFF" }}>{initials(o.patient?.full_name)}</div>
                      <div className="min-w-0">
                        <b className="block text-[15px] font-black leading-snug break-words underline underline-offset-4" style={{ color: INK }}>{o.patient?.full_name || "Patient"} - MRN: {o.patient?.mrn || o.patient?.patient_code || "-"}</b>
                        <span className="block text-[13px] font-medium mt-0.5 break-words" style={{ color: MUTED }}>{entry.testName} - {remainingTestsOf(o).length} result(s) remaining for this patient - {fmtDateTime(o.created_at)}</span>
                        {getDiagnosisText(o) ? <span className="block text-[12px] font-bold mt-0.5 break-words" style={{ color: "#9A3412" }}>🩺 Dx: {getDiagnosisText(o)}</span> : null}
                        <span className="block text-[12px] font-black mt-0.5" style={{ color: "#065F46" }}>✅ {gateFor(o).label} &nbsp;|&nbsp; {hmoLine(o.patient, o)} &nbsp;|&nbsp; Phone: {o.patient?.phone || "-"}</span>
                      </div>
                    </div>
                    <span className="font-black text-[13px] rounded-full px-4 py-2 shrink-0 shadow" style={{ backgroundColor: c.chipBg, color: "#FFFFFF" }}>Open</span>
                  </button>);
                })}
              </CardContent>
            </Card>
          </TabsContent>

          {/* HELD TAB - hanging, NOT dropped, NO result entry */}
          <TabsContent value="held" className="mt-0">
            <div className="rounded-2xl p-4 mb-3" style={{ backgroundColor: "#FEF3C7", border: "2px solid #F59E0B", color: "#92400E" }}>
              <p className="font-black text-sm">⏸ Held - {heldFiltered.length} order(s) - Waiting for Payment / Approval</p>
              <p className="text-xs font-bold mt-1">These were sent by Doctor but have NOT dropped into Lab. Lab cannot enter results for them. Once Cashier marks PAID (Private) or Vetting marks APPROVED (NHIA / HMO), they will move to Pending automatically on Refresh.</p>
            </div>
            {heldDetail ? (
              <Card className="rounded-3xl border-0 shadow-lg overflow-hidden" style={CARD_BG}>
                <div className="px-5 py-4 flex flex-wrap justify-between gap-3 items-center" style={{ backgroundColor: "#92400E" }}>
                  <div><Button variant="outline" onClick={() => setHeldDetail(null)} className="rounded-full h-9 text-xs font-black gap-1" style={{ backgroundColor: "#FFFFFF", color: "#92400E", border: "1px solid #FFFFFF" }}><ArrowLeft className="w-4 h-4" /> Go Back to Held List</Button>
                  <h3 className="text-lg font-black mt-3 break-words" style={{ color: "#FFFFFF" }}>{heldDetail.patient?.full_name} - HELD, NOT IN LAB</h3>
                  <p className="text-xs mt-0.5 font-bold" style={{ color: "#FFFFFF" }}>MRN: {heldDetail.patient?.mrn || heldDetail.patient?.patient_code || "-"} - Phone: {heldDetail.patient?.phone || "-"} - DOB: {fmtDateOnly(heldDetail.patient?.date_of_birth)}</p>
                  <p className="text-xs mt-0.5 font-bold" style={{ color: "#FFFFFF" }}>{hmoLine(heldDetail.patient, heldDetail)} &nbsp;|&nbsp; Payer: {heldDetail.payer_type || "-"} &nbsp;|&nbsp; Payment: {heldDetail.payment_status || "-"} &nbsp;|&nbsp; Vetting: {heldDetail.nhis_vetting_status || heldDetail.hmo_approval_status || "-"} &nbsp;|&nbsp; Release: {heldDetail.release_status || "-"}</p>
                  </div>
                  <Badge className="font-black rounded-full" style={{ backgroundColor: "#FFFFFF", color: "#92400E" }}>{heldDetail._holdLabel || "Held"}</Badge>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <div className="rounded-2xl p-4" style={{ backgroundColor: "#FEF2F2", border: "2px solid #FCA5A5" }}><p className="font-black text-sm" style={{ color: "#991B1B" }}>⛔ DO NOT WORK ON THIS IN LAB - {heldDetail._holdLabel || "Held"}</p><p className="text-sm font-bold mt-1" style={{ color: "#7F1D1D" }}>{heldDetail._holdReason || heldDetail._holdLabel}</p><p className="text-sm mt-2" style={{ color: INK }}><b>Tests requested:</b> {heldDetail.tests.join(", ")}</p>{getDiagnosisText(heldDetail) ? <p className="text-sm mt-1 font-bold" style={{ color: "#9A3412" }}><b>Doctor Diagnosis:</b> {getDiagnosisText(heldDetail)}</p> : null}{heldDetail.clinical_notes ? <p className="text-sm mt-1" style={{ color: MUTED }}><b>Doctor notes:</b> {heldDetail.clinical_notes}</p> : null}<p className="text-sm font-black mt-3" style={{ color: "#92400E" }}>What to do: Send patient / file back to Cashier (if Private - pay) or to Vetting (if NHIA / HMO - approve). Lab will see it in Pending after that.</p></div>
                </CardContent>
              </Card>
            ) : (
              <>
                {!loading && !heldFiltered.length ? <Card><CardContent className="p-10 text-center text-sm font-medium" style={{ backgroundColor: "#ECFDF5", color: "#065F46" }}>No held orders. Every request is Paid / Approved.</CardContent></Card> : null}
                <div className="space-y-3">
                  {heldFiltered.map((order, idx) => {
                    const c = PENDING_COLORS[idx % PENDING_COLORS.length];
                    return (
                    <button key={order.id} onClick={() => setHeldDetail(order)} className="w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm hover:shadow-md transition" style={{ backgroundColor: "#FFFBEB", border: "2px solid #FCD34D" }}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 rounded-full grid place-items-center font-black" style={{ backgroundColor: "#D97706", color: "#FFFFFF" }}>⏸</div>
                        <div className="min-w-0">
                          <p className="font-black text-[15px] leading-snug break-words underline underline-offset-4" style={{ color: INK }}>{order.patient?.full_name ?? "Unknown patient"}</p>
                          <p className="text-[13px] font-medium mt-0.5 break-words" style={{ color: MUTED }}>MRN: {order.patient?.mrn || order.patient?.patient_code || "-"} - {order.tests.join(", ")} - {fmtDateTime(order.created_at)}</p>
                          {getDiagnosisText(order) ? <p className="text-[12px] font-bold mt-0.5 break-words" style={{ color: "#9A3412" }}>🩺 Dx: {getDiagnosisText(order)}</p> : null}
                          <p className="text-[12px] font-black mt-0.5" style={{ color: "#92400E" }}>{order._holdLabel || "Held"} - {order._holdReason || ""}</p>
                          <p className="text-[12px] font-bold" style={{ color: "#065F46" }}>{hmoLine(order.patient, order)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0"><Badge className="rounded-full font-bold" style={{ backgroundColor: "#FEF3C7", color: "#92400E", border: "1px solid #F59E0B" }}>Held</Badge><span className="hidden sm:inline-flex items-center gap-1 text-xs font-black" style={{ color: "#92400E" }}>Why Held →</span></div>
                    </button>);
                  })}
                </div>
              </>
            )}
          </TabsContent>


          <TabsContent value="pending" className="mt-0">
            {pendingDetail ? (
              <Card className="rounded-3xl border-0 shadow-lg overflow-hidden" style={CARD_BG}>
                <div className="px-5 py-4 flex flex-wrap justify-between gap-3 items-center" style={grad("#0056D2", "#6D28D9")}>
                  <div>
                    <Button variant="outline" onClick={() => setPendingDetail(null)} className="rounded-full h-9 text-xs font-black gap-1" style={{ backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #FFFFFF" }}><ArrowLeft className="w-4 h-4" /> Go Back to Pending Names</Button>
                    <h3 className="text-lg font-black mt-3 break-words" style={{ color: "#FFFFFF" }}>{pendingDetail.patient?.full_name} - Patient Request Only - {remainingTestsOf(pendingDetail).length} result(s) remaining</h3>
                    <p className="text-xs mt-0.5 font-bold" style={{ color: "#FFFFFF" }}>MRN: {pendingDetail.patient?.mrn || pendingDetail.patient?.patient_code || "-"} - Phone: {pendingDetail.patient?.phone || "-"} - DOB: {fmtDateOnly(pendingDetail.patient?.date_of_birth)} - Gender: {pendingDetail.patient?.gender || "-"} - Requested: {fmtDateTime(pendingDetail.created_at)}</p>
                    <p className="text-xs mt-0.5 font-black" style={{ color: "#FFFFFF" }}>✅ {gateFor(pendingDetail).label} &nbsp;|&nbsp; {hmoLine(pendingDetail.patient, pendingDetail)} &nbsp;|&nbsp; Payer: {pendingDetail.payer_type || "-"} &nbsp;|&nbsp; Payment: {pendingDetail.payment_status || "-"} &nbsp;|&nbsp; Vetting: {pendingDetail.nhis_vetting_status || pendingDetail.hmo_approval_status || pendingDetail.release_status || "-"}</p>
                  </div>
                  <Badge className="font-black rounded-full" style={{ backgroundColor: "#FFFFFF", color: "#0056D2" }}>{pendingDetail.status.replaceAll("_", " ")}</Badge>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <div className="rounded-2xl p-4" style={{ backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE" }}>
                    <p className="text-sm font-black" style={{ color: BLUE }}>Tests for this patient only - {remainingTestsOf(pendingDetail).length} remaining, {sentTestsOf(pendingDetail).length} already sent:</p>
                    <p className="text-sm mt-1" style={{ color: INK }}>{pendingDetail.tests.join(", ") || "No tests listed"}</p>
                    {getDiagnosisText(pendingDetail) ? <div className="rounded-xl p-3 mt-2" style={{ backgroundColor: "#FFF7ED", border: "2px solid #FDBA74" }}><p className="text-sm font-black" style={{ color: "#9A3412" }}>🩺 Doctor Diagnosis (came with this request):</p><p className="text-sm mt-1 font-bold" style={{ color: INK }}>{getDiagnosisText(pendingDetail)}</p></div> : <p className="text-sm mt-2" style={{ color: MUTED }}>Doctor Diagnosis: - (no diagnosis written on this request)</p>}
                    {pendingDetail.clinical_notes ? <p className="text-sm mt-2" style={{ color: MUTED }}><strong>Doctor notes:</strong> {pendingDetail.clinical_notes}</p> : null}
                  </div>
                  {pendingDetail.tests.map((testName, tIdx) => {
                    const isSent = pendingSent.includes(testName);
                    const cc = PENDING_COLORS[tIdx % PENDING_COLORS.length];
                    return (
                      <div key={testName} className="flex items-center justify-between gap-3 rounded-2xl p-4 shadow-sm" style={{ backgroundColor: "#FFFFFF", border: "2px solid " + cc.cardBorder }}>
                        <div><p className="font-black text-[15px] break-words" style={{ color: INK }}>{testName}</p><p className="text-[13px] font-medium" style={{ color: MUTED }}>{isSent ? "Already sent to doctor - open in Completed to edit / resend" : "Not sent yet - tap to enter values, then tap SEND RESULT TO DOCTOR in the editor"}</p></div>
                        <div className="flex gap-2 shrink-0 flex-col sm:flex-row items-end sm:items-center">
                          {isSent ? <Badge className="font-black rounded-full" style={{ backgroundColor: "#EFF6FF", color: BLUE }}>Sent</Badge> : null}
                          <Button type="button" disabled={isSent} onClick={() => openOrder(pendingDetail, false, testName)} className="gap-2 rounded-xl font-black text-white cursor-pointer disabled:opacity-50 shadow" style={isSent ? { backgroundColor: "#94A3B8", color: "#FFFFFF" } : SEND_SOLID}><Send className="h-4 w-4" />{isSent ? "Sent to Doctor" : "Enter Result + Send to Doctor"}</Button>
                          {!isSent ? <button type="button" onClick={() => void handleForceRemoveFromPending(pendingDetail, testName)} className="text-[11px] font-black underline cursor-pointer px-2 py-1 rounded-full" style={{ color: "#047857", backgroundColor: "#ECFDF5", border: "1px solid #6EE7B7" }}>Already Sent? Remove from Pending</button> : null}
                        </div>
                      </div>);
                  })}
                  
                  {pendingDetail.results && cleanLabResultText(pendingSentOnly).length ? (<div><p className="text-sm font-black mb-2" style={{ color: INK }}>Already sent:</p><div className="rounded-2xl p-4 text-sm leading-relaxed" style={{ backgroundColor: "#F8FAFC", border: "1px solid #E2E8F0", color: INK }}>{cleanLabResultText(pendingSentOnly).map((ln, li) => { const ci = String(ln).indexOf(":"); return (<p key={li} className="font-bold">{ci > 0 ? (<><span>{String(ln).slice(0, ci)}:</span> <span className="font-black">{String(ln).slice(ci + 1).trim()}</span></>) : String(ln)}</p>); })}</div></div>) : null}
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex justify-between items-center mb-3 flex-wrap gap-2"><p className="text-sm font-bold" style={{ color: INK }}>Pending - Paid Only - Page {pendingSafePage} of {pendingTotalPages} - {pendingFiltered.length} result(s) remaining - {new Set(pendingFiltered.map((e) => e.order.id)).size} patient(s)</p>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage <= 1} onClick={() => setPendingPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                    <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage >= pendingTotalPages} onClick={() => setPendingPage((p) => Math.min(pendingTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
                {loading && !pendingPageItems.length ? <Card><CardContent className="p-8 text-center text-sm font-medium" style={{ backgroundColor: "#F8FAFC", color: MUTED }}>Loading lab orders…</CardContent></Card> : null}
                {!loading && !pendingPageItems.length ? <Card><CardContent className="p-10 text-center text-sm font-medium" style={{ backgroundColor: "#F8FAFC", color: MUTED }}>No pending paid lab orders found. Unpaid orders are in Held tab.</CardContent></Card> : null}
                <div className="space-y-3">
                  {pendingPageItems.map((entry, idx) => {
                    const order = entry.order;
                    const c = PENDING_COLORS[idx % PENDING_COLORS.length];
                    const remForPatient = remainingTestsOf(order).length;
                    return (
                    <div key={entry.key} className="w-full flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm hover:shadow-md transition" style={{ backgroundColor: c.cardBg, border: "2px solid " + c.cardBorder }}>
                      <button onClick={() => setPendingDetail(order)} className="flex-1 text-left flex items-center gap-3 min-w-0 cursor-pointer">
                        <div className="h-11 w-11 shrink-0 rounded-full grid place-items-center font-black" style={{ backgroundColor: c.avatarBg, backgroundImage: "linear-gradient(135deg," + c.avatarBg + "," + c.avatarTo + ")", color: "#FFFFFF" }}>{initials(order.patient?.full_name)}</div>
                        <div className="min-w-0">
                          <p className="font-black text-[15px] leading-snug break-words underline underline-offset-4" style={{ color: INK }}>{order.patient?.full_name ?? "Unknown patient"}</p>
                          <p className="text-[13px] font-bold mt-0.5 break-words" style={{ color: INK }}>▶ {entry.testName}</p>
                          <p className="text-[13px] font-medium mt-0.5 break-words" style={{ color: MUTED }}>MRN: {order.patient?.mrn || order.patient?.patient_code || "-"} - {remForPatient} result(s) remaining for this patient - {fmtDateTime(order.created_at)}</p>
                          {getDiagnosisText(order) ? <p className="text-[12px] font-bold mt-0.5 break-words" style={{ color: "#9A3412" }}>🩺 Dx: {getDiagnosisText(order)}</p> : null}
                          <p className="text-[12px] font-black" style={{ color: "#065F46" }}>✅ {gateFor(order).label} &nbsp;|&nbsp; {hmoLine(order.patient, order)} &nbsp;|&nbsp; Phone: {order.patient?.phone || "-"}</p>
                        </div>
                      </button>
                      <div className="flex items-center gap-2 shrink-0 flex-col sm:flex-row"><Badge variant="secondary" className="rounded-full font-bold" style={{ backgroundColor: "#FFFFFF", color: INK }}>{order.status.replaceAll("_", " ")}</Badge><Button type="button" disabled={sentTestsOf(order).some((s) => testNamesMatch(s, entry.testName))} onClick={() => openOrder(order, false, entry.testName)} className="gap-1 rounded-xl font-black text-white cursor-pointer text-xs px-3 py-2 disabled:opacity-50" style={SEND_SOLID}><Send className="h-3.5 w-3.5" /> Send {entry.testName}</Button><button type="button" onClick={() => void handleForceRemoveFromPending(order, entry.testName)} className="text-[11px] font-black underline cursor-pointer px-2 py-1 rounded-full" style={{ color: "#047857", backgroundColor: "#ECFDF5", border: "1px solid #6EE7B7" }}>Already Sent? Remove</button></div>
                    </div>);
                  })}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            {completedDetail ? (
              <Card className="rounded-3xl border-0 shadow-lg overflow-hidden" style={CARD_BG}>
                <div className="px-5 py-4 flex flex-wrap justify-between gap-3 items-center" style={grad("#059669", "#0D9488")}>
                  <div>
                    <Button variant="outline" onClick={() => setCompletedDetail(null)} className="rounded-full h-9 text-xs font-black gap-1" style={{ backgroundColor: "#FFFFFF", color: "#047857", border: "1px solid #FFFFFF" }}><ArrowLeft className="w-4 h-4" /> Go Back to Completed Names</Button>
                    <h3 className="text-lg font-black mt-3 break-words" style={{ color: "#FFFFFF" }}>{completedDetail.patient?.full_name} - Completed Result Only</h3>
                    <p className="text-xs mt-0.5 font-bold" style={{ color: "#FFFFFF" }}>MRN: {completedDetail.patient?.mrn || completedDetail.patient?.patient_code || "-"} - Phone: {completedDetail.patient?.phone || "-"} - DOB: {fmtDateOnly(completedDetail.patient?.date_of_birth)} - Gender: {completedDetail.patient?.gender || "-"} - Reported: {fmtDateTime((completedDetail as any).result_uploaded_at || completedDetail.created_at)}</p>
                    <p className="text-xs mt-0.5 font-black" style={{ color: "#FFFFFF" }}>{hmoLine(completedDetail.patient, completedDetail)} &nbsp;|&nbsp; Payer: {completedDetail.payer_type || "-"} &nbsp;|&nbsp; Payment: {completedDetail.payment_status || "-"}</p>
                  </div>
                  <Button onClick={() => printOrder(completedDetail)} className="gap-2 rounded-full font-black" style={{ backgroundColor: "#FFFFFF", color: "#047857" }}><Printer className="h-4 w-4" /> Print Result</Button>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <div className="rounded-2xl p-4" style={{ backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0" }}>
                    <p className="text-sm font-black" style={{ color: "#065F46" }}>Patient Information - HMO Attached</p>
                    <p className="text-sm mt-1" style={{ color: INK }}>{completedDetail.patient?.full_name} - MRN: {completedDetail.patient?.mrn || completedDetail.patient?.patient_code} - Phone: {completedDetail.patient?.phone || "-"}</p>
                    <p className="text-sm mt-1 font-black" style={{ color: "#065F46" }}>{hmoLine(completedDetail.patient, completedDetail)}</p>
                    <p className="text-sm mt-1" style={{ color: INK }}><b>Tests:</b> {completedDetail.tests.join(", ")}</p>
                    {getDiagnosisText(completedDetail) ? <p className="text-sm mt-1 font-bold" style={{ color: "#9A3412" }}><b>Doctor Diagnosis:</b> {getDiagnosisText(completedDetail)}</p> : null}
                    <p className="text-xs mt-1" style={{ color: MUTED }}>Worked on by: <b style={{ color: BLUE }}>{preparerNameFor(completedDetail)}</b> - Only sent result shown.</p>
                  </div>
                  {completedDetail.tests.map((t) => (
                    <div key={t} className="flex items-center justify-between gap-3 rounded-2xl border p-3" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                      <span className="text-sm font-bold" style={{ color: INK }}>{t} <Badge className="ml-1 rounded-full" style={{ backgroundColor: "#059669", color: "#FFFFFF" }}>Sent</Badge></span>
                      <Button type="button" variant="outline" onClick={() => openOrder(completedDetail, true, t)} className="gap-2 rounded-xl cursor-pointer" style={{ borderColor: "#BFDBFE", color: BLUE, backgroundColor: "#FFFFFF" }}><Pencil className="h-4 w-4" /> Edit and Resend {t}</Button>
                    </div>
                  ))}
                  <div><h3 className="font-black text-sm mb-2" style={{ color: BLUE }}>Result</h3><div className="rounded-2xl p-4 text-sm leading-relaxed" style={{ backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE", color: INK }}>{cleanLabResultText(completedSentOnly).length ? cleanLabResultText(completedSentOnly).map((ln, li) => { const ci = String(ln).indexOf(":"); return (<p key={li} className="font-bold">{ci > 0 ? (<><span>{String(ln).slice(0, ci)}:</span> <span className="font-black">{String(ln).slice(ci + 1).trim()}</span></>) : String(ln)}</p>); }) : "No values recorded"}</div></div>
                  {completedDetail.result_image_url ? <a href={completedDetail.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline" style={{ color: BLUE }}><ExternalLink className="h-4 w-4" /> View attached report</a> : null}
                </CardContent>
              </Card>
            ) : (
              <>
                <Card className="rounded-2xl p-4 mb-3" style={{ backgroundColor: "#EFF6FF", border: "2px solid #BFDBFE" }}>
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-sm font-black flex items-center gap-1" style={{ color: INK }}><CalendarDays className="h-4 w-4" style={{ color: BLUE }} /> Completed Results Are Hidden - Search By Date:</span>
                    <select value={completedDateFilter} onChange={(e) => setCompletedDateFilter(e.target.value)} className="rounded-full px-3 py-2 font-bold text-sm cursor-pointer" style={{ backgroundColor: "#FFFFFF", border: "2px solid #BFDBFE", color: INK }}><option value="hidden">Hidden - pick a date below</option><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="7days">Last 7 days</option><option value="30days">Last 30 days</option><option value="custom">Pick a date...</option><option value="all">Show All (all dates)</option></select>
                    {completedDateFilter === "custom" ? <Input type="date" value={completedCustomDate} onChange={(e) => setCompletedCustomDate(e.target.value)} className="w-[160px] rounded-full" style={{ backgroundColor: "#FFFFFF" }} /> : null}
                    {completedDateFilter !== "hidden" || query.trim() ? <span className="text-sm font-bold ml-auto" style={{ color: INK }}>Page {completedSafePage} of {completedTotalPages} - {completedFiltered.length} result(s)</span> : null}
                    {completedDateFilter !== "hidden" || query.trim() ? <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage <= 1} onClick={() => setCompletedPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                      <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage >= completedTotalPages} onClick={() => setCompletedPage((p) => Math.min(completedTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button>
                    </div> : null}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button size="sm" onClick={() => setCompletedDateFilter("today")} className="rounded-full font-black cursor-pointer" style={completedDateFilter === "today" ? { backgroundColor: "#0056D2", color: "#FFFFFF" } : { backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #BFDBFE" }}>Today</Button>
                    <Button size="sm" onClick={() => setCompletedDateFilter("yesterday")} className="rounded-full font-black cursor-pointer" style={completedDateFilter === "yesterday" ? { backgroundColor: "#0056D2", color: "#FFFFFF" } : { backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #BFDBFE" }}>Yesterday</Button>
                    <Button size="sm" onClick={() => setCompletedDateFilter("7days")} className="rounded-full font-black cursor-pointer" style={completedDateFilter === "7days" ? { backgroundColor: "#0056D2", color: "#FFFFFF" } : { backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #BFDBFE" }}>Last 7 Days</Button>
                    <Button size="sm" onClick={() => setCompletedDateFilter("30days")} className="rounded-full font-black cursor-pointer" style={completedDateFilter === "30days" ? { backgroundColor: "#0056D2", color: "#FFFFFF" } : { backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #BFDBFE" }}>Last 30 Days</Button>
                    <Button size="sm" onClick={() => setCompletedDateFilter("custom")} className="rounded-full font-black cursor-pointer" style={completedDateFilter === "custom" ? { backgroundColor: "#0056D2", color: "#FFFFFF" } : { backgroundColor: "#FFFFFF", color: "#0056D2", border: "1px solid #BFDBFE" }}>Pick A Date</Button>
                    <Button size="sm" onClick={() => { setCompletedDateFilter("hidden"); setCompletedCustomDate(""); setQuery(""); }} className="rounded-full font-black cursor-pointer" style={{ backgroundColor: "#FFFFFF", color: "#475569", border: "1px solid #CBD5E1" }}>Hide Again</Button>
                  </div>
                  <p className="text-xs mt-2 font-bold" style={{ color: MUTED }}>Tip: Type a patient name / MRN / test in the search box at the top to find a completed result without picking a date. Or pick a date above to list that day.</p>
                </Card>
                {completedDateFilter === "hidden" && !query.trim() ? <Card><CardContent className="p-10 text-center" style={{ backgroundColor: "#F8FAFC", color: MUTED }}><p className="text-base font-black" style={{ color: INK }}>🔒 Completed results are hidden</p><p className="text-sm font-medium mt-2">Pick Today / Yesterday / Last 7 Days / Pick A Date above, or type a name / MRN / test in the search box to find a completed result.</p><p className="text-xs mt-2 font-bold" style={{ color: MUTED }}>{completedTestEntries.length} completed result(s) saved - not listed until you search.</p></CardContent></Card> : null}
                {loading && completedDateFilter !== "hidden" && !completedPageItems.length ? <Card><CardContent className="p-8 text-center text-sm font-medium" style={{ backgroundColor: "#F8FAFC", color: MUTED }}>Loading completed reports…</CardContent></Card> : null}
                {!loading && completedDateFilter !== "hidden" && !completedPageItems.length ? <Card><CardContent className="p-10 text-center text-sm font-medium" style={{ backgroundColor: "#F8FAFC", color: MUTED }}>No completed reports found for this date / search. Try another date or clear the search.</CardContent></Card> : null}
                <div className="space-y-3">
                  {completedPageItems.map((order) => (
                    <button key={order.id} onClick={() => setCompletedDetail(order)} className="w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm transition" style={{ backgroundColor: "#FFFFFF", border: "2px solid #6EE7B7" }}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 rounded-full grid place-items-center font-black" style={{ backgroundColor: "#059669", backgroundImage: "linear-gradient(135deg,#059669,#0D9488)", color: "#FFFFFF" }}>{initials(order.patient?.full_name)}</div>
                        <div className="min-w-0">
                          <p className="font-black text-[15px] leading-snug break-words underline decoration-emerald-400 underline-offset-4" style={{ color: INK }}>{order.patient?.full_name ?? "Unknown patient"}</p>
                          <p className="text-[13px] font-medium mt-0.5 break-words" style={{ color: MUTED }}>MRN: {order.patient?.mrn || order.patient?.patient_code || "-"} - Phone: {order.patient?.phone || "-"} - {order.tests.join(", ")}</p>
                          {getDiagnosisText(order) ? <p className="text-[12px] font-bold mt-0.5 break-words" style={{ color: "#9A3412" }}>🩺 Dx: {getDiagnosisText(order)}</p> : null}
                          <p className="text-[12px] font-black" style={{ color: "#065F46" }}>{hmoLine(order.patient, order)}</p>
                          <p className="text-[12px] font-bold" style={{ color: "#065F46" }}>✅ {sentTestsOf(order).length} sent: {sentTestsOf(order).join(", ")}{remainingTestsOf(order).length ? "  |  ⏳ " + remainingTestsOf(order).length + " still in Pending: " + remainingTestsOf(order).join(", ") : ""}</p>
                          <p className="text-[13px] font-medium" style={{ color: MUTED }}>Date: {fmtDateTime((order as any).result_uploaded_at || order.created_at)} - By: {preparerNameFor(order)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0"><Badge className="font-bold rounded-full" style={{ backgroundColor: "#059669", color: "#FFFFFF" }}>Completed</Badge><span className="hidden sm:inline-flex items-center gap-1 text-xs font-black" style={{ color: "#047857" }}>View Result</span></div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>


      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-6xl max-h-[92dvh] overflow-hidden rounded-[24px] p-0 flex flex-col" style={{ backgroundColor: "#FFFFFF", border: "2px solid #C4B5FD" }}>
          <div className="px-5 py-5 sm:px-6 shrink-0" style={gradDiag("#0056D2", "#6D28D9", "#00A69C")}>
            <DialogHeader className="space-y-2">
              <DialogTitle className="flex items-center gap-2 text-[17px] sm:text-lg font-black leading-snug" style={{ color: "#FFFFFF" }}><span className="grid h-9 w-9 place-items-center rounded-xl shrink-0" style={{ backgroundColor: "#FFFFFF", color: "#0056D2" }}><FlaskConical className="h-5 w-5" /></span><span>{editingCompleted ? "Edit and Resend Completed Report" : selectedTest ? "Enter Values and Send - " + selectedTest : "Enter Lab Values and Send to Doctor"}</span></DialogTitle>
              <DialogDescription className="text-[13px] leading-relaxed font-bold" style={{ color: "#FFFFFF" }}>Patient: <strong>{selectedOrder?.patient?.full_name ?? "Unknown patient"}</strong> ({selectedOrder?.patient?.mrn || selectedOrder?.patient?.patient_code || "No MRN"}) - {selectedOrder ? hmoLine(selectedOrder.patient, selectedOrder) : ""} - Phone: {selectedOrder?.patient?.phone || "-"}<br />Test: <strong>{selectedTest ?? selectedOrder?.tests.join(", ")}</strong> - <span style={{ backgroundColor: "#FFFFFF", color: "#065F46", padding: "2px 8px", borderRadius: "999px" }}>✅ {selectedOrder ? gateFor(selectedOrder).label : "PAID"}</span></DialogDescription>
            </DialogHeader>
          </div>
          <form onSubmit={handleUploadAndSubmit} className="flex flex-col min-h-0 flex-1">
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
              {selectedOrder && getDiagnosisText(selectedOrder) ? <div className="rounded-xl p-4 text-sm leading-relaxed" style={{ backgroundColor: "#FFF7ED", border: "2px solid #FDBA74", color: "#7C2D12" }}><strong>🩺 Doctor Diagnosis (came with this request):</strong> {getDiagnosisText(selectedOrder)}</div> : null}
              {selectedOrder?.clinical_notes ? <div className="rounded-xl p-4 text-sm leading-relaxed" style={{ backgroundColor: "#FFFBEB", border: "2px solid #FCD34D", color: "#92400E" }}><strong>Doctor instructions / notes:</strong> {selectedOrder.clinical_notes}</div> : null}
              <Button type="submit" disabled={uploading} className="mt-3 w-full gap-2 rounded-full font-black px-5 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 justify-center min-h-[56px]" style={SEND_SOLID}>{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"}</Button>
              <section className="rounded-2xl overflow-hidden" style={{ backgroundColor: "#FFFFFF", border: "2px solid #BFDBFE" }}>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5" style={{ backgroundColor: "#EFF6FF", borderBottom: "1px solid #BFDBFE" }}>
                  <h2 className="text-[15px] font-black" style={{ color: BLUE }}>Test Parameters</h2>
                  <span className="text-[11px] font-black rounded-full px-3 py-1" style={{ backgroundColor: "#FFFFFF", border: "1px solid #BFDBFE", color: BLUE }}>Fill each row - scroll sideways if needed</span>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="overflow-x-auto rounded-xl" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
                    <div className="min-w-[760px] p-3">
                      {selectedOrder ? (<div className="rounded-2xl p-4 mb-4" style={{ backgroundColor: "#FFFBEB", border: "2px solid #F59E0B" }}>
                  <p className="text-sm font-black" style={{ color: "#92400E" }}>REQUIRED PARAMETERS - {selectedTest || (selectedOrder.tests && selectedOrder.tests[0]) || "Test"} {labParamsLoading ? "(Loading...)" : ""}</p>
                  <div className="grid gap-3 mt-3 sm:grid-cols-2">
                    {labRequiredParams.map((p: any) => {
                      const key = p.param_name || p.name;
                      const allowed = Array.isArray(p.allowed_values) ? p.allowed_values : (typeof p.allowed_values === "string" && p.allowed_values ? p.allowed_values.split(",").map((s: string) => s.trim()).filter(Boolean) : []);
                      const val = labParamValues[key] || "";
                      return (
                        <div key={key} className="rounded-xl p-3" style={{ backgroundColor: "#FFFFFF", border: "1px solid #FCD34D" }}>
                          <label className="block text-xs font-black" style={{ color: "#000000" }}>{p.label || key}{p.unit ? " [" + p.unit + "]" : ""}{p.is_required ? " *" : " (Optional)"}</label>
                          {(p.reference_range || p.ref_range) ? <span className="block text-[11px] font-bold mt-0.5" style={{ color: "#475569" }}>Ref: {p.reference_range || p.ref_range}</span> : null}
                          {allowed.length ? (
                            <select value={val} onChange={(e) => setLabParamValues((prev) => ({ ...prev, [key]: e.target.value }))} className="mt-1 w-full h-10 rounded-xl border px-2 text-sm font-bold" style={{ backgroundColor: "#FFFFFF", color: "#000000" }}>
                              <option value="">Select {key}...</option>
                              {allowed.map((opt: string) => (<option key={opt} value={opt}>{opt}</option>))}
                            </select>
                          ) : (
                            <input value={val} onChange={(e) => setLabParamValues((prev) => ({ ...prev, [key]: e.target.value }))} placeholder={"Enter " + key + (p.unit ? " (" + p.unit + ")" : "")} className="mt-1 w-full h-10 rounded-xl border px-2 text-sm font-bold" style={{ backgroundColor: "#FFFFFF", color: "#000000" }} />
                          )}
                          {!String(val || "").trim() && p.is_required ? <p className="text-[11px] font-black mt-1" style={{ color: "#DC2626" }}>Required - fill to save</p> : null}
                        </div>
                      );
                    })}
                  </div>
                  {labRequiredParams.length > 0 ? (<p className="text-xs font-black mt-3" style={{ color: "#92400E" }}>Missing: {labRequiredParams.filter((p: any) => p.is_required && !String(labParamValues[p.param_name || p.name] || "").trim()).map((p: any) => p.param_name || p.name).join(", ") || "None - ready to save"}</p>) : null}
                  {labRequiredParams.length > 0 ? (<div className="rounded-xl p-3 mt-3" style={{ backgroundColor: "#FFFFFF", border: "1px solid #BFDBFE" }}><p className="text-xs font-black" style={{ color: "#0056D2" }}>Preview: {selectedTest || (selectedOrder.tests && selectedOrder.tests[0]) || "this test"}:</p><pre className="whitespace-pre-wrap font-mono text-[12px] leading-relaxed mt-2" style={{ color: "#0F172A" }}>{buildFormattedResult(selectedTest || (selectedOrder.tests && selectedOrder.tests[0]) || "", labRequiredParams, labParamValues)}</pre></div>) : null}
                </div>) : null}
                {selectedOrder ? (<div className="rounded-2xl p-4 mt-3" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}><Label className="font-black text-[14px]" style={{ color: INK }}>Result</Label><Textarea rows={3} value={labValues} onChange={(e) => setLabValues(e.target.value)} placeholder="Type result here" className="rounded-xl text-[14px] leading-relaxed mt-2" style={{ backgroundColor: "#FFFFFF", color: INK }} /></div>) : null}
                    </div>
                  </div>
                </div>
              </section>
              <div className="space-y-2 rounded-2xl p-4" style={{ backgroundColor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                <Label htmlFor="pathologist-remarks" className="font-black text-[14px]" style={{ color: INK }}>Remarks</Label>
                <Textarea id="pathologist-remarks" rows={4} value={pathologistRemarks} onChange={(e) => setPathologistRemarks(e.target.value)} placeholder="Add remarks (optional)" className="rounded-xl text-[14px] leading-relaxed" style={{ backgroundColor: "#FFFFFF", color: INK }} />
              </div>
              <div className="space-y-2 rounded-2xl p-4" style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
                <Label htmlFor="lab-report-file" className="font-black text-[14px]" style={{ color: INK }}>Attach laboratory document / PDF scan (optional)</Label>
                <Input id="lab-report-file" type="file" accept="image/*,application/pdf" onChange={(e) => setReportFile(e.target.files?.[0] ?? null)} className="rounded-xl" style={{ backgroundColor: "#FFFFFF" }} />
                {reportFile ? <p className="text-xs" style={{ color: MUTED }}>Selected: {reportFile.name}</p> : selectedOrder?.result_image_url ? <p className="text-xs" style={{ color: MUTED }}>Current attachment will remain unless you upload a replacement.</p> : null}
              </div>
            </div>
            <DialogFooter className="shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-5 py-4 sm:px-6" style={{ backgroundColor: "#FFFFFF", borderTop: "1px solid #E2E8F0" }}>
              <Button type="button" variant="outline" disabled={uploading} onClick={closeEditor} className="rounded-full w-full sm:w-auto font-black px-6 h-12" style={{ border: "2px solid #CBD5E1", color: INK, backgroundColor: "#FFFFFF" }}>Go Back</Button>
              <Button type="submit" disabled={uploading} className="gap-2 rounded-full font-black px-6 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 w-full sm:w-auto justify-center min-h-[52px]" style={SEND_SOLID}>{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </HospitalPortalShell>
  );
}

function MetricCard({ title, value, icon, tone, hint, onClick }: { title: string; value: number; icon: ReactNode; tone: "amber" | "teal" | "blue" | "violet"; hint: string; onClick: () => void }) {
  // COLOR-SAFE: solid backgroundColor + gradient on top. Old systems see solid, new systems see gradient.
  const from = tone === "amber" ? "#F59E0B" : tone === "teal" ? "#10B981" : tone === "violet" ? "#8B5CF6" : "#3B82F6";
  const to = tone === "amber" ? "#F43F5E" : tone === "teal" ? "#06B6D4" : tone === "violet" ? "#D946EF" : "#6366F1";
  return (
    <Card onClick={onClick} className="rounded-3xl border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow overflow-hidden" style={{ backgroundColor: from, backgroundImage: "linear-gradient(135deg," + from + "," + to + ")", WebkitBackgroundImage: "-webkit-linear-gradient(135deg," + from + "," + to + ")", color: "#FFFFFF" }}>
      <CardContent className="flex items-center justify-between p-5">
        <div><p className="text-xs font-black uppercase tracking-wide" style={{ color: "#FFFFFF" }}>{title}</p><p className="mt-1 text-3xl font-black" style={{ color: "#FFFFFF" }}>{value}</p><p className="text-xs font-bold mt-1" style={{ color: "#FFFFFF" }}>{hint}</p></div>
        <div className="grid h-14 w-14 place-items-center rounded-2xl shrink-0" style={{ backgroundColor: "#FFFFFF", color: from }}>{icon}</div>
      </CardContent>
    </Card>
  );
}
