import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/patient-record.functions-DNDhpvzO.js
/**
* Returns the caller's patient record id, creating or claiming it as needed.
*
* `patients.email` is unique, so a row created during a guest checkout (or an
* earlier import) with the same address blocked signed-in patients from
* creating their own record — which silently broke "add a medical record".
* An unclaimed row matching the caller's own email is linked to them here.
*/
var getOrCreatePatient = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => d ?? {}).handler(createSsrRpc("5bc55a680b66f571bfded332b4fd32e27228bb91a2393111558e7a4a8352fe48"));
//#endregion
export { getOrCreatePatient as t };
