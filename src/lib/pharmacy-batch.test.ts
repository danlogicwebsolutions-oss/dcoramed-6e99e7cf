import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
const h = "00000000-0000-0000-0000-000000000001", e = "00000000-0000-0000-0000-000000000002", u = "00000000-0000-0000-0000-000000000003", a = "00000000-0000-0000-0000-000000000004", b = "00000000-0000-0000-0000-000000000005";
let db: PGlite;
beforeEach(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '${u}'::uuid $$;
    CREATE FUNCTION has_hospital_role(h uuid,u uuid,roles text[]) RETURNS boolean LANGUAGE sql AS $$ SELECT h='${h}'::uuid AND current_setting('test.job')=ANY(roles) $$;
    CREATE TABLE hospital_patients(id uuid PRIMARY KEY,hospital_id uuid,authorization_code text,hmo_name text,hmo_provider text);
    CREATE TABLE hospital_encounters(id uuid PRIMARY KEY,hospital_id uuid,hospital_patient_id uuid,total_amount numeric DEFAULT 0,nhis_covered_amount numeric DEFAULT 0,patient_payable numeric DEFAULT 0);
    CREATE TABLE hospital_prescriptions(id uuid PRIMARY KEY,hospital_id uuid,encounter_id uuid,prescribed_by uuid,medication text,dosage text,quantity integer,payer_type text,status text,release_status text,unit_price_kobo integer,amount_due_kobo integer DEFAULT 0,amount_paid_kobo integer DEFAULT 0,pharmacy_note text,invoice_id uuid,preauth_code text,copay_percent numeric,vetted_by uuid,vetted_at timestamptz);
    CREATE TABLE hospital_drugs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),hospital_id uuid,name text,is_active boolean,stock_on_hand integer);
    CREATE TABLE hospital_invoices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),hospital_id uuid,encounter_id uuid,payer_type text,issued_by uuid,invoice_kind text,total_kobo integer,nhis_covered_kobo integer DEFAULT 0,amount_paid_kobo integer DEFAULT 0,status text DEFAULT 'draft',claim_batch_id uuid,payment_method text,paid_at timestamptz);
    CREATE TABLE hospital_invoice_items(id uuid DEFAULT gen_random_uuid(),hospital_id uuid,invoice_id uuid,description text,category text,quantity integer,unit_price_kobo integer);
    CREATE TABLE hospital_nhis_price_list(hospital_id uuid,service_name text,nhis_price numeric,private_price numeric,is_nhis_covered boolean,requires_approval boolean);
    CREATE TABLE hospital_diagnostic_orders(id uuid,hospital_id uuid,encounter_id uuid,payer_type text,tests text[],release_status text,preauth_code text,copay_percent numeric,amount_due_kobo integer,amount_paid_kobo integer,price_kobo integer,invoice_id uuid,vetted_by uuid,vetted_at timestamptz);
    CREATE TABLE notifications(user_id uuid,kind text,title text,body text);
    CREATE TABLE hospital_staff(hospital_id uuid,user_id uuid,is_active boolean,job_role text);
    CREATE TABLE hospital_nhis_claim_batches(id uuid PRIMARY KEY,hospital_id uuid,batch_number text,total_kobo bigint,created_by uuid,status text);
    CREATE FUNCTION hms_bill_prescription(_rx_id uuid,_unit_price_kobo integer) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
      UPDATE hospital_prescriptions SET amount_due_kobo=_unit_price_kobo*quantity,release_status='awaiting_payment' WHERE id=_rx_id AND release_status='awaiting_bill'; END $$;
    INSERT INTO hospital_patients VALUES('${u}','${h}','AUTH-1','HMO-A',null);
    INSERT INTO hospital_encounters(id,hospital_id,hospital_patient_id) VALUES('${e}','${h}','${u}');
    INSERT INTO hospital_drugs(hospital_id,name,is_active,stock_on_hand) VALUES('${h}','Drug A',true,30),('${h}','Drug B',true,30);
    SET test.job='pharmacist';`);
  await db.exec(readFileSync("drizzle/migrations/0040_pharmacy_batch_vetting_and_insurance_handoff.sql", "utf8"));
  await db.exec(readFileSync("drizzle/migrations/0041_grouped_pharmacy_collection_and_hmo_claims.sql", "utf8"));
  await db.exec(`INSERT INTO hospital_prescriptions(id,hospital_id,encounter_id,medication,quantity,payer_type,prescribed_by) VALUES('${a}','${h}','${e}','Drug A',10,'private','${u}'),('${b}','${h}','${e}','Drug B',14,'private','${u}'); INSERT INTO hospital_nhis_price_list VALUES('${h}','Drug A',750,5000,true,false),('${h}','Drug B',500,3000,false,false);`);
});
afterEach(async () => { await db.close(); });
const payload = () => [{ id: a, quantity: 10, unit_price_kobo: 10000, stock_status: "available" }, { id: b, quantity: 14, unit_price_kobo: 5000, stock_status: "available" }];
async function vet(items = payload(), hospital = h) { await db.query("SELECT hms_vet_pharmacy_batch($1::uuid,$2::uuid,$3,$4::jsonb,'checked')", [hospital,e,`RX-${e}`,JSON.stringify(items)]); }
describe("transactional pharmacy batches", () => {
  it("creates one private invoice for both drugs with exact total 170000 kobo", async () => {
    await vet(); expect((await db.query("SELECT total_kobo FROM hospital_invoices")).rows).toEqual([{ total_kobo: 170000 }]);
    expect((await db.query("SELECT status,release_status FROM hospital_prescriptions")).rows).toEqual([{ status: "pending_dispensing", release_status: "awaiting_payment" },{ status: "pending_dispensing", release_status: "awaiting_payment" }]);
  });
  it("rejects a duplicate vet and retains one invoice", async () => { await vet(); await expect(vet()).rejects.toThrow("Batch changed"); expect((await db.query("SELECT count(*)::integer n FROM hospital_invoices")).rows[0]).toEqual({ n: 1 }); });
  it("does not bill a batch if one medicine exceeds stock", async () => { const items = payload(); items[1].quantity=31; await expect(vet(items)).rejects.toThrow("Quantity must be positive"); expect((await db.query("SELECT count(*)::integer n FROM hospital_invoices")).rows[0]).toEqual({ n: 0 }); });
  it("rejects a different hospital", async () => { await expect(vet(payload(),b)).rejects.toThrow("Only the hospital pharmacy team"); });
  it("requires pharmacy vetting before insurance approval and calculates 10% of covered NHIS price", async () => {
    await db.exec(`UPDATE hospital_prescriptions SET payer_type='nhis'; SET test.job='nhis_billing_officer';`);
    await expect(db.query("SELECT hms_vet_order('rx',$1::uuid,'',0,0)",[a])).rejects.toThrow("complete pharmacy availability");
    await db.exec("SET test.job='pharmacist'"); await vet(); await db.exec("SET test.job='nhis_billing_officer'");
    await db.query("SELECT hms_vet_order('rx',$1::uuid,'',0,0)",[a]);
    expect((await db.query("SELECT amount_due_kobo,status,release_status FROM hospital_prescriptions WHERE id=$1",[a])).rows[0]).toEqual({ amount_due_kobo: 75000, status: "pending_dispensing", release_status: "awaiting_payment" });
  });
  it("collects both drugs into their shared invoice without premature paid status", async () => {
    await vet(); await db.exec("SET test.job='cashier'");
    await db.query("SELECT hms_collect_payment('rx',$1::uuid,100000,'cash')",[a]);
    expect((await db.query("SELECT amount_paid_kobo,status FROM hospital_invoices")).rows[0]).toEqual({ amount_paid_kobo: 100000,status: "partial" });
    await db.query("SELECT hms_collect_payment('rx',$1::uuid,70000,'cash')",[b]);
    expect((await db.query("SELECT amount_paid_kobo,status FROM hospital_invoices")).rows[0]).toEqual({ amount_paid_kobo: 170000,status: "paid" });
  });
  it("rejects insurance drug with reason and notifies the doctor and pharmacy", async () => {
    await db.exec("UPDATE hospital_prescriptions SET payer_type='nhis'"); await vet(); await db.exec("SET test.job='nhis_billing_officer'");
    await db.query("SELECT hms_reject_insurance_rx($1::uuid,$2::uuid,'Not authorized')",[h,a]);
    expect((await db.query("SELECT status,rejection_reason FROM hospital_prescriptions WHERE id=$1",[a])).rows[0]).toEqual({ status: "rejected_nhis", rejection_reason: "Not authorized" });
    expect((await db.query("SELECT count(*)::integer n FROM notifications WHERE kind='insurance_rejection'")).rows[0]).toEqual({ n: 1 });
  });
  it("creates a named HMO batch for approved HMO coverage", async () => {
    await db.exec(`UPDATE hospital_prescriptions SET payer_type='hmo';`); await vet(); await db.exec("SET test.job='nhis_billing_officer'");
    await db.query("SELECT hms_vet_order('rx',$1::uuid,'AUTH-1',10,100000)",[a]);
    const invoices = await db.query<{ id: string }>("SELECT id FROM hospital_invoices");
    await db.query("SELECT hms_generate_nhis_claim_batch($1::uuid,$2::uuid[])",[h,invoices.rows.map((i) => i.id)]);
    const result = await db.query<{ batch_number: string; total_kobo: number; status: string }>("SELECT batch_number,total_kobo::integer,status FROM hospital_nhis_claim_batches");
    expect(result.rows[0]?.batch_number.startsWith("HMO-A-")).toBe(true);
    expect(result.rows[0]?.total_kobo).toBe(90000); expect(result.rows[0]?.status).toBe("pending");
  });
});