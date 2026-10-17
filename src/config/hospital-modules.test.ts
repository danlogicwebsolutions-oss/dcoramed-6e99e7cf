import { describe, it, expect } from "vitest";
import { HOSPITAL_MODULES } from "./hospital-modules";

describe("Hospital module registry", () => {
  it("organizes exactly 26 distinct hospital modules", () => {
    expect(HOSPITAL_MODULES).toHaveLength(26);
    expect(new Set(HOSPITAL_MODULES.map(module => module.id)).size).toBe(26);
  });
  it("does not advertise legacy Vue-only modules as integrated", () => {
    expect(HOSPITAL_MODULES.find(module => module.id === "icu")?.to).toBeNull();
    expect(HOSPITAL_MODULES.find(module => module.id === "pharmacy")?.to).toBe("/hospital-pharmacy");
  });
});