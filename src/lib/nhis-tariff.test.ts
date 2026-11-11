import { describe, expect, it } from "vitest";
import { nhisPatientDueKobo, parseNhisCsv } from "./nhis-tariff";

describe("NHIS tariff format", () => {
  it("parses quoted canonical rows with separate NHIS and private prices", () => {
    const result = parseNhisCsv(`Code,Service Name,Category,NHIS Price,Private Price,Covered,Dosage Form,Strengths,Presentation\r\nLAB-001,"Full Blood Count, FBC",Laboratory,500,3000,true,,,`);
    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([{
      code: "LAB-001",
      service_name: "Full Blood Count, FBC",
      category: "lab",
      nhis_price: 500,
      private_price: 3000,
      is_nhis_covered: true,
      dosage_form: "",
      strengths: "",
      presentation: "",
    }]);
  });

  it("accepts the existing seven-column NHIS drug format", () => {
    const result = parseNhisCsv("Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%)\nDRG-001,Amoxicillin,Capsule,500mg,10 capsules,750,10");
    expect(result.errors).toEqual([]);
    expect(result.rows[0]).toMatchObject({
      code: "DRG-001",
      service_name: "Amoxicillin 500mg Capsule",
      category: "pharmacy",
      nhis_price: 750,
      private_price: 750,
      is_nhis_covered: true,
    });
  });

  it("rejects unsupported copay percentages and invalid prices with row numbers", () => {
    const result = parseNhisCsv("Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%)\nDRG-001,Amoxicillin,Capsule,500mg,10 capsules,750,20\nDRG-002,Paracetamol,Tablet,500mg,10 tablets,abc,10");
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      "Row 2: covered NHIS items use 10%; uncovered items use 0%",
      "Row 3: enter valid NHIS and private prices",
    ]);
  });

  it("charges exactly 10% of the covered NHIS tariff", () => {
    const tariff = parseNhisCsv("Code,Service Name,Category,NHIS Price,Private Price,Covered\nC-1,Consultation,consultation,750,5000,true").rows[0];
    expect(nhisPatientDueKobo(tariff, 1)).toBe(7500);
    expect(nhisPatientDueKobo(tariff, 2)).toBe(15000);
  });

  it("charges the full private tariff for an uncovered NHIS service", () => {
    const tariff = parseNhisCsv("Code,Service Name,Category,NHIS Price,Private Price,Covered\nL-1,FBC,lab,500,3000,false").rows[0];
    expect(nhisPatientDueKobo(tariff, 1)).toBe(300000);
    expect(nhisPatientDueKobo(tariff, 2)).toBe(600000);
  });

  it("uses zero rather than ten when a legacy row is uncovered", () => {
    const result = parseNhisCsv("Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%)\nDRG-0,Special drug,Tablet,1g,1 tablet,2500,0");
    expect(result.errors).toEqual([]);
    expect(result.rows[0].is_nhis_covered).toBe(false);
    expect(nhisPatientDueKobo(result.rows[0], 1)).toBe(250000);
  });
});
