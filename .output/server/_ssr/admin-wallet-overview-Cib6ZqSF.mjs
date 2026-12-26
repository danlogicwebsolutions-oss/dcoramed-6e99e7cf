import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { Mr as ArrowDownLeft, f as Users, s as Wallet } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as getAdminWalletOverview } from "./wallet-fintech.functions-DLbQMXRv.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-wallet-overview-Cib6ZqSF.js
var import_jsx_runtime = require_jsx_runtime();
var money = (value) => Number(value ?? 0).toLocaleString("en-NG", {
	style: "currency",
	currency: "NGN"
});
function AdminWalletOverview() {
	const load = useServerFn(getAdminWalletOverview);
	const { data, error, isPending } = useQuery({
		queryKey: ["admin-wallet-overview"],
		queryFn: () => load()
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-6 text-muted-foreground",
		children: "Loading wallets…"
	});
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "p-6 text-destructive",
		children: "Wallet records could not be loaded. Platform administrator access is required."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Total patients",
						value: data?.stats.total_patients ?? 0,
						icon: Users
					},
					{
						label: "Total balance",
						value: money(data?.stats.total_balance),
						icon: Wallet
					},
					{
						label: "Total credited",
						value: money(data?.stats.total_credited),
						icon: ArrowDownLeft
					}
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "mb-3 h-5 w-5 text-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: item.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-2xl font-bold",
							children: item.value
						})
					]
				}) }, item.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Patient balances" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "overflow-x-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-3",
								children: "Patient"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Balance" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Credited" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Debited" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data?.wallets.map((w, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-3",
								children: w.patient_name ?? w.patient_id
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(w.balance) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(w.total_credited) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(w.total_debited) })
						]
					}, w.patient_id ?? index)) })]
				}), !data?.wallets.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-muted-foreground",
					children: "No wallets recorded."
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Transaction ledger" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "overflow-x-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-3",
								children: "Date"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Patient" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reference" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data?.ledger.map((t, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-3",
								children: t.created_at ? new Date(t.created_at).toLocaleString() : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.patient_id }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.reference }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(t.amount) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.status })
						]
					}, `${t.reference}-${index}`)) })]
				}), !data?.ledger.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-muted-foreground",
					children: "No transactions recorded."
				})]
			})] })
		]
	});
}
//#endregion
export { AdminWalletOverview as t };
