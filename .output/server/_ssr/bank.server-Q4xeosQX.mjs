//#region node_modules/.nitro/vite/services/ssr/assets/bank.server-Q4xeosQX.js
async function fetchNigerianBanks(secret) {
	const res = await fetch("https://api.paystack.co/bank?country=nigeria&perPage=100", { headers: { Authorization: `Bearer ${secret}` } });
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !Array.isArray(json.data)) throw new Error(json?.message || `Could not load the bank list (${res.status})`);
	const seen = /* @__PURE__ */ new Set();
	return json.data.filter((b) => b.code && b.name && !seen.has(b.code) && seen.add(b.code)).map((b) => ({
		code: b.code,
		name: b.name
	})).sort((a, b) => a.name.localeCompare(b.name));
}
async function resolveNuban(secret, accountNumber, bankCode) {
	const url = `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(bankCode)}`;
	const res = await fetch(url, { headers: { Authorization: `Bearer ${secret}` } });
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.account_name) throw new Error(json?.message || "We couldn't verify that account number with your bank.");
	return {
		accountName: json.data.account_name,
		accountNumber: json.data.account_number ?? accountNumber
	};
}
//#endregion
export { fetchNigerianBanks, resolveNuban };
