import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Pt as LoaderCircle, Zn as Building2, v as Upload } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-C-lmQ_lA.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as useHospitalLogo, t as clearHospitalLogoCache } from "./use-hospital-logo-De3tFTtZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-branding-settings-B13LZMTH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OnlineConsultationFeeSettings(_props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border rounded-2xl p-4 space-y-3 bg-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-semibold",
			children: "Online Consultation Fee"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Hospital-wide online consultation fee settings are unavailable. No fee changes have been saved."
		})]
	});
}
function HospitalBrandingSettings({ ctx }) {
	const hospital = ctx.hospital;
	const fileRef = (0, import_react.useRef)(null);
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		tagline: "",
		address: "",
		phone: "",
		email: "",
		website: ""
	});
	const [logoPath, setLogoPath] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const logoUrl = useHospitalLogo(logoPath);
	(0, import_react.useEffect)(() => {
		if (!hospital) return;
		setForm({
			name: hospital.name ?? "",
			tagline: hospital.tagline ?? "",
			address: hospital.address ?? "",
			phone: hospital.phone ?? "",
			email: hospital.email ?? "",
			website: hospital.website ?? ""
		});
		setLogoPath(hospital.logo_path ?? null);
	}, [hospital]);
	const set = (key) => (e) => setForm((f) => ({
		...f,
		[key]: e.target.value
	}));
	async function handleSave() {
		if (!hospital) return;
		if (!form.name.trim()) {
			toast.error("Your hospital needs a name.");
			return;
		}
		setSaving(true);
		const { error } = await supabase.from("hospitals").update({
			name: form.name.trim(),
			tagline: form.tagline.trim() || null,
			address: form.address.trim() || null,
			phone: form.phone.trim() || null,
			email: form.email.trim() || null,
			website: form.website.trim() || null
		}).eq("id", hospital.id);
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Branding saved. Every staff screen now shows these details.");
		await ctx.refresh();
	}
	async function handleLogo(file) {
		if (!hospital) return;
		if (file.size > 5 * 1024 * 1024) {
			toast.error("Please choose a logo smaller than 5 MB.");
			return;
		}
		setUploading(true);
		const ext = file.name.split(".").pop()?.toLowerCase() || "png";
		const path = `${hospital.id}/logo-${Date.now()}.${ext}`;
		const { error: uploadError } = await supabase.storage.from("hospital-logos").upload(path, file, {
			upsert: true,
			contentType: file.type || void 0
		});
		if (uploadError) {
			setUploading(false);
			toast.error(uploadError.message);
			return;
		}
		const { error } = await supabase.from("hospitals").update({ logo_path: path }).eq("id", hospital.id);
		setUploading(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		clearHospitalLogoCache();
		setLogoPath(path);
		toast.success("Logo updated.");
		await ctx.refresh();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[2fr_1fr]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Hospital details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "These details replace the placeholder text on admin, reception, nurse, doctor, lab and pharmacy screens." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "hb-name",
							children: "Hospital name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "hb-name",
							value: form.name,
							onChange: set("name"),
							placeholder: "e.g. Coral Specialist Hospital"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "hb-tagline",
							children: "Tagline"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "hb-tagline",
							value: form.tagline,
							onChange: set("tagline"),
							placeholder: "e.g. Compassionate care, every day"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "hb-address",
							children: "Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "hb-address",
							value: form.address,
							onChange: set("address"),
							rows: 2,
							placeholder: "Street, city, state"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "hb-phone",
						children: "Phone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "hb-phone",
						value: form.phone,
						onChange: set("phone"),
						placeholder: "080..."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "hb-email",
						children: "Email"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "hb-email",
						type: "email",
						value: form.email,
						onChange: set("email"),
						placeholder: "info@yourhospital.com"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "hb-website",
							children: "Website"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "hb-website",
							value: form.website,
							onChange: set("website"),
							placeholder: "https://yourhospital.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleSave,
							disabled: saving || !hospital,
							children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : null, " Save branding"]
						})
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Logo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Square PNG or JPG works best. Up to 5 MB." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: logoUrl ?? "/assets/dcoramed-logo-ClounTB5.png",
							alt: form.name ? `${form.name} logo` : "Hospital logo",
							className: "h-20 w-20 rounded-xl border object-contain"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm text-muted-foreground",
							children: logoUrl ? "Your logo is live on all staff screens." : "Using the D-Coramed mark until you upload one."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/png,image/jpeg,image/webp,image/svg+xml",
						className: "hidden",
						onChange: (e) => {
							const file = e.target.files?.[0];
							if (file) handleLogo(file);
							e.target.value = "";
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => fileRef.current?.click(),
						disabled: uploading || !hospital,
						children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mr-2 h-4 w-4" }), "Upload logo"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-start gap-2 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), "Only hospital administrators can change branding. Staff see it automatically the next time their screen loads."]
					})
				]
			})] }),
			hospital ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnlineConsultationFeeSettings, { hospitalId: hospital.id })
			}) : null
		]
	});
}
//#endregion
export { HospitalBrandingSettings as t };
