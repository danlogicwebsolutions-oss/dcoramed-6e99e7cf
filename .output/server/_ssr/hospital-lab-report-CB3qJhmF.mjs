//#region node_modules/.nitro/vite/services/ssr/assets/hospital-lab-report-CB3qJhmF.js
function labReportError(error) {
	if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
		if ("code" in error && error.code === "PGRST116") return "The report was not saved. Check your laboratory access and that this order has been paid for or vetted, then refresh and retry.";
		return error.message;
	}
	return "Failed to submit lab report. Your entries have been kept; please retry.";
}
//#endregion
export { labReportError as t };
