import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-integrations-CgfrYn0m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ApiIntegrationsPage() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [testId, setTestId] = (0, import_react.useState)("");
	const [testProvider, setTestProvider] = (0, import_react.useState)("NHIS");
	const [testResult, setTestResult] = (0, import_react.useState)("");
	const load = async () => {
		const { data } = await supabase.from("api_integrations").select("*").order("provider");
		setRows(data || []);
		const { data: l } = await supabase.from("eligibility_checks").select("*").order("created_at", { ascending: false }).limit(50);
		setLogs(l || []);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const save = async (row) => {
		const { error } = await supabase.from("api_integrations").update({
			base_url: row.base_url,
			api_key: row.api_key,
			eligibility_endpoint: row.eligibility_endpoint,
			enabled: row.enabled,
			mode: row.mode,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", row.id);
		if (error) alert(error.message);
		else alert(`Saved ${row.provider}`);
	};
	const testEligibility = async () => {
		if (!testId) return alert("Enter Enrollee ID to test");
		setTestResult("Checking...");
		const cleanId = testId.trim().toUpperCase();
		const mock = !cleanId.endsWith("0") ? {
			status: "ELIGIBLE",
			provider: testProvider,
			enrolleeId: cleanId,
			enrolleeName: "Test Enrollee (Mock)",
			planName: "Standard Plan (Mock)",
			expiryDate: "2027-12-31",
			message: "Eligible - TEST MODE"
		} : {
			status: "NOT_ELIGIBLE",
			provider: testProvider,
			enrolleeId: cleanId,
			message: "Not eligible - TEST MODE"
		};
		setTestResult(JSON.stringify(mock, null, 2));
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6",
		children: "Loading API integrations..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 space-y-6 bg-[#f6f8fb] min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold",
				children: "🔌 Super Admin — HMO Portal APIs (Eligibility Only)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-slate-600",
				children: "Enable a portal, paste its API URL + Key, set Test/Live. Hospitals will then be able to check eligibility. No claims yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold",
						children: "Test Eligibility (Super Admin)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: testProvider,
								onChange: (e) => setTestProvider(e.target.value),
								className: "border rounded px-3 py-2 text-sm",
								children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: r.provider,
									children: r.provider
								}, r.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: testId,
								onChange: (e) => setTestId(e.target.value),
								placeholder: "Enrollee ID e.g. NHIS12345",
								className: "border rounded px-3 py-2 text-sm flex-1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: testEligibility,
								className: "bg-blue-600 text-white px-4 py-2 rounded text-sm font-bold",
								children: "Check Eligibility"
							})
						]
					}),
					testResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "bg-slate-900 text-green-300 p-3 rounded text-xs overflow-auto",
						children: testResult
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white rounded-2xl border overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "bg-slate-50 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Portal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Base URL"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "API Key"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Endpoint"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Mode"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "p-3",
								children: "Enabled"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-3" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "p-3 font-bold",
								children: [
									row.display_name,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-400",
										children: row.provider
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "border rounded px-2 py-1 w-48",
									value: row.base_url || "",
									onChange: (e) => setRows((prev) => prev.map((p) => p.id === row.id ? {
										...p,
										base_url: e.target.value
									} : p)),
									placeholder: "https://api.hmo.com"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									className: "border rounded px-2 py-1 w-32",
									value: row.api_key || "",
									onChange: (e) => setRows((prev) => prev.map((p) => p.id === row.id ? {
										...p,
										api_key: e.target.value
									} : p)),
									placeholder: "••••••"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "border rounded px-2 py-1 w-32",
									value: row.eligibility_endpoint || "",
									onChange: (e) => setRows((prev) => prev.map((p) => p.id === row.id ? {
										...p,
										eligibility_endpoint: e.target.value
									} : p))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: row.mode,
									onChange: (e) => setRows((prev) => prev.map((p) => p.id === row.id ? {
										...p,
										mode: e.target.value
									} : p)),
									className: "border rounded px-2 py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "test",
										children: "Test"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "live",
										children: "Live"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: row.enabled,
									onChange: (e) => setRows((prev) => prev.map((p) => p.id === row.id ? {
										...p,
										enabled: e.target.checked
									} : p))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => save(row),
									className: "bg-slate-900 text-white px-3 py-1 rounded text-xs font-bold",
									children: "Save"
								})
							})
						]
					}, row.id)) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white rounded-2xl border p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-bold mb-3",
					children: "Recent Eligibility Checks (All Hospitals)"
				}), logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-400",
					children: "No checks yet"
				}) : logs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between text-xs border-b py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						l.provider,
						" • ",
						l.enrollee_id,
						" • ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: l.status }),
						" • ",
						l.enrollee_name || ""
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-slate-400",
						children: new Date(l.created_at).toLocaleString()
					})]
				}, l.id))]
			})
		]
	});
}
//#endregion
export { ApiIntegrationsPage as component };
