import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const hospital = "00000000-0000-0000-0000-000000000001";
const patient = "00000000-0000-0000-0000-000000000002";
const visit = "00000000-0000-0000-0000-000000000003";
const invoice = "00000000-0000-0000-0000-000000000004";
let db: PGlite;
beforeEach(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE TABLE paystack_transactions(id uuid DEFAULT gen_random_uuid(),patient_id uuid,reference text UNIQUE,paystack_ref text,amount numeric,status text,verified_at timestamptz);
    CREATE TABLE patient_wallets(patient_id uuid PRIMARY KEY,balance numeric DEFAULT 0,total_credited numeric DEFAULT 0);
    CREATE FUNCTION credit_patient_wallet(p uuid,a numeric,r text,t text) RETURNS json LANGUAGE plpgsql AS $$ BEGIN
      INSERT INTO patient_wallets VALUES(p,a,a) ON CONFLICT(patient_id) DO UPDATE SET balance=patient_wallets.balance+a,total_credited=patient_wallets.total_credited+a;
      RETURN json_build_object('success',true); END $$;
    CREATE TABLE wallets(id uuid DEFAULT gen_random_uuid(),patient_id text UNIQUE,balance numeric,total_topped_up numeric,updated_at timestamptz);
    CREATE TABLE wallet_transactions(id uuid DEFAULT gen_random_uuid(),wallet_id uuid,patient_id text,hospital_id uuid,amount numeric,amount_kobo bigint,type text,status text,paystack_reference text,previous_balance numeric,new_balance numeric);
    CREATE TABLE hospital_patients(id uuid,hospital_id uuid);
    CREATE TABLE hospital_encounters(id uuid,hospital_id uuid,stage text,status text,closed_at timestamptz);
    CREATE TABLE hospital_invoices(id uuid,hospital_id uuid,encounter_id uuid,paystack_reference text,total_kobo integer,status text,invoice_kind text,paid_online boolean,amount_paid_kobo integer,payment_method text,paid_at timestamptz);
    CREATE TABLE hospital_diagnostic_orders(hospital_id uuid,encounter_id uuid,status text,reviewed_at timestamptz);
    CREATE TABLE hospital_prescriptions(hospital_id uuid,encounter_id uuid,status text);
    INSERT INTO hospital_patients VALUES('${patient}','${hospital}');
    INSERT INTO hospital_encounters VALUES('${visit}','${hospital}','review','open',NULL);
    INSERT INTO hospital_invoices(id,hospital_id,encounter_id,paystack_reference,total_kobo,status,invoice_kind) VALUES('${invoice}','${hospital}','${visit}','DCH-TEST',7500,'draft','nhis_services');
  `);
  await db.exec(readFileSync("drizzle/migrations/0035_atomic_verified_wallet_and_invoice_settlement.sql", "utf8"));
  const repair = readFileSync("drizzle/migrations/0038_hospital_wallet_ledger_integrity.sql", "utf8");
  await db.exec(repair.slice(0, repair.indexOf("CREATE OR REPLACE FUNCTION public.hms_add_nhis_invoice_service")));
});
afterEach(async () => { await db.close(); });
async function settle(amount = 7500, ref = "DCH-TEST") {
  return db.query("SELECT hms_settle_verified_invoice($1::uuid,$2,$3::integer,'card')", [invoice, ref, amount]);
}
describe("verified settlement integrity", () => {
  it("credits a 100-naira patient funding reference only once", async () => {
    for (let n = 0; n < 2; n++) await db.query("SELECT verify_and_credit_paystack($1::uuid,'WALLET-1','PAYSTACK-1',100)", [patient]);
    expect((await db.query("SELECT balance::float,total_credited::float FROM patient_wallets")).rows).toEqual([{ balance: 100, total_credited: 100 }]);
  });
  it("rejects reuse of wallet reference for another patient", async () => {
    await db.query("SELECT verify_and_credit_paystack($1::uuid,'WALLET-1','PAYSTACK-1',100)", [patient]);
    await expect(db.query("SELECT verify_and_credit_paystack($1::uuid,'WALLET-1','PAYSTACK-1',100)", [hospital])).rejects.toThrow("already assigned");
  });
  it("rejects an invoice reference mismatch", async () => { await expect(settle(7500, "OTHER")).rejects.toThrow("mismatch"); });
  it("rejects charging covered consultation full tariff instead of 75-naira patient share", async () => { await expect(settle(75000)).rejects.toThrow("mismatch"); });
  it("does not close a paid visit with unreviewed diagnostics", async () => {
    await db.exec(`INSERT INTO hospital_diagnostic_orders VALUES('${hospital}','${visit}','completed',NULL)`);
    await settle();
    expect((await db.query("SELECT stage,status FROM hospital_encounters")).rows).toEqual([{ stage: "review", status: "open" }]);
  });
  it("moves paid intake to triage instead of discharging", async () => {
    await db.exec("UPDATE hospital_invoices SET invoice_kind='intake'; UPDATE hospital_encounters SET stage='reception'");
    await settle();
    expect((await db.query("SELECT stage,status FROM hospital_encounters")).rows).toEqual([{ stage: "triage", status: "open" }]);
  });
  it("credits a hospital wallet once and keeps a single completed ledger row", async () => {
    await db.exec(`INSERT INTO wallet_transactions(patient_id,hospital_id,amount,type,status,paystack_reference) VALUES('${patient}','${hospital}',100,'top_up_pending','pending','TOPUP-1')`);
    for (let n = 0; n < 2; n++) await db.exec("SELECT hms_confirm_hospital_wallet_topup('TOPUP-1',10000)");
    expect((await db.query("SELECT balance::float FROM wallets")).rows).toEqual([{ balance: 100 }]);
    expect((await db.query("SELECT type,status,previous_balance::float,new_balance::float FROM wallet_transactions")).rows).toEqual([{ type: "top_up", status: "completed", previous_balance: 0, new_balance: 100 }]);
  });
});