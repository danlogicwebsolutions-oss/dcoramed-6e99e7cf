import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Dn as Clock, H as Send, L as ShieldCheck, Pn as CircleCheck, Pt as LoaderCircle, W as Search, b as TriangleAlert, c as Video } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { i as raiseOnlineUnavailableService, n as completeOnlineConsultation, r as getHospitalOnlineConsultations, t as checkOnlinePatientHmoCoverage } from "./hospital-online-consultations.functions-BMtvX5YU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-telemedicine-ByYpfyWQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HmoCoverageBadge({ hospitalId, bookingId, encounterId, patientHmo, serviceName, onCoverageChecked, compact = false }) {
	const [coverage, setCoverage] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [showRaise, setShowRaise] = (0, import_react.useState)(false);
	const [raiseReason, setRaiseReason] = (0, import_react.useState)("");
	const [raising, setRaising] = (0, import_react.useState)(false);
	const isPrivate = !patientHmo || patientHmo === "none" || patientHmo.toLowerCase() === "private" || patientHmo === "UNKNOWN";
	const hmoUpper = (patientHmo || "PRIVATE").toUpperCase();
	(0, import_react.useEffect)(() => {
		if (serviceName && hospitalId && !isPrivate) checkCoverage(serviceName);
	}, [serviceName, patientHmo]);
	async function checkCoverage(service) {
		if (!service || isPrivate) return;
		setLoading(true);
		try {
			let result;
			if (bookingId) result = await checkOnlinePatientHmoCoverage({ data: {
				hospitalId,
				hmoName: patientHmo,
				serviceName: service
			} });
			else {
				const { data } = await supabase.rpc("hms_check_hmo_coverage", {
					_hospital_id: hospitalId,
					_hmo_name: patientHmo,
					_service_name: service
				});
				result = data;
			}
			setCoverage(result);
			onCoverageChecked?.(result?.covered ?? true);
			if (!result?.covered) setShowRaise(true);
		} catch (e) {
			console.error(e);
		} finally {
			setLoading(false);
		}
	}
	async function handleRaise() {
		if (!serviceName) {
			toast.error("Enter service name");
			return;
		}
		setRaising(true);
		try {
			if (bookingId) await raiseOnlineUnavailableService({ data: {
				hospitalId,
				encounterId: bookingId,
				hmoName: patientHmo,
				serviceName,
				category: "DRUG",
				reason: raiseReason || `Doctor: ${serviceName} needed for ${patientHmo} but not in tariff`
			} });
			else if (encounterId) await supabase.rpc("hms_raise_unavailable_service", {
				_hospital_id: hospitalId,
				_encounter_id: encounterId,
				_service_name: serviceName,
				_category: "DRUG",
				_reason: raiseReason
			});
			else await supabase.from("hmo_unavailable_service_requests").insert({
				hospital_id: hospitalId,
				hmo_name: patientHmo,
				service_name: serviceName,
				reason: raiseReason,
				status: "pending"
			});
			toast.success(`Alert sent! "${serviceName}" flagged as unavailable for ${patientHmo}. HMO Desk notified.`);
			setShowRaise(false);
			setRaiseReason("");
		} catch (err) {
			toast.error(err.message || "Failed to raise alert");
		} finally {
			setRaising(false);
		}
	}
	if (isPrivate) return compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		className: "bg-slate-100 text-slate-700 border-slate-200 text-[10px]",
		children: "PRIVATE - All Services"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-bold text-slate-700",
			children: "PRIVATE Patient - All services available (No HMO restriction)"
		})]
	});
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		className: "bg-blue-600 text-white text-[10px] font-bold gap-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3 h-3" }),
			" ",
			hmoUpper,
			" - ",
			serviceName ? coverage?.covered ? "COVERED" : "NOT IN TARIFF" : "COVERED LIST"
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `flex items-center justify-between p-3 rounded-xl border-2 ${coverage?.covered === false ? "bg-red-50 border-red-200" : coverage?.covered ? "bg-blue-50 border-blue-100" : "bg-blue-50 border-blue-100"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-blue-600" }) : coverage?.covered === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-red-600" }) : coverage?.covered ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-blue-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-black",
					children: [
						hmoUpper,
						" ",
						serviceName ? `- ${serviceName}` : "",
						loading ? " Checking..." : coverage?.covered === false ? " - NOT IN TARIFF" : coverage?.covered ? " - COVERED" : " - Coverage Check"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-600",
					children: coverage?.covered === false ? `${serviceName} not found in ${hmoUpper} tariff. Raise alert below.` : coverage?.covered ? `Service is covered by ${hmoUpper} (No price shown to doctor)` : `Doctor sees: COVERED or NOT COVERED only, no prices`
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: coverage?.covered === false ? "bg-red-600 text-white" : "bg-blue-600 text-white",
				children: coverage?.covered === false ? "NOT COVERED" : "COVERED"
			})]
		}), (coverage?.covered === false || showRaise) && serviceName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "rounded-xl border-amber-200 bg-amber-50/50",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "p-3 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-bold text-amber-800 flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5" }),
							" Raise Unavailable Service Alert for ",
							hmoUpper
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-amber-700",
						children: [
							"Service ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: serviceName }),
							" not in ",
							hmoUpper,
							" tariff. HMO Desk will review."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						placeholder: `Clinical reason why ${serviceName} is needed...`,
						value: raiseReason,
						onChange: (e) => setRaiseReason(e.target.value),
						rows: 2,
						className: "bg-white text-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleRaise,
						disabled: raising,
						size: "sm",
						className: "w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs gap-2",
						children: [
							raising ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }),
							"Send Alert to HMO Desk - ",
							hmoUpper,
							": ",
							serviceName
						]
					})
				]
			})
		})]
	});
}
function HmoListBadge({ patientHmo, hmoCoveredServices }) {
	if (!patientHmo || patientHmo === "none" || patientHmo.toLowerCase() === "private") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: "bg-slate-50 text-slate-600 text-[10px]",
		children: "PRIVATE"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		className: "bg-blue-600 text-white text-[10px] font-bold flex items-center gap-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3 h-3" }),
			" ",
			patientHmo.toUpperCase(),
			" • ",
			hmoCoveredServices || 0,
			" COVERED"
		]
	});
}
function HospitalTelemedicinePage() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id;
	const navigate = useNavigate();
	const [bookings, setBookings] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [serviceToCheck, setServiceToCheck] = (0, import_react.useState)("");
	const [selectedBookingId, setSelectedBookingId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (hospitalId) loadBookings();
		else if (!ctx.loading) setLoading(false);
	}, [hospitalId, ctx.loading]);
	async function loadBookings() {
		setLoading(true);
		try {
			const data = await getHospitalOnlineConsultations({ data: { hospitalId } });
			setBookings(data || []);
		} catch (err) {
			console.error(err);
			toast.error(err.message || "Failed to load online consultations");
		} finally {
			setLoading(false);
		}
	}
	async function handleComplete(bookingId) {
		try {
			toast.loading("Completing consultation...");
			await completeOnlineConsultation({ data: { bookingId } });
			toast.dismiss();
			toast.success("Consultation completed");
			setBookings((prev) => prev.filter((b) => b.id !== bookingId));
		} catch (err) {
			toast.dismiss();
			toast.error(err.message || "Failed to complete");
		}
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 flex flex-col items-center justify-center gap-3 min-h-[60vh]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-8 h-8 animate-spin text-[#0056D2]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-slate-500",
			children: "Loading online consultations..."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 md:p-6 space-y-6 max-w-6xl mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-black flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-7 h-7 text-[#0056D2]" }), " Online Consultations"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "Doctor sees HMO COVERAGE only - No prices. Can raise unavailable alerts."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: loadBookings,
					variant: "outline",
					size: "sm",
					children: "Refresh"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					className: "rounded-2xl bg-[#0056D2]/5 border-[#0056D2]/20",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex gap-4 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-blue-600" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "PURPLE Badge" }), " = HMO Patient - Shows covered count, NO PRICE"] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-blue-600" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "COVERED" }), " = In HMO tariff"] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-red-600 text-white text-[10px]",
										children: "NOT IN TARIFF"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "= Raise alert to HMO Desk" })
								]
							})
						]
					})
				})
			}),
			bookings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "rounded-2xl border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-12 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-12 h-12 mx-auto text-slate-300 mb-3" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: "No online consultations waiting"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-500",
							children: "When a patient pays for online consultation, it will appear here with their HMO badge."
						})
					]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid md:grid-cols-2 gap-4",
				children: bookings.map((booking) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "rounded-2xl border-slate-200 shadow-sm hover:border-[#0056D2]/30 transition overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "pb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-base font-black",
									children: booking.patientName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 mt-1 flex items-center gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }),
										" ",
										new Date(booking.scheduledAt).toLocaleString()
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-xl",
									children: booking.symptoms || "No symptoms provided"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-700 mt-1",
									children: [
										"Fee: ₦",
										((booking.feeKobo ?? 0) / 100).toLocaleString("en-NG"),
										booking.hospitalShareKobo != null ? ` · Hospital share: ₦${(booking.hospitalShareKobo / 100).toLocaleString("en-NG")}` : ""
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-1 items-end",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HmoListBadge, {
										patientHmo: booking.patientHmo,
										hmoCoveredServices: booking.hmoCoveredServices
									}),
									booking.hmoEnrolleeId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded",
										children: booking.hmoEnrolleeId
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-blue-600 text-white text-[10px]",
										children: booking.status
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 p-2.5 rounded-xl bg-blue-50 border border-blue-50 text-[11px] text-[#0056D2] font-medium",
							children: booking.hmoStatus
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-black text-slate-700 flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }),
										" Check if service/drug is covered for ",
										booking.patientHmo,
										":"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										placeholder: "e.g. Paracetamol 500mg, FBC, Chest Xray, MRI Brain",
										value: selectedBookingId === booking.id ? serviceToCheck : "",
										onChange: (e) => {
											setSelectedBookingId(booking.id);
											setServiceToCheck(e.target.value);
										},
										className: "text-xs h-9 bg-white"
									})
								}),
								selectedBookingId === booking.id && serviceToCheck && serviceToCheck.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HmoCoverageBadge, {
									hospitalId: booking.hospitalId,
									bookingId: booking.id,
									patientHmo: booking.patientHmo,
									serviceName: serviceToCheck
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-slate-500",
									children: "Doctor sees: COVERED / NOT COVERED only. No price. If NOT COVERED, click \"Send Alert to HMO Desk\"."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [booking.status === "awaiting_doctor" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => navigate({
									to: "/consult/$bookingId",
									params: { bookingId: booking.id }
								}),
								variant: "outline",
								className: "flex-1 rounded-xl text-xs font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-4 h-4 mr-1" }), " Join Video Call"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => handleComplete(booking.id),
								className: "flex-1 bg-[#00A69C] hover:bg-[#00A69C]/90 text-white rounded-xl text-xs font-black",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 mr-1" }), " Complete"]
							})]
						})]
					})]
				}, booking.id))
			})
		]
	});
}
//#endregion
export { HospitalTelemedicinePage as component };
