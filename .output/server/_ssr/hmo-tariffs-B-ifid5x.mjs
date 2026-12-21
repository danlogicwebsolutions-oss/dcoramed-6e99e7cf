import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { F as Shield, Ht as Layers, In as CircleAlert, Q as RefreshCw, S as Trash2, Un as Check, W as Search, at as Plus, n as X, on as FileText, v as Upload, xn as Database } from "../_libs/lucide-react.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hmo-tariffs-B-ifid5x.js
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
var nhisCategory = (category) => ({
	pharmacy: "DRUG",
	lab: "LABORATORY",
	radiology: "RADIOLOGY",
	consultation: "CONSULTATION",
	procedure: "PROCEDURE"
})[category] || category.toUpperCase();
var nhisItem = (d, hospitalId) => ({
	id: d.id,
	code: d.code,
	name: d.service_name,
	category: nhisCategory(d.category),
	price: Number(d.is_nhis_covered ? d.nhis_price : d.private_price),
	privatePrice: Number(d.private_price),
	covered: d.is_nhis_covered,
	hmo: "NHIS",
	hospital_id: hospitalId
});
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
	const [newItemCategory, setNewItemCategory] = (0, import_react.useState)("DRUG");
	const [newItemPrice, setNewItemPrice] = (0, import_react.useState)("");
	const [newItemPrivatePrice, setNewItemPrivatePrice] = (0, import_react.useState)("");
	const [newItemCovered, setNewItemCovered] = (0, import_react.useState)(true);
	const [allHmoSummary, setAllHmoSummary] = (0, import_react.useState)([]);
	const [loadingAll, setLoadingAll] = (0, import_react.useState)(false);
	const [replacingHmo, setReplacingHmo] = (0, import_react.useState)(null);
	const [deleteTargetHmo, setDeleteTargetHmo] = (0, import_react.useState)(null);
	const [deleteSingleId, setDeleteSingleId] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const fetchData = async () => {
		if (!hospitalId) {
			setLoading(false);
			return;
		}
		setLoading(true);
		try {
			if (selectedHMO === "NHIS") {
				const { data, error } = await supabase.from("hospital_nhis_price_list").select("id,code,service_name,category,nhis_price,private_price,is_nhis_covered").eq("hospital_id", hospitalId).eq("requires_approval", false).order("code", { ascending: true }).limit(1e3);
				if (error) throw error;
				setItems((data || []).map((d) => nhisItem(d, hospitalId)));
				return;
			}
			const { data, error } = await supabase.from("hmo_tariffs").select("id,code,name,category,price,hmo,hospital_id").eq("hospital_id", hospitalId).eq("hmo", selectedHMO).order("code", { ascending: true }).limit(1e3);
			if (error) throw error;
			setItems(data || []);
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
			const [hmoResult, nhisResult] = await Promise.all([supabase.from("hmo_tariffs").select("hmo, created_at").eq("hospital_id", hospitalId), supabase.from("hospital_nhis_price_list").select("id").eq("hospital_id", hospitalId).eq("requires_approval", false)]);
			if (hmoResult.error) throw hmoResult.error;
			if (nhisResult.error) throw nhisResult.error;
			const grouped = {};
			hmoResult.data?.forEach((row) => {
				const hmo = row.hmo || "UNKNOWN";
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
			if ((nhisResult.data || []).length) summary.unshift({
				hmo: "NHIS",
				count: nhisResult.data?.length || 0,
				lastFile: "NHIS_tariff.csv",
				lastDate: ""
			});
			setAllHmoSummary(summary);
		} catch (e) {} finally {
			setLoadingAll(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchData();
	}, [hospitalId, selectedHMO]);
	(0, import_react.useEffect)(() => {
		fetchAllHmoTariffs();
	}, [hospitalId]);
	const filteredItems = (0, import_react.useMemo)(() => {
		return items.filter((item) => {
			const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.code.toLowerCase().includes(search.toLowerCase());
			const matchesCategory = selectedCategory === "ALL" || item.category.toUpperCase() === selectedCategory.toUpperCase();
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
		try {
			if (selectedHMO === "NHIS") {
				const row = {
					code: newItemCode.toUpperCase().trim(),
					service_name: newItemName.trim(),
					category: newItemCategory === "DRUG" ? "pharmacy" : newItemCategory === "LABORATORY" ? "lab" : newItemCategory.toLowerCase(),
					nhis_price: Number(newItemPrice || 0),
					private_price: Number(newItemPrivatePrice || newItemPrice || 0),
					is_nhis_covered: newItemCovered,
					requires_approval: false,
					hospital_id: hospitalId
				};
				const { data, error } = await supabase.from("hospital_nhis_price_list").upsert(row, { onConflict: "hospital_id,code" }).select("id,code,service_name,category,nhis_price,private_price,is_nhis_covered").single();
				if (error) throw error;
				setItems((prev) => [nhisItem(data, hospitalId), ...prev.filter((p) => p.code !== data.code)]);
			} else {
				const newItem = {
					code: newItemCode.toUpperCase().trim(),
					name: newItemName.trim(),
					category: newItemCategory.toUpperCase(),
					price: newItemPrice ? parseFloat(newItemPrice) : 0,
					hmo: selectedHMO,
					hospital_id: hospitalId
				};
				const { data, error } = await supabase.from("hmo_tariffs").upsert(newItem, { onConflict: "hospital_id,hmo,code" }).select().single();
				if (error) throw error;
				setItems((prev) => [data, ...prev.filter((p) => p.code !== data.code)]);
			}
			setIsModalOpen(false);
			setNewItemName("");
			setNewItemCode("");
			setNewItemPrice("");
			setNewItemPrivatePrice("");
			setNewItemCovered(true);
			setCsvNotice(`Saved ${newItemName} to ${selectedHMO}`);
			setTimeout(() => setCsvNotice(""), 4e3);
			fetchAllHmoTariffs();
		} catch (err) {
			alert(`Failed: ${err.message}`);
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
		setUploadingCsv(true);
		const reader = new FileReader();
		reader.onload = async (event) => {
			try {
				const text = event.target?.result;
				if (selectedHMO === "NHIS") {
					const parsed = parseNhisCsv(text);
					if (parsed.errors.length) throw new Error(parsed.errors.slice(0, 5).join("\n"));
					const deduped = parsed.rows;
					let allData = [];
					for (let i = 0; i < deduped.length; i += 50) {
						const batch = deduped.slice(i, i + 50).map((r) => ({
							...r,
							hospital_id: currentHospitalId,
							requires_approval: false
						}));
						const { data, error } = await supabase.from("hospital_nhis_price_list").upsert(batch, { onConflict: "hospital_id,code" }).select("id,code,service_name,category,nhis_price,private_price,is_nhis_covered");
						if (error) throw error;
						if (data) allData = [...allData, ...data];
					}
					setItems(allData.map((d) => nhisItem(d, currentHospitalId)));
					setCsvNotice(`Success! Imported ${deduped.length} NHIS tariffs.`);
					fetchAllHmoTariffs();
					setUploadingCsv(false);
					setTimeout(() => setCsvNotice(""), 7e3);
					e.target.value = "";
					return;
				}
				const lines = text.split("\n");
				const rawTariffs = [];
				for (let i = 1; i < lines.length; i++) {
					const line = lines[i].trim();
					if (!line) continue;
					const cols = line.split(",").map((c) => c.trim().replace(/^["']|["']$/g, ""));
					if (cols.length >= 2) {
						const code = (cols[0] || `CODE-${i}`).toUpperCase().trim();
						if (!code) continue;
						rawTariffs.push({
							code,
							name: cols[1] || cols[0],
							category: (cols[2] || "GENERAL").toUpperCase().trim(),
							price: parseFloat(cols[3]) || 0,
							hmo: selectedHMO,
							hospital_id: currentHospitalId
						});
					}
				}
				const dedupedMap = /* @__PURE__ */ new Map();
				rawTariffs.forEach((t) => dedupedMap.set(t.code, t));
				const finalTariffs = Array.from(dedupedMap.values());
				if (finalTariffs.length === 0) {
					alert("No valid rows");
					setUploadingCsv(false);
					e.target.value = "";
					return;
				}
				let allData = [];
				const batchSize = 50;
				for (let i = 0; i < finalTariffs.length; i += batchSize) {
					const batch = finalTariffs.slice(i, i + batchSize);
					const { data, error } = await supabase.from("hmo_tariffs").upsert(batch, { onConflict: "hospital_id,hmo,code" }).select();
					if (error) throw error;
					if (data) allData = [...allData, ...data];
				}
				setItems((prev) => {
					const merged = [...allData];
					prev.forEach((p) => {
						if (!finalTariffs.find((n) => n.code === p.code)) merged.push(p);
					});
					return merged;
				});
				setCsvNotice(`Success! Imported ${finalTariffs.length} tariffs for ${selectedHMO}.`);
				fetchAllHmoTariffs();
			} catch (err) {
				alert(`Failed: ${err.message}`);
			} finally {
				setUploadingCsv(false);
				setTimeout(() => setCsvNotice(""), 7e3);
				e.target.value = "";
			}
		};
		reader.readAsText(file);
	};
	const handleCsvUploadForHmo = async (targetHmo, file) => {
		if (!file || !targetHmo) return;
		setReplacingHmo(targetHmo);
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
				if (targetHmo === "NHIS") {
					const parsed = parseNhisCsv(text);
					if (parsed.errors.length) throw new Error(parsed.errors.slice(0, 5).join("\n"));
					for (let i = 0; i < parsed.rows.length; i += 50) {
						const batch = parsed.rows.slice(i, i + 50).map((row) => ({
							...row,
							hospital_id: currentHospitalId,
							requires_approval: false
						}));
						const { error } = await supabase.from("hospital_nhis_price_list").upsert(batch, { onConflict: "hospital_id,code" });
						if (error) throw error;
					}
					setCsvNotice(`Updated NHIS tariff - ${parsed.rows.length} services`);
					if (selectedHMO === "NHIS") await fetchData();
					return;
				}
				const lines = text.split("\n");
				const rawTariffs = [];
				for (let i = 1; i < lines.length; i++) {
					const line = lines[i].trim();
					if (!line) continue;
					const cols = line.split(",").map((c) => c.trim().replace(/^["']|["']$/g, ""));
					if (cols.length >= 2) {
						const code = (cols[0] || `CODE-${i}`).toUpperCase().trim();
						if (!code) continue;
						rawTariffs.push({
							code,
							name: cols[1] || cols[0],
							category: (cols[2] || "GENERAL").toUpperCase().trim(),
							price: parseFloat(cols[3]) || 0,
							hmo: targetHmo,
							hospital_id: currentHospitalId
						});
					}
				}
				const dedupedMap = /* @__PURE__ */ new Map();
				rawTariffs.forEach((t) => dedupedMap.set(t.code, t));
				const finalTariffs = Array.from(dedupedMap.values());
				if (finalTariffs.length === 0) {
					alert("No valid rows");
					setReplacingHmo(null);
					return;
				}
				await supabase.from("hmo_tariffs").delete().eq("hospital_id", currentHospitalId).eq("hmo", targetHmo);
				let allData = [];
				const batchSize = 50;
				for (let i = 0; i < finalTariffs.length; i += batchSize) {
					const batch = finalTariffs.slice(i, i + batchSize);
					const { data, error } = await supabase.from("hmo_tariffs").upsert(batch, { onConflict: "hospital_id,hmo,code" }).select();
					if (error) throw error;
					if (data) allData = [...allData, ...data];
				}
				setCsvNotice(`Replaced ${targetHmo} tariff - ${finalTariffs.length} services`);
				if (targetHmo === selectedHMO) setItems(allData);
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
		const { error } = selectedHMO === "NHIS" ? await supabase.from("hospital_nhis_price_list").delete().eq("id", deleteSingleId).eq("hospital_id", hospitalId) : await supabase.from("hmo_tariffs").delete().eq("id", deleteSingleId).eq("hospital_id", hospitalId);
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
			if (deleteTargetHmo === "NHIS") throw new Error("Delete NHIS services individually so approved prices are not accidentally removed");
			const { error } = await supabase.from("hmo_tariffs").delete().eq("hospital_id", hospitalId).eq("hmo", deleteTargetHmo);
			if (error) throw error;
			setCsvNotice(`Deleted all ${deleteTargetHmo} tariffs - upload new CSV to reconnect prices`);
			if (deleteTargetHmo === selectedHMO) setItems([]);
			fetchAllHmoTariffs();
		} catch (err) {
			setCsvNotice(`Delete failed: ${err.message}`);
		} finally {
			setIsDeleting(false);
			setDeleteTargetHmo(null);
		}
	};
	if (hospitalLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 bg-[#f6f8fb] min-h-screen -m-6 flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-center gap-3 text-slate-600 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-8 rounded-full border-4 border-[#0056D2] border-t-transparent animate-spin" }), "Loading hospital…"]
		})
	});
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 bg-[#f6f8fb] min-h-screen -m-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border bg-white p-6 text-sm text-slate-700",
			children: "Hospital access is required to manage tariffs."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 bg-[#f6f8fb] min-h-screen -m-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#0056D2] text-white rounded-2xl p-6 shadow-sm border border-[#0056D2]",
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
										className: "font-mono bg-[#0056D2] px-2 py-0.5 rounded text-white",
										children: [
											hospitalName,
											" (",
											hospitalId.slice(0, 8),
											")"
										]
									}),
									" - Prices auto-applied to all ",
									selectedHMO,
									" patients"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setIsTemplateModalOpen(true),
									className: "bg-[#0056D2] hover:bg-[#0056D2] text-blue-50 px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-[#0056D2] flex items-center gap-1.5",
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
									className: "bg-blue-600 hover:bg-[#0056D2] text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm select-none",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4" }),
										" ",
										uploadingCsv ? "Uploading..." : `Upload CSV (${selectedHMO})`
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: fetchData,
									className: "bg-[#0056D2] hover:bg-[#0056D2] text-white p-2.5 rounded-xl transition border border-blue-600 flex items-center gap-2 text-xs font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), " Sync"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setIsModalOpen(true),
									className: "bg-white text-[#0056D2] hover:bg-blue-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add Tariff"]
								})
							]
						})]
					}),
					csvNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 bg-blue-600/20 border border-blue-500 text-blue-50 p-3 rounded-xl text-xs font-bold flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-blue-200" }),
							" ",
							csvNotice
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-col md:flex-row gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full md:w-1/3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-bold uppercase text-blue-100 mb-1",
									children: "Select HMO - All Patients Use This"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: selectedHMO,
									onChange: (e) => setSelectedHMO(e.target.value),
									className: "w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none",
									children: NIGERIAN_HMOS.map((hmo) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: hmo,
										children: hmo
									}, hmo))
								})]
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
											value: "DRUG",
											children: "DRUGS"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "CONSULTATION",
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
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border-2 border-amber-200 shadow-sm p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-amber-100 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "w-5 h-5 text-amber-600" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-amber-500" }),
							"Ultimate - All Uploaded HMO Tariff CSVs (",
							allHmoSummary.length,
							" HMOs) - Manage Without Disconnecting Patients"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-semibold text-slate-500",
							children: [allHmoSummary.reduce((s, x) => s + x.count, 0), " total services"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => void fetchAllHmoTariffs(),
							className: "bg-amber-100 hover:bg-amber-200 text-amber-800 p-1.5 rounded-lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" })
						})]
					})]
				}), loadingAll ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 text-center text-xs text-slate-400",
					children: "Loading all tariffs..."
				}) : allHmoSummary.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-8 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-10 h-10 text-slate-200 mx-auto mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold text-slate-500",
						children: "No HMO tariffs uploaded yet"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 md:grid-cols-2 lg:grid-cols-3",
					children: allHmoSummary.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-2 border-slate-100 rounded-xl p-3 space-y-2 hover:border-amber-200 hover:bg-amber-50/50 transition",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-extrabold text-xs text-slate-900 truncate",
											children: entry.hmo
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-600 mt-0.5",
											children: [
												entry.count,
												" services",
												entry.lastDate ? ` • Last: ${new Date(entry.lastDate).toLocaleDateString()}` : " • Hospital-approved list"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-[#0056D2] font-bold mt-1",
											children: [
												"✅ Connected - ",
												entry.hmo,
												" patients use these prices immediately"
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-1 rounded-full shrink-0",
									children: entry.count
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: ".csv",
										className: "hidden",
										id: `replace-${entry.hmo}`,
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (file) handleCsvUploadForHmo(entry.hmo, file);
											e.target.value = "";
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `flex items-center justify-center gap-1 w-full text-[11px] font-bold px-2 py-1.5 rounded-lg cursor-pointer border ${replacingHmo === entry.hmo ? "bg-amber-200" : "bg-white hover:bg-amber-100 border-amber-200 text-amber-800"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3 h-3" }),
											" ",
											replacingHmo === entry.hmo ? "Uploading..." : "Upload New CSV"
										]
									})]
								}), entry.hmo !== "NHIS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setDeleteTargetHmo(entry.hmo),
									className: "flex-1 flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), " Delete All"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-slate-400",
								children: "Re-upload keeps same HMO name → patients NOT disconnected"
							})
						]
					}, entry.hmo))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-slate-100 pb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" }),
							hospitalName,
							" • ",
							selectedHMO
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-semibold text-slate-500",
						children: [
							"Found ",
							filteredItems.length,
							" Records"
						]
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-10 text-center text-slate-400 text-xs",
					children: "Loading..."
				}) : filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-10 text-center space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-8 h-8 text-slate-300 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-bold text-slate-600",
						children: ["No tariffs for ", selectedHMO]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-slate-100",
					children: filteredItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-bold text-slate-900 flex items-center gap-2",
								children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded",
									children: item.code
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-slate-400 font-semibold uppercase",
								children: ["Category: ", item.category]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-extrabold text-slate-900 text-sm",
									children: ["₦", (item.price || 0).toLocaleString()]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-0.5 rounded-full",
									children: selectedHMO === "NHIS" ? item.covered ? "COVERED · PATIENT 10%" : "NOT COVERED · PRIVATE PRICE" : `${selectedHMO} APPROVED`
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDeleteSingleId(item.id),
								className: "p-1 text-slate-400 hover:text-rose-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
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
									deleteTargetHmo,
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
								allHmoSummary.find((s) => s.hmo === deleteTargetHmo)?.count || items.length,
								" services. Patients will stay with HMO ",
								deleteTargetHmo,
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
						children: ["Add Tariff for ", selectedHMO]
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
										value: "DRUG",
										children: "DRUG"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "CONSULTATION",
										children: "CONSULTATION"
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
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[10px] font-bold text-slate-500 uppercase mb-1",
								children: selectedHMO === "NHIS" ? "NHIS Rate (₦)" : "Rate (₦)"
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
							selectedHMO === "NHIS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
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
							children: [selectedHMO, " CSV Format"]
						}),
						selectedHMO === "NHIS" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs",
							children: [
								"code,name,category,price",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"DRG001,Paracetamol,DRUG,500",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"LAB001,FBC,LABORATORY,2000"
							]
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
	});
}
//#endregion
export { UltimateHmoCatalog as component };
