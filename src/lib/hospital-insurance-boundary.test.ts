import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

let db: PGlite;
const hospital = "00000000-0000-0000-0000-000000000001";
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '${hospital}'::uuid $$;
    CREATE FUNCTION has_role(u uuid,r text) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
    CREATE FUNCTION has_hospital_role(h uuid,u uuid,roles text[]) RETURNS boolean LANGUAGE sql AS $$ SELECT current_setting('test.job')=ANY(roles) $$;
    CREATE TABLE hospital_patients(id int PRIMARY KEY,hospital_id uuid,payer_type text,nhis_id text,authorization_code text);
    CREATE TABLE hospital_encounters(id int PRIMARY KEY,hospital_id uuid,hospital_patient_id int,payer_type text);
    CREATE TABLE hospital_invoices(id int PRIMARY KEY,hospital_id uuid,encounter_id int,payer_type text);
    CREATE TABLE hospital_invoice_items(id int PRIMARY KEY,hospital_id uuid,invoice_id int);
    CREATE TABLE hospital_diagnostic_orders(id int PRIMARY KEY,hospital_id uuid,encounter_id int,payer_type text);
    CREATE TABLE hospital_prescriptions(id int PRIMARY KEY,hospital_id uuid,encounter_id int,payer_type text);
    CREATE TABLE hospital_oxygen_orders(id int PRIMARY KEY,hospital_id uuid,hospital_patient_id int);
    GRANT USAGE ON SCHEMA public,auth TO authenticated;
    GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
    SET test.job='receptionist';`);
  for (const table of ["hospital_patients", "hospital_encounters", "hospital_invoices", "hospital_invoice_items", "hospital_diagnostic_orders", "hospital_prescriptions", "hospital_oxygen_orders"]) {
    await db.exec(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY; CREATE POLICY staff_access ON ${table} FOR ALL TO authenticated USING(true) WITH CHECK(true);`);
  }
  await db.exec(readFileSync("drizzle/migrations/0042_insurance_workstation_payer_boundary.sql", "utf8"));
  for (const [id, payer] of [[1,"private"], [2,"nhis"], [3,"hmo"]] as const) {
    await db.exec(`INSERT INTO hospital_patients VALUES(${id},'${hospital}','${payer}','1234567890','AUTH-1');
      INSERT INTO hospital_encounters VALUES(${id},'${hospital}',${id},'${payer}');
      INSERT INTO hospital_invoices VALUES(${id},'${hospital}',${id},'${payer}');
      INSERT INTO hospital_invoice_items VALUES(${id},'${hospital}',${id});
      INSERT INTO hospital_diagnostic_orders VALUES(${id},'${hospital}',${id},'${payer}');
      INSERT INTO hospital_prescriptions VALUES(${id},'${hospital}',${id},'${payer}');
      INSERT INTO hospital_oxygen_orders VALUES(${id},'${hospital}',${id});`);
  }
  await db.exec(`CREATE TRIGGER validate_payer BEFORE INSERT OR UPDATE ON hospital_patients FOR EACH ROW EXECUTE FUNCTION hms_validate_patient_payer(); SET ROLE authenticated;`);
}, 30000);
beforeEach(async () => { await db.exec("SET test.job='nhis_front_desk'"); });
afterAll(async () => { await db.close(); });

describe("database insurance desk isolation", () => {
  for (const table of ["hospital_patients", "hospital_encounters", "hospital_invoices", "hospital_invoice_items", "hospital_diagnostic_orders", "hospital_prescriptions", "hospital_oxygen_orders"]) {
    it(`returns only NHIS/HMO records from ${table} despite broad staff policies`, async () => {
      expect((await db.query(`SELECT id FROM ${table} ORDER BY id`)).rows).toEqual([{id:2},{id:3}]);
    });
  }
  it("refuses private patient registration", async () => {
    await expect(db.exec(`INSERT INTO hospital_patients VALUES(4,'${hospital}','private',null,null)`)).rejects.toThrow("NHIS/HMO patients only");
  });
  it("allows HMO registration at NHIS desk", async () => {
    await db.exec(`INSERT INTO hospital_patients VALUES(5,'${hospital}','hmo',null,null)`);
    expect((await db.query("SELECT id FROM hospital_patients WHERE id=5")).rows).toEqual([{id:5}]);
    await db.exec("DELETE FROM hospital_patients WHERE id=5");
  });
  it("refuses a private encounter disguised as an NHIS request", async () => {
    await expect(db.exec(`INSERT INTO hospital_encounters VALUES(4,'${hospital}',1,'nhis')`)).rejects.toThrow("row-level security");
  });
  it("cannot update a private patient", async () => {
    expect((await db.query("UPDATE hospital_patients SET payer_type='hmo' WHERE id=1 RETURNING id")).rows).toEqual([]);
  });
  it("preserves private reception records", async () => {
    await db.exec("SET test.job='receptionist'");
    expect((await db.query("SELECT id FROM hospital_patients WHERE id=1")).rows).toEqual([{id:1}]);
  });
  it("hides private requests from NHIS billing officers", async () => {
    await db.exec("SET test.job='nhis_billing_officer'");
    expect((await db.query("SELECT id FROM hospital_prescriptions ORDER BY id")).rows).toEqual([{id:2},{id:3}]);
  });
});