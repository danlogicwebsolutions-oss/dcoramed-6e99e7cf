import { v as lazyRouteComponent, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-inventory-C61pWf7q.js
var $$splitComponentImporter = () => import("./hospital-inventory-w7LdRQSZ.mjs");
var Route = createFileRoute("/_authenticated/hospital-inventory")({
	head: () => ({ meta: [
		{ title: "Hospital Drug Store & Inventory — D-Coramed" },
		{
			name: "description",
			content: "Hospital drug store: administrators add medicines and set prices, staff record incoming and outgoing stock, and every movement is tracked for accurate accounting."
		},
		{
			property: "og:title",
			content: "Hospital Drug Store & Inventory — D-Coramed"
		},
		{
			property: "og:description",
			content: "Drug records, prices, stock in and stock out in one place."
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
var naira = (kobo) => `₦${(kobo / 100).toLocaleString("en-NG", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
})}`;
//#endregion
export { naira as n, Route as t };
