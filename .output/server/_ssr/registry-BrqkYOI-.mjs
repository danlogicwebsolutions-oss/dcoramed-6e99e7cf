import "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Body } from "../_libs/react-email__body.mjs";
import { t as Button } from "../_libs/react-email__button.mjs";
import { t as Container } from "../_libs/react-email__container.mjs";
import { t as Head } from "../_libs/react-email__head.mjs";
import { t as Heading } from "../_libs/react-email__heading.mjs";
import { t as Hr } from "../_libs/react-email__hr.mjs";
import { t as Html } from "../_libs/react-email__html.mjs";
import { t as Link } from "../_libs/react-email__link.mjs";
import { t as Preview } from "../_libs/react-email__preview.mjs";
import { t as Section } from "../_libs/react-email__section.mjs";
import { t as Text } from "../_libs/react-email__text.mjs";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var BRAND = {
	navy: "#0F172A",
	navySoft: "#1E293B",
	teal: "#14B8A6",
	tealDark: "#2F7DE1",
	slate: "#475569",
	border: "#E2E8F0",
	siteName: "D-Coramed",
	operator: "Dan Logic Web Solutions",
	supportEmail: "danlogicwebsolutions@dcoramed.com",
	cac: "CAC BNR: 9473019",
	ndpc: "NDPC/DCP/12884"
};
var main$3 = {
	backgroundColor: "#ffffff",
	fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
	color: BRAND.navy
};
var container$3 = {
	maxWidth: "560px",
	margin: "0 auto",
	padding: "24px"
};
var header = {
	backgroundColor: BRAND.navy,
	borderRadius: "14px",
	padding: "22px 24px",
	marginBottom: "24px"
};
var brandName = {
	color: "#ffffff",
	fontSize: "20px",
	fontWeight: 700,
	letterSpacing: "1px",
	margin: "0"
};
var brandTag = {
	color: BRAND.teal,
	fontSize: "10px",
	letterSpacing: "3px",
	textTransform: "uppercase",
	margin: "4px 0 0"
};
var h1$3 = {
	fontSize: "22px",
	fontWeight: 700,
	color: BRAND.navy,
	margin: "0 0 12px"
};
var paragraph = {
	fontSize: "15px",
	lineHeight: "24px",
	color: BRAND.slate,
	margin: "0 0 14px"
};
var button$3 = {
	backgroundColor: BRAND.teal,
	color: "#062521",
	fontWeight: 700,
	fontSize: "14px",
	borderRadius: "10px",
	padding: "13px 24px",
	textDecoration: "none",
	display: "inline-block"
};
var card = {
	border: `1px solid ${BRAND.border}`,
	borderRadius: "12px",
	padding: "16px 18px",
	margin: "0 0 18px"
};
var rowLabel = {
	fontSize: "12px",
	color: "#94A3B8",
	textTransform: "uppercase",
	letterSpacing: "1px",
	margin: "0"
};
var rowValue = {
	fontSize: "15px",
	color: BRAND.navy,
	fontWeight: 600,
	margin: "2px 0 12px"
};
var footer$3 = {
	fontSize: "11px",
	lineHeight: "18px",
	color: "#94A3B8",
	borderTop: `1px solid ${BRAND.border}`,
	paddingTop: "16px",
	marginTop: "8px"
};
var Email$12 = ({ name, portalUrl = "https://dcoramed.com/dashboard", profileNumber }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: "Your D-Coramed account is ready — secure, NDPA-compliant care." }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Healthcare Technology Portal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Heading, {
						style: h1$3,
						children: [
							"Welcome",
							name ? `, ${name}` : "",
							" 👋"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "Your D-Coramed account is active. You can now book MDCN-verified doctors, hold encrypted consultations, and access your health records securely."
					}),
					profileNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							"Your profile number is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profileNumber }),
							". Quote it when contacting support."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "22px 0" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: portalUrl,
							style: button$3,
							children: "Open my portal"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" is operated by ",
							BRAND.operator,
							". ",
							BRAND.cac,
							" · ",
							BRAND.ndpc,
							".",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Care is delivered by independently licensed practitioners. Questions? ",
							BRAND.supportEmail
						]
					})
				]
			})
		})
	]
});
var template$12 = {
	component: Email$12,
	subject: "Welcome to D-Coramed",
	displayName: "Welcome",
	previewData: {
		name: "Adaeze",
		profileNumber: "DCM-001042"
	}
};
var Email$11 = ({ patientName, providerName = "your provider", scheduledAt, modality = "Video consultation", amountNgn, reference, consultUrl = "https://dcoramed.com/appointments" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: "Your D-Coramed consultation is confirmed." }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Appointment Confirmed"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: "Your consultation is confirmed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [patientName ? `Hi ${patientName}, ` : "Hi, ", "your booking has been confirmed. Please join a few minutes early with a stable connection."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: card,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Provider"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: providerName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "When"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: scheduledAt ?? "See your portal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: modality
							}),
							amountNgn != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Amount paid"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: rowValue,
								children: ["₦", amountNgn.toLocaleString()]
							})] }) : null,
							reference ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Payment reference"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: {
									...rowValue,
									marginBottom: 0
								},
								children: reference
							})] }) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "4px 0 22px" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: consultUrl,
							style: button$3,
							children: "View my appointment"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "This email contains no clinical details by design. Diagnoses, prescriptions and notes stay inside your encrypted D-Coramed record."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Need help? ",
							BRAND.supportEmail
						]
					})
				]
			})
		})
	]
});
var template$11 = {
	component: Email$11,
	subject: "Your D-Coramed consultation is confirmed",
	displayName: "Booking confirmation",
	previewData: {
		patientName: "Adaeze",
		providerName: "Dr. Chidi Okafor",
		scheduledAt: "Tue, 12 Aug 2026 · 10:30 WAT",
		modality: "Video consultation",
		amountNgn: 15e3,
		reference: "DCM-1754900000-A1B2C3"
	}
};
var Email$10 = ({ patientName, orderType = "Pharmacy order", orderRef, fulfillerName, status = "Received", ordersUrl = "https://dcoramed.com/prescriptions" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: "Your D-Coramed order has been received." }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Order Update"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Heading, {
						style: h1$3,
						children: [orderType, " confirmed"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [patientName ? `Hi ${patientName}, ` : "Hi, ", "we've logged your order. You can track its progress in your portal at any time."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: card,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Order type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: orderType
							}),
							orderRef ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Reference"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: orderRef
							})] }) : null,
							fulfillerName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Fulfilled by"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: fulfillerName
							})] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: {
									...rowValue,
									marginBottom: 0
								},
								children: status
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "4px 0 22px" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: ordersUrl,
							style: button$3,
							children: "Track my order"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "Medication names, dosages and results are never included in email. They remain in your encrypted D-Coramed record."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Need help? ",
							BRAND.supportEmail
						]
					})
				]
			})
		})
	]
});
var template$10 = {
	component: Email$10,
	subject: "Your D-Coramed order is confirmed",
	displayName: "Order confirmation",
	previewData: {
		patientName: "Adaeze",
		orderType: "Pharmacy order",
		orderRef: "RX-88213",
		fulfillerName: "HealthPlus Pharmacy, Lekki",
		status: "Received — awaiting dispatch"
	}
};
var Email$9 = ({ providerName, decision = "approved", reason, portalUrl = "https://dcoramed.com/dashboard" }) => {
	const approved = decision === "approved";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
		lang: "en",
		dir: "ltr",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: approved ? "Your D-Coramed provider account is approved." : "Update on your D-Coramed provider application." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
				style: main$3,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
					style: container$3,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							style: header,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: brandName,
								children: "D-CORAMED"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: brandTag,
								children: "Credential Review"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
							style: h1$3,
							children: approved ? "Your practice is verified" : "Your application needs attention"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: paragraph,
							children: [providerName ? `Dear ${providerName}, ` : "Hello, ", approved ? "our compliance team has verified your credentials. You can now publish availability, run consultations and receive split payouts." : "we were unable to approve your application at this time."]
						}),
						!approved && reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: paragraph,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Reviewer note:" }),
								" ",
								reason
							]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							style: { margin: "22px 0" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								href: portalUrl,
								style: button$3,
								children: approved ? "Go to my provider portal" : "Review my application"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: footer$3,
							children: [
								BRAND.siteName,
								" · operated by ",
								BRAND.operator,
								" · ",
								BRAND.cac,
								" · ",
								BRAND.ndpc,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Compliance queries: ",
								BRAND.supportEmail
							]
						})
					]
				})
			})
		]
	});
};
var template$9 = {
	component: Email$9,
	subject: (data) => data?.decision === "rejected" ? "Update on your D-Coramed provider application" : "Your D-Coramed provider account is approved",
	displayName: "Provider approval decision",
	previewData: {
		providerName: "Dr. Chidi Okafor",
		decision: "approved"
	}
};
var Email$8 = ({ providerName = "Doctor", patientRef, scheduledAt, amountNgn, inboxUrl = "https://dcoramed.com/booking-inbox" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: "A new D-Coramed consultation request is waiting for you." }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "New Booking Request"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: "You have a new consultation request"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							"Hi ",
							providerName,
							", a patient has requested a consultation with you. Review and confirm it from your booking inbox."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: card,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Patient reference"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: patientRef ?? "See your portal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Requested time"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: scheduledAt ?? "See your portal"
							}),
							amountNgn != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Your share"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: {
									...rowValue,
									marginBottom: 0
								},
								children: ["₦", amountNgn.toLocaleString()]
							})] }) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "4px 0 22px" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: inboxUrl,
							style: button$3,
							children: "Open booking inbox"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "No patient identity or clinical detail is included in this email by design. Everything stays inside the encrypted D-Coramed record."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"Need help? ",
							BRAND.supportEmail
						]
					})
				]
			})
		})
	]
});
var template$8 = {
	component: Email$8,
	subject: "New D-Coramed consultation request",
	displayName: "Provider booking alert",
	previewData: {
		providerName: "Dr. Chidi Okafor",
		patientRef: "DCM-001042",
		scheduledAt: "Tue, 12 Aug 2026 · 10:30 WAT",
		amountNgn: 12750
	}
};
var Email$7 = ({ alertTitle = "Platform alert", severity = "warning", kind = "system", message, occurredAt, contextLines = [] }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: `D-Coramed ${severity} alert: ${alertTitle}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: `${severity} · operations alert`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: alertTitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: message || "An operational event needs your attention."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: card,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Alert type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: kind
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Severity"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: severity
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Occurred at"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowValue,
								children: occurredAt ?? "just now"
							}),
							contextLines.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: rowLabel,
								children: "Context"
							}), contextLines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: {
									...rowValue,
									fontWeight: 400,
									marginBottom: "6px"
								},
								children: line
							}, line))] }) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "Full history, occurrence counts and acknowledgement live in the admin alert log inside your platform console."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" internal operations · ",
							BRAND.operator
						]
					})
				]
			})
		})
	]
});
var template$7 = {
	component: Email$7,
	subject: (d) => `[D-Coramed ${String(d?.severity ?? "alert").toUpperCase()}] ${d?.alertTitle ?? "Platform alert"}`,
	displayName: "Admin operations alert",
	previewData: {
		alertTitle: "AI triage failed",
		severity: "critical",
		kind: "triage_failure",
		message: "The triage model returned an unparsable response.",
		occurredAt: "Tue, 4 Aug 2026 · 17:05 WAT",
		contextLines: [
			"patient_user_id: 3f0c…a91",
			"turns: 4",
			"status: 502"
		]
	}
};
var COPY = {
	upload_received: {
		heading: "We received your document",
		body: "A new credential document has been added to your D-Coramed verification file. Nothing else is needed for this file unless our team asks for a clearer copy.",
		preview: "D-Coramed received a credential document"
	},
	documents_submitted: {
		heading: "Your credentials are in the review queue",
		body: "Thank you — your credential file has been submitted. Our compliance team reviews submissions against the MDCN, CAC and NDPC registers.",
		preview: "Your D-Coramed credentials are under review"
	},
	document_viewed: {
		heading: "A reviewer opened your documents",
		body: "A D-Coramed verification administrator has opened one of your uploaded credential documents as part of the review. This message is a transparency notice — no action is required.",
		preview: "A reviewer opened your D-Coramed credentials"
	},
	approved: {
		heading: "Your practice is verified",
		body: "Our compliance team has verified your credentials. You can now publish availability, run consultations and receive split payouts.",
		preview: "Your D-Coramed provider account is approved"
	},
	rejected: {
		heading: "Your application needs attention",
		body: "We were unable to approve your credential file as submitted. Upload clearer or updated documents and resubmit — it goes straight back into the queue.",
		preview: "Update on your D-Coramed provider application"
	},
	licence_expiring: {
		heading: "Your practising licence expires soon",
		body: "Our automated credential checker flagged your practising licence as nearing expiry. Renew it with the MDCN/SMOH and upload the new document to your credential file so your verified status never lapses.",
		preview: "Your D-Coramed practising licence expires soon"
	},
	licence_expired: {
		heading: "Your practising licence has expired",
		body: "Our automated credential checker found that your practising licence has passed its expiry date. Upload a renewed licence now — your verification and ability to accept bookings lapse until it is replaced.",
		preview: "Action required: your practising licence has expired"
	}
};
var Email$6 = ({ providerName, event = "documents_submitted", statusLabel = "Under review", detail, reason, occurredAt, missingItems = [], portalUrl = "https://dcoramed.com/credentials" }) => {
	const copy = COPY[event] ?? COPY.documents_submitted;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
		lang: "en",
		dir: "ltr",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: copy.preview }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
				style: main$3,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
					style: container$3,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							style: header,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: brandName,
								children: "D-CORAMED"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
								style: brandTag,
								children: "Credential verification"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
							style: h1$3,
							children: copy.heading
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: paragraph,
							children: [providerName ? `Dear ${providerName}, ` : "Hello, ", copy.body]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							style: card,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowLabel,
									children: "Current status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowValue,
									children: statusLabel
								}),
								detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowLabel,
									children: "Detail"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: {
										...rowValue,
										fontWeight: 400
									},
									children: detail
								})] }) : null,
								reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowLabel,
									children: "Reviewer note"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: {
										...rowValue,
										fontWeight: 400
									},
									children: reason
								})] }) : null,
								occurredAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowLabel,
									children: "Recorded at"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowValue,
									children: occurredAt
								})] }) : null,
								missingItems.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
									style: rowLabel,
									children: "Still outstanding"
								}), missingItems.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
									style: {
										...rowValue,
										fontWeight: 400,
										marginBottom: "4px"
									},
									children: ["• ", m]
								}, m))] }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							style: { margin: "22px 0" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								href: portalUrl,
								style: button$3,
								children: "Open my credential file"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: footer$3,
							children: [
								BRAND.siteName,
								" · operated by ",
								BRAND.operator,
								" · ",
								BRAND.cac,
								" · ",
								BRAND.ndpc,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Compliance queries: ",
								BRAND.supportEmail
							]
						})
					]
				})
			})
		]
	});
};
var template$6 = {
	component: Email$6,
	subject: (d) => {
		return (COPY[d?.event ?? "documents_submitted"] ?? COPY.documents_submitted).preview;
	},
	displayName: "Credential status update",
	previewData: {
		providerName: "Dr Amaka Obi",
		event: "documents_submitted",
		statusLabel: "Under review",
		detail: "3 field(s) submitted for review",
		occurredAt: "Wed, 5 Aug 2026 · 14:20 WAT",
		missingItems: ["NDPC registration certificate"]
	}
};
/**
* Generic NDPA-safe booking lifecycle notice (consultation started, queue
* position, reschedule, cancellation). No clinical detail ever appears here —
* the caller supplies plain, already-sanitised copy.
*/
var Email$5 = ({ heading = "D-Coramed update", bodyText = "", ctaUrl, ctaLabel = "Open D-Coramed" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: heading }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Telemedicine"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: heading
					}),
					String(bodyText).split("\n").filter((line) => line.trim().length > 0).map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: line
					}, i)),
					ctaUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "22px 0" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: ctaUrl,
							style: button$3,
							children: ctaLabel
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"No clinical details are shared by email (NDPA 2023)."
						]
					})
				]
			})
		})
	]
});
var template$5 = {
	component: Email$5,
	subject: (data) => data?.subject || data?.heading || "D-Coramed update",
	displayName: "Booking lifecycle notice",
	previewData: {
		heading: "Your consultation room is open",
		bodyText: "Your consultation has started automatically.",
		ctaUrl: "https://dcoramed.com/appointments",
		ctaLabel: "Join the consulting room"
	}
};
/** Internal routing email for a public support / contact form submission. */
var Email$4 = ({ reference, fullName, fromEmail, phone, topic, message, consentText }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: `New support message from ${fullName ?? "a visitor"}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Support inbox"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: "New support message"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: ["Reference: ", reference ?? "—"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Name:" }),
							" ",
							fullName ?? "—",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Email:" }),
							" ",
							fromEmail ?? "—",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Phone:" }),
							" ",
							phone || "—",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Topic:" }),
							" ",
							topic ?? "—"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: {
							...paragraph,
							whiteSpace: "pre-wrap"
						},
						children: message ?? ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							"Consent captured: ",
							consentText ?? "—",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							BRAND.siteName,
							" · ",
							BRAND.operator
						]
					})
				]
			})
		})
	]
});
var template$4 = {
	component: Email$4,
	subject: (data) => `[D-Coramed support] ${String(data?.topic ?? "enquiry").replace(/_/gu, " ")} — ${data?.fullName ?? "visitor"}`,
	displayName: "Support message (internal)",
	previewData: {
		reference: "00000000-0000-0000-0000-000000000000",
		fullName: "Ada Obi",
		fromEmail: "ada@example.com",
		topic: "patient_support",
		message: "I need help with my booking."
	}
};
/**
* Hospital staff invitation. Carries no clinical or personal health data —
* only the workplace, the job role and the one-time join link.
*/
var Email$3 = ({ hospitalName = "your hospital", roleLabel = "staff member", fullName, joinUrl = "https://www.dcoramed.com/hospital-join", inviteCode = "", loginEmail = "", tempPassword = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: `You are invited to join ${hospitalName} on D-Coramed` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Hospital workflow"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Heading, {
						style: h1$3,
						children: ["You have been invited to ", hospitalName]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							fullName ? `Hello ${fullName}, ` : "Hello, ",
							"the administrator of ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: hospitalName }),
							" has invited you to work on D-Coramed as a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: roleLabel }),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "Click the button below, sign in (or create your account) with this same email address, and your department workstation opens automatically."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "22px 0" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							href: joinUrl,
							style: button$3,
							children: "Accept invitation"
						})
					}),
					loginEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							"Sign-in email: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: loginEmail }),
							tempPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Temporary password: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: tempPassword }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Please change this password after your first sign-in."
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}), "Use the D-Coramed password you already have for this email address."] })
						]
					}) : null,
					inviteCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							"If the button does not work, open ",
							joinUrl,
							" and paste this invitation code:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: inviteCode })
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "This invitation expires in 14 days. If you were not expecting it, simply ignore this email."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc
						]
					})
				]
			})
		})
	]
});
var template$3 = {
	component: Email$3,
	subject: (data) => `You're invited to join ${data?.hospitalName || "a hospital"} on D-Coramed`,
	displayName: "Hospital staff invitation",
	previewData: {
		hospitalName: "Coramed Specialist Hospital",
		roleLabel: "Receptionist",
		fullName: "Chinwe Okafor",
		joinUrl: "https://www.dcoramed.com/hospital-join?token=example-token",
		inviteCode: "example-token",
		loginEmail: "chinwe@example.com",
		tempPassword: "Kbfjrtq-4821"
	}
};
/**
* Receipt for a hospital bill paid online. Carries the visit's charges only —
* no diagnosis, no clinical notes.
*/
var Email$2 = ({ patientName, hospitalName = "the hospital", invoiceNumber = "", amount = "", paidAt = "", items = [] }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: `Payment received — ${hospitalName}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Hospital billing"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: "Payment received"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							patientName ? `Hello ${patientName}, ` : "Hello, ",
							hospitalName,
							" has received your payment",
							amount ? ` of ${amount}` : "",
							invoiceNumber ? ` for bill ${invoiceNumber}` : "",
							paidAt ? ` on ${paidAt}` : "",
							". This email is your receipt."
						]
					}),
					items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						style: { margin: "18px 0" },
						children: items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
							style: paragraph,
							children: [
								it.description ?? "Item",
								it.quantity && it.quantity > 1 ? ` × ${it.quantity}` : "",
								" — ",
								it.amount ?? ""
							]
						}, i))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							"Keep this receipt for your records. If anything looks wrong, contact ",
							hospitalName,
							" directly."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: { borderColor: BRAND.border } }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc
						]
					})
				]
			})
		})
	]
});
var template$2 = {
	component: Email$2,
	subject: (data) => `Payment received — ${data?.hospitalName || "your hospital bill"}`,
	displayName: "Hospital bill receipt",
	previewData: {
		patientName: "Ada Obi",
		hospitalName: "Vicar Hospital",
		invoiceNumber: "INV-000241",
		amount: "₦18,500",
		paidAt: "4 September 2026, 6:12 pm",
		items: [
			{
				description: "Doctor consultation",
				quantity: 1,
				amount: "₦10,000"
			},
			{
				description: "Malaria parasite test",
				quantity: 1,
				amount: "₦4,500"
			},
			{
				description: "Pharmacy dispensing",
				quantity: 2,
				amount: "₦4,000"
			}
		]
	}
};
/** Welcome + login details for a patient registered at a hospital reception. */
var Email$1 = ({ fullName, hospitalName = "your hospital", fileNumber = "", loginId = "", tempPassword = "", loginUrl = "https://dcoramed.com/auth", bookUrl = "https://dcoramed.com/booking" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: `Your D-CORAMED account for ${hospitalName} is ready` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: "Patient account"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: "Welcome to D-CORAMED"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: paragraph,
						children: [
							fullName ? `Hello ${fullName}, ` : "Hello, ",
							"your patient account for ",
							hospitalName,
							" is ready."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: {
							background: "#F8FAFC",
							border: `1px solid ${BRAND.border}`,
							borderRadius: 8,
							padding: 16,
							margin: "16px 0"
						},
						children: [
							fileNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: paragraph,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hospital file number:" }),
									" ",
									fileNumber
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: paragraph,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Login:" }),
									" ",
									loginId
								]
							}),
							tempPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: paragraph,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Temporary password:" }),
									" ",
									tempPassword
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
								style: paragraph,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sign in at:" }),
									" ",
									loginUrl
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: "Please change your password after your first sign-in."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						href: bookUrl,
						style: {
							background: "#0E7490",
							color: "#FFFFFF",
							padding: "12px 20px",
							borderRadius: 8,
							fontWeight: 600
						},
						children: "Book Consultation Now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hr, { style: {
						borderColor: BRAND.border,
						marginTop: 24
					} }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							BRAND.siteName,
							" · operated by ",
							BRAND.operator,
							" · ",
							BRAND.cac,
							" · ",
							BRAND.ndpc
						]
					})
				]
			})
		})
	]
});
var template$1 = {
	component: Email$1,
	subject: (data) => `Your D-CORAMED account for ${data?.hospitalName || "your hospital"} is ready`,
	displayName: "Patient welcome (hospital registration)",
	previewData: {
		fullName: "Ada Obi",
		hospitalName: "Vicar Specialist Hospital",
		fileNumber: "VIC-000123",
		loginId: "ada@example.com",
		tempPassword: "Obi4821-7302"
	}
};
/** Hospital-wide message to registered patients. */
var Email = ({ hospitalName = "Your hospital", title = "A message from your hospital", message = "", fullName }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Preview, { children: title }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$3,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$3,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						style: header,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandName,
							children: "D-CORAMED"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
							style: brandTag,
							children: hospitalName
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$3,
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: paragraph,
						children: fullName ? `Hello ${fullName},` : "Hello,"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: {
							...paragraph,
							whiteSpace: "pre-line"
						},
						children: message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: footer$3,
						children: [
							"Sent by ",
							hospitalName,
							" via D-CORAMED."
						]
					})
				]
			})
		})
	]
});
var template = {
	component: Email,
	subject: (d) => `${d.hospitalName ?? "Your hospital"}: ${d.title ?? "Announcement"}`,
	displayName: "Hospital broadcast",
	previewData: {
		hospitalName: "Vicar Hospital",
		title: "Free BP check this Saturday",
		message: "Come in between 9am and 1pm."
	}
};
var SignupEmail = ({ siteName, siteUrl, recipient, confirmationUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: darkModeCss$2 }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Preview, { children: ["Confirm your email for ", siteName] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$2,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$2,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$2,
						children: "Confirm your email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text$2,
						children: [
							"Thanks for signing up for",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								href: siteUrl,
								style: link,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: siteName })
							}),
							"!"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text$2,
						children: [
							"Please confirm your email address (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								href: `mailto:${recipient}`,
								style: link,
								children: recipient
							}),
							") by clicking the button below:"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "dm-btn",
						style: button$2,
						href: confirmationUrl,
						children: "Verify Email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer$2,
						children: "If you didn't create an account, you can safely ignore this email."
					})
				]
			})
		})
	]
});
var main$2 = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container$2 = { padding: "20px 25px" };
var h1$2 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text$2 = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var link = {
	color: "inherit",
	textDecoration: "underline"
};
var button$2 = {
	backgroundColor: "#000000",
	color: "#ffffff",
	fontSize: "14px",
	border: "1px solid #000000",
	borderRadius: "8px",
	padding: "12px 20px",
	textDecoration: "none"
};
var footer$2 = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var darkModeCss$2 = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`;
var RecoveryEmail = ({ siteName, confirmationUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: darkModeCss$1 }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Preview, { children: ["Reset your password for ", siteName] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main$1,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container$1,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1$1,
						children: "Reset your password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text$1,
						children: [
							"We received a request to reset your password for ",
							siteName,
							". Click the button below to choose a new password."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "dm-btn",
						style: button$1,
						href: confirmationUrl,
						children: "Reset Password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer$1,
						children: "If you didn't request a password reset, you can safely ignore this email. Your password will not be changed."
					})
				]
			})
		})
	]
});
var main$1 = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container$1 = { padding: "20px 25px" };
var h1$1 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text$1 = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var button$1 = {
	backgroundColor: "#000000",
	color: "#ffffff",
	fontSize: "14px",
	border: "1px solid #000000",
	borderRadius: "8px",
	padding: "12px 20px",
	textDecoration: "none"
};
var footer$1 = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var darkModeCss$1 = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`;
var MagicLinkEmail = ({ siteName, confirmationUrl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Html, {
	lang: "en",
	dir: "ltr",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: darkModeCss }) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Preview, { children: ["Your login link for ", siteName] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Body, {
			style: main,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Container, {
				style: container,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
						style: h1,
						children: "Your login link"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, {
						style: text,
						children: [
							"Click the button below to log in to ",
							siteName,
							". This link will expire shortly."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "dm-btn",
						style: button,
						href: confirmationUrl,
						children: "Log In"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
						style: footer,
						children: "If you didn't request this link, you can safely ignore this email."
					})
				]
			})
		})
	]
});
var main = {
	backgroundColor: "#ffffff",
	fontFamily: "Arial, sans-serif"
};
var container = { padding: "20px 25px" };
var h1 = {
	fontSize: "22px",
	fontWeight: "bold",
	color: "#000000",
	margin: "0 0 20px"
};
var text = {
	fontSize: "14px",
	color: "#55575d",
	lineHeight: "1.5",
	margin: "0 0 25px"
};
var button = {
	backgroundColor: "#000000",
	color: "#ffffff",
	fontSize: "14px",
	border: "1px solid #000000",
	borderRadius: "8px",
	padding: "12px 20px",
	textDecoration: "none"
};
var footer = {
	fontSize: "12px",
	color: "#999999",
	margin: "30px 0 0"
};
var darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`;
var registry_exports = /* @__PURE__ */ __exportAll({ TEMPLATES: () => TEMPLATES });
/**
* Template registry — maps template names to their React Email components.
* Import and register new templates here after creating them in this directory.
*
* Example:
*   import { template as welcomeTemplate } from './welcome'
*   // then add to TEMPLATES: 'welcome': welcomeTemplate
*/
var TEMPLATES = {
	"hospital-broadcast": template,
	welcome: template$12,
	"booking-confirmation": template$11,
	"order-confirmation": template$10,
	"provider-decision": template$9,
	"credential-status": template$6,
	"provider-booking-alert": template$8,
	"admin-alert": template$7,
	"lifecycle-notice": template$5,
	"support-message": template$4,
	"hospital-invite": template$3,
	"hospital-bill-receipt": template$2,
	"patient-welcome": template$1,
	signup: {
		component: SignupEmail,
		subject: "Confirm your D-Coramed account",
		displayName: "Signup confirmation",
		previewData: {
			siteName: "D-Coramed",
			siteUrl: "https://dcoramed.com",
			recipient: "patient@example.com",
			confirmationUrl: "https://dcoramed.com/auth"
		}
	},
	recovery: {
		component: RecoveryEmail,
		subject: "Reset your D-Coramed password",
		displayName: "Password reset",
		previewData: {
			siteName: "D-Coramed",
			siteUrl: "https://dcoramed.com",
			recipient: "patient@example.com",
			confirmationUrl: "https://dcoramed.com/auth"
		}
	},
	"magic-link": {
		component: MagicLinkEmail,
		subject: "Your D-Coramed sign-in link",
		displayName: "Magic link",
		previewData: {
			siteName: "D-Coramed",
			siteUrl: "https://dcoramed.com",
			recipient: "patient@example.com",
			confirmationUrl: "https://dcoramed.com/auth"
		}
	}
};
//#endregion
export { SignupEmail as a, RecoveryEmail as i, registry_exports as n, MagicLinkEmail as r, TEMPLATES as t };
