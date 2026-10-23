import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ maybeSingle: vi.fn(), eq: vi.fn(), getUser: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: mocks.eq }) }),
    auth: { getUser: mocks.getUser },
  },
}));
vi.mock("@/lib/hospital-ai.functions", () => ({
  getHospitalAiBalance: vi.fn(), startHospitalAiTopup: vi.fn(), verifyHospitalAiTopup: vi.fn(),
}));

import { resolveHospitalAiId } from "./hospital-ai-credits";

describe("hospital AI credit hospital resolution", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.eq.mockReturnValue({ maybeSingle: mocks.maybeSingle });
  });

  it("keeps an existing hospital ID without an owner lookup", async () => {
    const id = "bdc79f62-f5bf-4d27-99cb-56c4f3e8a1dd";
    mocks.maybeSingle.mockResolvedValue({ data: { id }, error: null });
    await expect(resolveHospitalAiId(id)).resolves.toBe(id);
    expect(mocks.getUser).not.toHaveBeenCalled();
  });

  it("resolves Vicar through the authenticated owner when the supplied ID is missing", async () => {
    mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { id: "bdc79f62-f5bf-4d27-99cb-56c4f3e8a1dd" }, error: null });
    mocks.getUser.mockResolvedValue({ data: { user: { id: "authenticated-owner" } }, error: null });
    await expect(resolveHospitalAiId("missing-hospital"))
      .resolves.toBe("bdc79f62-f5bf-4d27-99cb-56c4f3e8a1dd");
    expect(mocks.eq).toHaveBeenNthCalledWith(1, "id", "missing-hospital");
    expect(mocks.eq).toHaveBeenNthCalledWith(2, "owner_user_id", "authenticated-owner");
  });

  it("refuses to return a missing ID when the owner has no hospital", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.getUser.mockResolvedValue({ data: { user: { id: "owner" } }, error: null });
    await expect(resolveHospitalAiId("missing")).rejects.toThrow("No hospital linked");
  });

  it("does not substitute an owner hospital after a failed existence query", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: new Error("Read failed") });
    await expect(resolveHospitalAiId("hospital")).rejects.toThrow("Read failed");
    expect(mocks.getUser).not.toHaveBeenCalled();
  });
});