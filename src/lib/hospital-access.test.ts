import { describe, expect, it } from "vitest";
import { canAccessHospitalStation } from "./hospital-access";
describe("hospital station isolation", () => {
  it("denies lab technician access to billing", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "lab_tech")).toBe(false));
  it("allows lab technician laboratory access", () => expect(canAccessHospitalStation("/hospital-diagnostics", "hospital-a", "lab_tech")).toBe(true));
  it("requires an active hospital even for an administrator", () => expect(canAccessHospitalStation("/hospital-admin", null, "admin")).toBe(false));
  it("denies front desk pharmacy access", () => expect(canAccessHospitalStation("/hospital-pharmacy", "hospital-a", "front_desk")).toBe(false));
  it("allows a billing officer their own station", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "billing_officer")).toBe(true));
});