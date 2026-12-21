import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { Pn as CircleCheck, Pt as LoaderCircle, b as TriangleAlert, v as Upload } from "../_libs/lucide-react.mjs";
import { n as IMAGE_TYPES, o as validateUploadFile, t as DOCUMENT_TYPES } from "./credential-requirements-DB0Z1_x7.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/file-upload-JPws5g5E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FileUpload({ bucket, folder = "misc", label, accept = "image/*,application/pdf", value, imagesOnly, hint, onChange, onUploaded }) {
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [problem, setProblem] = (0, import_react.useState)(null);
	const ref = (0, import_react.useRef)(null);
	async function pick(file) {
		setProblem(null);
		const invalid = validateUploadFile(file, imagesOnly ? IMAGE_TYPES : DOCUMENT_TYPES, 8);
		if (invalid) {
			setProblem(invalid);
			toast.error(invalid);
			return;
		}
		setBusy(true);
		const { data: auth } = await supabase.auth.getUser();
		if (!auth.user) {
			setBusy(false);
			setProblem("Your session expired. Sign out, sign back in, and upload again.");
			toast.error("Your session expired. Please sign in again before uploading.");
			return;
		}
		const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
		const path = `${auth.user.id}/${folder}/${crypto.randomUUID()}.${ext || "bin"}`;
		const { error } = await supabase.storage.from(bucket).upload(path, file, {
			cacheControl: "3600",
			upsert: false,
			contentType: file.type
		});
		setBusy(false);
		if (error) {
			const msg = uploadHint(error.message);
			setProblem(msg);
			return toast.error(msg);
		}
		onChange(`${bucket}/${path}`);
		await onUploaded?.(`${bucket}/${path}`, file.name);
		toast.success("File uploaded securely.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-sm font-medium text-primary",
				children: label
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: hint
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref,
						type: "file",
						accept,
						className: "hidden",
						onChange: (e) => e.target.files?.[0] && pick(e.target.files[0])
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: () => ref.current?.click(),
						disabled: busy,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), busy ? "Uploading..." : value ? "Replace file" : "Choose file"]
					}),
					value && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-xs text-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Stored"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] text-muted-foreground",
						children: [
							imagesOnly ? "JPG · PNG · WEBP" : "PDF · JPG · PNG · WEBP",
							" · max ",
							8,
							" MB"
						]
					})
				]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex items-start gap-1.5 text-xs text-destructive",
				role: "alert",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 mt-0.5 shrink-0" }),
					" ",
					problem
				]
			}),
			value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[10px] text-muted-foreground break-all",
				children: value
			})
		]
	});
}
/**
* Storage rejections are opaque ("invalid or incompatible schema"). Translate
* them into something a doctor can actually act on.
*/
function uploadHint(message) {
	const m = message.toLowerCase();
	if (/schema|incompatible/.test(m)) return "Upload blocked by the secure document store. Sign out and back in, then retry — if it repeats, contact support@dcoramed.com quoting “credential upload”.";
	if (/row-level|policy|permission|unauthor|denied/.test(m)) return "You don't have permission to upload here. Make sure you're signed in with your practitioner account, then try again.";
	if (/exceeded|payload|too large/.test(m)) return `That file is too large. Compress it to under 8 MB and retry.`;
	if (/network|fetch|timeout/.test(m)) return "Network interrupted the upload. Check your connection and try again.";
	if (/already exists|duplicate/.test(m)) return "A file with that name already exists. Rename the file and upload again.";
	return `Upload failed: ${message}`;
}
/** Generate a short-lived signed URL for a stored file (path like `bucket/key`). */
async function getSignedFileUrl(storedPath, expiresIn = 300) {
	if (!storedPath) return null;
	const [bucket, ...rest] = storedPath.split("/");
	const key = rest.join("/");
	if (!bucket || !key) return null;
	const { data, error } = await supabase.storage.from(bucket).createSignedUrl(key, expiresIn);
	if (error) return null;
	return data.signedUrl;
}
//#endregion
export { getSignedFileUrl as n, FileUpload as t };
