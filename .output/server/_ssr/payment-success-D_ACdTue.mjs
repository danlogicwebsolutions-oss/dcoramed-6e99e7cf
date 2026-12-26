import { b as createFileRoute, y as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-success-D_ACdTue.js
var $$splitComponentImporter = () => import("./payment-success-o7aLzevl.mjs");
var Route = createFileRoute("/payment-success")({
	validateSearch: (search) => ({
		booking: typeof search.booking === "string" ? search.booking : void 0,
		reference: typeof search.reference === "string" ? search.reference : typeof search.trxref === "string" ? search.trxref : void 0
	}),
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
