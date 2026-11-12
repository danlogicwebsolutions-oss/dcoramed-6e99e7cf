import { describe, expect, it } from "vitest";
import { canAccessHospitalStation } from "./hospital-access";
describe("hospital station isolation", () => {
  it("denies lab technician access to billing", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "lab_tech")).toBe(false));
  it("allows lab technician laboratory access", () => expect(canAccessHospitalStation("/hospital-diagnostics", "hospital-a", "lab_tech")).toBe(true));
  it("requires an active hospital even for an administrator", () => expect(canAccessHospitalStation("/hospital-admin", null, "admin")).toBe(false));
  it("denies front desk pharmacy access", () => expect(canAccessHospitalStation("/hospital-pharmacy", "hospital-a", "front_desk")).toBe(false));
  it("allows a billing officer their own station", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "billing_officer")).toBe(true));
  it("allows NHIS front desk to forward approved insurance requests", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "nhis_front_desk")).toBe(true));
  it("keeps NHIS front desk out of private pharmacy workflows", () => expect(canAccessHospitalStation("/hospital-pharmacy", "hospital-a", "nhis_front_desk")).toBe(false));
  it("keeps the hospital admin hub away from doctors", () => expect(canAccessHospitalStation("/hospital", "hospital-a", "doctor")).toBe(false));
  it("keeps the hospital admin hub away from front desk staff", () => expect(canAccessHospitalStation("/hospital", "hospital-a", "receptionist")).toBe(false));
  it("keeps the admin hub rule from locking doctors out of their own station", () => expect(canAccessHospitalStation("/hospital-doctor", "hospital-a", "doctor")).toBe(true));
  it("gives nurses their own dashboard station", () => expect(canAccessHospitalStation("/hospital-nurse-dashboard", "hospital-a", "nurse")).toBe(true));
  it("keeps the nurse dashboard away from other stations", () => expect(canAccessHospitalStation("/hospital-nurse-dashboard", "hospital-a", "receptionist")).toBe(false));
  it("allows HMO officers to reach their billing destination", () => expect(canAccessHospitalStation("/hospital-billing", "hospital-a", "hmo_officer")).toBe(true));
  it("allows persisted IT staff to reach their workstation", () => expect(canAccessHospitalStation("/hospital-it", "hospital-a", "it_staff")).toBe(true));
  it("allows NHIS front desk to reach pending insurance vetting", () => expect(canAccessHospitalStation("/hospital-nhis-vetting", "hospital-a", "nhis_front_desk")).toBe(true));
});