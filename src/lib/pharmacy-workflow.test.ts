import { describe, expect, it } from "vitest";
import { canDispensePrescription, needsPharmacyVetting } from "./pharmacy-workflow";
import { groupInsuranceVisits, insuranceTotals } from "./insurance-visits";
describe("pharmacy availability and insurance rules", () => {
  it("requires vetting for newly sent prescriptions", () => expect(needsPharmacyVetting({ status: "pending_vetting", release_status: "awaiting_bill" })).toBe(true));
  it.each(["pending_vetting", "pending_nhis_approval", "rejected_nhis", "rejected_nhis"])("does not dispense %s even if incorrectly marked paid", (status) => expect(canDispensePrescription({ status, release_status: "paid" }, "pharmacy")).toBe(false));
  it("allows approved pending dispensing only after payment", () => {
    expect(canDispensePrescription({ status: "pending_dispensing", release_status: "awaiting_payment" }, "pharmacy")).toBe(false);
    expect(canDispensePrescription({ status: "pending_dispensing", release_status: "paid" }, "pharmacy")).toBe(true);
  });
  it.each(["awaiting_payment", "vetted"])("does not treat %s as payment clearance", (release_status) => {
    expect(canDispensePrescription({ status: "pending_dispensing", release_status, pharmacy_vetted_at: "2026-11-15T08:55:00Z" }, "pharmacy")).toBe(false);
  });
  it("combines two visits for the same patient and day but not another patient or day", () => {
    const grouped = groupInsuranceVisits([{ id: "1", hospital_patient_id: "A", created_at: "2026-10-20T08:00:00Z" }, { id: "2", hospital_patient_id: "A", created_at: "2026-10-20T10:00:00Z" }, { id: "3", hospital_patient_id: "B", created_at: "2026-10-20T10:00:00Z" }, { id: "4", hospital_patient_id: "A", created_at: "2026-10-21T10:00:00Z" }]);
    expect(grouped.map((g) => g.map((v) => v.id))).toEqual([["1", "2"], ["3"], ["4"]]);
  });
  it("includes approved coverage and patient share once; excludes cancelled charges", () => {
    const base = { encounter_id: "A", amount_paid_kobo: 0, claim_batch_id: null };
    expect(insuranceTotals([{ ...base, id: "1", status: "unpaid", total_kobo: 7500, nhis_covered_kobo: 67500 }, { ...base, id: "2", status: "cancelled", total_kobo: 10000, nhis_covered_kobo: 90000 }])).toEqual({ total: 75000, payable: 7500, covered: 67500, patientPaid: 0, claim: 67500 });
  });
});