import { v as lazyRouteComponent, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/booking-BWad5ZgP.js
var $$splitComponentImporter = () => import("./booking-gzUSWqYY.mjs");
var Route = createFileRoute("/booking")({
	validateSearch: (search) => ({
		provider: typeof search.provider === "string" ? search.provider : void 0,
		hospital: typeof search.hospital === "string" ? search.hospital : void 0
	}),
	head: () => ({
		meta: [
			{ title: "Book a Consultation — D-Coramed" },
			{
				name: "description",
				content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment."
			},
			{
				property: "og:title",
				content: "Book a Consultation — D-Coramed"
			},
			{
				property: "og:description",
				content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://www.dcoramed.com/booking"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: "Book a Consultation — D-Coramed"
			},
			{
				name: "twitter:description",
				content: "Schedule an online consultation with a verified Nigerian doctor. Transparent pricing and secure payment."
			}
		],
		links: [{
			rel: "canonical",
			href: "https://www.dcoramed.com/booking"
		}]
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
