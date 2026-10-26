import { describe, expect, it } from "vitest";
import { canCompletePaidConsultation, canJoinHospitalConsultation, onlineConsultationStatus, verifiedBookingStatus } from "./hospital-online-consultations";

describe("paid hospital doctor consultations", () => {
  it("adapts paid scheduled bookings to awaiting_doctor", () => {
    expect(onlineConsultationStatus("scheduled", "successful")).toBe("awaiting_doctor");
    expect(onlineConsultationStatus("scheduled", "paid")).toBe("awaiting_doctor");
  });
  it("excludes pending and unpaid bookings", () => {
    expect(onlineConsultationStatus("pending_payment", "pending")).toBeNull();
    expect(onlineConsultationStatus("scheduled", "pending")).toBeNull();
    expect(onlineConsultationStatus("pending_payment", "successful")).toBeNull();
  });
  it("excludes completed consultations from the doctor queue", () => {
    expect(onlineConsultationStatus("completed", "successful")).toBeNull();
  });
  it("allows joining only awaiting_doctor in the current hospital", () => {
    expect(canJoinHospitalConsultation({ status: "awaiting_doctor", hospitalId: "vicar" }, "vicar")).toBe(true);
    expect(canJoinHospitalConsultation({ status: "awaiting_doctor", hospitalId: "other" }, "vicar")).toBe(false);
    expect(canJoinHospitalConsultation({ status: "completed", hospitalId: "vicar" }, "vicar")).toBe(false);
    expect(canJoinHospitalConsultation({ status: "awaiting_doctor", hospitalId: "vicar" }, null)).toBe(false);
  });
  it("completes only paid consultations after their scheduled start", () => {
    const start = "2026-10-26T07:00:00Z";
    expect(canCompletePaidConsultation("in_progress", "successful", start, Date.parse(start))).toBe(true);
    expect(canCompletePaidConsultation("scheduled", "pending", start, Date.parse(start))).toBe(false);
    expect(canCompletePaidConsultation("scheduled", "successful", start, Date.parse(start) - 1)).toBe(false);
    expect(canCompletePaidConsultation("cancelled", "paid", start, Date.parse(start))).toBe(false);
  });
  it("verified payment activates pending bookings without reopening completed ones", () => {
    expect(verifiedBookingStatus("pending_payment")).toBe("scheduled");
    expect(verifiedBookingStatus("completed")).toBe("completed");
    expect(verifiedBookingStatus("cancelled")).toBe("cancelled");
    expect(verifiedBookingStatus("in_progress")).toBe("in_progress");
  });
});