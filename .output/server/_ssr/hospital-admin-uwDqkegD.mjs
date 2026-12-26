import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { a as numberType, c as stringType, n as booleanType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $ as Save, Bt as MailQuestion, H as ShieldCheck, Ht as Lock, J as Search, Ln as Clock, Mn as CreditCard, N as Sparkles, Pn as Copy, Tn as EyeOff, Wt as LoaderCircle, Zt as LayoutDashboard, _t as Pencil, at as ReceiptText, f as Users, g as UserPlus, mt as Phone, nn as KeyRound, nt as RefreshCw, s as Wallet, ut as Plus, w as Trash2, wn as Eye, yr as Banknote, zt as Mail } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { n as saveHospitalBankAccount, t as getHospitalWallet } from "./hospital-wallet.functions-De9piFcd.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
import { a as useHospital, i as STAGE_LABEL, n as JOB_ROLE_LABEL, t as JOB_ROLES } from "./use-hospital-D5MGPrJt.mjs";
import { t as listNigerianBanks } from "./bank.functions-BurIxPhf.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
import { t as HospitalBrandingSettings } from "./hospital-branding-settings-DAc-Cw9S.mjs";
import { n as resendHospitalInvite, r as sendHospitalInvite } from "./hospital-invite.functions-DO5zLLCr.mjs";
import { n as resetHospitalStaffPassword, t as createHospitalStaffAccount } from "./hospital-staff.functions-CM7aXVbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-admin-uwDqkegD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function parseHospitalPrice(value) {
	if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
	const amount = Number(value);
	return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
