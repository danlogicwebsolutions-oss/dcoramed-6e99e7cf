import { describe, expect, it } from "vitest";
import { isPaidPrescription, mergeHmoDirectory, validateHmoCopay } from "./hospital-display";

describe("hospital display data", () => {
  it("keeps the global provider list when a hospital has no configured providers", () => {
    expect(mergeHmoDirectory([{ name: "Hygeia", is_active: true }, { name: "Avon", is_active: true }], [])).toEqual(["Avon", "Hygeia"]);
  });
  it("does not duplicate global and hospital providers", () => {
    expect(mergeHmoDirectory([{ name: "Hygeia", is_active: true }], [{ name: "hygeia", is_active: true }])).toHaveLength(1);
  });
  it("shows paid prescriptions before they are dispensed", () => {
    expect(isPaidPrescription({ status: "pending", release_status: "paid", amount_due_kobo: 50000, amount_paid_kobo: 50000 })).toBe(true);
  });
  it("does not treat a partial payment as fully paid", () => {
    expect(isPaidPrescription({ status: "pending", release_status: "partial", amount_due_kobo: 50000, amount_paid_kobo: 20000 })).toBe(false);
  });
  it("keeps dispensed prescriptions in the completed view", () => {
    expect(isPaidPrescription({ status: "dispensed", release_status: "released", amount_due_kobo: 0, amount_paid_kobo: 0 })).toBe(true);
  });
  it("allows the requested 0, 10 and 20 percent HMO options only", () => {
    expect([0, 10, 20].every(validateHmoCopay)).toBe(true);
    expect(validateHmoCopay(30)).toBe(false);
  });
});