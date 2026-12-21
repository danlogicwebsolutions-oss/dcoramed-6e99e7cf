import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { p as UserRound } from "../_libs/lucide-react.mjs";
import { n as getSignedFileUrl } from "./file-upload-JPws5g5E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-avatar-BhgM5fYu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Renders a stored profile photo (path like `bucket/key`) via a short-lived
* signed URL, falling back to initials so people stay recognisable.
*/
function ProfileAvatar({ path, name, className = "h-10 w-10" }) {
	const [url, setUrl] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setUrl(null);
		if (path) getSignedFileUrl(path).then((u) => {
			if (!cancelled) setUrl(u);
		});
		return () => {
			cancelled = true;
		};
	}, [path]);
	const initials = (name ?? "").trim().split(/\s+/u).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${className} shrink-0 overflow-hidden rounded-full border border-border bg-muted grid place-items-center text-xs font-semibold text-primary`,
		children: url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: url,
			alt: name ? `${name} profile photo` : "Profile photo",
			className: "h-full w-full object-cover"
		}) : initials ? initials : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-1/2 w-1/2 text-muted-foreground" })
	});
}
//#endregion
export { ProfileAvatar as t };
