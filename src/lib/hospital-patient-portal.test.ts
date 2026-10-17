import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ queries: [] as { table: string; filters: Record<string, unknown> }[], fail: "" }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder,
    handler: (fn: (args: unknown) => unknown) => ({ run: (context: unknown) => fn({ context }) }) };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (table: string) => {
  const filters: Record<string, unknown> = {};
  mock.queries.push({ table, filters });
  const q = { select: () => q, or: () => q, order: () => q,
    eq: (key: string, value: unknown) => { filters[key] = value; return q; },
    in: (key: string, value: unknown) => { filters[key] = value; return q; },
    then: (resolve: (value: unknown) => unknown) => {
      const h = filters.hospital_id;
      const data = table === "patients" ? [] : table === "hospital_patients" ? [
        { id: "patient-a", hospital_id: "hospital-a", mrn: "A", full_name: "Patient" },
        { id: "patient-b", hospital_id: "hospital-b", mrn: "B", full_name: "Patient" },
      ] : table === "hospitals" ? [] : table === "hospital_encounters" ? [{ id: `visit-${h}`, hospital_patient_id: h === "hospital-a" ? "patient-a" : "patient-b" }]
        : table === "hospital_invoices" ? [{ id: `bill-${h}`, encounter_id: `visit-${h}`, total_kobo: h === "hospital-a" ? 7500 : 500000 }]
        : table === "hospital_invoice_items" ? [{ invoice_id: `bill-${h}`, quantity: 1, unit_price_kobo: h === "hospital-a" ? 7500 : 500000 }]
        : [];
      return Promise.resolve(resolve({ data, error: mock.fail === table ? new Error("Read failed") : null }));
    },
  }; return q;
} } }));

import { getMyHospitalCare } from "./hospital-patient-portal.functions";
const care = getMyHospitalCare as unknown as { run: (context: unknown) => Promise<any[]> };
beforeEach(() => { mock.queries.length = 0; mock.fail = ""; });

describe("patient hospital care boundaries", () => {
  it("keeps two hospitals' visits and charges separate", async () => {
    const records = await care.run({ userId: "owner" });
    expect(records.map((r) => r.encounters[0].invoice.totalKobo)).toEqual([7500, 500000]);
    for (const table of ["hospital_encounters", "hospital_vitals", "hospital_invoices", "hospital_invoice_items"]) {
      expect(mock.queries.filter((q) => q.table === table).map((q) => q.filters.hospital_id).sort()).toEqual(["hospital-a", "hospital-b"]);
    }
    expect(mock.queries.find((q) => q.table === "patients")?.filters.user_id).toBe("owner");
  });
  it.each(["patients", "hospital_patients", "hospitals", "hospital_encounters", "hospital_vitals", "hospital_invoices", "hospital_invoice_items"])("does not report an empty history when %s fails", async (table) => {
    mock.fail = table;
    await expect(care.run({ userId: "owner" })).rejects.toThrow("Could not load");
  });
});