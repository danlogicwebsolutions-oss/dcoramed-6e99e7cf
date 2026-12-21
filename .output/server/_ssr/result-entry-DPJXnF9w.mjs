import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { kn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as findTest, r as formatResultReport } from "./lab-catalog-BrgGCDCm.mjs";
import { a as Viewport, i as ScrollAreaThumb, n as Root, r as ScrollAreaScrollbar, t as Corner } from "../_libs/radix-ui__react-scroll-area.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/result-entry-DPJXnF9w.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ScrollArea = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Root, {
	ref,
	className: cn("relative overflow-hidden", className),
	...props,
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Viewport, {
			className: "h-full w-full rounded-[inherit]",
			children
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollBar, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Corner, {})
	]
}));
ScrollArea.displayName = Root.displayName;
var ScrollBar = import_react.forwardRef(({ className, orientation = "vertical", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollAreaScrollbar, {
	ref,
	orientation,
	className: cn("flex touch-none select-none transition-colors", orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]", orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
}));
ScrollBar.displayName = ScrollAreaScrollbar.displayName;
/**
* Structured result capture: for every requested test the scientist fills the
* catalogue analytes (typed value or a picked option) and the dialog renders a
* clean printable report body back into the notes field.
*/
function ResultEntry({ tests, onGenerate, triggerLabel = "Enter structured result" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [values, setValues] = (0, import_react.useState)({});
	const [flags, setFlags] = (0, import_react.useState)({});
	const [comment, setComment] = (0, import_react.useState)("");
	const blocks = (0, import_react.useMemo)(() => tests.map((label) => {
		const found = findTest(label);
		const analytes = found?.analytes?.length ? found.analytes : [{ name: label }];
		return {
			test: found?.name ?? label,
			analytes
		};
	}), [tests]);
	function key(test, analyte) {
		return `${test}::${analyte}`;
	}
	function apply() {
		const report = formatResultReport(blocks.map((b) => ({
			test: b.test,
			rows: b.analytes.map((a) => ({
				analyte: a,
				value: values[key(b.test, a.name)] ?? "",
				flag: flags[key(b.test, a.name)]
			}))
		})), comment);
		if (!report.trim()) return;
		onGenerate(report);
		setOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				disabled: tests.length === 0,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "mr-2 h-4 w-4" }), triggerLabel]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Result sheet" }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollArea, {
					className: "h-[55vh] pr-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-5",
						children: blocks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
								children: b.test
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: b.analytes.map((a) => {
									const k = key(b.test, a.name);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid items-center gap-2 sm:grid-cols-[1fr_auto_9rem]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-sm",
													children: a.name
												}), a.range ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														"Normal ",
														a.range,
														a.unit ? ` ${a.unit}` : ""
													]
												}) : null]
											}),
											a.options?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: values[k] ?? "",
												onValueChange: (v) => setValues({
													...values,
													[k]: v
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													className: "w-48",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: a.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: o,
													children: o
												}, o)) })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												className: "w-48",
												placeholder: a.unit ? `Value (${a.unit})` : "Value",
												value: values[k] ?? "",
												onChange: (e) => setValues({
													...values,
													[k]: e.target.value
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: flags[k] ?? "Normal",
												onValueChange: (v) => setFlags({
													...flags,
													[k]: v
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "Normal",
														children: "Normal"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "High",
														children: "High"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "Low",
														children: "Low"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "Abnormal",
														children: "Abnormal"
													})
												] })]
											})
										]
									}, k);
								})
							})]
						}, b.test))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs",
						children: "Comment / impression"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						rows: 2,
						value: comment,
						onChange: (e) => setComment(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: apply,
					children: "Insert into report"
				}) })
			]
		})]
	});
}
//#endregion
export { ScrollArea as n, ResultEntry as t };
