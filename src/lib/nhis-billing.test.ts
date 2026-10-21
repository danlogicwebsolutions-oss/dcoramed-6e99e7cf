import { describe, expect, it } from "vitest";
import { calculateNhisBilling, validateHospitalRegistration } from "./nhis-billing";
describe("requested NHIS billing", () => {
  it("charges 10% of covered consultation 750", () => expect(calculateNhisBilling(750, 5000, true, "nhis")).toEqual({ totalKobo: 75000, patientKobo: 7500, coveredKobo: 67500 }));
  it("charges private consultation 5000", () => expect(calculateNhisBilling(750, 5000, true, "private").patientKobo).toBe(500000));
  it("charges full private price for uncovered FBC", () => expect(calculateNhisBilling(500, 3000, false, "nhis").patientKobo).toBe(300000));
  it("charges covered malaria 30 naira", () => expect(calculateNhisBilling(300, 2000, true, "nhis").patientKobo).toBe(3000));
  it("charges covered chest X-ray 100 naira", () => expect(calculateNhisBilling(1000, 8000, true, "nhis").patientKobo).toBe(10000));
  const registration = { payer: "nhis", phone: "08012345678", nhisId: "1234567890", authorization: "AUTH-1", nhisDesk: true };
  it("requires NHIS ID", () => expect(validateHospitalRegistration({ ...registration, nhisId: "" })).toBe("NHIS ID is required"));
  it("requires NHIS authorization", () => expect(validateHospitalRegistration({ ...registration, authorization: "" })).toBe("Authorization code is required"));
  it("requires a phone number", () => expect(validateHospitalRegistration({ ...registration, phone: "" })).toBe("Phone number is required"));
  it("blocks NHIS desk private registrations", () => expect(validateHospitalRegistration({ ...registration, payer: "private" })).toBe("NHIS front desk registers NHIS/HMO patients only"));
  it("allows HMO registrations at NHIS front desk", () => expect(validateHospitalRegistration({ ...registration, payer: "hmo" })).toBeNull());
});