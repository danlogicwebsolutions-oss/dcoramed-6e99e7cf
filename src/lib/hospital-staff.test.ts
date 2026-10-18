import { describe, expect, it, vi, beforeEach } from "vitest";
const mocks = vi.hoisted(() => ({ update: vi.fn(), hospital: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  let validate: (data: unknown) => unknown;
  const builder = { middleware: () => builder, inputValidator: (fn: typeof validate) => { validate = fn; return builder; }, handler: (fn: (args: unknown) => unknown) => ({ run: async (data: unknown, context: unknown) => fn({ data: validate(data), context }) }) };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  from: () => { const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: { id: STAFF, hospital_id: HOSPITAL, user_id: "staff-user", email: null } }) }; return q; },
  auth: { admin: { updateUserById: mocks.update } },
} }));
import { createHospitalStaffAccount, resetHospitalStaffPassword, WORKSTATION_FOR_JOB } from "./hospital-staff.functions";
const STAFF = "11111111-1111-4111-8111-111111111111";
const HOSPITAL = "22222222-2222-4222-8222-222222222222";
const context = { userId: "admin-user", supabase: { from: () => {
  const q = { select: () => q, eq: () => q, maybeSingle: mocks.hospital }; return q;
} } };
const reset = resetHospitalStaffPassword as unknown as { run: (data: unknown, context: unknown) => Promise<unknown> };
const create = createHospitalStaffAccount as unknown as { run: (data: unknown, context: unknown) => Promise<unknown> };
beforeEach(() => { vi.clearAllMocks(); mocks.update.mockResolvedValue({ error: null }); mocks.hospital.mockResolvedValue({ data: { name: "Hospital A", owner_user_id: "admin-user" } }); });
describe("staff password administration", () => {
  it("sets the chosen password for the authorized hospital staff account", async () => {
    await reset.run({ staffId: STAFF, password: "Chosen-Safe-1234" }, context);
    expect(mocks.update).toHaveBeenCalledWith("staff-user", { password: "Chosen-Safe-1234" });
  });
  it("rejects another hospital's administrator before changing a password", async () => {
    mocks.hospital.mockResolvedValue({ data: null });
    await expect(reset.run({ staffId: STAFF, password: "Chosen-Safe-1234" }, context)).rejects.toThrow("Hospital not found");
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("rejects passwords below the existing dialog minimum", async () => {
    await expect(reset.run({ staffId: STAFF, password: "short" }, context)).rejects.toThrow();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
describe("staff login destinations", () => {
  it("routes lab scientists to diagnostics", () => expect(WORKSTATION_FOR_JOB.lab_scientist).toBe("/hospital-diagnostics"));
  it("routes radiographers to radiology", () => expect(WORKSTATION_FOR_JOB.radiographer).toBe("/hospital-radiology"));
  it("routes NHIS front desk to reception", () => expect(WORKSTATION_FOR_JOB.nhis_front_desk).toBe("/hospital-reception"));
  it("routes billing officers to billing", () => expect(WORKSTATION_FOR_JOB.billing_officer).toBe("/hospital-billing"));
});
describe("required staff details", () => {
  const input = { hospitalId: HOSPITAL, email: "staff@example.test", fullName: "Test Staff", jobRole: "nurse", phone: "08012345678", departmentId: STAFF };
  it("rejects an empty phone number", async () => {
    await expect(create.run({ ...input, phone: "  " }, context)).rejects.toThrow("Phone number is required");
  });
  it("rejects registration without a department", async () => {
    await expect(create.run({ ...input, departmentId: null }, context)).rejects.toThrow();
  });
  it("rejects a department not found in the caller's hospital", async () => {
    mocks.hospital.mockResolvedValueOnce({ data: { name: "Hospital A", owner_user_id: "admin-user" } }).mockResolvedValueOnce({ data: null });
    await expect(create.run(input, context)).rejects.toThrow("Select a department belonging to this hospital");
  });
});