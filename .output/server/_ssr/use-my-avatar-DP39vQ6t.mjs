import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-my-avatar-DP39vQ6t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Loads and uploads the signed-in user's profile photo (private avatars bucket, path stored on profiles.avatar_url). */
function useMyAvatar() {
	const { user } = useAuth();
	const [url, setUrl] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle();
		const path = data?.avatar_url;
		if (!path) return setUrl(null);
		if (/^https?:/.test(path)) return setUrl(path);
		const { data: s } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
		setUrl(s?.signedUrl ?? null);
	}, [user]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const upload = async (file) => {
		if (!user) throw new Error("Please sign in again");
		if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
		if (file.size > 5 * 1024 * 1024) throw new Error("Photo must be under 5 MB");
		setBusy(true);
		try {
			const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
			const path = `${user.id}/profile-${Date.now()}.${ext}`;
			const { error } = await supabase.storage.from("avatars").upload(path, file, {
				upsert: true,
				contentType: file.type
			});
			if (error) throw error;
			const { error: e2 } = await supabase.from("profiles").update({ avatar_url: path }).eq("id", user.id);
			if (e2) throw e2;
			await load();
		} finally {
			setBusy(false);
		}
	};
	return {
		url,
		busy,
		upload
	};
}
//#endregion
export { useMyAvatar as t };
