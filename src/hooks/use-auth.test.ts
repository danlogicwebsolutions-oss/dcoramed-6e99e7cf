import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/session-guard", () => ({
  ensureValidSession: vi.fn(), hardSignOut: vi.fn(), clearAuthStorage: vi.fn(),
}));

import { homeForRole } from "./use-auth";

describe("account-derived sign-in destinations", () => {
  it("sends patients to the existing dashboard", () => {
    expect(homeForRole("patient")).toBe("/dashboard");
  });
  it("keeps independent doctors on their dashboard", () => {
    expect(homeForRole("doctor")).toBe("/dashboard");
  });
  it("keeps independent nurses on their dashboard", () => {
    expect(homeForRole("nurse")).toBe("/dashboard");
  });
  it("sends hospital administrators to hospital setup, not IT", () => {
    expect(homeForRole("hospital_admin")).toBe("/hospital");
  });
  it("does not mistake hospital staff for IT administrators", () => {
    expect(homeForRole("hospital_staff")).toBe("/hospital");
  });
  it("preserves the exact IT administrator destination", () => {
    expect(homeForRole("it_admin")).toBe("/hospital-it-dashboard");
  });
  it("preserves the radiology administrator destination", () => {
    expect(homeForRole("radiology_admin")).toBe("/hospital-radiology");
  });
  it("defaults unresolved roles to the existing dashboard", () => {
    expect(homeForRole(null)).toBe("/dashboard");
  });
});