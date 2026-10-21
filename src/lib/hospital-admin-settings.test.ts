import { describe, expect, it } from "vitest";
import { parseHospitalPrice, pendingStaffInvites } from "./hospital-admin-settings";

describe("hospital price settings", () => {
  it("accepts separate NHIS and private consultation prices", () => {
    expect(parseHospitalPrice("750")).toBe(750);
    expect(parseHospitalPrice("5000")).toBe(5000);
  });
  it("rejects blank, negative and sub-kobo prices", () => {
    for (const value of ["", " ", "-1", "1.001", "Infinity"]) expect(parseHospitalPrice(value)).toBeNull();
    expect(parseHospitalPrice("0")).toBe(0);
    expect(parseHospitalPrice("750.50")).toBe(750.5);
  });
});

describe("pending staff requests", () => {
  it("lists only pending unexpired invitations, never accepted or revoked requests", () => {
    const expires_at = "2026-10-22T00:00:00Z";
    const rows = [
      { id: "pending", status: "pending", expires_at },
      { id: "accepted", status: "accepted", expires_at },
      { id: "revoked", status: "revoked", expires_at },
      { id: "expired", status: "pending", expires_at: "2026-10-20T00:00:00Z" },
    ];
    expect(pendingStaffInvites(rows, Date.parse("2026-10-21T14:16:00Z")).map((r) => r.id)).toEqual(["pending"]);
  });
});