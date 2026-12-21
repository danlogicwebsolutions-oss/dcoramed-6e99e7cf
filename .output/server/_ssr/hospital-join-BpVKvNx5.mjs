import { v as lazyRouteComponent, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-join-BpVKvNx5.js
var $$splitComponentImporter = () => import("./hospital-join-DM4FK3So.mjs");
var Route = createFileRoute("/_authenticated/hospital-join")({
	validateSearch: (search) => ({ token: typeof search.token === "string" ? search.token : "" }),
	head: () => ({ meta: [
		{ title: "Join Your Hospital Team — D-Coramed" },
		{
			name: "description",
			content: "Accept your hospital staff invitation on D-Coramed and open your department workstation."
		},
		{
			property: "og:title",
			content: "Join Your Hospital Team — D-Coramed"
		},
		{
			property: "og:description",
			content: "Accept your hospital staff invitation and start working in your department."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
