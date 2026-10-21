export function parseHospitalPrice(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export function pendingStaffInvites<T extends { status: string; expires_at: string }>(rows: T[], now = Date.now()): T[] {
  return rows.filter((row) => row.status === "pending" && new Date(row.expires_at).getTime() > now);
}