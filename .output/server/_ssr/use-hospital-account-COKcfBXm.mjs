import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-hospital-account-COKcfBXm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* True when the signed-in account belongs to a hospital (owner, hospital role,
* or listed in hospital_staff). Such accounts see only the hospital workflow —
* independent-provider tools (onboarding, credentials, earnings, availability…)
* are hidden. Independent practice requires a separate email/account.
*/
function useHospitalAccount() {
	const { user, roles } = useAuth();
	const byRole = roles.includes("hospital_admin") || roles.includes("hospital_staff");
	const [state, setState] = (0, import_react.useState)({
		loading: !byRole,
		isHospital: byRole
	});
	(0, import_react.useEffect)(() => {
		if (byRole) {
			setState({
				loading: false,
				isHospital: true
			});
			return;
		}
		if (!user) {
			setState({
				loading: false,
				isHospital: false
			});
			return;
		}
		let cancelled = false;
		(async () => {
			const [{ count: staff }, { count: owned }] = await Promise.all([supabase.from("hospital_staff").select("id", {
				head: true,
				count: "exact"
			}).eq("user_id", user.id), supabase.from("hospitals").select("id", {
				head: true,
				count: "exact"
			}).eq("owner_user_id", user.id)]);
			if (!cancelled) setState({
				loading: false,
				isHospital: (staff ?? 0) + (owned ?? 0) > 0
			});
		})();
		return () => {
			cancelled = true;
		};
	}, [user, byRole]);
	return state;
}
//#endregion
export { useHospitalAccount as t };
