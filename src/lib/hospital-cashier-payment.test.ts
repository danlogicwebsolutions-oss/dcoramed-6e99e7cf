import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: client }));
import { recordCashierPayment } from "./hospital-cashier-payment";

const hospital = "00000000-0000-0000-0000-000000000001";
const visit = "00000000-0000-0000-0000-000000000002";
const invoice = "00000000-0000-0000-0000-000000000003";
let db: PGlite;

beforeEach(async () => {
  vi.clearAllMocks();
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '${hospital}'::uuid $$;
    CREATE FUNCTION has_hospital_role(uuid,uuid,text[]) RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
    CREATE TABLE hospital_encounters(id uuid,hospital_id uuid,stage text,status text,closed_at timestamptz);
    CREATE TABLE hospital_invoices(id uuid,hospital_id uuid,encounter_id uuid,total_kobo integer,amount_paid_kobo integer,status text,invoice_kind text,payment_method text,paid_at timestamptz);
    CREATE TABLE hospital_diagnostic_orders(hospital_id uuid,encounter_id uuid,status text,reviewed_at timestamptz);
    CREATE TABLE hospital_prescriptions(hospital_id uuid,encounter_id uuid,status text);
    INSERT INTO hospital_encounters VALUES('${visit}','${hospital}','pharmacy','open',NULL);
    INSERT INTO hospital_invoices VALUES('${invoice}','${hospital}','${visit}',7500,0,'unpaid','pharmacy',NULL,NULL);
    INSERT INTO hospital_prescriptions VALUES('${hospital}','${visit}','pending_dispensing');
  `);
  const migration = readFileSync("drizzle/migrations/0036_hospital_collection_and_role_write_guards.sql", "utf8");
  await db.exec(migration.slice(0, migration.indexOf("CREATE OR REPLACE FUNCTION public.hms_guard_invoice_paid_fields")));
  client.rpc.mockImplementation(async (_name, args) => {
    try {
      await db.query("SELECT hms_record_invoice_collection($1::uuid,$2::uuid,$3::integer,$4)", [args._hospital_id, args._invoice_id, args._amount_kobo, args._method]);
      return { error: null };
    } catch (error) { return { error }; }
  });
});
afterEach(async () => { await db.close(); });

describe("cashier payment handoff", () => {
  it("keeps a paid drug visit at pharmacy, open for dispensing, instead of triage", async () => {
    expect((await recordCashierPayment(hospital, invoice, 7500, "cash")).error).toBeNull();
    expect((await db.query("SELECT stage,status FROM hospital_encounters")).rows).toEqual([{ stage: "pharmacy", status: "open" }]);
    expect((await db.query("SELECT status,amount_paid_kobo FROM hospital_invoices")).rows).toEqual([{ status: "paid", amount_paid_kobo: 7500 }]);
    expect(client.from).not.toHaveBeenCalled();
  });
  it("still sends a fully paid reception intake to triage", async () => {
    await db.exec("UPDATE hospital_encounters SET stage='reception'; UPDATE hospital_invoices SET invoice_kind='intake'");
    expect((await recordCashierPayment(hospital, invoice, 7500, "pos")).error).toBeNull();
    expect((await db.query("SELECT stage FROM hospital_encounters")).rows).toEqual([{ stage: "triage" }]);
  });
  it("does not move a later clinical visit back to triage even for an old intake bill", async () => {
    await db.exec("UPDATE hospital_invoices SET invoice_kind='intake'");
    await recordCashierPayment(hospital, invoice, 7500, "transfer");
    expect((await db.query("SELECT stage FROM hospital_encounters")).rows).toEqual([{ stage: "pharmacy" }]);
  });
  it("leaves the visit and invoice unchanged if collection fails", async () => {
    expect((await recordCashierPayment(hospital, invoice, 8000, "cash")).error).toBeTruthy();
    expect((await db.query("SELECT stage FROM hospital_encounters")).rows).toEqual([{ stage: "pharmacy" }]);
    expect((await db.query("SELECT status,amount_paid_kobo FROM hospital_invoices")).rows).toEqual([{ status: "unpaid", amount_paid_kobo: 0 }]);
  });
});