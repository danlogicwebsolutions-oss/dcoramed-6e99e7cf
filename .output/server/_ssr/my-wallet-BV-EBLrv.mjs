import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Mn as CreditCard, s as Wallet } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { n as getPaystackPublicKey, r as verifyWalletTopup } from "./wallet-fintech.functions-DLbQMXRv.mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as usePaystackPayment } from "../_libs/react-paystack.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/my-wallet-BV-EBLrv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var money = (n) => Number(n ?? 0).toLocaleString("en-NG", {
	style: "currency",
	currency: "NGN"
});
function FundButton({ publicKey, amount }) {
	const { user } = useAuth();
	const confirm = useServerFn(verifyWalletTopup);
	const client = useQueryClient();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const start = usePaystackPayment({
		publicKey,
		email: user?.email ?? "",
		amount: Math.round(amount * 100),
		currency: "NGN",
		metadata: {
			user_id: user?.id,
			custom_fields: []
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		disabled: busy || !user?.email || !Number.isFinite(amount) || amount <= 0,
		onClick: () => start({
			onSuccess: async (result) => {
				setBusy(true);
				try {
					const response = await confirm({ data: { reference: result.reference } });
					if (response.error) throw new Error(response.error);
					await client.invalidateQueries({ queryKey: ["patient-wallet"] });
					toast.success("Payment verified and wallet credited");
				} catch {
					toast.error("Payment could not be confirmed. Keep your payment reference and contact support.");
				} finally {
					setBusy(false);
				}
			},
			onClose: () => toast.info("Payment window closed")
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-4 w-4" }), busy ? "Confirming payment…" : "Pay with Paystack"]
	});
}
function MyWalletPage() {
	const { user } = useAuth();
	const [amount, setAmount] = (0, import_react.useState)("5000");
	const key = useServerFn(getPaystackPublicKey);
	const { data: paystack } = useQuery({
		queryKey: ["wallet-public-key"],
		queryFn: () => key()
	});
	const { data, error, isPending } = useQuery({
		queryKey: ["patient-wallet", user?.id],
		enabled: !!user,
		queryFn: async () => {
			if (!user) throw new Error("Sign in required");
			const [wallet, ledger] = await Promise.all([supabase.from("patient_wallets").select("balance,total_credited,total_debited").eq("patient_id", user.id).maybeSingle(), supabase.from("hospital_transaction_ledger").select("*").eq("patient_id", user.id).order("created_at", { ascending: false })]);
			if (wallet.error) throw wallet.error;
			if (ledger.error) throw ledger.error;
			return {
				wallet: wallet.data,
				ledger: ledger.data ?? []
			};
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl space-y-6 p-4 sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
			className: "flex items-center gap-2 text-2xl font-bold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "text-primary" }), "My wallet"]
		}), error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "text-destructive",
			children: "Could not load wallet records. Please try again."
		}) : isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading wallet…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					{
						label: "Balance",
						value: data?.wallet?.balance
					},
					{
						label: "Total credited",
						value: data?.wallet?.total_credited
					},
					{
						label: "Total debited",
						value: data?.wallet?.total_debited
					}
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "pt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: item.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-2xl font-bold",
						children: money(item.value)
					})]
				}) }, item.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-wrap items-end gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "wallet-amount",
						children: "Top-up amount (₦)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "wallet-amount",
						type: "number",
						value: amount,
						onChange: (event) => setAmount(event.target.value)
					})]
				}), paystack?.key ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FundButton, {
					publicKey: paystack.key,
					amount: Number(amount)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Online payment is not configured yet."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Transaction history" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reference" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data?.ledger.map((tx, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-3",
								children: tx.created_at ? new Date(tx.created_at).toLocaleString() : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: tx.reference }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(tx.amount) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: tx.status })
						]
					}, `${tx.reference}-${index}`)) })]
				}), !data?.ledger.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-muted-foreground",
					children: "No transactions yet."
				})]
			})] })
		] })]
	});
}
//#endregion
export { MyWalletPage as component };
