//#region node_modules/.nitro/vite/services/ssr/assets/lab-catalog-BrgGCDCm.js
var POS_NEG = ["Negative", "Positive"];
var REACTIVE = ["Non-reactive", "Reactive"];
var LAB_CATEGORIES = [
	{
		id: "haematology",
		name: "Haematology",
		kind: "lab",
		tests: [
			{
				id: "fbc",
				name: "Full Blood Count (FBC)",
				kind: "lab",
				analytes: [
					{
						name: "WBC",
						unit: "10⁹/L",
						range: "4.0 - 11.0"
					},
					{
						name: "Erythrocytes (RBC)",
						unit: "10¹²/L",
						range: "3.5 - 5.5"
					},
					{
						name: "Haemoglobin",
						unit: "g/L",
						range: "110 - 160"
					},
					{
						name: "Packed Cell Volume (PCV)",
						unit: "%",
						range: "35 - 50"
					},
					{
						name: "MCV",
						unit: "fl",
						range: "75 - 96"
					},
					{
						name: "MCH",
						unit: "pg",
						range: "27 - 40"
					},
					{
						name: "MCHC",
						unit: "g/dl",
						range: "32 - 36"
					},
					{
						name: "RDW",
						unit: "%",
						range: "11 - 16"
					},
					{
						name: "Platelet Count",
						unit: "10⁹/L",
						range: "100 - 450"
					},
					{
						name: "Neutrophils",
						unit: "%",
						range: "50 - 70"
					},
					{
						name: "Lymphocytes",
						unit: "%",
						range: "20 - 40"
					},
					{
						name: "Monocytes",
						unit: "%",
						range: "02 - 10"
					},
					{
						name: "Eosinophils",
						unit: "%",
						range: "01 - 06"
					},
					{
						name: "Basophils",
						unit: "%",
						range: "00 - 01"
					}
				]
			},
			{
				id: "hb",
				name: "Haemoglobin (Hb)",
				kind: "lab",
				analytes: [{
					name: "Hb",
					unit: "g/dl",
					range: "12 - 18"
				}]
			},
			{
				id: "pcv",
				name: "Packed Cell Volume (PCV)",
				kind: "lab",
				analytes: [{
					name: "PCV",
					unit: "%",
					range: "35 - 54"
				}]
			},
			{
				id: "esr",
				name: "ESR",
				kind: "lab",
				analytes: [{
					name: "ESR",
					unit: "mm/hr",
					range: "0 - 20"
				}]
			},
			{
				id: "genotype",
				name: "Genotype",
				kind: "lab",
				analytes: [{
					name: "Genotype",
					options: [
						"AA",
						"AS",
						"AC",
						"SS",
						"SC",
						"CC"
					]
				}]
			},
			{
				id: "blood_group",
				name: "Blood Group & Rhesus",
				kind: "lab",
				analytes: [{
					name: "ABO Group",
					options: [
						"A",
						"B",
						"AB",
						"O"
					]
				}, {
					name: "Rhesus (Rh)",
					options: ["Positive", "Negative"]
				}]
			},
			{
				id: "sickling",
				name: "Sickling Test",
				kind: "lab",
				analytes: [{
					name: "Sickling",
					options: POS_NEG
				}]
			},
			{
				id: "clotting",
				name: "Clotting / Bleeding Time",
				kind: "lab",
				analytes: [{
					name: "Bleeding time",
					unit: "mins",
					range: "2 - 5"
				}, {
					name: "Clotting time",
					unit: "mins",
					range: "3 - 7"
				}]
			},
			{
				id: "coagulation",
				name: "Coagulation Profile (PT / PTTK)",
				kind: "lab",
				analytes: [
					{
						name: "P.T.",
						unit: "secs"
					},
					{
						name: "P.T. Control",
						unit: "secs"
					},
					{
						name: "P.T.T.K.",
						unit: "secs"
					},
					{
						name: "P.T.T.K. Control",
						unit: "secs"
					},
					{
						name: "Prothrombin Index",
						unit: "%"
					}
				]
			},
			{
				id: "blood_film",
				name: "Blood Film / Malaria Parasite",
				kind: "lab",
				analytes: [
					{ name: "Blood film report (RBC)" },
					{ name: "Platelets on film" },
					{
						name: "Malaria parasite",
						options: [
							"Not seen",
							"Seen (+)",
							"Seen (++)",
							"Seen (+++)"
						]
					},
					{
						name: "Microfilaria",
						options: ["Not seen", "Seen"]
					}
				]
			},
			{
				id: "coombs",
				name: "Coomb's Test (direct & indirect)",
				kind: "lab",
				analytes: [
					{
						name: "Direct Coomb's",
						options: POS_NEG
					},
					{
						name: "Indirect Coomb's",
						options: POS_NEG
					},
					{
						name: "Rh antibodies",
						options: POS_NEG
					}
				]
			},
			{
				id: "crossmatch",
				name: "Grossmatching / Cross-match",
				kind: "lab",
				analytes: [{
					name: "Compatibility",
					options: ["Compatible", "Incompatible"]
				}, { name: "Donor unit number" }]
			}
		]
	},
	{
		id: "chemistry",
		name: "Chemistry — Liver, Renal & Lipids",
		kind: "lab",
		tests: [
			{
				id: "lft",
				name: "Liver Function Test (LFT)",
				kind: "lab",
				analytes: [
					{
						name: "GGTP",
						unit: "IU/L",
						range: "8.0 - 78.0"
					},
					{
						name: "Bilirubin (Total)",
						unit: "mg/dl",
						range: "0 - 1.0"
					},
					{
						name: "Bilirubin (Direct)",
						unit: "mg/dl",
						range: "0 - 0.60"
					},
					{
						name: "Bilirubin (Indirect)",
						unit: "mg/dl",
						range: "0.10 - 1.00"
					},
					{
						name: "AST (SGOT)",
						unit: "U/L",
						range: "0 - 46"
					},
					{
						name: "ALT (SGPT)",
						unit: "U/L",
						range: "0 - 49"
					},
					{
						name: "Alkaline Phosphatase",
						unit: "IU/L",
						range: "40 - 306"
					},
					{
						name: "Total Proteins",
						unit: "gm%",
						range: "6.2 - 8.6"
					},
					{
						name: "Albumin",
						unit: "gm%",
						range: "3.5 - 5.6"
					},
					{
						name: "Globulin",
						unit: "gm%",
						range: "1.80 - 3.60"
					},
					{
						name: "A/G Ratio",
						range: "1.10 - 2.20"
					}
				]
			},
			{
				id: "eucr",
				name: "Electrolytes, Urea & Creatinine (E/U/Cr)",
				kind: "lab",
				analytes: [
					{
						name: "Urea",
						unit: "mg/L",
						range: "5 - 18"
					},
					{
						name: "Creatinine",
						unit: "mg/L",
						range: "0.5 - 1.0"
					},
					{
						name: "Sodium",
						unit: "mmol/L",
						range: "128 - 160"
					},
					{
						name: "Potassium",
						unit: "mmol/L",
						range: "3.5 - 5.5"
					},
					{
						name: "Chloride",
						unit: "mmol/L",
						range: "80 - 108"
					},
					{
						name: "Bicarbonate",
						unit: "mmol/L",
						range: "23 - 34"
					}
				]
			},
			{
				id: "lipid",
				name: "Lipid Profile",
				kind: "lab",
				analytes: [
					{
						name: "Cholesterol",
						unit: "mmol/L",
						range: "2.5 - 6.0"
					},
					{
						name: "HDL",
						unit: "mmol/L",
						range: "0.8 - 2.4"
					},
					{
						name: "LDL",
						unit: "mmol/L",
						range: "1.8 - 4.3"
					},
					{
						name: "Triglycerides",
						unit: "mmol/L",
						range: "0.5 - 1.8"
					}
				]
			},
			{
				id: "glucose",
				name: "Blood Sugar (RBS / FBS / OGTT)",
				kind: "lab",
				analytes: [
					{
						name: "Random Blood Sugar (RBS)",
						unit: "mmol/L",
						range: "3.9 - 7.8"
					},
					{
						name: "Fasting Blood Sugar (FBS)",
						unit: "mmol/L",
						range: "3.9 - 6.1"
					},
					{
						name: "2hr Post-prandial / OGTT",
						unit: "mmol/L",
						range: "< 7.8"
					},
					{
						name: "HbA1c",
						unit: "%",
						range: "4.0 - 6.0"
					}
				]
			},
			{
				id: "bone",
				name: "Bone Profile",
				kind: "lab",
				analytes: [
					{
						name: "Calcium",
						unit: "mmol/L",
						range: "2.2 - 2.6"
					},
					{
						name: "Phosphate",
						unit: "mmol/L",
						range: "0.8 - 1.5"
					},
					{
						name: "Magnesium",
						unit: "mmol/L",
						range: "0.7 - 1.0"
					},
					{
						name: "Uric acid",
						unit: "mmol/L",
						range: "0.15 - 0.45"
					},
					{
						name: "Amylase",
						unit: "U/L",
						range: "28 - 100"
					}
				]
			},
			{
				id: "urine_chem",
				name: "24hr Urine (Creatinine / Uric acid)",
				kind: "lab",
				analytes: [
					{
						name: "Urine creatinine",
						unit: "mmol/24hr"
					},
					{
						name: "Urine uric acid",
						unit: "mmol/24hr"
					},
					{
						name: "Volume",
						unit: "ml/24hr"
					}
				]
			}
		]
	},
	{
		id: "urinalysis",
		name: "Urinalysis",
		kind: "lab",
		tests: [
			{
				id: "urinalysis",
				name: "Urinalysis (dipstick)",
				kind: "lab",
				analytes: [
					{
						name: "Appearance",
						options: [
							"Clear",
							"Slightly turbid",
							"Turbid"
						]
					},
					{
						name: "Colour",
						options: [
							"Straw",
							"Pale yellow",
							"Amber",
							"Reddish"
						]
					},
					{
						name: "pH",
						range: "4.5 - 8.0"
					},
					{
						name: "Specific gravity",
						range: "1.005 - 1.030"
					},
					{
						name: "Glucose",
						options: [
							"Nil",
							"Trace",
							"+",
							"++",
							"+++"
						]
					},
					{
						name: "Protein",
						options: [
							"Nil",
							"Trace",
							"+",
							"++",
							"+++"
						]
					},
					{
						name: "Ketones",
						options: [
							"Nil",
							"Trace",
							"+",
							"++",
							"+++"
						]
					},
					{
						name: "Blood",
						options: [
							"Nil",
							"Trace",
							"+",
							"++",
							"+++"
						]
					},
					{
						name: "Bilirubin",
						options: [
							"Nil",
							"+",
							"++"
						]
					},
					{
						name: "Urobilinogen",
						options: ["Normal", "Raised"]
					},
					{
						name: "Nitrite",
						options: POS_NEG
					},
					{
						name: "Ascorbic acid",
						options: ["Nil", "Present"]
					},
					{ name: "Others" }
				]
			},
			{
				id: "pregnancy",
				name: "Pregnancy Test (urine/blood)",
				kind: "lab",
				analytes: [{
					name: "Result",
					options: POS_NEG
				}]
			},
			{
				id: "occult_blood",
				name: "Occult Blood Test",
				kind: "lab",
				analytes: [{
					name: "Result",
					options: POS_NEG
				}]
			}
		]
	},
	{
		id: "microbiology",
		name: "Microbiology — M/C/S",
		kind: "lab",
		tests: [
			{
				id: "mcs",
				name: "Microscopy / Culture / Sensitivity (M/C/S)",
				kind: "lab",
				analytes: [
					{
						name: "Specimen",
						options: [
							"Urine",
							"Stool",
							"Nasal swab",
							"Ear swab",
							"Semen",
							"Urethral swab",
							"Sputum",
							"C.S.F.",
							"Eye swab",
							"High vaginal swab",
							"Blood",
							"Cervical swab",
							"Wound swab",
							"Skin scrapings",
							"Pus aspirate"
						]
					},
					{
						name: "Epithelial cells",
						unit: "/hpf"
					},
					{
						name: "Pus cells",
						unit: "/hpf"
					},
					{
						name: "RBC",
						unit: "/hpf"
					},
					{ name: "Casts" },
					{ name: "Crystals" },
					{
						name: "Yeast cells",
						options: ["Not seen", "Seen"]
					},
					{
						name: "Trichomonas vaginalis",
						options: ["Not seen", "Seen"]
					},
					{
						name: "Bacteria",
						options: [
							"Not seen",
							"Scanty",
							"Moderate",
							"Heavy"
						]
					},
					{
						name: "S. haematobium",
						options: ["Not seen", "Seen"]
					},
					{ name: "Gram's reaction" },
					{ name: "Culture (organism isolated)" },
					{ name: "Antibiotic sensitivity (sensitive to)" },
					{ name: "Resistant to" }
				]
			},
			{
				id: "afb",
				name: "AFB / Ziehl-Neelsen (X1, X2, X3)",
				kind: "lab",
				analytes: [
					{
						name: "X1",
						options: [
							"Negative",
							"Scanty",
							"1+",
							"2+",
							"3+"
						]
					},
					{
						name: "X2",
						options: [
							"Negative",
							"Scanty",
							"1+",
							"2+",
							"3+"
						]
					},
					{
						name: "X3",
						options: [
							"Negative",
							"Scanty",
							"1+",
							"2+",
							"3+"
						]
					}
				]
			},
			{
				id: "stool",
				name: "Stool Analysis / Parasitology",
				kind: "lab",
				analytes: [
					{ name: "Appearance (macroscopy)" },
					{
						name: "Consistency",
						options: [
							"Formed",
							"Semi-formed",
							"Loose",
							"Watery"
						]
					},
					{ name: "Wet preparation" },
					{ name: "Concentration method" },
					{ name: "Ova / cysts seen" },
					{
						name: "Occult blood",
						options: POS_NEG
					}
				]
			},
			{
				id: "seminalysis",
				name: "Seminalysis",
				kind: "lab",
				analytes: [
					{
						name: "Period of abstinence",
						unit: "days"
					},
					{ name: "Time of collection" },
					{ name: "Time of analysis" },
					{ name: "Appearance (colour)" },
					{
						name: "Volume",
						unit: "ml",
						range: "1.5 - 6.0"
					},
					{ name: "Consistency (viscosity)" },
					{ name: "Odour" },
					{
						name: "Morphology (normal forms)",
						unit: "%",
						range: "> 30"
					},
					{
						name: "Total count",
						unit: "x10⁶/ml",
						range: "> 15"
					},
					{
						name: "Motility (1st hr)",
						unit: "%",
						range: "> 40"
					},
					{
						name: "Actively & progressively motile",
						unit: "%"
					},
					{
						name: "Sluggishly & progressively motile",
						unit: "%"
					},
					{
						name: "Non-motile",
						unit: "%"
					},
					{ name: "Abnormal cells" },
					{
						name: "Pus cells",
						unit: "/hpf"
					},
					{
						name: "Epithelial cells",
						unit: "/hpf"
					},
					{
						name: "Viability",
						unit: "%"
					}
				]
			},
			{
				id: "fungal",
				name: "Fungal Culture / KOH Mount",
				kind: "lab",
				analytes: [{
					name: "KOH mount",
					options: ["No fungal element seen", "Fungal elements seen"]
				}, { name: "Culture" }]
			},
			{
				id: "giemsa",
				name: "Giemsa Stain / Skin Snip (microfilaria)",
				kind: "lab",
				analytes: [{ name: "Findings" }]
			},
			{
				id: "mantoux",
				name: "Mantoux / Heaf Test",
				kind: "lab",
				analytes: [{
					name: "Induration",
					unit: "mm"
				}, {
					name: "Interpretation",
					options: ["Negative", "Positive"]
				}]
			}
		]
	},
	{
		id: "serology",
		name: "Serology & Screening",
		kind: "lab",
		tests: [
			{
				id: "widal",
				name: "Widal Test",
				kind: "lab",
				analytes: [
					{ name: "S. typhi O" },
					{ name: "S. typhi H" },
					{ name: "S. paratyphi A (O/H)" },
					{ name: "S. paratyphi B (O/H)" },
					{ name: "S. paratyphi C (O/H)" }
				]
			},
			{
				id: "hiv",
				name: "HIV Screening",
				kind: "lab",
				analytes: [{
					name: "HIV 1 & 2",
					options: REACTIVE
				}]
			},
			{
				id: "hbsag",
				name: "Hepatitis B (HBsAg)",
				kind: "lab",
				analytes: [{
					name: "HBsAg",
					options: REACTIVE
				}]
			},
			{
				id: "hbv_profile",
				name: "Hepatitis B Profile",
				kind: "lab",
				analytes: [
					{
						name: "HBsAg",
						options: REACTIVE
					},
					{
						name: "HBsAb",
						options: REACTIVE
					},
					{
						name: "HBeAg",
						options: REACTIVE
					},
					{
						name: "HBeAb",
						options: REACTIVE
					},
					{
						name: "HBcAb",
						options: REACTIVE
					}
				]
			},
			{
				id: "hcv",
				name: "Hepatitis C (HCV)",
				kind: "lab",
				analytes: [{
					name: "Anti-HCV",
					options: REACTIVE
				}]
			},
			{
				id: "vdrl",
				name: "VDRL / Syphilis",
				kind: "lab",
				analytes: [{
					name: "VDRL",
					options: REACTIVE
				}, { name: "Titre" }]
			},
			{
				id: "hpylori",
				name: "H. Pylori",
				kind: "lab",
				analytes: [{
					name: "H. pylori antigen/antibody",
					options: POS_NEG
				}]
			},
			{
				id: "rf",
				name: "Rheumatoid Factor",
				kind: "lab",
				analytes: [{
					name: "RF",
					options: POS_NEG
				}, { name: "Titre" }]
			},
			{
				id: "elisa",
				name: "ELISA",
				kind: "lab",
				analytes: [{ name: "Assay" }, {
					name: "Result",
					options: REACTIVE
				}]
			},
			{
				id: "antenatal",
				name: "Antenatal Screen",
				kind: "lab",
				analytes: [
					{ name: "Hb/PCV" },
					{ name: "Blood group & Rh" },
					{ name: "Genotype" },
					{
						name: "HIV",
						options: REACTIVE
					},
					{
						name: "HBsAg",
						options: REACTIVE
					},
					{
						name: "HCV",
						options: REACTIVE
					},
					{
						name: "VDRL",
						options: REACTIVE
					}
				]
			},
			{
				id: "chlamydia",
				name: "Chlamydia (urethral/vaginal swab)",
				kind: "lab",
				analytes: [{
					name: "Result",
					options: POS_NEG
				}]
			},
			{
				id: "crp",
				name: "CRP / Acute phase",
				kind: "lab",
				analytes: [{
					name: "CRP",
					unit: "mg/L",
					range: "< 6"
				}]
			},
			{
				id: "western",
				name: "Western Blot",
				kind: "lab",
				analytes: [{
					name: "Result",
					options: POS_NEG
				}]
			},
			{
				id: "viral_load",
				name: "Viral Load / CD4 Count",
				kind: "lab",
				analytes: [{
					name: "Viral load",
					unit: "copies/ml"
				}, {
					name: "CD4 count",
					unit: "cells/µL",
					range: "500 - 1500"
				}]
			}
		]
	},
	{
		id: "tumour",
		name: "Tumour Markers",
		kind: "lab",
		tests: [
			{
				id: "psa",
				name: "PSA (Prostate Specific Antigen)",
				kind: "lab",
				analytes: [{
					name: "Total PSA",
					unit: "ng/ml",
					range: "0 - 4.0"
				}, {
					name: "Free PSA",
					unit: "ng/ml"
				}]
			},
			{
				id: "afp",
				name: "AFP (Alpha-fetoprotein)",
				kind: "lab",
				analytes: [{
					name: "AFP",
					unit: "ng/ml",
					range: "0 - 10"
				}]
			},
			{
				id: "cea",
				name: "CEA",
				kind: "lab",
				analytes: [{
					name: "CEA",
					unit: "ng/ml",
					range: "0 - 5"
				}]
			},
			{
				id: "ca125",
				name: "CA 125",
				kind: "lab",
				analytes: [{
					name: "CA 125",
					unit: "U/ml",
					range: "0 - 35"
				}]
			},
			{
				id: "ca153",
				name: "CA 15-3 / CA 19-9",
				kind: "lab",
				analytes: [{
					name: "CA 15-3",
					unit: "U/ml",
					range: "0 - 30"
				}, {
					name: "CA 19-9",
					unit: "U/ml",
					range: "0 - 37"
				}]
			},
			{
				id: "beta_hcg",
				name: "Beta hCG",
				kind: "lab",
				analytes: [{
					name: "Beta hCG",
					unit: "mIU/ml"
				}]
			}
		]
	},
	{
		id: "endocrinology",
		name: "Endocrinology & Hormones",
		kind: "lab",
		tests: [
			{
				id: "thyroid",
				name: "Thyroid Function (TSH, T3, T4)",
				kind: "lab",
				analytes: [
					{
						name: "TSH",
						unit: "mIU/L",
						range: "0.4 - 4.0"
					},
					{
						name: "T3",
						unit: "nmol/L",
						range: "1.2 - 2.8"
					},
					{
						name: "T4",
						unit: "nmol/L",
						range: "60 - 160"
					}
				]
			},
			{
				id: "fertility",
				name: "Fertility Profile (FSH, LH, Prolactin)",
				kind: "lab",
				analytes: [
					{
						name: "FSH",
						unit: "mIU/ml"
					},
					{
						name: "LH",
						unit: "mIU/ml"
					},
					{
						name: "Prolactin",
						unit: "ng/ml",
						range: "2 - 25"
					}
				]
			},
			{
				id: "sex_hormones",
				name: "Estradiol / Progesterone / Testosterone",
				kind: "lab",
				analytes: [
					{
						name: "Estradiol",
						unit: "pg/ml"
					},
					{
						name: "Progesterone",
						unit: "ng/ml"
					},
					{
						name: "Testosterone",
						unit: "ng/ml"
					},
					{
						name: "Oestrogen",
						unit: "pg/ml"
					}
				]
			},
			{
				id: "cortisol",
				name: "Cortisol / Insulin",
				kind: "lab",
				analytes: [{
					name: "Cortisol (a.m.)",
					unit: "µg/dl",
					range: "5 - 25"
				}, {
					name: "Insulin (fasting)",
					unit: "µIU/ml",
					range: "2 - 25"
				}]
			}
		]
	},
	{
		id: "imaging",
		name: "Radiology & Ultrasound",
		kind: "radiology",
		tests: [
			{
				id: "abdominal_scan",
				name: "Abdominal Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "pelvic_scan",
				name: "Pelvic Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "abdomino_pelvic",
				name: "Abdomino-Pelvic Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "obstetric",
				name: "Obstetric Scan",
				kind: "radiology",
				analytes: [
					{
						name: "Gestational age",
						unit: "weeks"
					},
					{
						name: "Foetal heart rate",
						unit: "bpm"
					},
					{ name: "Presentation" },
					{ name: "Placenta site" },
					{ name: "Liquor volume" },
					{ name: "EDD" },
					{ name: "Impression" }
				]
			},
			{
				id: "anomaly",
				name: "Foetal Anomaly Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "biophysical",
				name: "Foetal Biophysical Profile",
				kind: "radiology",
				analytes: [{
					name: "Score",
					range: "0 - 10"
				}, { name: "Comment" }]
			},
			{
				id: "nuchal",
				name: "Nuchal Translucency Scan",
				kind: "radiology",
				analytes: [{
					name: "NT measurement",
					unit: "mm"
				}, { name: "Impression" }]
			},
			{
				id: "gender",
				name: "Foetal Gender Scan",
				kind: "radiology",
				analytes: [{
					name: "Gender",
					options: [
						"Male",
						"Female",
						"Not conclusive"
					]
				}]
			},
			{
				id: "3d4d",
				name: "3D & 4D Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }]
			},
			{
				id: "breast",
				name: "Breast Scan",
				kind: "radiology",
				analytes: [
					{ name: "Right breast" },
					{ name: "Left breast" },
					{ name: "Impression" }
				]
			},
			{
				id: "thyroid_scan",
				name: "Thyroid Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "scrotal",
				name: "Scrotal Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "prostate_scan",
				name: "Prostate Scan",
				kind: "radiology",
				analytes: [{
					name: "Prostate volume",
					unit: "ml"
				}, { name: "Impression" }]
			},
			{
				id: "tvs",
				name: "TVS (Trans-vaginal Scan)",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "trs",
				name: "TRS (Trans-rectal Scan)",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "follicular",
				name: "Follicular Tracking",
				kind: "radiology",
				analytes: [
					{ name: "Follicle sizes" },
					{
						name: "Endometrial thickness",
						unit: "mm"
					},
					{ name: "Comment" }
				]
			},
			{
				id: "soft_tissue",
				name: "Soft Tissue / Subcutaneous Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "ocular",
				name: "Ocular Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "neck",
				name: "Neck Scan",
				kind: "radiology",
				analytes: [{ name: "Findings" }, { name: "Impression" }]
			},
			{
				id: "ecg",
				name: "Electrocardiography (ECG)",
				kind: "radiology",
				analytes: [
					{
						name: "Rate",
						unit: "bpm"
					},
					{ name: "Rhythm" },
					{ name: "Axis" },
					{ name: "Interpretation" }
				]
			},
			{
				id: "echo",
				name: "Echocardiography",
				kind: "radiology",
				analytes: [
					{
						name: "Ejection fraction",
						unit: "%"
					},
					{ name: "Findings" },
					{ name: "Impression" }
				]
			},
			{
				id: "xray",
				name: "X-Ray",
				kind: "radiology",
				analytes: [
					{ name: "Region" },
					{ name: "Findings" },
					{ name: "Impression" }
				]
			},
			{
				id: "ct",
				name: "CT Scan",
				kind: "radiology",
				analytes: [
					{ name: "Region" },
					{ name: "Findings" },
					{ name: "Impression" }
				]
			},
			{
				id: "mri",
				name: "MRI",
				kind: "radiology",
				analytes: [
					{ name: "Region" },
					{ name: "Findings" },
					{ name: "Impression" }
				]
			},
			{
				id: "doppler",
				name: "Doppler Study",
				kind: "radiology",
				analytes: [
					{ name: "Vessel(s)" },
					{ name: "Findings" },
					{ name: "Impression" }
				]
			}
		]
	}
];
var ALL_LAB_TESTS = LAB_CATEGORIES.flatMap((c) => c.tests);
/** Match a stored test label back to its catalogue entry so results can be templated. */
function findTest(label) {
	const key = label.trim().toLowerCase();
	return ALL_LAB_TESTS.find((t) => t.name.toLowerCase() === key) ?? ALL_LAB_TESTS.find((t) => t.id === key) ?? ALL_LAB_TESTS.find((t) => t.name.toLowerCase().includes(key) && key.length > 2);
}
/** Render captured analyte values as a clean, printable report body. */
function formatResultReport(entries, comment) {
	const body = entries.map(({ test, rows }) => {
		const filled = rows.filter((r) => r.value.trim());
		if (filled.length === 0) return "";
		return `${test}\n${filled.map((r) => {
			const unit = r.analyte.unit ? ` ${r.analyte.unit}` : "";
			const range = r.analyte.range ? ` (normal ${r.analyte.range})` : "";
			const flag = r.flag && r.flag !== "Normal" ? ` [${r.flag}]` : "";
			return `  • ${r.analyte.name}: ${r.value.trim()}${unit}${range}${flag}`;
		}).join("\n")}`;
	}).filter(Boolean).join("\n\n");
	return comment?.trim() ? `${body}\n\nComment: ${comment.trim()}` : body;
}
//#endregion
export { findTest as n, formatResultReport as r, LAB_CATEGORIES as t };
