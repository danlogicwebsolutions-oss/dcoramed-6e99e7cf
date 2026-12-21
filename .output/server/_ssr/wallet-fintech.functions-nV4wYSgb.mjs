import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createSsrRpc } from "./createSsrRpc-hw3ZfnqM.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/wallet-fintech.functions-nV4wYSgb.js
/** Paystack public key is publishable; served from server env. */
var getPaystackPublicKey = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("de9332c862ed1c8baae442930d01be855dfbe156943ab86cc0ec12737b1db263"));
/** Verify the reference with Paystack, then credit only the caller's own wallet with the amount Paystack actually captured. */
var verifyWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ reference: stringType().min(6).max(120) }).parse(d)).handler(createSsrRpc("bbc8d5bb6483c5f1c2f592a71cbb2e2cd8873107c39af9f68e16a41c1c0b2ed7"));
var getAdminWalletOverview = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("42c5fb99118f96beee084e4aeb70b435996186aa8fb439e9752387c82b328d80"));
//#endregion
export { getPaystackPublicKey as n, verifyWalletTopup as r, getAdminWalletOverview as t };
