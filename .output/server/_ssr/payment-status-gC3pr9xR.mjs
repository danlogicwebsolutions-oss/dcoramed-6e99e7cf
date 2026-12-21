import { v as lazyRouteComponent, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-status-gC3pr9xR.js
var $$splitComponentImporter = () => import("./payment-status-qXGc50kS.mjs");
var Route = createFileRoute("/_authenticated/payment-status")({
	validateSearch: (search) => ({ booking: typeof search.booking === "string" ? search.booking : void 0 }),
	head: () => ({ meta: [
		{ title: "Payment Status — D-Coramed" },
		{
			name: "description",
			content: "Track each step of your D-Coramed consultation payment and retry safely if something failed."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
