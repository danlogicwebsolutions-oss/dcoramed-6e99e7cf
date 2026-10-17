import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const hospital = "00000000-0000-0000-0000-000000000001";
const otherHospital = "00000000-0000-0000-0000-000000000002";
const rxId = "00000000-0000-0000-0000-000000000003";
const drugId = "00000000-0000-0000-0000-000000000004";
const userId = "00000000-0000-0000-0000-000000000005";
const migration = readFileSync("drizzle/migrations/0031_atomic_hospital_prescription_dispensing.sql", "utf8");
const stockSource = readFileSync("supabase/migrations/20260915075059_9674dd69-d6f9-4e88-8d30-a65003f3bd61.sql", "utf8");
const stockTrigger = stockSource.slice(stockSource.indexOf("CREATE OR REPLACE FUNCTION public.apply_stock_movement()"));
let db: PGlite;

beforeEach(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '${userId}'::uuid $$;
    CREATE FUNCTION public.has_hospital_role(h uuid, u uuid, roles text[]) RETURNS boolean LANGUAGE sql AS $$
      SELECT h = '${hospital}'::uuid AND u = auth.uid() AND current_setting('test.job') = ANY(roles)
    $$;
    CREATE TABLE hospital_drugs (id uuid PRIMARY KEY, hospital_id uuid, name text, is_active boolean,
      stock_on_hand integer, unit_price_kobo integer, updated_at timestamptz);
    CREATE TABLE hospital_prescriptions (id uuid PRIMARY KEY, hospital_id uuid, encounter_id uuid,
      medication text, quantity integer, status text, release_status text, unit_price_kobo integer,
      dispensed_by uuid, dispensed_at timestamptz);
    CREATE TABLE hospital_stock_movements (id uuid DEFAULT gen_random_uuid(), hospital_id uuid, drug_id uuid,
      direction text, quantity integer CHECK (quantity > 0), unit_value_kobo integer, reason text,
      reference text, encounter_id uuid, prescription_id uuid, recorded_by uuid);
    GRANT USAGE ON SCHEMA public, auth TO authenticated;
    GRANT SELECT ON hospital_drugs TO authenticated;
    GRANT SELECT, UPDATE ON hospital_prescriptions TO authenticated;
    GRANT SELECT, INSERT ON hospital_stock_movements TO authenticated;
    ALTER TABLE hospital_prescriptions ENABLE ROW LEVEL SECURITY;
    CREATE POLICY rx_scope ON hospital_prescriptions TO authenticated
      USING (has_hospital_role(hospital_id, auth.uid(), ARRAY['pharmacist','hospital_admin']))
      WITH CHECK (has_hospital_role(hospital_id, auth.uid(), ARRAY['pharmacist','hospital_admin']));
    ALTER TABLE hospital_stock_movements ENABLE ROW LEVEL SECURITY;
    CREATE POLICY stock_scope ON hospital_stock_movements TO authenticated
      USING (has_hospital_role(hospital_id, auth.uid(), ARRAY['pharmacist','hospital_admin']))
      WITH CHECK (has_hospital_role(hospital_id, auth.uid(), ARRAY['pharmacist','hospital_admin']));
    INSERT INTO hospital_drugs VALUES ('${drugId}', '${hospital}', 'Amoxicillin', true, 30, 50000, now());
    INSERT INTO hospital_prescriptions VALUES ('${rxId}', '${hospital}', null, 'Amoxicillin', 14,
      'pending', 'paid', 50000, null, null);
    SET test.job = 'pharmacist';
  `);
  await db.exec(stockTrigger);
  await db.exec(migration);
});

afterEach(async () => { await db.close(); });

async function dispense(h = hospital) {
  await db.exec("SET ROLE authenticated");
  try {
    return await db.query<{ result: { already_dispensed: boolean; stock_deducted: boolean } }>(
      "SELECT hms_dispense_prescription($1::uuid, $2::uuid) AS result", [rxId, h],
    );
  } finally {
    await db.exec("RESET ROLE");
  }
}

async function state() {
  return (await db.query<{ stock: number; status: string; movements: number }>(`
    SELECT d.stock_on_hand AS stock, r.status,
      (SELECT count(*)::integer FROM hospital_stock_movements) AS movements
    FROM hospital_drugs d CROSS JOIN hospital_prescriptions r
  `)).rows[0];
}

describe("atomic hospital dispensing", () => {
  it("dispenses 14 tablets from 30 and links exactly one movement", async () => {
    await dispense();
    expect(await state()).toEqual({ stock: 16, status: "dispensed", movements: 1 });
    const movement = await db.query<{ prescription_id: string; recorded_by: string }>("SELECT prescription_id, recorded_by FROM hospital_stock_movements");
    expect(movement.rows[0]).toEqual({ prescription_id: rxId, recorded_by: userId });
  });

  it("retry does not deduct another 14 tablets", async () => {
    await dispense();
    const retry = await dispense();
    expect(retry.rows[0]?.result.already_dispensed).toBe(true);
    expect(await state()).toEqual({ stock: 16, status: "dispensed", movements: 1 });
  });

  it("insufficient stock leaves prescription pending and inventory untouched", async () => {
    await db.exec("UPDATE hospital_drugs SET stock_on_hand = 10");
    await expect(dispense()).rejects.toThrow("Only 10 unit(s)");
    expect(await state()).toEqual({ stock: 10, status: "pending", movements: 0 });
  });

  it("a failed prescription update rolls back the stock deduction", async () => {
    await db.exec(`CREATE FUNCTION reject_dispense() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'simulated prescription failure'; END $$;
      CREATE TRIGGER reject_dispense BEFORE UPDATE ON hospital_prescriptions FOR EACH ROW EXECUTE FUNCTION reject_dispense();`);
    await expect(dispense()).rejects.toThrow("simulated prescription failure");
    expect(await state()).toEqual({ stock: 30, status: "pending", movements: 0 });
  });

  it.each(["awaiting_bill", "awaiting_payment", "awaiting_vetting", "vetted"])("blocks %s prescriptions", async (release) => {
    await db.query("UPDATE hospital_prescriptions SET release_status = $1", [release]);
    await expect(dispense()).rejects.toThrow("Collect payment or complete NHIS approval");
    expect(await state()).toEqual({ stock: 30, status: "pending", movements: 0 });
  });

  it.each(["paid", "partial", "released"])("preserves the existing %s release permission", async (release) => {
    await db.query("UPDATE hospital_prescriptions SET release_status = $1", [release]);
    await dispense();
    expect(await state()).toEqual({ stock: 16, status: "dispensed", movements: 1 });
  });

  it("rejects another hospital", async () => {
    await expect(dispense(otherHospital)).rejects.toThrow("Only the hospital pharmacy team");
    expect(await state()).toEqual({ stock: 30, status: "pending", movements: 0 });
  });

  it("rejects a doctor without a pharmacy role", async () => {
    await db.exec("SET test.job = 'doctor'");
    await expect(dispense()).rejects.toThrow("Only the hospital pharmacy team");
    expect(await state()).toEqual({ stock: 30, status: "pending", movements: 0 });
  });

  it("retains non-stock dispensing without an unrelated deduction", async () => {
    await db.exec("UPDATE hospital_prescriptions SET medication = 'External medicine'");
    const result = await dispense();
    expect(result.rows[0]?.result.stock_deducted).toBe(false);
    expect(await state()).toEqual({ stock: 30, status: "dispensed", movements: 0 });
  });
});