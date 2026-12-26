import { b as createFileRoute, y as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as listPublicProviders } from "./public-directory.functions-B3-u0kXA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._providerId-BdWFFb0P.js
var $$splitComponentImporter = () => import("./p._providerId-BPXsUFbS.mjs");
var SITE = "https://www.dcoramed.com";
var OG_IMAGE = `${SITE}/og-image.jpg`;
var Route = createFileRoute("/p/$providerId")({
	loader: async ({ params }) => {
		try {
			const p = (await listPublicProviders()).find((r) => r.id === params.providerId) ?? null;
			return {
				name: p?.fullName ?? null,
				specialty: p?.specialty ?? null
			};
		} catch {
			return {
				name: null,
				specialty: null
			};
		}
	},
	head: ({ params, loaderData }) => {
		const name = loaderData?.name;
		const specialty = loaderData?.specialty;
		const title = name ? `${name}${specialty ? ` — ${specialty}` : ""} | Book Online — D-Coramed` : "Book a Verified Provider — D-Coramed";
		const description = name ? `Book a secure online consultation with ${name}${specialty ? `, ${specialty}` : ""} — verified and active on D-Coramed, Nigeria's telemedicine marketplace.` : "Create your D-Coramed patient account and book an online consultation with this verified provider.";
		const url = `${SITE}/p/${params.providerId}`;
		return {
			meta: [
				{ title },
				{
					name: "description",
					content: description
				},
				{
					property: "og:title",
					content: title
				},
				{
					property: "og:description",
					content: description
				},
				{
					property: "og:type",
					content: "profile"
				},
				{
					property: "og:url",
					content: url
				},
				{
					property: "og:image",
					content: OG_IMAGE
				},
				{
					name: "twitter:card",
					content: "summary_large_image"
				},
				{
					name: "twitter:title",
					content: title
				},
				{
					name: "twitter:description",
					content: description
				},
				{
					name: "twitter:image",
					content: OG_IMAGE
				},
				...name ? [] : [{
					name: "robots",
					content: "noindex"
				}]
			],
			links: [{
				rel: "canonical",
				href: url
			}]
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
