import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/public-directory.functions-B3-u0kXA.js
var listPublicProviders = createServerFn({ method: "GET" }).handler(createSsrRpc("78f3eb4e14ec33d4d65a3ee72d09d2bdd88b1a9ef3e6cf7fa619de18cfbfd85f"));
var listPublicHospitals = createServerFn({ method: "GET" }).handler(createSsrRpc("ccc35d479a21f72284b7d8a63a3858f0b307422f22b7878ecbda947989d13b4f"));
//#endregion
export { listPublicProviders as n, listPublicHospitals as t };
