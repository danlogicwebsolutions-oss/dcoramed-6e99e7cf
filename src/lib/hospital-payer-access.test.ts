import { describe, expect, it } from "vitest";
import { canSeeHospitalPayer } from "./hospital-payer-access";

describe("insurance workstation payer isolation", () => {
  it("hides private patients and requests from NHIS front desk", () => expect(canSeeHospitalPayer("nhis_front_desk", "private")).toBe(false));
  it("shows NHIS patients and requests at NHIS front desk", () => expect(canSeeHospitalPayer("nhis_front_desk", "nhis")).toBe(true));
  it("shows HMO patients and requests at NHIS front desk", () => expect(canSeeHospitalPayer("nhis_front_desk", "hmo")).toBe(true));
  it("hides unclassified patients from NHIS front desk", () => expect(canSeeHospitalPayer("nhis_front_desk", null)).toBe(false));
  it("hides private requests from NHIS billing officers", () => expect(canSeeHospitalPayer("nhis_billing_officer", "private")).toBe(false));
  it("preserves private reception access", () => expect(canSeeHospitalPayer("receptionist", "private")).toBe(true));
});