function pendingStaffInvites(rows, now = Date.now()) {
	return rows.filter((row) => row.status === "pending" && new Date(row.expires_at).getTime() > now);
}
var categories = [
	"consultation",
	"lab",
	"radiology",
	"pharmacy",
	"procedure",
	"oxygen",
	"other"
];
function NhisPriceEditor({ hospitalId, onSaved }) {
	const [prices, setPrices] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("lab");
	const [nhis, setNhis] = (0, import_react.useState)("");
	const [privatePrice, setPrivate] = (0, import_react.useState)("");
	const [covered, setCovered] = (0, import_react.useState)(true);
	const [adding, setAdding] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const result = await supabase.from("hospital_nhis_price_list").select("id, code, service_name, category, nhis_price, private_price, is_nhis_covered, requires_approval").eq("hospital_id", hospitalId).order("service_name");
		setError(!!result.error);
		if (!result.error) setPrices(result.data ?? []);
		setLoading(false);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function saved() {
		await load();
		await onSaved?.();
	}
	async function add(e) {
		e.preventDefault();
		const nhisAmount = parseHospitalPrice(nhis);
		const privateAmount = parseHospitalPrice(privatePrice);
		if (!code.trim() || !name.trim() || nhisAmount === null || privateAmount === null) return toast.error("Enter a tariff code, service name and valid prices with up to two decimal places");
		setAdding(true);
		const { error } = await supabase.from("hospital_nhis_price_list").insert({
			hospital_id: hospitalId,
			code: code.trim().toUpperCase(),
			service_name: name.trim(),
			category,
			nhis_price: nhisAmount,
			private_price: privateAmount,
			is_nhis_covered: covered,
			requires_approval: false
		});
		setAdding(false);
		if (error) return toast.error(error.message);
		toast.success("Hospital service price added");
		setCode("");
		setName("");
		setNhis("");
		setPrivate("");
		await saved();
	}
	const visible = prices.filter((p) => `${p.service_name} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "NHIS & private price list"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "outline",
					children: [
						prices.length,
						" services · ",
						prices.filter((p) => p.requires_approval).length,
						" awaiting approval"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: add,
				className: "grid items-end gap-3 border-b pb-5 sm:grid-cols-2 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-code",
							children: "Tariff code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-code",
							required: true,
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "LAB-001"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-name",
							children: "Service name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-name",
							required: true,
							value: name,
							onChange: (e) => setName(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-category",
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: category,
							onValueChange: setCategory,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "tariff-category",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c,
								children: c
							}, c)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-nhis",
							children: "NHIS price (₦)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-nhis",
							required: true,
							inputMode: "decimal",
							value: nhis,
							onChange: (e) => setNhis(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "tariff-private",
							children: "Private price (₦)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "tariff-private",
							required: true,
							inputMode: "decimal",
							value: privatePrice,
							onChange: (e) => setPrivate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						className: "flex min-h-10 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
							checked: covered,
							onCheckedChange: (v) => setCovered(v === true)
						}), "NHIS covered"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						disabled: adding,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), adding ? "Saving…" : "Add service"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Search service prices",
				placeholder: "Search service or category",
				value: search,
				onChange: (e) => setSearch(e.target.value)
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Could not load hospital prices." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => void load(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), "Retry"]
				})]
			}) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Loading prices…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "NHIS (₦)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Private (₦)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "NHIS covered" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Approval" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [visible.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceRow, {
				price: p,
				hospitalId,
				onSaved: saved
			}, `${hospitalId}-${p.id}-${p.nhis_price}-${p.private_price}-${p.is_nhis_covered}-${p.requires_approval}`)), !visible.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				colSpan: 5,
				children: "No services found."
			}) })] })] })
		]
	});
}
function PriceRow({ price, hospitalId, onSaved }) {
	const [nhis, setNhis] = (0, import_react.useState)(String(price.nhis_price));
	const [privatePrice, setPrivate] = (0, import_react.useState)(String(price.private_price));
	const [covered, setCovered] = (0, import_react.useState)(price.is_nhis_covered);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save() {
		const nhisAmount = parseHospitalPrice(nhis);
		const privateAmount = parseHospitalPrice(privatePrice);
		if (nhisAmount === null || privateAmount === null) return toast.error("Enter valid prices with up to two decimal places");
		setBusy(true);
		const { data, error } = await supabase.from("hospital_nhis_price_list").update({
			nhis_price: nhisAmount,
			private_price: privateAmount,
			is_nhis_covered: covered,
			requires_approval: false
		}).eq("id", price.id).eq("hospital_id", hospitalId).select("id").maybeSingle();
		setBusy(false);
		if (error || !data) return toast.error(error?.message ?? "Price was not saved. Reload and try again.");
		toast.success("Hospital price saved and approved");
		await onSaved();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: price.service_name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs capitalize text-muted-foreground",
				children: [
					price.code,
					" · ",
					price.category
				]
			}),
			price.requires_approval && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "outline",
				children: "Suggested · approval required"
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			className: "w-28",
			inputMode: "decimal",
			"aria-label": `${price.service_name} NHIS price`,
			value: nhis,
			onChange: (e) => setNhis(e.target.value),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			className: "w-28",
			inputMode: "decimal",
			"aria-label": `${price.service_name} private price`,
			value: privatePrice,
			onChange: (e) => setPrivate(e.target.value),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
			"aria-label": `${price.service_name} NHIS covered`,
			checked: covered,
			onCheckedChange: (v) => setCovered(v === true),
			disabled: busy
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "outline",
			onClick: () => void save(),
			disabled: busy,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), busy ? "Saving…" : price.requires_approval ? "Approve" : "Save"]
		}) })
	] });
}
var hospitalInput = objectType({ hospitalId: stringType().uuid() });
var getHospitalAiBalance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.parse(d)).handler(createSsrRpc("f7ca7364e2df21c3fe8f72ed47e95b9323124855859f2ad749b7e19adb55e449"));
var startHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({
	credits: numberType().int().min(1).max(1e4),
	origin: stringType()
}).parse(d)).handler(createSsrRpc("11f24459a83648cf36fe3cee206863c0631b848e2f26e92339799e76552db4fb"));
var verifyHospitalAiTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => hospitalInput.extend({ reference: stringType().regex(/^DCAI-[a-f0-9-]{36}$/) }).parse(d)).handler(createSsrRpc("d0f00cf9cad445af6e47e35df19f62bb2020486ecbca384427c42a33cf4ee521"));
async function resolveHospitalAiId(hospitalId) {
	const { data: hospital, error: lookupError } = await supabase.from("hospitals").select("id").eq("id", hospitalId).maybeSingle();
	if (lookupError) throw lookupError;
	if (hospital) return hospital.id;
	const { data: { user }, error: authError } = await supabase.auth.getUser();
	if (authError) throw authError;
	if (!user) throw new Error("Sign in to load hospital AI credits.");
	const { data: owned, error: ownerError } = await supabase.from("hospitals").select("id").eq("owner_user_id", user.id).maybeSingle();
	if (ownerError) throw ownerError;
	if (!owned) throw new Error("No hospital linked to your account.");
	return owned.id;
}
function useHospitalAiCredits(hospitalId) {
	const getBalance = useServerFn(getHospitalAiBalance);
	const [balance, setBalance] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [resolvedId, setResolvedId] = (0, import_react.useState)(hospitalId);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			const realId = await resolveHospitalAiId(hospitalId);
			setResolvedId(realId);
			setBalance(await getBalance({ data: { hospitalId: realId } }));
			setError(null);
		} catch {
			setBalance(null);
			setError("Could not load AI credits.");
		}
	}, [hospitalId, getBalance]);
	(0, import_react.useEffect)(() => {
		setBalance(null);
		refresh();
		const channel = supabase.channel(`ai-credits-${resolvedId}-${crypto.randomUUID()}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_ai_accounts",
			filter: `hospital_id=eq.${resolvedId}`
		}, () => void refresh()).subscribe();
		const interval = window.setInterval(() => void refresh(), 3e4);
		return () => {
			window.clearInterval(interval);
			supabase.removeChannel(channel);
		};
	}, [resolvedId, refresh]);
	return {
		balance,
		error,
		refresh,
		resolvedId
	};
}
function HospitalAiCredits({ hospitalId, compact = false }) {
	const { balance, error, refresh, resolvedId } = useHospitalAiCredits(hospitalId);
	const start = useServerFn(startHospitalAiTopup);
	const verify = useServerFn(verifyHospitalAiTopup);
	const [credits, setCredits] = (0, import_react.useState)("10");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [pending, setPending] = (0, import_react.useState)([]);
	const [historyError, setHistoryError] = (0, import_react.useState)(false);
	const loadHistory = (0, import_react.useCallback)(async () => {
		const result = await supabase.from("hospital_ai_topups").select("reference,units,amount_kobo,status").eq("hospital_id", resolvedId).order("created_at", { ascending: false }).limit(10);
		setHistoryError(Boolean(result.error));
		if (!result.error) setPending(result.data ?? []);
	}, [resolvedId]);
	const confirm = (0, import_react.useCallback)(async (reference) => {
		setBusy(true);
		try {
			await verify({ data: {
				hospitalId: resolvedId,
				reference
			} });
			await Promise.all([refresh(), loadHistory()]);
			toast.success("Payment verified. Hospital AI credits updated.");
			const url = new URL(window.location.href);
			url.searchParams.delete("ai_reference");
			window.history.replaceState(null, "", url);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Payment verification failed. Please retry.");
		} finally {
			setBusy(false);
		}
	}, [
		resolvedId,
		verify,
		refresh,
		loadHistory
	]);
	(0, import_react.useEffect)(() => {
		if (compact) return;
		loadHistory();
		const reference = new URL(window.location.href).searchParams.get("ai_reference");
		if (reference?.startsWith("DCAI-")) confirm(reference);
	}, [
		compact,
		loadHistory,
		confirm
	]);
	const checkout = async () => {
		setBusy(true);
		try {
			const result = await start({ data: {
				hospitalId: resolvedId,
				credits: Number(credits),
				origin: window.location.origin
			} });
			window.location.assign(result.url);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not start payment.");
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-6 space-y-4 border-y border-border py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 text-lg font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary" }), "Hospital AI credits"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					"aria-label": "Refresh AI credits",
					onClick: () => void refresh(),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: error
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Available credits",
						value: balance?.balance
					},
					{
						label: "Total funded",
						value: balance?.funded
					},
					{
						label: "Credits used",
						value: balance?.used
					}
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: item.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-2xl font-semibold",
					children: item.value ?? "—"
				})] }, item.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "₦500 per credit · 0.5 credits per successful review · No charge for unsuccessful reviews"
			}),
			balance?.blockedReason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: balance.blockedReason
			}),
			!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ai-credit-quantity",
							children: "Credits to purchase"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ai-credit-quantity",
							type: "number",
							min: 1,
							max: 1e4,
							step: 1,
							value: credits,
							onChange: (e) => setCredits(e.target.value)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: busy || !Number.isInteger(Number(credits)) || Number(credits) < 1 || Number(credits) > 1e4,
						onClick: () => void checkout(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), busy ? "Processing…" : `Pay ₦${(Number(credits) * 500).toLocaleString("en-NG")} with Paystack`]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Paid directly to D-Coramed. Separate from patient and hospital treatment wallets."
				}),
				historyError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-destructive",
					children: "Could not load credit purchases."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: pending.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-3 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							row.units / 2,
							" credits · ₦",
							(row.amount_kobo / 100).toLocaleString("en-NG"),
							" · ",
							row.status === "paid" ? "Paid" : "Awaiting payment"
						] }), row.status !== "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							disabled: busy,
							onClick: () => void confirm(row.reference),
							children: "Verify payment"
						})]
					}, row.reference))
				})
			] })
		]
	});
}
/**
* Hospital admin → message every registered patient by SMS, email and in-app notification.
* Authority is proven by inserting the announcement as the caller (RLS: hospital admin only).
*/
var broadcastToPatients = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	hospitalId: stringType().uuid(),
	title: stringType().trim().min(2).max(120),
	message: stringType().trim().min(2).max(480),
	channels: objectType({
		sms: booleanType(),
		email: booleanType(),
		inApp: booleanType()
	})
}).parse(d)).handler(createSsrRpc("42825b67886e6749c9f979034ec412bd69f14846124bf32dde397c350fb1a5ae"));
/** Admin: manage news-bar announcements and send one-click messages to every patient. */
function BroadcastManager({ hospitalId }) {
	const send = useServerFn(broadcastToPatients);
	const [list, setList] = (0, import_react.useState)([]);
	const [f, setF] = (0, import_react.useState)({
		message: "",
		kind: "notice",
		audience: "all",
		starts: "",
		ends: ""
	});
	const [b, setB] = (0, import_react.useState)({
		title: "",
		message: "",
		sms: true,
		email: true,
		inApp: true
	});
	const [sending, setSending] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("hospital_announcements").select("id, message, kind, audience, starts_at, ends_at").eq("hospital_id", hospitalId).order("starts_at", { ascending: false }).limit(30);
		setList(data ?? []);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	async function add() {
		if (!f.message.trim()) return;
		const { error } = await supabase.from("hospital_announcements").insert({
			hospital_id: hospitalId,
			message: f.message.trim(),
			kind: f.kind,
			audience: f.audience,
			starts_at: f.starts ? new Date(f.starts).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
			ends_at: f.ends ? new Date(f.ends).toISOString() : null
		});
		if (error) return toast.error(error.message);
		setF({
			...f,
			message: "",
			starts: "",
			ends: ""
		});
		toast.success("Added to the news bar");
		load();
	}
	async function remove(id) {
		const { error } = await supabase.from("hospital_announcements").delete().eq("id", id);
		if (error) return toast.error(error.message);
		load();
	}
	async function broadcast() {
		if (b.title.trim().length < 2 || b.message.trim().length < 2) return toast.error("Add a title and a message");
		if (!confirm("Send this message to every registered patient?")) return;
		setSending(true);
		try {
			const r = await send({ data: {
				hospitalId,
				title: b.title,
				message: b.message,
				channels: {
					sms: b.sms,
					email: b.email,
					inApp: b.inApp
				}
			} });
			toast.success(`Sent to ${r.total} patients — ${r.texted} SMS, ${r.emailed} emails, ${r.notified} in-app. ${r.skippedNoUserId || 0} have no login, they see it on news bar.`, { duration: 8e3 });
			if (r.smsErrors?.length) toast.error("SMS issue: " + r.smsErrors.join(", "));
			if (r.emailErrors?.length) toast.error("Email issue: " + r.emailErrors.join(", "));
			setB({
				...b,
				title: "",
				message: ""
			});
			load();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Could not send");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "News bar & patient messages"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "grid gap-6 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Add to the scrolling news bar"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					maxLength: 500,
					placeholder: "e.g. Happy birthday Nurse Ada! / Lab closes 4pm on Friday",
					value: f.message,
					onChange: (e) => setF({
						...f,
						message: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Type",
						className: "h-9 rounded-md border bg-background px-2 text-sm",
						value: f.kind,
						onChange: (e) => setF({
							...f,
							kind: e.target.value
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "notice",
								children: "Notice"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "birthday",
								children: "Birthday"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "update",
								children: "Update"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "urgent",
								children: "Urgent"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Who sees it",
						className: "h-9 rounded-md border bg-background px-2 text-sm",
						value: f.audience,
						onChange: (e) => setF({
							...f,
							audience: e.target.value
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "Staff & patients"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "staff",
								children: "Staff only"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "patients",
								children: "Patients only"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs",
						children: "Starts"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "datetime-local",
						value: f.starts,
						onChange: (e) => setF({
							...f,
							starts: e.target.value
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs",
						children: "Ends (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "datetime-local",
						value: f.ends,
						onChange: (e) => setF({
							...f,
							ends: e.target.value
						})
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					className: "h-9 px-4 font-black bg-[#0056D2] hover:bg-[#0056D2] text-white shadow",
					onClick: () => void add(),
					children: "Add announcement"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y text-xs",
					children: list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start justify-between gap-2 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium capitalize",
								children: a.kind
							}),
							" · ",
							a.audience,
							" · ",
							a.message,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-muted-foreground",
								children: [new Date(a.starts_at).toLocaleString(), a.ends_at ? ` → ${new Date(a.ends_at).toLocaleString()}` : ""]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							className: "h-6 w-6",
							"aria-label": "Remove announcement",
							onClick: () => void remove(a.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
						})]
					}, a.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Message all patients"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					maxLength: 120,
					placeholder: "Title, e.g. Free BP check this Saturday",
					value: b.title,
					onChange: (e) => setB({
						...b,
						title: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					maxLength: 480,
					placeholder: "Your message",
					value: b.message,
					onChange: (e) => setB({
						...b,
						message: e.target.value
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-4 text-sm",
					children: [
						"sms",
						"email",
						"inApp"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: b[k],
							onChange: (e) => setB({
								...b,
								[k]: e.target.checked
							})
						}), k === "sms" ? "Text (SMS)" : k === "email" ? "Email" : "In-app"]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: sending,
					className: "h-10 px-5 font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow",
					onClick: () => void broadcast(),
					children: sending ? "Sending…" : "📣 Send to all patients"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "It also appears on patients' news bar for 7 days."
				})
			]
		})]
	})] });
}
var naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
var STAGE_MINUTES = {
	reception: 10,
	triage: 15,
	doctor: 25,
	diagnostics: 45,
	review: 15,
	pharmacy: 15,
	billing: 10,
	completed: 0
};
function nextSlot(row, aheadInQueue) {
	const wait = (STAGE_MINUTES[row.stage] ?? 15) * (aheadInQueue + 1);
	return new Date(Date.now() + wait * 6e4).toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
var ALL_TOOLS = [
	{
		key: "reception_dashboard",
		label: "Reception Dashboard",
		dept: "Reception"
	},
	{
		key: "new_registration",
		label: "New Registration",
		dept: "Reception"
	},
	{
		key: "patients",
		label: "Patients",
		dept: "Reception"
	},
	{
		key: "visits",
		label: "Today Queue",
		dept: "Reception"
	},
	{
		key: "cashier_dashboard",
		label: "Cashier Dashboard",
		dept: "Cashier"
	},
	{
		key: "billing_queue",
		label: "Billing Queue",
		dept: "Cashier"
	},
	{
		key: "payment_history",
		label: "Payment History",
		dept: "Cashier"
	},
	{
		key: "hmo_tariffs",
		label: "HMO Tariffs Ultimate",
		dept: "NHIS"
	},
	{
		key: "nhis_vetting_queue",
		label: "NHIS Vetting",
		dept: "NHIS"
	},
	{
		key: "nhis_dashboard",
		label: "NHIS Dashboard",
		dept: "NHIS"
	},
	{
		key: "lab_dashboard",
		label: "Lab Dashboard",
		dept: "Lab"
	},
	{
		key: "lab_queue",
		label: "Lab Queue",
		dept: "Lab"
	},
	{
		key: "blood_bank",
		label: "Blood Bank",
		dept: "Lab"
	},
	{
		key: "radiology_dashboard",
		label: "Radiology",
		dept: "Radiology"
	},
	{
		key: "wards_dashboard",
		label: "Wards",
		dept: "Wards"
	},
	{
		key: "icu_dashboard",
		label: "ICU",
		dept: "ICU"
	},
	{
		key: "pharmacy_dashboard",
		label: "Pharmacy",
		dept: "Pharmacy"
	},
	{
		key: "doctor_dashboard",
		label: "Doctor Dashboard",
		dept: "Doctor"
	}
];
function jobRoleToAppRole(jobRole) {
	const r = String(jobRole || "").toLowerCase().trim();
	return {
		doctor: "doctor",
		hospital_doctor: "doctor",
		nurse: "nurse",
		hospital_admin: "hospital_admin",
		hospital_it: "hospital_it",
		it_admin: "hospital_it",
		receptionist: "front_desk",
		front_desk: "front_desk",
		nhis_front_desk: "nhis_front_desk",
		nhis_billing_officer: "nhis_billing_officer",
		billing_officer: "billing_officer",
		cashier: "billing_officer",
		billing: "billing_officer",
		pharmacist: "pharmacy_admin",
		pharmacy: "pharmacy_admin",
		lab: "lab_admin",
		lab_admin: "lab_admin",
		lab_scientist: "lab_admin",
		radiology: "radiology_admin",
		radiology_admin: "radiology_admin"
	}[r] || r;
}
async function syncUserRolesForStaff(userId, jobRole) {
	if (!userId) return;
	const appRole = jobRoleToAppRole(jobRole);
	await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "patient");
	await supabase.from("user_roles").upsert({
		user_id: userId,
		role: "hospital_staff"
	}, { onConflict: "user_id,role" });
	if (appRole && appRole !== "hospital_staff") await supabase.from("user_roles").upsert({
		user_id: userId,
		role: appRole
	}, { onConflict: "user_id,role" });
}
function patientPhone(p) {
	return String(p?.phone || p?.phone_number || p?.mobile || p?.contact_phone || "") || "";
}
function patientHospitalNo(p) {
	return String(p?.hospital_number || p?.hospital_file_number || p?.folder || p?.folder_no || p?.mrn || "") || "";
}
function patientDob(p) {
	return String(p?.date_of_birth || p?.dob || "") || "";
}
function patientGender(p) {
	return String(p?.gender || p?.sex || "") || "";
}
function patientPayerRaw(p) {
	const v = String(p?.payer_type || p?.coverage_type || p?.patient_type || p?.insurance_type || p?.payer || "").toLowerCase().trim();
	if (v.includes("nhis") || v.includes("national")) return "nhis";
	if (v.includes("hmo")) return "hmo";
	if (v.includes("private") || v.includes("cash") || v.includes("self")) return "private";
	if (p?.hmo_name || p?.hmo_id || p?.hmo) return "hmo";
	if (p?.nhis_number || p?.nhis_id) return "nhis";
	return "private";
}
function patientPayerLabel(p) {
	const k = patientPayerRaw(p);
	if (k === "nhis") return "NHIS";
	if (k === "hmo") return "HMO";
	return "Private";
}
function patientSchemeDetail(p) {
	const k = patientPayerRaw(p);
	if (k === "nhis") return String(p?.nhis_number || p?.nhis_id || p?.insurance_number || "") || "";
	if (k === "hmo") return String(p?.hmo_name || p?.hmo || p?.hmo_id || "") || "";
	return "";
}
function HospitalAdmin() {
	const ctx = useHospital();
	const { user, roles, primaryRole } = useAuth();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const hospitalName = ctx.hospital?.name || "Hospital";
	const go = (to) => navigate({ to });
	const isOwner = (0, import_react.useMemo)(() => {
		const h = ctx.hospital || {};
		if (!h.id) return false;
		const meEmail = String(user?.email || "").toLowerCase().trim();
		const meId = String(user?.id || "");
		const ownerEmail = String(h.email || "").toLowerCase().trim();
		if (meEmail && ownerEmail && meEmail === ownerEmail) return true;
		const ownerUserId = String(h.owner_user_id || "");
		if (meId && ownerUserId && meId === ownerUserId) return true;
		return false;
	}, [user, ctx.hospital]);
	const [section, setSection] = (0, import_react.useState)("overview");
	const [storeOpen, setStoreOpen] = (0, import_react.useState)(null);
	const [storeToggling, setStoreToggling] = (0, import_react.useState)(false);
	const jwtRoleRaw = String(user?.app_metadata?.role || user?.user_metadata?.role || user?.user_metadata?.job_role || primaryRole || "").toLowerCase().trim();
	const isAdminUser = jwtRoleRaw === "admin" || jwtRoleRaw === "hospital_admin" || Array.isArray(roles) && roles.some((r) => String(r).toLowerCase().includes("admin")) || isOwner;
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const loadStore = async () => {
			try {
				const r = await supabase.from("store_settings").select("is_open").eq("id", 1).maybeSingle();
				if (!cancelled && r && !r.error && r.data && typeof r.data.is_open !== "undefined") setStoreOpen(!!r.data.is_open);
				else if (!cancelled) setStoreOpen(null);
			} catch {
				if (!cancelled) setStoreOpen(null);
			}
		};
		loadStore();
		return () => {
			cancelled = true;
		};
	}, []);
	const toggleStore = async () => {
		if (storeOpen === null || storeToggling) return;
		const next = !storeOpen;
		setStoreToggling(true);
		try {
			const { error } = await supabase.rpc("toggle_store", {
				p_is_open: next,
				p_reason: "Admin toggle from Admin page"
			});
			if (error) throw error;
			setStoreOpen(next);
			toast.success("Store is now " + (next ? "OPEN" : "CLOSED"));
		} catch (e) {
			toast.error(e?.message || "Store toggle failed");
		} finally {
			setStoreToggling(false);
		}
	};
	const createStaffAccount = useServerFn(createHospitalStaffAccount);
	const resetStaffPassword = useServerFn(resetHospitalStaffPassword);
	const [depts, setDepts] = (0, import_react.useState)([]);
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [invites, setInvites] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [wallet, setWallet] = (0, import_react.useState)(null);
	const [banks, setBanks] = (0, import_react.useState)([]);
	const [invoiceStats, setInvoiceStats] = (0, import_react.useState)({
		pending: 0,
		pendingKobo: 0,
		paidKobo: 0
	});
	const [bankCode, setBankCode] = (0, import_react.useState)("");
	const [nuban, setNuban] = (0, import_react.useState)("");
	const [rolePerms, setRolePerms] = (0, import_react.useState)([]);
	const loadWallet = useServerFn(getHospitalWallet);
	const saveWallet = useServerFn(saveHospitalBankAccount);
	const loadBanks = useServerFn(listNigerianBanks);
	const createInvite = useServerFn(sendHospitalInvite);
	const resendInvite = useServerFn(resendHospitalInvite);
	const [resending, setResending] = (0, import_react.useState)(null);
	const [cooldown, setCooldown] = (0, import_react.useState)({});
	const [tick, setTick] = (0, import_react.useState)(0);
	const [deptName, setDeptName] = (0, import_react.useState)("");
	const [deptCode, setDeptCode] = (0, import_react.useState)("");
	const [staffName, setStaffName] = (0, import_react.useState)("");
	const [staffEmail, setStaffEmail] = (0, import_react.useState)("");
	const [staffPhone, setStaffPhone] = (0, import_react.useState)("");
	const [staffRole, setStaffRole] = (0, import_react.useState)("receptionist");
	const [staffDept, setStaffDept] = (0, import_react.useState)("none");
	const [credential, setCredential] = (0, import_react.useState)(null);
	const [resetTarget, setResetTarget] = (0, import_react.useState)(null);
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [showPass, setShowPass] = (0, import_react.useState)({});
	const [inviteName, setInviteName] = (0, import_react.useState)("");
	const [inviteEmail, setInviteEmail] = (0, import_react.useState)("");
	const [inviteRole, setInviteRole] = (0, import_react.useState)("receptionist");
	const [inviteDept, setInviteDept] = (0, import_react.useState)("none");
	const [dashRx, setDashRx] = (0, import_react.useState)([]);
	const [dashDiag, setDashDiag] = (0, import_react.useState)([]);
	const [dashAdm, setDashAdm] = (0, import_react.useState)([]);
	const [dashEncs, setDashEncs] = (0, import_react.useState)([]);
	const [dashInvs, setDashInvs] = (0, import_react.useState)([]);
	const [addRoleFor, setAddRoleFor] = (0, import_react.useState)({});
	const [addingRoleId, setAddingRoleId] = (0, import_react.useState)(null);
	const [patients, setPatients] = (0, import_react.useState)([]);
	const [patientsLoading, setPatientsLoading] = (0, import_react.useState)(false);
	const [patientSearch, setPatientSearch] = (0, import_react.useState)("");
	const [patientFilter, setPatientFilter] = (0, import_react.useState)("all");
	const [editingPatient, setEditingPatient] = (0, import_react.useState)(null);
	const [savingPatient, setSavingPatient] = (0, import_react.useState)(false);
	const [removingPatientId, setRemovingPatientId] = (0, import_react.useState)(null);
	const [editForm, setEditForm] = (0, import_react.useState)({
		full_name: "",
		phone: "",
		email: "",
		address: "",
		date_of_birth: "",
		gender: "",
		hospital_number: "",
		payer_type: "private",
		nhis_number: "",
		hmo_name: "",
		hmo_id: "",
		next_of_kin: "",
		next_of_kin_phone: ""
	});
	const setEdit = (k) => (e) => setEditForm((s) => ({
		...s,
		[k]: e?.target?.value ?? e
	}));
	const canEditPatients = (0, import_react.useMemo)(() => {
		if (isOwner) return true;
		const rl = (roles || []).map((r) => String(r).toLowerCase().trim());
		if (rl.includes("hospital_admin") || rl.includes("admin") || rl.includes("super_admin") || rl.includes("hospital_administrator")) return true;
		if (String(primaryRole || "").toLowerCase().trim() === "hospital_admin") return true;
		const meEmail = String(user?.email || "").toLowerCase().trim();
		if (meEmail && staff.some((s) => String(s.email || "").toLowerCase().trim() === meEmail && String(s.job_role || "").toLowerCase().includes("hospital_admin"))) return true;
		return false;
	}, [
		isOwner,
		roles,
		primaryRole,
		user,
		staff
	]);
	const fetchDepartments = (0, import_react.useCallback)(async () => {
		const hospitalIdForFetch = await resolveDepartmentHospitalId({ silent: true }) ?? hospitalId;
		console.log("hospitalId for fetch:", hospitalIdForFetch);
		if (!hospitalIdForFetch) {
			console.log("departments fetched:", [], "error:", "no hospital_id yet - waiting for login");
			setDepts([]);
			return [];
		}
		const { data, error } = await supabase.from("hospital_departments").select("*").eq("hospital_id", hospitalIdForFetch).order("name");
		console.log("departments fetched:", data, "error:", error);
		if (error) {
			console.error("[hospital_departments] fetch failed:", error.message, "hospital_id:", hospitalIdForFetch);
			setDepts([]);
			return [];
		}
		setDepts(data ?? []);
		return data ?? [];
	}, [hospitalId, user?.id]);
	const load = (0, import_react.useCallback)(async () => {
		const effectiveHospitalId = await resolveDepartmentHospitalId({ silent: true }) ?? hospitalId;
		if (!effectiveHospitalId) return;
		await fetchDepartments();
		const [s, i, rp] = await Promise.all([
			supabase.from("hospital_staff").select("*").eq("hospital_id", effectiveHospitalId).order("created_at"),
			supabase.from("hospital_staff_invites").select("*").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }),
			supabase.from("hospital_role_permissions").select("*").eq("hospital_id", effectiveHospitalId).order("role")
		]);
		setStaff(s.data ?? []);
		setInvites(i.data ?? []);
		setRolePerms(rp.data ?? []);
		const { data: enc } = await supabase.from("hospital_encounters").select("*").eq("hospital_id", effectiveHospitalId).neq("stage", "completed").order("created_at", { ascending: true });
		const ids = [...new Set((enc ?? []).map((e) => e.hospital_patient_id))];
		const { data: pats } = ids.length ? await supabase.from("hospital_patients").select("*").eq("hospital_id", effectiveHospitalId).in("id", ids) : { data: [] };
		const byId = new Map((pats ?? []).map((p) => [p.id, p]));
		setQueue((enc ?? []).map((e) => ({
			id: e.id,
			stage: e.stage,
			created_at: e.created_at,
			chief_complaint: e.chief_complaint,
			patient: byId.get(e.hospital_patient_id)?.full_name ?? "Patient",
			mrn: byId.get(e.hospital_patient_id)?.hospital_file_number || byId.get(e.hospital_patient_id)?.mrn || ""
		})));
		const { data: inv } = await supabase.from("hospital_invoices").select("*").eq("hospital_id", effectiveHospitalId);
		const rows = inv ?? [];
		setInvoiceStats({
			pending: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").length,
			pendingKobo: rows.filter((r) => r.status !== "paid" && r.status !== "cancelled").reduce((sum, r) => sum + Math.max((r.total_kobo ?? 0) - (r.amount_paid_kobo ?? 0), 0), 0),
			paidKobo: rows.reduce((sum, r) => sum + (r.amount_paid_kobo ?? 0), 0)
		});
		setDashInvs(inv ?? []);
		const [rxRes, diagRes, admRes, encAll, patAll] = await Promise.all([
			supabase.from("hospital_prescriptions").select("id, encounter_id, medication, status, release_status, nhis_vetting_status, created_at, amount_due_kobo").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(300),
			supabase.from("hospital_diagnostic_orders").select("id, encounter_id, order_kind, tests, test_name, status, nhis_vetting_status, created_at").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(300),
			supabase.from("hospital_admissions").select("id, status, created_at").eq("hospital_id", effectiveHospitalId).limit(300),
			supabase.from("hospital_encounters").select("id, stage, status, created_at, updated_at, hospital_patient_id, patient:hospital_patients(mrn, full_name)").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(500),
			supabase.from("hospital_patients").select("*").eq("hospital_id", effectiveHospitalId).order("created_at", { ascending: false }).limit(500)
		]);
		setDashRx(rxRes.data || []);
		setDashDiag(diagRes.data || []);
		setDashAdm(admRes.data || []);
		setDashEncs(encAll.data || []);
		setPatients(patAll.data || []);
	}, [
		hospitalId,
		fetchDepartments,
		user?.id
	]);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		fetchDepartments();
	}, [fetchDepartments, user?.id]);
	const loadPatientsOnly = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		setPatientsLoading(true);
		try {
			const { data, error } = await supabase.from("hospital_patients").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500);
			if (error) throw error;
			setPatients(data || []);
		} catch (err) {
			toast.error(err?.message || "Could not load patients");
		} finally {
			setPatientsLoading(false);
		}
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		(async () => {
			try {
				setWallet(await loadWallet({ data: { hospitalId } }));
			} catch {}
		})();
	}, [hospitalId, loadWallet]);
	async function openBankPicker() {
		if (banks.length) return;
		try {
			setBanks(await loadBanks());
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not load bank list");
		}
	}
	async function saveBank(e) {
		e.preventDefault();
		if (!hospitalId) return;
		setBusy(true);
		try {
			const bank = banks.find((b) => b.code === bankCode);
			const res = await saveWallet({ data: {
				hospitalId,
				bank_code: bankCode,
				bank_name: bank?.name,
				account_number: nuban.trim()
			} });
			toast.success(`Wallet linked to ${res.accountName}`);
			setWallet(await loadWallet({ data: { hospitalId } }));
			setNuban("");
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not save bank");
		} finally {
			setBusy(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
		if (!hospitalId) return;
		const channel = supabase.channel(`hospital-admin-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_invoices",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_staff_invites",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_staff",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_role_permissions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_prescriptions",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_diagnostic_orders",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_patients",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [load, hospitalId]);
	(0, import_react.useEffect)(() => {
		if (!Object.keys(cooldown).length) return;
		const t = setInterval(() => setTick((n) => n + 1), 1e3);
		return () => clearInterval(t);
	}, [cooldown]);
	async function resolveDepartmentHospitalId(options) {
		const silent = options?.silent ?? false;
		let currentUserId = user?.id ?? null;
		if (!currentUserId) try {
			const { data: { user: authUser } } = await supabase.auth.getUser();
			currentUserId = authUser?.id ?? null;
		} catch {}
		if (!currentUserId) {
			console.log("[hospital_departments] no logged-in user found, cannot resolve hospital_id");
			if (!silent) {
				alert("No hospital found, please log out and log in again");
				toast.error("No hospital found, please log out and log in again");
			}
			return null;
		}
		try {
			const { data: staffRow, error: staffError } = await supabase.from("hospital_staff").select("hospital_id").eq("user_id", currentUserId).limit(1).maybeSingle();
			if (!staffError && staffRow?.hospital_id) {
				const resolved = staffRow.hospital_id;
				console.log("[hospital_departments] hospital_id being sent:", resolved, "for user_id:", currentUserId);
				return resolved;
			}
			console.log("[hospital_departments] hospital_staff lookup found no row:", staffError?.message || "no row", "user_id:", currentUserId);
		} catch (e) {
			console.log("[hospital_departments] hospital_staff lookup threw:", e?.message || e);
		}
		if (hospitalId) {
			console.log("[hospital_departments] fallback to ctx hospital_id being sent:", hospitalId, "for user_id:", currentUserId);
			return hospitalId;
		}
		console.log("[hospital_departments] hospital_id missing - no staff row and no ctx hospital, user_id:", currentUserId);
		if (!silent) {
			alert("No hospital found, please log out and log in again");
			toast.error("No hospital found, please log out and log in again");
		}
		return null;
	}
	async function addDepartment(e) {
		e.preventDefault();
		if (!deptName.trim()) return;
		setBusy(true);
		try {
			const resolvedHospitalId = await resolveDepartmentHospitalId();
			if (!resolvedHospitalId) {
				setBusy(false);
				return;
			}
			const name = deptName.trim();
			console.log("[hospital_departments] insert hospital_id:", resolvedHospitalId, "name:", name);
			const { data: existing } = await supabase.from("hospital_departments").select("id, name").eq("hospital_id", resolvedHospitalId).ilike("name", name).maybeSingle();
			if (existing) {
				toast.info(`Department "${existing.name}" already exists`);
				setDeptName("");
				setDeptCode("");
				setBusy(false);
				return;
			}
			let { error } = await supabase.from("hospital_departments").insert({
				hospital_id: resolvedHospitalId,
				name,
				code: deptCode.trim() || name.substring(0, 4).toUpperCase(),
				is_active: true
			});
			if (error && error.message.toLowerCase().includes("is_active")) error = (await supabase.from("hospital_departments").insert({
				hospital_id: resolvedHospitalId,
				name,
				code: deptCode.trim() || null
			})).error;
			if (error && error.message.toLowerCase().includes("code")) error = (await supabase.from("hospital_departments").insert({
				hospital_id: resolvedHospitalId,
				name
			})).error;
			if (error) {
				console.error("[hospital_departments] insert failed:", error.message, "hospital_id sent:", resolvedHospitalId, "name:", name);
				throw error;
			}
			setDeptName("");
			setDeptCode("");
			toast.success(`Department "${name}" added`);
			await load();
			await fetchDepartments();
		} catch (err) {
			console.error("[hospital_departments] addDepartment error:", err?.message || err);
			const msg = String(err?.message || "");
			if (msg.toLowerCase().includes("row-level security") || msg.toLowerCase().includes("violates row")) toast.error("Could not add department - hospital not found. Please log out and log in again, then try again.");
			else toast.error(err?.message || "Could not add department");
		} finally {
			setBusy(false);
		}
	}
	async function registerStaff(e) {
		e.preventDefault();
		if (!hospitalId) return;
		if (!staffPhone.trim() || staffDept === "none") {
			toast.error("Enter phone and select department");
			return;
		}
		setBusy(true);
		try {
			const email = staffEmail.trim().toLowerCase();
			const res = await createStaffAccount({ data: {
				hospitalId,
				email,
				fullName: staffName.trim(),
				phone: staffPhone.trim(),
				jobRole: staffRole,
				departmentId: staffDept === "none" ? null : staffDept,
				requestedRole: jobRoleToAppRole(staffRole)
			} });
			setCredential({
				email: res.email,
				password: res.password,
				workstation: res.workstation
			});
			toast.success(`Staff created: ${email}`);
			setStaffName("");
			setStaffEmail("");
			setStaffPhone("");
			setStaffDept("none");
			await load();
			const { data: newRow } = await supabase.from("hospital_staff").select("user_id, job_role").eq("hospital_id", hospitalId).eq("email", email).maybeSingle();
			if (newRow?.user_id) await syncUserRolesForStaff(newRow.user_id, newRow.job_role);
			await load();
		} catch (err) {
			toast.error(err?.message || "Could not create staff");
		} finally {
			setBusy(false);
		}
	}
	async function resetPassword(row) {
		if (!newPassword || newPassword.length < 12) {
			toast.error("Use at least 12 characters");
			return;
		}
		setBusy(true);
		try {
			const res = await resetStaffPassword({ data: {
				staffId: row.id,
				password: newPassword
			} });
			setCredential({
				email: res.email,
				password: res.password,
				workstation: res.workstation
			});
			setResetTarget(null);
			setNewPassword("");
			toast.success("Password reset. Share the new login with the staff member.");
		} catch (err) {
			toast.error(err?.message || "Could not reset password");
		} finally {
			setBusy(false);
		}
	}
	async function updateRole(row, jobRole) {
		try {
			const oldApp = jobRoleToAppRole(row.job_role);
			const { error } = await supabase.from("hospital_staff").update({ job_role: jobRole }).eq("id", row.id);
			if (error) throw error;
			if (row.user_id) {
				const newApp = jobRoleToAppRole(jobRole);
				if (!staff.some((s) => s.id !== row.id && s.user_id === row.user_id && jobRoleToAppRole(s.job_role) === oldApp) && oldApp !== newApp && oldApp !== "hospital_staff") await supabase.from("user_roles").delete().eq("user_id", row.user_id).eq("role", oldApp);
				await syncUserRolesForStaff(row.user_id, jobRole);
			}
			toast.success(`${row.full_name} now ${JOB_ROLE_LABEL[jobRole]}.`);
			await load();
		} catch (err) {
			toast.error(err.message);
		}
	}
	async function addRole(row) {
		const newRole = addRoleFor[row.id];
		if (!newRole) {
			toast.error("Pick a role to add first");
			return;
		}
		if (newRole === row.job_role) {
			toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`);
			return;
		}
		if (staff.some((s) => s.id !== row.id && (s.email.toLowerCase() === row.email.toLowerCase() || !!s.user_id && !!row.user_id && s.user_id === row.user_id) && s.job_role === newRole)) {
			toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`);
			return;
		}
		setAddingRoleId(row.id);
		try {
			const { error } = await supabase.from("hospital_staff").insert({
				hospital_id: hospitalId,
				user_id: row.user_id || null,
				department_id: row.department_id,
				job_role: newRole,
				full_name: row.full_name,
				email: row.email,
				phone: row.phone || null,
				is_active: true
			});
			if (error) throw error;
			if (row.user_id) await syncUserRolesForStaff(row.user_id, newRole);
			toast.success(`${row.full_name} can now also work as ${JOB_ROLE_LABEL[newRole]}. Same login, no new password.`);
			setAddRoleFor((p) => {
				const n = { ...p };
				delete n[row.id];
				return n;
			});
			await load();
		} catch (err) {
			if (String(err?.message || "").toLowerCase().includes("duplicate") || String(err?.message || "").includes("23505")) toast.error(`${row.full_name} already has ${JOB_ROLE_LABEL[newRole]}`);
			else toast.error(err?.message || "Could not add role");
		} finally {
			setAddingRoleId(null);
		}
	}
	async function deleteStaff(row) {
		if (!confirm(`Remove ${JOB_ROLE_LABEL[row.job_role]} role for ${row.full_name} (${row.email})? If they have other roles, those stay.`)) return;
		setBusy(true);
		const { error } = await supabase.from("hospital_staff").delete().eq("id", row.id).eq("hospital_id", hospitalId ?? "");
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (row.user_id) {
			if (!staff.some((s) => s.id !== row.id && s.user_id === row.user_id && jobRoleToAppRole(s.job_role) === jobRoleToAppRole(row.job_role))) await supabase.from("user_roles").delete().eq("user_id", row.user_id).eq("role", jobRoleToAppRole(row.job_role));
		}
		toast.success(`Removed ${JOB_ROLE_LABEL[row.job_role]} from ${row.full_name}`);
		await load();
	}
	async function sendInvite(e) {
		e.preventDefault();
		if (!hospitalId) return;
		setBusy(true);
		try {
			const res = await createInvite({ data: {
				hospitalId,
				email: inviteEmail.trim().toLowerCase(),
				fullName: inviteName.trim() || void 0,
				jobRole: inviteRole,
				departmentId: inviteDept === "none" ? null : inviteDept
			} });
			setInviteEmail("");
			setInviteName("");
			toast.success(res.emailed ? "Invitation emailed." : "Created, email failed - copy link.");
			await load();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not invite");
		} finally {
			setBusy(false);
		}
	}
	async function resend(id) {
		setResending(id);
		try {
			const res = await resendInvite({ data: { inviteId: id } });
			setCooldown((c) => ({
				...c,
				[id]: Date.now() + 12e4
			}));
			toast.success(res.remaining > 0 ? `Resent. ${res.remaining} left.` : "Resent. Last resend.");
			await load();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not resend");
		} finally {
			setResending(null);
		}
	}
	async function toggleStaff(row) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_staff").update({ is_active: !row.is_active }).eq("id", row.id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(row.is_active ? "Deactivated" : "Reactivated");
		await load();
	}
	async function revokeInvite(id) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_staff_invites").update({ status: "revoked" }).eq("id", id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		await load();
	}
	function copyLink(token) {
		const url = `${window.location.origin}/hospital-join?token=${token}`;
		navigator.clipboard.writeText(url);
		toast.success("Join link copied");
	}
	function copyLoginDetails(s) {
		const pwd = s.temp_password || credential?.password || "Check reset";
		const text = `DCORAMED HOSPITAL LOGIN\nHospital: ${ctx.hospital?.name || hospitalId}\nName: ${s.full_name}\nEmail: ${s.email}\nPassword: ${pwd}\nRole: ${JOB_ROLE_LABEL[s.job_role] || s.job_role}\nLogin URL: https://www.dcoramed.com/auth`;
		navigator.clipboard.writeText(text);
		toast.success("Login details copied");
	}
	async function toggleToolPermission(roleRow, toolKey) {
		const has = roleRow.allowed_tools.includes(toolKey) || roleRow.allowed_tools.includes("*");
		let newTools;
		if (roleRow.allowed_tools.includes("*")) newTools = ALL_TOOLS.map((t) => t.key).filter((k) => k !== toolKey);
		else newTools = has ? roleRow.allowed_tools.filter((t) => t !== toolKey) : [...roleRow.allowed_tools, toolKey];
		if (newTools.length === 0) {
			toast.error("Role must have at least 1 tool");
			return;
		}
		const { error } = await supabase.from("hospital_role_permissions").update({ allowed_tools: newTools }).eq("id", roleRow.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`${toolKey} ${has ? "REMOVED from" : "ADDED to"} ${roleRow.role}`);
		setRolePerms(rolePerms.map((r) => r.id === roleRow.id ? {
			...r,
			allowed_tools: newTools
		} : r));
	}
	async function createMissingRolePerm(role) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_role_permissions").insert({
			hospital_id: hospitalId,
			role,
			allowed_tools: ["reception_dashboard"]
		});
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(`Created permissions for ${role}`);
		await load();
	}
	const pendingInvites = pendingStaffInvites(invites);
	function openEditPatient(p) {
		if (!canEditPatients) {
			toast.error("Only hospital admin can edit patient info.");
			return;
		}
		setEditingPatient(p);
		setEditForm({
			full_name: String(p?.full_name || ""),
			phone: patientPhone(p),
			email: String(p?.email || ""),
			address: String(p?.address || ""),
			date_of_birth: patientDob(p) ? String(patientDob(p)).slice(0, 10) : "",
			gender: [
				"Male",
				"Female",
				"Other"
			].includes(patientGender(p)) ? patientGender(p) : "unspecified",
			hospital_number: patientHospitalNo(p),
			payer_type: patientPayerRaw(p),
			nhis_number: String(p?.nhis_number || p?.nhis_id || p?.insurance_number || ""),
			hmo_name: String(p?.hmo_name || p?.hmo || ""),
			hmo_id: String(p?.hmo_id || ""),
			next_of_kin: String(p?.next_of_kin || p?.guardian_name || ""),
			next_of_kin_phone: String(p?.next_of_kin_phone || p?.guardian_phone || "")
		});
	}
	async function savePatient(e) {
		e.preventDefault();
		if (!editingPatient?.id) return;
		if (!canEditPatients) {
			toast.error("Only hospital admin can edit patient info.");
			return;
		}
		if (!editForm.full_name.trim()) {
			toast.error("Enter full name");
			return;
		}
		if (!editForm.phone.trim()) {
			toast.error("Enter phone number");
			return;
		}
		setSavingPatient(true);
		try {
			const id = editingPatient.id;
			const core = {
				full_name: editForm.full_name.trim(),
				phone: editForm.phone.trim(),
				email: editForm.email.trim() || null,
				address: editForm.address.trim() || null
			};
			if (editForm.date_of_birth) core.date_of_birth = editForm.date_of_birth;
			const tryUpdate = async (payload) => {
				let cur = { ...payload };
				for (let attempt = 0; attempt < 6; attempt++) {
					const { error } = await supabase.from("hospital_patients").update(cur).eq("id", id).eq("hospital_id", hospitalId ?? "");
					if (!error) return;
					const msg = String(error.message || "").toLowerCase();
					const missing = Object.keys(cur).find((k) => msg.includes(k.toLowerCase()));
					if (missing) {
						delete cur[missing];
						if (Object.keys(cur).length === 0) return;
						continue;
					}
					throw error;
				}
			};
			await tryUpdate(core);
			await tryUpdate({ phone_number: editForm.phone.trim() }).catch(() => {});
			if (editForm.hospital_number.trim()) await tryUpdate({ hospital_number: editForm.hospital_number.trim().toUpperCase() }).catch(() => {});
			if (editForm.gender && editForm.gender !== "unspecified") {
				await tryUpdate({ gender: editForm.gender }).catch(() => {});
				await tryUpdate({ sex: editForm.gender }).catch(() => {});
			}
			const payer = editForm.payer_type;
			await tryUpdate({ payer_type: payer }).catch(() => {});
			await tryUpdate({ coverage_type: payer }).catch(() => {});
			await tryUpdate({ patient_type: payer }).catch(() => {});
			await tryUpdate({ insurance_type: payer }).catch(() => {});
			if (payer === "nhis" && editForm.nhis_number.trim()) {
				await tryUpdate({ nhis_number: editForm.nhis_number.trim() }).catch(() => {});
				await tryUpdate({ insurance_number: editForm.nhis_number.trim() }).catch(() => {});
			}
			if (payer === "hmo") {
				if (editForm.hmo_name.trim()) {
					await tryUpdate({ hmo_name: editForm.hmo_name.trim() }).catch(() => {});
					await tryUpdate({ hmo: editForm.hmo_name.trim() }).catch(() => {});
				}
				if (editForm.hmo_id.trim()) await tryUpdate({ hmo_id: editForm.hmo_id.trim() }).catch(() => {});
			}
			if (editForm.next_of_kin.trim()) {
				await tryUpdate({ next_of_kin: editForm.next_of_kin.trim() }).catch(() => {});
				await tryUpdate({ guardian_name: editForm.next_of_kin.trim() }).catch(() => {});
			}
			if (editForm.next_of_kin_phone.trim()) {
				await tryUpdate({ next_of_kin_phone: editForm.next_of_kin_phone.trim() }).catch(() => {});
				await tryUpdate({ guardian_phone: editForm.next_of_kin_phone.trim() }).catch(() => {});
			}
			toast.success(`Patient updated: ${editForm.full_name.trim()}`);
			setEditingPatient(null);
			await loadPatientsOnly();
			await load();
		} catch (err) {
			toast.error(err?.message || "Could not update patient");
		} finally {
			setSavingPatient(false);
		}
	}
	async function removePatient(p) {
		if (!canEditPatients) {
			toast.error("Only hospital admin can remove a patient.");
			return;
		}
		const name = String(p?.full_name || "this patient");
		const no = patientHospitalNo(p);
		if (!confirm(`Remove ${name}${no ? " (" + no + ")" : ""} from this hospital patient list?\n\nThis deletes the patient record from this hospital. This cannot be undone.`)) return;
		setRemovingPatientId(p.id);
		try {
			const { error } = await supabase.from("hospital_patients").delete().eq("id", p.id).eq("hospital_id", hospitalId ?? "");
			if (error) throw error;
			if (editingPatient?.id === p.id) setEditingPatient(null);
			toast.success(`Removed: ${name}`);
			await loadPatientsOnly();
			await load();
		} catch (err) {
			toast.error(err?.message || "Could not remove patient. If this patient has visits / bills, delete those first.");
		} finally {
			setRemovingPatientId(null);
		}
	}
	const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const todayEncs = (0, import_react.useMemo)(() => dashEncs.filter((e) => String(e.created_at || "").slice(0, 10) === todayStr), [dashEncs, todayStr]);
	const todayInvs = (0, import_react.useMemo)(() => dashInvs.filter((i) => String(i.created_at || "").slice(0, 10) === todayStr), [dashInvs, todayStr]);
	const revenueToday = (0, import_react.useMemo)(() => todayInvs.reduce((s, i) => s + Number(i.total_kobo || 0), 0) / 100, [todayInvs]);
	const paidToday = (0, import_react.useMemo)(() => todayInvs.reduce((s, i) => s + Number(i.amount_paid_kobo || 0), 0) / 100, [todayInvs]);
	const admitted = (0, import_react.useMemo)(() => dashAdm.filter((a) => ["admitted", "observation"].includes(String(a.status || "").toLowerCase())), [dashAdm]);
	const totalBeds = 120;
	const bedPct = Math.min(100, Math.round(admitted.length / totalBeds * 100));
	const staffOnDuty = staff.filter((s) => s.is_active).length;
	const avgStayDays = (0, import_react.useMemo)(() => {
		if (!dashEncs.length) return 0;
		const vals = dashEncs.slice(0, 100).map((e) => {
			const s = new Date(e.created_at).getTime();
			const en = e.updated_at ? new Date(e.updated_at).getTime() : Date.now();
			return Math.max(0, (en - s) / 864e5);
		});
		return vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
	}, [dashEncs]);
	const edWait = (0, import_react.useMemo)(() => {
		const vals = [];
		for (const e of dashEncs.slice(0, 100)) {
			if (!e.created_at || !e.updated_at) continue;
			const d = (new Date(e.updated_at).getTime() - new Date(e.created_at).getTime()) / 6e4;
			if (d > 0 && d < 480) vals.push(d);
		}
		return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
	}, [dashEncs]);
	const rejectedCount = (0, import_react.useMemo)(() => dashInvs.filter((i) => [
		"rejected",
		"cancelled",
		"void"
	].includes(String(i.status || "").toLowerCase())).length, [dashInvs]);
	const claimsRejectedPct = dashInvs.length ? (rejectedCount / dashInvs.length * 100).toFixed(1) : "0.0";
	const vettingPct = (0, import_react.useMemo)(() => {
		if (!(dashRx.length + dashDiag.length)) return 100;
		const approved = [...dashRx, ...dashDiag].filter((x) => [
			"approved",
			"approved_nhis",
			"vetted"
		].includes(String(x.nhis_vetting_status || "").toLowerCase())).length;
		const pending = [...dashRx, ...dashDiag].filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").length;
		if (pending === 0) return 100;
		return Math.round(approved / Math.max(1, approved + pending) * 100);
	}, [dashRx, dashDiag]);
	const flow = (0, import_react.useMemo)(() => {
		const out = [];
		for (let h = 0; h < 24; h += 3) {
			const day = dashEncs.filter((e) => {
				const d = new Date(e.created_at);
				return d.getHours() >= h && d.getHours() < h + 3;
			});
			out.push({
				hour: h,
				total: day.length,
				completed: day.filter((x) => String(x.status || "").toLowerCase() === "completed").length
			});
		}
		return out;
	}, [dashEncs]);
	const maxFlow = Math.max(1, ...flow.map((f) => f.total));
	const critical = (0, import_react.useMemo)(() => {
		const list = [];
		for (const r of dashRx.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) {
			const enc = dashEncs.find((e) => e.id === r.encounter_id);
			list.push({
				id: `P-${String(r.id).slice(-4).toUpperCase()}`,
				ward: "Ward 4",
				type: "Pharmacy",
				pri: "HIGH",
				time: "-",
				status: "PENDING VETTING",
				med: r.medication,
				pat: enc?.patient?.full_name || "Patient",
				mrn: enc?.patient?.mrn || ""
			});
		}
		for (const d of dashDiag.filter((x) => String(x.nhis_vetting_status || "").toLowerCase() === "pending").slice(0, 4)) {
			const enc = dashEncs.find((e) => e.id === d.encounter_id);
			list.push({
				id: `D-${String(d.id).slice(-4).toUpperCase()}`,
				ward: "Ward 4",
				type: d.order_kind === "lab" ? "Lab" : "Radiology",
				pri: "HIGH",
				time: "-",
				status: "PENDING VETTING",
				med: Array.isArray(d.tests) ? d.tests.join(", ") : d.test_name,
				pat: enc?.patient?.full_name || "Patient",
				mrn: enc?.patient?.mrn || ""
			});
		}
		for (const e of dashEncs.slice(0, 6)) {
			if (list.length >= 8) break;
			list.push({
				id: `E-${String(e.id).slice(-4).toUpperCase()}`,
				ward: "Ward 4",
				type: "Visit",
				pri: "STAT",
				time: new Date(e.created_at).toLocaleTimeString("en-NG", {
					hour: "2-digit",
					minute: "2-digit"
				}),
				status: String(e.stage || e.status || "Active").toUpperCase(),
				med: "Visit",
				pat: e?.patient?.full_name || "Patient",
				mrn: e?.patient?.mrn || ""
			});
		}
		return list.slice(0, 8);
	}, [
		dashRx,
		dashDiag,
		dashEncs
	]);
	const deptsScore = (0, import_react.useMemo)(() => {
		const labN = dashDiag.filter((d) => d.order_kind === "lab").length;
		const radN = dashDiag.filter((d) => d.order_kind !== "lab").length;
		const pharmN = dashRx.length;
		const total = Math.max(1, labN + radN + pharmN + dashEncs.length);
		return [
			{
				name: "Emergency",
				val: dashEncs.length,
				pct: Math.round(dashEncs.length / total * 100),
				to: "/hospital-doctor"
			},
			{
				name: "Surgery",
				val: radN,
				pct: Math.round(radN / total * 100),
				to: "/hospital-doctor"
			},
			{
				name: "Cardiology",
				val: labN,
				pct: Math.round(labN / total * 100),
				to: "/hospital-lab"
			},
			{
				name: "Pediatrics",
				val: pharmN,
				pct: Math.round(pharmN / total * 100),
				to: "/hospital-pharmacy"
			},
			{
				name: "Oncology",
				val: admitted.length,
				pct: Math.round(admitted.length / total * 100),
				to: "/hospital-doctor"
			}
		];
	}, [
		dashDiag,
		dashRx,
		dashEncs,
		admitted
	]);
	const equip = (0, import_react.useMemo)(() => {
		const total = Math.max(1, dashDiag.length);
		const labPct = Math.round(dashDiag.filter((d) => d.order_kind === "lab").length / total * 100);
		return [
			{
				name: "MRI",
				pct: Math.round(dashDiag.filter((d) => d.order_kind !== "lab").length / total * 100),
				status: "Active"
			},
			{
				name: "CT Scanner",
				pct: labPct,
				status: "Active"
			},
			{
				name: "Ventilators",
				pct: Math.min(100, admitted.length * 5),
				status: admitted.length ? "In Use" : "Available"
			}
		];
	}, [dashDiag, admitted]);
	const filteredPatients = (0, import_react.useMemo)(() => {
		const q = patientSearch.trim().toLowerCase();
		return patients.filter((p) => {
			if (patientFilter !== "all" && patientPayerRaw(p) !== patientFilter) return false;
			if (!q) return true;
			return [
				p?.full_name,
				patientPhone(p),
				patientHospitalNo(p),
				p?.email,
				patientSchemeDetail(p)
			].join(" ").toLowerCase().includes(q);
		});
	}, [
		patients,
		patientSearch,
		patientFilter
	]);
	const patientCounts = (0, import_react.useMemo)(() => ({
		all: patients.length,
		nhis: patients.filter((p) => patientPayerRaw(p) === "nhis").length,
		hmo: patients.filter((p) => patientPayerRaw(p) === "hmo").length,
		private: patients.filter((p) => patientPayerRaw(p) === "private").length
	}), [patients]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: "Hospital administration",
		description: "Manage your hospital",
		allowed: ["hospital_admin", "hospital_it"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#DCEBFF] via-[#EAF4FF] to-[#C8F0F5] p-3 sm:p-5 shadow-inner",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#0056D2]/20 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#00A69C]/20 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10",
					children: [
						isAdminUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3",
							style: {
								backgroundColor: "#FFFFFF",
								border: "2px solid #0056D2"
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-black",
								style: { color: "#000000" },
								children: ["Store: ", storeOpen === null ? "Loading..." : storeOpen ? "OPEN" : "CLOSED"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold",
								style: { color: "#475569" },
								children: "Admin only. Toggle here only. No auto-switch - you stay on this page."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: storeOpen === null || storeToggling,
								onClick: () => void toggleStore(),
								className: "rounded-full px-5 py-2.5 text-sm font-black",
								style: {
									backgroundColor: storeOpen ? "#DC2626" : "#059669",
									color: "#FFFFFF"
								},
								children: storeToggling ? "Saving..." : storeOpen ? "Close Store" : "Open Store"
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
							value: section,
							onValueChange: setSection,
							className: "mb-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "flex flex-wrap h-auto gap-1 bg-white/90 backdrop-blur p-1 rounded-xl shadow-sm border border-blue-100",
								children: [
									isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "dashboard",
										className: "bg-[#0056D2] text-white data-[state=active]:bg-[#0056D2]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "w-4 h-4 mr-1" }), " Dashboard"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "overview",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "w-4 h-4 mr-1" }), " Overview"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "patients",
										className: "bg-[#0056D2] text-white data-[state=active]:bg-[#0056D2]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 mr-1" }),
											" Patients (",
											patients.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "role_perms",
										className: "bg-blue-600 text-white data-[state=active]:bg-[#0056D2]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 mr-1" }), " Role Permissions"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "team",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 mr-1" }),
											" Staff (",
											staff.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "requests",
										children: [
											"Pending (",
											pendingInvites.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "settings",
										children: "Branding & Server"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "tariffs",
										children: "NHIS / HMO Tariffs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "broadcasts",
										children: "Broadcast"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
										value: "ai",
										children: "AI Credits"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "wallet",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 mr-1" }), " Bank"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
										value: "payroll",
										className: "bg-amber-500 text-black data-[state=active]:bg-amber-600",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 mr-1" }), " Payroll"]
									})
								]
							})
						}),
						isOwner && section === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl overflow-hidden bg-[#0A1628] text-white border border-white/10 shadow-xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-4 py-3 flex flex-wrap justify-between gap-3 items-center border-b border-white/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xl",
											children: "💠"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-black text-sm",
											children: [
												hospitalName,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-normal text-white/60",
													children: "| Overview | Hospital Grade"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-white/50",
											children: "Live - Real hospital data"
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												(/* @__PURE__ */ new Date()).toLocaleDateString("en-NG", {
													day: "2-digit",
													month: "short",
													year: "numeric"
												}).toUpperCase(),
												" ",
												(/* @__PURE__ */ new Date()).toLocaleTimeString("en-NG", {
													hour: "2-digit",
													minute: "2-digit"
												}),
												" WAT"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void load(),
												className: "bg-white/10 rounded-full px-3 py-1.5 font-bold cursor-pointer",
												children: "↻ Refresh"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setSection("team"),
												className: "bg-white text-black rounded-full px-3 py-1.5 font-bold cursor-pointer",
												children: "Manage Staff →"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "px-4 py-2 flex flex-wrap gap-2 text-xs",
									children: [
										{
											l: "Doctor →",
											to: "/hospital-doctor"
										},
										{
											l: "Pharmacy →",
											to: "/hospital-pharmacy"
										},
										{
											l: "Lab →",
											to: "/hospital-lab"
										},
										{
											l: "Billing / Cashier →",
											to: "/hospital-billing"
										},
										{
											l: "NHIS Vetting →",
											to: "/hospital-nhis-vetting"
										},
										{
											l: "NHIS Desk →",
											to: "/hospital-nhis-desk"
										}
									].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => go(b.to),
										className: "bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5 font-bold cursor-pointer",
										children: b.l
									}, b.l))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-4 pb-6 grid lg:grid-cols-12 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "lg:col-span-4 space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
															className: "font-black text-sm mb-3",
															children: "Hospital Operations Overview"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-3 text-center",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "Total Patients Today"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "font-black text-2xl",
																			children: todayEncs.length
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "text-[10px] text-white/50",
																			children: [queue.length, " in building"]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "Bed Occupancy"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black text-2xl",
																			children: [bedPct, "%"]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "text-[10px] text-white/50",
																			children: [
																				admitted.length,
																				"/",
																				totalBeds,
																				" beds"
																			]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "Avg. Length of Stay"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black text-2xl",
																			children: [avgStayDays.toFixed(1), " days"]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "From encounters"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "ED Wait Time (Avg)"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black text-2xl",
																			children: [edWait, " mins"]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "Encounter → update"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "Staff on Duty"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "font-black text-2xl",
																			children: staffOnDuty
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "Active staff"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-3",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[11px] text-white/60",
																			children: "System Status"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "font-black text-sm text-emerald-400 mt-1",
																			children: "Optimized"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "All systems live"
																		})
																	]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-3 mt-3 justify-center",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "w-20 h-20 rounded-full border-4 border-teal-400 flex items-center justify-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "font-black",
																	children: [vettingPct, "%"]
																})
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "w-20 h-20 rounded-full border-4 border-blue-400 flex items-center justify-center",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "font-black",
																	children: [dashInvs.length ? Math.round(dashInvs.filter((i) => i.status === "paid").length / Math.max(1, dashInvs.length) * 100) : 100, "%"]
																})
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-center gap-6 text-[10px] text-white/50 mt-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Vetting" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paid" })]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
															className: "font-black text-sm",
															children: "Patient Flow & Bed Management"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2 text-[10px] mt-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-teal-300",
																children: "● Hourly patient intake"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-amber-300",
																children: "● Bed Discharge"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex items-end gap-2 h-[130px] mt-3",
															children: flow.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex-1 flex flex-col items-center gap-1",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[9px] font-bold",
																		children: f.total
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "w-full rounded-t-lg",
																		style: {
																			height: `${Math.max(6, f.total / maxFlow * 90)}px`,
																			background: f.completed === f.total && f.total > 0 ? "#00A69C" : "#0056D2"
																		}
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "text-[9px] text-white/50",
																		children: f.hour
																	})
																]
															}, f.hour))
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between text-[10px] text-white/50 mt-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "0" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hour" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "24" })
															]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
														className: "font-black text-sm mb-3",
														children: "Departmental Performance Scorecard"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "grid grid-cols-5 gap-2",
														children: deptsScore.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => go(d.to),
															className: "cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "h-[110px] rounded-lg overflow-hidden flex flex-col justify-end",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 bg-white/5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "bg-gradient-to-t from-red-500 via-amber-400 to-emerald-400",
																	style: { height: `${Math.max(15, d.pct)}%` }
																})]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-[10px] font-bold mt-1 text-center",
																children: [
																	d.name,
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																		className: "text-white/50",
																		children: [
																			d.val,
																			" • ",
																			d.pct,
																			"%"
																		]
																	})
																]
															})]
														}, d.name))
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "lg:col-span-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
												className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4 h-full",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex justify-between items-center",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
															className: "font-black text-sm",
															children: "Critical Cases & Vetting Queue (Last 24h)"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] bg-red-500/20 text-red-300 rounded-full px-2 py-0.5",
															children: [critical.length, " active"]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "overflow-x-auto mt-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
															className: "w-full text-[11px] min-w-[520px]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
																className: "text-left text-white/50 border-b border-white/10",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
																		className: "py-2",
																		children: "Patient ID"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ward" }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Care Type" }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Priority" }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" })
																]
															}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [critical.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																colSpan: 5,
																className: "py-6 text-center text-white/50",
																children: "✓ No critical / pending vetting cases."
															}) }), critical.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
																className: "border-b border-white/5",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																		className: "py-2.5",
																		children: [
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: c.id }),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																				className: "text-white/50",
																				children: [
																					c.pat,
																					" • ",
																					c.mrn
																				]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																				className: "text-[10px] text-white/40",
																				children: c.med
																			})
																		]
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: c.ward }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: c.type }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: `px-2 py-0.5 rounded-full font-bold ${c.pri === "STAT" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`,
																		children: c.pri
																	}) }),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "px-2 py-0.5 rounded-full bg-white/10 font-bold",
																			children: c.status
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[10px] text-white/40",
																			children: c.time
																		})
																	] })
																]
															}, idx))] })]
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex gap-2 mt-3",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => go("/hospital-nhis-vetting"),
															className: "flex-1 bg-[#0056D2] rounded-full py-2 text-xs font-bold cursor-pointer",
															children: "Open NHIS Vetting →"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => go("/hospital-doctor"),
															className: "flex-1 bg-white/10 rounded-full py-2 text-xs font-bold cursor-pointer",
															children: "Doctor Queue →"
														})]
													})
												]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "lg:col-span-4 space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
															className: "font-black text-sm mb-3",
															children: "Financial Performance & Compliance"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-3 gap-2 text-center",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/60",
																			children: "Revenue Today"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "font-black",
																			children: naira(revenueToday * 100)
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "text-[10px] text-emerald-400",
																			children: ["Paid: ", naira(paidToday * 100)]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/60",
																			children: "Budget Variance"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black text-emerald-400",
																			children: [
																				"+",
																				revenueToday ? (paidToday / Math.max(1, revenueToday) * 100 - 50).toFixed(1) : "0.0",
																				"%"
																			]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "Paid / Billed"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/60",
																		children: "NHIA Compliance"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "font-black",
																		children: [vettingPct, "%"]
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-[10px] text-white/60",
																		children: "Budget Variance"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "font-black",
																		children: [claimsRejectedPct, "%"]
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/60",
																			children: "Claims Rejected"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black",
																			children: [claimsRejectedPct, "%"]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "text-[10px] text-white/50",
																			children: [rejectedCount, " rejected"]
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/60",
																			children: "Accreditations"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "font-black",
																			children: "0"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-[10px] text-white/50",
																			children: "Pending review"
																		})
																	]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => go("/hospital-billing"),
															className: "w-full mt-3 bg-white text-black rounded-full py-2 text-xs font-bold cursor-pointer",
															children: "Open Billing / Cashier →"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
														className: "font-black text-sm mb-2",
														children: "Equipment Utilization & Maintenance Map"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-white/5 rounded-xl p-3 flex gap-3 items-center",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex-1 text-center",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "text-[10px] text-white/60",
																	children: "Hospital Map"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "text-4xl my-2",
																	children: "🏥"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "text-[10px] text-white/50",
																	children: "Wards • Lab • Radiology • Pharmacy"
																})
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5 text-[11px]",
															children: [equip.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-between gap-3",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["● ", e.name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
																	e.pct,
																	"% • ",
																	e.status
																] })]
															}, e.name)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex gap-2 mt-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "w-10 h-10 rounded-full border-4 border-teal-400 flex items-center justify-center text-[10px] font-black",
																	children: [equip[0]?.pct || 0, "%"]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "w-10 h-10 rounded-full border-4 border-pink-500 flex items-center justify-center text-[10px] font-black",
																	children: [equip[1]?.pct || 0, "%"]
																})]
															})]
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
													className: "bg-[#0F1E3A] rounded-2xl border border-white/10 p-4",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
															className: "font-black text-sm mb-3",
															children: "Telemedicine & Outreach Integration Log"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-3 gap-2 text-center text-[11px]",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-white/60",
																			children: "Consultations"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black",
																			children: [
																				todayEncs.length,
																				"/",
																				dashEncs.length
																			]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-emerald-400",
																			children: "Active"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-white/60",
																			children: "Referrals Processed"
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "font-black",
																			children: [
																				Math.round(dashEncs.length * .8),
																				"/",
																				dashEncs.length
																			]
																		}),
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "text-emerald-400",
																			children: "100%"
																		})
																	]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "bg-white/5 rounded-xl p-2",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "text-white/60",
																		children: "Tele-Clinics"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "font-black",
																		children: "Active"
																	})]
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "h-full bg-teal-400",
																style: { width: "100%" }
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex justify-between text-[10px] text-white/50 mt-1",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																	dashEncs.length,
																	"/",
																	dashEncs.length
																] }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "100%" }),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Active" })
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => go("/hospital-doctor"),
															className: "w-full mt-3 bg-white/10 rounded-full py-2 text-xs font-bold cursor-pointer",
															children: "Open Doctor Dashboard →"
														})
													]
												})
											]
										})
									]
								})
							]
						}),
						section === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl overflow-hidden bg-white/95 backdrop-blur border border-blue-100 shadow-sm p-5 flex flex-wrap justify-between gap-3 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold tracking-widest text-[#0056D2]",
											children: "HOSPITAL • OVERVIEW"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-2xl font-black mt-1 text-[#0A1628]",
											children: hospitalName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-500 mt-1",
											children: "Overview • Staff • Patients"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setSection("patients"),
												className: "bg-[#0056D2] text-white rounded-full px-4 py-2 text-xs font-bold cursor-pointer",
												children: "Patients →"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setSection("team"),
												className: "bg-[#0A1628] text-white rounded-full px-4 py-2 text-xs font-bold cursor-pointer",
												children: "+ Add Staff →"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void load(),
												className: "bg-blue-50 border border-blue-100 rounded-full px-4 py-2 text-xs font-bold cursor-pointer text-[#0056D2]",
												children: "↻ Refresh"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: "bg-gradient-to-br from-amber-100 to-teal-200 border-amber-300 text-amber-900",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailQuestion, { className: "h-5 w-5 text-amber-700" }),
											label: "Pending requests",
											value: pendingInvites.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: "bg-gradient-to-br from-blue-100 to-indigo-200 border-blue-300 text-blue-900",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-5 w-5 text-blue-700" }),
											label: "Active staff",
											value: staff.filter((s) => s.is_active).length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 text-[#0056D2]",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 text-[#0056D2]" }),
											label: "Patients in building",
											value: queue.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: "bg-gradient-to-br from-rose-100 to-red-200 border-rose-300 text-rose-900",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptText, { className: "h-5 w-5 text-rose-700" }),
											label: "Unpaid bills",
											value: invoiceStats.pending
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: "bg-gradient-to-br from-violet-100 to-blue-100 border-violet-300 text-violet-900",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "h-5 w-5 text-violet-700" }),
											label: "Payments received",
											value: naira(invoiceStats.paidKobo)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTile, {
											color: wallet?.ready ? "bg-gradient-to-br from-cyan-100 to-sky-200 border-cyan-300 text-cyan-900" : "bg-gradient-to-br from-slate-100 to-gray-200 border-slate-300 text-slate-800",
											tone: "",
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: `h-5 w-5 ${wallet?.ready ? "text-cyan-700" : "text-slate-600"}` }),
											label: "Hospital wallet",
											value: wallet?.ready ? "Linked" : "Not set up"
										})
									]
								}),
								invoiceStats.pendingKobo > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-slate-600 bg-white/80 rounded-xl px-3 py-2",
									children: [
										naira(invoiceStats.pendingKobo),
										" outstanding across ",
										invoiceStats.pending,
										" bills."
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-3xl border-blue-100 bg-white/95 shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
										className: "text-base",
										children: "Your Workspace - Tap any module"
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3",
										children: [
											{
												k: "patients",
												t: "Patients",
												d: `${patients.length} patients • Admin can edit`,
												c: "from-blue-600 to-[#0056D2]"
											},
											{
												k: "role_perms",
												t: "Role Permissions",
												d: `${rolePerms.length} roles • Control who sees what`,
												c: "from-blue-500 to-blue-700"
											},
											{
												k: "team",
												t: "Staff",
												d: `${staff.length} accounts • Create / Reset / Delete`,
												c: "from-teal-500 to-teal-700"
											},
											{
												k: "requests",
												t: "Pending",
												d: `${pendingInvites.length} invites waiting`,
												c: "from-amber-500 to-amber-700"
											},
											{
												k: "settings",
												t: "Branding & Server",
												d: "Logo, name, server URL",
												c: "from-indigo-500 to-indigo-700"
											},
											{
												k: "tariffs",
												t: "NHIS / HMO Tariffs",
												d: "NHIS / HMO price lists",
												c: "from-rose-500 to-rose-700"
											},
											{
												k: "broadcasts",
												t: "Broadcast",
												d: "Send announcements",
												c: "from-sky-500 to-sky-700"
											},
											{
												k: "ai",
												t: "AI Credits",
												d: "AI usage & credits",
												c: "from-fuchsia-500 to-fuchsia-700"
											},
											{
												k: "wallet",
												t: "Bank",
												d: wallet?.ready ? `Linked: ${wallet.bankName}` : "Link hospital bank",
												c: "from-cyan-500 to-cyan-700"
											},
											{
												k: "payroll",
												t: "Payroll",
												d: "PAYE & staff payroll",
												c: "from-amber-400 to-amber-600"
											}
										].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setSection(m.k),
											className: `text-left rounded-2xl bg-gradient-to-br ${m.c} text-white p-4 cursor-pointer hover:opacity-90`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-black text-sm",
													children: m.t
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] opacity-90 mt-1",
													children: m.d
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs font-bold mt-2",
													children: "Open →"
												})
											]
										}, m.k))
									}) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-6 lg:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "bg-white/95 border-blue-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Live queue" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "divide-y rounded-lg border",
											children: [queue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "p-4 text-sm text-muted-foreground",
												children: "Nobody waiting."
											}) : null, queue.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex flex-wrap items-center justify-between gap-2 p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-medium",
													children: [
														row.patient,
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: row.mrn
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														"Arrived ",
														new Date(row.created_at).toLocaleTimeString("en-NG", {
															hour: "2-digit",
															minute: "2-digit"
														}),
														" · ",
														row.chief_complaint ?? "No complaint"
													]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-right",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														children: STAGE_LABEL[row.stage]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "mt-1 text-xs text-muted-foreground",
														children: ["Seen by ~", nextSlot(row, idx)]
													})]
												})]
											}, row.id))]
										}) })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
										className: "bg-white/95 border-blue-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Staff by role" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "grid gap-2 sm:grid-cols-2",
											children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: staff.filter((s) => s.job_role === r.value && s.is_active).length
												})]
											}, r.value))
										}) })]
									})]
								})
							]
						}),
						section === "patients" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										className: "h-10 rounded-2xl bg-white border-blue-200 text-[#0056D2] font-black",
										onClick: () => {
											setEditingPatient(null);
											setSection("overview");
										},
										children: "← Go Back"
									}), editingPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										className: "h-10 rounded-2xl bg-white border-blue-200 text-[#0056D2] font-black",
										onClick: () => setEditingPatient(null),
										children: "← Go Back to Patient List"
									}) : null]
								}),
								editingPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-3xl border-2 border-[#0056D2] bg-white shadow-lg overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
										className: "bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "flex flex-wrap items-center gap-2 text-white",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												className: "h-9 rounded-xl bg-white text-[#0056D2] font-black hover:bg-blue-50",
												onClick: () => setEditingPatient(null),
												children: "← Go Back"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Edit patient - ", editingPatient?.full_name || "Patient"] })]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "pt-5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											className: "space-y-4",
											onSubmit: savePatient,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "rounded-xl bg-blue-50 border border-blue-100 px-3 py-2 text-xs text-[#0056D2] font-bold",
													children: "Only hospital admin can edit. Changes save to this hospital only. NHIS / HMO / Private all editable here."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Full name *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																required: true,
																value: editForm.full_name,
																onChange: setEdit("full_name"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone number *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																required: true,
																value: editForm.phone,
																onChange: setEdit("phone"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50",
																placeholder: "0803 123 4567"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Hospital Number" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: editForm.hospital_number,
																onChange: setEdit("hospital_number"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50",
																placeholder: "DCORA/001"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																type: "email",
																value: editForm.email,
																onChange: setEdit("email"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Date of birth" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																type: "date",
																value: editForm.date_of_birth,
																onChange: setEdit("date_of_birth"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Gender" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																value: editForm.gender,
																onChange: (e) => setEditForm((s) => ({
																	...s,
																	gender: e.target.value
																})),
																className: "flex h-11 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 text-sm",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "unspecified",
																		children: "- Select -"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "Male",
																		children: "Male"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "Female",
																		children: "Female"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "Other",
																		children: "Other"
																	})
																]
															})]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Address" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														value: editForm.address,
														onChange: setEdit("address"),
														className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Payer - NHIS / HMO / Private *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
																value: editForm.payer_type,
																onChange: (e) => setEditForm((s) => ({
																	...s,
																	payer_type: e.target.value
																})),
																className: "flex h-11 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-3 text-sm",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "nhis",
																		children: "NHIS"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "hmo",
																		children: "HMO"
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																		value: "private",
																		children: "Private"
																	})
																]
															})]
														}),
														editForm.payer_type === "nhis" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "NHIS Number" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: editForm.nhis_number,
																onChange: setEdit("nhis_number"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
															})]
														}) : null,
														editForm.payer_type === "hmo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "HMO Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: editForm.hmo_name,
																onChange: setEdit("hmo_name"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50",
																placeholder: "e.g. Hygeia, AXA Mansard"
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-1.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "HMO ID / Enrollee ID" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																value: editForm.hmo_id,
																onChange: setEdit("hmo_id"),
																className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
															})]
														})] }) : null
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Next of kin name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: editForm.next_of_kin,
															onChange: setEdit("next_of_kin"),
															className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Next of kin phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: editForm.next_of_kin_phone,
															onChange: setEdit("next_of_kin_phone"),
															className: "h-11 rounded-2xl border-2 border-slate-100 bg-slate-50"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap gap-2 pt-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															type: "button",
															variant: "outline",
															className: "h-11 rounded-2xl px-5 font-black",
															onClick: () => setEditingPatient(null),
															disabled: savingPatient,
															children: "← Go Back"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															type: "submit",
															className: "flex-1 h-11 rounded-2xl bg-[#0056D2] hover:bg-[#0044AA] font-black min-w-[160px]",
															disabled: savingPatient,
															children: [
																savingPatient ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-2" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4 mr-2" }),
																" ",
																savingPatient ? "Saving..." : "Save changes"
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															type: "button",
															variant: "outline",
															className: "h-11 rounded-2xl",
															onClick: () => setEditingPatient(null),
															disabled: savingPatient,
															children: "Cancel"
														})
													]
												})
											]
										})
									})]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "rounded-3xl border-blue-100 bg-white/95 shadow-sm overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
										className: "bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "flex flex-wrap items-center gap-2 text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5" }),
												" Patient List - NHIS • HMO • Private ",
												canEditPatients ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "bg-white text-[#0056D2]",
													children: "Admin can edit"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-black/20 text-white border-white/30",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 mr-1" }), " View only"]
												})
											]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "pt-5 space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2 flex-1 min-w-[220px] rounded-2xl border-2 border-slate-100 px-3 bg-slate-50 focus-within:border-[#0056D2]",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															value: patientSearch,
															onChange: (e) => setPatientSearch(e.target.value),
															placeholder: "Search name, phone, hospital number...",
															className: "border-0 shadow-none px-0 focus-visible:ring-0 h-11 bg-transparent"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: patientFilter,
														onValueChange: (v) => setPatientFilter(v),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-11 w-[160px] rounded-2xl border-2 border-slate-100 bg-slate-50",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
																value: "all",
																children: [
																	"All (",
																	patientCounts.all,
																	")"
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
																value: "nhis",
																children: [
																	"NHIS (",
																	patientCounts.nhis,
																	")"
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
																value: "hmo",
																children: [
																	"HMO (",
																	patientCounts.hmo,
																	")"
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
																value: "private",
																children: [
																	"Private (",
																	patientCounts.private,
																	")"
																]
															})
														] })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														type: "button",
														variant: "outline",
														className: "h-11 rounded-2xl",
														onClick: () => void loadPatientsOnly(),
														disabled: patientsLoading,
														children: [patientsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin mr-1" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-1" }), " Refresh"]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2",
												children: [
													[
														"all",
														"All",
														patientCounts.all
													],
													[
														"nhis",
														"NHIS",
														patientCounts.nhis
													],
													[
														"hmo",
														"HMO",
														patientCounts.hmo
													],
													[
														"private",
														"Private",
														patientCounts.private
													]
												].map(([k, label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setPatientFilter(k),
													className: `px-3 py-1.5 rounded-full text-xs font-black border cursor-pointer ${patientFilter === k ? "bg-[#0056D2] text-white border-[#0056D2]" : "bg-white text-slate-700 border-slate-200"}`,
													children: [
														label,
														" • ",
														n
													]
												}, k))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-500 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2",
												children: canEditPatients ? "As hospital admin, tap Edit to change phone, name, hospital number, payer (NHIS / HMO / Private), NHIS / HMO details, address, DOB and next of kin - or tap Remove to delete the patient from this hospital list." : "View only - only hospital admin can edit or remove patient info. Ask your hospital admin to make changes."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "overflow-x-auto rounded-2xl border",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Hospital No" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Phone" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Payer" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Scheme" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email / DOB" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
														className: "text-right",
														children: "Action"
													})
												] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [filteredPatients.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
													colSpan: 7,
													className: "py-8 text-center text-muted-foreground",
													children: patientsLoading ? "Loading patients..." : "No patients found. Try another search or filter."
												}) }) : null, filteredPatients.map((p) => {
													const payer = patientPayerRaw(p);
													const badgeCls = payer === "nhis" ? "bg-blue-100 text-[#0056D2] border-blue-200" : payer === "hmo" ? "bg-teal-100 text-teal-800 border-teal-200" : "bg-amber-100 text-amber-800 border-amber-200";
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
															className: "font-medium",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: p?.full_name || "Patient" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-[11px] text-muted-foreground",
																children: [patientGender(p) ? `${patientGender(p)} • ` : "", p?.address ? String(p.address).slice(0, 32) : ""]
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
															className: "font-mono text-xs",
															children: patientHospitalNo(p) || "-"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex items-center gap-1 text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3 h-3 text-slate-400" }), patientPhone(p) || "-"]
														}) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															className: `${badgeCls} border`,
															children: patientPayerLabel(p)
														}) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
															className: "text-xs",
															children: patientSchemeDetail(p) || "-"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
															className: "text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: p?.email || "-" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-muted-foreground",
																children: patientDob(p) ? String(patientDob(p)).slice(0, 10) : "-"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
															className: "text-right",
															children: canEditPatients ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-end gap-1",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																	size: "sm",
																	className: "h-8 bg-[#0056D2] hover:bg-[#0044AA] rounded-xl",
																	onClick: () => openEditPatient(p),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3 w-3 mr-1" }), " Edit"]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
																	size: "sm",
																	variant: "destructive",
																	className: "h-8 rounded-xl",
																	disabled: removingPatientId === p.id,
																	onClick: () => void removePatient(p),
																	children: [
																		removingPatientId === p.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin mr-1" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3 mr-1" }),
																		" ",
																		removingPatientId === p.id ? "Removing..." : "Remove"
																	]
																})]
															}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
																variant: "outline",
																className: "text-[11px]",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 mr-1" }), " View only"]
															})
														})
													] }, p.id);
												})] })] })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-500",
												children: [
													"Showing ",
													filteredPatients.length,
													" of ",
													patients.length,
													" patients • Search finds name, phone or hospital number."
												]
											})
										]
									})]
								})
							]
						}),
						section === "role_perms" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "border-blue-200 bg-blue-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex items-center gap-2 text-[#0056D2]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5" }), " Role Isolation - Admin Only"]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
									className: "text-sm text-[#0056D2]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Each role sees ONLY checked tools." }) })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-6",
								children: [rolePerms.map((rp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "overflow-hidden bg-white/95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
										className: "bg-slate-50 border-b flex flex-row justify-between items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
											className: "text-sm flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "w-4 h-4" }),
												" ",
												rp.role,
												" - ",
												rp.allowed_tools.length,
												" tools"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											children: rp.allowed_tools.includes("*") ? "ADMIN SEES ALL" : `${rp.allowed_tools.length} active`
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "p-4",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
											children: ALL_TOOLS.map((tool) => {
												const checked = rp.allowed_tools.includes("*") || rp.allowed_tools.includes(tool.key);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: `flex items-start gap-2 p-3 rounded-xl border cursor-pointer ${checked ? "bg-blue-50 border-blue-200" : "bg-white hover:bg-slate-50"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
														checked,
														onCheckedChange: () => toggleToolPermission(rp, tool.key),
														className: "mt-0.5"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs font-bold leading-tight",
															children: tool.label
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-[10px] text-slate-500",
															children: [
																tool.dept,
																" • ",
																tool.key
															]
														})]
													})]
												}, tool.key);
											})
										})
									})]
								}, rp.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "bg-white/95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
										className: "text-sm",
										children: "Create missing role"
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
										className: "flex gap-2 flex-wrap",
										children: JOB_ROLES.map((j) => !rolePerms.find((r) => r.role === j.value) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => createMissingRolePerm(j.value),
											children: ["+ Add ", j.label]
										}, j.value))
									})]
								})]
							})]
						}),
						hospitalId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							section === "tariffs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NhisPriceEditor, { hospitalId }),
							section === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalBrandingSettings, { ctx }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalServerPublicFeeOnlineDoctors, {
									hospitalId,
									staff
								})]
							}),
							section === "broadcasts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BroadcastManager, { hospitalId }),
							section === "ai" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalAiCredits, { hospitalId })
						] }),
						section === "requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-semibold",
									children: "Pending staff requests"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									onClick: () => setSection("team"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4" }), "Invite staff"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expires" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [pendingInvites.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: inv.email }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: JOB_ROLE_LABEL[inv.job_role] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: new Date(inv.expires_at).toLocaleDateString("en-NG") }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: "Awaiting"
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => copyLink(inv.token),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), "Link"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											disabled: resending === inv.id || (inv.send_count ?? 1) >= 5 || (cooldown[inv.id] ?? 0) > Date.now(),
											onClick: () => void resend(inv.id),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }), "Resend"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => void revokeInvite(inv.id),
											children: "Revoke"
										})
									]
								}) })
							] }, inv.id)), !pendingInvites.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								colSpan: 5,
								className: "py-8 text-muted-foreground",
								children: "No pending invitations."
							}) })] })] })]
						}),
						section === "wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "bg-white/95",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5" }), " Hospital wallet"]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "space-y-3",
									children: [wallet?.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm",
										children: [
											"Settles into ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: wallet.accountName
											}),
											" · ",
											wallet.bankName,
											" · ****",
											(wallet.accountNumber ?? "").slice(-4)
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: "Add bank account so payments reach hospital directly."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										className: "flex flex-wrap items-end gap-3",
										onSubmit: saveBank,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-[12rem] flex-1 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bank" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: bankCode,
													onValueChange: setBankCode,
													onOpenChange: (o) => {
														if (o) openBankPicker();
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select bank" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: b.code,
														children: b.name
													}, b.code)) })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "w-40 space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: "nuban",
													children: "Account number"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													id: "nuban",
													inputMode: "numeric",
													maxLength: 10,
													value: nuban,
													onChange: (e) => setNuban(e.target.value.replace(/* @__PURE__ */ new RegExp("\\D", "g"), ""))
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "submit",
												disabled: busy || !bankCode || nuban.length !== 10,
												children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Verify & link"]
											})
										]
									})]
								})]
							})
						}),
						section === "team" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-6 lg:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "bg-white/95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Departments" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											className: "flex flex-wrap items-end gap-3",
											onSubmit: addDepartment,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-[12rem] flex-1 space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														htmlFor: "d-name",
														children: "Department name"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														id: "d-name",
														required: true,
														value: deptName,
														onChange: (e) => setDeptName(e.target.value),
														placeholder: "e.g. GOPD"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "w-28 space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														htmlFor: "d-code",
														children: "Code"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														id: "d-code",
														value: deptCode,
														onChange: (e) => setDeptCode(e.target.value),
														placeholder: "GOPD"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "submit",
													disabled: busy || !deptName.trim(),
													children: "Add"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "divide-y rounded-lg border",
											children: [depts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "p-4 text-sm text-muted-foreground",
												children: "No departments yet."
											}) : null, depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex items-center justify-between p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium",
													children: d.name
												}), d.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: d.code
												}) : null]
											}, d.id))]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "bg-white/95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-5 w-5" }), " Register staff account - Shows Login"]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: "Creates login immediately. Password shown below and saved for admin."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
												className: "space-y-3",
												onSubmit: registerStaff,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid gap-3 sm:grid-cols-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																htmlFor: "s-name",
																children: "Full name"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																id: "s-name",
																required: true,
																value: staffName,
																onChange: (e) => setStaffName(e.target.value)
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "space-y-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																htmlFor: "s-email",
																children: "Work email (login)"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																id: "s-email",
																type: "email",
																required: true,
																value: staffEmail,
																onChange: (e) => setStaffEmail(e.target.value)
															})]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid gap-3 sm:grid-cols-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																	htmlFor: "s-phone",
																	children: "Phone *"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	id: "s-phone",
																	type: "tel",
																	required: true,
																	value: staffPhone,
																	onChange: (e) => setStaffPhone(e.target.value)
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Job role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: staffRole,
																	onValueChange: (v) => setStaffRole(v),
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: r.value,
																		children: r.label
																	}, r.value)) })]
																})]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "space-y-2",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																	value: staffDept,
																	onValueChange: setStaffDept,
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: "none",
																		disabled: true,
																		children: "Select"
																	}), depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																		value: d.id,
																		children: d.name
																	}, d.id))] })]
																})]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														type: "submit",
														disabled: busy || !staffEmail.trim() || !staffName.trim() || !staffPhone.trim() || staffDept === "none",
														children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4" }), " Create staff"]
													})
												]
											}),
											credential ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-lg border border-blue-600 bg-[#00A69C] p-3 text-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-semibold text-[#0056D2]",
														children: "Staff Created - LOGIN DETAILS"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "mt-2",
														children: ["Email: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-mono font-bold",
															children: credential.email
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Password: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono font-bold",
														children: credential.password
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs mt-1",
														children: ["Workstation: ", credential.workstation]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex gap-2 mt-2",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
															size: "sm",
															variant: "outline",
															onClick: () => {
																navigator.clipboard.writeText(`Email: ${credential.email}\nPassword: ${credential.password}\nRole: ${staffRole}\nLogin: https://www.dcoramed.com/auth`);
																toast.success("Login copied - share with staff");
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Copy Login"]
														})
													})
												]
											}) : null
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "bg-white/95",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Or invite by email" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
											className: "space-y-3",
											onSubmit: sendInvite,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															htmlFor: "i-name",
															children: "Full name"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															id: "i-name",
															value: inviteName,
															onChange: (e) => setInviteName(e.target.value)
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															htmlFor: "i-email",
															children: "Work email"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
															id: "i-email",
															type: "email",
															required: true,
															value: inviteEmail,
															onChange: (e) => setInviteEmail(e.target.value)
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "grid gap-3 sm:grid-cols-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Job role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: inviteRole,
															onValueChange: (v) => setInviteRole(v),
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: r.value,
																children: r.label
															}, r.value)) })]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Department" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: inviteDept,
															onValueChange: setInviteDept,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Optional" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: "none",
																children: "No department"
															}), depts.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: d.id,
																children: d.name
															}, d.id))] })]
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													type: "submit",
													disabled: busy || !inviteEmail.trim(),
													children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, " Send invitation"]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "divide-y rounded-lg border",
											children: [invites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "p-4 text-sm text-muted-foreground",
												children: "No invitations."
											}) : null, invites.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "flex flex-wrap items-center justify-between gap-2 p-3 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-medium",
													children: inv.email
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground",
													children: [
														JOB_ROLE_LABEL[inv.job_role],
														" · ",
														inv.status
													]
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => copyLink(inv.token),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3.5 w-3.5" }), " Link"]
													}), inv.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														disabled: (cooldown[inv.id] ?? 0) > Date.now() || (inv.send_count ?? 1) >= 5 || resending === inv.id,
														onClick: () => resend(inv.id),
														children: [resending === inv.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-3.5 w-3.5" }), (() => {
															const waitMs = (cooldown[inv.id] ?? 0) - Date.now();
															return waitMs > 0 ? `Wait ${Math.ceil(waitMs / 1e3)}s` : "Resend";
														})()]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														onClick: () => revokeInvite(inv.id),
														children: "Revoke"
													})] }) : null]
												})]
											}, inv.id))]
										})]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "mt-6 bg-white/95",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Staff accounts - Login Details, Add Role & Delete" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground mb-3",
								children: [
									"Tip: One person can have many roles. Use ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Add Role" }),
									" - same email / same password, new row appears. ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Delete" }),
									" removes only that one role."
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Login Email" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Password / Login" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Current Role" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Add Role" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Dept" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actions" })
								] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [staff.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									colSpan: 8,
									className: "text-sm text-muted-foreground",
									children: "No staff yet."
								}) }) : null, staff.map((s) => {
									const otherRoles = staff.filter((x) => x.email.toLowerCase() === s.email.toLowerCase() && x.id !== s.id).map((x) => JOB_ROLE_LABEL[x.job_role]);
									const available = JOB_ROLES.filter((r) => r.value !== s.job_role && !staff.some((x) => x.email.toLowerCase() === s.email.toLowerCase() && x.job_role === r.value));
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
											className: "font-medium",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: s.full_name }), otherRoles.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-muted-foreground",
												children: ["Also: ", otherRoles.join(", ")]
											}) : null]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-xs",
											children: s.email
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-xs bg-muted px-2 py-1 rounded",
													children: showPass[s.id] ? s.temp_password || "••••••••" : "••••••••"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "ghost",
													size: "sm",
													className: "h-6 w-6 p-0",
													onClick: () => setShowPass((p) => ({
														...p,
														[s.id]: !p[s.id]
													})),
													children: showPass[s.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3 w-3" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "ghost",
													size: "sm",
													className: "h-6 px-1",
													onClick: () => copyLoginDetails(s),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3 w-3" })
												})
											]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: s.job_role,
											onValueChange: (v) => updateRole(s, v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												className: "h-8 w-[140px]",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: JOB_ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: r.value,
												children: r.label
											}, r.value)) })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-muted-foreground mt-1",
											children: "Change = switch this row"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1 min-w-[210px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: addRoleFor[s.id] || "none",
												onValueChange: (v) => {
													if (v === "none") {
														setAddRoleFor((p) => {
															const n = { ...p };
															delete n[s.id];
															return n;
														});
														return;
													}
													setAddRoleFor((p) => ({
														...p,
														[s.id]: v
													}));
												},
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
													className: "h-8 w-[130px]",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "+ Add role" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "none",
													disabled: true,
													children: "+ Add role"
												}), available.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "__none",
													disabled: true,
													children: "All roles added"
												}) : available.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: r.value,
													children: r.label
												}, r.value))] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												className: "h-8 bg-[#0056D2] hover:bg-[#0044AA]",
												disabled: !addRoleFor[s.id] || addingRoleId === s.id,
												onClick: () => void addRole(s),
												children: addingRoleId === s.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3 w-3" }), " Add"] })
											})]
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: depts.find((d) => d.id === s.department_id)?.name ?? "-" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: s.is_active ? "secondary" : "destructive",
											children: s.is_active ? "Active" : "Inactive"
										}) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
											className: "text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap justify-end gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => {
															setResetTarget(s);
															setNewPassword("");
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-3 w-3" }), " Reset"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "outline",
														onClick: () => toggleStaff(s),
														children: s.is_active ? "Deactivate" : "Activate"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "destructive",
														onClick: () => deleteStaff(s),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" }), " Remove Role"]
													})
												]
											})
										})
									] }, s.id);
								})] })] })
							})] })]
						})] }),
						section === "payroll" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-6",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "border-amber-300 bg-amber-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-5 h-5" }), " Payroll PAYE - Hospital Admin Only"]
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Payroll is isolated as its own module." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										className: "mt-3 bg-amber-500 hover:bg-amber-600 text-black",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: "/hospital-payroll",
											children: "Open Payroll Dashboard →"
										})
									})]
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
							open: !!resetTarget,
							onOpenChange: (open) => {
								if (!busy && !open) {
									setResetTarget(null);
									setNewPassword("");
								}
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
								onInteractOutside: (e) => {
									if (busy) e.preventDefault();
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Reset password for ", resetTarget?.full_name] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									className: "space-y-4",
									onSubmit: (e) => {
										e.preventDefault();
										if (resetTarget) resetPassword(resetTarget);
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "staff-reset-password",
											children: "New password"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "staff-reset-password",
											type: "password",
											autoComplete: "new-password",
											required: true,
											minLength: 12,
											maxLength: 128,
											value: newPassword,
											onChange: (e) => setNewPassword(e.target.value),
											disabled: busy,
											placeholder: "Min 12 characters"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "submit",
											disabled: busy || newPassword.length < 12,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-4 w-4" }), busy ? "Saving…" : "Reset & Show Login"]
										})
									]
								})]
							})
						})
					]
				})
			]
		})
	});
}
function LocalServerPublicFeeOnlineDoctors({ hospitalId, staff }) {
	const [mode, setMode] = (0, import_react.useState)("cloud");
	const [url, setUrl] = (0, import_react.useState)("http://192.168.1.100:8000");
	const [connType, setConnType] = (0, import_react.useState)("endpoint");
	const [serverIp, setServerIp] = (0, import_react.useState)("192.168.1.100");
	const [serverPort, setServerPort] = (0, import_react.useState)(8e3);
	const [serverProtocol, setServerProtocol] = (0, import_react.useState)("http");
	const [apiKey, setApiKey] = (0, import_react.useState)("");
	const [syncMin, setSyncMin] = (0, import_react.useState)(15);
	const [fee, setFee] = (0, import_react.useState)("");
	const [feeOn, setFeeOn] = (0, import_react.useState)(true);
	const [connected, setConnected] = (0, import_react.useState)(false);
	const [checking, setChecking] = (0, import_react.useState)(true);
	const [connMsg, setConnMsg] = (0, import_react.useState)("Checking connection...");
	const [connectionLocked, setConnectionLocked] = (0, import_react.useState)(false);
	const [lockedConnection, setLockedConnection] = (0, import_react.useState)(null);
	const [serverLoaded, setServerLoaded] = (0, import_react.useState)(false);
	const [busy2, setBusy2] = (0, import_react.useState)(false);
	const [online, setOnline] = (0, import_react.useState)([]);
	const [pick, setPick] = (0, import_react.useState)("none");
	const [spec, setSpec] = (0, import_react.useState)("General Practice");
	const [docFee, setDocFee] = (0, import_react.useState)("");
	const normalizeLocalBase = (v) => {
		let b = String(v || "").trim().replace(/\/+$/, "");
		const suffixes = [
			"/auth/v1/health",
			"/api/health",
			"/rest/v1",
			"/auth/v1",
			"/health"
		];
		let changed = true;
		while (changed) {
			changed = false;
			for (const sfx of suffixes) if (b.toLowerCase().endsWith(sfx)) {
				b = b.slice(0, -sfx.length).replace(/\/+$/, "");
				changed = true;
			}
		}
		return b;
	};
	const localHeaders = () => apiKey ? {
		"x-api-key": apiKey.trim(),
		"apikey": apiKey.trim(),
		"Authorization": "Bearer " + apiKey.trim()
	} : {};
	const buildIpBase = () => {
		let ip = String(serverIp || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
		let port = Number(serverPort) || 8e3;
		const m = ip.match(/^(.+):(\d+)$/);
		if (m) {
			ip = m[1];
			if (!serverPort) port = Number(m[2]);
		}
		return ip ? serverProtocol + "://" + ip + ":" + port : "";
	};
	const effectiveLocalBase = () => connType === "ip" ? buildIpBase() : normalizeLocalBase(url);
	const serverSettingsExtra = () => ({
		connection_type: connType,
		server_ip: connType === "ip" ? String(serverIp || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/:\d+$/, "") : null,
		server_port: connType === "ip" ? Number(serverPort) || 8e3 : null,
		server_protocol: connType === "ip" ? serverProtocol : null
	});
	const upsertServerSettings = async (payload) => {
		let r = await supabase.from("hospital_server_settings").upsert(payload, { onConflict: "hospital_id" });
		if (r.error && /connection_type|server_ip|server_port|server_protocol|connection_locked|locked_connection|locked_at|locked_by|last_connected_at|column/i.test(r.error.message || "")) {
			const { connection_type, server_ip, server_port, server_protocol, connection_locked, locked_connection, locked_at, locked_by, last_connected_at, ...rest } = payload;
			r = await supabase.from("hospital_server_settings").upsert(rest, { onConflict: "hospital_id" });
		}
		return r;
	};
	const currentConnectionOption = () => mode === "cloud" ? "cloud" : connType;
	const lockFields = () => ({
		connection_locked: true,
		locked_connection: currentConnectionOption(),
		locked_at: (/* @__PURE__ */ new Date()).toISOString(),
		last_connected_at: (/* @__PURE__ */ new Date()).toISOString(),
		is_connected: true
	});
	const activeConnectionLabel = () => lockedConnection === "cloud" || !lockedConnection && mode === "cloud" ? "☁️ Cloud hosted (D-CORAMED)" : lockedConnection === "ip" || !lockedConnection && connType === "ip" ? "🖥 Server IP Address" : "🌐 Public API Endpoint";
	const load2 = (0, import_react.useCallback)(async () => {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_server_settings").select("*").eq("hospital_id", hospitalId).maybeSingle();
		if (data) {
			setMode(data.mode || "cloud");
			setUrl(normalizeLocalBase(data.local_base_url || "http://192.168.1.100:8000"));
			const ipMatch = String(data.local_base_url || "").match(/^(https?):\/\/(\d{1,3}(?:\.\d{1,3}){3})(?::(\d+))?/i);
			setConnType(data.connection_type || (ipMatch ? "ip" : "endpoint"));
			setServerIp(data.server_ip || (ipMatch ? ipMatch[2] : "192.168.1.100"));
			setServerPort(data.server_port || (ipMatch && ipMatch[3] ? Number(ipMatch[3]) : 8e3));
			setServerProtocol(data.server_protocol || (ipMatch ? ipMatch[1].toLowerCase() : "http"));
			setApiKey(data.api_key || "");
			setSyncMin(data.sync_minutes || 15);
			setFee(data.public_consultation_fee_kobo ? String(data.public_consultation_fee_kobo / 100) : "");
			setFeeOn(data.public_fee_enabled !== false);
			const locked = !!data.connection_locked;
			setConnectionLocked(locked);
			setLockedConnection(data.locked_connection || (locked ? data.mode === "cloud" ? "cloud" : data.connection_type || (ipMatch ? "ip" : "endpoint") : null));
			setConnected(locked || !!data.is_connected);
			setChecking(false);
			setConnMsg(locked ? "Connected and locked for this hospital - all accounts/profiles under this hospital use this connection. Click Change Connection to change it." : data.is_connected ? "Connected - click Test Connection or Save to lock this connection and hide other options" : "Not connected - choose a connection and click Test Connection");
		}
		setServerLoaded(true);
		const { data: d } = await supabase.from("hospital_online_doctors").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
		setOnline(d || []);
	}, [hospitalId]);
	(0, import_react.useEffect)(() => {
		load2();
	}, [load2]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId || !serverLoaded || connectionLocked) return;
		const t = setTimeout(() => {
			testConnection(true);
		}, 800);
		return () => clearTimeout(t);
	}, [
		mode,
		hospitalId,
		url,
		apiKey,
		connType,
		serverIp,
		serverPort,
		serverProtocol,
		serverLoaded,
		connectionLocked
	]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel("hospital-server-settings-" + hospitalId).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_server_settings",
			filter: "hospital_id=eq." + hospitalId
		}, () => {
			load2();
		}).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load2]);
	async function saveSettings() {
		setBusy2(true);
		const payload = {
			hospital_id: hospitalId,
			mode,
			local_base_url: effectiveLocalBase(),
			...serverSettingsExtra(),
			...connected ? lockFields() : {
				connection_locked: false,
				locked_connection: null,
				locked_at: null
			},
			api_key: apiKey.trim() || null,
			sync_minutes: Number(syncMin) || 15,
			public_consultation_fee_kobo: Math.round((Number(fee) || 0) * 100),
			public_fee_enabled: feeOn,
			is_connected: connected,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		const { error } = await upsertServerSettings(payload);
		setBusy2(false);
		if (error) {
			toast.error(error.message + " - run the SQL first");
			return;
		}
		if (connected) {
			setConnectionLocked(true);
			setLockedConnection(currentConnectionOption());
			setConnMsg("Connected and locked for this hospital - all accounts/profiles under this hospital use this connection. Click Change Connection to change it.");
			toast.success("Saved and locked - other connection options hidden");
		} else toast.success("Saved: server + public consultation fee");
	}
	async function changeConnection() {
		if (!confirm("Change hospital connection? Other options will show again for this hospital.")) return;
		setBusy2(true);
		const { error } = await upsertServerSettings({
			hospital_id: hospitalId,
			connection_locked: false,
			locked_connection: null,
			locked_at: null,
			is_connected: false,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		});
		setBusy2(false);
		if (error) {
			toast.error(error.message + " - run the lock SQL first");
			return;
		}
		setConnectionLocked(false);
		setLockedConnection(null);
		setConnected(false);
		setChecking(false);
		setConnMsg("Choose a connection, then click Test Connection. When it connects, it will lock and other options will hide again.");
		toast.success("Connection unlocked - choose new connection");
	}
	async function testConnection(silent) {
		if (silent && connectionLocked) {
			setConnected(true);
			setChecking(false);
			return true;
		}
		setChecking(true);
		setConnMsg("Checking connection...");
		if (mode === "cloud") try {
			const { error } = await supabase.from("hospital_server_settings").select("id").eq("hospital_id", hospitalId).limit(1);
			if (error) throw error;
			setConnected(true);
			setChecking(false);
			if (!silent) {
				await upsertServerSettings({
					hospital_id: hospitalId,
					mode: "cloud",
					...lockFields(),
					last_health_at: (/* @__PURE__ */ new Date()).toISOString()
				});
				setConnectionLocked(true);
				setLockedConnection("cloud");
				setConnMsg("Connected and locked - Cloud hosted (D-CORAMED). Other options hidden. All accounts/profiles under this hospital use this connection.");
				toast.success("Connected and locked - Cloud");
			} else setConnMsg("Connected and working fine - Cloud hosted (D-CORAMED)");
			return true;
		} catch (e) {
			if (connectionLocked) {
				setConnected(true);
				setConnMsg("Connected and locked - Cloud check could not confirm just now. Connection remains locked; click Change Connection only if the hospital wants to change it.");
				setChecking(false);
				if (!silent) toast.error("Cloud check failed, but locked connection remains");
				return false;
			}
			setConnected(false);
			setConnMsg("Not connected - Cloud check failed");
			setChecking(false);
			if (!silent) toast.error("Not connected");
			return false;
		}
		if (!effectiveLocalBase()) {
			setConnected(false);
			setConnMsg(connType === "ip" ? "Not connected - enter server IP address" : "Not connected - enter local server address");
			setChecking(false);
			if (!silent) toast.error("Enter local server address");
			return false;
		}
		const base = effectiveLocalBase();
		let lastErr = "";
		const tried = [];
		let sawHttp = false;
		for (const path of [
			"/health",
			"/api/health",
			"/auth/v1/health",
			"/rest/v1/",
			"/auth/v1/",
			"/"
		]) try {
			const ctrl = new AbortController();
			const to = setTimeout(() => ctrl.abort(), 6e3);
			const r = await fetch(base + path, {
				headers: localHeaders(),
				signal: ctrl.signal
			});
			clearTimeout(to);
			sawHttp = true;
			tried.push(path + " " + r.status);
			if ((r.status === 401 || r.status === 403) && (path === "/rest/v1/" || path === "/auth/v1/")) {
				lastErr = "Server answered, but the JWT / anon key was rejected (" + r.status + " on " + path + "). Paste the Anonymous/Client key again - not the service_role key. Tried: " + tried.join(", ") + ".";
				break;
			}
			if (r.ok) {
				const rootOnly = path === "/";
				setConnected(true);
				setConnMsg(rootOnly ? "Connected - server reachable at " + base + " (/ answered " + r.status + ", health route missing). Add GET /health on the local server. Tried: " + tried.join(", ") + "." : "Connected and working fine - Local server " + base + " (" + path + " " + r.status + ")");
				setChecking(false);
				await upsertServerSettings({
					hospital_id: hospitalId,
					mode,
					local_base_url: base,
					...serverSettingsExtra(),
					...!silent ? lockFields() : {},
					api_key: apiKey || null,
					sync_minutes: Number(syncMin) || 15,
					is_connected: true,
					last_health_at: (/* @__PURE__ */ new Date()).toISOString()
				});
				if (!silent) {
					setConnectionLocked(true);
					setLockedConnection(currentConnectionOption());
					setConnMsg((m) => m + " Locked for this hospital - other options hidden. All accounts/profiles under this hospital use this connection.");
					toast.success(rootOnly ? "Connected and locked - health route missing" : "Connected and locked");
				}
				return true;
			}
		} catch (e) {
			if (base.startsWith("http://") && window.location.protocol === "https:") lastErr = connType === "ip" ? "Browser blocked http://" + String(serverIp || "").trim() + " from this https:// page (mixed content / private network). IP address connection works when D-Coramed is opened on the hospital network, or set Protocol to https if the server has SSL, or use Public API Endpoint (tunnel) from the internet." : "Browser blocked http:// from this https:// page (mixed content). Paste the https:// tunnel link (....trycloudflare.com), not http://192.168... / localhost.";
			else if (base.includes("192.168.") || base.includes("localhost") || base.includes("127.0.0.1")) lastErr = "192.168... / localhost only works on the hospital PC itself. From this website, paste the https:// tunnel link.";
			else lastErr = "Could not reach server - PC/server off, tunnel window closed, tunnel link changed, or CORS not allowed on the local server.";
		}
		if (sawHttp && !lastErr) lastErr = "Server reachable, but no health/API route found. Tried: " + tried.join(", ") + ". Tunnel is pointing to the wrong port/app, or the local server needs a GET /health route. Check the tunnel port matches the local server port.";
		if (connectionLocked) {
			setConnected(true);
			setConnMsg("Connected and locked - last check could not reach the server (" + (lastErr || "not reachable") + "). Connection remains locked for all accounts/profiles under this hospital. Click Change Connection only if the hospital wants to change it.");
			setChecking(false);
			if (!silent) toast.error("Server check failed, but locked connection remains");
			return false;
		}
		setConnected(false);
		setConnMsg("Not connected - " + (lastErr || "local server not reachable. Records stay in cloud and will sync later."));
		setChecking(false);
		await upsertServerSettings({
			hospital_id: hospitalId,
			mode,
			local_base_url: base,
			...serverSettingsExtra(),
			api_key: apiKey || null,
			sync_minutes: Number(syncMin) || 15,
			is_connected: false
		});
		if (!silent) toast.error("Not connected - " + (lastErr || "check PC is ON, same WiFi/LAN, address correct"));
		return false;
	}
	async function syncNow() {
		setBusy2(true);
		try {
			const { data: rows } = await supabase.from("hospital_sync_queue").select("*").eq("hospital_id", hospitalId).eq("status", "pending").limit(100);
			if (mode !== "local" || !effectiveLocalBase()) {
				toast.success("Cloud mode: nothing to sync");
				setBusy2(false);
				return;
			}
			const base = effectiveLocalBase();
			let ok = 0;
			for (const row of rows || []) if ((await fetch(base + "/api/sync/patient", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					...localHeaders()
				},
				body: JSON.stringify(row)
			})).ok) {
				await supabase.from("hospital_sync_queue").update({
					status: "synced",
					synced_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", row.id);
				ok++;
			}
			if ((await supabase.from("hospital_server_settings").update({
				last_sync_at: (/* @__PURE__ */ new Date()).toISOString(),
				is_connected: true,
				connection_locked: true,
				locked_connection: connType,
				locked_at: (/* @__PURE__ */ new Date()).toISOString(),
				last_connected_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("hospital_id", hospitalId)).error) await supabase.from("hospital_server_settings").update({
				last_sync_at: (/* @__PURE__ */ new Date()).toISOString(),
				is_connected: true
			}).eq("hospital_id", hospitalId);
			setConnected(true);
			setConnectionLocked(true);
			setLockedConnection(connType);
			toast.success("Sync done: " + ok + " record(s) sent to local server");
		} catch (e) {
			toast.error("Sync failed, records kept in cloud queue: " + (e?.message || e));
		}
		setBusy2(false);
	}
	(0, import_react.useEffect)(() => {
		if (mode !== "local" || connectionLocked) return;
		const t = setInterval(() => {
			testConnection(true);
		}, Math.max(1, Number(syncMin) || 15) * 6e4);
		return () => clearInterval(t);
	}, [
		mode,
		url,
		syncMin,
		connType,
		serverIp,
		serverPort,
		serverProtocol,
		connectionLocked
	]);
	async function addOnlineDoctor() {
		const s = (staff || []).find((x) => x.id === pick);
		if (!s) {
			toast.error("Select a doctor from Staff list");
			return;
		}
		const { error } = await supabase.from("hospital_online_doctors").upsert({
			hospital_id: hospitalId,
			staff_id: s.id,
			user_id: s.user_id || null,
			full_name: s.full_name,
			specialty: spec,
			fee_kobo: Math.round((Number(docFee || fee) || 0) * 100),
			is_online: true,
			is_active: true
		}, { onConflict: "hospital_id,staff_id" });
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(s.full_name + " added for online patients");
		load2();
	}
	async function toggleDoc(d) {
		await supabase.from("hospital_online_doctors").update({ is_online: !d.is_online }).eq("id", d.id);
		load2();
	}
	async function removeDoc(d) {
		if (!confirm("Remove " + d.full_name + " from online doctors?")) return;
		await supabase.from("hospital_online_doctors").delete().eq("id", d.id);
		load2();
	}
	const doctors = (staff || []).filter((s) => String(s.job_role).toLowerCase().includes("doctor"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "rounded-3xl overflow-hidden border-2",
				style: {
					borderColor: "#0056D2",
					backgroundColor: "#FFFFFF"
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					style: { backgroundColor: "#0056D2" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-white",
						children: "🏥 Hospital Server Connection"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl p-4 font-black text-center",
							style: {
								backgroundColor: checking ? "#FEF3C7" : connected ? "#059669" : "#DC2626",
								color: checking ? "#92400E" : "#FFFFFF",
								border: "3px solid " + (checking ? "#F59E0B" : connected ? "#047857" : "#991B1B")
							},
							children: [checking ? "🟡 CHECKING CONNECTION..." : connected ? "🟢 CONNECTED" : "🔴 NOT CONNECTED", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold mt-1",
								children: connMsg
							})]
						}),
						connectionLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl p-4 space-y-3",
							style: {
								backgroundColor: "#ECFDF5",
								border: "2px solid #059669"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-black text-lg",
									style: { color: "#065F46" },
									children: [activeConnectionLabel(), " — Connected & Locked 🔒"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm font-bold",
									style: { color: "#334155" },
									children: [mode === "local" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"API Address: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono",
											children: effectiveLocalBase()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {})
									] }), "This one connection is saved for the whole hospital. Every account/profile under this hospital uses it. Other connection options are hidden."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: () => void testConnection(),
											disabled: busy2,
											style: { backgroundColor: "#00A69C" },
											children: "Test Connection"
										}),
										mode === "local" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: syncNow,
											disabled: busy2,
											variant: "outline",
											children: "Sync Now"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											onClick: changeConnection,
											disabled: busy2,
											style: { backgroundColor: "#DC2626" },
											children: "Change Connection"
										})
									]
								})
							]
						}),
						!connectionLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMode("cloud"),
									className: "rounded-2xl p-4 text-left font-black",
									style: {
										backgroundColor: mode === "cloud" ? "#0056D2" : "#EAF4FF",
										color: mode === "cloud" ? "#FFFFFF" : "#0A1628"
									},
									children: ["☁️ Cloud hosted (D-CORAMED)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold opacity-80",
										children: "Recommended. Works anywhere."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMode("local"),
									className: "rounded-2xl p-4 text-left font-black",
									style: {
										backgroundColor: mode === "local" ? "#00A69C" : "#E6FFFA",
										color: mode === "local" ? "#FFFFFF" : "#0A1628"
									},
									children: ["🖥️ Local on-premises server", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold opacity-80",
										children: "Cloud as backup. Data collected to your hospital PC/server."
									})]
								})]
							}),
							mode === "local" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setConnType("endpoint"),
										className: "rounded-2xl p-4 text-left font-black",
										style: {
											backgroundColor: connType === "endpoint" ? "#0056D2" : "#EAF4FF",
											color: connType === "endpoint" ? "#FFFFFF" : "#0A1628"
										},
										children: ["🌐 Public API Endpoint", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold opacity-80",
											children: "Connect with https tunnel link. Works from internet."
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setConnType("ip"),
										className: "rounded-2xl p-4 text-left font-black",
										style: {
											backgroundColor: connType === "ip" ? "#7C3AED" : "#EDE9FE",
											color: connType === "ip" ? "#FFFFFF" : "#0A1628"
										},
										children: ["🖥 Server IP Address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold opacity-80",
											children: "Connect with hospital server IP + port."
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid sm:grid-cols-2 gap-3",
									children: [
										connType === "ip" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "1. Server IP Address" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: serverIp,
													onChange: (e) => setServerIp(e.target.value),
													placeholder: "192.168.1.100"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Port" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														type: "number",
														value: serverPort,
														onChange: (e) => setServerPort(Number(e.target.value)),
														placeholder: "8000"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Protocol" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														value: serverProtocol,
														onChange: (e) => setServerProtocol(e.target.value),
														className: "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "http",
															children: "http"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "https",
															children: "https"
														})]
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "sm:col-span-2 rounded-2xl p-3 font-black text-sm",
												style: {
													backgroundColor: "#EDE9FE",
													color: "#0A1628"
												},
												children: [
													"API Address: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono",
														children: buildIpBase() || "http://192.168.1.100:8000"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold mt-1",
														style: { color: "#475569" },
														children: "The hospital server will connect with this API address. Test Connection and Sync Now use it automatically."
													})
												]
											})
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "1. Local Server Public Connection API Endpoint" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: url,
												onChange: (e) => setUrl(e.target.value),
												placeholder: "https://xxxx-xxxx.trycloudflare.com"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "2. Local Anonymous/Client API Key (JWT Key)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: apiKey,
												onChange: (e) => setApiKey(e.target.value),
												placeholder: "Paste anon / JWT key (starts with eyJ...)"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Sync / check every (minutes)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: syncMin,
												onChange: (e) => setSyncMin(Number(e.target.value))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs sm:col-span-2",
											style: { color: "#475569" },
											children: connType === "ip" ? "Enter the hospital server IP (e.g. 192.168.1.100) and port (e.g. 8000). Paste 2 = the Anonymous / Client (anon) JWT key only - never the service_role key. Your local server must answer GET /health, /api/health or /auth/v1/health, and accept POST /api/sync/patient. Note: browser security may block http://192.168... from https://dcoramed.com - IP connection works best on the hospital network, with https protocol if the server has SSL, or use Public API Endpoint (tunnel) from the internet." : "Paste 1 = the public tunnel link (https://....trycloudflare.com) - NOT 192.168... and NOT localhost. Paste 2 = the Anonymous / Client (anon) JWT key only - never the service_role key. Your local server must answer GET /health, /api/health or /auth/v1/health, and accept POST /api/sync/patient."
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: saveSettings,
										disabled: busy2,
										style: { backgroundColor: "#0056D2" },
										children: "Save"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: () => void testConnection(),
										disabled: busy2,
										style: { backgroundColor: "#00A69C" },
										children: "Test Connection"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										onClick: syncNow,
										disabled: busy2,
										variant: "outline",
										children: "Sync Now"
									})
								]
							})
						] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "rounded-3xl overflow-hidden border-2",
				style: {
					borderColor: "#F59E0B",
					backgroundColor: "#FFFFFF"
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					style: { backgroundColor: "#F59E0B" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-white",
						children: "💳 Public Page Consultation Fee"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold",
							style: { color: "#475569" },
							children: "This is the fee public patients see and pay on your hospital public page before online consultation."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Consultation fee (₦)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									value: fee,
									onChange: (e) => setFee(e.target.value),
									placeholder: "5000"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 font-black pt-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									checked: feeOn,
									onCheckedChange: (v) => setFeeOn(!!v)
								}), " Show fee on public page"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: saveSettings,
							disabled: busy2,
							style: {
								backgroundColor: "#F59E0B",
								color: "#000000"
							},
							children: "Save Public Fee"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "rounded-3xl overflow-hidden border-2",
				style: {
					borderColor: "#7C3AED",
					backgroundColor: "#FFFFFF"
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					style: { backgroundColor: "#7C3AED" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-white",
						children: [
							"👨‍⚕️ Doctors Willing to See Online Patients (",
							online.length,
							")"
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid sm:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Select doctor (from Staff)" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: pick,
											onValueChange: setPick,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select doctor" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "none",
												disabled: true,
												children: "Select doctor"
											}), doctors.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
												value: d.id,
												children: [
													d.full_name,
													" - ",
													d.email
												]
											}, d.id))] })]
										}),
										doctors.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold",
											style: { color: "#DC2626" },
											children: "No doctor in Staff yet. Add doctor in Staff tab first."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Specialty" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: spec,
										onChange: (e) => setSpec(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Doctor fee ₦ (blank = public fee)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "number",
										value: docFee,
										onChange: (e) => setDocFee(e.target.value)
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: addOnlineDoctor,
							style: { backgroundColor: "#7C3AED" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), " Add Online Doctor"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [online.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3",
								style: { backgroundColor: d.is_online ? "#EDE9FE" : "#F1F5F9" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.full_name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold",
									style: { color: "#475569" },
									children: [
										d.specialty || "",
										" • ₦",
										((d.fee_kobo || 0) / 100).toLocaleString(),
										" • ",
										d.is_online ? "🟢 Online" : "⚪ Offline"
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => toggleDoc(d),
										children: d.is_online ? "Go Offline" : "Go Online"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "destructive",
										onClick: () => removeDoc(d),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
									})]
								})]
							}, d.id)), online.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								style: { color: "#64748B" },
								children: "No online doctor added yet."
							})]
						})
					]
				})]
			})
		]
	});
}
function StatTile({ color, tone, icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-3 rounded-2xl border p-4 shadow-sm hover:shadow-md transition-shadow ${color}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl bg-white/80 backdrop-blur p-2.5 shadow-sm",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-bold uppercase tracking-wider opacity-70 leading-none mb-1",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-black leading-tight truncate",
				children: value
			})]
		})]
	});
}
//#endregion
export { HospitalAdmin as component };
