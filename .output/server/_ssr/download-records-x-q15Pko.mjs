import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { H as ShieldCheck, ft as Pill, k as Stethoscope, kn as Download, mn as FlaskConical, vn as FileText } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as downloadRecordsPdf, i as downloadPrescriptionsPdf, o as downloadVisitSummaryPdf, r as downloadLabResultsPdf } from "./pdf-C-44_IUe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/download-records-x-q15Pko.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DownloadRecords() {
	const { user, profile } = useAuth();
	const [patientId, setPatientId] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const name = profile?.full_name ?? user?.email ?? "Patient";
	(0, import_react.useEffect)(() => {
		if (!user) return;
		supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle().then(({ data }) => setPatientId(data?.id ?? null));
	}, [user?.id]);
	async function run(kind) {
		if (!user) return;
		setBusy(kind);
		try {
			const auditFor = async (entityTypes) => {
				const { data } = await supabase.from("clinical_audit_logs").select("action, entity_type, entity_id, actor_role, booking_id, created_at").eq("patient_user_id", user.id).in("entity_type", entityTypes).order("created_at", { ascending: false }).limit(200);
				return data ?? [];
			};
			if (kind === "prescriptions") {
				const { data, error } = await supabase.from("prescriptions").select("*, providers(full_name)").eq("patient_user_id", user.id).order("created_at", { ascending: false });
				if (error) throw error;
				downloadPrescriptionsPdf(name, data ?? [], await auditFor(["prescription"]));
			} else if (kind === "labs") {
				const { data, error } = await supabase.from("lab_orders").select("*").eq("patient_user_id", user.id).order("created_at", { ascending: false });
				if (error) throw error;
				downloadLabResultsPdf(name, data ?? [], await auditFor(["lab_order"]));
			} else if (kind === "visits") {
				if (!patientId) throw new Error("No patient profile yet");
				const { data, error } = await supabase.from("bookings").select("*, providers(full_name)").eq("patient_id", patientId).order("created_at", { ascending: false });
				if (error) throw error;
				downloadVisitSummaryPdf(name, data ?? [], await auditFor([
					"booking",
					"consult_message",
					"consultation_log"
				]));
			} else {
				if (!patientId) throw new Error("No patient profile yet");
				const { data, error } = await supabase.from("ehr_records").select("*").eq("patient_id", patientId).order("created_at", { ascending: false });
				if (error) throw error;
				downloadRecordsPdf(name, data ?? [], await auditFor(["ehr_record"]));
			}
			toast.success("PDF downloaded");
		} catch (e) {
			toast.error(e?.message ?? "Download failed");
		} finally {
			setBusy(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl p-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-5 w-5 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold text-primary",
						children: "Download my records"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-2 inline-flex items-center gap-1 rounded-full bg-accent/10 text-accent text-[11px] px-2 py-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3 w-3" }), " RLS-scoped to you"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Row-level security ensures only your own rows are queried — even if this page is inspected. PDFs are generated in your browser and never leave your device unless you share them."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					{
						key: "prescriptions",
						icon: Pill,
						title: "Prescription history",
						desc: "Every medication your D-Coramed providers have issued."
					},
					{
						key: "labs",
						icon: FlaskConical,
						title: "Laboratory results",
						desc: "Requested tests, clinical notes, and posted results."
					},
					{
						key: "visits",
						icon: Stethoscope,
						title: "Visit summary",
						desc: "All bookings with provider, schedule, status and payment."
					},
					{
						key: "records",
						icon: FileText,
						title: "Personal health records",
						desc: "Your self-entered allergies, vitals, diagnoses and notes."
					}
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "h-4 w-4 text-accent" }), t.title]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: t.desc })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => run(t.key),
					disabled: busy === t.key,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }),
						" ",
						busy === t.key ? "Preparing…" : "Download PDF"
					]
				}) })] }, t.key))
			})
		]
	});
}
//#endregion
export { DownloadRecords as component };
