import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Ct as Package, J as Search, ut as Plus, w as Trash2, x as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as PageShell } from "./page-shell-As-1xlSs.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inventory-Dcy-aR4S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Inventory() {
	const { user } = useAuth();
	const [q, setQ] = (0, import_react.useState)("");
	const [items, setItems] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		sku: "",
		stock: "",
		reorder: "",
		batch: "",
		expiry: ""
	});
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("inventory_items").select("id, name, sku, batch_number, expiry_date, stock, reorder_level").order("name");
		setItems(data ?? []);
		setLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const filtered = items.filter((i) => (i.name + (i.sku ?? "")).toLowerCase().includes(q.toLowerCase()));
	const lowStock = items.filter((i) => i.stock <= i.reorder_level);
	const expiringSoon = items.filter((i) => i.expiry_date && new Date(i.expiry_date).getTime() - Date.now() < 90 * 864e5);
	async function add() {
		if (!user) return;
		if (!form.name.trim()) return toast.error("Item name is required");
		const { error } = await supabase.from("inventory_items").insert({
			owner_user_id: user.id,
			name: form.name.trim(),
			sku: form.sku.trim() || null,
			batch_number: form.batch.trim() || null,
			expiry_date: form.expiry || null,
			stock: Number(form.stock || 0),
			reorder_level: Number(form.reorder || 0)
		});
		if (error) return toast.error(error.message);
		setForm({
			name: "",
			sku: "",
			stock: "",
			reorder: "",
			batch: "",
			expiry: ""
		});
		toast.success("Item saved to inventory");
		load();
	}
	async function adjust(item, delta) {
		const next = Math.max(0, item.stock + delta);
		const { error } = await supabase.from("inventory_items").update({ stock: next }).eq("id", item.id);
		if (error) return toast.error(error.message);
		setItems((prev) => prev.map((i) => i.id === item.id ? {
			...i,
			stock: next
		} : i));
		if (next <= item.reorder_level) toast.warning(`${item.name} is at or below its reorder level.`);
	}
	async function remove(id) {
		const { error } = await supabase.from("inventory_items").delete().eq("id", id);
		if (error) return toast.error(error.message);
		setItems((prev) => prev.filter((i) => i.id !== id));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PageShell, {
		icon: Package,
		eyebrow: "Fulfilment",
		title: "Inventory Management",
		description: "Track stock levels, batch numbers and reorder thresholds for every medication and lab consumable your facility dispenses.",
		children: [
			(lowStock.length > 0 || expiringSoon.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-5 border border-destructive/40 flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-sm",
					children: [lowStock.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-primary",
							children: [lowStock.length, " item(s) at or below reorder level:"]
						}),
						" ",
						lowStock.slice(0, 5).map((i) => i.name).join(", ")
					] }), expiringSoon.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-primary",
								children: [expiringSoon.length, " item(s) expiring within 90 days:"]
							}),
							" ",
							expiringSoon.slice(0, 5).map((i) => i.name).join(", ")
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl p-5 grid gap-3 md:grid-cols-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Medication / consumable",
						value: form.name,
						onChange: (e) => setForm({
							...form,
							name: e.target.value
						}),
						className: "md:col-span-2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "SKU / NAFDAC No.",
						value: form.sku,
						onChange: (e) => setForm({
							...form,
							sku: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Batch No.",
						value: form.batch,
						onChange: (e) => setForm({
							...form,
							batch: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						value: form.expiry,
						onChange: (e) => setForm({
							...form,
							expiry: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2 md:col-span-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							placeholder: "Stock",
							value: form.stock,
							onChange: (e) => setForm({
								...form,
								stock: e.target.value
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							placeholder: "Reorder at",
							value: form.reorder,
							onChange: (e) => setForm({
								...form,
								reorder: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: add,
						className: "md:col-span-6 sm:w-fit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add item"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "glass-panel rounded-2xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 border-b border-border/40 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search inventory…",
						className: "bg-transparent outline-none text-sm flex-1"
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-10 text-center text-sm text-muted-foreground",
					children: "Loading…"
				}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-10 text-center text-sm text-muted-foreground",
					children: items.length === 0 ? "No items yet — add your first medication above." : "No matches."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[34rem] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-[11px] uppercase tracking-widest text-muted-foreground bg-secondary/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "Item"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "SKU / Batch"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-left px-4 py-2",
									children: "Expiry"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right px-4 py-2",
									children: "Stock"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "text-right px-4 py-2",
									children: "Reorder at"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-2" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: `border-t border-border/40 ${i.stock <= i.reorder_level ? "bg-destructive/5" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 font-medium text-primary",
									children: i.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-muted-foreground",
									children: [i.sku, i.batch_number].filter(Boolean).join(" · ") || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-muted-foreground",
									children: i.expiry_date ? new Date(i.expiry_date).toLocaleDateString() : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-right font-semibold",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												className: "h-6 w-6 p-0",
												onClick: () => adjust(i, -1),
												children: "−"
											}),
											i.stock,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												className: "h-6 w-6 p-0",
												onClick: () => adjust(i, 1),
												children: "+"
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-right text-muted-foreground",
									children: i.reorder_level
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-right",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => remove(i.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
									})
								})
							]
						}, i.id)) })]
					})
				})]
			})
		]
	});
}
//#endregion
export { Inventory as component };
