import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { at as Plus, d as Users, jt as LogOut, s as Wallet } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { n as getFamilyDetails, t as addFamilyMember } from "./family.functions-CwnRuDGW.mjs";
import { t as QRCodeSVG } from "../_libs/qrcode.react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/family-dashboard-CmMQhKxz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FamilyQR({ familyCode, familyName, phone }) {
	const payload = JSON.stringify({
		code: familyCode,
		phone,
		name: familyName,
		app: "dcoramed-family"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-2 border-indigo-200 bg-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-sm",
			children: "Family QR — Scan at Reception"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex flex-col items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white p-3 rounded-xl border shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
						value: payload,
						size: 160,
						level: "M",
						includeMargin: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					className: "font-mono text-lg",
					children: familyCode
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-muted-foreground text-center",
					children: [
						"Scan to auto-add members • ",
						familyName,
						" • ",
						phone
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[10px] text-muted-foreground",
					children: [
						"Login: ",
						phone,
						" / ",
						phone.slice(-6)
					]
				})
			]
		})]
	});
}
function FamilyDashboard() {
	const [session, setSession] = (0, import_react.useState)(null);
	const [familyData, setFamilyData] = (0, import_react.useState)(null);
	const [newName, setNewName] = (0, import_react.useState)("");
	const [newPhone, setNewPhone] = (0, import_react.useState)("");
	const [rel, setRel] = (0, import_react.useState)("child");
	const getFamily = useServerFn(getFamilyDetails);
	const addMember = useServerFn(addFamilyMember);
	const [topupEmail, setTopupEmail] = (0, import_react.useState)("");
	const [topupAmount, setTopupAmount] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const raw = localStorage.getItem("family_patient");
		if (!raw) {
			window.location.href = "/family-login";
			return;
		}
		const parsed = JSON.parse(raw);
		setSession(parsed);
		if (parsed.family?.id) getFamily({ data: { familyId: parsed.family.id } }).then(setFamilyData);
		else if (parsed.patient.family_id) getFamily({ data: { familyId: parsed.patient.family_id } }).then(setFamilyData);
	}, []);
	async function handleAddMember(e) {
		e.preventDefault();
		if (!session) return;
		const familyId = familyData?.family?.id || session.patient.family_id;
		if (!familyId) {
			toast.error("No family account. Create one from reception first");
			return;
		}
		try {
			await addMember({ data: {
				familyId,
				fullName: newName,
				phone: newPhone,
				relationship: rel
			} });
			toast.success(`${newName} added to family`);
			setNewName("");
			setNewPhone("");
			const fresh = await getFamily({ data: { familyId } });
			setFamilyData(fresh);
		} catch (err) {
			toast.error(err.message);
		}
	}
	async function handleWalletTopup(patientId) {
		const amountKobo = parseInt(topupAmount) * 100;
		if (!amountKobo || amountKobo < 1e4) {
			toast.error("Min ₦100");
			return;
		}
		const { data: { session: auth } } = await supabase.auth.getSession();
		toast.info("Redirecting to Paystack...");
		if (window.PaystackPop) window.PaystackPop.setup({
			key: void 0,
			email: topupEmail || `${session.patient.phone}@family.local`,
			amount: amountKobo,
			currency: "NGN",
			callback: async (res) => {
				toast.success(`Payment received (ref ${res.reference}). Reception will confirm it on your wallet.`);
			}
		}).openIframe();
		else toast.error("Paystack not loaded - add VITE_PAYSTACK_PUBLIC_KEY");
	}
	if (!session) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-50 p-4 space-y-6 max-w-5xl mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Family Health Wallet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Welcome, ",
						session.patient.full_name,
						" • ",
						session.patient.phone
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => {
						localStorage.removeItem("family_patient");
						window.location.href = "/family-login";
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), " Logout"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "bg-blue-600 text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "h-5 w-5" }), " Your Balance"]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-3xl font-bold",
							children: ["₦", session.wallet.naira.toLocaleString()]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs opacity-80 mt-1",
							children: "Available for treatment at hospital"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-5 w-5" }), " Family Members"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-3xl font-bold",
						children: familyData?.patients?.length || 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Linked to same family account"
					})] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FamilyQR, {
						familyCode: familyData?.family?.family_code || session.family?.family_code || "----",
						familyName: familyData?.family?.family_name || session.family?.family_name || session.patient.full_name,
						phone: session.patient.phone
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Family Code (Text)" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "text-lg font-mono",
						children: familyData?.family?.family_code || session.family?.family_code || "—"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-2",
						children: "Share with reception to link treatment"
					})] })] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Top-up Wallet for Treatment" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Fund your hospital wallet with real money via Paystack (card, transfer, USSD). Money settles directly to hospital bank."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid md:grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email for receipt" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: topupEmail,
								onChange: (e) => setTopupEmail(e.target.value),
								placeholder: "family@email.com"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Amount (₦)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								value: topupAmount,
								onChange: (e) => setTopupAmount(e.target.value),
								placeholder: "5000"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "w-full",
								onClick: () => handleWalletTopup(session.patient.id),
								children: "Pay with Paystack"
							})
						})
					]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Family Members • Treatment Access" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y",
					children: (familyData?.patients || [session.patient]).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between items-center py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								p.full_name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									className: "ml-2",
									children: p.relationship || p.family_role || "self"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								p.mrn,
								" • ",
								p.phone || "No phone",
								" • ₦",
								((p.balance_kobo || 0) / 100).toLocaleString()
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => {
								setTopupAmount("");
								toast.info(`Select ${p.full_name} to top-up`);
							},
							children: "Top-up"
						})]
					}, p.id))
				}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add Family Member"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleAddMember,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Full Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								value: newName,
								onChange: (e) => setNewName(e.target.value),
								placeholder: "e.g. Aisha Ahmed (Daughter)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone (optional, becomes login)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: newPhone,
									onChange: (e) => setNewPhone(e.target.value),
									placeholder: "080..."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Relationship" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: rel,
									onValueChange: setRel,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "spouse",
											children: "Spouse"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "child",
											children: "Child"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "parent",
											children: "Parent"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "sibling",
											children: "Sibling"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "other",
											children: "Other"
										})
									] })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							className: "w-full",
							children: "Add to Family Account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground",
							children: "If phone added, they can login with phone + last 6 digits to top-up their own wallet."
						})
					]
				}) })] })]
			})
		]
	});
}
//#endregion
export { FamilyDashboard as component };
