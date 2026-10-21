import { describe, expect, it } from "vitest";
import { matchingClinicalServices } from "./clinical-service-search";

describe("three-letter clinical service selection", () => {
  const services = [{ name: "Full Blood Count (FBC)" }, { name: "Malaria RDT" }, { name: "Chest X-Ray" }];
  it("does not search with fewer than three letters", () => {
    expect(matchingClinicalServices(services, "Ma")).toEqual([]);
  });
  it("returns laboratory services after three letters", () => {
    expect(matchingClinicalServices(services, "mal")).toEqual([{ name: "Malaria RDT" }]);
  });
  it("returns radiology services after three letters", () => {
    expect(matchingClinicalServices(services, "CHE")).toEqual([{ name: "Chest X-Ray" }]);
  });
  it("matches laboratory abbreviations", () => {
    expect(matchingClinicalServices(services, " FBC ")).toEqual([{ name: "Full Blood Count (FBC)" }]);
  });
});