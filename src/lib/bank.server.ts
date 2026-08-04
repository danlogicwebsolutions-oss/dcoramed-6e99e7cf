/** Server-only Paystack bank helpers (kept outside *.functions.ts). */

export type BankOption = { code: string; name: string };

export async function fetchNigerianBanks(secret: string): Promise<BankOption[]> {
  const res = await fetch("https://api.paystack.co/bank?country=nigeria&perPage=100", {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const json = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: Array<{ code: string; name: string }>;
  };
  if (!res.ok || !json?.status || !Array.isArray(json.data)) {
    throw new Error(json?.message || `Could not load the bank list (${res.status})`);
  }
  const seen = new Set<string>();
  return json.data
    .filter((b) => b.code && b.name && !seen.has(b.code) && seen.add(b.code))
    .map((b) => ({ code: b.code, name: b.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function resolveNuban(secret: string, accountNumber: string, bankCode: string) {
  const url = `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(
    accountNumber,
  )}&bank_code=${encodeURIComponent(bankCode)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${secret}` } });
  const json = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: { account_name?: string; account_number?: string };
  };
  if (!res.ok || !json?.status || !json.data?.account_name) {
    throw new Error(json?.message || "We couldn't verify that account number with your bank.");
  }
  return {
    accountName: json.data.account_name,
    accountNumber: json.data.account_number ?? accountNumber,
  };
}
