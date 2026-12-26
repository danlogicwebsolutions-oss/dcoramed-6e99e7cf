import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { En as ExternalLink, J as Search, K as Send, Kn as CircleAlert, Ln as Clock, S as TrendingUp, T as TestTubeDiagonal, Wt as LoaderCircle, Xn as ChevronLeft, Yn as ChevronRight, _t as Pencil, ar as CalendarDays, bn as FileCheck, ct as Printer, kr as ArrowLeft, mn as FlaskConical } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as StaffSessionBanner } from "./StaffSessionBanner-DieqB3ZQ.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as labReportError } from "./hospital-lab-report-CB3qJhmF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-lab-BoVkKamv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
var FALLBACK_LAB_PARAMS = {
	"malaria parasite": [
		{
			param_name: "Result",
			label: "Result",
			unit: "",
			allowed_values: ["Positive", "Negative"],
			is_required: true,
			display_order: 1,
			reference_range: "Negative"
		},
		{
			param_name: "Species",
			label: "Species",
			unit: "",
			allowed_values: [
				"P. falciparum",
				"P. vivax",
				"P. malariae",
				"P. ovale",
				"Mixed"
			],
			is_required: true,
			display_order: 2,
			reference_range: "-"
		},
		{
			param_name: "Parasite Count",
			label: "Parasite Count",
			unit: "parasites/uL",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "0"
		},
		{
			param_name: "Parasite Density",
			label: "Parasite Density",
			unit: "",
			allowed_values: [
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 4,
			reference_range: "-"
		}
	],
	"microfilaria": [
		{
			param_name: "Result",
			label: "Result",
			unit: "",
			allowed_values: ["Positive", "Negative"],
			is_required: true,
			display_order: 1,
			reference_range: "Negative"
		},
		{
			param_name: "Species",
			label: "Species",
			unit: "",
			allowed_values: [
				"W. bancrofti",
				"L. loa",
				"O. volvulus",
				"M. perstans",
				"Other"
			],
			is_required: true,
			display_order: 2,
			reference_range: "-"
		},
		{
			param_name: "Microfilaria Count",
			label: "Microfilaria Count",
			unit: "mf/mL",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "0"
		},
		{
			param_name: "Sample Type",
			label: "Sample Type",
			unit: "",
			allowed_values: [
				"Night Blood",
				"Day Blood",
				"Skin Snip"
			],
			is_required: true,
			display_order: 4,
			reference_range: "-"
		},
		{
			param_name: "Density",
			label: "Density",
			unit: "",
			allowed_values: [
				"+",
				"++",
				"+++"
			],
			is_required: false,
			display_order: 5,
			reference_range: "-"
		}
	],
	"full blood count": [
		{
			param_name: "WBC",
			label: "WBC (White Blood Cells)",
			unit: "x10^9/L",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "4.0 - 11.0"
		},
		{
			param_name: "RBC",
			label: "RBC (Red Blood Cells)",
			unit: "x10^12/L",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "4.5 - 5.5 (M) / 3.8 - 4.8 (F)"
		},
		{
			param_name: "Haemoglobin (Hb)",
			label: "Haemoglobin (Hb)",
			unit: "g/dL",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "12 - 16 (M) / 11 - 14 (F)"
		},
		{
			param_name: "PCV",
			label: "PCV / Haematocrit",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "36 - 48 (M) / 33 - 42 (F)"
		},
		{
			param_name: "MCV",
			label: "MCV",
			unit: "fL",
			allowed_values: [],
			is_required: true,
			display_order: 5,
			reference_range: "80 - 100"
		},
		{
			param_name: "MCH",
			label: "MCH",
			unit: "pg",
			allowed_values: [],
			is_required: true,
			display_order: 6,
			reference_range: "27 - 33"
		},
		{
			param_name: "MCHC",
			label: "MCHC",
			unit: "g/dL",
			allowed_values: [],
			is_required: true,
			display_order: 7,
			reference_range: "32 - 36"
		},
		{
			param_name: "Platelets",
			label: "Platelets",
			unit: "x10^9/L",
			allowed_values: [],
			is_required: true,
			display_order: 8,
			reference_range: "150 - 400"
		},
		{
			param_name: "Neutrophils",
			label: "Neutrophils",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 9,
			reference_range: "50 - 70%"
		},
		{
			param_name: "Lymphocytes",
			label: "Lymphocytes",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 10,
			reference_range: "20 - 45%"
		},
		{
			param_name: "Monocytes",
			label: "Monocytes",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 11,
			reference_range: "2 - 10%"
		},
		{
			param_name: "Eosinophils",
			label: "Eosinophils",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 12,
			reference_range: "1 - 6%"
		},
		{
			param_name: "Basophils",
			label: "Basophils",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 13,
			reference_range: "0 - 1%"
		},
		{
			param_name: "ESR",
			label: "ESR",
			unit: "mm/hr",
			allowed_values: [],
			is_required: false,
			display_order: 14,
			reference_range: "0 - 20"
		}
	],
	"pcv / haemoglobin": [
		{
			param_name: "PCV",
			label: "PCV",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "36 - 48 (M) / 33 - 42 (F)"
		},
		{
			param_name: "Haemoglobin (Hb)",
			label: "Haemoglobin (Hb)",
			unit: "g/dL",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "12 - 16 (M) / 11 - 14 (F)"
		},
		{
			param_name: "RBC",
			label: "RBC",
			unit: "x10^12/L",
			allowed_values: [],
			is_required: false,
			display_order: 3,
			reference_range: "4.5 - 5.5"
		}
	],
	"blood group & genotype": [
		{
			param_name: "ABO Blood Group",
			label: "ABO Blood Group",
			unit: "",
			allowed_values: [
				"A",
				"B",
				"O",
				"AB"
			],
			is_required: true,
			display_order: 1,
			reference_range: "-"
		},
		{
			param_name: "Rh (D)",
			label: "Rh (D)",
			unit: "",
			allowed_values: ["Positive (+)", "Negative (-)"],
			is_required: true,
			display_order: 2,
			reference_range: "-"
		},
		{
			param_name: "Full Blood Group",
			label: "Full Blood Group (e.g. O+)",
			unit: "",
			allowed_values: [
				"A+",
				"A-",
				"B+",
				"B-",
				"O+",
				"O-",
				"AB+",
				"AB-"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		},
		{
			param_name: "Genotype",
			label: "Genotype",
			unit: "",
			allowed_values: [
				"AA",
				"AS",
				"SS",
				"AC",
				"SC"
			],
			is_required: true,
			display_order: 4,
			reference_range: "-"
		}
	],
	"antenatal profile": [
		{
			param_name: "PCV",
			label: "PCV",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "33 - 42 (Pregnancy)"
		},
		{
			param_name: "Haemoglobin (Hb)",
			label: "Haemoglobin (Hb)",
			unit: "g/dL",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "11 - 14"
		},
		{
			param_name: "Blood Group",
			label: "Blood Group",
			unit: "",
			allowed_values: [
				"A+",
				"A-",
				"B+",
				"B-",
				"O+",
				"O-",
				"AB+",
				"AB-"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		},
		{
			param_name: "Genotype",
			label: "Genotype",
			unit: "",
			allowed_values: [
				"AA",
				"AS",
				"SS",
				"AC",
				"SC"
			],
			is_required: true,
			display_order: 4,
			reference_range: "-"
		},
		{
			param_name: "HIV",
			label: "HIV",
			unit: "",
			allowed_values: ["Reactive", "Non-Reactive"],
			is_required: true,
			display_order: 5,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "Hepatitis B (HBsAg)",
			label: "Hepatitis B (HBsAg)",
			unit: "",
			allowed_values: ["Reactive", "Non-Reactive"],
			is_required: true,
			display_order: 6,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "VDRL/Syphilis",
			label: "VDRL/Syphilis",
			unit: "",
			allowed_values: ["Reactive", "Non-Reactive"],
			is_required: true,
			display_order: 7,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "Urinalysis-Protein",
			label: "Urinalysis-Protein",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 8,
			reference_range: "Nil"
		},
		{
			param_name: "Urinalysis-Glucose",
			label: "Urinalysis-Glucose",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 9,
			reference_range: "Nil"
		}
	],
	"urinalysis": [
		{
			param_name: "Colour",
			label: "Colour",
			unit: "",
			allowed_values: [
				"Pale Yellow",
				"Yellow",
				"Amber",
				"Dark Yellow",
				"Red / Bloody",
				"Brown",
				"Colourless"
			],
			is_required: true,
			display_order: 1,
			reference_range: "Pale Yellow"
		},
		{
			param_name: "Appearance",
			label: "Appearance",
			unit: "",
			allowed_values: [
				"Clear",
				"Slightly Cloudy",
				"Cloudy",
				"Turbid"
			],
			is_required: true,
			display_order: 2,
			reference_range: "Clear"
		},
		{
			param_name: "pH",
			label: "pH",
			unit: "",
			allowed_values: [
				"5.0",
				"5.5",
				"6.0",
				"6.5",
				"7.0",
				"7.5",
				"8.0",
				"8.5"
			],
			is_required: true,
			display_order: 3,
			reference_range: "4.5 - 8.0"
		},
		{
			param_name: "Specific Gravity",
			label: "Specific Gravity",
			unit: "",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "1.005 - 1.030"
		},
		{
			param_name: "Protein",
			label: "Protein",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 5,
			reference_range: "Nil"
		},
		{
			param_name: "Glucose",
			label: "Glucose",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 6,
			reference_range: "Nil"
		},
		{
			param_name: "Ketones",
			label: "Ketones",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 7,
			reference_range: "Nil"
		},
		{
			param_name: "Blood",
			label: "Blood",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 8,
			reference_range: "Nil"
		},
		{
			param_name: "Bilirubin",
			label: "Bilirubin",
			unit: "",
			allowed_values: [
				"Nil",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 9,
			reference_range: "Nil"
		},
		{
			param_name: "Urobilinogen",
			label: "Urobilinogen",
			unit: "",
			allowed_values: [
				"Normal",
				"Increased",
				"Absent"
			],
			is_required: true,
			display_order: 10,
			reference_range: "Normal"
		},
		{
			param_name: "Nitrite",
			label: "Nitrite",
			unit: "",
			allowed_values: ["Negative", "Positive"],
			is_required: true,
			display_order: 11,
			reference_range: "Negative"
		},
		{
			param_name: "Leukocytes",
			label: "Leukocytes",
			unit: "",
			allowed_values: [
				"Negative",
				"Trace",
				"+",
				"++",
				"+++"
			],
			is_required: true,
			display_order: 12,
			reference_range: "Negative"
		},
		{
			param_name: "Pus Cells",
			label: "Pus Cells (Microscopy)",
			unit: "/HPF",
			allowed_values: [],
			is_required: false,
			display_order: 13,
			reference_range: "0 - 5 /HPF"
		},
		{
			param_name: "RBC (Microscopy)",
			label: "RBC (Microscopy)",
			unit: "/HPF",
			allowed_values: [],
			is_required: false,
			display_order: 14,
			reference_range: "0 - 3 /HPF"
		},
		{
			param_name: "Epithelial Cells",
			label: "Epithelial Cells",
			unit: "",
			allowed_values: [
				"Nil",
				"Few",
				"Moderate",
				"Many"
			],
			is_required: false,
			display_order: 15,
			reference_range: "Few"
		},
		{
			param_name: "Casts",
			label: "Casts",
			unit: "",
			allowed_values: [
				"Nil",
				"Hyaline",
				"Granular",
				"Cellular",
				"Waxy"
			],
			is_required: false,
			display_order: 16,
			reference_range: "Nil"
		},
		{
			param_name: "Crystals",
			label: "Crystals",
			unit: "",
			allowed_values: [
				"Nil",
				"Calcium Oxalate",
				"Uric Acid",
				"Triple Phosphate",
				"Other"
			],
			is_required: false,
			display_order: 17,
			reference_range: "Nil"
		},
		{
			param_name: "Bacteria",
			label: "Bacteria",
			unit: "",
			allowed_values: [
				"Nil",
				"Few",
				"Moderate",
				"Many"
			],
			is_required: false,
			display_order: 18,
			reference_range: "Nil"
		}
	],
	"widal test": [
		{
			param_name: "S. Typhi O",
			label: "S. Typhi O (Somatic)",
			unit: "titre",
			allowed_values: [
				"1:20",
				"1:40",
				"1:80",
				"1:160",
				"1:320",
				"1:640"
			],
			is_required: true,
			display_order: 1,
			reference_range: "< 1:80"
		},
		{
			param_name: "S. Typhi H",
			label: "S. Typhi H (Flagellar)",
			unit: "titre",
			allowed_values: [
				"1:20",
				"1:40",
				"1:80",
				"1:160",
				"1:320",
				"1:640"
			],
			is_required: true,
			display_order: 2,
			reference_range: "< 1:80"
		},
		{
			param_name: "S. Paratyphi A-H",
			label: "S. Paratyphi A-H",
			unit: "titre",
			allowed_values: [
				"1:20",
				"1:40",
				"1:80",
				"1:160",
				"1:320",
				"Negative"
			],
			is_required: true,
			display_order: 3,
			reference_range: "< 1:80"
		},
		{
			param_name: "S. Paratyphi B-H",
			label: "S. Paratyphi B-H",
			unit: "titre",
			allowed_values: [
				"1:20",
				"1:40",
				"1:80",
				"1:160",
				"1:320",
				"Negative"
			],
			is_required: true,
			display_order: 4,
			reference_range: "< 1:80"
		},
		{
			param_name: "Interpretation",
			label: "Interpretation",
			unit: "",
			allowed_values: [
				"Significant - Typhoid Fever Likely",
				"Not Significant",
				"Past Infection / Vaccination",
				"Inconclusive - Repeat in 7 days"
			],
			is_required: true,
			display_order: 5,
			reference_range: "-"
		}
	],
	"hiv screening": [
		{
			param_name: "Screening Result",
			label: "Screening Result",
			unit: "",
			allowed_values: ["Reactive", "Non-Reactive"],
			is_required: true,
			display_order: 1,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "Confirmatory Result",
			label: "Confirmatory Result",
			unit: "",
			allowed_values: [
				"Reactive",
				"Non-Reactive",
				"Not Done"
			],
			is_required: true,
			display_order: 2,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "Method",
			label: "Method / Kit",
			unit: "",
			allowed_values: [
				"Determine",
				"Unigold",
				"Stat-Pak",
				"ELISA",
				"Other"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		}
	],
	"hepatitis b": [{
		param_name: "HBsAg Result",
		label: "HBsAg Result",
		unit: "",
		allowed_values: ["Reactive", "Non-Reactive"],
		is_required: true,
		display_order: 1,
		reference_range: "Non-Reactive"
	}, {
		param_name: "Method",
		label: "Method",
		unit: "",
		allowed_values: ["Rapid", "ELISA"],
		is_required: true,
		display_order: 2,
		reference_range: "-"
	}],
	"hepatitis c": [{
		param_name: "Anti-HCV Result",
		label: "Anti-HCV Result",
		unit: "",
		allowed_values: ["Reactive", "Non-Reactive"],
		is_required: true,
		display_order: 1,
		reference_range: "Non-Reactive"
	}, {
		param_name: "Method",
		label: "Method",
		unit: "",
		allowed_values: ["Rapid", "ELISA"],
		is_required: true,
		display_order: 2,
		reference_range: "-"
	}],
	"vdrl / syphilis": [
		{
			param_name: "VDRL Result",
			label: "VDRL Result",
			unit: "",
			allowed_values: ["Reactive", "Non-Reactive"],
			is_required: true,
			display_order: 1,
			reference_range: "Non-Reactive"
		},
		{
			param_name: "VDRL Titre",
			label: "VDRL Titre (if Reactive)",
			unit: "",
			allowed_values: [
				"1:2",
				"1:4",
				"1:8",
				"1:16",
				"1:32",
				"Not Applicable"
			],
			is_required: false,
			display_order: 2,
			reference_range: "-"
		},
		{
			param_name: "TPHA",
			label: "TPHA (Confirmatory)",
			unit: "",
			allowed_values: [
				"Reactive",
				"Non-Reactive",
				"Not Done"
			],
			is_required: true,
			display_order: 3,
			reference_range: "Non-Reactive"
		}
	],
	"pregnancy test": [
		{
			param_name: "Urine PT Result",
			label: "Urine Pregnancy Test",
			unit: "",
			allowed_values: ["Positive", "Negative"],
			is_required: true,
			display_order: 1,
			reference_range: "Negative"
		},
		{
			param_name: "Beta-HCG (if done)",
			label: "Beta-HCG (Serum)",
			unit: "mIU/mL",
			allowed_values: [],
			is_required: false,
			display_order: 2,
			reference_range: "< 5 (Non-pregnant)"
		},
		{
			param_name: "Method",
			label: "Method",
			unit: "",
			allowed_values: [
				"Urine Dipstick",
				"Serum Beta-HCG",
				"Both"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		}
	],
	"blood sugar": [
		{
			param_name: "Test Type",
			label: "Test Type",
			unit: "",
			allowed_values: [
				"Fasting (FBS)",
				"Random (RBS)",
				"2hr Post-Prandial"
			],
			is_required: true,
			display_order: 1,
			reference_range: "-"
		},
		{
			param_name: "Blood Sugar Value",
			label: "Blood Sugar Value",
			unit: "mg/dL",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "Fasting 70 - 99 / Random < 140"
		},
		{
			param_name: "Time Collected",
			label: "Time Collected",
			unit: "",
			allowed_values: [],
			is_required: false,
			display_order: 3,
			reference_range: "-"
		},
		{
			param_name: "Interpretation",
			label: "Interpretation",
			unit: "",
			allowed_values: [
				"Normal",
				"Impaired / Pre-diabetic",
				"Diabetic Range",
				"Low (Hypoglycaemia)"
			],
			is_required: true,
			display_order: 4,
			reference_range: "-"
		}
	],
	"electrolytes & urea": [
		{
			param_name: "Sodium (Na+)",
			label: "Sodium (Na+)",
			unit: "mmol/L",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "135 - 145"
		},
		{
			param_name: "Potassium (K+)",
			label: "Potassium (K+)",
			unit: "mmol/L",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "3.5 - 5.5"
		},
		{
			param_name: "Chloride (Cl-)",
			label: "Chloride (Cl-)",
			unit: "mmol/L",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "98 - 106"
		},
		{
			param_name: "Bicarbonate (HCO3-)",
			label: "Bicarbonate (HCO3-)",
			unit: "mmol/L",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "22 - 28"
		},
		{
			param_name: "Urea",
			label: "Urea",
			unit: "mmol/L",
			allowed_values: [],
			is_required: true,
			display_order: 5,
			reference_range: "2.5 - 6.5"
		},
		{
			param_name: "Creatinine",
			label: "Creatinine",
			unit: "umol/L",
			allowed_values: [],
			is_required: true,
			display_order: 6,
			reference_range: "62 - 106 (M) / 44 - 80 (F)"
		},
		{
			param_name: "eGFR",
			label: "eGFR",
			unit: "mL/min/1.73m2",
			allowed_values: [],
			is_required: false,
			display_order: 7,
			reference_range: "> 90"
		}
	],
	"liver function test": [
		{
			param_name: "Total Bilirubin",
			label: "Total Bilirubin",
			unit: "umol/L",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "3 - 21"
		},
		{
			param_name: "Direct Bilirubin",
			label: "Direct (Conjugated) Bilirubin",
			unit: "umol/L",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "0 - 5"
		},
		{
			param_name: "ALT (SGPT)",
			label: "ALT (SGPT)",
			unit: "U/L",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "7 - 40"
		},
		{
			param_name: "AST (SGOT)",
			label: "AST (SGOT)",
			unit: "U/L",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "10 - 40"
		},
		{
			param_name: "ALP",
			label: "ALP",
			unit: "U/L",
			allowed_values: [],
			is_required: true,
			display_order: 5,
			reference_range: "44 - 147"
		},
		{
			param_name: "Total Protein",
			label: "Total Protein",
			unit: "g/L",
			allowed_values: [],
			is_required: true,
			display_order: 6,
			reference_range: "60 - 80"
		},
		{
			param_name: "Albumin",
			label: "Albumin",
			unit: "g/L",
			allowed_values: [],
			is_required: true,
			display_order: 7,
			reference_range: "35 - 50"
		},
		{
			param_name: "Globulin",
			label: "Globulin",
			unit: "g/L",
			allowed_values: [],
			is_required: true,
			display_order: 8,
			reference_range: "20 - 35"
		}
	],
	"lipid profile": [
		{
			param_name: "Total Cholesterol",
			label: "Total Cholesterol",
			unit: "mg/dL",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "< 200"
		},
		{
			param_name: "Triglycerides",
			label: "Triglycerides",
			unit: "mg/dL",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "< 150"
		},
		{
			param_name: "HDL Cholesterol",
			label: "HDL Cholesterol",
			unit: "mg/dL",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "> 40 (M) / > 50 (F)"
		},
		{
			param_name: "LDL Cholesterol",
			label: "LDL Cholesterol",
			unit: "mg/dL",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "< 100"
		},
		{
			param_name: "VLDL",
			label: "VLDL",
			unit: "mg/dL",
			allowed_values: [],
			is_required: false,
			display_order: 5,
			reference_range: "2 - 30"
		},
		{
			param_name: "Chol/HDL Ratio",
			label: "Chol / HDL Ratio",
			unit: "",
			allowed_values: [],
			is_required: false,
			display_order: 6,
			reference_range: "< 5"
		}
	],
	"sputum afb": [
		{
			param_name: "Appearance",
			label: "Appearance",
			unit: "",
			allowed_values: [
				"Mucoid",
				"Mucopurulent",
				"Purulent",
				"Bloody",
				"Salivary"
			],
			is_required: true,
			display_order: 1,
			reference_range: "-"
		},
		{
			param_name: "AFB Result",
			label: "AFB Result",
			unit: "",
			allowed_values: ["Positive", "Negative"],
			is_required: true,
			display_order: 2,
			reference_range: "Negative"
		},
		{
			param_name: "AFB Grade",
			label: "AFB Grade",
			unit: "",
			allowed_values: [
				"Scanty",
				"1+",
				"2+",
				"3+",
				"Not Applicable"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		},
		{
			param_name: "GeneXpert",
			label: "GeneXpert (if done)",
			unit: "",
			allowed_values: [
				"MTB Detected",
				"MTB Not Detected",
				"Not Done"
			],
			is_required: false,
			display_order: 4,
			reference_range: "MTB Not Detected"
		},
		{
			param_name: "Rifampicin Resistance",
			label: "Rifampicin Resistance",
			unit: "",
			allowed_values: [
				"Sensitive",
				"Resistant",
				"Not Applicable",
				"Not Done"
			],
			is_required: false,
			display_order: 5,
			reference_range: "-"
		}
	],
	"stool microscopy": [
		{
			param_name: "Colour",
			label: "Colour",
			unit: "",
			allowed_values: [
				"Brown",
				"Yellow",
				"Green",
				"Black / Tarry",
				"Bloody",
				"Pale"
			],
			is_required: true,
			display_order: 1,
			reference_range: "Brown"
		},
		{
			param_name: "Consistency",
			label: "Consistency",
			unit: "",
			allowed_values: [
				"Formed",
				"Semi-Formed",
				"Loose",
				"Watery"
			],
			is_required: true,
			display_order: 2,
			reference_range: "Formed"
		},
		{
			param_name: "Mucus",
			label: "Mucus",
			unit: "",
			allowed_values: [
				"Nil",
				"Present",
				"Excess"
			],
			is_required: true,
			display_order: 3,
			reference_range: "Nil"
		},
		{
			param_name: "Blood",
			label: "Blood",
			unit: "",
			allowed_values: [
				"Nil",
				"Present",
				"Occult"
			],
			is_required: true,
			display_order: 4,
			reference_range: "Nil"
		},
		{
			param_name: "Ova",
			label: "Ova",
			unit: "",
			allowed_values: [
				"Nil",
				"Ascaris",
				"Hookworm",
				"Trichuris",
				"Taenia",
				"Schistosoma",
				"Other"
			],
			is_required: true,
			display_order: 5,
			reference_range: "Nil"
		},
		{
			param_name: "Cysts",
			label: "Cysts",
			unit: "",
			allowed_values: [
				"Nil",
				"Entamoeba histolytica",
				"Giardia lamblia",
				"Other"
			],
			is_required: true,
			display_order: 6,
			reference_range: "Nil"
		},
		{
			param_name: "Parasites Seen",
			label: "Parasites Seen",
			unit: "",
			allowed_values: [
				"Nil",
				"Entamoeba histolytica (Trophozoites)",
				"Giardia",
				"Other"
			],
			is_required: true,
			display_order: 7,
			reference_range: "Nil"
		},
		{
			param_name: "Pus Cells",
			label: "Pus Cells",
			unit: "/HPF",
			allowed_values: [],
			is_required: false,
			display_order: 8,
			reference_range: "0 - 5"
		},
		{
			param_name: "RBC",
			label: "RBC",
			unit: "/HPF",
			allowed_values: [],
			is_required: false,
			display_order: 9,
			reference_range: "0 - 3"
		}
	],
	"urine culture & sensitivity": [
		{
			param_name: "Organism Isolated",
			label: "Organism Isolated",
			unit: "",
			allowed_values: [
				"No Growth",
				"E. coli",
				"Klebsiella",
				"Proteus",
				"Pseudomonas",
				"Staphylococcus aureus",
				"Enterococcus",
				"Candida",
				"Mixed Growth"
			],
			is_required: true,
			display_order: 1,
			reference_range: "No Growth"
		},
		{
			param_name: "Colony Count",
			label: "Colony Count",
			unit: "CFU/mL",
			allowed_values: [
				"< 10,000",
				"10,000 - 100,000",
				"> 100,000",
				"Not Applicable"
			],
			is_required: true,
			display_order: 2,
			reference_range: "< 10,000"
		},
		{
			param_name: "Sensitivity - Augmentin",
			label: "Sensitivity - Augmentin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 3,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Ciprofloxacin",
			label: "Sensitivity - Ciprofloxacin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 4,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Nitrofurantoin",
			label: "Sensitivity - Nitrofurantoin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 5,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Gentamicin",
			label: "Sensitivity - Gentamicin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 6,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Ceftriaxone",
			label: "Sensitivity - Ceftriaxone",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 7,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Ofloxacin",
			label: "Sensitivity - Ofloxacin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 8,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Interpretation",
			label: "Interpretation",
			unit: "",
			allowed_values: [
				"Significant Bacteriuria - Treat",
				"Contamination - Repeat",
				"No Significant Growth",
				"Mixed Growth - Repeat"
			],
			is_required: true,
			display_order: 9,
			reference_range: "-"
		}
	],
	"blood culture": [
		{
			param_name: "Bottle / Sample",
			label: "Bottle / Sample",
			unit: "",
			allowed_values: [
				"Aerobic Bottle",
				"Anaerobic Bottle",
				"Both Bottles"
			],
			is_required: true,
			display_order: 1,
			reference_range: "-"
		},
		{
			param_name: "Gram Stain",
			label: "Gram Stain",
			unit: "",
			allowed_values: [
				"Gram Positive Cocci",
				"Gram Negative Rods",
				"Gram Positive Rods",
				"Yeast",
				"No Organism Seen"
			],
			is_required: true,
			display_order: 2,
			reference_range: "No Organism Seen"
		},
		{
			param_name: "Organism Isolated",
			label: "Organism Isolated",
			unit: "",
			allowed_values: [
				"No Growth",
				"Staphylococcus aureus",
				"E. coli",
				"Klebsiella",
				"Salmonella Typhi",
				"Pseudomonas",
				"Enterococcus",
				"Candida",
				"Other"
			],
			is_required: true,
			display_order: 3,
			reference_range: "No Growth"
		},
		{
			param_name: "Sensitivity - Ciprofloxacin",
			label: "Sensitivity - Ciprofloxacin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 4,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Gentamicin",
			label: "Sensitivity - Gentamicin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 5,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Ceftriaxone",
			label: "Sensitivity - Ceftriaxone",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 6,
			reference_range: "S = Sensitive"
		},
		{
			param_name: "Sensitivity - Augmentin",
			label: "Sensitivity - Augmentin",
			unit: "",
			allowed_values: [
				"S",
				"I",
				"R",
				"Not Tested"
			],
			is_required: false,
			display_order: 7,
			reference_range: "S = Sensitive"
		}
	],
	"semen analysis": [
		{
			param_name: "Volume",
			label: "Volume",
			unit: "mL",
			allowed_values: [],
			is_required: true,
			display_order: 1,
			reference_range: "1.5 - 5.0"
		},
		{
			param_name: "Colour",
			label: "Colour",
			unit: "",
			allowed_values: [
				"Whitish-Grey",
				"Yellowish",
				"Reddish / Bloody"
			],
			is_required: true,
			display_order: 2,
			reference_range: "Whitish-Grey"
		},
		{
			param_name: "Liquefaction Time",
			label: "Liquefaction Time",
			unit: "mins",
			allowed_values: [],
			is_required: true,
			display_order: 3,
			reference_range: "< 60"
		},
		{
			param_name: "pH",
			label: "pH",
			unit: "",
			allowed_values: [],
			is_required: true,
			display_order: 4,
			reference_range: "7.2 - 8.0"
		},
		{
			param_name: "Sperm Count",
			label: "Sperm Count",
			unit: "million/mL",
			allowed_values: [],
			is_required: true,
			display_order: 5,
			reference_range: "> 15"
		},
		{
			param_name: "Progressive Motility",
			label: "Progressive Motility",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 6,
			reference_range: "> 32%"
		},
		{
			param_name: "Non-Progressive Motility",
			label: "Non-Progressive Motility",
			unit: "%",
			allowed_values: [],
			is_required: false,
			display_order: 7,
			reference_range: "-"
		},
		{
			param_name: "Immotile",
			label: "Immotile",
			unit: "%",
			allowed_values: [],
			is_required: false,
			display_order: 8,
			reference_range: "-"
		},
		{
			param_name: "Normal Morphology",
			label: "Normal Morphology",
			unit: "%",
			allowed_values: [],
			is_required: true,
			display_order: 9,
			reference_range: "> 4%"
		},
		{
			param_name: "Pus Cells",
			label: "Pus Cells",
			unit: "/HPF",
			allowed_values: [],
			is_required: false,
			display_order: 10,
			reference_range: "0 - 5"
		}
	],
	"generic": [
		{
			param_name: "Result",
			label: "Result",
			unit: "",
			allowed_values: [
				"Positive",
				"Negative",
				"Normal",
				"Abnormal"
			],
			is_required: true,
			display_order: 1,
			reference_range: "-"
		},
		{
			param_name: "Value",
			label: "Value",
			unit: "",
			allowed_values: [],
			is_required: true,
			display_order: 2,
			reference_range: "-"
		},
		{
			param_name: "Interpretation",
			label: "Interpretation",
			unit: "",
			allowed_values: [
				"Normal",
				"Abnormal - See Remarks",
				"Borderline"
			],
			is_required: true,
			display_order: 3,
			reference_range: "-"
		}
	]
};
function testKeyFor(testName) {
	const k = String(testName || "").toLowerCase().trim();
	if (!k) return "generic";
	if (k.includes("microfilaria") || k.includes("filaria") || k === "mf") return "microfilaria";
	if (k.includes("antenatal")) return "antenatal profile";
	if (k.includes("full blood") || k.includes("fbc") || k.includes("cbc") || k.includes("complete blood")) return "full blood count";
	if (k.includes("blood group") || k.includes("genotype") || k.includes("blood grouping") || k.includes("abo")) return "blood group & genotype";
	if (k.includes("urine culture") || k.includes("urine mcs") || k === "mcs" || k.includes("culture") && k.includes("urine")) return "urine culture & sensitivity";
	if (k.includes("blood culture")) return "blood culture";
	if (k.includes("urinalysis") || k.includes("urine analysis") || k.includes("urine microscopy") || k === "urine test") return "urinalysis";
	if (k.includes("widal") || k.includes("typhoid") || k.includes("salmonella")) return "widal test";
	if (k.includes("hiv")) return "hiv screening";
	if (k.includes("hepatitis b") || k.includes("hbsag") || k.includes("hbv")) return "hepatitis b";
	if (k.includes("hepatitis c") || k.includes("hcv") || k.includes("anti-hcv")) return "hepatitis c";
	if (k.includes("vdrl") || k.includes("syphilis") || k.includes("rpr") || k.includes("tpha")) return "vdrl / syphilis";
	if (k.includes("pregnancy") || k.includes("beta hcg") || k.includes("beta-hcg") || k.includes("hcg") || k.includes("urine pt") || k === "pt") return "pregnancy test";
	if (k.includes("blood sugar") || k.includes("fasting") || k.includes("random blood") || k.includes("fbs") || k.includes("rbs") || k.includes("glucose")) return "blood sugar";
	if (k.includes("electrolyte") || k.includes("renal") || k.includes("kidney") || k.includes("e&u") || k.includes("e/u") || k.includes("urea") && !k.includes("urinalysis")) return "electrolytes & urea";
	if (k.includes("liver") || k.includes("lft")) return "liver function test";
	if (k.includes("lipid") || k.includes("cholesterol")) return "lipid profile";
	if (k.includes("sputum") || k.includes("afb") || k.includes("gene") || k.includes("tuberculosis") || k.includes(" tb")) return "sputum afb";
	if (k.includes("stool") || k.includes("faecal") || k.includes("fecal")) return "stool microscopy";
	if (k.includes("semen") || k.includes("seminal") || k.includes("sperm")) return "semen analysis";
	if (k.includes("malaria") || k.includes("blood film") || k.includes("parasite") || k.includes("mp")) return "malaria parasite";
	if (k.includes("pcv") || k.includes("haemoglobin") || k.includes("hemoglobin") || k.includes("haematocrit") || k.includes(" hb")) return "pcv / haemoglobin";
	return "generic";
}
function fallbackParamsForTest(testName) {
	return FALLBACK_LAB_PARAMS[testKeyFor(testName)] || FALLBACK_LAB_PARAMS["generic"];
}
function buildFormattedResult(testName, params, values) {
	const list = params && params.length ? params : fallbackParamsForTest(testName);
	const lines = [];
	for (const p of list) {
		const key = p.param_name || p.name;
		const label = p.label || key;
		const v = String(values && values[key] || "").trim();
		if (!v || v === "-" || v === "Not specified" || v === "Not flagged") continue;
		const unit = p.unit ? " " + p.unit : "";
		lines.push(label + ": " + v + unit);
	}
	return lines.join("\n");
}
function parseParamValuesFromReport(reportBody, params) {
	const out = {};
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
			if (val && val !== "-") {
				out[key] = val;
				break;
			}
		}
	}
	return out;
}
var REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";
var BLUE = "#0056D2";
var TEAL = "#00A69C";
var INK = "#0F172A";
var MUTED = "#475569";
function grad(from, to) {
	return {
		backgroundColor: from,
		backgroundImage: "linear-gradient(90deg," + from + ", " + to + ")",
		WebkitBackgroundImage: "-webkit-linear-gradient(90deg," + from + ", " + to + ")"
	};
}
function gradDiag(from, to, to2) {
	return {
		backgroundColor: from,
		backgroundImage: to2 ? "linear-gradient(135deg," + from + ", " + to + ", " + to2 + ")" : "linear-gradient(135deg," + from + ", " + to + ")",
		WebkitBackgroundImage: to2 ? "-webkit-linear-gradient(135deg," + from + ", " + to + ", " + to2 + ")" : "-webkit-linear-gradient(135deg," + from + ", " + to + ")"
	};
}
var CARD_BG = { backgroundColor: "#FFFFFF" };
var PAGE_BG = {
	backgroundColor: "#EEF4FF",
	backgroundImage: "linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)",
	WebkitBackgroundImage: "-webkit-linear-gradient(135deg,#EEF4FF,#FDF4FF,#E6FFFB)"
};
function norm(v) {
	return String(v ?? "").toLowerCase().trim().replace(/[\s-]+/g, "_");
}
function isPaidValue(v) {
	const n = norm(v);
	return n === "paid" || n === "fully_paid" || n === "paid_in_full" || n === "complete" || n === "completed";
}
function isReleasedValue(v) {
	const n = norm(v);
	return n === "released" || n === "vetted" || n === "approved" || n === "paid";
}
function gateFor(o) {
	if (norm(o?.status) === "completed") return {
		allowed: true,
		reason: "",
		label: "Completed"
	};
	const payer = norm(o?.payer_type || o?.patient?.payer_type || o?.patient?.payment_type || "");
	const pay = norm(o?.payment_status);
	const rel = norm(o?.release_status);
	const vet = norm(o?.nhis_vetting_status);
	const hmoApp = norm(o?.hmo_approval_status);
	const approved = vet === "approved" || hmoApp === "approved" || isReleasedValue(rel) || isReleasedValue(o?.status);
	const paid = isPaidValue(pay) || isPaidValue(rel) || isPaidValue(o?.status) || rel === "paid";
	if (vet === "rejected" || hmoApp === "rejected" || rel === "rejected") return {
		allowed: false,
		reason: "REJECTED by NHIS / HMO vetting. Send back to Front Desk. Lab must not work on it.",
		label: "Rejected"
	};
	if (o?.requires_approval === true && !approved && !paid) return {
		allowed: false,
		reason: "AWAITING APPROVAL - This order requires approval. It has not been approved yet.",
		label: "Awaiting Approval"
	};
	if (!payer || payer === "private" || payer === "cash" || payer === "self" || payer === "out_of_pocket" || payer === "out_of_pocket_payment") {
		if (paid) return {
			allowed: true,
			reason: "",
			label: "PAID"
		};
		return {
			allowed: false,
			reason: "NOT PAID - Private patient must pay at Cashier / Front Desk first. Lab must not start until payment is PAID.",
			label: "Awaiting Payment"
		};
	}
	if (payer === "nhis" || payer === "nhia") {
		if (approved || paid) return {
			allowed: true,
			reason: "",
			label: "NHIS Approved"
		};
		return {
			allowed: false,
			reason: "AWAITING NHIS VETTING - NHIS has not approved this request yet. It is hanging at Vetting, not in Lab.",
			label: "Awaiting NHIS Vetting"
		};
	}
	if (payer === "hmo" || payer === "insurance" || payer === "claim" || payer === "hmo_insurance") {
		if (approved || paid) return {
			allowed: true,
			reason: "",
			label: "HMO Approved"
		};
		return {
			allowed: false,
			reason: "AWAITING HMO APPROVAL - HMO has not approved this request yet. It is hanging at Vetting, not in Lab.",
			label: "Awaiting HMO Approval"
		};
	}
	if (paid || approved) return {
		allowed: true,
		reason: "",
		label: "Paid / Approved"
	};
	return {
		allowed: false,
		reason: "NOT PAID OR APPROVED - Waiting for payment or approval. Do not work on it in Lab.",
		label: "On Hold"
	};
}
function hmoNameOf(patient, order) {
	const p = patient || {};
	const o = order || {};
	return p.hmo_name || p.hmo_label || p.hmo_provider || p.hmo_company || p.hmo || o.hmo_name || o.hmo_provider || o.hmo_label || o.hmo || (norm(p.payer_type) === "nhis" || norm(p.payment_type) === "nhis" ? "NHIS" : "") || "Private";
}
function hmoIdOf(patient) {
	const p = patient || {};
	return p.nhis_number || p.nhis_id || p.nhis_no || p.hmo_id || p.hmo_number || p.hmo_member_id || p.hmo_enrollee_id || p.member_id || p.enrollee_id || p.insurance_id || p.payer_id_number || p.hmo_card_number || p.nhis_card_number || p.policy_number || p.enrollee_number || p.file_number || "";
}
function hmoLine(patient, order) {
	const name = hmoNameOf(patient, order);
	const id = hmoIdOf(patient);
	return (String(name).toLowerCase().includes("nhis") || norm(patient?.payer_type) === "nhis" ? "NHIS" : String(name).toLowerCase() === "private" ? "Private" : "HMO") + ": " + name + " - ID: " + (id || "-");
}
var LAB_ROLES = [
	"lab_scientist",
	"lab_technician",
	"lab_tech",
	"lab_admin",
	"laboratory",
	"lab",
	"pathologist",
	"hospital_admin",
	"admin"
];
function isLabRoleValue(v) {
	const n = norm(v);
	if (!n) return false;
	if (LAB_ROLES.includes(n)) return true;
	if (n.includes("lab") || n.includes("patholog")) return true;
	return false;
}
function getDoctorDiagnosis(order) {
	const o = order || {};
	const e = o.encounter || {};
	return o.diagnosis || o.doctor_diagnosis || o.encounter_diagnosis || o.assessment || e.diagnosis || e.doctor_diagnosis || e.assessment || e.encounter_diagnosis || e.plan_diagnosis || "";
}
function getChiefComplaint(order) {
	const o = order || {};
	const e = o.encounter || {};
	return o.chief_complaint || o.symptoms || e.chief_complaint || e.symptoms || e.presenting_complaint || "";
}
function getDiagnosisText(order) {
	const dx = getDoctorDiagnosis(order);
	const cc = getChiefComplaint(order);
	if (dx && cc) return dx + "  |  Complaint: " + cc;
	if (dx) return dx;
	if (cc) return "Complaint: " + cc;
	return "";
}
function cleanLabResultText(report) {
	if (!report) return [];
	const out = [];
	let remarks = "";
	let inRemarks = false;
	const lines = String(report).split("\n");
	for (let raw of lines) {
		let line = String(raw || "").trim();
		if (!line) continue;
		const up = line.toUpperCase();
		if (up.indexOf("PREPARED AND SENT BY") === 0) break;
		if (up === "TEST PARAMETER VALUES & METRICS" || up === "TEST PARAMETER VALUES AND METRICS" || up === "TEST PARAMETER VALUES - SENT RESULT ONLY" || up === "PARAMETER VALUES:" || up === "PARAMETER VALUES" || up.indexOf("SENSITIVITY (S =") === 0) continue;
		if (up.indexOf("PATHOLOGIST REMARKS") === 0) {
			inRemarks = true;
			continue;
		}
		if (up.indexOf("ADDITIONAL NOTES") === 0) {
			inRemarks = false;
			continue;
		}
		if (up.indexOf("FORMAT:") === 0 || up.indexOf("METHOD:") === 0 || up.indexOf("TEST:") === 0) continue;
		if (line.indexOf("|") === 0) {
			const parts = line.split("|").map((s) => s.trim()).filter(Boolean);
			if (!parts.length) continue;
			if (parts[0].toLowerCase() === "parameter") continue;
			if (parts.every((p) => /^[-: ]+$/.test(p))) continue;
			const param = parts[0];
			const val = parts[1] || "";
			if (!val || val === "-" || val === "Not specified" || val === "Not flagged") continue;
			out.push(param + ": " + val);
			continue;
		}
		if (inRemarks) {
			remarks = remarks ? remarks + " " + line : line;
			continue;
		}
		const ci = line.indexOf(":");
		if (ci > 0) {
			const label = line.slice(0, ci).trim();
			let val = line.slice(ci + 1).trim();
			const refIdx = val.indexOf(" (Ref:");
			if (refIdx >= 0) val = val.slice(0, refIdx).trim();
			if (val === "Not specified" || val === "Not flagged" || val === "-" || val === "") continue;
			const ll = label.toLowerCase();
			if (ll === "remarks" || ll === "remark" || ll === "notes" || ll === "additional notes") {
				remarks = val;
				continue;
			}
			if (ll === "format" || ll === "method" || ll === "test") continue;
			out.push(label + ": " + val);
			continue;
		}
		out.push(line);
	}
	if (remarks && remarks !== "No remarks" && remarks !== "-") out.push("Remarks: " + remarks);
	return out;
}
function reportSections(report) {
	if (!report) return {
		parameters: "",
		remarks: ""
	};
	const remarksIndex = report.indexOf(REMARKS_SECTION);
	if (remarksIndex >= 0) {
		const beforeRemarks = report.slice(0, remarksIndex);
		const parameterIndex = beforeRemarks.indexOf(PARAMETER_SECTION);
		return {
			parameters: parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + 31).trim() : beforeRemarks.trim(),
			remarks: report.slice(remarksIndex + 45).trim()
		};
	}
	const legacyParameters = "PARAMETER VALUES:";
	const legacyRemarksIndex = report.indexOf("PATHOLOGIST REMARKS / INTERPRETATION:");
	if (legacyRemarksIndex >= 0) {
		const beforeRemarks = report.slice(0, legacyRemarksIndex);
		const parameterIndex = beforeRemarks.indexOf(legacyParameters);
		return {
			parameters: (parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + 17) : beforeRemarks).trim(),
			remarks: report.slice(legacyRemarksIndex + 37).trim()
		};
	}
	return {
		parameters: report.trim(),
		remarks: ""
	};
}
function splitTestSections(report) {
	if (!report) return [];
	const text = String(report);
	if (!text.trim()) return [];
	const parts = text.split("=== TEST: ");
	const out = [];
	for (let i = 1; i < parts.length; i++) {
		const part = parts[i] || "";
		const end = part.indexOf(" ===");
		if (end < 0) continue;
		const testName = part.slice(0, end).trim();
		const body = part.slice(end + 4).trim();
		if (testName) out.push({
			testName,
			body
		});
	}
	if (out.length === 0 && text.trim()) out.push({
		testName: "",
		body: text.trim()
	});
	return out;
}
function filterSentSections(report, allowed, exclude) {
	const sections = splitTestSections(report);
	const kept = [];
	for (const s of sections) {
		if (exclude && s.testName === exclude) continue;
		if (s.testName && allowed.length) {
			let ok = false;
			for (const t of allowed) if (s.testName === t || s.testName.indexOf(t) >= 0 || t.indexOf(s.testName) >= 0) ok = true;
			if (!ok) continue;
		}
		if (!s.body || !s.body.trim()) continue;
		kept.push(s);
	}
	const lines = [];
	for (const s of kept) if (s.testName) lines.push("=== TEST: " + s.testName + " ===\n" + s.body);
	else lines.push(s.body);
	return lines.join("\n\n");
}
function onlySentReport(order) {
	if (!order) return "";
	return filterSentSections(order.results || "", order.tests || []);
}
function initials(name) {
	const firstTwo = (name || "L").split(" ").filter(Boolean).slice(0, 2);
	let out = "";
	for (const p of firstTwo) if (p[0]) out += p[0].toUpperCase();
	return out;
}
function fmtDateTime(s) {
	if (!s) return "-";
	try {
		return new Date(s).toLocaleString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
	} catch {
		return "-";
	}
}
function fmtDateOnly(s) {
	if (!s) return "-";
	try {
		return new Date(s).toLocaleDateString("en-NG", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
	} catch {
		return "-";
	}
}
function escapeHtml(s) {
	return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}
var SEND_SOLID = {
	backgroundColor: "#EA580C",
	backgroundImage: "linear-gradient(90deg,#FF6B00,#EC4899,#6D28D9)",
	WebkitBackgroundImage: "-webkit-linear-gradient(90deg,#FF6B00,#EC4899,#6D28D9)",
	color: "#FFFFFF",
	border: "0px solid #EA580C"
};
var PENDING_COLORS = [
	{
		cardBg: "#EFF6FF",
		cardBorder: "#93C5FD",
		avatarBg: "#2563EB",
		avatarTo: "#4F46E5",
		chipBg: "#2563EB",
		link: "#1D4ED8"
	},
	{
		cardBg: "#F0FDFD",
		cardBorder: "#5EEAD4",
		avatarBg: "#0D9488",
		avatarTo: "#059669",
		chipBg: "#0D9488",
		link: "#0F766E"
	},
	{
		cardBg: "#F5F3FF",
		cardBorder: "#C4B5FD",
		avatarBg: "#7C3AED",
		avatarTo: "#9333EA",
		chipBg: "#7C3AED",
		link: "#6D28D9"
	},
	{
		cardBg: "#FFFBEB",
		cardBorder: "#FCD34D",
		avatarBg: "#D97706",
		avatarTo: "#EA580C",
		chipBg: "#D97706",
		link: "#92400E"
	},
	{
		cardBg: "#FDF2F8",
		cardBorder: "#F9A8D4",
		avatarBg: "#DB2777",
		avatarTo: "#E11D48",
		chipBg: "#DB2777",
		link: "#BE185D"
	},
	{
		cardBg: "#ECFEFF",
		cardBorder: "#67E8F9",
		avatarBg: "#0891B2",
		avatarTo: "#0284C7",
		chipBg: "#0891B2",
		link: "#0E7490"
	}
];
function HospitalLab() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const ha = ctx?.hospital || {};
	const hospitalName = ha?.name || ha?.hospital_name || "Hospital";
	const hospitalAddress = ha?.address || ha?.hospital_address || "";
	const hospitalPhone = ha?.phone || ha?.hospital_phone || ha?.phone_number || "";
	const hospitalEmail = ha?.email || ha?.hospital_email || "";
	const hospitalLogo = ha?.logo_url || ha?.logo || ha?.hospital_logo_url || ha?.logoUrl || "";
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [heldOrders, setHeldOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("dashboard");
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedOrder, setSelectedOrder] = (0, import_react.useState)(null);
	const [editingCompleted, setEditingCompleted] = (0, import_react.useState)(false);
	const [editInstance, setEditInstance] = (0, import_react.useState)(0);
	const [labValues, setLabValues] = (0, import_react.useState)("");
	const [parametersComplete, setParametersComplete] = (0, import_react.useState)(false);
	const [labRequiredParams, setLabRequiredParams] = (0, import_react.useState)([]);
	const [labParamValues, setLabParamValues] = (0, import_react.useState)({});
	const [labParamsLoading, setLabParamsLoading] = (0, import_react.useState)(false);
	const [pathologistRemarks, setPathologistRemarks] = (0, import_react.useState)("");
	const [reportFile, setReportFile] = (0, import_react.useState)(null);
	const [selectedTest, setSelectedTest] = (0, import_react.useState)(null);
	const playNotificationSound = () => {
		try {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			const ctx = new AC();
			const beep = (freq, delay) => {
				try {
					const o = ctx.createOscillator();
					const g = ctx.createGain();
					o.connect(g);
					g.connect(ctx.destination);
					o.type = "sine";
					o.frequency.value = freq;
					const t0 = ctx.currentTime + delay;
					g.gain.setValueAtTime(1e-4, t0);
					g.gain.exponentialRampToValueAtTime(.25, t0 + .02);
					g.gain.exponentialRampToValueAtTime(1e-4, t0 + .55);
					o.start(t0);
					o.stop(t0 + .6);
				} catch (e) {}
			};
			beep(880, 0);
			beep(1174, .18);
		} catch (e) {}
	};
	const prevPendingCountRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const loadParams = async () => {
			if (!selectedOrder) {
				if (!cancelled) {
					setLabRequiredParams([]);
					setLabParamValues({});
				}
				return;
			}
			const testName = selectedTest || selectedOrder.tests && selectedOrder.tests[0] || "";
			if (!testName) {
				if (!cancelled) {
					setLabRequiredParams([]);
					setLabParamValues({});
				}
				return;
			}
			setLabParamsLoading(true);
			try {
				let catalogId = selectedOrder?.test_catalog_id || selectedOrder?.lab_test_catalog_id || null;
				if (!catalogId) {
					try {
						const cat = await supabase.from("lab_test_catalog").select("id,test_name,name").ilike("test_name", testName).maybeSingle();
						if (cat && !cat.error && cat.data) catalogId = cat.data.id;
					} catch {}
					if (!catalogId) try {
						const cat2 = await supabase.from("lab_test_catalog").select("id,test_name,name").ilike("name", testName).maybeSingle();
						if (cat2 && !cat2.error && cat2.data) catalogId = cat2.data.id;
					} catch {}
				}
				let params = [];
				if (catalogId) try {
					const pr = await supabase.from("lab_test_parameters").select("*").eq("test_catalog_id", catalogId).order("display_order", { ascending: true });
					if (pr && !pr.error && Array.isArray(pr.data) && pr.data.length) params = pr.data;
				} catch {}
				if (!params.length) params = fallbackParamsForTest(testName);
				if (!cancelled) {
					setLabRequiredParams(params);
					let parsed = {};
					try {
						if (editingCompleted && selectedOrder && selectedOrder.results) {
							const secs = splitTestSections(selectedOrder.results);
							const found = secs.find((s) => s.testName === testName) || secs[0];
							const body = found ? found.body : String(selectedOrder.results || "");
							const sec = reportSections(body);
							parsed = parseParamValuesFromReport((sec.parameters || body || "") + "\n" + (sec.remarks || ""), params);
							if (!Object.keys(parsed).length) parsed = parseParamValuesFromReport(body, params);
						}
					} catch {}
					setLabParamValues((prev) => {
						const next = {};
						for (const p of params) {
							const key = p.param_name || p.name;
							if (key) next[key] = parsed[key] || (editingCompleted ? prev[key] || "" : "");
						}
						return next;
					});
				}
			} catch {
				if (!cancelled) setLabRequiredParams(fallbackParamsForTest(testName));
			} finally {
				if (!cancelled) setLabParamsLoading(false);
			}
		};
		loadParams();
		return () => {
			cancelled = true;
		};
	}, [
		selectedOrder,
		selectedTest,
		editingCompleted
	]);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [myProfile, setMyProfile] = (0, import_react.useState)(null);
	const [staffNames, setStaffNames] = (0, import_react.useState)({});
	const [staffRoles, setStaffRoles] = (0, import_react.useState)({});
	const [sendHistory, setSendHistory] = (0, import_react.useState)({});
	const [pendingDetail, setPendingDetail] = (0, import_react.useState)(null);
	const [completedDetail, setCompletedDetail] = (0, import_react.useState)(null);
	const [heldDetail, setHeldDetail] = (0, import_react.useState)(null);
	const [completedDateFilter, setCompletedDateFilter] = (0, import_react.useState)("hidden");
	const [completedCustomDate, setCompletedCustomDate] = (0, import_react.useState)("");
	const [completedPage, setCompletedPage] = (0, import_react.useState)(1);
	const [pendingPage, setPendingPage] = (0, import_react.useState)(1);
	const PAGE_SIZE = 10;
	function normTestName(s) {
		return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
	}
	function testNamesMatch(a, b) {
		const na = normTestName(a);
		const nb = normTestName(b);
		if (!na || !nb) return false;
		if (na === nb) return true;
		if (na.includes(nb) || nb.includes(na)) return true;
		const aParts = na.split(" ").filter(Boolean);
		const bParts = nb.split(" ").filter(Boolean);
		const small = aParts.length <= bParts.length ? aParts : bParts;
		const big = aParts.length <= bParts.length ? bParts : aParts;
		if (small.length >= 2 && small.every((w) => big.includes(w))) return true;
		return false;
	}
	function rawSentNames(order) {
		if (!order) return [];
		const out = [];
		if (order.results) {
			const sections = splitTestSections(order.results);
			for (const s of sections) if (s.testName) out.push(s.testName);
			else if (s.body && s.body.trim()) out.push("__PLAIN_RESULT__");
		}
		const hist = sendHistory[order.id];
		if (hist) {
			for (const r of hist) if (r.test_name) out.push(r.test_name);
		}
		return out;
	}
	function sentTestsOf(order) {
		if (!order) return [];
		const all = order.tests && order.tests.length ? order.tests : [order.test_name || "Result"];
		const raw = rawSentNames(order);
		if (all.length === 1 && order.results && String(order.results).trim()) return [...all];
		if (order.status === "completed" && order.results && String(order.results).trim()) return [...all];
		if (!raw.length) return [];
		if (raw.includes("__PLAIN_RESULT__") && order.status === "completed") return [...all];
		const out = [];
		for (const t of all) if (raw.some((r) => r !== "__PLAIN_RESULT__" && testNamesMatch(r, t))) out.push(t);
		for (const r of raw) if (r !== "__PLAIN_RESULT__" && !out.includes(r) && !all.some((t) => testNamesMatch(r, t))) out.push(r);
		return out;
	}
	function remainingTestsOf(order) {
		if (!order) return [];
		const all = order.tests && order.tests.length ? order.tests : [order.test_name || "Result"];
		if (!order.tests || !order.tests.length) return order.results && String(order.results).trim() ? [] : all;
		const sent = sentTestsOf(order);
		if (sent.length >= all.length && all.every((t) => sent.some((s) => testNamesMatch(s, t) || s === t))) return [];
		const out = [];
		for (const t of all) if (!sent.some((s) => testNamesMatch(s, t) || s === t)) out.push(t);
		return out;
	}
	const myName = myProfile?.full_name || user?.user_metadata?.full_name || user?.email || "Lab Staff";
	const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Lab Scientist";
	const myRoleNorm = norm(myProfile?.role || myProfile?.job_title || user?.user_metadata?.role || "");
	const amILab = !myProfile ? true : isLabRoleValue(myProfile?.role || myProfile?.job_title || myProfile?.department || "");
	const roleChecked = Boolean(myProfile);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		(async () => {
			try {
				const { data } = await supabase.from("profiles").select("id, full_name, role, job_title, department, email").eq("id", user.id).single();
				if (data) setMyProfile(data);
			} catch {}
		})();
	}, [user?.id]);
	const loadSendHistory = (0, import_react.useCallback)(async (list) => {
		if (!hospitalId) return;
		try {
			const res = await supabase.from("hospital_lab_send_history").select("id, order_id, test_name, sent_by_name, sent_by_role, sent_at, remarks").eq("hospital_id", hospitalId).order("sent_at", { ascending: false }).limit(500);
			if (!res.error && res.data) {
				const map = {};
				for (const r of res.data) {
					if (!map[r.order_id]) map[r.order_id] = [];
					map[r.order_id].push({
						id: String(r.id),
						order_id: r.order_id,
						test_name: r.test_name || "Result",
						sent_by_name: r.sent_by_name || "Lab Staff",
						sent_by_role: r.sent_by_role || "",
						sent_at: r.sent_at,
						remarks: r.remarks || ""
					});
				}
				setSendHistory(map);
				return;
			}
		} catch {}
		const map = {};
		for (const o of list) {
			const arr = [];
			if (o.handled_by) arr.push({
				id: "fallback-" + o.id,
				order_id: o.id,
				test_name: (o.tests || []).join(", ") || "Result",
				sent_by_name: staffNames[o.handled_by] || "Lab Staff",
				sent_by_role: staffRoles[o.handled_by] || "",
				sent_at: o.result_uploaded_at || o.created_at,
				remarks: ""
			});
			else if (o.status === "completed" && o.results) arr.push({
				id: "fallback2-" + o.id,
				order_id: o.id,
				test_name: (o.tests || []).join(", ") || "Result",
				sent_by_name: "Lab Staff",
				sent_by_role: "",
				sent_at: o.result_uploaded_at || o.created_at,
				remarks: ""
			});
			if (arr.length) map[o.id] = arr;
		}
		setSendHistory(map);
	}, [
		hospitalId,
		staffNames,
		staffRoles
	]);
	const loadLabOrders = (0, import_react.useCallback)(async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		if (myProfile && !isLabRoleValue(myProfile?.role || myProfile?.job_title || myProfile?.department || "")) {
			setLoading(false);
			setOrders([]);
			setHeldOrders([]);
			return;
		}
		setLoading(true);
		try {
			let rows = [];
			const PAT_FULL = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, assessment, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(id, hospital_patient_id, diagnosis, doctor_diagnosis, chief_complaint, assessment, clinical_notes, patient:hospital_patients(full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type))";
			const PAT_MID = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, diagnosis, doctor_diagnosis, chief_complaint, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type))";
			const PAT_MIN = "id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, date_of_birth, phone))";
			const attempt1 = await supabase.from("hospital_diagnostic_orders").select(PAT_FULL).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
			if (!attempt1.error) rows = attempt1.data ?? [];
			else {
				const attemptMid = await supabase.from("hospital_diagnostic_orders").select(PAT_MID).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
				if (!attemptMid.error) rows = attemptMid.data ?? [];
				else {
					const attempt2 = await supabase.from("hospital_diagnostic_orders").select(PAT_MIN).eq("hospital_id", hospitalId).order("created_at", { ascending: false });
					if (!attempt2.error) rows = attempt2.data ?? [];
					else {
						const attempt3 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
						if (attempt3.error) {
							toast.error("Could not load laboratory orders: " + attempt3.error.message);
							setOrders([]);
							setHeldOrders([]);
							return;
						}
						rows = attempt3.data ?? [];
					}
				}
			}
			const needsEnrich = rows.some((o) => !o.encounter?.patient && !o.patient);
			let patById = {};
			let encById = {};
			if (needsEnrich) {
				const encIds = [...new Set(rows.map((o) => o.encounter_id).filter(Boolean))];
				if (encIds.length) {
					const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds);
					(encs ?? []).forEach((e) => {
						encById[e.id] = e;
					});
					const patIds = [.../* @__PURE__ */ new Set([...rows.map((o) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e) => e.hospital_patient_id).filter(Boolean)])];
					if (patIds.length) {
						let pats = null;
						const p1 = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type").in("id", patIds);
						if (!p1.error) pats = p1.data;
						else pats = (await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds)).data;
						(pats ?? []).forEach((p) => {
							patById[p.id] = p;
						});
					}
				} else {
					const patIds = [...new Set(rows.map((o) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
					if (patIds.length) {
						const p1 = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, gender, date_of_birth, phone, hmo_name, hmo_provider, hmo_label, hmo_company, hmo, nhis_number, nhis_id, hmo_id, hmo_member_id, nhis_no, payment_type, payer_type").in("id", patIds);
						let pats = p1.data;
						if (p1.error) pats = (await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds)).data;
						(pats ?? []).forEach((p) => {
							patById[p.id] = p;
						});
					}
				}
			}
			try {
				const encIdsAll = [...new Set(rows.map((o) => o.encounter_id).filter(Boolean))];
				if (encIdsAll.length) {
					let encDiag = null;
					const e1 = await supabase.from("hospital_encounters").select("id, diagnosis, doctor_diagnosis, chief_complaint, assessment, clinical_notes").in("id", encIdsAll);
					if (!e1.error) encDiag = e1.data;
					else encDiag = (await supabase.from("hospital_encounters").select("id, diagnosis").in("id", encIdsAll)).data;
					if (encDiag) for (const r of rows) {
						const found = encDiag.find((x) => x.id === r.encounter_id);
						if (found) r.encounter = {
							...r.encounter || {},
							diagnosis: found.diagnosis || r.encounter?.diagnosis || "",
							doctor_diagnosis: found.doctor_diagnosis || "",
							chief_complaint: found.chief_complaint || r.encounter?.chief_complaint || "",
							assessment: found.assessment || ""
						};
					}
				}
			} catch {}
			const isLab = (o) => {
				const kind = String(o.order_kind || "").toLowerCase().trim();
				if (kind === "lab" || kind === "laboratory" || kind === "pathology" || kind === "blood" || kind === "test") return true;
				if (kind === "radiology" || kind === "imaging" || kind === "scan" || kind === "x-ray" || kind === "xray" || kind === "ultrasound" || kind === "ct" || kind === "mri" || kind === "mammogram") return false;
				const lower = ((Array.isArray(o.tests) ? o.tests.join(" ") : String(o.tests || "")) + " " + String(o.test_name || "") + " " + String(o.service || "")).toLowerCase();
				if (lower.includes("x-ray") || lower.includes("xray") || lower.includes("ultrasound") || lower.includes("scan") || lower.includes("mri") || lower.includes("mammogram") || lower.includes("radiology") || lower.includes("imaging") || lower.includes("ct scan") || lower.includes(" doppler")) return false;
				return true;
			};
			const labRows = rows.filter(isLab);
			const allowedRows = [];
			const heldRows = [];
			for (const o of labRows) {
				const g = gateFor(o);
				if (g.allowed) allowedRows.push(o);
				else heldRows.push({
					...o,
					_holdReason: g.reason,
					_holdLabel: g.label
				});
			}
			const mapOrder = (order) => {
				const encPatId = order.encounter?.hospital_patient_id || encById[order.encounter_id]?.hospital_patient_id || order.hospital_patient_id || order.patient_id || null;
				const patient = order.encounter?.patient || order.patient || patById[encPatId] || patById[order.hospital_patient_id] || null;
				const mergedPatient = patient ? {
					...patient,
					hmo_name: patient.hmo_name || order.hmo_name || order.hmo_provider || "",
					hmo_provider: patient.hmo_provider || order.hmo_provider || ""
				} : patient;
				return {
					...order,
					hospital_patient_id: encPatId,
					patient: mergedPatient,
					tests: order.tests ?? [],
					test_name: (order.tests ?? []).join(", ") || order.test_name || "",
					results: order.result_notes ?? order.results ?? null,
					result_image_url: order.result_path || order.result_image_url || null
				};
			};
			const hasTest = (o) => Array.isArray(o.tests) && o.tests.length > 0 || o.test_name && String(o.test_name).trim();
			const mapped = allowedRows.filter(hasTest).map(mapOrder);
			const heldMapped = heldRows.filter(hasTest).map(mapOrder);
			setOrders(mapped);
			setHeldOrders(heldMapped);
			const ids = [...new Set(mapped.map((o) => o.handled_by).filter(Boolean))];
			if (ids.length) try {
				const { data: profs } = await supabase.from("profiles").select("id, full_name, role, job_title").in("id", ids);
				if (profs) {
					const names = {};
					const roles = {};
					for (const p of profs) {
						names[p.id] = p.full_name || "Lab Staff";
						roles[p.id] = p.role || p.job_title || "";
					}
					setStaffNames((prev) => ({
						...prev,
						...names
					}));
					setStaffRoles((prev) => ({
						...prev,
						...roles
					}));
				}
			} catch {}
			await loadSendHistory(mapped);
			setPendingDetail((prev) => {
				if (!prev) return null;
				const found = mapped.find((m) => m.id === prev.id);
				if (!found) return null;
				const sentNow = found.results ? splitTestSections(found.results).map((s) => s.testName).filter(Boolean) : [];
				return (found.tests && found.tests.length ? found.tests.filter((t) => !sentNow.includes(t)) : found.results ? [] : ["Result"]).length ? found : null;
			});
			setCompletedDetail((prev) => prev ? mapped.find((m) => m.id === prev.id) || prev : null);
			setHeldDetail((prev) => prev ? heldMapped.find((m) => m.id === prev.id) || prev : null);
		} catch (e) {
			toast.error("Could not load laboratory orders: " + (e?.message || "Unknown error"));
			setOrders([]);
			setHeldOrders([]);
		} finally {
			setLoading(false);
		}
	}, [
		hospitalId,
		loadSendHistory,
		myProfile
	]);
	(0, import_react.useEffect)(() => {
		loadLabOrders();
	}, [loadLabOrders]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		let t = null;
		const reloadSoon = () => {
			if (t) clearTimeout(t);
			t = setTimeout(() => void loadLabOrders(), 300);
		};
		const ch = supabase.channel("lab-live-" + hospitalId).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders",
			filter: "hospital_id=eq." + hospitalId
		}, reloadSoon).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: "hospital_id=eq." + hospitalId
		}, reloadSoon).subscribe();
		const onFocus = () => void loadLabOrders();
		window.addEventListener("focus", onFocus);
		return () => {
			if (t) clearTimeout(t);
			window.removeEventListener("focus", onFocus);
			supabase.removeChannel(ch);
		};
	}, [hospitalId, loadLabOrders]);
	function openOrder(order, editCompleted, singleTest) {
		const g = gateFor(order);
		if (!g.allowed) {
			toast.error("HELD - " + g.reason);
			setHeldDetail(order);
			setTab("held");
			return;
		}
		setSelectedTest(editCompleted && !singleTest ? null : singleTest ?? null);
		setSelectedOrder(order);
		setEditingCompleted(editCompleted);
		setEditInstance((instance) => instance + 1);
		if (editCompleted && singleTest) {
			const found = splitTestSections(order.results).find((s) => s.testName === singleTest);
			const sec = reportSections(found ? found.body : "");
			{
				const _cl = cleanLabResultText(sec.parameters);
				const _rm = _cl.find((l) => l.indexOf("Remarks:") === 0);
				setLabValues(_cl.filter((l) => l.indexOf("Remarks:") !== 0).join("\n"));
				setPathologistRemarks(sec.remarks || (_rm ? _rm.slice(8).trim() : ""));
			}
		} else if (editCompleted) {
			const sec = reportSections(order.results);
			{
				const _cl = cleanLabResultText(sec.parameters);
				const _rm = _cl.find((l) => l.indexOf("Remarks:") === 0);
				setLabValues(_cl.filter((l) => l.indexOf("Remarks:") !== 0).join("\n"));
				setPathologistRemarks(sec.remarks || (_rm ? _rm.slice(8).trim() : ""));
			}
		} else {
			setLabValues("");
			setPathologistRemarks("");
		}
		setParametersComplete(false);
		setReportFile(null);
	}
	function closeEditor() {
		if (uploading) return;
		setSelectedOrder(null);
		setEditingCompleted(false);
	}
	async function handleUploadAndSubmit(event) {
		event.preventDefault();
		if (uploading) return;
		if (!selectedOrder || !hospitalId) return;
		{
			const missing = (labRequiredParams || []).filter((p) => (p.is_required === true || p.is_required === 1) && !String(labParamValues[p.param_name || p.name] || "").trim());
			if (missing.length) {
				toast.error("Fill all parameters: " + missing.map((p) => p.param_name || p.name).join(", "));
				return;
			}
		}
		{
			const hasParamInput = (labRequiredParams || []).some((p) => String(labParamValues[p.param_name || p.name] || "").trim().length > 0);
			const hasFreeText = String(labValues || "").trim().length > 0;
			if (!hasParamInput && !hasFreeText) {
				toast.error("Enter a result first - empty result cannot be sent. Fill the parameters or type the result.");
				return;
			}
			if ((labRequiredParams || []).length > 0 && !hasParamInput) {
				toast.error("Enter a result first - fill at least one parameter.");
				return;
			}
		}
		const g = gateFor(selectedOrder);
		if (!g.allowed) {
			toast.error("Cannot send - HELD: " + g.reason);
			setSelectedOrder(null);
			setEditingCompleted(false);
			setPendingDetail(null);
			setCompletedDetail(null);
			setHeldDetail(null);
			await loadLabOrders();
			setTab("pending");
			return;
		}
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
			} else safeValues = extraNotes;
			const thisSection = "=== TEST: " + thisTest + " ===\n" + safeValues + (pathologistRemarks.trim() ? "\nRemarks: " + pathologistRemarks.trim() : "");
			const cleaned = filterSentSections((selectedOrder.results ?? "").trim(), selectedOrder.tests, thisTest);
			let report = thisSection;
			if (cleaned) report = cleaned + "\n\n" + thisSection;
			const sentAfter = Array.from(/* @__PURE__ */ new Set([...alreadySent, thisTest]));
			const allSent = selectedOrder.tests.length ? selectedOrder.tests.every((tt) => sentAfter.includes(tt)) : true;
			const basePayload = {
				status: allSent ? "completed" : "in_progress",
				result_notes: report,
				result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
				handled_by: user?.id ?? null
			};
			let updateError = null;
			const try1 = await supabase.from("hospital_diagnostic_orders").update({
				...basePayload,
				result_path: uploadedUrl,
				result_image_url: uploadedUrl,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
			if (try1.error) {
				const m = String(try1.error.message || "").toLowerCase();
				if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) updateError = (await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single()).error;
				else updateError = try1.error;
			}
			try {
				if (labRequiredParams && labRequiredParams.length) {
					let itemId = null;
					try {
						const it = await supabase.from("lab_order_items").select("id,test_catalog_id,test_name").eq("lab_order_id", selectedOrder.id);
						if (it && !it.error && Array.isArray(it.data) && it.data.length) {
							const match = it.data.find((r) => String(r.test_name || "").toLowerCase().trim() === String(thisTest || "").toLowerCase().trim()) || it.data[0];
							if (match) itemId = match.id;
						}
					} catch {}
					if (itemId) {
						const rows = labRequiredParams.map((p) => ({
							lab_order_item_id: itemId,
							param_name: p.param_name || p.name,
							result_value: String(labParamValues[p.param_name || p.name] || ""),
							unit: p.unit || null
						}));
						try {
							await supabase.from("lab_order_results").delete().eq("lab_order_item_id", itemId);
						} catch {}
						const ins2 = await supabase.from("lab_order_results").insert(rows);
						if (ins2 && ins2.error) console.error("lab_order_results insert failed", ins2.error);
					}
				}
			} catch (e) {
				console.error("lab_order_results save failed", e);
			}
			if (updateError) {
				const dupMsg = String(updateError?.message || "").toLowerCase();
				if (dupMsg.includes("one_open_visit_per_patient") || dupMsg.includes("duplicate key")) {
					try {
						await supabase.from("hospital_diagnostic_orders").update({
							result_notes: report,
							result_uploaded_at: (/* @__PURE__ */ new Date()).toISOString(),
							handled_by: user?.id ?? null
						}).eq("id", selectedOrder.id).eq("hospital_id", hospitalId);
					} catch {}
					try {
						await supabase.from("hospital_lab_send_history").insert({
							hospital_id: hospitalId,
							order_id: selectedOrder.id,
							encounter_id: selectedOrder.encounter_id,
							hospital_patient_id: selectedOrder.hospital_patient_id,
							test_name: thisTest,
							sent_by_name: myName,
							sent_by_role: myRole,
							sent_by_id: user?.id ?? null,
							sent_at: (/* @__PURE__ */ new Date()).toISOString(),
							remarks: pathologistRemarks.trim() || "Already sent - Doctor already had patient open"
						});
					} catch {}
					const recDup = {
						id: "local-dup-" + Date.now(),
						order_id: selectedOrder.id,
						test_name: thisTest,
						sent_by_name: myName,
						sent_by_role: myRole,
						sent_at: (/* @__PURE__ */ new Date()).toISOString(),
						remarks: "Already sent"
					};
					setSendHistory((prev) => ({
						...prev,
						[selectedOrder.id]: [recDup, ...prev[selectedOrder.id] || []]
					}));
					setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? {
						...o,
						status: allSent ? "completed" : "in_progress",
						results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + thisTest + " ===\n" + (labValues.trim() || "Result already sent - Doctor already has this patient open.")
					} : o));
					toast.success("Result already sent - Doctor already has this patient open. Removed from Pending - it is in Completed.");
					setSelectedOrder(null);
					setEditingCompleted(false);
					setPendingDetail(null);
					setCompletedDetail(null);
					setHeldDetail(null);
					await loadLabOrders();
					setTab("pending");
					return;
				}
				throw updateError;
			}
			try {
				await supabase.from("hospital_lab_send_history").insert({
					hospital_id: hospitalId,
					order_id: selectedOrder.id,
					encounter_id: selectedOrder.encounter_id,
					hospital_patient_id: selectedOrder.hospital_patient_id,
					test_name: thisTest,
					sent_by_name: myName,
					sent_by_role: myRole,
					sent_by_id: user?.id ?? null,
					sent_at: (/* @__PURE__ */ new Date()).toISOString(),
					remarks: pathologistRemarks.trim() || null
				});
			} catch {}
			const rec = {
				id: "local-" + Date.now(),
				order_id: selectedOrder.id,
				test_name: thisTest,
				sent_by_name: myName,
				sent_by_role: myRole,
				sent_at: (/* @__PURE__ */ new Date()).toISOString(),
				remarks: pathologistRemarks.trim()
			};
			setSendHistory((prev) => ({
				...prev,
				[selectedOrder.id]: [rec, ...prev[selectedOrder.id] || []]
			}));
			if (allSent && selectedOrder.encounter_id) {
				const { error: encError } = await supabase.from("hospital_encounters").update({
					stage: "review",
					status: "waiting_for_review"
				}).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
				if (encError) {
					const em = String(encError.message || "").toLowerCase();
					if (!(em.includes("one_open_visit_per_patient") || em.includes("duplicate key"))) toast.error("Result saved but encounter not moved to review: " + encError.message);
				}
			}
			if (allSent) {
				playNotificationSound();
				toast.success(editingCompleted ? "Corrected report saved and RE-SENT TO DOCTOR - saved in Completed. Back to Pending list." : "Last result SENT TO DOCTOR - patient leaves Pending, saved in Completed. Back to Pending list.");
			} else {
				playNotificationSound();
				toast.success("Result for " + thisTest + " SENT TO DOCTOR - saved in Completed. " + (selectedOrder.tests.length - sentAfter.length) + " result(s) still remaining for this patient. Pending count went down by 1.");
			}
			setSelectedOrder(null);
			setEditingCompleted(false);
			setPendingDetail(null);
			setCompletedDetail(null);
			setHeldDetail(null);
			await loadLabOrders();
			setTab("pending");
		} catch (error) {
			const em = String(error?.message || error || "").toLowerCase();
			if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
				try {
					if (selectedOrder) await supabase.from("hospital_lab_send_history").insert({
						hospital_id: hospitalId,
						order_id: selectedOrder.id,
						encounter_id: selectedOrder.encounter_id,
						hospital_patient_id: selectedOrder.hospital_patient_id,
						test_name: selectedTest ?? selectedOrder.tests.join(", "),
						sent_by_name: myName,
						sent_by_role: myRole,
						sent_by_id: user?.id ?? null,
						sent_at: (/* @__PURE__ */ new Date()).toISOString(),
						remarks: "Already sent - Doctor already had patient open"
					});
				} catch {}
				if (selectedOrder) {
					const _t = selectedTest ?? selectedOrder.tests.join(", ");
					const recCatch = {
						id: "local-dup2-" + Date.now(),
						order_id: selectedOrder.id,
						test_name: _t,
						sent_by_name: myName,
						sent_by_role: myRole,
						sent_at: (/* @__PURE__ */ new Date()).toISOString(),
						remarks: "Already sent"
					};
					setSendHistory((prev) => ({
						...prev,
						[selectedOrder.id]: [recCatch, ...prev[selectedOrder.id] || []]
					}));
					setOrders((prev) => prev.map((o) => o.id === selectedOrder.id ? {
						...o,
						status: "completed",
						results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + _t + " ===\nResult already sent - Doctor already has this patient open."
					} : o));
				}
				toast.success("Result already sent - Doctor already has this patient open. Removed from Pending - it is in Completed.");
				setSelectedOrder(null);
				setEditingCompleted(false);
				setPendingDetail(null);
				setCompletedDetail(null);
				setHeldDetail(null);
				await loadLabOrders();
				setTab("pending");
			} else toast.error(labReportError(error));
		} finally {
			setUploading(false);
		}
	}
	async function handleForceRemoveFromPending(order, testName) {
		if (!hospitalId) return;
		if (!window.confirm("Mark '" + testName + "' for " + (order.patient?.full_name || "this patient") + " as ALREADY SENT and remove it from Pending? It will stay in Completed.")) return;
		try {
			await supabase.from("hospital_lab_send_history").insert({
				hospital_id: hospitalId,
				order_id: order.id,
				encounter_id: order.encounter_id,
				hospital_patient_id: order.hospital_patient_id,
				test_name: testName,
				sent_by_name: myName,
				sent_by_role: myRole,
				sent_by_id: user?.id ?? null,
				sent_at: (/* @__PURE__ */ new Date()).toISOString(),
				remarks: "Force-removed from Pending - already sent"
			});
		} catch {}
		const recF = {
			id: "local-force-" + Date.now(),
			order_id: order.id,
			test_name: testName,
			sent_by_name: myName,
			sent_by_role: myRole,
			sent_at: (/* @__PURE__ */ new Date()).toISOString(),
			remarks: "Force-removed"
		};
		setSendHistory((prev) => ({
			...prev,
			[order.id]: [recF, ...prev[order.id] || []]
		}));
		setOrders((prev) => prev.map((o) => {
			if (o.id !== order.id) return o;
			const sentAfterF = Array.from(/* @__PURE__ */ new Set([...sentTestsOf(o), testName]));
			const allF = o.tests.length ? o.tests.every((tt) => sentAfterF.some((s) => testNamesMatch(s, tt) || s === tt)) : true;
			return {
				...o,
				status: allF ? "completed" : "in_progress",
				results: (o.results ? o.results + "\n\n" : "") + "=== TEST: " + testName + " ===\nAlready sent - removed from Pending by Lab."
			};
		}));
		toast.success("Removed from Pending - '" + testName + "' is now in Completed.");
		await loadLabOrders();
	}
	function preparerNameFor(order) {
		const hist = sendHistory[order.id];
		if (hist && hist.length) return hist[0].sent_by_name + (hist[0].sent_by_role ? " (" + hist[0].sent_by_role + ")" : "");
		if (order.handled_by && staffNames[order.handled_by]) return staffNames[order.handled_by] + (staffRoles[order.handled_by] ? " (" + staffRoles[order.handled_by] + ")" : "");
		if (order.handled_by === user?.id) return myName + " (" + myRole + ")";
		return "Lab Staff";
	}
	function printOrder(order) {
		const g = gateFor(order);
		if (!g.allowed) {
			toast.error("Cannot print - HELD: " + g.reason);
			setHeldDetail(order);
			setTab("held");
			return;
		}
		const sentOnly = onlySentReport(order);
		reportSections(sentOnly);
		const hist = sendHistory[order.id] || [];
		const preparer = preparerNameFor(order);
		const logoHtml = hospitalLogo ? "<img src=\"" + hospitalLogo + "\" style=\"height:64px;width:64px;object-fit:contain;border-radius:8px;\" />" : "<div style=\"width:64px;height:64px;background:#0056D2;color:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;\">H</div>";
		let histHtml = "";
		if (hist.length) for (const h of hist) histHtml += "<tr><td style='padding:6px;border:1px solid #ddd;'>" + h.test_name + "</td><td style='padding:6px;border:1px solid #ddd;'>" + h.sent_by_name + (h.sent_by_role ? " (" + h.sent_by_role + ")" : "") + "</td><td style='padding:6px;border:1px solid #ddd;'>" + fmtDateTime(h.sent_at) + "</td></tr>";
		else histHtml = "<tr><td colspan='3' style='padding:8px;border:1px solid #ddd;'>" + preparer + " - " + fmtDateTime(order.result_uploaded_at || order.created_at) + "</td></tr>";
		const lines = [];
		lines.push("<!DOCTYPE html><html><head><title>Lab Result - " + (order.patient?.full_name || "Patient") + "</title>");
		lines.push("<style>body{font-family:Arial,sans-serif;padding:24px;color:#111} .head{display:flex;gap:16px;align-items:center;border-bottom:4px solid #0056D2;padding-bottom:12px} .blue{color:#0056D2} table{width:100%;border-collapse:collapse;margin-top:12px} th{background:#0056D2;color:#fff;padding:8px;text-align:left} td{padding:6px;border:1px solid #ddd} .box{border:2px solid #0056D2;border-radius:12px;padding:14px;margin-top:12px} .footer{margin-top:24px;display:flex;justify-content:space-between;border-top:2px solid #0056D2;padding-top:12px} @media print{.noprint{display:none}}</style></head><body>");
		lines.push("<button class='noprint' onclick='window.print()' style='background:#0056D2;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-weight:900;cursor:pointer;'>Print / Save PDF</button>");
		lines.push("<div class='head'>" + logoHtml + "<div><h1 style='margin:0;font-size:26px;'>" + hospitalName + "</h1>");
		lines.push("<p style='margin:2px 0;color:#444;'>" + hospitalAddress + (hospitalPhone ? " - Tel: " + hospitalPhone : "") + (hospitalEmail ? " - " + hospitalEmail : "") + "</p>");
		lines.push("<p style='margin:2px 0;font-weight:900;color:#0056D2;'>LABORATORY RESULT - PAID / APPROVED</p></div></div>");
		const dxPrint = getDiagnosisText(order);
		lines.push("<div class='box'><b>Patient:</b> " + (order.patient?.full_name || "-") + " | <b>MRN:</b> " + (order.patient?.mrn || order.patient?.patient_code || "-") + " | <b>Gender:</b> " + (order.patient?.gender || "-") + " | <b>Phone:</b> " + (order.patient?.phone || "-") + " | <b>DOB:</b> " + fmtDateOnly(order.patient?.date_of_birth) + "<br/><b>" + hmoLine(order.patient, order) + "</b> | <b>Payer:</b> " + (order.payer_type || order.patient?.payer_type || "-") + " | <b>Payment:</b> " + (order.payment_status || "-") + " | <b>Vetting / Approval:</b> " + (order.nhis_vetting_status || order.hmo_approval_status || order.release_status || "-") + "<br/><b>Doctor Diagnosis:</b> " + (dxPrint || "-") + "<br/><b>Tests:</b> " + (order.tests || []).join(", ") + "<br/><b>Requested:</b> " + fmtDateTime(order.created_at) + " | <b>Reported:</b> " + fmtDateTime(order.result_uploaded_at || order.created_at) + "<br/><b>Clinical notes:</b> " + (order.clinical_notes || "-") + "</div>");
		lines.push("<h3 class='blue'>Result</h3>");
		lines.push("<pre style='white-space:pre-wrap;background:#F0F7FF;border:1px solid #BFD9FF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;'>" + escapeHtml(cleanLabResultText(sentOnly).join("\n") || "No values recorded") + "</pre>");
		if (order.result_image_url) lines.push("<p><a href='" + order.result_image_url + "' target='_blank'>View attached report</a></p>");
		lines.push("<h3 class='blue'>SEND HISTORY - WHO PREPARED / SENT THIS RESULT</h3><table><tr><th>Test</th><th>Prepared and Sent By (Staff Profile Name)</th><th>Date / Time Sent</th></tr>" + histHtml + "</table>");
		lines.push("<div class='footer'><div><b>Prepared / Worked on sample by:</b><br/><span style='font-size:18px;font-weight:900;'>" + preparer + "</span><br/><span style='color:#555;'>Lab Scientist</span><br/><br/>Signature: ___________________</div><div><b>Hospital:</b><br/>" + hospitalName + "<br/>" + hospitalAddress + "<br/>" + (hospitalPhone || "") + "</div></div>");
		lines.push("<p style='text-align:center;color:#777;font-size:12px;margin-top:16px;'>This result was generated from " + hospitalName + " Laboratory. Verify with hospital stamp.</p></body></html>");
		const html = lines.join("");
		const w = window.open("", "_blank");
		if (!w) {
			toast.error("Popup blocked - allow popups to print");
			return;
		}
		w.document.write(html);
		w.document.close();
		w.focus();
	}
	const pendingOrders = orders.filter((o) => remainingTestsOf(o).length > 0);
	const completedOrders = orders.filter((o) => sentTestsOf(o).length > 0);
	orders.filter((o) => sentTestsOf(o).length > 0 && remainingTestsOf(o).length === 0);
	const pendingTestEntries = (0, import_react.useMemo)(() => {
		const out = [];
		for (const o of pendingOrders) for (const t of remainingTestsOf(o)) out.push({
			order: o,
			testName: t,
			key: o.id + "::" + t
		});
		return out;
	}, [pendingOrders]);
	const completedTestEntries = (0, import_react.useMemo)(() => {
		const out = [];
		for (const o of completedOrders) for (const t of sentTestsOf(o)) out.push({
			order: o,
			testName: t,
			key: o.id + "::" + t
		});
		return out;
	}, [completedOrders]);
	new Set(pendingTestEntries.map((e) => e.order.id)).size;
	(0, import_react.useEffect)(() => {
		const n = pendingTestEntries.length;
		if (prevPendingCountRef.current > 0 && n > prevPendingCountRef.current) playNotificationSound();
		prevPendingCountRef.current = n;
	}, [pendingTestEntries]);
	const pendingSent = pendingDetail ? sentTestsOf(pendingDetail) : [];
	const completedSentOnly = completedDetail ? onlySentReport(completedDetail) : "";
	reportSections(completedSentOnly);
	const pendingSentOnly = pendingDetail ? onlySentReport(pendingDetail) : "";
	function filteredBySearch(list) {
		const term = query.trim().toLowerCase();
		if (!term) return list;
		return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || hmoNameOf(o.patient, o).toLowerCase().includes(term) || (o.patient?.phone || "").toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
	}
	function filteredHeld(list) {
		const term = query.trim().toLowerCase();
		if (!term) return list;
		return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || hmoNameOf(o.patient, o).toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
	}
	const completedFiltered = (0, import_react.useMemo)(() => {
		const hasSearch = Boolean(query.trim());
		if (completedDateFilter === "hidden" && !hasSearch) return [];
		let list = filteredBySearch(completedOrders);
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		const yest = new Date(today);
		yest.setDate(yest.getDate() - 1);
		const d7 = new Date(today);
		d7.setDate(d7.getDate() - 7);
		const d30 = new Date(today);
		d30.setDate(d30.getDate() - 30);
		if (completedDateFilter === "hidden" || completedDateFilter === "all") {} else if (completedDateFilter === "today") list = list.filter((o) => new Date(o.result_uploaded_at || o.created_at) >= today);
		else if (completedDateFilter === "yesterday") list = list.filter((o) => {
			const d = new Date(o.result_uploaded_at || o.created_at);
			return d >= yest && d < today;
		});
		else if (completedDateFilter === "7days") list = list.filter((o) => new Date(o.result_uploaded_at || o.created_at) >= d7);
		else if (completedDateFilter === "30days") list = list.filter((o) => new Date(o.result_uploaded_at || o.created_at) >= d30);
		else if (completedDateFilter === "custom" && completedCustomDate) list = list.filter((o) => String(o.result_uploaded_at || o.created_at || "").slice(0, 10) === completedCustomDate);
		return list;
	}, [
		completedOrders,
		query,
		completedDateFilter,
		completedCustomDate
	]);
	const pendingFiltered = (0, import_react.useMemo)(() => {
		const term = query.trim().toLowerCase();
		if (!term) return pendingTestEntries;
		return pendingTestEntries.filter((e) => (e.order.patient?.full_name || "").toLowerCase().includes(term) || (e.order.patient?.mrn || "").toLowerCase().includes(term) || hmoNameOf(e.order.patient, e.order).toLowerCase().includes(term) || (e.order.patient?.phone || "").toLowerCase().includes(term) || e.testName.toLowerCase().includes(term) || e.order.tests.join(" ").toLowerCase().includes(term));
	}, [pendingTestEntries, query]);
	const heldFiltered = (0, import_react.useMemo)(() => filteredHeld(heldOrders), [heldOrders, query]);
	const completedTotalPages = Math.max(1, Math.ceil(completedFiltered.length / PAGE_SIZE));
	const completedSafePage = Math.min(completedPage, completedTotalPages);
	const completedPageItems = completedFiltered.slice((completedSafePage - 1) * PAGE_SIZE, completedSafePage * PAGE_SIZE);
	const pendingTotalPages = Math.max(1, Math.ceil(pendingFiltered.length / PAGE_SIZE));
	const pendingSafePage = Math.min(pendingPage, pendingTotalPages);
	const pendingPageItems = pendingFiltered.slice((pendingSafePage - 1) * PAGE_SIZE, pendingSafePage * PAGE_SIZE);
	(0, import_react.useEffect)(() => {
		setCompletedPage(1);
	}, [
		query,
		completedDateFilter,
		completedCustomDate
	]);
	(0, import_react.useEffect)(() => {
		setPendingPage(1);
	}, [query]);
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const todayOrders = (0, import_react.useMemo)(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
	(0, import_react.useMemo)(() => orders.filter((o) => o.status === "in_progress"), [orders]);
	const trend = (0, import_react.useMemo)(() => {
		const out = [];
		for (let i = 6; i >= 0; i--) {
			const d = /* @__PURE__ */ new Date();
			d.setDate(d.getDate() - i);
			const key = d.toISOString().slice(0, 10);
			const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key);
			out.push({
				label: d.toLocaleDateString("en-NG", { weekday: "short" }),
				total: day.length,
				completed: day.filter((x) => x.status === "completed").length
			});
		}
		return out;
	}, [orders]);
	const maxTrend = Math.max(1, ...trend.map((t) => t.total));
	const byTest = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const o of orders) for (const t of o.tests) m.set(t, (m.get(t) || 0) + 1);
		const total = Math.max(1, [...m.values()].reduce((a, b) => a + b, 0));
		return [...m.entries()].map(([name, count]) => ({
			name,
			count,
			pct: Math.round(count / total * 100)
		})).sort((a, b) => b.count - a.count).slice(0, 5);
	}, [orders]);
	const totalTestCount = orders.reduce((a, o) => a + (o.tests && o.tests.length ? o.tests.length : 1), 0);
	const sentTestCount = completedTestEntries.length;
	const completionPct = totalTestCount ? Math.round(sentTestCount / totalTestCount * 100) : 0;
	if (roleChecked && !amILab) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Laboratory Suite",
		description: "Lab only.",
		allowed: [
			"lab_scientist",
			"lab_technician",
			"lab_tech",
			"lab_admin",
			"laboratory",
			"lab",
			"pathologist",
			"hospital_admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-lg mx-auto rounded-3xl p-6 text-center",
				style: {
					backgroundColor: "#FEF2F2",
					border: "2px solid #FCA5A5"
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-black",
						style: { color: "#991B1B" },
						children: "⛔ Not Your Assigned Page"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold mt-2",
						style: { color: "#7F1D1D" },
						children: "This page is for Laboratory staff only."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm mt-2",
						style: { color: "#0F172A" },
						children: [
							"Your role is: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								myRole,
								" (",
								myRoleNorm || "unknown",
								")"
							] }),
							". You must stay on your own assigned page. Lab orders are hidden from other roles."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							window.location.href = "/hospital";
						},
						className: "mt-4 px-6 py-3 rounded-full font-black",
						style: {
							backgroundColor: "#0056D2",
							color: "#FFFFFF"
						},
						children: "Go To My Assigned Page"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs mt-3",
						style: { color: "#475569" },
						children: "If this is wrong, ask Hospital Admin to fix your role in Staff / Profiles."
					})
				]
			})
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HospitalPortalShell, {
		module: "private_emr",
		ctx,
		title: "Laboratory Suite",
		description: "Paid and approved lab orders only. Unpaid / unapproved orders stay on hold.",
		allowed: [
			"lab_scientist",
			"lab_technician",
			"lab_tech",
			"lab_admin",
			"laboratory",
			"lab",
			"pathologist",
			"hospital_admin"
		],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffSessionBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: "/* COLOR-SAFE: solid fallbacks for old browsers. Gradients are decoration only. */ .lab-solid-white{background-color:#FFFFFF;color:#0F172A} .lab-solid-blue{background-color:#0056D2;color:#FFFFFF} .lab-held{background-color:#FEF3C7;border:2px solid #F59E0B;color:#92400E} .lab-paid{background-color:#D1FAE5;border:2px solid #059669;color:#065F46} input,select,textarea{color:#0F172A} " }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-6 rounded-[28px] p-4 sm:p-6",
				style: PAGE_BG,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					value: tab,
					onValueChange: (v) => {
						setTab(v);
						setPendingDetail(null);
						setCompletedDetail(null);
						setHeldDetail(null);
					},
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col justify-between gap-3 sm:flex-row sm:items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "h-auto rounded-2xl p-1.5 flex flex-wrap shadow-sm",
								style: {
									backgroundColor: "#FFFFFF",
									border: "1px solid #E2E8F0"
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "dashboard",
										className: "rounded-xl cursor-pointer",
										style: { color: INK },
										children: "Dashboard"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "pending",
										className: "rounded-xl cursor-pointer",
										style: { color: INK },
										children: [
											"Pending - Paid (",
											pendingTestEntries.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "held",
										className: "rounded-xl cursor-pointer",
										style: { color: "#92400E" },
										children: [
											"Held - Not Paid / Not Approved (",
											heldOrders.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "completed",
										className: "rounded-xl cursor-pointer",
										style: { color: INK },
										children: [
											"Completed (",
											completedTestEntries.length,
											")"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-full sm:max-w-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search patient, MRN, HMO, or test",
									className: "rounded-xl pl-9",
									style: {
										backgroundColor: "#FFFFFF",
										color: INK,
										border: "1px solid #CBD5E1"
									}
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "dashboard",
							className: "mt-0 space-y-4",
							children: [
								heldOrders.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl p-4 flex gap-3 items-start",
									style: {
										backgroundColor: "#FEF3C7",
										border: "2px solid #F59E0B",
										color: "#92400E"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-6 h-6 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-black text-sm",
											children: [
												"⏸ ",
												heldOrders.length,
												" order(s) are HELD - waiting for Payment / Approval"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold mt-1",
											children: "They were sent by Doctor but are NOT in Lab yet. They will drop into Pending automatically after Cashier marks PAID (Private) or Vetting marks APPROVED (NHIS / HMO). Tap Held tab to see why each one is held. Do not enter results for them."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											onClick: () => setTab("held"),
											className: "mt-2 px-4 py-2 rounded-full font-black text-xs",
											style: {
												backgroundColor: "#D97706",
												color: "#FFFFFF"
											},
											children: "View Held Orders →"
										})
									] })]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Samples Today - Paid",
											value: todayOrders.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TestTubeDiagonal, { className: "h-6 w-6" }),
											tone: "blue",
											hint: "Open pending queue",
											onClick: () => setTab("pending")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Pending - Paid",
											value: pendingTestEntries.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-6 w-6" }),
											tone: "amber",
											hint: "Remaining results - goes down by 1 on each send",
											onClick: () => setTab("pending")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Held - Not Paid",
											value: heldOrders.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-6 w-6" }),
											tone: "amber",
											hint: "Open held - do not work",
											onClick: () => setTab("held")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MetricCard, {
											title: "Completed results",
											value: completedTestEntries.length,
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileCheck, { className: "h-6 w-6" }),
											tone: "teal",
											hint: "Sent results",
											onClick: () => setTab("completed")
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "rounded-3xl border-0 shadow-lg overflow-hidden cursor-pointer",
										style: CARD_BG,
										onClick: () => setTab("pending"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "px-5 py-4",
											style: grad("#0056D2", "#00A69C"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
												className: "text-sm font-black flex gap-2 items-center",
												style: { color: "#FFFFFF" },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4" }), " Throughput - Last 7 Days"]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
											className: "pt-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-end gap-2",
												children: trend.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 flex flex-col items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold",
															style: { color: INK },
															children: [
																t.completed,
																"/",
																t.total
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "w-full rounded-t-lg",
															style: {
																height: Math.max(8, t.total / maxTrend * 90) + "px",
																backgroundColor: t.completed === t.total && t.total > 0 ? TEAL : BLUE,
																opacity: t.total === 0 ? .25 : 1
															}
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															style: { color: MUTED },
															children: t.label
														})
													]
												}, t.label))
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "rounded-3xl border-0 shadow-lg overflow-hidden cursor-pointer",
										style: CARD_BG,
										onClick: () => setTab("pending"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "px-5 py-4",
											style: grad("#6D28D9", "#EC4899"),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-sm font-black",
												style: { color: "#FFFFFF" },
												children: "Test Volume by Test"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
											className: "space-y-2 pt-4",
											children: [
												byTest.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs",
													style: { color: MUTED },
													children: "No lab orders yet."
												}),
												byTest.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "break-words mr-2 font-bold",
														style: { color: INK },
														children: d.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
														style: { color: INK },
														children: [
															d.count,
															" - ",
															d.pct,
															"%"
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-2.5 rounded-full overflow-hidden mt-1",
													style: { backgroundColor: "#E2E8F0" },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-full rounded-full",
														style: {
															width: d.pct + "%",
															backgroundColor: BLUE
														}
													})
												})] }, d.name)),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-xs font-bold border-t pt-2",
													style: { color: INK },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Completion Rate" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [completionPct, "%"] })]
												})
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-3xl border-0 shadow-lg overflow-hidden",
									style: CARD_BG,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "px-5 py-4",
										style: {
											backgroundColor: "#D97706",
											backgroundImage: "linear-gradient(90deg,#F59E0B,#EA580C)",
											WebkitBackgroundImage: "-webkit-linear-gradient(90deg,#F59E0B,#EA580C)"
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
											className: "text-[15px] font-black",
											style: { color: "#FFFFFF" },
											children: "Recent Pending - Paid Only - Tap a name to open only that patient"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-3 pt-4",
										children: [pendingTestEntries.slice(0, 5).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold rounded-xl p-3",
											style: {
												backgroundColor: "#ECFDF5",
												border: "1px solid #6EE7B7",
												color: "#065F46"
											},
											children: "Nothing pending. All paid results sent."
										}), pendingTestEntries.slice(0, 5).map((entry, idx) => {
											const o = entry.order;
											const c = PENDING_COLORS[idx % PENDING_COLORS.length];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => {
													setPendingDetail(o);
													setTab("pending");
												},
												className: "w-full text-left flex justify-between gap-3 rounded-2xl p-4 items-center shadow-sm hover:shadow-md transition",
												style: {
													backgroundColor: c.cardBg,
													border: "2px solid " + c.cardBorder
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex items-center gap-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-11 w-11 rounded-full grid place-items-center font-black shrink-0 text-base",
														style: {
															backgroundColor: c.avatarBg,
															backgroundImage: "linear-gradient(135deg," + c.avatarBg + "," + c.avatarTo + ")",
															color: "#FFFFFF"
														},
														children: initials(o.patient?.full_name)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
																className: "block text-[15px] font-black leading-snug break-words underline underline-offset-4",
																style: { color: INK },
																children: [
																	o.patient?.full_name || "Patient",
																	" - MRN: ",
																	o.patient?.mrn || o.patient?.patient_code || "-"
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block text-[13px] font-medium mt-0.5 break-words",
																style: { color: MUTED },
																children: [
																	entry.testName,
																	" - ",
																	remainingTestsOf(o).length,
																	" result(s) remaining for this patient - ",
																	fmtDateTime(o.created_at)
																]
															}),
															getDiagnosisText(o) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block text-[12px] font-bold mt-0.5 break-words",
																style: { color: "#9A3412" },
																children: ["🩺 Dx: ", getDiagnosisText(o)]
															}) : null,
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "block text-[12px] font-black mt-0.5",
																style: { color: "#065F46" },
																children: [
																	"✅ ",
																	gateFor(o).label,
																	" \xA0|\xA0 ",
																	hmoLine(o.patient, o),
																	" \xA0|\xA0 Phone: ",
																	o.patient?.phone || "-"
																]
															})
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-[13px] rounded-full px-4 py-2 shrink-0 shadow",
													style: {
														backgroundColor: c.chipBg,
														color: "#FFFFFF"
													},
													children: "Open"
												})]
											}, entry.key);
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
							value: "held",
							className: "mt-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl p-4 mb-3",
								style: {
									backgroundColor: "#FEF3C7",
									border: "2px solid #F59E0B",
									color: "#92400E"
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-black text-sm",
									children: [
										"⏸ Held - ",
										heldFiltered.length,
										" order(s) - Waiting for Payment / Approval"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold mt-1",
									children: "These were sent by Doctor but have NOT dropped into Lab. Lab cannot enter results for them. Once Cashier marks PAID (Private) or Vetting marks APPROVED (NHIS / HMO), they will move to Pending automatically on Refresh."
								})]
							}), heldDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-3xl border-0 shadow-lg overflow-hidden",
								style: CARD_BG,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-5 py-4 flex flex-wrap justify-between gap-3 items-center",
									style: { backgroundColor: "#92400E" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											onClick: () => setHeldDetail(null),
											className: "rounded-full h-9 text-xs font-black gap-1",
											style: {
												backgroundColor: "#FFFFFF",
												color: "#92400E",
												border: "1px solid #FFFFFF"
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Go Back to Held List"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-lg font-black mt-3 break-words",
											style: { color: "#FFFFFF" },
											children: [heldDetail.patient?.full_name, " - HELD, NOT IN LAB"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-bold",
											style: { color: "#FFFFFF" },
											children: [
												"MRN: ",
												heldDetail.patient?.mrn || heldDetail.patient?.patient_code || "-",
												" - Phone: ",
												heldDetail.patient?.phone || "-",
												" - DOB: ",
												fmtDateOnly(heldDetail.patient?.date_of_birth)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-bold",
											style: { color: "#FFFFFF" },
											children: [
												hmoLine(heldDetail.patient, heldDetail),
												" \xA0|\xA0 Payer: ",
												heldDetail.payer_type || "-",
												" \xA0|\xA0 Payment: ",
												heldDetail.payment_status || "-",
												" \xA0|\xA0 Vetting: ",
												heldDetail.nhis_vetting_status || heldDetail.hmo_approval_status || "-",
												" \xA0|\xA0 Release: ",
												heldDetail.release_status || "-"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "font-black rounded-full",
										style: {
											backgroundColor: "#FFFFFF",
											color: "#92400E"
										},
										children: heldDetail._holdLabel || "Held"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "space-y-4 pt-5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl p-4",
										style: {
											backgroundColor: "#FEF2F2",
											border: "2px solid #FCA5A5"
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-black text-sm",
												style: { color: "#991B1B" },
												children: ["⛔ DO NOT WORK ON THIS IN LAB - ", heldDetail._holdLabel || "Held"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-bold mt-1",
												style: { color: "#7F1D1D" },
												children: heldDetail._holdReason || heldDetail._holdLabel
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm mt-2",
												style: { color: INK },
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Tests requested:" }),
													" ",
													heldDetail.tests.join(", ")
												]
											}),
											getDiagnosisText(heldDetail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm mt-1 font-bold",
												style: { color: "#9A3412" },
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Doctor Diagnosis:" }),
													" ",
													getDiagnosisText(heldDetail)
												]
											}) : null,
											heldDetail.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm mt-1",
												style: { color: MUTED },
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Doctor notes:" }),
													" ",
													heldDetail.clinical_notes
												]
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-black mt-3",
												style: { color: "#92400E" },
												children: "What to do: Send patient / file back to Cashier (if Private - pay) or to Vetting (if NHIS / HMO - approve). Lab will see it in Pending after that."
											})
										]
									})
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!loading && !heldFiltered.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
								className: "p-10 text-center text-sm font-medium",
								style: {
									backgroundColor: "#ECFDF5",
									color: "#065F46"
								},
								children: "No held orders. Every request is Paid / Approved."
							}) }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3",
								children: heldFiltered.map((order, idx) => {
									PENDING_COLORS[idx % PENDING_COLORS.length];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setHeldDetail(order),
										className: "w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm hover:shadow-md transition",
										style: {
											backgroundColor: "#FFFBEB",
											border: "2px solid #FCD34D"
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-11 w-11 shrink-0 rounded-full grid place-items-center font-black",
												style: {
													backgroundColor: "#D97706",
													color: "#FFFFFF"
												},
												children: "⏸"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black text-[15px] leading-snug break-words underline underline-offset-4",
														style: { color: INK },
														children: order.patient?.full_name ?? "Unknown patient"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[13px] font-medium mt-0.5 break-words",
														style: { color: MUTED },
														children: [
															"MRN: ",
															order.patient?.mrn || order.patient?.patient_code || "-",
															" - ",
															order.tests.join(", "),
															" - ",
															fmtDateTime(order.created_at)
														]
													}),
													getDiagnosisText(order) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[12px] font-bold mt-0.5 break-words",
														style: { color: "#9A3412" },
														children: ["🩺 Dx: ", getDiagnosisText(order)]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[12px] font-black mt-0.5",
														style: { color: "#92400E" },
														children: [
															order._holdLabel || "Held",
															" - ",
															order._holdReason || ""
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[12px] font-bold",
														style: { color: "#065F46" },
														children: hmoLine(order.patient, order)
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "rounded-full font-bold",
												style: {
													backgroundColor: "#FEF3C7",
													color: "#92400E",
													border: "1px solid #F59E0B"
												},
												children: "Held"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "hidden sm:inline-flex items-center gap-1 text-xs font-black",
												style: { color: "#92400E" },
												children: "Why Held →"
											})]
										})]
									}, order.id);
								})
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "pending",
							className: "mt-0",
							children: pendingDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-3xl border-0 shadow-lg overflow-hidden",
								style: CARD_BG,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-5 py-4 flex flex-wrap justify-between gap-3 items-center",
									style: grad("#0056D2", "#6D28D9"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											onClick: () => setPendingDetail(null),
											className: "rounded-full h-9 text-xs font-black gap-1",
											style: {
												backgroundColor: "#FFFFFF",
												color: "#0056D2",
												border: "1px solid #FFFFFF"
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Go Back to Pending Names"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-lg font-black mt-3 break-words",
											style: { color: "#FFFFFF" },
											children: [
												pendingDetail.patient?.full_name,
												" - Patient Request Only - ",
												remainingTestsOf(pendingDetail).length,
												" result(s) remaining"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-bold",
											style: { color: "#FFFFFF" },
											children: [
												"MRN: ",
												pendingDetail.patient?.mrn || pendingDetail.patient?.patient_code || "-",
												" - Phone: ",
												pendingDetail.patient?.phone || "-",
												" - DOB: ",
												fmtDateOnly(pendingDetail.patient?.date_of_birth),
												" - Gender: ",
												pendingDetail.patient?.gender || "-",
												" - Requested: ",
												fmtDateTime(pendingDetail.created_at)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-black",
											style: { color: "#FFFFFF" },
											children: [
												"✅ ",
												gateFor(pendingDetail).label,
												" \xA0|\xA0 ",
												hmoLine(pendingDetail.patient, pendingDetail),
												" \xA0|\xA0 Payer: ",
												pendingDetail.payer_type || "-",
												" \xA0|\xA0 Payment: ",
												pendingDetail.payment_status || "-",
												" \xA0|\xA0 Vetting: ",
												pendingDetail.nhis_vetting_status || pendingDetail.hmo_approval_status || pendingDetail.release_status || "-"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "font-black rounded-full",
										style: {
											backgroundColor: "#FFFFFF",
											color: "#0056D2"
										},
										children: pendingDetail.status.replaceAll("_", " ")
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-4 pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-4",
											style: {
												backgroundColor: "#EFF6FF",
												border: "1px solid #BFDBFE"
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-black",
													style: { color: BLUE },
													children: [
														"Tests for this patient only - ",
														remainingTestsOf(pendingDetail).length,
														" remaining, ",
														sentTestsOf(pendingDetail).length,
														" already sent:"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm mt-1",
													style: { color: INK },
													children: pendingDetail.tests.join(", ") || "No tests listed"
												}),
												getDiagnosisText(pendingDetail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-xl p-3 mt-2",
													style: {
														backgroundColor: "#FFF7ED",
														border: "2px solid #FDBA74"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-sm font-black",
														style: { color: "#9A3412" },
														children: "🩺 Doctor Diagnosis (came with this request):"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-sm mt-1 font-bold",
														style: { color: INK },
														children: getDiagnosisText(pendingDetail)
													})]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm mt-2",
													style: { color: MUTED },
													children: "Doctor Diagnosis: - (no diagnosis written on this request)"
												}),
												pendingDetail.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-2",
													style: { color: MUTED },
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Doctor notes:" }),
														" ",
														pendingDetail.clinical_notes
													]
												}) : null
											]
										}),
										pendingDetail.tests.map((testName, tIdx) => {
											const isSent = pendingSent.includes(testName);
											const cc = PENDING_COLORS[tIdx % PENDING_COLORS.length];
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-3 rounded-2xl p-4 shadow-sm",
												style: {
													backgroundColor: "#FFFFFF",
													border: "2px solid " + cc.cardBorder
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-black text-[15px] break-words",
													style: { color: INK },
													children: testName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] font-medium",
													style: { color: MUTED },
													children: isSent ? "Already sent to doctor - open in Completed to edit / resend" : "Not sent yet - tap to enter values, then tap SEND RESULT TO DOCTOR in the editor"
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2 shrink-0 flex-col sm:flex-row items-end sm:items-center",
													children: [
														isSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															className: "font-black rounded-full",
															style: {
																backgroundColor: "#EFF6FF",
																color: BLUE
															},
															children: "Sent"
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															type: "button",
															disabled: isSent,
															onClick: () => openOrder(pendingDetail, false, testName),
															className: "gap-2 rounded-xl font-black text-white cursor-pointer disabled:opacity-50 shadow",
															style: isSent ? {
																backgroundColor: "#94A3B8",
																color: "#FFFFFF"
															} : SEND_SOLID,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), isSent ? "Sent to Doctor" : "Enter Result + Send to Doctor"]
														}),
														!isSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => void handleForceRemoveFromPending(pendingDetail, testName),
															className: "text-[11px] font-black underline cursor-pointer px-2 py-1 rounded-full",
															style: {
																color: "#047857",
																backgroundColor: "#ECFDF5",
																border: "1px solid #6EE7B7"
															},
															children: "Already Sent? Remove from Pending"
														}) : null
													]
												})]
											}, testName);
										}),
										pendingDetail.results && cleanLabResultText(pendingSentOnly).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-black mb-2",
											style: { color: INK },
											children: "Already sent:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-2xl p-4 text-sm leading-relaxed",
											style: {
												backgroundColor: "#F8FAFC",
												border: "1px solid #E2E8F0",
												color: INK
											},
											children: cleanLabResultText(pendingSentOnly).map((ln, li) => {
												const ci = String(ln).indexOf(":");
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold",
													children: ci > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [String(ln).slice(0, ci), ":"] }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black",
															children: String(ln).slice(ci + 1).trim()
														})
													] }) : String(ln)
												}, li);
											})
										})] }) : null
									]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-center mb-3 flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-bold",
										style: { color: INK },
										children: [
											"Pending - Paid Only - Page ",
											pendingSafePage,
											" of ",
											pendingTotalPages,
											" - ",
											pendingFiltered.length,
											" result(s) remaining - ",
											new Set(pendingFiltered.map((e) => e.order.id)).size,
											" patient(s)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: pendingSafePage <= 1,
											onClick: () => setPendingPage((p) => Math.max(1, p - 1)),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Prev"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											className: "rounded-full cursor-pointer",
											disabled: pendingSafePage >= pendingTotalPages,
											onClick: () => setPendingPage((p) => Math.min(pendingTotalPages, p + 1)),
											children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
										})]
									})]
								}),
								loading && !pendingPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-8 text-center text-sm font-medium",
									style: {
										backgroundColor: "#F8FAFC",
										color: MUTED
									},
									children: "Loading lab orders…"
								}) }) : null,
								!loading && !pendingPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-10 text-center text-sm font-medium",
									style: {
										backgroundColor: "#F8FAFC",
										color: MUTED
									},
									children: "No pending paid lab orders found. Unpaid orders are in Held tab."
								}) }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: pendingPageItems.map((entry, idx) => {
										const order = entry.order;
										const c = PENDING_COLORS[idx % PENDING_COLORS.length];
										const remForPatient = remainingTestsOf(order).length;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "w-full flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm hover:shadow-md transition",
											style: {
												backgroundColor: c.cardBg,
												border: "2px solid " + c.cardBorder
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setPendingDetail(order),
												className: "flex-1 text-left flex items-center gap-3 min-w-0 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "h-11 w-11 shrink-0 rounded-full grid place-items-center font-black",
													style: {
														backgroundColor: c.avatarBg,
														backgroundImage: "linear-gradient(135deg," + c.avatarBg + "," + c.avatarTo + ")",
														color: "#FFFFFF"
													},
													children: initials(order.patient?.full_name)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "font-black text-[15px] leading-snug break-words underline underline-offset-4",
															style: { color: INK },
															children: order.patient?.full_name ?? "Unknown patient"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[13px] font-bold mt-0.5 break-words",
															style: { color: INK },
															children: ["▶ ", entry.testName]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[13px] font-medium mt-0.5 break-words",
															style: { color: MUTED },
															children: [
																"MRN: ",
																order.patient?.mrn || order.patient?.patient_code || "-",
																" - ",
																remForPatient,
																" result(s) remaining for this patient - ",
																fmtDateTime(order.created_at)
															]
														}),
														getDiagnosisText(order) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[12px] font-bold mt-0.5 break-words",
															style: { color: "#9A3412" },
															children: ["🩺 Dx: ", getDiagnosisText(order)]
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[12px] font-black",
															style: { color: "#065F46" },
															children: [
																"✅ ",
																gateFor(order).label,
																" \xA0|\xA0 ",
																hmoLine(order.patient, order),
																" \xA0|\xA0 Phone: ",
																order.patient?.phone || "-"
															]
														})
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 shrink-0 flex-col sm:flex-row",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "secondary",
														className: "rounded-full font-bold",
														style: {
															backgroundColor: "#FFFFFF",
															color: INK
														},
														children: order.status.replaceAll("_", " ")
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														type: "button",
														disabled: sentTestsOf(order).some((s) => testNamesMatch(s, entry.testName)),
														onClick: () => openOrder(order, false, entry.testName),
														className: "gap-1 rounded-xl font-black text-white cursor-pointer text-xs px-3 py-2 disabled:opacity-50",
														style: SEND_SOLID,
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }),
															" Send ",
															entry.testName
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => void handleForceRemoveFromPending(order, entry.testName),
														className: "text-[11px] font-black underline cursor-pointer px-2 py-1 rounded-full",
														style: {
															color: "#047857",
															backgroundColor: "#ECFDF5",
															border: "1px solid #6EE7B7"
														},
														children: "Already Sent? Remove"
													})
												]
											})]
										}, entry.key);
									})
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "completed",
							className: "mt-0",
							children: completedDetail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "rounded-3xl border-0 shadow-lg overflow-hidden",
								style: CARD_BG,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-5 py-4 flex flex-wrap justify-between gap-3 items-center",
									style: grad("#059669", "#0D9488"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											onClick: () => setCompletedDetail(null),
											className: "rounded-full h-9 text-xs font-black gap-1",
											style: {
												backgroundColor: "#FFFFFF",
												color: "#047857",
												border: "1px solid #FFFFFF"
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Go Back to Completed Names"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
											className: "text-lg font-black mt-3 break-words",
											style: { color: "#FFFFFF" },
											children: [completedDetail.patient?.full_name, " - Completed Result Only"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-bold",
											style: { color: "#FFFFFF" },
											children: [
												"MRN: ",
												completedDetail.patient?.mrn || completedDetail.patient?.patient_code || "-",
												" - Phone: ",
												completedDetail.patient?.phone || "-",
												" - DOB: ",
												fmtDateOnly(completedDetail.patient?.date_of_birth),
												" - Gender: ",
												completedDetail.patient?.gender || "-",
												" - Reported: ",
												fmtDateTime(completedDetail.result_uploaded_at || completedDetail.created_at)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-0.5 font-black",
											style: { color: "#FFFFFF" },
											children: [
												hmoLine(completedDetail.patient, completedDetail),
												" \xA0|\xA0 Payer: ",
												completedDetail.payer_type || "-",
												" \xA0|\xA0 Payment: ",
												completedDetail.payment_status || "-"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: () => printOrder(completedDetail),
										className: "gap-2 rounded-full font-black",
										style: {
											backgroundColor: "#FFFFFF",
											color: "#047857"
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "h-4 w-4" }), " Print Result"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-4 pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl p-4",
											style: {
												backgroundColor: "#ECFDF5",
												border: "1px solid #A7F3D0"
											},
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-black",
													style: { color: "#065F46" },
													children: "Patient Information - HMO Attached"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-1",
													style: { color: INK },
													children: [
														completedDetail.patient?.full_name,
														" - MRN: ",
														completedDetail.patient?.mrn || completedDetail.patient?.patient_code,
														" - Phone: ",
														completedDetail.patient?.phone || "-"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm mt-1 font-black",
													style: { color: "#065F46" },
													children: hmoLine(completedDetail.patient, completedDetail)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-1",
													style: { color: INK },
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Tests:" }),
														" ",
														completedDetail.tests.join(", ")
													]
												}),
												getDiagnosisText(completedDetail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm mt-1 font-bold",
													style: { color: "#9A3412" },
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Doctor Diagnosis:" }),
														" ",
														getDiagnosisText(completedDetail)
													]
												}) : null,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs mt-1",
													style: { color: MUTED },
													children: [
														"Worked on by: ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
															style: { color: BLUE },
															children: preparerNameFor(completedDetail)
														}),
														" - Only sent result shown."
													]
												})
											]
										}),
										completedDetail.tests.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-3 rounded-2xl border p-3",
											style: {
												backgroundColor: "#FFFFFF",
												borderColor: "#E2E8F0"
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-sm font-bold",
												style: { color: INK },
												children: [
													t,
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														className: "ml-1 rounded-full",
														style: {
															backgroundColor: "#059669",
															color: "#FFFFFF"
														},
														children: "Sent"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: "outline",
												onClick: () => openOrder(completedDetail, true, t),
												className: "gap-2 rounded-xl cursor-pointer",
												style: {
													borderColor: "#BFDBFE",
													color: BLUE,
													backgroundColor: "#FFFFFF"
												},
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" }),
													" Edit and Resend ",
													t
												]
											})]
										}, t)),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-black text-sm mb-2",
											style: { color: BLUE },
											children: "Result"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-2xl p-4 text-sm leading-relaxed",
											style: {
												backgroundColor: "#EFF6FF",
												border: "1px solid #BFDBFE",
												color: INK
											},
											children: cleanLabResultText(completedSentOnly).length ? cleanLabResultText(completedSentOnly).map((ln, li) => {
												const ci = String(ln).indexOf(":");
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold",
													children: ci > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [String(ln).slice(0, ci), ":"] }),
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black",
															children: String(ln).slice(ci + 1).trim()
														})
													] }) : String(ln)
												}, li);
											}) : "No values recorded"
										})] }),
										completedDetail.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: completedDetail.result_image_url,
											target: "_blank",
											rel: "noreferrer",
											className: "inline-flex items-center gap-1.5 text-sm font-semibold hover:underline",
											style: { color: BLUE },
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), " View attached report"]
										}) : null
									]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-2xl p-4 mb-3",
									style: {
										backgroundColor: "#EFF6FF",
										border: "2px solid #BFDBFE"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2 items-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-sm font-black flex items-center gap-1",
													style: { color: INK },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
														className: "h-4 w-4",
														style: { color: BLUE }
													}), " Completed Results Are Hidden - Search By Date:"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													value: completedDateFilter,
													onChange: (e) => setCompletedDateFilter(e.target.value),
													className: "rounded-full px-3 py-2 font-bold text-sm cursor-pointer",
													style: {
														backgroundColor: "#FFFFFF",
														border: "2px solid #BFDBFE",
														color: INK
													},
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "hidden",
															children: "Hidden - pick a date below"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "today",
															children: "Today"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "yesterday",
															children: "Yesterday"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "7days",
															children: "Last 7 days"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "30days",
															children: "Last 30 days"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "custom",
															children: "Pick a date..."
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "all",
															children: "Show All (all dates)"
														})
													]
												}),
												completedDateFilter === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "date",
													value: completedCustomDate,
													onChange: (e) => setCompletedCustomDate(e.target.value),
													className: "w-[160px] rounded-full",
													style: { backgroundColor: "#FFFFFF" }
												}) : null,
												completedDateFilter !== "hidden" || query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-sm font-bold ml-auto",
													style: { color: INK },
													children: [
														"Page ",
														completedSafePage,
														" of ",
														completedTotalPages,
														" - ",
														completedFiltered.length,
														" result(s)"
													]
												}) : null,
												completedDateFilter !== "hidden" || query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														className: "rounded-full cursor-pointer",
														disabled: completedSafePage <= 1,
														onClick: () => setCompletedPage((p) => Math.max(1, p - 1)),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" }), " Prev"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														className: "rounded-full cursor-pointer",
														disabled: completedSafePage >= completedTotalPages,
														onClick: () => setCompletedPage((p) => Math.min(completedTotalPages, p + 1)),
														children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })]
													})]
												}) : null
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2 mt-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => setCompletedDateFilter("today"),
													className: "rounded-full font-black cursor-pointer",
													style: completedDateFilter === "today" ? {
														backgroundColor: "#0056D2",
														color: "#FFFFFF"
													} : {
														backgroundColor: "#FFFFFF",
														color: "#0056D2",
														border: "1px solid #BFDBFE"
													},
													children: "Today"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => setCompletedDateFilter("yesterday"),
													className: "rounded-full font-black cursor-pointer",
													style: completedDateFilter === "yesterday" ? {
														backgroundColor: "#0056D2",
														color: "#FFFFFF"
													} : {
														backgroundColor: "#FFFFFF",
														color: "#0056D2",
														border: "1px solid #BFDBFE"
													},
													children: "Yesterday"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => setCompletedDateFilter("7days"),
													className: "rounded-full font-black cursor-pointer",
													style: completedDateFilter === "7days" ? {
														backgroundColor: "#0056D2",
														color: "#FFFFFF"
													} : {
														backgroundColor: "#FFFFFF",
														color: "#0056D2",
														border: "1px solid #BFDBFE"
													},
													children: "Last 7 Days"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => setCompletedDateFilter("30days"),
													className: "rounded-full font-black cursor-pointer",
													style: completedDateFilter === "30days" ? {
														backgroundColor: "#0056D2",
														color: "#FFFFFF"
													} : {
														backgroundColor: "#FFFFFF",
														color: "#0056D2",
														border: "1px solid #BFDBFE"
													},
													children: "Last 30 Days"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => setCompletedDateFilter("custom"),
													className: "rounded-full font-black cursor-pointer",
													style: completedDateFilter === "custom" ? {
														backgroundColor: "#0056D2",
														color: "#FFFFFF"
													} : {
														backgroundColor: "#FFFFFF",
														color: "#0056D2",
														border: "1px solid #BFDBFE"
													},
													children: "Pick A Date"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													onClick: () => {
														setCompletedDateFilter("hidden");
														setCompletedCustomDate("");
														setQuery("");
													},
													className: "rounded-full font-black cursor-pointer",
													style: {
														backgroundColor: "#FFFFFF",
														color: "#475569",
														border: "1px solid #CBD5E1"
													},
													children: "Hide Again"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs mt-2 font-bold",
											style: { color: MUTED },
											children: "Tip: Type a patient name / MRN / test in the search box at the top to find a completed result without picking a date. Or pick a date above to list that day."
										})
									]
								}),
								completedDateFilter === "hidden" && !query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-10 text-center",
									style: {
										backgroundColor: "#F8FAFC",
										color: MUTED
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-base font-black",
											style: { color: INK },
											children: "🔒 Completed results are hidden"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium mt-2",
											children: "Pick Today / Yesterday / Last 7 Days / Pick A Date above, or type a name / MRN / test in the search box to find a completed result."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs mt-2 font-bold",
											style: { color: MUTED },
											children: [completedTestEntries.length, " completed result(s) saved - not listed until you search."]
										})
									]
								}) }) : null,
								loading && completedDateFilter !== "hidden" && !completedPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-8 text-center text-sm font-medium",
									style: {
										backgroundColor: "#F8FAFC",
										color: MUTED
									},
									children: "Loading completed reports…"
								}) }) : null,
								!loading && completedDateFilter !== "hidden" && !completedPageItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "p-10 text-center text-sm font-medium",
									style: {
										backgroundColor: "#F8FAFC",
										color: MUTED
									},
									children: "No completed reports found for this date / search. Try another date or clear the search."
								}) }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: completedPageItems.map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setCompletedDetail(order),
										className: "w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl shadow-sm transition",
										style: {
											backgroundColor: "#FFFFFF",
											border: "2px solid #6EE7B7"
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-11 w-11 shrink-0 rounded-full grid place-items-center font-black",
												style: {
													backgroundColor: "#059669",
													backgroundImage: "linear-gradient(135deg,#059669,#0D9488)",
													color: "#FFFFFF"
												},
												children: initials(order.patient?.full_name)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-black text-[15px] leading-snug break-words underline decoration-emerald-400 underline-offset-4",
														style: { color: INK },
														children: order.patient?.full_name ?? "Unknown patient"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[13px] font-medium mt-0.5 break-words",
														style: { color: MUTED },
														children: [
															"MRN: ",
															order.patient?.mrn || order.patient?.patient_code || "-",
															" - Phone: ",
															order.patient?.phone || "-",
															" - ",
															order.tests.join(", ")
														]
													}),
													getDiagnosisText(order) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[12px] font-bold mt-0.5 break-words",
														style: { color: "#9A3412" },
														children: ["🩺 Dx: ", getDiagnosisText(order)]
													}) : null,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[12px] font-black",
														style: { color: "#065F46" },
														children: hmoLine(order.patient, order)
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[12px] font-bold",
														style: { color: "#065F46" },
														children: [
															"✅ ",
															sentTestsOf(order).length,
															" sent: ",
															sentTestsOf(order).join(", "),
															remainingTestsOf(order).length ? "  |  ⏳ " + remainingTestsOf(order).length + " still in Pending: " + remainingTestsOf(order).join(", ") : ""
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[13px] font-medium",
														style: { color: MUTED },
														children: [
															"Date: ",
															fmtDateTime(order.result_uploaded_at || order.created_at),
															" - By: ",
															preparerNameFor(order)
														]
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												className: "font-bold rounded-full",
												style: {
													backgroundColor: "#059669",
													color: "#FFFFFF"
												},
												children: "Completed"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "hidden sm:inline-flex items-center gap-1 text-xs font-black",
												style: { color: "#047857" },
												children: "View Result"
											})]
										})]
									}, order.id))
								})
							] })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(selectedOrder),
				onOpenChange: (open) => {
					if (!open) closeEditor();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-6xl max-h-[92dvh] overflow-hidden rounded-[24px] p-0 flex flex-col",
					style: {
						backgroundColor: "#FFFFFF",
						border: "2px solid #C4B5FD"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-5 py-5 sm:px-6 shrink-0",
						style: gradDiag("#0056D2", "#6D28D9", "#00A69C"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
								className: "flex items-center gap-2 text-[17px] sm:text-lg font-black leading-snug",
								style: { color: "#FFFFFF" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid h-9 w-9 place-items-center rounded-xl shrink-0",
									style: {
										backgroundColor: "#FFFFFF",
										color: "#0056D2"
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlaskConical, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingCompleted ? "Edit and Resend Completed Report" : selectedTest ? "Enter Values and Send - " + selectedTest : "Enter Lab Values and Send to Doctor" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
								className: "text-[13px] leading-relaxed font-bold",
								style: { color: "#FFFFFF" },
								children: [
									"Patient: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedOrder?.patient?.full_name ?? "Unknown patient" }),
									" (",
									selectedOrder?.patient?.mrn || selectedOrder?.patient?.patient_code || "No MRN",
									") - ",
									selectedOrder ? hmoLine(selectedOrder.patient, selectedOrder) : "",
									" - Phone: ",
									selectedOrder?.patient?.phone || "-",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"Test: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedTest ?? selectedOrder?.tests.join(", ") }),
									" - ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										style: {
											backgroundColor: "#FFFFFF",
											color: "#065F46",
											padding: "2px 8px",
											borderRadius: "999px"
										},
										children: ["✅ ", selectedOrder ? gateFor(selectedOrder).label : "PAID"]
									})
								]
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleUploadAndSubmit,
						className: "flex flex-col min-h-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5",
							children: [
								selectedOrder && getDiagnosisText(selectedOrder) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl p-4 text-sm leading-relaxed",
									style: {
										backgroundColor: "#FFF7ED",
										border: "2px solid #FDBA74",
										color: "#7C2D12"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "🩺 Doctor Diagnosis (came with this request):" }),
										" ",
										getDiagnosisText(selectedOrder)
									]
								}) : null,
								selectedOrder?.clinical_notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl p-4 text-sm leading-relaxed",
									style: {
										backgroundColor: "#FFFBEB",
										border: "2px solid #FCD34D",
										color: "#92400E"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Doctor instructions / notes:" }),
										" ",
										selectedOrder.clinical_notes
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: uploading,
									className: "mt-3 w-full gap-2 rounded-full font-black px-5 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 justify-center min-h-[56px]",
									style: SEND_SOLID,
									children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-5 w-5" }), uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "rounded-2xl overflow-hidden",
									style: {
										backgroundColor: "#FFFFFF",
										border: "2px solid #BFDBFE"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5",
										style: {
											backgroundColor: "#EFF6FF",
											borderBottom: "1px solid #BFDBFE"
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-[15px] font-black",
											style: { color: BLUE },
											children: "Test Parameters"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-black rounded-full px-3 py-1",
											style: {
												backgroundColor: "#FFFFFF",
												border: "1px solid #BFDBFE",
												color: BLUE
											},
											children: "Fill each row - scroll sideways if needed"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-3 sm:p-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "overflow-x-auto rounded-xl",
											style: {
												backgroundColor: "#FFFFFF",
												border: "1px solid #E2E8F0"
											},
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-[760px] p-3",
												children: [selectedOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-2xl p-4 mb-4",
													style: {
														backgroundColor: "#FFFBEB",
														border: "2px solid #F59E0B"
													},
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-sm font-black",
															style: { color: "#92400E" },
															children: [
																"REQUIRED PARAMETERS - ",
																selectedTest || selectedOrder.tests && selectedOrder.tests[0] || "Test",
																" ",
																labParamsLoading ? "(Loading...)" : ""
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "grid gap-3 mt-3 sm:grid-cols-2",
															children: labRequiredParams.map((p) => {
																const key = p.param_name || p.name;
																const allowed = Array.isArray(p.allowed_values) ? p.allowed_values : typeof p.allowed_values === "string" && p.allowed_values ? p.allowed_values.split(",").map((s) => s.trim()).filter(Boolean) : [];
																const val = labParamValues[key] || "";
																return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "rounded-xl p-3",
																	style: {
																		backgroundColor: "#FFFFFF",
																		border: "1px solid #FCD34D"
																	},
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
																			className: "block text-xs font-black",
																			style: { color: "#000000" },
																			children: [
																				p.label || key,
																				p.unit ? " [" + p.unit + "]" : "",
																				p.is_required ? " *" : " (Optional)"
																			]
																		}),
																		p.reference_range || p.ref_range ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "block text-[11px] font-bold mt-0.5",
																			style: { color: "#475569" },
																			children: ["Ref: ", p.reference_range || p.ref_range]
																		}) : null,
																		allowed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																			value: val,
																			onChange: (e) => setLabParamValues((prev) => ({
																				...prev,
																				[key]: e.target.value
																			})),
																			className: "mt-1 w-full h-10 rounded-xl border px-2 text-sm font-bold",
																			style: {
																				backgroundColor: "#FFFFFF",
																				color: "#000000"
																			},
																			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
																				value: "",
																				children: [
																					"Select ",
																					key,
																					"..."
																				]
																			}), allowed.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																				value: opt,
																				children: opt
																			}, opt))]
																		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																			value: val,
																			onChange: (e) => setLabParamValues((prev) => ({
																				...prev,
																				[key]: e.target.value
																			})),
																			placeholder: "Enter " + key + (p.unit ? " (" + p.unit + ")" : ""),
																			className: "mt-1 w-full h-10 rounded-xl border px-2 text-sm font-bold",
																			style: {
																				backgroundColor: "#FFFFFF",
																				color: "#000000"
																			}
																		}),
																		!String(val || "").trim() && p.is_required ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: "text-[11px] font-black mt-1",
																			style: { color: "#DC2626" },
																			children: "Required - fill to save"
																		}) : null
																	]
																}, key);
															})
														}),
														labRequiredParams.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-xs font-black mt-3",
															style: { color: "#92400E" },
															children: ["Missing: ", labRequiredParams.filter((p) => p.is_required && !String(labParamValues[p.param_name || p.name] || "").trim()).map((p) => p.param_name || p.name).join(", ") || "None - ready to save"]
														}) : null,
														labRequiredParams.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-xl p-3 mt-3",
															style: {
																backgroundColor: "#FFFFFF",
																border: "1px solid #BFDBFE"
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xs font-black",
																style: { color: "#0056D2" },
																children: [
																	"Preview: ",
																	selectedTest || selectedOrder.tests && selectedOrder.tests[0] || "this test",
																	":"
																]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
																className: "whitespace-pre-wrap font-mono text-[12px] leading-relaxed mt-2",
																style: { color: "#0F172A" },
																children: buildFormattedResult(selectedTest || selectedOrder.tests && selectedOrder.tests[0] || "", labRequiredParams, labParamValues)
															})]
														}) : null
													]
												}) : null, selectedOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-2xl p-4 mt-3",
													style: {
														backgroundColor: "#FFFFFF",
														border: "1px solid #E2E8F0"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "font-black text-[14px]",
														style: { color: INK },
														children: "Result"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														rows: 3,
														value: labValues,
														onChange: (e) => setLabValues(e.target.value),
														placeholder: "Type result here",
														className: "rounded-xl text-[14px] leading-relaxed mt-2",
														style: {
															backgroundColor: "#FFFFFF",
															color: INK
														}
													})]
												}) : null]
											})
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 rounded-2xl p-4",
									style: {
										backgroundColor: "#F8FAFC",
										border: "1px solid #E2E8F0"
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "pathologist-remarks",
										className: "font-black text-[14px]",
										style: { color: INK },
										children: "Remarks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "pathologist-remarks",
										rows: 4,
										value: pathologistRemarks,
										onChange: (e) => setPathologistRemarks(e.target.value),
										placeholder: "Add remarks (optional)",
										className: "rounded-xl text-[14px] leading-relaxed",
										style: {
											backgroundColor: "#FFFFFF",
											color: INK
										}
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 rounded-2xl p-4",
									style: {
										backgroundColor: "#FFFFFF",
										border: "1px solid #E2E8F0"
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "lab-report-file",
											className: "font-black text-[14px]",
											style: { color: INK },
											children: "Attach laboratory document / PDF scan (optional)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "lab-report-file",
											type: "file",
											accept: "image/*,application/pdf",
											onChange: (e) => setReportFile(e.target.files?.[0] ?? null),
											className: "rounded-xl",
											style: { backgroundColor: "#FFFFFF" }
										}),
										reportFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs",
											style: { color: MUTED },
											children: ["Selected: ", reportFile.name]
										}) : selectedOrder?.result_image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs",
											style: { color: MUTED },
											children: "Current attachment will remain unless you upload a replacement."
										}) : null
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-5 py-4 sm:px-6",
							style: {
								backgroundColor: "#FFFFFF",
								borderTop: "1px solid #E2E8F0"
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								disabled: uploading,
								onClick: closeEditor,
								className: "rounded-full w-full sm:w-auto font-black px-6 h-12",
								style: {
									border: "2px solid #CBD5E1",
									color: INK,
									backgroundColor: "#FFFFFF"
								},
								children: "Go Back"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: uploading,
								className: "gap-2 rounded-full font-black px-6 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 w-full sm:w-auto justify-center min-h-[52px]",
								style: SEND_SOLID,
								children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-5 w-5" }), uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"]
							})]
						})]
					})]
				})
			})
		]
	});
}
function MetricCard({ title, value, icon, tone, hint, onClick }) {
	const from = tone === "amber" ? "#F59E0B" : tone === "teal" ? "#10B981" : tone === "violet" ? "#8B5CF6" : "#3B82F6";
	const to = tone === "amber" ? "#F43F5E" : tone === "teal" ? "#06B6D4" : tone === "violet" ? "#D946EF" : "#6366F1";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		onClick,
		className: "rounded-3xl border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow overflow-hidden",
		style: {
			backgroundColor: from,
			backgroundImage: "linear-gradient(135deg," + from + "," + to + ")",
			WebkitBackgroundImage: "-webkit-linear-gradient(135deg," + from + "," + to + ")",
			color: "#FFFFFF"
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex items-center justify-between p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-black uppercase tracking-wide",
					style: { color: "#FFFFFF" },
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-3xl font-black",
					style: { color: "#FFFFFF" },
					children: value
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold mt-1",
					style: { color: "#FFFFFF" },
					children: hint
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid h-14 w-14 place-items-center rounded-2xl shrink-0",
				style: {
					backgroundColor: "#FFFFFF",
					color: from
				},
				children: icon
			})]
		})
	});
}
//#endregion
export { HospitalLab as component };
