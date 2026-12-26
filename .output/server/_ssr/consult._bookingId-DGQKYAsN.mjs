import { b as createFileRoute, y as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
require_jsx_runtime();
var $$splitComponentImporter = () => import("./consult._bookingId-DCy2_SRh.mjs");
var Route = createFileRoute("/consult/$bookingId")({
	head: () => ({ meta: [{ title: "Secure Consulting Room — D-Coramed" }, {
		name: "description",
		content: "Encrypted peer-to-peer video consultation room with e-prescription pad, controlled-drug interceptor, and cryptographically signed prescription output."
	}] }),
	validateSearch: (s) => ({
		reference: typeof s.reference === "string" ? s.reference : void 0,
		trxref: typeof s.trxref === "string" ? s.trxref : void 0
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
