import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { $n as Check, B as Shield, J as Search, Kn as CircleAlert, Qt as Layers, jn as Database, kr as ArrowLeft, n as X, nt as RefreshCw, r as Wrench, ut as Plus, vn as FileText, w as Trash2, y as Upload } from "../_libs/lucide-react.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hmo-tariffs-C23zPOzY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function records(text) {
	const rows = [];
	let row = [];
	let cell = "";
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (ch === "\"") if (quoted && text[i + 1] === "\"") {
			cell += "\"";
			i++;
		} else quoted = !quoted;
		else if (ch === "," && !quoted) {
			row.push(cell.trim());
			cell = "";
		} else if ((ch === "\n" || ch === "\r") && !quoted) {
			if (ch === "\r" && text[i + 1] === "\n") i++;
			row.push(cell.trim());
			cell = "";
			if (row.some((value) => value !== "")) rows.push(row);
			row = [];
		} else cell += ch;
	}
	row.push(cell.trim());
	if (row.some((value) => value !== "")) rows.push(row);
	return rows;
}
var key = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
function amount(value) {
	if (!value.trim()) return null;
	const parsed = Number(value.replace(/[₦\s]/g, ""));
	return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
function coveredValue(value) {
	const normalized = value.trim().toLowerCase();
	if ([
		"true",
		"yes",
		"y",
		"1",
		"covered"
	].includes(normalized)) return true;
	if ([
		"false",
		"no",
		"n",
		"0",
		"uncovered",
		"not covered"
	].includes(normalized)) return false;
	return null;
}
function category(value, legacy) {
	const v = value.trim().toLowerCase();
	if (/drug|pharm|medic/.test(v)) return "pharmacy";
	if (/lab/.test(v)) return "lab";
	if (/radio|imag|scan|x-ray|xray/.test(v)) return "radiology";
	if (/consult/.test(v)) return "consultation";
	if (/proced|surg/.test(v)) return "procedure";
	if (/oxygen/.test(v)) return "oxygen";
	return legacy ? "pharmacy" : "other";
}
/**
* Canonical header: Code,Service Name,Category,NHIS Price,Private Price,Covered,
* Dosage Form,Strengths,Presentation. The previous seven-column drug format is
* also accepted; Percentage (%) must be 10 for covered or 0 for uncovered.
*/
function parseNhisCsv(text) {
	const input = records(text);
	if (input.length < 2) return {
		rows: [],
		errors: ["Add a header and at least one tariff row"]
	};
	const headers = input[0].map(key);
	const legacy = headers.includes("percentage") && headers.includes("drug");
	const errors = [];
	const rows = /* @__PURE__ */ new Map();
	input.slice(1).forEach((cols, index) => {
		const line = index + 2;
		const get = (...names) => {
			const position = headers.findIndex((header) => names.includes(header));
			return position >= 0 ? (cols[position] ?? "").trim() : "";
		};
		const code = get("code", "servicecode", "tariffcode").toUpperCase();
		const name = get("servicename", "service", "drug", "itemname", "name");
		const strengths = get("strengths", "strength");
		const dosageForm = get("dosageform", "form");
		const nhisPrice = amount(get("nhisprice", "price", "tariffprice"));
		const privatePrice = amount(get("privateprice", "privatetariffprice")) ?? nhisPrice;
		const percentageRaw = get("percentage", "copay", "copaypercent");
		const coveredRaw = get("covered", "nhiscovered", "isnhiscovered");
		let covered = coveredRaw ? coveredValue(coveredRaw) : legacy ? null : true;
		if (!code || !name) {
			errors.push(`Row ${line}: code and service name are required`);
			return;
		}
		if (nhisPrice === null || privatePrice === null) {
			errors.push(`Row ${line}: enter valid NHIS and private prices`);
			return;
		}
		if (legacy) {
			const percentage = Number(percentageRaw);
			if (!Number.isFinite(percentage) || percentage !== 0 && percentage !== 10) {
				errors.push(`Row ${line}: covered NHIS items use 10%; uncovered items use 0%`);
				return;
			}
			const percentageCovered = percentage === 10;
			if (covered !== null && covered !== percentageCovered) {
				errors.push(`Row ${line}: Covered and Percentage (%) disagree`);
				return;
			}
			covered = percentageCovered;
		}
		if (covered === null) {
			errors.push(`Row ${line}: Covered must be true or false`);
			return;
		}
		rows.set(code, {
			code,
			service_name: [
				name,
				strengths,
				dosageForm
			].filter(Boolean).join(" "),
			category: category(get("category"), legacy),
			nhis_price: nhisPrice,
			private_price: privatePrice,
			is_nhis_covered: covered,
			dosage_form: dosageForm,
			strengths,
			presentation: get("presentation")
		});
	});
	if (errors.length) return {
		rows: [],
		errors
	};
	if (!rows.size) return {
		rows: [],
		errors: ["No valid NHIS tariff rows found"]
	};
	return {
		rows: [...rows.values()],
		errors: []
	};
}
var nhisCategory = (category) => {
	const c = (category || "").toLowerCase().trim();
	if (c === "pharmacy" || c === "drugs" || c === "drug") return "DRUGS";
	if (c === "lab" || c === "laboratory") return "LABORATORY";
	if (c === "radiology") return "RADIOLOGY";
	if (c === "consultation" || c === "consultations") return "CONSULTATIONS";
	if (c === "procedure" || c === "procedures") return "PROCEDURE";
	if (c === "admission" || c === "oxygen" || c === "other" || c === "") return "GENERAL";
	return c.toUpperCase();
};
var nhisRowToHmoTariff = (r, hospitalId) => {
	const covered = r.is_nhis_covered !== false && r.is_nhis_covered !== "false" && r.is_nhis_covered !== 0;
	const nhisPrice = Number(r.nhis_price ?? r.price ?? 0);
	const privatePrice = Number(r.private_price ?? r.nhis_price ?? r.price ?? 0);
	return {
		code: r.code?.toString().trim().toUpperCase() || `NHIS-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
		name: (r.service_name || r.name || "").trim(),
		category: nhisCategory(r.category || "other"),
		price: covered ? nhisPrice : privatePrice,
		hmo: "NHIS",
		hospital_id: hospitalId
	};
};
var nhisRowToPriceList = (r, hospitalId) => {
	const covered = r.is_nhis_covered !== false && r.is_nhis_covered !== "false" && r.is_nhis_covered !== 0;
	const rawCat = (r.category || "other").toLowerCase().trim();
	const priceListCat = rawCat === "drugs" || rawCat === "drug" ? "pharmacy" : rawCat === "laboratory" ? "lab" : rawCat === "consultations" ? "consultation" : rawCat === "procedures" ? "procedure" : rawCat;
	return {
		code: r.code?.toString().trim().toUpperCase() || `NHIS-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
		service_name: (r.service_name || r.name || "").trim(),
		category: priceListCat,
		nhis_price: Number(r.nhis_price ?? r.price ?? 0),
		private_price: Number(r.private_price ?? r.nhis_price ?? r.price ?? 0),
		is_nhis_covered: covered,
		requires_approval: false,
		hospital_id: hospitalId
	};
};
var parsePriceValue = (raw) => {
	if (typeof raw === "number" && !isNaN(raw)) return raw;
	const s = String(raw ?? "").trim();
	if (!s) return 0;
	if (s.toLowerCase() === "free" || s.toLowerCase() === "covered" || s === "-") return 0;
	const cleaned = s.replace(/* @__PURE__ */ new RegExp("[^0-9.-]", "g"), "");
	const n = parseFloat(cleaned);
	return isNaN(n) ? 0 : n;
};
var formatNaira = (n) => `₦${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 0 })}`;
var HMO_ALIASES = {
	"AVON": "AVON HMO",
	"AVON HEALTHCARE": "AVON HMO",
	"AVON HMO": "AVON HMO",
	"HYGEIA": "HYGEIA HMO",
	"HYGEIA HMO": "HYGEIA HMO",
	"AXA": "AXA MANSARD",
	"AXA MANSARD": "AXA MANSARD",
	"AXA MANSARD HMO": "AXA MANSARD",
	"LEADWAY": "LEADWAY HEALTH",
	"LEADWAY HEALTH": "LEADWAY HEALTH",
	"THT": "TOTAL HEALTH TRUST (THT)",
	"TOTAL HEALTH TRUST": "TOTAL HEALTH TRUST (THT)",
	"TOTAL HEALTH TRUST (THT)": "TOTAL HEALTH TRUST (THT)",
	"RELIANCE": "RELIANCE HMO",
	"RELIANCE HMO": "RELIANCE HMO",
	"BASTION": "BASTION HEALTH",
	"BASTION HEALTH": "BASTION HEALTH",
	"NHIA": "NHIS",
	"NHIS": "NHIS",
	"PHB": "PHB HMO",
	"PHB HMO": "PHB HMO",
	"REDCARE": "REDCARE HMO",
	"REDCARE HMO": "REDCARE HMO"
};
var normalizeHmoName = (raw) => {
	const s = String(raw || "").trim().toUpperCase().replace(/* @__PURE__ */ new RegExp("\\s+", "g"), " ");
	if (!s) return "";
	if (HMO_ALIASES[s]) return HMO_ALIASES[s];
	return s;
};
var normalizeCode = (raw) => String(raw || "").trim().toUpperCase().replace(/* @__PURE__ */ new RegExp("\\s+", "g"), "");
var parseCsvLineDelim = (line, delim) => {
	const out = [];
	let cur = "";
	let inQ = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (ch === "\"") if (inQ && line[i + 1] === "\"") {
			cur += "\"";
			i++;
		} else inQ = !inQ;
		else if (ch === delim && !inQ) {
			out.push(cur.trim());
			cur = "";
		} else cur += ch;
	}
	out.push(cur.trim());
	return out.map((c) => {
		const t = c.trim();
		if (t.length >= 2 && t[0] === "\"" && t[t.length - 1] === "\"") return t.slice(1, -1).replace(/* @__PURE__ */ new RegExp("\"\"", "g"), "\"");
		if (t.length >= 2 && t[0] === "'" && t[t.length - 1] === "'") return t.slice(1, -1);
		return t;
	});
};
var detectDelimiter = (lines) => {
	const candidates = [
		",",
		";",
		"	",
		"|"
	];
	let best = ",";
	let bestCount = -1;
	candidates.forEach((d) => {
		let c = 0;
		lines.slice(0, 8).forEach((l) => {
			c += l.split(d).length - 1;
		});
		if (c > bestCount) {
			bestCount = c;
			best = d;
		}
	});
	return best;
};
var cleanHeader = (h) => String(h || "").toLowerCase().trim().replace(/* @__PURE__ */ new RegExp("[^a-z0-9 ]", "g"), " ").replace(/* @__PURE__ */ new RegExp("\\s+", "g"), " ").trim();
var findCol = (headers, keywords) => {
	const cleaned = headers.map((h) => cleanHeader(h));
	for (let k = 0; k < keywords.length; k++) {
		const kw = keywords[k];
		for (let i = 0; i < cleaned.length; i++) if (cleaned[i] === kw) return i;
	}
	for (let k = 0; k < keywords.length; k++) {
		const kw = keywords[k];
		for (let i = 0; i < cleaned.length; i++) if (cleaned[i].indexOf(kw) !== -1) return i;
	}
	return -1;
};
var inferCategoryFromCodeOrName = (codeVal, nameVal, catVal) => {
	const c = String(catVal || "").trim();
	if (c) return c.toUpperCase().trim();
	const code = String(codeVal || "").toUpperCase().trim();
	const nm = String(nameVal || "").toLowerCase();
	if (code.indexOf("DRUG") === 0 || code.indexOf("DRG") === 0 || nm.indexOf("tablet") !== -1 || nm.indexOf("capsule") !== -1 || nm.indexOf("injection") !== -1 || nm.indexOf("syrup") !== -1) return "DRUGS";
	if (code.indexOf("LAB") === 0 || nm.indexOf("test") !== -1 || nm.indexOf("blood") !== -1 || nm.indexOf("urine") !== -1 || nm.indexOf("culture") !== -1) return "LABORATORY";
	if (code.indexOf("CONS") === 0 || nm.indexOf("consultation") !== -1 || nm.indexOf("follow up") !== -1 || nm.indexOf("review") !== -1) return "CONSULTATIONS";
	if (code.indexOf("SCAN") === 0 || code.indexOf("XRAY") === 0 || code.indexOf("RAD") === 0 || nm.indexOf("scan") !== -1 || nm.indexOf("x-ray") !== -1 || nm.indexOf("ultrasound") !== -1) return "RADIOLOGY";
	if (code.indexOf("PROC") === 0 || nm.indexOf("procedure") !== -1 || nm.indexOf("surgery") !== -1 || nm.indexOf("dressing") !== -1) return "PROCEDURE";
	if (code.indexOf("VACC") === 0 || nm.indexOf("vaccine") !== -1 || nm.indexOf("immunization") !== -1) return "VACCINES";
	return "GENERAL";
};
var parseHmoCsv = (text, hmo, hospitalId) => {
	let t = text || "";
	if (t.charCodeAt(0) === 65279) t = t.slice(1);
	const nonEmpty = t.split("\n").map((l) => l.replace(/* @__PURE__ */ new RegExp("\\r$", ""), "")).filter((l) => l.trim().length > 0);
	if (nonEmpty.length === 0) return {
		rows: [],
		totalLines: 0,
		zeroPriceCount: 0,
		headerRow: -1,
		delimiter: ",",
		priceColFound: false,
		warnings: ["Empty file"]
	};
	const delim = detectDelimiter(nonEmpty);
	let headerRow = -1;
	let bestScore = 0;
	for (let i = 0; i < Math.min(12, nonEmpty.length); i++) {
		const joined = parseCsvLineDelim(nonEmpty[i], delim).map((c) => cleanHeader(c)).join(" ");
		let score = 0;
		if (joined.indexOf("price") !== -1 || joined.indexOf("amount") !== -1 || joined.indexOf("cost") !== -1 || joined.indexOf("fee") !== -1 || joined.indexOf("rate") !== -1 || joined.indexOf("tariff") !== -1 || joined.indexOf("charge") !== -1) score += 3;
		if (joined.indexOf("service") !== -1 || joined.indexOf("drug") !== -1 || joined.indexOf("name") !== -1 || joined.indexOf("item") !== -1 || joined.indexOf("description") !== -1 || joined.indexOf("procedure") !== -1 || joined.indexOf("test") !== -1) score += 3;
		if (joined.indexOf("code") !== -1) score += 1;
		if (joined.indexOf("category") !== -1 || joined.indexOf("department") !== -1 || joined.indexOf("type") !== -1) score += 1;
		if (score > bestScore) {
			bestScore = score;
			headerRow = i;
		}
	}
	const hasHeader = headerRow !== -1 && bestScore >= 5;
	let headers = [];
	let dataStart = 0;
	if (hasHeader) {
		headers = parseCsvLineDelim(nonEmpty[headerRow], delim);
		dataStart = headerRow + 1;
	} else {
		headerRow = -1;
		dataStart = 0;
	}
	let codeIdx = -1, nameIdx = -1, catIdx = -1, priceIdx = -1, nhisPriceIdx = -1, privatePriceIdx = -1;
	if (hasHeader) {
		codeIdx = findCol(headers, [
			"code",
			"item code",
			"service code",
			"drug code",
			"tariff code",
			"id",
			"s n",
			"sn"
		]);
		nameIdx = findCol(headers, [
			"service name",
			"drug name",
			"item name",
			"service",
			"drug",
			"item",
			"name",
			"description",
			"procedure",
			"test",
			"investigation",
			"product"
		]);
		catIdx = findCol(headers, [
			"category",
			"department",
			"type",
			"class",
			"group",
			"section"
		]);
		nhisPriceIdx = findCol(headers, [
			"nhis price",
			"nhis rate",
			"nhis amount"
		]);
		privatePriceIdx = findCol(headers, [
			"private price",
			"private rate",
			"private amount",
			"cash price"
		]);
		priceIdx = findCol(headers, [
			"hmo price",
			"approved price",
			"unit price",
			"unit cost",
			"price",
			"amount",
			"cost",
			"fee",
			"tariff",
			"rate",
			"charge",
			"total",
			"naira",
			"ngn",
			"amount in naira",
			"price in naira",
			"tariff amount",
			"approved tariff",
			"total amount",
			"unit amount",
			"price ngn",
			"amount ngn"
		]);
		if (priceIdx === -1 && nhisPriceIdx !== -1) priceIdx = nhisPriceIdx;
		if (priceIdx === -1 && privatePriceIdx !== -1) priceIdx = privatePriceIdx;
	} else {
		codeIdx = 0;
		nameIdx = 1;
		catIdx = 2;
		priceIdx = 3;
	}
	const rows = [];
	const warnings = [];
	let zeroPriceCount = 0;
	for (let r = dataStart; r < nonEmpty.length; r++) {
		const line = nonEmpty[r];
		if (!line.trim()) continue;
		const cols = parseCsvLineDelim(line, delim);
		if (cols.length < 2) continue;
		const firstLower = String(cols[0] || "").toLowerCase().trim();
		if (firstLower === "total" || firstLower === "grand total" || firstLower.indexOf("grand total") === 0 || firstLower.indexOf("note") === 0 || firstLower.indexOf("end of") === 0) continue;
		let price = -1;
		const priceIsKobo = (hasHeader && priceIdx !== -1 && headers[priceIdx] ? cleanHeader(headers[priceIdx]) : "").indexOf("kobo") !== -1;
		if (priceIdx !== -1 && priceIdx < cols.length) {
			price = parsePriceValue(cols[priceIdx]);
			if (priceIsKobo && price > 0) price = price / 100;
		}
		if ((price === -1 || price === 0) && nhisPriceIdx !== -1 && nhisPriceIdx < cols.length) {
			const v = parsePriceValue(cols[nhisPriceIdx]);
			if (v > 0) price = v;
		}
		if ((price === -1 || price === 0) && privatePriceIdx !== -1 && privatePriceIdx < cols.length) {
			const v = parsePriceValue(cols[privatePriceIdx]);
			if (v > 0) price = v;
		}
		if (price === -1) {
			for (let c = cols.length - 1; c >= 0; c--) {
				const v = parsePriceValue(cols[c]);
				if (v > 0) {
					price = v;
					break;
				}
			}
			if (price === -1) price = 0;
		}
		const nameVal = nameIdx !== -1 && nameIdx < cols.length ? String(cols[nameIdx] || "").trim() : "";
		const codeVal = codeIdx !== -1 && codeIdx < cols.length ? String(cols[codeIdx] || "").trim() : "";
		const catVal = catIdx !== -1 && catIdx < cols.length ? String(cols[catIdx] || "").trim() : "";
		const finalName = nameVal || (cols.length > 1 ? String(cols[1] || "").trim() : "") || codeVal;
		if (!finalName) continue;
		const finalCode = normalizeCode(codeVal || `CODE-${r + 1}`);
		if (price === 0) zeroPriceCount++;
		rows.push({
			code: finalCode,
			name: finalName,
			category: inferCategoryFromCodeOrName(codeVal, finalName, catVal),
			price,
			hmo: normalizeHmoName(hmo),
			hospital_id: hospitalId
		});
	}
	const deduped = /* @__PURE__ */ new Map();
	rows.forEach((t) => deduped.set(t.code, t));
	const finalRows = Array.from(deduped.values());
	if (finalRows.length === 0) warnings.push("No data rows found - check header row and price column");
	if (priceIdx === -1 && hasHeader) warnings.push("No price column found in header - used last numeric column as price");
	if (!hasHeader) warnings.push("No header row found - used position fallback code/name/category/price");
	return {
		rows: finalRows,
		totalLines: nonEmpty.length,
		zeroPriceCount,
		headerRow,
		delimiter: delim,
		priceColFound: priceIdx !== -1,
		warnings
	};
};
var NIGERIAN_HMOS = [
	"AXA MANSARD",
	"HYGEIA HMO",
	"AVON HMO",
	"LEADWAY HEALTH",
	"TOTAL HEALTH TRUST (THT)",
	"RELIANCE HMO",
	"BASTION HEALTH",
	"NHIS",
	"PHB HMO",
	"REDCARE HMO"
];
function UltimateHmoCatalog() {
	const { hospital, loading: hospitalLoading } = useHospital();
	const hospitalId = hospital?.id || null;
	const hospitalName = hospital?.name || "Hospital";
	const [selectedHMO, setSelectedHMO] = (0, import_react.useState)("AVON HMO");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("ALL");
	const [items, setItems] = (0, import_react.useState)([]);
	const [search, setSearch] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [isModalOpen, setIsModalOpen] = (0, import_react.useState)(false);
	const [isTemplateModalOpen, setIsTemplateModalOpen] = (0, import_react.useState)(false);
	const [uploadingCsv, setUploadingCsv] = (0, import_react.useState)(false);
	const [csvNotice, setCsvNotice] = (0, import_react.useState)("");
	const [newItemName, setNewItemName] = (0, import_react.useState)("");
	const [newItemCode, setNewItemCode] = (0, import_react.useState)("");
	const [newItemCategory, setNewItemCategory] = (0, import_react.useState)("DRUGS");
	const [newItemPrice, setNewItemPrice] = (0, import_react.useState)("");
	const [newItemPrivatePrice, setNewItemPrivatePrice] = (0, import_react.useState)("");
	const [newItemCovered, setNewItemCovered] = (0, import_react.useState)(true);
	const [allHmoSummary, setAllHmoSummary] = (0, import_react.useState)([]);
	const [loadingAll, setLoadingAll] = (0, import_react.useState)(false);
	const [replacingHmo, setReplacingHmo] = (0, import_react.useState)(null);
	const [deleteTargetHmo, setDeleteTargetHmo] = (0, import_react.useState)(null);
	const [deleteSingleId, setDeleteSingleId] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const [customHmos, setCustomHmos] = (0, import_react.useState)([]);
	const [newHmoName, setNewHmoName] = (0, import_react.useState)("");
	const [showAddHmo, setShowAddHmo] = (0, import_react.useState)(false);
	const [isAddingHmo, setIsAddingHmo] = (0, import_react.useState)(false);
	const [isRepairing, setIsRepairing] = (0, import_react.useState)(false);
	const [showAllPage, setShowAllPage] = (0, import_react.useState)(false);
	const [allTariffs, setAllTariffs] = (0, import_react.useState)([]);
	const [allPageSearch, setAllPageSearch] = (0, import_react.useState)("");
	const [allPageCategory, setAllPageCategory] = (0, import_react.useState)("ALL");
	const [loadingAllTariffs, setLoadingAllTariffs] = (0, import_react.useState)(false);
	const tariffListRef = (0, import_react.useRef)(null);
	const fetchData = async (hmoOverride) => {
		const hmoToFetch = normalizeHmoName(hmoOverride || selectedHMO);
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			const { data, error } = await supabase.from("hmo_tariffs").select("id,code,name,category,price,hmo,hospital_id").eq("hospital_id", hospitalId).order("code", { ascending: true }).limit(1e4);
			if (error) throw error;
			const filtered = (data || []).filter((d) => normalizeHmoName(d.hmo) === hmoToFetch);
			setItems(filtered.map((d) => ({
				...d,
				hmo: normalizeHmoName(d.hmo),
				price: parsePriceValue(d.price),
				covered: hmoToFetch === "NHIS" ? true : d.covered
			})));
		} catch (e) {
			setItems([]);
		} finally {
			setLoading(false);
		}
	};
	const fetchAllHmoTariffs = async () => {
		if (!hospitalId) return;
		setLoadingAll(true);
		try {
			const { data, error } = await supabase.from("hmo_tariffs").select("hmo, created_at").eq("hospital_id", hospitalId);
			if (error) throw error;
			const grouped = {};
			data?.forEach((row) => {
				const hmo = normalizeHmoName(row.hmo || "UNKNOWN");
				if (!grouped[hmo]) grouped[hmo] = {
					count: 0,
					lastDate: row.created_at
				};
				grouped[hmo].count++;
				if (new Date(row.created_at) > new Date(grouped[hmo].lastDate)) grouped[hmo].lastDate = row.created_at;
			});
			const summary = Object.entries(grouped).map(([hmo, v]) => ({
				hmo,
				count: v.count,
				lastFile: `${hmo}_tariff.csv`,
				lastDate: v.lastDate
			})).sort((a, b) => b.count - a.count);
			setAllHmoSummary(summary);
		} catch (e) {} finally {
			setLoadingAll(false);
		}
	};
	const fetchAllTariffs = async () => {
		if (!hospitalId) return;
		setLoadingAllTariffs(true);
		try {
			const { data, error } = await supabase.from("hmo_tariffs").select("id,code,name,category,price,hmo,hospital_id").eq("hospital_id", hospitalId).order("hmo", { ascending: true }).order("code", { ascending: true }).limit(1e4);
			if (error) throw error;
			setAllTariffs((data || []).map((d) => ({
				...d,
				hmo: normalizeHmoName(d.hmo),
				price: parsePriceValue(d.price)
			})));
		} catch {
			setAllTariffs([]);
		} finally {
			setLoadingAllTariffs(false);
		}
	};
	const openAllPage = async () => {
		setShowAllPage(true);
		setAllPageSearch("");
		setAllPageCategory("ALL");
		await fetchAllTariffs();
		fetchAllHmoTariffs();
	};
	const replaceHmoTariffs = async (currentHospitalId, normHmo, newRows) => {
		try {
			const { data: existing } = await supabase.from("hmo_tariffs").select("id,hmo").eq("hospital_id", currentHospitalId).limit(1e4);
			const ids = (existing || []).filter((r) => normalizeHmoName(r.hmo) === normHmo).map((r) => r.id);
			if (ids.length > 0) await supabase.from("hmo_tariffs").delete().in("id", ids).eq("hospital_id", currentHospitalId);
		} catch {}
		if (normHmo === "NHIS") try {
			await supabase.from("hospital_nhis_price_list").delete().eq("hospital_id", currentHospitalId);
		} catch {}
		for (let i = 0; i < newRows.length; i += 50) {
			const batch = newRows.slice(i, i + 50);
			const { error } = await supabase.from("hmo_tariffs").upsert(batch, { onConflict: "hospital_id,hmo,code" }).select();
			if (error) throw error;
		}
	};
	const ensureNhisSeeded = async () => {
		if (!hospitalId) return;
		try {
			const { data: mine } = await supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId).limit(1e4);
			if ((mine || []).some((r) => normalizeHmoName(r.hmo) === "NHIS")) return;
			let seedRows = [];
			try {
				const { data: own } = await supabase.from("hospital_nhis_price_list").select("*").eq("hospital_id", hospitalId).limit(1e4);
				if (own && own.length > 0) seedRows = own.map((r) => ({
					code: r.code,
					name: r.service_name || r.name,
					category: r.category || "GENERAL",
					price: parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || 0
				}));
			} catch {}
			if (seedRows.length === 0) try {
				const { data: globalList } = await supabase.from("hospital_nhis_price_list").select("*").limit(5e3);
				if (globalList && globalList.length > 0) {
					const seen = /* @__PURE__ */ new Map();
					globalList.forEach((r) => {
						const c = normalizeCode(r.code || "");
						if (c && !seen.has(c)) seen.set(c, {
							code: c,
							name: r.service_name || r.name,
							category: r.category || "GENERAL",
							price: parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || 0
						});
					});
					seedRows = Array.from(seen.values()).filter((r) => r.price > 0 || r.name);
				}
			} catch {}
			if (seedRows.length === 0) try {
				const { data: globalTariffs } = await supabase.from("hmo_tariffs").select("code,name,category,price").eq("hmo", "NHIS").limit(5e3);
				if (globalTariffs && globalTariffs.length > 0) {
					const seen = /* @__PURE__ */ new Map();
					globalTariffs.forEach((r) => {
						const c = normalizeCode(r.code || "");
						if (c && !seen.has(c)) seen.set(c, {
							code: c,
							name: r.name,
							category: r.category || "GENERAL",
							price: parsePriceValue(r.price)
						});
					});
					seedRows = Array.from(seen.values());
				}
			} catch {}
			if (seedRows.length === 0) return;
			const toUpsert = seedRows.filter((r) => r.code && r.name).map((r) => ({
				code: normalizeCode(r.code),
				name: String(r.name || "").trim(),
				category: inferCategoryFromCodeOrName(r.code, r.name, r.category),
				price: parsePriceValue(r.price),
				hmo: "NHIS",
				hospital_id: hospitalId
			}));
			for (let i = 0; i < toUpsert.length; i += 50) await supabase.from("hmo_tariffs").upsert(toUpsert.slice(i, i + 50), { onConflict: "hospital_id,hmo,code" });
			try {
				const legacy = toUpsert.map((r) => ({
					code: r.code,
					service_name: r.name,
					category: "other",
					nhis_price: Number(r.price || 0),
					private_price: Number(r.price || 0),
					is_nhis_covered: true,
					requires_approval: false,
					hospital_id: hospitalId
				}));
				for (let i = 0; i < legacy.length; i += 50) await supabase.from("hospital_nhis_price_list").upsert(legacy.slice(i, i + 50), { onConflict: "hospital_id,code" });
			} catch {}
		} catch {}
	};
	const loadCustomHmos = async () => {
		if (!hospitalId) return;
		const found = [];
		try {
			const [g, l] = await Promise.all([supabase.from("hmos").select("name").eq("is_active", true).order("name"), supabase.from("hospital_hmos").select("name").eq("hospital_id", hospitalId).eq("is_active", true).order("name")]);
			if (!g.error && g.data) g.data.forEach((r) => {
				const n = normalizeHmoName(r.name);
				if (n && !NIGERIAN_HMOS.includes(n)) found.push(n);
			});
			if (!l.error && l.data) l.data.forEach((r) => {
				const n = normalizeHmoName(r.name);
				if (n && !NIGERIAN_HMOS.includes(n)) found.push(n);
			});
		} catch {}
		try {
			const raw = localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || localStorage.getItem("dcoramed_custom_hmos") || "";
			if (raw) JSON.parse(raw).forEach((n) => {
				const v = normalizeHmoName(n);
				if (v && !NIGERIAN_HMOS.includes(v)) found.push(v);
			});
		} catch {}
		const deduped = Array.from(new Set(found)).sort();
		setCustomHmos(deduped);
	};
	(0, import_react.useEffect)(() => {
		fetchData();
	}, [hospitalId, selectedHMO]);
	(0, import_react.useEffect)(() => {
		fetchAllHmoTariffs();
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		loadCustomHmos();
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		(async () => {
			await ensureNhisSeeded();
			await fetchData();
			fetchAllHmoTariffs();
		})();
	}, [hospitalId]);
	const allHmoOptions = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		NIGERIAN_HMOS.forEach((h) => set.add(h));
		customHmos.forEach((h) => set.add(normalizeHmoName(h)));
		allHmoSummary.forEach((s) => {
			if (s.hmo) set.add(normalizeHmoName(s.hmo));
		});
		if (selectedHMO) set.add(normalizeHmoName(selectedHMO));
		return Array.from(set);
	}, [
		customHmos,
		allHmoSummary,
		selectedHMO
	]);
	const selectedHmoSummary = (0, import_react.useMemo)(() => allHmoSummary.find((s) => normalizeHmoName(s.hmo) === normalizeHmoName(selectedHMO)), [allHmoSummary, selectedHMO]);
	(0, import_react.useMemo)(() => items.filter((i) => !i.price || Number(i.price) === 0).length, [items]);
	const openTariffForHmo = (hmo) => {
		const norm = normalizeHmoName(hmo);
		setSelectedHMO(norm);
		setSelectedCategory("ALL");
		setSearch("");
		setTimeout(() => {
			tariffListRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		}, 80);
	};
	const handleAddHmoName = async (e) => {
		if (e) e.preventDefault();
		const name = normalizeHmoName(newHmoName);
		if (!name) {
			alert("Type an HMO name first, e.g. CLEARLINE HMO");
			return;
		}
		if (allHmoOptions.includes(name)) {
			alert(`${name} is already in Select HMO`);
			setSelectedHMO(name);
			setShowAddHmo(false);
			setNewHmoName("");
			return;
		}
		setIsAddingHmo(true);
		try {
			if (hospitalId) {
				try {
					await supabase.from("hospital_hmos").insert({
						hospital_id: hospitalId,
						name,
						is_active: true
					});
				} catch {}
				try {
					const prev = JSON.parse(localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || "[]");
					const next = Array.from(/* @__PURE__ */ new Set([...prev, name]));
					localStorage.setItem(`dcoramed_custom_hmos_${hospitalId}`, JSON.stringify(next));
				} catch {}
			}
			setCustomHmos((prev) => Array.from(/* @__PURE__ */ new Set([...prev, name])).sort());
			setSelectedHMO(name);
			setCsvNotice(`Added ${name} to Select HMO - now upload its CSV or add tariffs`);
			setTimeout(() => setCsvNotice(""), 5e3);
		} catch (err) {
			alert(`Failed: ${err.message}`);
		} finally {
			setIsAddingHmo(false);
			setNewHmoName("");
			setShowAddHmo(false);
		}
	};
	const handleRemoveCustomHmo = async (name) => {
		if (!confirm(`Remove ${name} from Select HMO list? Its uploaded tariffs are NOT deleted - you can re-add the name anytime.`)) return;
		try {
			if (hospitalId) {
				try {
					await supabase.from("hospital_hmos").delete().eq("hospital_id", hospitalId).eq("name", name);
				} catch {}
				try {
					const prev = JSON.parse(localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || "[]");
					localStorage.setItem(`dcoramed_custom_hmos_${hospitalId}`, JSON.stringify(prev.filter((n) => normalizeHmoName(n) !== name)));
				} catch {}
			}
			setCustomHmos((prev) => prev.filter((h) => h !== name));
			if (normalizeHmoName(selectedHMO) === name) setSelectedHMO("AVON HMO");
		} catch {}
	};
	const filteredItems = (0, import_react.useMemo)(() => {
		return items.filter((item) => {
			const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.code.toLowerCase().includes(search.toLowerCase());
			const matchesCategory = selectedCategory === "ALL" || item.category.toUpperCase() === selectedCategory.toUpperCase() || selectedCategory === "DRUG" && item.category.toUpperCase() === "DRUGS" || selectedCategory === "CONSULTATION" && item.category.toUpperCase() === "CONSULTATIONS";
			return matchesSearch && matchesCategory;
		});
	}, [
		items,
		search,
		selectedCategory
	]);
	const handleAddItem = async (e) => {
		e.preventDefault();
		if (!newItemName || !newItemCode) {
			alert("Fill name and code");
			return;
		}
		const normHmo = normalizeHmoName(selectedHMO);
		try {
			if (normHmo === "NHIS") {
				const hmoRow = nhisRowToHmoTariff({
					code: newItemCode,
					service_name: newItemName,
					category: newItemCategory,
					nhis_price: Number(newItemPrice || 0),
					private_price: Number(newItemPrivatePrice || newItemPrice || 0),
					is_nhis_covered: newItemCovered
				}, hospitalId);
				const { data, error } = await supabase.from("hmo_tariffs").upsert(hmoRow, { onConflict: "hospital_id,hmo,code" }).select().single();
				if (error) throw error;
				try {
					await supabase.from("hospital_nhis_price_list").upsert(nhisRowToPriceList({
						code: newItemCode,
						service_name: newItemName,
						category: newItemCategory,
						nhis_price: Number(newItemPrice || 0),
						private_price: Number(newItemPrivatePrice || newItemPrice || 0),
						is_nhis_covered: newItemCovered
					}, hospitalId), { onConflict: "hospital_id,code" });
				} catch {}
				setItems((prev) => [{
					...data,
					price: parsePriceValue(data.price),
					covered: newItemCovered
				}, ...prev.filter((p) => p.code !== data.code)]);
			} else {
				const newItem = {
					code: normalizeCode(newItemCode),
					name: newItemName.trim(),
					category: newItemCategory.toUpperCase(),
					price: newItemPrice ? parsePriceValue(newItemPrice) : 0,
					hmo: normHmo,
					hospital_id: hospitalId
				};
				const { data, error } = await supabase.from("hmo_tariffs").upsert(newItem, { onConflict: "hospital_id,hmo,code" }).select().single();
				if (error) throw error;
				setItems((prev) => [{
					...data,
					price: parsePriceValue(data.price)
				}, ...prev.filter((p) => p.code !== data.code)]);
			}
			setIsModalOpen(false);
			setNewItemName("");
			setNewItemCode("");
			setNewItemPrice("");
			setNewItemPrivatePrice("");
			setNewItemCovered(true);
			setCsvNotice(`Saved ${newItemName} to ${normHmo}`);
			setTimeout(() => setCsvNotice(""), 4e3);
			fetchAllHmoTariffs();
		} catch (err) {
			alert(`Failed: ${err.message}`);
		}
	};
	const buildFuzzyLookups = async (allPricedRows) => {
		const byCode = /* @__PURE__ */ new Map();
		const byName = /* @__PURE__ */ new Map();
		const byFirstWord = /* @__PURE__ */ new Map();
		const byCategory = /* @__PURE__ */ new Map();
		let consultPrices = [];
		let followUpPrices = [];
		let allPrices = [];
		const addRow = (codeVal, nameVal, catVal, p) => {
			if (!p || p <= 0) return;
			const code = normalizeCode(codeVal);
			const nm = String(nameVal || "").toLowerCase().trim();
			if (code) {
				if (!byCode.has(code)) byCode.set(code, p);
			}
			if (nm) {
				if (!byName.has(nm)) byName.set(nm, p);
			}
			const first = nm.split(" ")[0] || "";
			if (first.length >= 4) {
				if (!byFirstWord.has(first)) byFirstWord.set(first, p);
			}
			const cat = String(catVal || "GENERAL").toUpperCase().trim();
			if (!byCategory.has(cat)) byCategory.set(cat, []);
			byCategory.get(cat).push(p);
			allPrices.push(p);
			if (nm.indexOf("consultation") !== -1) consultPrices.push(p);
			if (nm.indexOf("follow up") !== -1 || nm.indexOf("review") !== -1) followUpPrices.push(p);
		};
		try {
			const { data: legacy } = await supabase.from("hospital_nhis_price_list").select("*").eq("hospital_id", hospitalId).limit(1e4);
			legacy?.forEach((r) => {
				const p = parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || parsePriceValue(r.amount);
				addRow(r.code || r.service_code || r.item_code || "", r.service_name || r.name || "", r.category || "GENERAL", p);
			});
		} catch {}
		try {
			const { data: svc } = await supabase.from("hospital_service_prices").select("*").eq("hospital_id", hospitalId).limit(1e4);
			svc?.forEach((r) => {
				let p = 0;
				if (r.amount_kobo != null) p = Number(r.amount_kobo) / 100;
				else if (r.price_kobo != null) p = Number(r.price_kobo) / 100;
				else if (r.price != null) p = parsePriceValue(r.price);
				else if (r.amount != null) p = parsePriceValue(r.amount);
				addRow(r.code || r.service_code || r.item_code || "", r.name || r.service_name || r.item_name || r.service || r.description || "", r.category || "GENERAL", p);
			});
		} catch {}
		allPricedRows.forEach((r) => {
			const p = parsePriceValue(r.price);
			if (p > 0) addRow(r.code, r.name, r.category, p);
		});
		const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
		const categoryAvg = /* @__PURE__ */ new Map();
		byCategory.forEach((arr, cat) => {
			const v = avg(arr);
			if (v > 0) categoryAvg.set(cat, v);
		});
		return {
			byCode,
			byName,
			byFirstWord,
			categoryAvg,
			consultAvg: avg(consultPrices),
			followUpAvg: avg(followUpPrices),
			overallAvg: avg(allPrices)
		};
	};
	const fuzzyPriceFor = (nameVal, codeVal, catVal, lookups) => {
		const nm = String(nameVal || "").toLowerCase().trim();
		const code = normalizeCode(codeVal);
		const cat = String(catVal || "GENERAL").toUpperCase().trim();
		if (code && lookups.byCode.get(code) > 0) return lookups.byCode.get(code);
		if (nm && lookups.byName.get(nm) > 0) return lookups.byName.get(nm);
		const first = nm.split(" ")[0] || "";
		if (first.length >= 4 && lookups.byFirstWord.get(first) > 0) return lookups.byFirstWord.get(first);
		if (nm.indexOf("consultation") !== -1 && lookups.consultAvg > 0) return lookups.consultAvg;
		if ((nm.indexOf("follow up") !== -1 || nm.indexOf("review") !== -1) && lookups.followUpAvg > 0) return lookups.followUpAvg;
		if (lookups.categoryAvg.get(cat) > 0) return lookups.categoryAvg.get(cat);
		if (lookups.overallAvg > 0) return lookups.overallAvg;
		return 0;
	};
	const handleRepairPrices = async () => {
		if (!hospitalId) return;
		setIsRepairing(true);
		try {
			const { data: allRows, error } = await supabase.from("hmo_tariffs").select("id,code,name,category,price,hmo").eq("hospital_id", hospitalId).limit(1e4);
			if (error) throw error;
			const rows = allRows || [];
			const lookups = await buildFuzzyLookups(rows);
			let fixed = 0, renamed = 0, fuzzyFixed = 0, avgFixed = 0;
			for (let i = 0; i < rows.length; i++) {
				const row = rows[i];
				const updates = {};
				const normHmo = normalizeHmoName(row.hmo);
				if (normHmo && normHmo !== row.hmo) {
					updates.hmo = normHmo;
					renamed++;
				}
				const normCode = normalizeCode(row.code);
				if (normCode && normCode !== row.code) updates.code = normCode;
				const curPrice = parsePriceValue(row.price);
				if (!curPrice || curPrice === 0) {
					const fill = fuzzyPriceFor(row.name, normCode, row.category, lookups);
					if (fill > 0) {
						updates.price = fill;
						fixed++;
						const nm = String(row.name || "").toLowerCase();
						const isExact = lookups.byCode.get(normCode) === fill || lookups.byName.get(nm) === fill;
						if (!isExact) fuzzyFixed++;
						if (lookups.categoryAvg.get(String(row.category || "GENERAL").toUpperCase().trim()) === fill && !isExact && nm.indexOf("consultation") === -1) avgFixed++;
					}
				}
				if (Object.keys(updates).length > 0) await supabase.from("hmo_tariffs").update(updates).eq("id", row.id).eq("hospital_id", hospitalId);
			}
			setCsvNotice(`Repair done - fixed ${fixed} zero prices (${fuzzyFixed} by fuzzy name / consult / category avg, ${avgFixed} by category avg estimate - replace with real AXA list when you get it), normalised ${renamed} HMO names.`);
			await fetchData();
			fetchAllHmoTariffs();
		} catch (err) {
			alert(`Repair failed: ${err.message}.`);
		} finally {
			setIsRepairing(false);
			setTimeout(() => setCsvNotice(""), 8e3);
		}
	};
	const handleCsvUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const currentHospitalId = hospitalId;
		if (!currentHospitalId) {
			alert("Hospital access is required");
			return;
		}
		const normHmo = normalizeHmoName(selectedHMO);
		setUploadingCsv(true);
		const reader = new FileReader();
		reader.onload = async (event) => {
			try {
				const text = event.target?.result;
				if (normHmo === "NHIS") {
					let rows = [];
					try {
						const parsed = parseNhisCsv(text);
						if (!parsed.errors.length && parsed.rows.length > 0) rows = parsed.rows.map((r) => nhisRowToHmoTariff(r, currentHospitalId));
					} catch {}
					if (rows.length === 0) rows = parseHmoCsv(text, "NHIS", currentHospitalId).rows.map((r) => ({
						...r,
						hmo: "NHIS",
						category: nhisCategory(r.category)
					}));
					if (rows.length === 0) throw new Error("No valid rows found - check CSV header has Code, Service Name, Category, Price");
					await replaceHmoTariffs(currentHospitalId, "NHIS", rows);
					try {
						const legacyRows = rows.map((r) => ({
							code: r.code,
							service_name: r.name,
							category: "other",
							nhis_price: Number(r.price || 0),
							private_price: Number(r.price || 0),
							is_nhis_covered: true,
							requires_approval: false,
							hospital_id: currentHospitalId
						}));
						for (let i = 0; i < legacyRows.length; i += 50) await supabase.from("hospital_nhis_price_list").upsert(legacyRows.slice(i, i + 50), { onConflict: "hospital_id,code" });
					} catch {}
					await fetchData("NHIS");
					setCsvNotice(`Success! Replaced NHIS tariff - ${rows.length} services - old NHIS deleted.`);
					fetchAllHmoTariffs();
					setUploadingCsv(false);
					setTimeout(() => setCsvNotice(""), 7e3);
					e.target.value = "";
					return;
				}
				const parsed = parseHmoCsv(text, normHmo, currentHospitalId);
				if (parsed.rows.length === 0) {
					alert(`No valid rows. ${parsed.warnings.join(" ")}`);
					setUploadingCsv(false);
					e.target.value = "";
					return;
				}
				if (parsed.zeroPriceCount > 0) try {
					const { data: priced } = await supabase.from("hmo_tariffs").select("code,name,category,price").eq("hospital_id", currentHospitalId).limit(1e4);
					const lookups = await buildFuzzyLookups(priced || []);
					let filled = 0;
					parsed.rows.forEach((r) => {
						if (!r.price || Number(r.price) === 0) {
							const f = fuzzyPriceFor(r.name, r.code, r.category, lookups);
							if (f > 0) {
								r.price = f;
								filled++;
							}
						}
					});
					if (filled > 0) {
						parsed.zeroPriceCount = Math.max(0, parsed.zeroPriceCount - filled);
						setCsvNotice(`Auto-filled ${filled} missing prices from NHIS / AVON / category avg - check them and edit any estimate.`);
					}
				} catch {}
				await replaceHmoTariffs(currentHospitalId, normHmo, parsed.rows);
				await fetchData(normHmo);
				let msg = `Success! Replaced ${normHmo} tariff - ${parsed.rows.length} services - old tariff deleted.`;
				if (parsed.warnings.length) msg += ` ${parsed.warnings.join(" ")}`;
				setCsvNotice(msg);
				fetchAllHmoTariffs();
			} catch (err) {
				alert(`Failed: ${err.message}`);
			} finally {
				setUploadingCsv(false);
				setTimeout(() => setCsvNotice(""), 9e3);
				e.target.value = "";
			}
		};
		reader.readAsText(file);
	};
	const handleCsvUploadForHmo = async (targetHmo, file) => {
		if (!file || !targetHmo) return;
		const normTarget = normalizeHmoName(targetHmo);
		setReplacingHmo(normTarget);
		const currentHospitalId = hospitalId;
		if (!currentHospitalId) {
			alert("Hospital access is required");
			setReplacingHmo(null);
			return;
		}
		const reader = new FileReader();
		reader.onload = async (event) => {
			try {
				const text = event.target?.result;
				if (normTarget === "NHIS") {
					let rows = [];
					try {
						const parsed = parseNhisCsv(text);
						if (!parsed.errors.length && parsed.rows.length > 0) rows = parsed.rows.map((r) => nhisRowToHmoTariff(r, currentHospitalId));
					} catch {}
					if (rows.length === 0) rows = parseHmoCsv(text, "NHIS", currentHospitalId).rows.map((r) => ({
						...r,
						hmo: "NHIS",
						category: nhisCategory(r.category)
					}));
					await replaceHmoTariffs(currentHospitalId, "NHIS", rows);
					try {
						const legacyRows2 = rows.map((r) => ({
							code: r.code,
							service_name: r.name,
							category: "other",
							nhis_price: Number(r.price || 0),
							private_price: Number(r.price || 0),
							is_nhis_covered: true,
							requires_approval: false,
							hospital_id: currentHospitalId
						}));
						for (let i = 0; i < legacyRows2.length; i += 50) await supabase.from("hospital_nhis_price_list").upsert(legacyRows2.slice(i, i + 50), { onConflict: "hospital_id,code" });
					} catch {}
					setCsvNotice(`Replaced NHIS tariff - ${rows.length} services - old NHIS deleted`);
					setSelectedHMO("NHIS");
					await fetchData("NHIS");
					fetchAllHmoTariffs();
					return;
				}
				const parsed = parseHmoCsv(text, normTarget, currentHospitalId);
				if (parsed.rows.length === 0) {
					alert(`No valid rows. ${parsed.warnings.join(" ")}`);
					setReplacingHmo(null);
					return;
				}
				if (parsed.zeroPriceCount > 0) try {
					const { data: priced2 } = await supabase.from("hmo_tariffs").select("code,name,category,price").eq("hospital_id", currentHospitalId).limit(1e4);
					const lookups2 = await buildFuzzyLookups(priced2 || []);
					let filled2 = 0;
					parsed.rows.forEach((r) => {
						if (!r.price || Number(r.price) === 0) {
							const f = fuzzyPriceFor(r.name, r.code, r.category, lookups2);
							if (f > 0) {
								r.price = f;
								filled2++;
							}
						}
					});
					if (filled2 > 0) parsed.zeroPriceCount = Math.max(0, parsed.zeroPriceCount - filled2);
				} catch {}
				await replaceHmoTariffs(currentHospitalId, normTarget, parsed.rows);
				let msg = `Replaced ${normTarget} tariff - ${parsed.rows.length} services - old tariff deleted`;
				setCsvNotice(msg);
				setSelectedHMO(normTarget);
				await fetchData(normTarget);
				fetchAllHmoTariffs();
			} catch (err) {
				alert(`Failed: ${err.message}`);
			} finally {
				setReplacingHmo(null);
			}
		};
		reader.readAsText(file);
	};
	const confirmDeleteSingle = async () => {
		if (!deleteSingleId) return;
		setIsDeleting(true);
		const { error } = await supabase.from("hmo_tariffs").delete().eq("id", deleteSingleId).eq("hospital_id", hospitalId);
		if (!error) {
			setItems((prev) => prev.filter((i) => i.id !== deleteSingleId));
			fetchAllHmoTariffs();
			setCsvNotice("Tariff deleted");
		}
		setIsDeleting(false);
		setDeleteSingleId(null);
	};
	const confirmDeleteHmoTariffs = async () => {
		if (!deleteTargetHmo) return;
		setIsDeleting(true);
		try {
			const norm = normalizeHmoName(deleteTargetHmo);
			const { data: allForHmo } = await supabase.from("hmo_tariffs").select("id,hmo").eq("hospital_id", hospitalId);
			const ids = (allForHmo || []).filter((r) => normalizeHmoName(r.hmo) === norm).map((r) => r.id);
			if (ids.length > 0) {
				const { error } = await supabase.from("hmo_tariffs").delete().in("id", ids).eq("hospital_id", hospitalId);
				if (error) throw error;
			} else {
				const { error } = await supabase.from("hmo_tariffs").delete().eq("hospital_id", hospitalId).eq("hmo", deleteTargetHmo);
				if (error) throw error;
			}
			setCsvNotice(`Deleted all ${norm} tariffs - upload new CSV to reconnect prices`);
			if (normalizeHmoName(selectedHMO) === norm) setItems([]);
			fetchAllHmoTariffs();
		} catch (err) {
			setCsvNotice(`Delete failed: ${err.message}`);
		} finally {
			setIsDeleting(false);
			setDeleteTargetHmo(null);
		}
	};
	if (hospitalLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen -m-6 p-6 flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center gap-3 text-slate-600 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-8 rounded-full border-4 border-[#0056D2] border-t-transparent animate-spin" }), "Loading hospital…"]
		})
	});
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen -m-6 p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border bg-white p-6 text-sm text-slate-700",
			children: "Hospital access is required to manage tariffs."
		})
	});
	if (showAllPage) {
		const groupedAll = {};
		allTariffs.forEach((t) => {
			const h = normalizeHmoName(t.hmo || "UNKNOWN");
			if (!groupedAll[h]) groupedAll[h] = [];
			groupedAll[h].push(t);
		});
		const hmoNames = Object.keys(groupedAll).sort();
		const filteredGrouped = hmoNames.map((hmo) => {
			return {
				hmo,
				list: groupedAll[hmo].filter((it) => {
					if (allPageCategory !== "ALL" && String(it.category || "").toUpperCase() !== allPageCategory) return false;
					if (allPageSearch) {
						const q = allPageSearch.toLowerCase();
						if (String(it.name || "").toLowerCase().indexOf(q) === -1 && String(it.code || "").toLowerCase().indexOf(q) === -1) return false;
					}
					return true;
				})
			};
		}).filter((g) => g.list.length > 0);
		const totalAll = allTariffs.length;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative min-h-screen -m-6 p-4 sm:p-6 space-y-5 overflow-hidden bg-gradient-to-br from-[#dbeafe] via-[#eef2ff] to-[#ccfbf1]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-[#0056D2] via-[#0a6cff] to-[#00A69C] text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-blue-900/20 border border-white/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowAllPage(false),
								className: "bg-white text-[#0056D2] hover:bg-blue-50 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow mb-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " Back to Tariffs"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-extrabold text-2xl tracking-tight",
								children: "All HMOs' Tariffs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs mt-1 text-blue-50",
								children: [
									hospitalName,
									" • ",
									hmoNames.length,
									" HMOs • ",
									totalAll,
									" total services • New upload replaces old tariff for that HMO"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 flex-wrap",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => void fetchAllTariffs(),
								className: "bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-xl transition border border-white/25 flex items-center gap-2 text-xs font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), " Sync"]
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-col md:flex-row gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full md:w-2/3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
								children: "Search All HMOs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: allPageSearch,
									onChange: (e) => setAllPageSearch(e.target.value),
									placeholder: "Search by name or code across all HMOs...",
									className: "w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full md:w-1/3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
								children: "Category"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: allPageCategory,
								onChange: (e) => setAllPageCategory(e.target.value),
								className: "w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "ALL",
										children: "ALL CATEGORIES"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "DRUGS",
										children: "DRUGS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "LABORATORY",
										children: "LABORATORY"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "CONSULTATIONS",
										children: "CONSULTATIONS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "RADIOLOGY",
										children: "RADIOLOGY"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "PROCEDURE",
										children: "PROCEDURE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "GENERAL",
										children: "GENERAL"
									})
								]
							})]
						})]
					})]
				}), loadingAllTariffs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white rounded-2xl p-10 text-center text-xs text-slate-400",
					children: "Loading all tariffs..."
				}) : filteredGrouped.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white rounded-2xl p-10 text-center space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-bold text-slate-600",
						children: [
							"No tariffs found",
							allPageSearch ? ` for "${allPageSearch}"` : "",
							"."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400",
						children: "Upload a CSV for an HMO to see it here."
					})]
				}) : filteredGrouped.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white/95 backdrop-blur rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-[#00A69C] inline-block" }), g.hmo]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-500 mt-1",
								children: [
									g.list.length,
									" services",
									allPageSearch || allPageCategory !== "ALL" ? " (filtered)" : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setShowAllPage(false);
									setSelectedHMO(g.hmo);
									setSelectedCategory("ALL");
									setSearch("");
								},
								className: "text-[11px] font-bold px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0056D2]",
								children: [
									"Open ",
									g.hmo,
									" Page →"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100",
							children: g.list.slice(0, 200).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900 truncate",
										children: item.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500",
										children: [
											"Code: ",
											item.code,
											" • ",
											String(item.category || "GENERAL").toUpperCase()
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-extrabold text-[#0056D2] whitespace-nowrap",
									children: formatNaira(item.price)
								})]
							}, item.id))
						}),
						g.list.length > 200 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-400 text-center",
							children: [
								"Showing first 200 of ",
								g.list.length,
								" - use Search to narrow."
							]
						})
					]
				}, g.hmo))]
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-screen -m-6 p-4 sm:p-6 space-y-5 overflow-hidden bg-gradient-to-br from-[#dbeafe] via-[#eef2ff] to-[#ccfbf1]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-teal-300/40 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-0 opacity-[0.35]",
				style: {
					backgroundImage: "radial-gradient(#0056D2 1px, transparent 1px)",
					backgroundSize: "22px 22px"
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-gradient-to-r from-[#0056D2] via-[#0a6cff] to-[#00A69C] text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-blue-900/20 border border-white/20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-4 h-4" }),
											" ",
											hospitalName,
											" • Financial Operations"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-extrabold text-2xl tracking-tight",
										children: "🏥 HMO Tariffs & Pricing Matrix"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs mt-1 text-blue-50",
										children: [
											"Active: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono bg-white/20 px-2 py-0.5 rounded text-white",
												children: [
													hospitalName,
													" (",
													hospitalId.slice(0, 8),
													")"
												]
											}),
											" - Prices auto-applied to all ",
											normalizeHmoName(selectedHMO),
											" patients"
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setIsTemplateModalOpen(true),
											className: "bg-white/15 hover:bg-white/25 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-white/25 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-4 h-4" }), " CSV Guide"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: ".csv",
											onChange: handleCsvUpload,
											className: "hidden",
											id: "hmo-csv-input"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											htmlFor: "hmo-csv-input",
											className: "bg-white text-[#0056D2] px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow select-none",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }),
												" ",
												uploadingCsv ? "Uploading..." : `Upload CSV (${normalizeHmoName(selectedHMO)})`
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: fetchData,
											className: "bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-xl transition border border-white/25 flex items-center gap-2 text-xs font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), " Sync"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => void openAllPage(),
											className: "bg-[#00A69C] hover:bg-[#00908a] text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4" }), " View All HMOs' Tariffs"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => setIsModalOpen(true),
											className: "bg-white text-[#0056D2] hover:bg-blue-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add Tariff"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: handleRepairPrices,
											disabled: isRepairing,
											className: "bg-amber-400 hover:bg-amber-300 text-black px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-4 h-4" }),
												" ",
												isRepairing ? "Repairing..." : "Fix Missing Prices"
											]
										})
									]
								})]
							}),
							csvNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 bg-white/15 border border-white/30 text-white p-3 rounded-xl text-xs font-bold flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-emerald-200" }),
									" ",
									csvNotice
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-6 flex flex-col md:flex-row gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full md:w-1/3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
												children: "Select HMO - All Patients Use This"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												value: normalizeHmoName(selectedHMO),
												onChange: (e) => setSelectedHMO(normalizeHmoName(e.target.value)),
												className: "w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none",
												children: allHmoOptions.map((hmo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: hmo,
													children: [hmo, customHmos.includes(hmo) ? " • Added by hospital" : ""]
												}, hmo))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowAddHmo((v) => !v),
												className: "mt-1.5 text-[11px] font-bold text-white underline underline-offset-2 decoration-white/60 hover:text-blue-100",
												children: "+ Add HMO name to this list"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full md:w-1/3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
											children: "Category"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: selectedCategory,
											onChange: (e) => setSelectedCategory(e.target.value),
											className: "w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ALL",
													children: "ALL CATEGORIES"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "DRUGS",
													children: "DRUGS"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "CONSULTATIONS",
													children: "CONSULTATIONS"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "LABORATORY",
													children: "LABORATORY"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "RADIOLOGY",
													children: "RADIOLOGY"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "PROCEDURE",
													children: "PROCEDURES"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full md:w-1/3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
											children: "Search"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: search,
												onChange: (e) => setSearch(e.target.value),
												placeholder: "Search by name or code...",
												className: "w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-3" })]
										})]
									})
								]
							}),
							showAddHmo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleAddHmoName,
								className: "mt-3 rounded-2xl bg-white p-3 shadow flex flex-col gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: newHmoName,
												onChange: (e) => setNewHmoName(e.target.value),
												placeholder: "Type new HMO name, e.g. CLEARLINE HMO",
												className: "flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold focus:outline-none focus:border-[#0056D2]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "submit",
												disabled: isAddingHmo,
												className: "bg-[#0056D2] hover:bg-[#0046b0] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }),
													" ",
													isAddingHmo ? "Adding..." : "Add HMO Name"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setShowAddHmo(false);
													setNewHmoName("");
												},
												className: "px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100",
												children: "Cancel"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500",
										children: "New name goes straight into Select HMO above. It is saved for this hospital only - old HMOs are never removed. After adding, upload that HMO CSV or add its tariffs."
									}),
									customHmos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: customHmos.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-[#0056D2] text-[11px] font-bold px-2.5 py-1 rounded-full",
											children: [h, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleRemoveCustomHmo(h),
												title: `Remove ${h} from list (tariffs kept)`,
												className: "text-slate-400 hover:text-rose-600 font-black",
												children: "×"
											})]
										}, h))
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white/95 backdrop-blur rounded-2xl border border-amber-200 shadow-sm px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "w-4 h-4 text-amber-600" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-amber-500" }),
										" All Uploaded HMO Tariff CSVs (",
										allHmoSummary.length,
										" HMOs) - Manage Without Disconnecting Patients"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-semibold text-slate-500",
									children: [allHmoSummary.reduce((s, x) => s + x.count, 0), " total services"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => void fetchAllHmoTariffs(),
									title: "Refresh uploaded list",
									className: "bg-amber-100 hover:bg-amber-200 text-amber-800 p-1.5 rounded-lg",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => void openAllPage(),
									className: "bg-[#0056D2] hover:bg-[#0046b0] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }), " View All HMOs' Tariffs →"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-slate-400 hidden sm:inline",
									children: "Tap a name to open its tariff page ↓"
								})
							]
						}), loadingAll ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-2 text-xs text-slate-400",
							children: "Loading all tariffs..."
						}) : allHmoSummary.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-1 text-xs text-slate-500",
							children: "No HMO tariffs uploaded yet - upload a CSV for the selected HMO above, it will appear here as a clickable name."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap items-center gap-1.5",
							children: allHmoSummary.map((entry) => {
								const isActive = normalizeHmoName(entry.hmo) === normalizeHmoName(selectedHMO);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `inline-flex items-center rounded-full border-2 overflow-hidden ${isActive ? "border-[#0056D2] bg-[#0056D2] text-white shadow" : "border-slate-200 bg-white text-slate-800 hover:border-[#0056D2]/50 hover:bg-blue-50"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => openTariffForHmo(entry.hmo),
										title: `Open ${entry.hmo} tariff page - ${entry.count} services`,
										className: "px-3 py-1.5 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5",
										children: [entry.hmo, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/25 text-white" : "bg-blue-50 text-[#0056D2]"}`,
											children: entry.count
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDeleteTargetHmo(entry.hmo),
										title: `Delete all ${entry.hmo} tariffs`,
										className: `px-1.5 py-1.5 text-[11px] font-bold ${isActive ? "text-white/70 hover:text-white" : "text-slate-300 hover:text-rose-600"}`,
										children: "×"
									})]
								}, entry.hmo);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: tariffListRef,
						className: "bg-white/95 backdrop-blur rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4 scroll-mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" }),
									hospitalName,
									" • ",
									normalizeHmoName(selectedHMO)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-500 mt-1",
								children: selectedHmoSummary ? `${selectedHmoSummary.count} services • Last upload: ${new Date(selectedHmoSummary.lastDate).toLocaleDateString()} • Connected - ${normalizeHmoName(selectedHMO)} patients use these prices immediately` : "No tariffs yet for this HMO - upload a CSV or add a tariff below."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-semibold text-slate-500",
										children: [
											"Found ",
											filteredItems.length,
											" Records"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: ".csv",
											className: "hidden",
											onChange: (e) => {
												const f = e.target.files?.[0];
												if (f) handleCsvUploadForHmo(selectedHMO, f);
												e.target.value = "";
											}
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl border cursor-pointer ${replacingHmo === normalizeHmoName(selectedHMO) ? "bg-amber-200 text-amber-900" : "bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
												" ",
												replacingHmo === normalizeHmoName(selectedHMO) ? "Uploading..." : `Upload New CSV (${normalizeHmoName(selectedHMO)})`
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setDeleteTargetHmo(selectedHMO),
										className: "flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }),
											" Delete All ",
											normalizeHmoName(selectedHMO)
										]
									})
								]
							})]
						}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-10 text-center text-slate-400 text-xs",
							children: "Loading..."
						}) : filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-10 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-8 h-8 text-slate-300 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-bold text-slate-600",
									children: ["No tariffs for ", normalizeHmoName(selectedHMO)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-400",
									children: [
										"Upload a CSV for ",
										normalizeHmoName(selectedHMO),
										" above - it will show here with prices + delete, just like the other HMOs."
									]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100",
							children: filteredItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-bold text-slate-900 flex items-center gap-2 flex-wrap",
										children: [
											item.name,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded",
												children: item.code
											}),
											(!item.price || Number(item.price) === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full",
												children: "₦0 - PRICE MISSING"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[10px] text-slate-400 font-semibold uppercase",
										children: ["Category: ", item.category]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `font-extrabold text-sm ${!item.price || Number(item.price) === 0 ? "text-amber-600" : "text-slate-900"}`,
											children: formatNaira(item.price)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-0.5 rounded-full",
											children: normalizeHmoName(selectedHMO) === "NHIS" ? item.covered ? "COVERED · PATIENT 10%" : "NOT COVERED · PRIVATE PRICE" : `${normalizeHmoName(selectedHMO)} APPROVED`
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setDeleteSingleId(item.id),
										title: `Delete ${item.name}`,
										className: "flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), " Delete"]
									})]
								})]
							}, item.id))
						})]
					}),
					deleteTargetHmo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#1a2e26] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between items-start mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "font-bold text-white text-base",
										children: [
											"Delete ALL tariffs for ",
											normalizeHmoName(deleteTargetHmo),
											"?"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setDeleteTargetHmo(null),
										className: "text-white/50 hover:text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-white/70 mb-6",
									children: [
										"This will remove ",
										allHmoSummary.find((s) => normalizeHmoName(s.hmo) === normalizeHmoName(deleteTargetHmo))?.count || items.length,
										" services. Patients will stay with HMO ",
										normalizeHmoName(deleteTargetHmo),
										" but need new tariff upload. Continue?"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isDeleting,
										onClick: () => setDeleteTargetHmo(null),
										className: "px-5 py-2.5 rounded-full bg-white/10 text-white text-sm font-bold hover:bg-white/20",
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isDeleting,
										onClick: confirmDeleteHmoTariffs,
										className: "px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:bg-gray-100 flex items-center gap-2",
										children: [
											isDeleting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }),
											" ",
											isDeleting ? "Deleting..." : "OK"
										]
									})]
								})
							]
						})
					}),
					deleteSingleId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-bold text-slate-900 mb-2",
									children: "Delete this tariff?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 mb-6",
									children: "Cannot be undone."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isDeleting,
										onClick: () => setDeleteSingleId(null),
										className: "px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold",
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isDeleting,
										onClick: confirmDeleteSingle,
										className: "px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-2",
										children: [isDeleting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3 animate-spin" }), " Delete"]
									})]
								})
							]
						})
					}),
					isModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-bold text-base text-slate-900",
								children: ["Add Tariff for ", normalizeHmoName(selectedHMO)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleAddItem,
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
										children: "Item Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: newItemName,
										onChange: (e) => setNewItemName(e.target.value),
										placeholder: "e.g. Artemether Injection",
										className: "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
										children: "Item Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: newItemCode,
										onChange: (e) => setNewItemCode(e.target.value),
										placeholder: "e.g. DRG-102",
										className: "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
										children: "Category"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: newItemCategory,
										onChange: (e) => setNewItemCategory(e.target.value),
										className: "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "DRUGS",
												children: "DRUGS"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "CONSULTATIONS",
												children: "CONSULTATIONS"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "LABORATORY",
												children: "LABORATORY"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "RADIOLOGY",
												children: "RADIOLOGY"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "PROCEDURE",
												children: "PROCEDURE"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "GENERAL",
												children: "GENERAL"
											})
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
										children: normalizeHmoName(selectedHMO) === "NHIS" ? "NHIS Rate (₦)" : "Rate (₦)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										min: "0",
										step: "0.01",
										type: "number",
										value: newItemPrice,
										onChange: (e) => setNewItemPrice(e.target.value),
										placeholder: "2500",
										className: "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
									})] }),
									normalizeHmoName(selectedHMO) === "NHIS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
										children: "Private Rate if Uncovered (₦)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										min: "0",
										step: "0.01",
										type: "number",
										value: newItemPrivatePrice,
										onChange: (e) => setNewItemPrivatePrice(e.target.value),
										placeholder: "5000",
										className: "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2 text-xs font-semibold text-slate-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: newItemCovered,
											onChange: (e) => setNewItemCovered(e.target.checked)
										}), "NHIS covered — patient pays 10%"]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-end gap-2 pt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setIsModalOpen(false),
											className: "px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-100 rounded-xl",
											children: "Cancel"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "px-4 py-2 bg-[#00A69C] text-white text-xs font-bold rounded-xl hover:bg-[#00A69C]",
											children: "Save"
										})]
									})
								]
							})]
						})
					}),
					isTemplateModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "font-bold",
									children: [normalizeHmoName(selectedHMO), " CSV Format"]
								}),
								normalizeHmoName(selectedHMO) === "NHIS" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs overflow-x-auto",
									children: [
										"Code,Service Name,Category,NHIS Price,Private Price,Covered,Dosage Form,Strengths,Presentation",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"DRG001,Paracetamol,pharmacy,750,750,true,Tablet,500mg,10 tablets",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"LAB001,FBC,lab,500,3000,true,,,",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"LAB002,Special test,lab,0,8000,false,,,"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600",
									children: "Covered items charge the patient 10% of the NHIS price. Uncovered items charge the full private price. The previous Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%) format also works; use 10 for covered and 0 for uncovered."
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs",
									children: [
										"code,name,category,price",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"DRG001,Paracetamol,DRUG,500",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"LAB001,FBC,LABORATORY,2000"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 mt-2",
									children: "Any header works now: Price / Amount / Cost / Fee / Rate / Tariff all mean price. Column order does not matter. Comma, semicolon or TAB all work. Title rows before the header are skipped automatically."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-slate-700 bg-blue-50 border border-blue-200 rounded-xl p-3",
									children: "New upload replaces old tariff for this HMO - old rows are deleted, new rows are inserted. Upload only when you have the full new list."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setIsTemplateModalOpen(false),
									className: "w-full bg-slate-900 text-white py-2 rounded text-xs font-bold",
									children: "Close"
								})
							]
						})
					})
				]
			})
		]
	});
}
//#endregion
export { UltimateHmoCatalog as component };
