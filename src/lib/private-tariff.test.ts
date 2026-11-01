import { describe, expect, it } from "vitest";
import { parseTariffCsv, tariffCode } from "./private-tariff";

describe("private tariff CSV", () => {
  it("reads name and naira price, skipping header", () => {
    const r = parseTariffCsv("Service,Price\nFull Blood Count,\"₦3,500\"\nMalaria Test,1500");
    expect(r.rows).toEqual([
      { name: "Full Blood Count", amount_kobo: 350000, category: "tariff" },
      { name: "Malaria Test", amount_kobo: 150000, category: "tariff" },
    ]);
  });
  it("same service twice keeps the last price (re-upload updates, not duplicates)", () => {
    const r = parseTariffCsv("X-Ray Chest,5000\nx-ray chest,6000");
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].amount_kobo).toBe(600000);
    expect(tariffCode("X-Ray Chest")).toBe(tariffCode("x-ray chest"));
  });
  it("counts bad rows as skipped", () => {
    expect(parseTariffCsv("name,price\nScan,abc").skipped).toBe(1);
  });
});
