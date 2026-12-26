import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { H as ShieldCheck, k as Stethoscope, m as UserRound } from "../_libs/lucide-react.mjs";
import { a as SiteHeader, i as SiteFooter } from "./site-header-CPjR2Uvi.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as getSignedFileUrl, t as FileUpload } from "./file-upload-CpDk58Ef.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-17BonmaC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-mvibwasi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Profile() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen premium-backdrop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-2xl px-4 py-12 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass-panel rounded-2xl p-6 flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-7 w-7" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] uppercase tracking-[0.25em] text-accent font-semibold",
							children: "Account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl md:text-4xl font-bold gradient-text tracking-tight",
							children: "Profile Photo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground mt-1 text-sm",
							children: "Securely upload or replace your photo — stored in the D-Coramed secure cloud."
						})
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					defaultValue: "patient",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
							className: "grid grid-cols-3 w-full",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "patient",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-4 w-4 mr-1.5" }), "Patient"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "provider",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stethoscope, { className: "h-4 w-4 mr-1.5" }), "Doctor/Facility"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "admin",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 mr-1.5" }), "Admin"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "patient",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoEditor, {
								table: "patients",
								folder: "patients"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "provider",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoEditor, {
								table: "providers",
								folder: "providers"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "admin",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPhotoNote, {})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function PhotoEditor({ table, folder }) {
	const [email, setEmail] = (0, import_react.useState)("");
	const [record, setRecord] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const column = table === "patients" ? "avatar_url" : "photo_url";
	async function lookup() {
		if (!email.trim()) return;
		setBusy(true);
		const { data, error } = await supabase.from(table).select("*").eq("email", email.trim().toLowerCase()).maybeSingle();
		setBusy(false);
		if (error) return toast.error(error.message);
		if (!data) return toast.error("No account found for that email.");
		setRecord(data);
		const url = await getSignedFileUrl(data[column]);
		setPreview(url);
	}
	async function savePhoto(path) {
		if (!record) return;
		const update = { [column]: path };
		const { error } = await supabase.from(table).update(update).eq("id", record.id);
		if (error) return toast.error(error.message);
		setRecord({
			...record,
			[column]: path
		});
		const url = await getSignedFileUrl(path);
		setPreview(url);
		toast.success("Profile photo updated.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass-panel rounded-2xl p-6 mt-4 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Account Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				type: "email",
				placeholder: "you@example.com",
				value: email,
				onChange: (e) => setEmail(e.target.value)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: lookup,
				disabled: busy,
				children: "Find"
			})]
		})] }), record && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-4 pt-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-20 w-20 rounded-full bg-muted overflow-hidden border border-border flex items-center justify-center",
				children: preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: preview,
					alt: record.full_name,
					className: "h-full w-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-8 w-8 text-muted-foreground" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-semibold text-primary",
				children: record.full_name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs text-muted-foreground",
				children: record.email
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUpload, {
			bucket: "avatars",
			folder,
			label: "Upload new profile photo",
			accept: "image/*",
			value: record[column] ?? "",
			onChange: savePhoto
		})] })]
	});
}
function AdminPhotoNote() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "glass-panel rounded-2xl p-6 mt-4 text-sm text-muted-foreground",
		children: "Administrator profile photos are managed alongside the internal admin identity. Once full authentication is enabled, administrators will upload their photo here using the same secure storage bucket."
	});
}
//#endregion
export { Profile as component };
