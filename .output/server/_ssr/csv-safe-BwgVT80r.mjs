//#region node_modules/.nitro/vite/services/ssr/assets/csv-safe-BwgVT80r.js
/**
* Spreadsheet-safe CSV cell. Values starting with = + - @ (or tab/CR) are
* prefixed with a single quote so Excel/Sheets never evaluate them as formulas.
*/
function csvSafe(v) {
	let s = v === null || v === void 0 ? "" : String(v);
	if (/^[=+\-@\t\r]/u.test(s)) s = `'${s}`;
	return `"${s.replace(/"/gu, "\"\"")}"`;
}
//#endregion
export { csvSafe as t };
