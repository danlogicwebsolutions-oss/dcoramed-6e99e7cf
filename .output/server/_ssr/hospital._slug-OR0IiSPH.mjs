import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { w as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Rt as MapPin, ur as Building2 } from "../_libs/lucide-react.mjs";
import { t as Route } from "./hospital._slug-Dm7IWo31.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital._slug-OR0IiSPH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HospitalProfile() {
	const { slug } = Route.useParams();
	const navigate = useNavigate();
	const [h, setH] = (0, import_react.useState)(null);
	const [doctors, setDoctors] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("hospitals").select("*").or(`slug.eq.${slug},id.eq.${slug}`).maybeSingle();
			setH(data);
			if (data) {
				const { data: d } = await supabase.from("hospital_staff").select("*").eq("hospital_id", data.id).limit(20);
				setDoctors(d ?? []);
			}
		})();
	}, [slug]);
	if (h === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-center",
		children: "Loading hospital..."
	});
	if (!h) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-8 text-center",
		children: "Hospital not found."
	});
	const fee = (h.online_consultation_fee_kobo ?? 5e5) / 100;
	const logo = h.logo_path?.startsWith("http") ? h.logo_path : h.logo_path ? supabase.storage.from("hospital-logos").getPublicUrl(h.logo_path.replace("hospital-logos/", "")).data.publicUrl : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-4xl mx-auto p-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-4 items-center",
				children: [logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: logo,
					className: "w-24 h-24 rounded-2xl object-cover",
					alt: h.name
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-24 h-24 rounded-2xl bg-blue-50 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-10 h-10 text-[#0056D2]" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-bold",
						children: h.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted-foreground flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4" }),
							h.city,
							" • ",
							h.address
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-[#0056D2] mt-1",
						children: [
							"₦",
							fee.toLocaleString(),
							" / Online Consultation"
						]
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.about || "Verified hospital on D-Coramed." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				className: "bg-[#00A69C] h-12 text-base w-full sm:w-auto",
				onClick: () => navigate({
					to: "/booking",
					search: { hospital: h.id }
				}),
				children: ["Book Consultation — ₦", fee.toLocaleString()]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-xl font-bold pt-4",
				children: ["Doctors at ", h.name]
			}),
			doctors.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No doctors listed yet — you can still book a general consultation with this hospital."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid md:grid-cols-3 gap-3",
				children: doctors.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border rounded-xl p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: d.full_name || d.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: d.specialty || d.role || "Doctor"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							className: "mt-2 w-full",
							onClick: () => navigate({
								to: "/booking",
								search: { provider: d.id }
							}),
							children: "Book"
						})
					]
				}, d.id))
			})
		]
	});
}
//#endregion
export { HospitalProfile as component };
