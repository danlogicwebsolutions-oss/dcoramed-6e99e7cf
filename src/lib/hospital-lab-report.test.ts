import { describe, expect, it } from "vitest";
import { labReportError } from "./hospital-lab-report";

describe("laboratory report submission errors", () => {
  it("preserves the actual rejection from database error objects", () => {
    expect(labReportError({ code: "P0001", message: "This request has not been paid for or vetted yet" }))
      .toBe("This request has not been paid for or vetted yet");
  });
  it("does not report success when no authorized released order was updated", () => {
    expect(labReportError({ code: "PGRST116", message: "Cannot coerce the result to a single JSON object" }))
      .toBe("The report was not saved. Check your laboratory access and that this order has been paid for or vetted, then refresh and retry.");
  });
  it("preserves normal errors", () => {
    expect(labReportError(new Error("Upload failed"))).toBe("Upload failed");
  });
});