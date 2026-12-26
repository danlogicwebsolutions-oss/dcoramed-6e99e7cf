import { i as __toESM } from "../_runtime.mjs";
import { d as DialogContent, f as DialogDescription, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link, h as useRouterState, v as Outlet, w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as ensureValidSession, r as hardSignOut } from "./session-guard-DRlqfnfN.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { h as Slot, y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth, n as ROLE_LABEL } from "./use-auth-oI6wqyqc.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as dcoramed_logo_default } from "./dcoramed-logo-5sBjv4JF.mjs";
import { Ct as Package, D as Syringe, Dn as Earth, Fr as Activity, G as Server, H as ShieldCheck, Nt as MessageSquare, On as Droplets, P as Snowflake, Pr as Ambulance, Qn as ChefHat, Sr as BadgeCheck, Vt as LogOut, Wn as CircleCheck, Wt as LoaderCircle, X as Scissors, Y as ScrollText, Zn as ChevronDown, Zt as LayoutDashboard, ar as CalendarDays, c as Video, cr as Calculator, f as Users, fr as Boxes, ft as Pill, i as Wind, it as Receipt, k as Stethoscope, kn as Download, mn as FlaskConical, n as X, r as Wrench, rn as Inbox, s as Wallet, tr as ChartColumn, un as HeartPulse, ur as Building2, vn as FileText, vr as BedDouble, xt as PanelLeft, z as Shirt, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as verifyAuthSession } from "./auth-verify.functions-n0S95qe-.mjs";
import { n as useWorkspaceNavigation, t as WorkspaceNavigationProvider } from "./workspace-navigation-FHjIYIC1.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as useHospitalAccount } from "./use-hospital-account-DEbg4GQT.mjs";
import { t as Root } from "../_libs/radix-ui__react-separator.mjs";
import { a as Trigger, i as Root3, n as Portal, r as Provider, t as Content2 } from "../_libs/radix-ui__react-tooltip.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/route-DNKcXIBN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MOBILE_BREAKPOINT = 768;
function useIsMobile() {
	const [isMobile, setIsMobile] = import_react.useState(void 0);
	import_react.useEffect(() => {
		const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
		const onChange = () => {
			setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		};
		mql.addEventListener("change", onChange);
		setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return !!isMobile;
}
var Separator = import_react.forwardRef(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
	ref,
	decorative,
	orientation,
	className: cn("shrink-0 bg-border", orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]", className),
	...props
}));
Separator.displayName = Root.displayName;
var Sheet = Dialog;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = import_react.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	}), children]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("animate-pulse rounded-md bg-primary/10", className),
		...props
	});
}
var TooltipProvider = Provider;
var Tooltip = Root3;
var TooltipTrigger = Trigger;
var TooltipContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	sideOffset,
	className: cn("z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-tooltip-content-transform-origin)", className),
	...props
}) }));
TooltipContent.displayName = Content2.displayName;
var SIDEBAR_COOKIE_NAME = "sidebar_state";
var SIDEBAR_COOKIE_MAX_AGE = 3600 * 24 * 7;
var SIDEBAR_WIDTH = "16rem";
var SIDEBAR_WIDTH_MOBILE = "18rem";
var SIDEBAR_WIDTH_ICON = "3rem";
var SIDEBAR_KEYBOARD_SHORTCUT = "b";
var SidebarContext = import_react.createContext(null);
function useSidebar() {
	const context = import_react.useContext(SidebarContext);
	if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
	return context;
}
var SidebarProvider = import_react.forwardRef(({ defaultOpen = true, open: openProp, onOpenChange: setOpenProp, className, style, children, ...props }, ref) => {
	const isMobile = useIsMobile();
	const [openMobile, setOpenMobile] = import_react.useState(false);
	const [_open, _setOpen] = import_react.useState(defaultOpen);
	const open = openProp ?? _open;
	const setOpen = import_react.useCallback((value) => {
		const openState = typeof value === "function" ? value(open) : value;
		if (setOpenProp) setOpenProp(openState);
		else _setOpen(openState);
		document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
	}, [setOpenProp, open]);
	const toggleSidebar = import_react.useCallback(() => {
		return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
	}, [
		isMobile,
		setOpen,
		setOpenMobile
	]);
	import_react.useEffect(() => {
		const handleKeyDown = (event) => {
			if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				toggleSidebar();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [toggleSidebar]);
	const state = open ? "expanded" : "collapsed";
	const contextValue = import_react.useMemo(() => ({
		state,
		open,
		setOpen,
		isMobile,
		openMobile,
		setOpenMobile,
		toggleSidebar
	}), [
		state,
		open,
		setOpen,
		isMobile,
		openMobile,
		setOpenMobile,
		toggleSidebar
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
			delayDuration: 0,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					"--sidebar-width": SIDEBAR_WIDTH,
					"--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
					...style
				},
				className: cn("group/sidebar-wrapper flex min-h-svh w-full has-[[data-variant=inset]]:bg-sidebar", className),
				ref,
				...props,
				children
			})
		})
	});
});
SidebarProvider.displayName = "SidebarProvider";
var Sidebar = import_react.forwardRef(({ side = "left", variant = "sidebar", collapsible = "offcanvas", className, children, ...props }, ref) => {
	const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
	if (collapsible === "none") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", className),
		ref,
		...props,
		children
	});
	if (isMobile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: openMobile,
		onOpenChange: setOpenMobile,
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			"data-sidebar": "sidebar",
			"data-mobile": "true",
			className: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
			style: { "--sidebar-width": SIDEBAR_WIDTH_MOBILE },
			side,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
				className: "sr-only",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Sidebar" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Displays the mobile sidebar." })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full w-full flex-col",
				children
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: "group peer hidden text-sidebar-foreground md:block",
		"data-state": state,
		"data-collapsible": state === "collapsed" ? collapsible : "",
		"data-variant": variant,
		"data-side": side,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", variant === "floating" || variant === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)_+_theme(spacing.4))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex", side === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]", variant === "floating" || variant === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)_+_theme(spacing.4)_+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", className),
			...props,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-sidebar": "sidebar",
				className: "flex h-full w-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow",
				children
			})
		})]
	});
});
Sidebar.displayName = "Sidebar";
var SidebarTrigger = import_react.forwardRef(({ className, onClick, ...props }, ref) => {
	const { toggleSidebar } = useSidebar();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		ref,
		"data-sidebar": "trigger",
		variant: "ghost",
		size: "icon",
		className: cn("h-7 w-7", className),
		onClick: (event) => {
			onClick?.(event);
			toggleSidebar();
		},
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Toggle Sidebar"
		})]
	});
});
SidebarTrigger.displayName = "SidebarTrigger";
var SidebarRail = import_react.forwardRef(({ className, ...props }, ref) => {
	const { toggleSidebar } = useSidebar();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		ref,
		"data-sidebar": "rail",
		"aria-label": "Toggle Sidebar",
		tabIndex: -1,
		onClick: toggleSidebar,
		title: "Toggle Sidebar",
		className: cn("absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex", "[[data-side=left]_&]:cursor-w-resize [[data-side=right]_&]:cursor-e-resize", "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize", "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full group-data-[collapsible=offcanvas]:hover:bg-sidebar", "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2", "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2", className),
		...props
	});
});
SidebarRail.displayName = "SidebarRail";
var SidebarInset = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		ref,
		className: cn("relative flex w-full flex-1 flex-col bg-background", "md:peer-data-[variant=inset]:m-2 md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow", className),
		...props
	});
});
SidebarInset.displayName = "SidebarInset";
var SidebarInput = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		ref,
		"data-sidebar": "input",
		className: cn("h-8 w-full bg-background shadow-none focus-visible:ring-2 focus-visible:ring-sidebar-ring", className),
		...props
	});
});
SidebarInput.displayName = "SidebarInput";
var SidebarHeader = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		"data-sidebar": "header",
		className: cn("flex flex-col gap-2 p-2", className),
		...props
	});
});
SidebarHeader.displayName = "SidebarHeader";
var SidebarFooter = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		"data-sidebar": "footer",
		className: cn("flex flex-col gap-2 p-2", className),
		...props
	});
});
SidebarFooter.displayName = "SidebarFooter";
var SidebarSeparator = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {
		ref,
		"data-sidebar": "separator",
		className: cn("mx-2 w-auto bg-sidebar-border", className),
		...props
	});
});
SidebarSeparator.displayName = "SidebarSeparator";
var SidebarContent = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		"data-sidebar": "content",
		className: cn("flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden", className),
		...props
	});
});
SidebarContent.displayName = "SidebarContent";
var SidebarGroup = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		"data-sidebar": "group",
		className: cn("relative flex w-full min-w-0 flex-col p-2", className),
		...props
	});
});
SidebarGroup.displayName = "SidebarGroup";
var SidebarGroupLabel = import_react.forwardRef(({ className, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "div", {
		ref,
		"data-sidebar": "group-label",
		className: cn("flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 outline-none ring-sidebar-ring transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0", "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0", className),
		...props
	});
});
SidebarGroupLabel.displayName = "SidebarGroupLabel";
var SidebarGroupAction = import_react.forwardRef(({ className, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		ref,
		"data-sidebar": "group-action",
		className: cn("absolute right-3 top-3.5 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring cursor-pointer transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0", "after:absolute after:-inset-2 after:md:hidden", "group-data-[collapsible=icon]:hidden", className),
		...props
	});
});
SidebarGroupAction.displayName = "SidebarGroupAction";
var SidebarGroupContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	"data-sidebar": "group-content",
	className: cn("w-full text-sm", className),
	...props
}));
SidebarGroupContent.displayName = "SidebarGroupContent";
var SidebarMenu = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
	ref,
	"data-sidebar": "menu",
	className: cn("flex w-full min-w-0 flex-col gap-1", className),
	...props
}));
SidebarMenu.displayName = "SidebarMenu";
var SidebarMenuItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
	ref,
	"data-sidebar": "menu-item",
	className: cn("group/menu-item relative", className),
	...props
}));
SidebarMenuItem.displayName = "SidebarMenuItem";
var sidebarMenuButtonVariants = cva("peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring cursor-pointer transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed group-has-[[data-sidebar=menu-action]]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-2 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0", {
	variants: {
		variant: {
			default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
			outline: "bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]"
		},
		size: {
			default: "h-8 text-sm",
			sm: "h-7 text-xs",
			lg: "h-12 text-sm group-data-[collapsible=icon]:!p-0"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var SidebarMenuButton = import_react.forwardRef(({ asChild = false, isActive = false, variant = "default", size = "default", tooltip, className, ...props }, ref) => {
	const Comp = asChild ? Slot : "button";
	const { isMobile, state } = useSidebar();
	const button = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comp, {
		ref,
		"data-sidebar": "menu-button",
		"data-size": size,
		"data-active": isActive,
		className: cn(sidebarMenuButtonVariants({
			variant,
			size
		}), className),
		...props
	});
	if (!tooltip) return button;
	if (typeof tooltip === "string") tooltip = { children: tooltip };
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
		asChild: true,
		children: button
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
		side: "right",
		align: "center",
		hidden: state !== "collapsed" || isMobile,
		...tooltip
	})] });
});
SidebarMenuButton.displayName = "SidebarMenuButton";
var SidebarMenuAction = import_react.forwardRef(({ className, asChild = false, showOnHover = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		ref,
		"data-sidebar": "menu-action",
		className: cn("absolute right-1 top-1.5 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground outline-none ring-sidebar-ring cursor-pointer transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 peer-hover/menu-button:text-sidebar-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0", "after:absolute after:-inset-2 after:md:hidden", "peer-data-[size=sm]/menu-button:top-1", "peer-data-[size=default]/menu-button:top-1.5", "peer-data-[size=lg]/menu-button:top-2.5", "group-data-[collapsible=icon]:hidden", showOnHover && "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 peer-data-[active=true]/menu-button:text-sidebar-accent-foreground md:opacity-0", className),
		...props
	});
});
SidebarMenuAction.displayName = "SidebarMenuAction";
var SidebarMenuBadge = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	"data-sidebar": "menu-badge",
	className: cn("pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums text-sidebar-foreground", "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground", "peer-data-[size=sm]/menu-button:top-1", "peer-data-[size=default]/menu-button:top-1.5", "peer-data-[size=lg]/menu-button:top-2.5", "group-data-[collapsible=icon]:hidden", className),
	...props
}));
SidebarMenuBadge.displayName = "SidebarMenuBadge";
var SidebarMenuSkeleton = import_react.forwardRef(({ className, showIcon = false, ...props }, ref) => {
	const width = import_react.useMemo(() => {
		return `${Math.floor(Math.random() * 40) + 50}%`;
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		"data-sidebar": "menu-skeleton",
		className: cn("flex h-8 items-center gap-2 rounded-md px-2", className),
		...props,
		children: [showIcon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
			className: "size-4 rounded-md",
			"data-sidebar": "menu-skeleton-icon"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, {
			className: "h-4 max-w-(--skeleton-width) flex-1",
			"data-sidebar": "menu-skeleton-text",
			style: { "--skeleton-width": width }
		})]
	});
});
SidebarMenuSkeleton.displayName = "SidebarMenuSkeleton";
var SidebarMenuSub = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
	ref,
	"data-sidebar": "menu-sub",
	className: cn("mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5", "group-data-[collapsible=icon]:hidden", className),
	...props
}));
SidebarMenuSub.displayName = "SidebarMenuSub";
var SidebarMenuSubItem = import_react.forwardRef(({ ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
	ref,
	...props
}));
SidebarMenuSubItem.displayName = "SidebarMenuSubItem";
var SidebarMenuSubButton = import_react.forwardRef(({ asChild = false, size = "md", isActive, className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "a", {
		ref,
		"data-sidebar": "menu-sub-button",
		"data-size": size,
		"data-active": isActive,
		className: cn("flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground outline-none ring-sidebar-ring cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground", "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground", size === "sm" && "text-xs", size === "md" && "text-sm", "group-data-[collapsible=icon]:hidden", className),
		...props
	});
});
SidebarMenuSubButton.displayName = "SidebarMenuSubButton";
var MENUS = {
	patient: [{
		label: "Care",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Book a Consultation",
				to: "/book-consult",
				icon: CalendarDays
			},
			{
				title: "My Appointments",
				to: "/appointments",
				icon: CalendarDays
			},
			{
				title: "My Medical Records",
				to: "/records",
				icon: FileText
			},
			{
				title: "My Hospital Care",
				to: "/hospital-care",
				icon: Building2
			},
			{
				title: "My Prescriptions",
				to: "/prescriptions",
				icon: Pill
			},
			{
				title: "My Lab Orders",
				to: "/lab-orders",
				icon: FlaskConical
			}
		]
	}, {
		label: "Billing",
		items: [
			{
				title: "My Wallet",
				to: "/my-wallet",
				icon: Wallet
			},
			{
				title: "Payments & Receipts",
				to: "/payments",
				icon: Receipt
			},
			{
				title: "HMO Claims",
				to: "/hmo-claims",
				icon: FileText
			},
			{
				title: "Download Records",
				to: "/download-records",
				icon: Download
			}
		]
	}],
	doctor: [{
		label: "Practice",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Booking Inbox",
				to: "/booking-inbox",
				icon: Inbox
			},
			{
				title: "My Appointments",
				to: "/appointments",
				icon: CalendarDays
			},
			{
				title: "My Patients",
				to: "/patients",
				icon: Users
			}
		]
	}, {
		label: "Business",
		items: [{
			title: "Earnings & Payouts",
			to: "/earnings",
			icon: Wallet
		}, {
			title: "Messages",
			to: "/messages",
			icon: MessageSquare
		}]
	}],
	nurse: [{
		label: "Care",
		items: [{
			title: "Dashboard",
			to: "/dashboard",
			icon: LayoutDashboard
		}, {
			title: "Staff Chat",
			to: "/hospital-staff-chat",
			icon: MessageSquare,
			showOnlineDot: true
		}]
	}],
	hmo: [{
		label: "Health plan",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "HMO Claims",
				to: "/hmo-claims",
				icon: FileText
			},
			{
				title: "Payments & Receipts",
				to: "/payments",
				icon: Receipt
			}
		]
	}],
	hospital_pharmacy: [{
		label: "Pharmacy Workspace",
		items: [
			{
				title: "📊 Dashboard",
				to: "/hospital-pharmacy",
				search: { tab: "dashboard" },
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "🆕 New — Need Vetting",
				to: "/hospital-pharmacy",
				search: { tab: "new" },
				icon: Pill
			},
			{
				title: "⏳ Pending Dispensing",
				to: "/hospital-pharmacy",
				search: { tab: "pending" },
				icon: ClipboardList
			},
			{
				title: "✅ Paid / Dispensed",
				to: "/hospital-pharmacy",
				search: { tab: "paid" },
				icon: CircleCheck
			},
			{
				title: "📜 Dispense History",
				to: "/hospital-pharmacy",
				search: { tab: "history" },
				icon: ScrollText
			}
		]
	}],
	hospital_nhis_workspace: [{
		label: "NHIS / HMO Workspace",
		items: [
			{
				title: "🏥 NHIS Front Desk",
				to: "/hospital-nhis-desk",
				search: { tab: "frontdesk" },
				icon: ClipboardList
			},
			{
				title: "📊 Dashboard",
				to: "/hospital-nhis-desk",
				search: { tab: "dashboard" },
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "🔍 Vetting (Real Queue)",
				to: "/hospital-nhis-desk",
				search: { tab: "vetting" },
				icon: ShieldCheck
			},
			{
				title: "👥 NHIS / HMO Patients",
				to: "/hospital-nhis-desk",
				search: { tab: "patients" },
				icon: Users
			},
			{
				title: "💉 Treatments",
				to: "/hospital-nhis-desk",
				search: { tab: "treatments" },
				icon: ClipboardList
			},
			{
				title: "📜 Approval History",
				to: "/hospital-nhis-desk",
				search: { tab: "history" },
				icon: ScrollText
			},
			{
				title: "🧾 Captured Bills",
				to: "/hospital-nhis-desk",
				search: { tab: "captured" },
				icon: Receipt
			},
			{
				title: "➕ Register Patient",
				to: "/hospital-nhis-desk",
				search: { tab: "register" },
				icon: Users
			},
			{
				title: "✅ Eligibility",
				to: "/hospital-nhis-desk",
				search: { tab: "eligibility" },
				icon: BadgeCheck
			},
			{
				title: "📋 Claims",
				to: "/hospital-nhis-desk",
				search: { tab: "claims" },
				icon: Receipt
			},
			{
				title: "🏥 HMO List",
				to: "/hospital-nhis-desk",
				search: { tab: "hmo" },
				icon: Building2
			},
			{
				title: "💳 Copay",
				to: "/hospital-nhis-desk",
				search: { tab: "copay" },
				icon: Wallet
			},
			{
				title: "📈 Reports",
				to: "/hospital-nhis-desk",
				search: { tab: "reports" },
				icon: ChartColumn
			}
		]
	}],
	hospital: [{
		label: "Hospital Core - 26 Modules OPEN",
		items: [
			{
				title: "Workflow Hub",
				to: "/hospital",
				icon: Building2
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Hospital Modules",
				to: "/hospital-modules",
				icon: Boxes
			},
			{
				title: "IT Dashboard",
				to: "/hospital-it-dashboard",
				icon: Server
			},
			{
				title: "Hospital Admin",
				to: "/hospital-admin",
				icon: ShieldCheck
			},
			{
				title: "Reception & Billing",
				to: "/hospital-reception",
				icon: ClipboardList
			},
			{
				title: "Cashier — Collect Payments",
				to: "/hospital-cashier",
				icon: Wallet
			},
			{
				title: "Hospital Patients",
				to: "/hospital-patients",
				icon: Users
			},
			{
				title: "Doctor Workstation",
				to: "/hospital-doctor-dashboard",
				icon: Stethoscope
			},
			{
				title: "Patients Seen Today",
				to: "/hospital-doctor-seen-today",
				icon: CircleCheck
			},
			{
				title: "Admissions & Wards",
				to: "/hospital-admissions",
				icon: BedDouble
			},
			{
				title: "Nurse Dashboard",
				to: "/hospital-nurse-dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Nurse Workstation",
				to: "/hospital-nurse",
				icon: HeartPulse
			},
			{
				title: "Injection & IV",
				to: "/hospital-injections",
				icon: Syringe
			},
			{
				title: "Completed Injections",
				to: "/hospital-injections-completed",
				icon: CircleCheck
			},
			{
				title: "Oxygen Therapy",
				to: "/hospital-oxygen",
				icon: Wind
			},
			{
				title: "Blood Bank ISBT",
				to: "/hospital-blood-bank",
				icon: Droplets
			},
			{
				title: "Laboratory",
				to: "/hospital-lab",
				icon: FlaskConical
			},
			{
				title: "Radiology PACS",
				to: "/hospital-radiology",
				icon: Activity
			},
			{
				title: "Bed Management",
				to: "/hospital-wards",
				icon: BedDouble
			},
			{
				title: "ICU Command",
				to: "/hospital-icu",
				icon: HeartPulse
			},
			{
				title: "Surgical OT WHO",
				to: "/hospital-surgical-ot",
				icon: Scissors
			},
			{
				title: "Equipment",
				to: "/hospital-equipment",
				icon: Wrench
			},
			{
				title: "Pharmacy",
				to: "/hospital-pharmacy",
				icon: Pill
			},
			{
				title: "📜 Pharmacy Dispense History",
				to: "/hospital-pharmacy",
				search: { tab: "history" },
				icon: ScrollText
			},
			{
				title: "Pharmacy POS",
				to: "/hospital-pos",
				icon: Pill
			},
			{
				title: "Inventory",
				to: "/hospital-inventory",
				icon: Boxes
			},
			{
				title: "Telemedicine",
				to: "/hospital-telemedicine",
				icon: Video
			},
			{
				title: "CSSD Sterile",
				to: "/hospital-cssd",
				icon: Snowflake
			},
			{
				title: "Kitchen Diet",
				to: "/hospital-kitchen",
				icon: ChefHat
			},
			{
				title: "Laundry Linen",
				to: "/hospital-laundry",
				icon: Shirt
			},
			{
				title: "Biomedical Calib",
				to: "/hospital-biomedical",
				icon: Wrench
			},
			{
				title: "Doctor Portal",
				to: "/hospital-doctor-portal",
				icon: Stethoscope
			},
			{
				title: "Nurse Station",
				to: "/hospital-nurse-station",
				icon: HeartPulse
			},
			{
				title: "Patient App",
				to: "/hospital-patient-app",
				icon: Users
			},
			{
				title: "Ambulance GPS",
				to: "/hospital-ambulance",
				icon: Ambulance
			},
			{
				title: "Payroll PAYE",
				to: "/hospital-payroll",
				icon: Wallet
			},
			{
				title: "Analytics BI",
				to: "/hospital-analytics",
				icon: ChartColumn
			},
			{
				title: "Wholesale Emzor",
				to: "/hospital-wholesale",
				icon: Package
			},
			{
				title: "Billing HMO/NHIS",
				to: "/hospital-billing-hmo",
				icon: Receipt
			},
			{
				title: "Billing Bulk HMO",
				to: "/hospital-billing-bulk",
				icon: Receipt
			},
			{
				title: "Drug Store",
				to: "/hospital-inventory",
				icon: Boxes
			},
			{
				title: "Accounts & Finance",
				to: "/hospital-accounts",
				icon: Calculator
			},
			{
				title: "Billing Dashboard",
				to: "/hospital-billing",
				icon: LayoutDashboard
			},
			{
				title: "🏥 NHIS Front Desk",
				to: "/hospital-nhis-desk",
				search: { tab: "frontdesk" },
				icon: ClipboardList
			},
			{
				title: "NHIS Desk",
				to: "/hospital-nhis-desk",
				icon: LayoutDashboard
			},
			{
				title: "👥 NHIS / HMO Patients",
				to: "/hospital-nhis-desk",
				search: { tab: "patients" },
				icon: Users
			},
			{
				title: "📜 Approval History",
				to: "/hospital-nhis-desk",
				search: { tab: "history" },
				icon: ScrollText
			},
			{
				title: "🧾 Captured Bills",
				to: "/hospital-nhis-desk",
				search: { tab: "captured" },
				icon: Receipt
			},
			{
				title: "💉 Treatments",
				to: "/hospital-nhis-desk",
				search: { tab: "treatments" },
				icon: ClipboardList
			},
			{
				title: "➕ Register Patient",
				to: "/hospital-nhis-desk",
				search: { tab: "register" },
				icon: Users
			},
			{
				title: "HMO Tariffs Ultimate",
				to: "/hmo-tariffs",
				icon: Wallet
			}
		]
	}, {
		label: "Hospital settings",
		items: [{
			title: "Portal Branding",
			to: "/hospital-branding",
			icon: Building2
		}, {
			title: "Messages",
			to: "/messages",
			icon: MessageSquare
		}]
	}],
	hospital_desk: [{
		label: "Cashier",
		items: [
			{
				title: "Dashboard",
				to: "/hospital-reception",
				icon: LayoutDashboard
			},
			{
				title: "Cashier — Collect Payments",
				to: "/hospital-cashier",
				icon: Wallet
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Patient Monitoring",
				to: "/hospital-icu",
				icon: HeartPulse
			},
			{
				title: "CSSD Sterile",
				to: "/hospital-cssd",
				icon: Snowflake
			},
			{
				title: "Billing",
				to: "/hospital-billing",
				icon: Calculator,
				isDropdown: true,
				options: [
					{
						title: "Billing Dashboard",
						to: "/hospital-billing"
					},
					{
						title: "🏥 NHIS Front Desk",
						to: "/hospital-nhis-desk",
						search: { tab: "frontdesk" }
					},
					{
						title: "NHIS & HMO Vetting",
						to: "/hospital-nhis-vetting"
					},
					{
						title: "👥 NHIS / HMO Patients",
						to: "/hospital-nhis-desk",
						search: { tab: "patients" }
					},
					{
						title: "💉 Treatments",
						to: "/hospital-nhis-desk",
						search: { tab: "treatments" }
					},
					{
						title: "📜 Approval History",
						to: "/hospital-nhis-desk",
						search: { tab: "history" }
					},
					{
						title: "🧾 Captured Bills",
						to: "/hospital-nhis-desk",
						search: { tab: "captured" }
					},
					{
						title: "➕ Register Patient",
						to: "/hospital-nhis-desk",
						search: { tab: "register" }
					},
					{
						title: "📜 Pharmacy Dispense History",
						to: "/hospital-pharmacy",
						search: { tab: "history" }
					},
					{
						title: "Vetting Queue",
						to: "/hospital-billing"
					},
					{
						title: "Pending Review",
						to: "/hospital-billing/pending"
					},
					{
						title: "Rejected Claims",
						to: "/hospital-billing/rejected"
					},
					{
						title: "HMO Tariffs",
						to: "/hmo-tariffs"
					}
				]
			},
			{
				title: "Tasks",
				to: "/hospital-billing/pending",
				icon: ClipboardList
			},
			{
				title: "Reporting",
				to: "/hospital-analytics",
				icon: ChartColumn
			}
		]
	}],
	hospital_nhis: [{
		label: "NHIS / HMO",
		items: [
			{
				title: "🏥 NHIS Front Desk",
				to: "/hospital-nhis-desk",
				search: { tab: "frontdesk" },
				icon: ClipboardList
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "📊 NHIS Desk Dashboard",
				to: "/hospital-nhis-desk",
				search: { tab: "dashboard" },
				icon: LayoutDashboard
			},
			{
				title: "🔍 Vetting (Real Queue)",
				to: "/hospital-nhis-desk",
				search: { tab: "vetting" },
				icon: ShieldCheck
			},
			{
				title: "👥 NHIS / HMO Patients",
				to: "/hospital-nhis-desk",
				search: { tab: "patients" },
				icon: Users
			},
			{
				title: "💉 Treatments",
				to: "/hospital-nhis-desk",
				search: { tab: "treatments" },
				icon: ClipboardList
			},
			{
				title: "📜 Approval History",
				to: "/hospital-nhis-desk",
				search: { tab: "history" },
				icon: ScrollText
			},
			{
				title: "🧾 Captured Bills",
				to: "/hospital-nhis-desk",
				search: { tab: "captured" },
				icon: Receipt
			},
			{
				title: "➕ Register Patient",
				to: "/hospital-nhis-desk",
				search: { tab: "register" },
				icon: Users
			},
			{
				title: "NHIS Front Desk (Reception)",
				to: "/hospital-reception",
				icon: ClipboardList
			},
			{
				title: "NHIS & HMO Vetting",
				to: "/hospital-nhis-vetting",
				icon: Calculator
			},
			{
				title: "Pending Vetting",
				to: "/hospital-nhis-vetting",
				icon: Receipt
			},
			{
				title: "HMO Tariffs Ultimate",
				to: "/hmo-tariffs",
				icon: Wallet
			}
		]
	}],
	hospital_doctor: [{
		label: "Hospital",
		items: [
			{
				title: "Doctor Dashboard",
				to: "/hospital-doctor",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Doctor Workstation",
				to: "/hospital-doctor-dashboard",
				icon: Stethoscope
			},
			{
				title: "Patients Seen Today",
				to: "/hospital-doctor-seen-today",
				icon: CircleCheck
			},
			{
				title: "Admissions",
				to: "/hospital-admissions",
				icon: BedDouble
			},
			{
				title: "Bed Spaces",
				to: "/hospital-wards",
				icon: BedDouble
			},
			{
				title: "ICU",
				to: "/hospital-icu",
				icon: HeartPulse
			},
			{
				title: "CSSD Sterile",
				to: "/hospital-cssd",
				icon: Snowflake
			}
		]
	}],
	hospital_nurse: [{
		label: "Hospital",
		items: [
			{
				title: "Nurse Dashboard",
				to: "/hospital-nurse-dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Nurse Workstation",
				to: "/hospital-nurse",
				icon: HeartPulse
			},
			{
				title: "Injection & IV",
				to: "/hospital-injections",
				icon: Syringe
			},
			{
				title: "Completed Injections",
				to: "/hospital-injections-completed",
				icon: CircleCheck
			},
			{
				title: "Oxygen",
				to: "/hospital-oxygen",
				icon: Wind
			},
			{
				title: "Admissions",
				to: "/hospital-admissions",
				icon: BedDouble
			},
			{
				title: "Bed Spaces",
				to: "/hospital-wards",
				icon: BedDouble
			},
			{
				title: "ICU",
				to: "/hospital-icu",
				icon: HeartPulse
			},
			{
				title: "Blood Bank",
				to: "/hospital-blood-bank",
				icon: Droplets
			},
			{
				title: "Lab",
				to: "/hospital-lab",
				icon: FlaskConical
			},
			{
				title: "CSSD Sterile",
				to: "/hospital-cssd",
				icon: Snowflake
			}
		]
	}],
	facility: [{
		label: "Fulfilment",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "New Prescriptions",
				to: "/pharmacy/new",
				icon: ClipboardList
			},
			{
				title: "Pending Orders",
				to: "/pharmacy/pending",
				icon: Package
			},
			{
				title: "Completed Orders",
				to: "/pharmacy/completed",
				icon: CircleCheck
			}
		]
	}],
	lab: [{
		label: "Diagnostics",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Lab Order Queue",
				to: "/lab-orders",
				icon: FlaskConical
			}
		]
	}],
	admin: [{
		label: "Administration",
		items: [
			{
				title: "Dashboard",
				to: "/dashboard",
				icon: LayoutDashboard
			},
			{
				title: "Staff Chat",
				to: "/hospital-staff-chat",
				icon: MessageSquare,
				showOnlineDot: true
			},
			{
				title: "Master Control Panel",
				to: "/admin-hospitals",
				icon: Earth
			},
			{
				title: "Verification Queue",
				to: "/admin-verification",
				icon: BadgeCheck
			},
			{
				title: "HMO Tariffs Ultimate",
				to: "/hmo-tariffs",
				icon: Wallet
			}
		]
	}]
};
function menuKeyFor(role) {
	if (role === "platform_admin") return "admin";
	if (role === "doctor") return "doctor";
	if (role === "nurse") return "nurse";
	if (role === "hmo_admin") return "hmo";
	if (role === "lab_admin") return "lab";
	if (role === "hospital_admin") return "hospital";
	if (role === "hospital_staff") return "hospital_desk";
	if (role === "pharmacy_admin") return "facility";
	return "patient";
}
var ROLE_ICON = {
	patient: HeartPulse,
	doctor: Stethoscope,
	facility: Building2,
	lab: FlaskConical,
	admin: ShieldCheck,
	hospital: Building2,
	hospital_desk: ClipboardList,
	nurse: HeartPulse,
	hmo: ShieldCheck,
	hospital_doctor: Stethoscope,
	hospital_nurse: HeartPulse,
	hospital_nhis: ClipboardList,
	hospital_pharmacy: Pill,
	hospital_nhis_workspace: ClipboardList
};
function isItemActive(item, pathname, searchTab) {
	if (pathname !== item.to) return false;
	if (!item.search) return true;
	return (searchTab || "dashboard") === item.search.tab;
}
function MenuItemWithDropdown({ item, active, collapsed, pathname, searchTab, isOnline }) {
	const [expanded, setExpanded] = (0, import_react.useState)(active);
	(0, import_react.useEffect)(() => {
		if (active) setExpanded(true);
	}, [active]);
	if (item.isDropdown) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SidebarMenuItem, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SidebarMenuButton, {
		onClick: () => setExpanded((value) => !value),
		"aria-expanded": expanded,
		tooltip: item.title,
		className: "h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent",
		children: [
			item.icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "h-4 w-4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `ml-auto h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}` })
		]
	}), expanded && !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenu, {
		className: "ml-3 border-l border-sidebar-border pl-2",
		children: item.options?.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItemWithDropdown, {
			item: option,
			active: isItemActive(option, pathname, searchTab),
			collapsed: false,
			pathname,
			searchTab,
			isOnline
		}, option.title))
	})] });
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		item.icon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "h-4 w-4 shrink-0" }), item.showOnlineDot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				title: isOnline ? "Online" : "Offline",
				className: `absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-white ${isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`
			}) : null]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "whitespace-normal",
			children: item.title
		}),
		item.showOnlineDot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			title: isOnline ? "Online" : "Offline",
			className: `ml-auto h-2.5 w-2.5 shrink-0 rounded-full ${isOnline ? "bg-emerald-500 ring-2 ring-emerald-200 animate-pulse" : "bg-slate-300"}`
		}) : null
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenuItem, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenuButton, {
		asChild: true,
		isActive: active,
		tooltip: item.title,
		className: "h-auto min-h-9 text-sidebar-foreground hover:bg-sidebar-accent data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
		children: item.search ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.to,
			search: item.search,
			className: "flex gap-3 px-3",
			children: content
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.to,
			className: "flex gap-3 px-3",
			children: content
		})
	}) });
}
function AppSidebar() {
	const { state } = useSidebar();
	const workspaceNavigation = useWorkspaceNavigation();
	const collapsed = state === "collapsed";
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const searchTab = useRouterState({ select: (s) => s.location.search?.tab });
	const { primaryRole, profile, user, signOut } = useAuth();
	const { isHospital } = useHospitalAccount();
	const hospital = useHospital();
	const [isOnline, setIsOnline] = (0, import_react.useState)(() => typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		const on = () => setIsOnline(true);
		const off = () => setIsOnline(false);
		window.addEventListener("online", on);
		window.addEventListener("offline", off);
		return () => {
			window.removeEventListener("online", on);
			window.removeEventListener("offline", off);
		};
	}, []);
	let key = menuKeyFor(primaryRole);
	if (isHospital && key === "doctor") key = "hospital_doctor";
	if (isHospital && key === "nurse") key = "hospital_nurse";
	if (isHospital && (hospital.jobRole === "nhis_front_desk" || hospital.jobRole === "nhis_billing_officer")) key = "hospital_nhis";
	if (pathname === "/hospital-pharmacy" || pathname.startsWith("/hospital-pharmacy")) key = "hospital_pharmacy";
	if (pathname === "/hospital-nhis-desk" || pathname.startsWith("/hospital-nhis-desk")) key = "hospital_nhis_workspace";
	const isPharmacy = key === "hospital_pharmacy";
	const isNhis = key === "hospital_nhis_workspace";
	const isFlatWorkspace = isPharmacy || isNhis;
	const allowedItem = () => true;
	const FLAT_KEYS = /* @__PURE__ */ new Set([
		"hospital_doctor",
		"hospital_nurse",
		"hospital_nhis",
		"hospital_desk",
		"lab",
		"facility",
		"admin",
		"hmo",
		"nurse"
	]);
	const groups = (MENUS[key] ?? MENUS.patient).map((group) => ({
		...group,
		items: group.items.filter(allowedItem).map((item) => ({
			...item,
			options: item.options?.filter(allowedItem)
		}))
	})).filter((group) => group.items.length > 0);
	const RoleIcon = ROLE_ICON[key] ?? ROLE_ICON.patient;
	const sidebarBrand = primaryRole === "platform_admin" || !isHospital ? "D-Coramed" : hospital.hospital?.name?.toUpperCase() || "D-Coramed";
	const headerHome = isHospital ? {
		hospital_admin: "/hospital-admin",
		receptionist: "/hospital-reception",
		cashier: "/hospital-billing",
		records_officer: "/hospital-reception",
		accountant: "/hospital-accounts",
		nhis_front_desk: "/hospital-billing",
		billing_officer: "/hospital-billing",
		nhis_billing_officer: "/hospital-billing",
		hmo_officer: "/hospital-billing",
		it_staff: "/hospital-it",
		nurse: "/hospital-nurse-dashboard",
		doctor: "/hospital-doctor",
		lab_scientist: "/hospital-lab",
		radiographer: "/hospital-radiology",
		pharmacist: "/hospital-pharmacy"
	}[hospital.jobRole] ?? "/hospital-admin" : "/dashboard";
	const isActive = (item) => isItemActive(item, pathname, searchTab);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sidebar, {
		collapsible: "icon",
		className: "border-r border-sidebar-border/40",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarHeader, {
				className: "border-b border-sidebar-border/30 pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: headerHome,
					className: "flex items-center gap-3 px-2 py-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "relative shrink-0 rounded-lg bg-sidebar-accent/60 p-1.5 backdrop-blur-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: dcoramed_logo_default,
							alt: "",
							className: "relative h-7 w-7"
						})
					}), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "leading-tight min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-bold text-sidebar-foreground text-sm tracking-wide truncate",
							children: sidebarBrand
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 text-[10px] uppercase tracking-widest text-sidebar-foreground/80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleIcon, { className: "h-3 w-3" }), primaryRole ? ROLE_LABEL[primaryRole] : "Account"]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SidebarContent, {
				className: "gap-1 py-2",
				children: [isFlatWorkspace ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SidebarGroup, {
					className: "py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroupLabel, {
						className: "px-3 text-[11px] font-black uppercase tracking-widest",
						children: isNhis ? "NHIS / HMO Workspace" : "Pharmacy Workspace"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroupContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenu, {
						className: "gap-1 px-2",
						children: groups.flatMap((g) => g.items).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItemWithDropdown, {
							item,
							active: isActive(item),
							collapsed,
							pathname,
							searchTab,
							isOnline
						}, item.title))
					}) })]
				}) : FLAT_KEYS.has(key) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroup, {
					className: "py-1.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroupContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenu, {
						className: "gap-1 px-2",
						children: groups.flatMap((g) => g.items).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItemWithDropdown, {
							item,
							active: isActive(item),
							collapsed,
							pathname,
							searchTab,
							isOnline
						}, item.title))
					}) })
				}) : groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroup, {
					className: "py-1.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarGroupContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarMenu, {
						className: "gap-1 px-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItemWithDropdown, {
							item: {
								title: group.label,
								to: "",
								icon: ROLE_ICON[key],
								isDropdown: true,
								options: group.items
							},
							active: group.items.some((item) => isActive(item)),
							collapsed,
							pathname,
							searchTab,
							isOnline
						})
					}) })
				}, group.label)), !isFlatWorkspace && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: workspaceNavigation?.setTarget,
					className: "group-data-[collapsible=icon]:hidden"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SidebarFooter, {
				className: "border-t border-sidebar-border/30 pt-2 pb-3",
				children: [!collapsed && user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 pb-2 text-[11px] text-sidebar-foreground/70 truncate",
					children: profile?.full_name ?? user.email
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: signOut,
					className: "justify-start h-9 px-3 mx-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-2 text-[13px]",
						children: "Sign out"
					})]
				})]
			})
		]
	});
}
/** Existing persisted hospital roles remain canonical; aliases never grant privileges. */
var HOSPITAL_ROLE_ALIASES = {
	front_desk: "receptionist",
	lab_tech: "lab_scientist",
	radiology_tech: "radiographer",
	nhis_officer: "nhis_billing_officer",
	admin: "hospital_admin",
	it_staff: "IT"
};
var HOSPITAL_STATIONS = {
	"/hospital": ["hospital_admin"],
	"/hospital-reception": [
		"receptionist",
		"records_officer",
		"nhis_front_desk",
		"hospital_admin"
	],
	"/hospital-admin": ["hospital_admin"],
	"/hospital-branding": ["hospital_admin"],
	"/hospital-modules": [
		"receptionist",
		"nurse",
		"doctor",
		"lab_scientist",
		"radiographer",
		"pharmacist",
		"cashier",
		"billing_officer",
		"nhis_billing_officer",
		"accountant",
		"IT",
		"hospital_admin",
		"records_officer",
		"nhis_front_desk"
	],
	"/hospital-it": ["IT", "hospital_admin"],
	"/hospital-it-dashboard": ["IT", "hospital_admin"],
	"/hospital-biomedical": [
		"IT",
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/system-status": ["IT", "hospital_admin"],
	"/hospital-nurse": ["nurse", "hospital_admin"],
	"/hospital-nurse-dashboard": ["nurse", "hospital_admin"],
	"/hospital-patients": [
		"nurse",
		"doctor",
		"receptionist",
		"hospital_admin"
	],
	"/hospital-injections": ["nurse", "hospital_admin"],
	"/hospital-doctor": ["doctor", "hospital_admin"],
	"/hospital-doctor-dashboard": ["doctor", "hospital_admin"],
	"/hospital-wards": [
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/hospital-icu": [
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/hospital-surgical-ot": [
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/hospital-admissions": [
		"doctor",
		"nurse",
		"receptionist",
		"hospital_admin"
	],
	"/hospital-care": [
		"nurse",
		"doctor",
		"hospital_admin"
	],
	"/hospital-oxygen": [
		"doctor",
		"nurse",
		"pharmacist",
		"cashier",
		"billing_officer",
		"nhis_billing_officer",
		"hospital_admin"
	],
	"/hospital-ambulance": [
		"nurse",
		"doctor",
		"receptionist",
		"hospital_admin"
	],
	"/hospital-diagnostics": [
		"lab_scientist",
		"radiographer",
		"doctor",
		"hospital_admin"
	],
	"/hospital-radiology": [
		"radiographer",
		"doctor",
		"hospital_admin"
	],
	"/hospital-lab": ["lab_scientist", "hospital_admin"],
	"/hospital-blood-bank": [
		"lab_scientist",
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/hospital-cssd": [
		"nurse",
		"lab_scientist",
		"hospital_admin"
	],
	"/hospital-equipment": [
		"IT",
		"nurse",
		"doctor",
		"hospital_admin"
	],
	"/hospital-pharmacy": ["pharmacist", "hospital_admin"],
	"/hospital-pos": [
		"pharmacist",
		"cashier",
		"hospital_admin"
	],
	"/hospital-inventory": ["pharmacist", "hospital_admin"],
	"/hospital-kitchen": ["nurse", "hospital_admin"],
	"/hospital-laundry": ["nurse", "hospital_admin"],
	"/hospital-telemedicine": [
		"doctor",
		"nurse",
		"hospital_admin"
	],
	"/hospital-billing": [
		"cashier",
		"billing_officer",
		"nhis_billing_officer",
		"nhis_front_desk",
		"hmo_officer",
		"hospital_admin"
	],
	"/hospital-billing-dashboard": [
		"cashier",
		"billing_officer",
		"nhis_billing_officer",
		"nhis_front_desk",
		"hmo_officer",
		"hospital_admin"
	],
	"/hospital-nhis-vetting": [
		"nhis_billing_officer",
		"nhis_front_desk",
		"hmo_officer",
		"hospital_admin"
	],
	"/hospital-nhis-desk": [
		"nhis_billing_officer",
		"nhis_front_desk",
		"hmo_officer",
		"hospital_admin"
	],
	"/hospital-billing-approved": [
		"cashier",
		"billing_officer",
		"nhis_billing_officer",
		"nhis_front_desk",
		"hmo_officer",
		"hospital_admin"
	],
	"/hospital-accounts": ["accountant", "hospital_admin"],
	"/hospital-wholesale": [
		"pharmacist",
		"accountant",
		"hospital_admin"
	],
	"/hospital-payroll": ["accountant", "hospital_admin"],
	"/hospital-analytics": [
		"accountant",
		"hospital_admin",
		"doctor"
	]
};
function canAccessHospitalStation(path, hospitalId, role) {
	const canonical = HOSPITAL_ROLE_ALIASES[role ?? ""] ?? role;
	const normalizedRole = (role || "").toLowerCase().trim();
	const normalizedCanonical = (canonical || "").toLowerCase().trim();
	if (!hospitalId || !role) return false;
	if (normalizedCanonical === "hospital_admin" || normalizedRole === "hospital_admin" || normalizedRole === "admin" || canonical === "hospital_admin" || role === "hospital_admin" || role === "admin") return true;
	const station = Object.keys(HOSPITAL_STATIONS).find((p) => path === p || path.startsWith(`${p}/`));
	if (!station) return true;
	return HOSPITAL_STATIONS[station].includes(canonical);
}
var HOSPITAL_BLOCKED = [
	"/provider-onboarding",
	"/credentials",
	"/earnings",
	"/email-preferences",
	"/audit-logs",
	"/availability",
	"/booking-inbox",
	"/appointments",
	"/performance"
];
var SHARED = [
	"/my-profile",
	"/profile",
	"/email-preferences",
	"/disputes",
	"/audit-logs",
	"/messages",
	"/hospital-join",
	"/workflow-guide"
];
var STAFF_CHAT = "/hospital-staff-chat";
var ROLE_ALLOW = {
	patient: [
		...SHARED,
		"/dashboard",
		"/booking",
		"/book-consult",
		"/appointments",
		"/records",
		"/prescriptions",
		"/lab-orders",
		"/payments",
		"/payment-success",
		"/download-records",
		"/consult",
		"/access-logs",
		"/hmo-claims",
		"/hospital-care",
		"/my-wallet"
	],
	doctor: [
		...SHARED,
		"/dashboard",
		"/booking-inbox",
		"/appointments",
		"/patients",
		"/prescriptions",
		"/lab-orders",
		"/availability",
		"/earnings",
		"/performance",
		"/consult",
		"/provider-onboarding",
		"/credentials",
		"/records",
		"/hospital-doctor",
		"/hospital-doctor-dashboard",
		"/hospital-oxygen",
		"/hospital-admissions",
		"/hospital-patients",
		STAFF_CHAT
	],
	nurse: [
		...SHARED,
		"/dashboard",
		"/hospital-nurse-dashboard",
		"/hospital-patients",
		"/appointments",
		"/patients",
		"/availability",
		"/earnings",
		"/performance",
		"/consult",
		"/provider-onboarding",
		"/credentials",
		"/hospital-nurse",
		"/hospital-injections",
		"/hospital-oxygen",
		"/hospital-admissions",
		STAFF_CHAT
	],
	hospital_admin: [
		...SHARED,
		"/dashboard",
		"/hospital",
		"/hospital-admin",
		"/hospital-modules",
		"/hmo-tariffs",
		"/it",
		"/it-admin",
		"/system",
		"/system-admin",
		"/admin",
		"/admin-hospitals",
		"/hospital-branding",
		"/hospital-reception",
		"/hospital-nurse",
		"/hospital-injections",
		"/hospital-doctor",
		"/hospital-doctor-dashboard",
		"/hospital-diagnostics",
		"/hospital-radiology",
		"/hospital-pharmacy",
		"/hospital-inventory",
		"/hospital-accounts",
		"/hospital-billing",
		"/hospital-cashier",
		"/hospital-it",
		"/hospital-it-dashboard",
		"/appointments",
		"/patients",
		"/earnings",
		"/provider-onboarding",
		"/credentials",
		"/hmo-claims",
		"/hospital-oxygen",
		"/hospital-admissions",
		"/admin/wallets",
		"/reports/wallets",
		"/wallet-reports",
		"/my-wallet",
		"/workflow-guide",
		"/system-status",
		"/auth-health",
		STAFF_CHAT
	],
	hospital_staff: [
		...SHARED,
		"/dashboard",
		"/hospital-nurse-dashboard",
		"/hospital-reception",
		"/patients",
		"/hospital-inventory",
		"/hospital-accounts",
		"/hospital-billing",
		"/hospital-cashier",
		"/hospital-oxygen",
		"/hospital-admissions",
		"/hospital-nurse",
		"/hospital-injections",
		"/hospital-doctor",
		"/hospital-diagnostics",
		"/hospital-pharmacy",
		"/hospital-radiology",
		"/hospital-nhis-desk",
		"/hospital-it",
		"/hospital-lab",
		"/hmo-tariffs",
		STAFF_CHAT
	],
	pharmacy_admin: [
		...SHARED,
		"/dashboard",
		"/pharmacy",
		"/inventory",
		"/prescriptions",
		"/earnings",
		"/provider-onboarding",
		"/credentials",
		"/hospital-pharmacy",
		"/hmo-claims",
		"/hmo-tariffs",
		"/hospital-oxygen",
		STAFF_CHAT
	],
	lab_admin: [
		...SHARED,
		"/dashboard",
		"/hospital-lab",
		"/lab-orders",
		"/inventory",
		"/earnings",
		"/provider-onboarding",
		"/credentials",
		"/hospital-diagnostics",
		"/hmo-claims",
		"/hmo-tariffs",
		STAFF_CHAT
	],
	hmo_admin: [
		...SHARED,
		"/dashboard",
		"/hospital-nhis-desk",
		"/hmo-claims",
		"/hmo-tariffs",
		"/earnings",
		"/provider-onboarding",
		"/credentials",
		"/payments",
		STAFF_CHAT
	],
	platform_admin: [
		...SHARED,
		"/dashboard",
		"/admin",
		"/admin-payments",
		"/admin-verification",
		"/admin-emails",
		"/admin-onboarding",
		"/access-logs",
		"/system-status",
		"/auth-health",
		"/privacy-and-terms-and-compliance",
		"/go-live",
		"/hmo-claims",
		"/hmo-tariffs",
		"/hospital",
		"/hospital-admin",
		"/admin-hospitals",
		"/hospital-modules",
		STAFF_CHAT
	],
	radiology_admin: [
		...SHARED,
		"/dashboard",
		"/hospital-radiology",
		"/patients",
		"/lab-orders",
		"/hospital",
		"/hospital-doctor",
		"/hospital-doctor-dashboard",
		STAFF_CHAT
	],
	it_admin: [
		...SHARED,
		"/dashboard",
		"/hospital-it",
		"/hospital-it-dashboard",
		"/system-status",
		"/hospital",
		"/hospital-admin",
		STAFF_CHAT
	]
};
var ROLE_LANDING = {
	patient: "/dashboard",
	doctor: "/dashboard",
	nurse: "/dashboard",
	hospital_admin: "/hospital",
	hospital_staff: "/hospital-reception",
	pharmacy_admin: "/dashboard",
	lab_admin: "/dashboard",
	hmo_admin: "/hmo-claims",
	platform_admin: "/admin",
	radiology_admin: "/dashboard",
	it_admin: "/dashboard"
};
var HOSPITAL_JOB_LANDING = {
	hospital_admin: "/hospital-admin",
	admin: "/hospital-admin",
	super_admin: "/hospital-admin",
	hospital_administrator: "/hospital-admin",
	doctor: "/hospital-doctor-dashboard",
	hospital_doctor: "/hospital-doctor-dashboard",
	hospitaldoctor: "/hospital-doctor-dashboard",
	nurse: "/hospital-nurse",
	ward_nurse: "/hospital-nurse",
	matron: "/hospital-nurse",
	midwife: "/hospital-nurse",
	ward: "/hospital-nurse",
	front_desk: "/hospital-reception",
	receptionist: "/hospital-reception",
	reception: "/hospital-reception",
	records: "/hospital-reception",
	records_officer: "/hospital-reception",
	medical_records: "/hospital-reception",
	medical_records_officer: "/hospital-reception",
	nhis_front_desk: "/hospital-reception",
	cashier: "/hospital-cashier",
	billing: "/hospital-billing",
	biller: "/hospital-billing",
	billing_officer: "/hospital-billing",
	accountant: "/hospital-accounts",
	nhis_billing_officer: "/hospital-nhis-desk",
	hmo_officer: "/hospital-nhis-desk",
	hmo: "/hospital-nhis-desk",
	hmo_admin: "/hospital-nhis-desk",
	lab: "/hospital-lab",
	lab_scientist: "/hospital-lab",
	lab_admin: "/hospital-lab",
	lab_technician: "/hospital-lab",
	laboratory: "/hospital-lab",
	lab_tech: "/hospital-lab",
	radiographer: "/hospital-radiology",
	radiology: "/hospital-radiology",
	radiology_admin: "/hospital-radiology",
	pharmacy: "/hospital-pharmacy",
	pharmacist: "/hospital-pharmacy",
	pharmacy_admin: "/hospital-pharmacy",
	it: "/hospital-it",
	it_staff: "/hospital-it",
	it_admin: "/hospital-it",
	hospital_staff: "/dashboard",
	staff: "/dashboard",
	hospitalstaff: "/dashboard",
	hospital_staff_login: "/dashboard",
	general_staff: "/dashboard",
	support_staff: "/dashboard",
	clerk: "/dashboard",
	admin_staff: "/dashboard",
	physiotherapist: "/dashboard",
	dietitian: "/dashboard",
	social_worker: "/dashboard",
	cleaner: "/dashboard",
	security: "/dashboard",
	driver: "/dashboard"
};
function AuthenticatedLayout() {
	const { session, loading, profile, user, primaryRole } = useAuth();
	const nav = useNavigate();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [adminVerify, setAdminVerify] = (0, import_react.useState)("idle");
	const isAdmin = primaryRole === "platform_admin";
	const referencePage = pathname === "/hospital-reception" || pathname === "/hospital-doctor" || pathname === "/hospital-doctor-dashboard" || pathname === "/dashboard" && primaryRole === "doctor";
	const gatedAdminRoute = isAdmin && pathname !== "/auth-health";
	const isStaffChatForStaff = (pathname === STAFF_CHAT || pathname.startsWith(`${STAFF_CHAT}/`)) && primaryRole !== "patient";
	(0, import_react.useEffect)(() => {
		if (!loading && !session) nav({
			to: "/auth",
			replace: true
		});
	}, [
		loading,
		session,
		nav
	]);
	const { loading: hLoading, isHospital } = useHospitalAccount();
	const hospitalContext = useHospital();
	const hospitalStation = !isStaffChatForStaff && (pathname === "/hospital" || Object.keys(HOSPITAL_STATIONS).some((p) => pathname === p || pathname.startsWith(`${p}/`)));
	const stationAllowed = isStaffChatForStaff || primaryRole === "hospital_admin" || primaryRole === "platform_admin" || canAccessHospitalStation(pathname, hospitalContext.hospital?.id ?? null, hospitalContext.jobRole);
	(0, import_react.useEffect)(() => {
		if (loading || !session || !primaryRole) return;
		if (isStaffChatForStaff) return;
		if (hospitalStation && (hospitalContext.loading || hospitalContext.hospital)) return;
		if (primaryRole === "hospital_admin" || primaryRole === "platform_admin") return;
		if (!(ROLE_ALLOW[primaryRole] ?? ROLE_ALLOW.patient).some((p) => pathname === p || pathname.startsWith(p + "/"))) {
			toast.error("Unauthorized route access redirected.");
			const jobLanding = hospitalContext?.jobRole ? HOSPITAL_JOB_LANDING[hospitalContext.jobRole] : void 0;
			nav({
				to: jobLanding ?? ROLE_LANDING[primaryRole] ?? "/dashboard",
				replace: true
			});
			return;
		}
		if (!hLoading && isHospital && primaryRole !== "platform_admin") {
			if (HOSPITAL_BLOCKED.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
				toast.info("Hospital accounts use the hospital workflow. Register a separate account to practise independently.");
				nav({
					to: "/dashboard",
					replace: true
				});
			}
		}
	}, [
		loading,
		session,
		primaryRole,
		pathname,
		nav,
		hLoading,
		isHospital,
		hospitalStation,
		hospitalContext.loading,
		hospitalContext.hospital,
		hospitalContext.jobRole,
		isStaffChatForStaff
	]);
	(0, import_react.useEffect)(() => {
		if (loading || !session || primaryRole !== "platform_admin") return;
		let cancelled = false;
		setAdminVerify("pending");
		(async () => {
			const sessionCheck = await ensureValidSession();
			if (cancelled) return;
			if (sessionCheck.status !== "authenticated") {
				setAdminVerify("failed");
				await hardSignOut("/admin-login", "session-expired");
				return;
			}
			const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
			if (cancelled || !data) return;
			if (error) {
				setAdminVerify("failed");
				await hardSignOut("/admin-login", "session-expired");
				return;
			}
			if (data.nextLevel === "aal2" && data.currentLevel !== "aal2") {
				setAdminVerify("failed");
				toast.error("Two-factor verification required to open the admin console.");
				nav({
					to: "/admin-login",
					replace: true
				});
				return;
			}
			try {
				const verdict = await verifyAuthSession({ data: { route: pathname } });
				if (cancelled) return;
				if (!verdict.ok) {
					setAdminVerify("failed");
					await hardSignOut("/admin-login", "invalid-claims");
					return;
				}
				setAdminVerify("ok");
			} catch {
				if (!cancelled) {
					setAdminVerify("failed");
					await hardSignOut("/admin-login", "invalid-claims");
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		loading,
		session,
		primaryRole,
		pathname,
		nav
	]);
	if (loading || !session) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-primary" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceNavigationProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `min-h-screen flex w-full bg-background ${referencePage ? "reference-app" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppSidebar, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0 w-full max-w-full flex flex-col overflow-x-clip",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-0 z-20 p-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidebarTrigger, { className: "rounded-md border bg-background shadow-sm" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: `flex-1 min-w-0 w-full max-w-full overflow-x-clip px-3 py-4 sm:px-4 sm:py-6 lg:px-6 ${referencePage ? "bg-background" : "premium-backdrop"}`,
				children: gatedAdminRoute && adminVerify !== "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						className: "h-6 w-6 animate-spin text-primary",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: adminVerify === "failed" ? "Session verification failed — returning you to the admin sign-in…" : "Verifying your admin session with the server…"
					})]
				}) : hospitalStation && hospitalContext.loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-primary" })
				}) : hospitalStation && !stationAllowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "p-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-semibold",
						children: "Hospital access required"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted-foreground",
						children: "Your active hospital role does not permit this station."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			})]
		})]
	}) }) });
}
//#endregion
export { AuthenticatedLayout as component };
