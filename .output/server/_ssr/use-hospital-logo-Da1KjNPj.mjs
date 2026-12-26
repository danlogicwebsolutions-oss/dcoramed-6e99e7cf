import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-hospital-logo-Da1KjNPj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var cache = /* @__PURE__ */ new Map();
/**
* Resolves a signed URL for a hospital's uploaded logo. Returns null while
* loading, when no logo has been uploaded, or when the file cannot be read.
*/
function useHospitalLogo(logoPath) {
	const [url, setUrl] = (0, import_react.useState)(() => logoPath ? cache.get(logoPath) ?? null : null);
	(0, import_react.useEffect)(() => {
		let active = true;
		if (!logoPath) {
			setUrl(null);
			return;
		}
		const cached = cache.get(logoPath);
		if (cached) {
			setUrl(cached);
			return;
		}
		supabase.storage.from("hospital-logos").createSignedUrl(logoPath, 3600).then(({ data }) => {
			if (!active || !data?.signedUrl) return;
			cache.set(logoPath, data.signedUrl);
			setUrl(data.signedUrl);
		});
		return () => {
			active = false;
		};
	}, [logoPath]);
	return url;
}
/** Drops a cached signed URL so a freshly uploaded logo shows immediately. */
function clearHospitalLogoCache(logoPath) {
	if (logoPath) cache.delete(logoPath);
	else cache.clear();
}
//#endregion
export { useHospitalLogo as n, clearHospitalLogoCache as t };
