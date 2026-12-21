globalThis.__nitro_main__ = import.meta.url;
import { a as FastResponse, n as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { t as HookableCore } from "./_libs/hookable.mjs";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/_headers": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"30-DoWe5dTNg/sl7ylnF6jnuMgcTwY\"",
		"mtime": "2026-11-12T06:28:28.787Z",
		"size": 48,
		"path": "../public/_headers"
	},
	"/_redirects": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"26-L2X/+uPY51l+ZPugnGx0b0zpNgk\"",
		"mtime": "2026-11-12T06:28:28.846Z",
		"size": 38,
		"path": "../public/_redirects"
	},
	"/llms.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"56a-txHdgi7E5DJiDLm6iWkQubLaYuU\"",
		"mtime": "2026-11-12T06:28:28.954Z",
		"size": 1386,
		"path": "../public/llms.txt"
	},
	"/login-team.jpg": {
		"type": "image/jpeg",
		"etag": "\"5e184-zVzOea71OX+eko2iM357tx3FH8A\"",
		"mtime": "2026-11-12T06:28:29.087Z",
		"size": 385412,
		"path": "../public/login-team.jpg"
	},
	"/manifest.json": {
		"type": "application/json",
		"etag": "\"187-zVRtMZNQqKvCpg+C7KxBXY0Fl90\"",
		"mtime": "2026-11-12T06:28:29.303Z",
		"size": 391,
		"path": "../public/manifest.json"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"2f2-BKWbt4UXwpZATewmkT/4nkfFIMw\"",
		"mtime": "2026-11-12T06:28:29.306Z",
		"size": 754,
		"path": "../public/manifest.webmanifest"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"365-E0LxhbOxxk7JQC5XM0K9vBeXRN4\"",
		"mtime": "2026-11-12T06:28:29.305Z",
		"size": 869,
		"path": "../public/robots.txt"
	},
	"/sw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33f-yw74SRBjRTYlUdDC+6wmHyB1nBc\"",
		"mtime": "2026-11-12T06:28:29.307Z",
		"size": 831,
		"path": "../public/sw.js"
	},
	"/.well-known/assetlinks.json": {
		"type": "application/json",
		"etag": "\"122-uEKEoXIclZwdZF66XwbV9wd37as\"",
		"mtime": "2026-11-12T06:28:28.314Z",
		"size": 290,
		"path": "../public/.well-known/assetlinks.json"
	},
	"/icons/icon-maskable-512.png": {
		"type": "image/png",
		"etag": "\"346e-X9t+vlkysNFM1oFnPTqufaRw35o\"",
		"mtime": "2026-11-12T06:28:28.380Z",
		"size": 13422,
		"path": "../public/icons/icon-maskable-512.png"
	},
	"/images/doctors-3.jpg": {
		"type": "image/jpeg",
		"etag": "\"130e6-CPZJGPgGZAzimjE4IbNcwszoQUw\"",
		"mtime": "2026-11-12T06:28:28.492Z",
		"size": 78054,
		"path": "../public/images/doctors-3.jpg"
	},
	"/images/doctors-fallback.jpg": {
		"type": "image/jpeg",
		"etag": "\"164e3-kHxpH6QG86zhobCqRk0MObra0OM\"",
		"mtime": "2026-11-12T06:28:28.532Z",
		"size": 91363,
		"path": "../public/images/doctors-fallback.jpg"
	},
	"/images/hero-promo.jpg": {
		"type": "image/jpeg",
		"etag": "\"164e3-kHxpH6QG86zhobCqRk0MObra0OM\"",
		"mtime": "2026-11-12T06:28:28.734Z",
		"size": 91363,
		"path": "../public/images/hero-promo.jpg"
	},
	"/images/home-testimonial.jpg": {
		"type": "image/jpeg",
		"etag": "\"536ee-3HQ/Q+yxsyo7ymRMBycnFrwS79c\"",
		"mtime": "2026-11-12T06:28:28.832Z",
		"size": 341742,
		"path": "../public/images/home-testimonial.jpg"
	},
	"/assets/PieChart-Dp3pcXjd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8e2-lizKUo4zuzzHK5NIDuehW/hwGgY\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 43234,
		"path": "../public/assets/PieChart-Dp3pcXjd.js"
	},
	"/assets/StaffSessionBanner-CV6tg2az.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"792-l6PXs5FIC7btRSAGO6jvafNLj8A\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 1938,
		"path": "../public/assets/StaffSessionBanner-CV6tg2az.js"
	},
	"/assets/about-DJ0QUTb8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1416-l3W06g89MS5sEw7YTwC5JSyP8YY\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 5142,
		"path": "../public/assets/about-DJ0QUTb8.js"
	},
	"/dcoramed-logo.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:29.289Z",
		"size": 1118503,
		"path": "../public/dcoramed-logo.png"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:29.306Z",
		"size": 1118503,
		"path": "../public/favicon.png"
	},
	"/assets/access-log.functions-CBxqMQZe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-DpYE88JguyEbjeCrIwPBL8PMskg\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 322,
		"path": "../public/assets/access-log.functions-CBxqMQZe.js"
	},
	"/icons/icon-192.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:28.788Z",
		"size": 1118503,
		"path": "../public/icons/icon-192.png"
	},
	"/icons/icon-512.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:28.734Z",
		"size": 1118503,
		"path": "../public/icons/icon-512.png"
	},
	"/images/cac-logo.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:28.534Z",
		"size": 1118503,
		"path": "../public/images/cac-logo.png"
	},
	"/images/ndpc-logo.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:29.087Z",
		"size": 1118503,
		"path": "../public/images/ndpc-logo.png"
	},
	"/assets/access-logs-BUTLuJIt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b6-WSkQH5SK/Vok5kAqtw8JmoCim3M\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 2486,
		"path": "../public/assets/access-logs-BUTLuJIt.js"
	},
	"/assets/activity-BMqr6VsL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ea-h8Z3hY5nLPOxjTR7wGUBH9iRyrY\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 234,
		"path": "../public/assets/activity-BMqr6VsL.js"
	},
	"/assets/admin-C03jHK9l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a9af-8JyGzVdSmNMME2Cqbcz9do3Fvao\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 43439,
		"path": "../public/assets/admin-C03jHK9l.js"
	},
	"/assets/admin-alerts.functions-BZG8ovHw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bd-LWSuYQt7PlQpHBDgGz/v1nlTq98\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 445,
		"path": "../public/assets/admin-alerts.functions-BZG8ovHw.js"
	},
	"/assets/admin-emails-B7GEr3z4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f3c-sBsouxt0mpg7ZjGXS6C/l2T59lc\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 7996,
		"path": "../public/assets/admin-emails-B7GEr3z4.js"
	},
	"/assets/admin-payments-CSm0Hbwa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f92-K3nTmIXDXkLEx2W/9PszysdKLw0\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 8082,
		"path": "../public/assets/admin-payments-CSm0Hbwa.js"
	},
	"/assets/admin-onboarding-AN1WIdb-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b47-MvqrwshXTjRIy6ZpkSCTHBcUdBM\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 11079,
		"path": "../public/assets/admin-onboarding-AN1WIdb-.js"
	},
	"/assets/admin-verification-BsQj-TXs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71ee-qUEq3UjVEYRh5nJ9D3KQrkBJV7s\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 29166,
		"path": "../public/assets/admin-verification-BsQj-TXs.js"
	},
	"/assets/admin-wallet-overview-DLYo2Mh-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d51-WtSK5tsF+oVAWkZGEOaxk61P4qk\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 3409,
		"path": "../public/assets/admin-wallet-overview-DLYo2Mh-.js"
	},
	"/assets/admin.wallets-jBcTMRPf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-GDQYIBZmhFfoWMfu/x+FxGbilU8\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 323,
		"path": "../public/assets/admin.wallets-jBcTMRPf.js"
	},
	"/assets/alert-dialog-DRJosPjd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e97-0pNfU8wHH1cSmCzfouHia+bSe1g\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 3735,
		"path": "../public/assets/alert-dialog-DRJosPjd.js"
	},
	"/assets/appointments-Ds1tgkMB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1911-r0n6c3igkr20q0Uq7A4aFGca6FQ\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 6417,
		"path": "../public/assets/appointments-Ds1tgkMB.js"
	},
	"/assets/admin-hospitals-BhEfbzPI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0c-9Ds+bfDgEEclJIMsivoT5VHswaA\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 11788,
		"path": "../public/assets/admin-hospitals-BhEfbzPI.js"
	},
	"/assets/admin-login-B2mrnRY1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29ed-yknM7Om1i/2zftJdpBtK/xir0Qc\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 10733,
		"path": "../public/assets/admin-login-B2mrnRY1.js"
	},
	"/assets/arrow-left-BGKtu9Vq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-2yHzu7LPbvjakiKsXi+NZJrZz3o\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BGKtu9Vq.js"
	},
	"/assets/auth-D9_4Eky7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"39a3-u8pEiO3Zkkjmpe1NfMC2MN3zKhI\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 14755,
		"path": "../public/assets/auth-D9_4Eky7.js"
	},
	"/assets/audit-logs-DWONvtOg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b63-VhG3mB/VAIfLQoe7b16W4vzzzxo\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 7011,
		"path": "../public/assets/audit-logs-DWONvtOg.js"
	},
	"/assets/arrow-right-AlDZmTBC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-SwR+egrKSG6krLSaPgnOhZfIMUY\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 165,
		"path": "../public/assets/arrow-right-AlDZmTBC.js"
	},
	"/assets/auth-health-lYFg2_X3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ae9-YxrI6hOsGZ0rBwAvjVHVDo0OyRc\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 15081,
		"path": "../public/assets/auth-health-lYFg2_X3.js"
	},
	"/assets/auth-middleware-bj2SNp4Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9229-Jc+gEu1TWW77FAI19NemPq3u1Z4\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 37417,
		"path": "../public/assets/auth-middleware-bj2SNp4Q.js"
	},
	"/assets/auth-verify.functions-CUubMpki.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c7-Tpse8L1uq7akD/DH0nrrsFspNX8\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 199,
		"path": "../public/assets/auth-verify.functions-CUubMpki.js"
	},
	"/assets/auth-errors-BHJshd_R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"67b-Noufb3/7W6XSMWkyNHVLBWf2uW8\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 1659,
		"path": "../public/assets/auth-errors-BHJshd_R.js"
	},
	"/assets/availability-Dqma8R4f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"32d4-WfuAISAy9P7IVj08QOqI6e/uM7E\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 13012,
		"path": "../public/assets/availability-Dqma8R4f.js"
	},
	"/assets/baby-DWXOAsUY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18d-D1jANYEiPaHZPHo2XrkY65wGV9M\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 397,
		"path": "../public/assets/baby-DWXOAsUY.js"
	},
	"/assets/badge-check-Bcvqv5Xu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-eRbeCFEbgbdhVwGWumnXJzqtYZU\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 316,
		"path": "../public/assets/badge-check-Bcvqv5Xu.js"
	},
	"/assets/bank.functions-_y0IdjvC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-EdPZ57zCUQ+fJ0fyr7T36xxWP0E\"",
		"mtime": "2026-11-12T06:28:01.396Z",
		"size": 321,
		"path": "../public/assets/bank.functions-_y0IdjvC.js"
	},
	"/assets/bed-double-Cc51pkwh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-Ggd4iR6KCKCOhJGSCYqRWO3vY/8\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 297,
		"path": "../public/assets/bed-double-Cc51pkwh.js"
	},
	"/assets/book-consult-cgamP2hr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5aaa-g7Nsispz7ZQp6nkrBHF2oxqwU9Q\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 23210,
		"path": "../public/assets/book-consult-cgamP2hr.js"
	},
	"/assets/bell-5nBQ2XkF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"122-/gISHX0RyN4NwiJfEKUoFhaM7JI\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 290,
		"path": "../public/assets/bell-5nBQ2XkF.js"
	},
	"/assets/banknote-DLZzvi1A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f5-cUZiCTys53FqeAk6/Qiy+6SJsjM\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 245,
		"path": "../public/assets/banknote-DLZzvi1A.js"
	},
	"/assets/booking-BA-ivRka.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"475c-w2BbcpUYDvIO+PhpDmIprMf7zYU\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 18268,
		"path": "../public/assets/booking-BA-ivRka.js"
	},
	"/assets/booking-ops.functions-K3opPglU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a9-skGBvgLvvAhbSt+SjtWiXSpOT8c\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 681,
		"path": "../public/assets/booking-ops.functions-K3opPglU.js"
	},
	"/assets/booking-inbox-1u89B6ao.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"145a-XkWUrpJnOydBz3z2uJa34dcoO9w\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 5210,
		"path": "../public/assets/booking-inbox-1u89B6ao.js"
	},
	"/assets/book-open-B-b5bGYL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-9G3W+gzBBg2DcD7oR7tpH8PzLp0\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 279,
		"path": "../public/assets/book-open-B-b5bGYL.js"
	},
	"/assets/boxes-dxRJXkjd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"353-QjgMERcvnhi1hQdXDY/1wgwDVaE\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 851,
		"path": "../public/assets/boxes-dxRJXkjd.js"
	},
	"/assets/calendar-clock-v-NMeOPf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-HYIxRAFiVGDSAtIuAeRiaBdLXOA\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 378,
		"path": "../public/assets/calendar-clock-v-NMeOPf.js"
	},
	"/assets/button-Bsit5byv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ec1-pXvhWtiy0QdLP2olheXL02ROYnQ\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 3777,
		"path": "../public/assets/button-Bsit5byv.js"
	},
	"/assets/chart-column-D3OTg1gp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-57Zd2lcYYbwiM2+/FGeS1KkhedU\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 251,
		"path": "../public/assets/chart-column-D3OTg1gp.js"
	},
	"/assets/check-DBLP7qlT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-paxFc9nTsNTNk+0h4Pb0Pch/c4s\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 124,
		"path": "../public/assets/check-DBLP7qlT.js"
	},
	"/assets/checkbox-DfXYMEMW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1223-pYRtAdVkiK128+o3ELJPk4RwhkY\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 4643,
		"path": "../public/assets/checkbox-DfXYMEMW.js"
	},
	"/assets/chevron-down-BFUyiZwl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-TVI1tb771XihdkOOpzPs5xV+9UA\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BFUyiZwl.js"
	},
	"/assets/chevron-right-Bk_lDLqZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-WbwQ06DFRqoAt6z6sek9HIJ+Rp8\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 130,
		"path": "../public/assets/chevron-right-Bk_lDLqZ.js"
	},
	"/assets/circle-alert-BlxG4AL1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-P69x+XdUfbdzBhNmIDm2Z96pDSw\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 250,
		"path": "../public/assets/circle-alert-BlxG4AL1.js"
	},
	"/assets/circle-check-C_US1UQh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-ydqOyJpKItwZAN6O1hEGObeNSaI\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 178,
		"path": "../public/assets/circle-check-C_US1UQh.js"
	},
	"/assets/calculator-7A945CUh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"212-T944OHdZk7SyMGIhcOuYUfGt2Ac\"",
		"mtime": "2026-11-12T06:28:01.397Z",
		"size": 530,
		"path": "../public/assets/calculator-7A945CUh.js"
	},
	"/assets/circle-check-big-B3TUFsOz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c2-jNCdKwtoCJzJk4UKNNZrPxUYswo\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 194,
		"path": "../public/assets/circle-check-big-B3TUFsOz.js"
	},
	"/assets/circle-x-BBw2uCcv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cf-1U6oF0l974eqcomoiHZ2Nar1WlY\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 207,
		"path": "../public/assets/circle-x-BBw2uCcv.js"
	},
	"/assets/circle-zo9ZxhDJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-2bSl9viNMSja+GFsead1jKIDam8\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 130,
		"path": "../public/assets/circle-zo9ZxhDJ.js"
	},
	"/assets/client-Bkk0nMDI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31cbc-RNY+swSvZvr15a24dyqjdIsA/RY\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 203964,
		"path": "../public/assets/client-Bkk0nMDI.js"
	},
	"/assets/clock-B0_RTpoK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a9-WK69un+AybSCVvbrDq6roUcCOqQ\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 169,
		"path": "../public/assets/clock-B0_RTpoK.js"
	},
	"/assets/clinical-search-4N4w9LUT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a52-yYMrihWZYz2ZUVHkLCnEVyvFSDI\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 6738,
		"path": "../public/assets/clinical-search-4N4w9LUT.js"
	},
	"/assets/clsx-CjueKrWZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"170-hIN6XMVOMUzluNGmYPaM/SbauwQ\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 368,
		"path": "../public/assets/clsx-CjueKrWZ.js"
	},
	"/assets/consult._bookingId-C2NsSRqC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c54-vntoepTS0B61iaqCfBH3WGCKtlg\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 40020,
		"path": "../public/assets/consult._bookingId-C2NsSRqC.js"
	},
	"/assets/contact-BKAfUvq9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d87-1gdaXMKuV3Vvzq9zGstB2jTVZbg\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 7559,
		"path": "../public/assets/contact-BKAfUvq9.js"
	},
	"/assets/copy-C1aUebeW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ec-LLVFMHdlDgbhKrKV9UVXRUcbx3M\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 236,
		"path": "../public/assets/copy-C1aUebeW.js"
	},
	"/assets/createLucideIcon-DV3cfozG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4cc-sVAaapYnOvAodydrGIQLO1MsQI4\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 1228,
		"path": "../public/assets/createLucideIcon-DV3cfozG.js"
	},
	"/assets/credential-notify.functions-DsP2sXPK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c9-Q+yyqHuI6sv4Tiao46cLWsrdxKE\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 2505,
		"path": "../public/assets/credential-notify.functions-DsP2sXPK.js"
	},
	"/assets/credential-requirements-Fk8IVh7-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"220c-hI/ix9xnoXCw4+ua9/vZVaTLizQ\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 8716,
		"path": "../public/assets/credential-requirements-Fk8IVh7-.js"
	},
	"/assets/credentials-Bph2dSCU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f24-VzrSCwiuFBVpGhtkka5es/vXWUQ\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 16164,
		"path": "../public/assets/credentials-Bph2dSCU.js"
	},
	"/assets/credit-card-U47MVczT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cf-+V8D063bF67OOaBaNKrru9CFbxQ\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 207,
		"path": "../public/assets/credit-card-U47MVczT.js"
	},
	"/assets/csv-safe-CmtrGfms.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-2I0GVLbTupO6mJ/XS+KY32lmdzo\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 128,
		"path": "../public/assets/csv-safe-CmtrGfms.js"
	},
	"/assets/dashboard-KkMD6Eoq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"be7a-3VT77qwA8YNQoFyzFggpxsjMTg0\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 48762,
		"path": "../public/assets/dashboard-KkMD6Eoq.js"
	},
	"/assets/database-BkLGy29G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f3-Migvif0E7aTjsiMIlncbCLhPVFs\"",
		"mtime": "2026-11-12T06:28:01.398Z",
		"size": 243,
		"path": "../public/assets/database-BkLGy29G.js"
	},
	"/assets/disputes-CLGl8XSY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ec8-hO23GPlcJm2ytgReVDcBIxGzYZE\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 3784,
		"path": "../public/assets/disputes-CLGl8XSY.js"
	},
	"/assets/dist-CKep0qBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bde-v498AUptLN+75ZtFfm4LEdnH5Ek\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 3038,
		"path": "../public/assets/dist-CKep0qBh.js"
	},
	"/assets/dist-BOS6OKSE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7f62-nUl70zXONcXSXy9HODg+Q5b485s\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 32610,
		"path": "../public/assets/dist-BOS6OKSE.js"
	},
	"/assets/dist-CUdukQze.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e41-HoB3kRYwc2GVS0hlKkM2ELb9ksM\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 3649,
		"path": "../public/assets/dist-CUdukQze.js"
	},
	"/assets/dist-D8TZ7TOf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"280-v1YYpJZsHSWydkSMcteSBzYtwsw\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 640,
		"path": "../public/assets/dist-D8TZ7TOf.js"
	},
	"/assets/dist-DVQ1GTb7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"134d-D2ZzAgQSaWHldMhpue6AQE9GhLQ\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 4941,
		"path": "../public/assets/dist-DVQ1GTb7.js"
	},
	"/assets/dist-DkitAzbl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24a-6olSX+EXJfEyQsMtFDou0ZWBHF4\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 586,
		"path": "../public/assets/dist-DkitAzbl.js"
	},
	"/assets/dist-DrYfhPZg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29e-0CB+l0WMzsKzX3K97YRAQ/gyS4A\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 670,
		"path": "../public/assets/dist-DrYfhPZg.js"
	},
	"/assets/download-C-g6iIaJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-m4PqOjIunNcC80vIRl3FPmx4Q9s\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 232,
		"path": "../public/assets/download-C-g6iIaJ.js"
	},
	"/assets/download-records-BHG_jCcF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ef9-jQWjPMaonbCK7FHIROF3afHwblY\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 3833,
		"path": "../public/assets/download-records-BHG_jCcF.js"
	},
	"/assets/dcoramed-logo-ClounTB5.png": {
		"type": "image/png",
		"etag": "\"111127-m9mDqw/t/99hAaJSWpM8a8Qe7zI\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 1118503,
		"path": "../public/assets/dcoramed-logo-ClounTB5.png"
	},
	"/assets/earnings-Iu-FBdkH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1173-fLBrpZf07pyQDWdr90DbM8QwQLA\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 4467,
		"path": "../public/assets/earnings-Iu-FBdkH.js"
	},
	"/assets/earth-CqyuEMAF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189-mEHM/7hZdSsrIRKp9Q32Gom/oRE\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 393,
		"path": "../public/assets/earth-CqyuEMAF.js"
	},
	"/assets/email-preferences-cAO2VvGB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141d-XIn0PFjlbemv4Ij1ju40e8d+o/0\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 5149,
		"path": "../public/assets/email-preferences-cAO2VvGB.js"
	},
	"/assets/es2015-Da0KZab-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5524-4hWVnXMnLS90kw7JbxzuGiMTqGA\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 21796,
		"path": "../public/assets/es2015-Da0KZab-.js"
	},
	"/assets/external-link-Jq7SSv-s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-7QeGcJnZxLS7TIyMQ//sOcOYJFc\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 251,
		"path": "../public/assets/external-link-Jq7SSv-s.js"
	},
	"/assets/eye-KgE4Nh_m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"100-MjiE6qxVLS0QF/9Qi7L3UcfJsOk\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 256,
		"path": "../public/assets/eye-KgE4Nh_m.js"
	},
	"/assets/eye-off-DgGDdrSe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ae-hGP+E2tmRx/SolpuRBtZ28Kapzs\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 430,
		"path": "../public/assets/eye-off-DgGDdrSe.js"
	},
	"/assets/family-dashboard-CaZsVEaY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5e12-C/z/ZUMKjzISetKPKl9hOo7S/PE\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 24082,
		"path": "../public/assets/family-dashboard-CaZsVEaY.js"
	},
	"/assets/family-login-Ct11RC3y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"913-88uBwcskcxgg0Ck5D9llVOscrV8\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 2323,
		"path": "../public/assets/family-login-Ct11RC3y.js"
	},
	"/assets/family.functions-DQ6CqQBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21f-hO9kOnGR6Qj7oCXbA0f8XzHeOhs\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 543,
		"path": "../public/assets/family.functions-DQ6CqQBh.js"
	},
	"/assets/faq-BgvnfPQn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cc2-UIIEy+//59zGaRHnZPgQ3T7Hyv4\"",
		"mtime": "2026-11-12T06:28:01.399Z",
		"size": 11458,
		"path": "../public/assets/faq-BgvnfPQn.js"
	},
	"/assets/file-check-C0Wb8bgQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e-iU2fPQlqCIB0DKCR/9ZmMxTJNog\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 318,
		"path": "../public/assets/file-check-C0Wb8bgQ.js"
	},
	"/assets/file-check-corner-DomAN_Nw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b-5WvW3Ers1xhfuv/ZWXl/vs9t+DQ\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 315,
		"path": "../public/assets/file-check-corner-DomAN_Nw.js"
	},
	"/assets/file-text-BmCQjskG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-pLhqPcvTfgfcz0ZmI67de/LBitY\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 385,
		"path": "../public/assets/file-text-BmCQjskG.js"
	},
	"/assets/generateCategoricalChart-Bv1zRxfE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58c9f-s/qqssIfImJ1+RopXZaFjmiNSFM\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 363679,
		"path": "../public/assets/generateCategoricalChart-Bv1zRxfE.js"
	},
	"/assets/go-live-DE7pITDW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28e6-2hvJ1aTMdoHXNUS6/Ano8bz/8xg\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 10470,
		"path": "../public/assets/go-live-DE7pITDW.js"
	},
	"/assets/guide-Cjd1XsOQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8a2-gAccI+8EYq5+33JJu92yHnCxJm8\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 2210,
		"path": "../public/assets/guide-Cjd1XsOQ.js"
	},
	"/assets/forgot-password-DszAVj2T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"938-+XQNyRhBRoQ0PqEPohHR67KaFBk\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 2360,
		"path": "../public/assets/forgot-password-DszAVj2T.js"
	},
	"/assets/hero-consult-2-CGmq7sn4.jpg": {
		"type": "image/jpeg",
		"etag": "\"164e3-kHxpH6QG86zhobCqRk0MObra0OM\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 91363,
		"path": "../public/assets/hero-consult-2-CGmq7sn4.jpg"
	},
	"/assets/hero-consult-2-BTGtvsyP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3b-EtrMfKxSVz2wgBYl67MIgQiCLpc\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 59,
		"path": "../public/assets/hero-consult-2-BTGtvsyP.js"
	},
	"/assets/heart-PRmjNBbV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102-NvQ071FZZzom4BKrbQJ3PFIWmi8\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 258,
		"path": "../public/assets/heart-PRmjNBbV.js"
	},
	"/assets/hmo-tariffs-Cq8sPFuI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c91-Pe2W3GIrClgDIzdgl0AYHFJ5YsY\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 27793,
		"path": "../public/assets/hmo-tariffs-Cq8sPFuI.js"
	},
	"/assets/hmo-claims-C0CkHJjn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15f3-5y2Eira7doscZiTRbSRYbrxbqe8\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 5619,
		"path": "../public/assets/hmo-claims-C0CkHJjn.js"
	},
	"/assets/history-C8ogcCrl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ed-CE9FvjLEwYBkvkVVkIhVPNx/phM\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 237,
		"path": "../public/assets/history-C8ogcCrl.js"
	},
	"/assets/guides.online-consultation-prep-bRr7jdXe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f85-2jTo33reOXLUwwFk1n37qqSt1oI\"",
		"mtime": "2026-11-12T06:28:01.400Z",
		"size": 3973,
		"path": "../public/assets/guides.online-consultation-prep-bRr7jdXe.js"
	},
	"/assets/hospital-BZBXLHbf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b8b-vnuJ+PmN+mwnyW+0qtqmpq8VeG4\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 7051,
		"path": "../public/assets/hospital-BZBXLHbf.js"
	},
	"/assets/hospital-admin-MUVS-ubO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11844-ks3WyDGA4f9ZzW2RS6vH3yIw4bE\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 71748,
		"path": "../public/assets/hospital-admin-MUVS-ubO.js"
	},
	"/assets/hospital-accounts-DBdheAPe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"57ec-NV78q7ewezMHGJLgFMHbtgYYQWo\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 22508,
		"path": "../public/assets/hospital-accounts-DBdheAPe.js"
	},
	"/assets/hospital-admin.wallet-C8eESuCO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-6LGPFHW8b/1PmuKpxs5+8+CtIjQ\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 306,
		"path": "../public/assets/hospital-admin.wallet-C8eESuCO.js"
	},
	"/assets/hospital-admissions-DAF4UGmo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6908-z8JFr2MdAmllB9+h7QxK8vD2iMo\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 26888,
		"path": "../public/assets/hospital-admissions-DAF4UGmo.js"
	},
	"/assets/hospital-ambulance-B3JfFG36.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11a-n1xY9HQCchfCxXRO1EIv4LJHbhU\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 282,
		"path": "../public/assets/hospital-ambulance-B3JfFG36.js"
	},
	"/assets/hospital-billing-dashboard-DJ7LAi8J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26-SoFMfAHVJ5oqB5t+mpFRoQvFIoc\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 38,
		"path": "../public/assets/hospital-billing-dashboard-DJ7LAi8J.js"
	},
	"/assets/hospital-analytics-DmHV7dC7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1386-1oCabQJQc9S9KzQz7T38nnBafao\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 4998,
		"path": "../public/assets/hospital-analytics-DmHV7dC7.js"
	},
	"/assets/hospital-billing-approved-VrguC1gU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"244c-Ull244iQkx8GzTzGb7UMS24RRZE\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 9292,
		"path": "../public/assets/hospital-billing-approved-VrguC1gU.js"
	},
	"/assets/hospital-branding-mFlpXOIz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"173-FdAE/QcH5qWSrRrzHr2+hTETlBI\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 371,
		"path": "../public/assets/hospital-branding-mFlpXOIz.js"
	},
	"/assets/hospital-blood-bank-BsTBt2Bv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29a-DWEYeVt8dzGHpkqeQ2BVpjj/DrU\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 666,
		"path": "../public/assets/hospital-blood-bank-BsTBt2Bv.js"
	},
	"/assets/hospital-biomedical-CmCSWkxD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11d-2qXVQsmmwksXbGVqWBJsPBtn0fw\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 285,
		"path": "../public/assets/hospital-biomedical-CmCSWkxD.js"
	},
	"/assets/hospital-billing-elJuso3u.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3657-Z2M4bn0UZ6dVjH7zBrZz81coQDI\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 13911,
		"path": "../public/assets/hospital-billing-elJuso3u.js"
	},
	"/assets/hospital-branding-settings-DVK3l-Ud.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"151d-GDT2b3p1trzeZD/1A8OtbzTkk9c\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 5405,
		"path": "../public/assets/hospital-branding-settings-DVK3l-Ud.js"
	},
	"/assets/hospital-care-NqWYbeug.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d81-X4Hw6tdaQYuGlUhoLFKE/3jgA2w\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 7553,
		"path": "../public/assets/hospital-care-NqWYbeug.js"
	},
	"/assets/hospital-cashier-CWAgkl7C.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e9d-RaG2xWf4eTEAcZ7Vftq3Dt1WCvM\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 20125,
		"path": "../public/assets/hospital-cashier-CWAgkl7C.js"
	},
	"/assets/hospital-cssd-diDEjk2f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-Y4lGWja0NZwZvE/zer45Ze3AUC0\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 281,
		"path": "../public/assets/hospital-cssd-diDEjk2f.js"
	},
	"/assets/hospital-display-dm6GluFc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e-Pi2Dq85twHDcE1kxB9AtLW+0tkc\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 318,
		"path": "../public/assets/hospital-display-dm6GluFc.js"
	},
	"/assets/hospital-doctor-CtwoILZs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a106-5uWuBN5/314ohGAPH5G2zD7Iz+0\"",
		"mtime": "2026-11-12T06:28:01.401Z",
		"size": 41222,
		"path": "../public/assets/hospital-doctor-CtwoILZs.js"
	},
	"/assets/hospital-doctor-dashboard-8PRXx87o.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e0f1-BxNNBqGvCWt1tHNkRq5AgZssAxI\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 57585,
		"path": "../public/assets/hospital-doctor-dashboard-8PRXx87o.js"
	},
	"/assets/hospital-equipment-MwBWGHmY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ce-vlRVfdIwsIQW/Y6E4B/yF9qrsao\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 206,
		"path": "../public/assets/hospital-equipment-MwBWGHmY.js"
	},
	"/assets/hospital-icu-DWylu5TV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-baaKYWhm1d0vhh2vp1ct28wKMPI\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 3646,
		"path": "../public/assets/hospital-icu-DWylu5TV.js"
	},
	"/assets/hospital-inventory-PlT_Il7c.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56aa-pS5NCv4j2QGUDXoAUKU5QE126qY\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 22186,
		"path": "../public/assets/hospital-inventory-PlT_Il7c.js"
	},
	"/assets/hospital-invite.functions-Cz_A97yn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bd-m3Q09+zLsTI69Qw1AhUADqH7aVk\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 445,
		"path": "../public/assets/hospital-invite.functions-Cz_A97yn.js"
	},
	"/assets/hospital-injections-Ccp04cyU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"420f-q4HxNV9S0vRuD2I0sUOHexnMxDI\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 16911,
		"path": "../public/assets/hospital-injections-Ccp04cyU.js"
	},
	"/assets/hospital-it-dashboard-B86MFc4W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f74-dmt114gvawQN/Q3HFLARLNnimfY\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 3956,
		"path": "../public/assets/hospital-it-dashboard-B86MFc4W.js"
	},
	"/assets/hospital-join-BndRaMyl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c7-AaNhf2k2zGFuhdnpl28Pa69eCAg\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 1735,
		"path": "../public/assets/hospital-join-BndRaMyl.js"
	},
	"/assets/hospital-lab-Bybs9DeZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4cf7-FUkHrVcWLwGfosrIFbXy8suLr+I\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 19703,
		"path": "../public/assets/hospital-lab-Bybs9DeZ.js"
	},
	"/assets/hospital-kitchen-ksrw33o8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-2nH7ntkH6v20DN0gzyAOtetD70s\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 281,
		"path": "../public/assets/hospital-kitchen-ksrw33o8.js"
	},
	"/assets/hospital-it-CDNCCfa1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3285-RFyrSC0NDSIYQBx1d3v3C/etf2Q\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 12933,
		"path": "../public/assets/hospital-it-CDNCCfa1.js"
	},
	"/assets/hospital-nhis-desk-DQYEkPbk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c39-XS6K4Y0YWkW8TAKP4idWfXcM3lo\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 11321,
		"path": "../public/assets/hospital-nhis-desk-DQYEkPbk.js"
	},
	"/assets/hospital-nhis-vetting-DJzJvNP8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"40c4-cHKY3wmJFfuKdaAF2jcpm4vdYDg\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 16580,
		"path": "../public/assets/hospital-nhis-vetting-DJzJvNP8.js"
	},
	"/assets/hospital-nurse-CZrpmYim.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d24-8HCr1RmBF2cFkvkDPF1ufpuLKlk\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 11556,
		"path": "../public/assets/hospital-nurse-CZrpmYim.js"
	},
	"/assets/hospital-nurse-dashboard-BzgKQGg6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"84bf-sgBz+SuP6v/0pzBTuEiE1H7M33M\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 33983,
		"path": "../public/assets/hospital-nurse-dashboard-BzgKQGg6.js"
	},
	"/assets/hospital-modules-BDnub_Zk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c82-gw+dA6WcKKwGtkKhvcdRvMMsSwU\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 7298,
		"path": "../public/assets/hospital-modules-BDnub_Zk.js"
	},
	"/assets/hospital-laundry-CdRjPHEx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11a-oipjzQ/aN7MiOKpCqdXTN1qmCtw\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 282,
		"path": "../public/assets/hospital-laundry-CdRjPHEx.js"
	},
	"/assets/hospital-online-consultations.functions-CXH0QIk1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-HOtK2W5DqaxtpsiPdLcG4HWxJSY\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 563,
		"path": "../public/assets/hospital-online-consultations.functions-CXH0QIk1.js"
	},
	"/assets/hospital-payer-access-Bqqop5Id.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f-Xw4J7AUhxn9fWwTCRt9nb/TkqFg\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 159,
		"path": "../public/assets/hospital-payer-access-Bqqop5Id.js"
	},
	"/assets/hospital-patients-DQxAP9JT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175a-LvtYYpdQU4jLnHepne1M+dwCPhw\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 5978,
		"path": "../public/assets/hospital-patients-DQxAP9JT.js"
	},
	"/assets/hospital-pos-D1hxST0_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"119-Y25uJ8rM8U6zO5XsgT2lJrAk20Y\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 281,
		"path": "../public/assets/hospital-pos-D1hxST0_.js"
	},
	"/assets/hospital-payroll-Ot-weZkC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7370-FcugThPgeWEeBqeu+Q7pBhI3TtM\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 29552,
		"path": "../public/assets/hospital-payroll-Ot-weZkC.js"
	},
	"/assets/hospital-radiology-CZyUQFuE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3657-Gy2YK/D++rGiVzxsFT0/4gi3lig\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 13911,
		"path": "../public/assets/hospital-radiology-CZyUQFuE.js"
	},
	"/assets/hospital-pharmacy-CsoEKEII.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48ee-G0tom2ue8o4nFpV2jQ0eJS8wcxw\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 18670,
		"path": "../public/assets/hospital-pharmacy-CsoEKEII.js"
	},
	"/assets/hospital-oxygen-1qJ176b0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52cd-Ho/6MOxQP+XavfwDDfELWDs+EJw\"",
		"mtime": "2026-11-12T06:28:01.402Z",
		"size": 21197,
		"path": "../public/assets/hospital-oxygen-1qJ176b0.js"
	},
	"/assets/hospital-reception-BbpRNZ8G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d290-N9zCH6CUDCRlpUvvc7AoB86+g0o\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 53904,
		"path": "../public/assets/hospital-reception-BbpRNZ8G.js"
	},
	"/assets/hospital-staff.functions-C_KqQbiT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48f-rSnT/1YXE3KD5/Cn5sHXsFi5G0U\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 1167,
		"path": "../public/assets/hospital-staff.functions-C_KqQbiT.js"
	},
	"/assets/hospital-surgical-ot-qQV49Awr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d0-oRDyDoY0ptidHifygeCHD5oF4c8\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 208,
		"path": "../public/assets/hospital-surgical-ot-qQV49Awr.js"
	},
	"/assets/hospital-telemedicine-BIklzsix.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a1c-YKUluEYAlIizUfgbMYvpubHkH8c\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 10780,
		"path": "../public/assets/hospital-telemedicine-BIklzsix.js"
	},
	"/assets/hospital-wards-DXPqwT63.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1492-sAQh5SIwvAaC/Vc/AzXZWWYitiQ\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 5266,
		"path": "../public/assets/hospital-wards-DXPqwT63.js"
	},
	"/assets/hospital-wholesale-cYusswxe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11c-B76uFTwpFaUIxF4dGhOjtKG/SyY\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 284,
		"path": "../public/assets/hospital-wholesale-cYusswxe.js"
	},
	"/assets/hospitals-WItDH5qZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1eb4-ZY448TiwXRa1ocKATyF3fvRhfJs\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 7860,
		"path": "../public/assets/hospitals-WItDH5qZ.js"
	},
	"/assets/inbox-D9vRZZDp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-TanaeFQrUG7FsZcKT0i4dk6NfH4\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 286,
		"path": "../public/assets/inbox-D9vRZZDp.js"
	},
	"/assets/hospital._slug-DL3qKIFD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ae0-1+jZ3RaekoWupY+CkKrgsix5HKY\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 2784,
		"path": "../public/assets/hospital._slug-DL3qKIFD.js"
	},
	"/assets/html2canvas-BswC5BpG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"30b8d-Gs4ApUtpd/B+5SV8XeHRaoGcry8\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 199565,
		"path": "../public/assets/html2canvas-BswC5BpG.js"
	},
	"/assets/invariant-CgFvOqN2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c2-OtvVxjJzKVqOT1XQL6Tnz3B8fGk\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 450,
		"path": "../public/assets/invariant-CgFvOqN2.js"
	},
	"/assets/inventory-TpSLWOBy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1916-ZvQLFC31thKVvZALw6ErRpGDMjg\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 6422,
		"path": "../public/assets/inventory-TpSLWOBy.js"
	},
	"/assets/index.es-BLLAbiZZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24f46-3LlTRqjzK7nSGGBnIvUaf+4eIXU\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 151366,
		"path": "../public/assets/index.es-BLLAbiZZ.js"
	},
	"/assets/jsx-runtime-By8HlURe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b3-IA0XiFuRY0cUsIlFJWjLIFoOPrI\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 435,
		"path": "../public/assets/jsx-runtime-By8HlURe.js"
	},
	"/assets/jspdf.es.min-DSHiUe6N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"618a5-duGGZX9SdNcBj6lM3SFGesYvERo\"",
		"mtime": "2026-11-12T06:28:01.403Z",
		"size": 399525,
		"path": "../public/assets/jspdf.es.min-DSHiUe6N.js"
	},
	"/assets/key-round-DInGMGfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"163-OW4kYozq6qQOlKJ/1TLF7Ko1dQs\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 355,
		"path": "../public/assets/key-round-DInGMGfC.js"
	},
	"/assets/index-k5BIi_jp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"801af-mFyHHosInW8RwrfyCAy7HvhWIVM\"",
		"mtime": "2026-11-12T06:28:01.395Z",
		"size": 524719,
		"path": "../public/assets/index-k5BIi_jp.js"
	},
	"/assets/key-CqSsLGsu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"108-Zq5ebpM7Np6r5gCkZnEwKsmrj28\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 264,
		"path": "../public/assets/key-CqSsLGsu.js"
	},
	"/assets/landmark-fcBSmMJ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"190-mAd79Z8CWcmmKc+nSEPCrw08HsY\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 400,
		"path": "../public/assets/landmark-fcBSmMJ4.js"
	},
	"/assets/lab-orders-BSFOPHMx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a5b-H1lZCN6wyYq+6gR5lpFu2T/NOSU\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 14939,
		"path": "../public/assets/lab-orders-BSFOPHMx.js"
	},
	"/assets/layout-dashboard-BmoXCIqY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15f-Dv/Ju5ZktMs8svNibUzrmih4v8M\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 351,
		"path": "../public/assets/layout-dashboard-BmoXCIqY.js"
	},
	"/assets/link-Bd4gbMrg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c50-sKuy8CFGvE5PwQspamuwVRO+dA8\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 11344,
		"path": "../public/assets/link-Bd4gbMrg.js"
	},
	"/assets/loader-circle-B0eUiFYu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90-LPaHDFvlI/sBuDgBMyep065qe5Q\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 144,
		"path": "../public/assets/loader-circle-B0eUiFYu.js"
	},
	"/assets/lock-Dwy5ciX5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ce-V2h2bcdCmMu8irBDLGdEGS3qclY\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 206,
		"path": "../public/assets/lock-Dwy5ciX5.js"
	},
	"/assets/mail-C7ltFU2_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-FZnoczV724WgGYApODGhVOhDCIk\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 213,
		"path": "../public/assets/mail-C7ltFU2_.js"
	},
	"/assets/map-pin-DVUN2R-q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-W07epVhHazcD7l4RWQAtCRHrgAw\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 259,
		"path": "../public/assets/map-pin-DVUN2R-q.js"
	},
	"/assets/login-7c8vnl3u.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-sxvXMs/PV/BMBeMivdQIBoyqfyk\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 163,
		"path": "../public/assets/login-7c8vnl3u.js"
	},
	"/assets/log-out-D2Y-Ip60.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6-x+Iqr7CD6RhvNvQEYXbCsf6LmAI\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 230,
		"path": "../public/assets/log-out-D2Y-Ip60.js"
	},
	"/assets/megaphone-DAp5p6NA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-BThO/emwg5KjbUXbAG2OcA0qlSY\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 346,
		"path": "../public/assets/megaphone-DAp5p6NA.js"
	},
	"/assets/meet-the-doctors-Mfk7XYsh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b42-NKm0RW6iuTg9RPIW5PddIlP/34k\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 6978,
		"path": "../public/assets/meet-the-doctors-Mfk7XYsh.js"
	},
	"/assets/messages-Bz_PChMB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ae-NR3G945BN5GC53ZqRMsahokPG+U\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 1966,
		"path": "../public/assets/messages-Bz_PChMB.js"
	},
	"/assets/message-square-JgX6S9K8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e9-tFFoX7gd1TWr7WJvRU4qIN74Qlc\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 233,
		"path": "../public/assets/message-square-JgX6S9K8.js"
	},
	"/assets/my-profile-CvrgNz6K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"126d-sIy1MmE0T6ZZbT3wjJjVP7WAhbo\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 4717,
		"path": "../public/assets/my-profile-CvrgNz6K.js"
	},
	"/assets/my-wallet-D9f2fuaM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d643-qLJxRaC4qoa1n98RGJQSaJAvmTg\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 120387,
		"path": "../public/assets/my-wallet-D9f2fuaM.js"
	},
	"/assets/microscope-JHIC_2_D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"180-a2hY2XuMhGEvevNHKdhZsHoWdqM\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 384,
		"path": "../public/assets/microscope-JHIC_2_D.js"
	},
	"/assets/monitor-DnCkoLuX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-Mk1+B3Ik4RrRCKtNIzS+vQPpGDA\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 259,
		"path": "../public/assets/monitor-DnCkoLuX.js"
	},
	"/assets/p._providerId-DWDagaMU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d3e-WC1ukZWNqcE4Ew9kFS5sj9F5TOY\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 3390,
		"path": "../public/assets/p._providerId-DWDagaMU.js"
	},
	"/assets/package-DVxXBhPY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"174-dreY8W5TvL/m3gfQUYyPrEAcU2w\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 372,
		"path": "../public/assets/package-DVxXBhPY.js"
	},
	"/assets/package-check-iDbvFlYk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1aa-eoxTJZdt54ftihxS13GnN2Sv+fg\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 426,
		"path": "../public/assets/package-check-iDbvFlYk.js"
	},
	"/assets/page-shell-Co7FkcJ0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"681-wphk2d19jZLSPt3HKYwSO05HNYw\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 1665,
		"path": "../public/assets/page-shell-Co7FkcJ0.js"
	},
	"/assets/notifications.functions-DisVA8gS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c7-xmaTIEYKFWljv19psPY0Ifbsimw\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 199,
		"path": "../public/assets/notifications.functions-DisVA8gS.js"
	},
	"/assets/mic-CCexDKuW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23d-WyXdkjdwM5KkfadpDT42tx3/IcI\"",
		"mtime": "2026-11-12T06:28:01.404Z",
		"size": 573,
		"path": "../public/assets/mic-CCexDKuW.js"
	},
	"/assets/patient-login-CP4x7HS0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bcc-zEHgUkmoKDg+LX5LchwTxU5UHV0\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 3020,
		"path": "../public/assets/patient-login-CP4x7HS0.js"
	},
	"/assets/patient-profile-premium-Co0-Oc7y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"669d-g7V8F9iXcZ6zE9NV8U4/ZiWLSNE\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 26269,
		"path": "../public/assets/patient-profile-premium-Co0-Oc7y.js"
	},
	"/assets/patient-record.functions-1wZTKePP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c7-LJpkGqOIf920pJR+Y5Rv4sR3Ao0\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 199,
		"path": "../public/assets/patient-record.functions-1wZTKePP.js"
	},
	"/assets/patients-B3jeqRZb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ce1-5TXurBdf9I47OuqfK78qnpDiP2E\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 3297,
		"path": "../public/assets/patients-B3jeqRZb.js"
	},
	"/assets/payment-alert-banner-oZYcXXHL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"729-723FbAMGjhFMI9spqgNOfFOM7Kk\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 1833,
		"path": "../public/assets/payment-alert-banner-oZYcXXHL.js"
	},
	"/assets/payment-audit-log-vrfkhvAB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1597-2jpIgEX8HtAURZ1GA5vPQI4LMBQ\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 5527,
		"path": "../public/assets/payment-audit-log-vrfkhvAB.js"
	},
	"/assets/payment-status-LCzvfPdt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e1e-/nVfS7pXkyf6IzBgKsVPUJzauDY\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 7710,
		"path": "../public/assets/payment-status-LCzvfPdt.js"
	},
	"/assets/payments-BtSdXvDj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"990-fMoqvJoKEx/xeWxAVrq0a930DR8\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 2448,
		"path": "../public/assets/payments-BtSdXvDj.js"
	},
	"/assets/paystack.functions-Dk8_g1OR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bd-SYn5sLG+H6rbNibO8+E4vVSEBl0\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 445,
		"path": "../public/assets/paystack.functions-Dk8_g1OR.js"
	},
	"/assets/pdf-DNuWHnkq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19d1-SC2kW+mooK7WQDkOM2OLaJhXoRA\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 6609,
		"path": "../public/assets/pdf-DNuWHnkq.js"
	},
	"/assets/pencil-rVTYxmOp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-RB8xTWmkEx6d23Id7YRGO2KVSOs\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 276,
		"path": "../public/assets/pencil-rVTYxmOp.js"
	},
	"/assets/performance-khGQjlZE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b90-Irs2soTCQYREjGqCXgSG8USjx54\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 2960,
		"path": "../public/assets/performance-khGQjlZE.js"
	},
	"/assets/pharmacy-BGUt0Ibk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1903-PWbOAVvUV4BRtA0gf5BPqFQpA2w\"",
		"mtime": "2026-11-12T06:28:01.405Z",
		"size": 6403,
		"path": "../public/assets/pharmacy-BGUt0Ibk.js"
	},
	"/assets/pharmacy-queue-BIC3HWcn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"805-qDYL45owblg3S/z+E/F0zlzHuNk\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 2053,
		"path": "../public/assets/pharmacy-queue-BIC3HWcn.js"
	},
	"/assets/pharmacy-workflow-BjuSo_vS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"192-4w3CLxxjGBe17mFy69uL1kqEWW4\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 402,
		"path": "../public/assets/pharmacy-workflow-BjuSo_vS.js"
	},
	"/assets/pharmacy.completed-D4kR5LHX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"122-2cd0ll74//Y3a6ocOIHzWIvTq7o\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 290,
		"path": "../public/assets/pharmacy.completed-D4kR5LHX.js"
	},
	"/assets/pharmacy.new-BNFNTpnS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"120-X5JrVtRo2jVrKdrCM8NrL/BmsjA\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 288,
		"path": "../public/assets/pharmacy.new-BNFNTpnS.js"
	},
	"/assets/pharmacy.pending-C_sUau2n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-ngxS/sowXTaXcrzp8J1W4jMbzfA\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 297,
		"path": "../public/assets/pharmacy.pending-C_sUau2n.js"
	},
	"/assets/portal-admin-CN7M-1UV.jpg": {
		"type": "image/jpeg",
		"etag": "\"1a3ff-VQw4czeKlRrKi6vqXxE0b63xLhE\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 107519,
		"path": "../public/assets/portal-admin-CN7M-1UV.jpg"
	},
	"/assets/plus-Cjs1_KbD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-iZWE4aNYiPDTwqX4ATk677bB56k\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 153,
		"path": "../public/assets/plus-Cjs1_KbD.js"
	},
	"/assets/portal-card-admins-C-GvJB5H.jpg": {
		"type": "image/jpeg",
		"etag": "\"e2ab-wb2RUNhhRGEd80pcbavxxsztcfw\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 58027,
		"path": "../public/assets/portal-card-admins-C-GvJB5H.jpg"
	},
	"/assets/portal-card-doctors-BvpiLruV.jpg": {
		"type": "image/jpeg",
		"etag": "\"cc42-jGQNUYvaHLermQMDZqyd/9I1X9s\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 52290,
		"path": "../public/assets/portal-card-doctors-BvpiLruV.jpg"
	},
	"/assets/portal-card-hospitals-FDB2EhPd.jpg": {
		"type": "image/jpeg",
		"etag": "\"c2a4-IwsAnOz2tPSkBc+/yo6ZCj9vpvA\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 49828,
		"path": "../public/assets/portal-card-hospitals-FDB2EhPd.jpg"
	},
	"/assets/portal-card-labs-Brotvqvt.jpg": {
		"type": "image/jpeg",
		"etag": "\"e516-OVjGCyBy8Erzdodo+6/xDo/hmJY\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 58646,
		"path": "../public/assets/portal-card-labs-Brotvqvt.jpg"
	},
	"/assets/portal-card-patients-BeKuLuUO.jpg": {
		"type": "image/jpeg",
		"etag": "\"db48-YuPr8kZ0YMHbOdnWh2RVXBvt/fY\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 56136,
		"path": "../public/assets/portal-card-patients-BeKuLuUO.jpg"
	},
	"/assets/portal-card-pharmacies-JtrV0BdH.jpg": {
		"type": "image/jpeg",
		"etag": "\"10988-vzpYVVmJ2X32BWPOuZxLxNtIUM4\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 67976,
		"path": "../public/assets/portal-card-pharmacies-JtrV0BdH.jpg"
	},
	"/assets/portal-doctor-B52Pye1t.jpg": {
		"type": "image/jpeg",
		"etag": "\"17fa5-YQv8yM4udhzqkq+DPLCaMjk1F4s\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 98213,
		"path": "../public/assets/portal-doctor-B52Pye1t.jpg"
	},
	"/assets/portal-hmo-BT2SwIFZ.jpg": {
		"type": "image/jpeg",
		"etag": "\"1fb3e-zli5CidjQNgSqMkWWHprNuO5lWU\"",
		"mtime": "2026-11-12T06:28:01.456Z",
		"size": 129854,
		"path": "../public/assets/portal-hmo-BT2SwIFZ.jpg"
	},
	"/assets/portal-hospital-DEMG8p0Z.jpg": {
		"type": "image/jpeg",
		"etag": "\"20215-xhfT0Zck83awhcLp0pTMg/GFkUE\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 131605,
		"path": "../public/assets/portal-hospital-DEMG8p0Z.jpg"
	},
	"/assets/popover-CNq1vFe2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"146e-4H5mDu16Byjy/qV/xaL7/Hut6vk\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 5230,
		"path": "../public/assets/popover-CNq1vFe2.js"
	},
	"/assets/portal-backdrop-DiHWYRIV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"762-7lzsDnzTEttlWL0XfZT1mvt6pY8\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 1890,
		"path": "../public/assets/portal-backdrop-DiHWYRIV.js"
	},
	"/assets/portal-lab-tDUDHXqj.jpg": {
		"type": "image/jpeg",
		"etag": "\"1913e-IEjlFwnD0LKybwuuvfX+6XuT8b0\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 102718,
		"path": "../public/assets/portal-lab-tDUDHXqj.jpg"
	},
	"/assets/portal-nurse-DW2jX6tu.jpg": {
		"type": "image/jpeg",
		"etag": "\"161c7-lbNKHXMRHRkPIovd6JOljPXuguY\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 90567,
		"path": "../public/assets/portal-nurse-DW2jX6tu.jpg"
	},
	"/assets/portal-patient-C_CPvVNt.jpg": {
		"type": "image/jpeg",
		"etag": "\"1a3db-dUixr+ufTj86sWGrDHDzbZtvEcs\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 107483,
		"path": "../public/assets/portal-patient-C_CPvVNt.jpg"
	},
	"/assets/portal-pharmacy-NuMs1OoV.jpg": {
		"type": "image/jpeg",
		"etag": "\"21277-rGOsgxTXcFnoFua+F9t469n48aA\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 135799,
		"path": "../public/assets/portal-pharmacy-NuMs1OoV.jpg"
	},
	"/assets/prescriptions-BvbwqwcU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a91-oxxMDUKIdTS7i7bPx8Nqn0Gacq0\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 6801,
		"path": "../public/assets/prescriptions-BvbwqwcU.js"
	},
	"/assets/printer-CfZfJv3Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13f-BCRCR4yHNzizWC+iY1asNm/JB50\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 319,
		"path": "../public/assets/printer-CfZfJv3Z.js"
	},
	"/assets/privacy-BzbQfijm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9db-AhsXn9SnKpITG5mA6lpHLlvFBRU\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 2523,
		"path": "../public/assets/privacy-BzbQfijm.js"
	},
	"/assets/privacy-and-terms-and-compliance-2pxUAFhU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23c9-TMe6x5oUPqEGeVpIbNfFrzntekw\"",
		"mtime": "2026-11-12T06:28:01.410Z",
		"size": 9161,
		"path": "../public/assets/privacy-and-terms-and-compliance-2pxUAFhU.js"
	},
	"/assets/preload-helper-Czpn1I53.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ac-sE+5KsaRXTMfwOfrOATQajMSGV4\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 1196,
		"path": "../public/assets/preload-helper-Czpn1I53.js"
	},
	"/assets/phone-Dax0llju.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-xI2hgHEg5VDRi14WxGT1YJeKD8k\"",
		"mtime": "2026-11-12T06:28:01.406Z",
		"size": 322,
		"path": "../public/assets/phone-Dax0llju.js"
	},
	"/assets/profile-9BHqZl_x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fff-WrMbOeE+ktxz4/uzmcAOApvSBVU\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 4095,
		"path": "../public/assets/profile-9BHqZl_x.js"
	},
	"/assets/provider-onboarding-BJ55fELJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5d85-2Ezjd3nnbABDjhABHCfGghZpW4g\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 23941,
		"path": "../public/assets/provider-onboarding-BJ55fELJ.js"
	},
	"/assets/provider-status-timeline-C_V6nqq6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c3f-FvJgVa9MVv8ijWdC39jbZ1W/thY\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 3135,
		"path": "../public/assets/provider-status-timeline-C_V6nqq6.js"
	},
	"/assets/public-doctor-portrait-BG529G6O.jpg": {
		"type": "image/jpeg",
		"etag": "\"21377-BqfQpYP2NFmrX97na7b4lVB1oW0\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 136055,
		"path": "../public/assets/public-doctor-portrait-BG529G6O.jpg"
	},
	"/assets/public-nav-Bx_KGkjV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18ea-9oJyNlbUHD5whjgPVC2L89wdsXY\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 6378,
		"path": "../public/assets/public-nav-Bx_KGkjV.js"
	},
	"/assets/public-pharmacy-Y0JQk-LI.jpg": {
		"type": "image/jpeg",
		"etag": "\"1fbf9-9w8C1Mt60EsXCG8/97HapNq9iLo\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 130041,
		"path": "../public/assets/public-pharmacy-Y0JQk-LI.jpg"
	},
	"/assets/public-team-CPFN2-ad.jpg": {
		"type": "image/jpeg",
		"etag": "\"27925-7RqeLernhr2ApM5wFfq8t6WAJfs\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 162085,
		"path": "../public/assets/public-team-CPFN2-ad.jpg"
	},
	"/assets/public-team-CPp0quHV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"38-M1HCWd1NKsGaF1RkkbVYJGIlj88\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 56,
		"path": "../public/assets/public-team-CPp0quHV.js"
	},
	"/assets/public-telemedicine-CjhdeP_S.jpg": {
		"type": "image/jpeg",
		"etag": "\"1f9ec-Wp9QaoOD+aYHInHv47hH+Dy7eZ4\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 129516,
		"path": "../public/assets/public-telemedicine-CjhdeP_S.jpg"
	},
	"/assets/purify.es-wSQYG3tN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"71a0-GET+GJHNY64H/u0stC5XfAGAYRo\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 29088,
		"path": "../public/assets/purify.es-wSQYG3tN.js"
	},
	"/assets/queue-status-card-A8HIe32A.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e28-4p3QOLh9BGNmymxDAMeWyDdW/P4\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 7720,
		"path": "../public/assets/queue-status-card-A8HIe32A.js"
	},
	"/assets/react-CZI7_Jkm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d6c-m23QsIdq8Hh9tELt9M2+DyAx5i4\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 7532,
		"path": "../public/assets/react-CZI7_Jkm.js"
	},
	"/assets/react-dom-cJyBB_A4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dfb-Rur29kxrPWzCM7yuDxv7q/pDTvE\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 3579,
		"path": "../public/assets/react-dom-cJyBB_A4.js"
	},
	"/assets/records-CsTQ0_wO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ea8-5E3m8sAQkZ6Y9AubGXp37nziiTs\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 11944,
		"path": "../public/assets/records-CsTQ0_wO.js"
	},
	"/assets/refresh-ccw-3VP_36Pf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-CT0eWT+sbvKgUT53mXhLfYojO54\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 321,
		"path": "../public/assets/refresh-ccw-3VP_36Pf.js"
	},
	"/assets/reports.wallets-DnzCXnfR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e5-koMv0/eYnaiMq1SIWpU7n548VHM\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 2533,
		"path": "../public/assets/reports.wallets-DnzCXnfR.js"
	},
	"/assets/reset-password-CesHdh_I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cee-tTLlSn1SeyLON1bd28BomNyvIuE\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 7406,
		"path": "../public/assets/reset-password-CesHdh_I.js"
	},
	"/assets/rolldown-runtime-QTnfLwEv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b6-wnqLLSlp3SaE+lbe74bKNe5Rpds\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 694,
		"path": "../public/assets/rolldown-runtime-QTnfLwEv.js"
	},
	"/assets/route-B6OiKg23.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c223-j2Ovl9R+E0j9xspcmURsrx+STzM\"",
		"mtime": "2026-11-12T06:28:01.453Z",
		"size": 49699,
		"path": "../public/assets/route-B6OiKg23.js"
	},
	"/assets/routes-y8-99bVY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c46-NH0Nk10J/A2ZvkYNe9nolfCR8dY\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 27718,
		"path": "../public/assets/routes-y8-99bVY.js"
	},
	"/assets/save-RyzO90Gm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"147-FbR0IyRX4QNFiLV9xKw4qdNQlmM\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 327,
		"path": "../public/assets/save-RyzO90Gm.js"
	},
	"/assets/scan-C5xKRp7U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"121-JPzLpByMfCA839UUMnO4Swv4ucs\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 289,
		"path": "../public/assets/scan-C5xKRp7U.js"
	},
	"/assets/search-BvN3p5T4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ae-85DJyRP3KScjqXxKa0bCgLLz0DA\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 174,
		"path": "../public/assets/search-BvN3p5T4.js"
	},
	"/assets/send-DFA8qHM_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"122-MG7QFN2LmR69yMZ5sP8GtE/j3N0\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 290,
		"path": "../public/assets/send-DFA8qHM_.js"
	},
	"/assets/send-horizontal-qIxczsmK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11d-mx/6BwCRPBqyu9F0V3w77dzuJkA\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 285,
		"path": "../public/assets/send-horizontal-qIxczsmK.js"
	},
	"/assets/service-eprescriptions-BZOEelBV.jpg": {
		"type": "image/jpeg",
		"etag": "\"b6d9-d8SRmxamMvzD8od7I0XWjuKMO8w\"",
		"mtime": "2026-11-12T06:28:01.457Z",
		"size": 46809,
		"path": "../public/assets/service-eprescriptions-BZOEelBV.jpg"
	},
	"/assets/service-health-records-BzAEpjJo.jpg": {
		"type": "image/jpeg",
		"etag": "\"b0ec-KlM4sgFsGSfQ4UyJ6zOccbvV1jg\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 45292,
		"path": "../public/assets/service-health-records-BzAEpjJo.jpg"
	},
	"/assets/service-hmo-claims-CCHE-t-L.jpg": {
		"type": "image/jpeg",
		"etag": "\"db8b-dyt2Du/vP0z1/HW0YgKEdnieDIY\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 56203,
		"path": "../public/assets/service-hmo-claims-CCHE-t-L.jpg"
	},
	"/assets/service-lab-orders-R7b69d7W.jpg": {
		"type": "image/jpeg",
		"etag": "\"e193-teY/Gtwzttxh6zX8deU7Hz4kMHw\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 57747,
		"path": "../public/assets/service-lab-orders-R7b69d7W.jpg"
	},
	"/assets/service-secure-payments-CkVgGOV7.jpg": {
		"type": "image/jpeg",
		"etag": "\"997e-2yQSbJNC+LFedlMJKM/lXkOz+qQ\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 39294,
		"path": "../public/assets/service-secure-payments-CkVgGOV7.jpg"
	},
	"/assets/service-video-consults-j5L5G0_9.jpg": {
		"type": "image/jpeg",
		"etag": "\"b9bf-9764JgUkvcGq4J/o3m2uVqrJvng\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 47551,
		"path": "../public/assets/service-video-consults-j5L5G0_9.jpg"
	},
	"/assets/services-Dw30pGjB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1747-eTfyt9uSH/g5+YOSemIcYRNH88Q\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 5959,
		"path": "../public/assets/services-Dw30pGjB.js"
	},
	"/assets/session-guard-CbfZa7gI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e9-2GgVModq6KPNgj2EvvZAo3ybLyY\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 2537,
		"path": "../public/assets/session-guard-CbfZa7gI.js"
	},
	"/assets/share-2-CnjNvEo-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"165-0elYWkZzhmbCfqCFqxKMcIUc+7I\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 357,
		"path": "../public/assets/share-2-CnjNvEo-.js"
	},
	"/assets/shield-DpzBmrnT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"110-X9n/zz2ZZyYg4ZiI0tSWPcLRQAI\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 272,
		"path": "../public/assets/shield-DpzBmrnT.js"
	},
	"/assets/shield-alert-q6_nywLF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"161-rK693CekA6y7c66Onv+eKSWZMKI\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 353,
		"path": "../public/assets/shield-alert-q6_nywLF.js"
	},
	"/assets/shield-check-Br2FmAFi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-4MtI9Lj4XVYCW2xsyGxX7bxRmo8\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 320,
		"path": "../public/assets/shield-check-Br2FmAFi.js"
	},
	"/assets/site-header-DcVeb1Uu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1df5-VUNCbAU6nYylVH+QbPN3dOu5Mek\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 7669,
		"path": "../public/assets/site-header-DcVeb1Uu.js"
	},
	"/assets/sparkles-_lYz_Vnw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ee-aLFIxOrFLxZKJbyNSa7scgPMonI\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 494,
		"path": "../public/assets/sparkles-_lYz_Vnw.js"
	},
	"/assets/specialties-BCtCvWuZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"84e-VVAkYIBPugLHajOwX1FJsTBnXiA\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 2126,
		"path": "../public/assets/specialties-BCtCvWuZ.js"
	},
	"/assets/staff.chat-CG2kRYCw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10c8-0PkSBf2oyRFWL7cJe5B6TWeQdZM\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 4296,
		"path": "../public/assets/staff.chat-CG2kRYCw.js"
	},
	"/assets/star-CFSMm6yd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d8-+mlB/dhAI5qdzcUzcpafLASq3/I\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 472,
		"path": "../public/assets/star-CFSMm6yd.js"
	},
	"/assets/styles-KTORaQAd.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"2fa5c-tO5V8r/SDxShQ7PqjINzJNZU308\"",
		"mtime": "2026-11-12T06:28:01.458Z",
		"size": 195164,
		"path": "../public/assets/styles-KTORaQAd.css"
	},
	"/assets/support.functions-JlyWGBDQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"256-GvQ4r3PSAQLOeJPlHGx0uggJmMg\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 598,
		"path": "../public/assets/support.functions-JlyWGBDQ.js"
	},
	"/assets/syringe-6qLozzuO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-wPHsp6ZlCr/MCX48sSWpeev1BH4\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 361,
		"path": "../public/assets/syringe-6qLozzuO.js"
	},
	"/assets/system-status-3z6abuWG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b3b-H0IwveJ67BycNMSr6G63VSkbcGY\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 2875,
		"path": "../public/assets/system-status-3z6abuWG.js"
	},
	"/assets/table-DYy9MkRM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c2-hM4fkPFR3d8hMu5mPgnADPEHY5I\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 1730,
		"path": "../public/assets/table-DYy9MkRM.js"
	},
	"/assets/terms-CBvJNioG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"994-YswRhAfo3JN5Fs7cVK6DB2XQ9ds\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 2452,
		"path": "../public/assets/terms-CBvJNioG.js"
	},
	"/assets/trash-2-CztV1XKp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-xbY1YldGHuNHHsm8LhLY7LRZYVM\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 328,
		"path": "../public/assets/trash-2-CztV1XKp.js"
	},
	"/assets/trending-up-C41TC3h0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"af-nb9QuhVM/QlQI/rpyYsSF5R/hKY\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 175,
		"path": "../public/assets/trending-up-C41TC3h0.js"
	},
	"/assets/triangle-alert-sXcPqx6M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109-BhfiKhsTOOFmSIgxkjlgeXT4kog\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 265,
		"path": "../public/assets/triangle-alert-sXcPqx6M.js"
	},
	"/assets/truck-BMYiERxo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-y34ejE1V5BV3M09qSUeFBgMCR1U\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 406,
		"path": "../public/assets/truck-BMYiERxo.js"
	},
	"/assets/tslib.es6-Tae09705.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42d-qJHuGuq51+EbLaebsBAkbj1JLbk\"",
		"mtime": "2026-11-12T06:28:01.454Z",
		"size": 1069,
		"path": "../public/assets/tslib.es6-Tae09705.js"
	},
	"/assets/types-CHwUWPSh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dc45-bMgn5gfFsG5tXMsQN9o+gVMGRP4\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 56389,
		"path": "../public/assets/types-CHwUWPSh.js"
	},
	"/assets/upload-DZUgjSg8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6-S9q3q1Ks4UXpyDUMFsJn4o9npEA\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 230,
		"path": "../public/assets/upload-DZUgjSg8.js"
	},
	"/assets/use-auth-CSJ_AaYP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e1-97zOcxfByjmN9/skqtW9u2rQ67I\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 2529,
		"path": "../public/assets/use-auth-CSJ_AaYP.js"
	},
	"/assets/use-hospital-account-Cl_eizlc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"738-QVzV+82f7NdLF4XYeIANrKtNYI4\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 1848,
		"path": "../public/assets/use-hospital-account-Cl_eizlc.js"
	},
	"/assets/use-my-avatar-kf2Yi85m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"485-LkJwOhiqBhJxUwszN/C6Aun1VPQ\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 1157,
		"path": "../public/assets/use-my-avatar-kf2Yi85m.js"
	},
	"/assets/useMatch-CD7eraaf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29d-K1TNzSsPAemA6CGQ7VkNbHjfQks\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 669,
		"path": "../public/assets/useMatch-CD7eraaf.js"
	},
	"/assets/useRouter-DsVrsOpY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-4gzQQU3A2CgLDcd6Z0oRMQ7uwCo\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 184,
		"path": "../public/assets/useRouter-DsVrsOpY.js"
	},
	"/assets/useServerFn-CThV0H1k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b5-+FJ9w43KFxpkqKRoOHA/b8STi+4\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 437,
		"path": "../public/assets/useServerFn-CThV0H1k.js"
	},
	"/assets/user-plus-DTSjIXJL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"136-aGnwniQRN0pqqkaFhFLgZgKzEYE\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 310,
		"path": "../public/assets/user-plus-DTSjIXJL.js"
	},
	"/assets/users-DdPnbhbf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-UeTzLVPOA5HIJLiUtQ26d1ppGZQ\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 306,
		"path": "../public/assets/users-DdPnbhbf.js"
	},
	"/assets/utils-B9URw_CD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6936-IDn15ekKTsa+z3GJnrtfek/Td4M\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 26934,
		"path": "../public/assets/utils-B9URw_CD.js"
	},
	"/assets/vicar-hospital-B-n4iCWb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141a-6dOdlzZghzxDNZRMyEV75PLU/j8\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 5146,
		"path": "../public/assets/vicar-hospital-B-n4iCWb.js"
	},
	"/assets/wallet-DNNFu5RT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-JZsNBwpXrBhtEjRSqZC/tomgQ7s\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 286,
		"path": "../public/assets/wallet-DNNFu5RT.js"
	},
	"/assets/wallet-fintech.functions-hQxBoOse.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2461-tWTkfYbV3nm8gfZk3EfmQgmlSrQ\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 9313,
		"path": "../public/assets/wallet-fintech.functions-hQxBoOse.js"
	},
	"/assets/wallet-reports-BKusOJrJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"751-GmeERWb8huH7PLwW8V4hj6gP/wU\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 1873,
		"path": "../public/assets/wallet-reports-BKusOJrJ.js"
	},
	"/assets/wind-Db6FNY2Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f6-piCxwRJhDm1RreQuaLFg+LBlsk4\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 246,
		"path": "../public/assets/wind-Db6FNY2Y.js"
	},
	"/assets/workflow-guide-C5fUgi9g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c6b-XkiILa25kWx2a67xxaSZvyeBdP0\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 7275,
		"path": "../public/assets/workflow-guide-C5fUgi9g.js"
	},
	"/assets/x-Bic8Tmxh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-yp1kMHggzwCn++RGLHXy59ZbeGI\"",
		"mtime": "2026-11-12T06:28:01.455Z",
		"size": 154,
		"path": "../public/assets/x-Bic8Tmxh.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_P81oob = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_P81oob
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
//#endregion
export { cloudflare_module_default as default };
