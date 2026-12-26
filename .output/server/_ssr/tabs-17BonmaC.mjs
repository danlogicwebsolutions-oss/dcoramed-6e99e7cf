import { i as __toESM } from "../_runtime.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { Zn as ChevronDown } from "../_libs/lucide-react.mjs";
import { n as useWorkspaceNavigation } from "./workspace-navigation-FHjIYIC1.mjs";
import { i as Trigger, n as List, r as Root2, t as Content } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tabs-17BonmaC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function Tabs(props) {
	const navigation = useWorkspaceNavigation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root2, {
		...props,
		orientation: navigation ? "vertical" : props.orientation
	});
}
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => {
	const navigation = useWorkspaceNavigation();
	const list = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
		ref,
		className: cn(navigation ? "flex h-auto w-full flex-col items-stretch gap-1 p-2 text-sidebar-foreground [&>button]:h-auto [&>button]:w-full [&>button]:justify-start [&>button]:whitespace-normal [&>button]:rounded-md [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-3 [&>button]:py-2 [&>button]:text-left [&>button]:text-xs [&>button]:text-sidebar-foreground [&>button[data-state=active]]:bg-sidebar-accent [&>button[data-state=active]]:text-sidebar-accent-foreground" : "inline-flex h-auto flex-wrap items-center justify-center gap-1.5 rounded-full bg-transparent p-1 text-muted-foreground", !navigation && className),
		...props
	});
	if (!navigation) return list;
	if (!navigation.target) return null;
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		open: true,
		className: "border-t border-sidebar-border/40 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
			className: "flex cursor-pointer list-none items-center justify-between px-4 py-2 text-xs font-semibold text-sidebar-foreground",
			children: ["Current workspace", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4" })]
		}), list]
	}), navigation.target);
});
TabsList.displayName = List.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-full border border-input bg-secondary px-4 py-1.5 text-sm font-semibold ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm", className),
	...props
}));
TabsTrigger.displayName = Trigger.displayName;
var TabsContent = import_react.forwardRef(({ className, children, ...props }, ref) => {
	const [visited, setVisited] = import_react.useState(false);
	const contentRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const element = contentRef.current;
		if (!element) return;
		const checkActive = () => {
			if (element.dataset.state === "active") setVisited(true);
		};
		checkActive();
		const observer = new MutationObserver(checkActive);
		observer.observe(element, {
			attributes: true,
			attributeFilter: ["data-state"]
		});
		return () => observer.disconnect();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content, {
		...props,
		forceMount: true,
		ref: (element) => {
			contentRef.current = element;
			if (typeof ref === "function") ref(element);
			else if (ref) ref.current = element;
		},
		className: cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=inactive]:hidden", className),
		children: visited ? children : null
	});
});
TabsContent.displayName = Content.displayName;
//#endregion
export { TabsTrigger as i, TabsContent as n, TabsList as r, Tabs as t };
