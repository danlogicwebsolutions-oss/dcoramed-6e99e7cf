import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const hospital = "00000000-0000-0000-0000-000000000001";
const encounter = "00000000-0000-0000-0000-000000000002";
const lab = "00000000-0000-0000-0000-000000000003";
const scan = "00000000-0000-0000-0000-000000000004";
const user = "00000000-0000-0000-0000-000000000005";
let db: PGlite;

beforeEach(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '${user}'::uuid $$;
    CREATE FUNCTION has_hospital_role(h uuid, u uuid, roles text[]) RETURNS boolean LANGUAGE sql AS $$
      SELECT h = '${hospital}'::uuid AND u = auth.uid() AND current_setting('test.job') = ANY(roles)
    $$;
    CREATE TABLE hospital_encounters (id uuid PRIMARY KEY, hospital_id uuid, stage text, status text, updated_at timestamptz);
    CREATE TABLE hospital_diagnostic_orders (id uuid PRIMARY KEY, hospital_id uuid, encounter_id uuid,
      status text, doctor_review_note text, reviewed_by uuid, reviewed_at timestamptz);
    CREATE TABLE hospital_prescriptions (id uuid DEFAULT gen_random_uuid(), hospital_id uuid, encounter_id uuid,
      status text, release_status text, amount_due_kobo integer, amount_paid_kobo integer);
    GRANT USAGE ON SCHEMA public, auth TO authenticated;
    GRANT SELECT, UPDATE ON hospital_encounters, hospital_diagnostic_orders TO authenticated;
    GRANT SELECT ON hospital_prescriptions TO authenticated;
    ALTER TABLE hospital_encounters ENABLE ROW LEVEL SECURITY;
    CREATE POLICY encounter_scope ON hospital_encounters TO authenticated
      USING (hospital_id = '${hospital}') WITH CHECK (hospital_id = '${hospital}');
    ALTER TABLE hospital_diagnostic_orders ENABLE ROW LEVEL SECURITY;
    CREATE POLICY order_scope ON hospital_diagnostic_orders TO authenticated
      USING (hospital_id = '${hospital}') WITH CHECK (hospital_id = '${hospital}');
    INSERT INTO hospital_encounters VALUES ('${encounter}', '${hospital}', 'review', 'open', now());
    INSERT INTO hospital_diagnostic_orders VALUES
      ('${lab}', '${hospital}', '${encounter}', 'completed', null, null, null),
      ('${scan}', '${hospital}', '${encounter}', 'completed', null, null, null);
    INSERT INTO hospital_prescriptions (hospital_id, encounter_id, status, release_status, amount_due_kobo, amount_paid_kobo)
      VALUES ('${hospital}', '${encounter}', 'pending', 'awaiting_vetting', 100000, 0);
    SET test.job = 'doctor';
  `);
  await db.exec(readFileSync("drizzle/migrations/0032_hospital_diagnostic_review_handoff.sql", "utf8"));
  await db.exec(`
    CREATE TRIGGER dcoramed_diagnostic_to_doctor AFTER UPDATE OF status ON hospital_diagnostic_orders
      FOR EACH ROW WHEN (NEW.status = 'completed') EXECUTE FUNCTION dcoramed_push_to_doctor();
    CREATE TRIGGER lab_auto AFTER UPDATE OF status ON hospital_diagnostic_orders
      FOR EACH ROW EXECUTE FUNCTION auto_lab_to_doctor();
    CREATE TRIGGER lab_mirror AFTER UPDATE OF status ON hospital_diagnostic_orders
      FOR EACH ROW EXECUTE FUNCTION lab_to_doctor_general();
  `);
});
afterEach(async () => { await db.close(); });

async function review(id = lab, hospitalId = hospital) {
  await db.exec("SET ROLE authenticated");
  try {
    return await db.query<{ result: { all_reviewed: boolean; stage: string } }>(
      "SELECT hms_review_diagnostic_order($1::uuid, $2::uuid, 'Reviewed result') AS result", [id, hospitalId],
    );
  } finally { await db.exec("RESET ROLE"); }
}
async function visit() {
  return (await db.query<{ stage: string; status: string }>("SELECT stage, status FROM hospital_encounters")).rows[0];
}

describe("diagnostic review handoff", () => {
  it("keeps the visit in review after only one of two results is reviewed", async () => {
    const result = await review();
    expect(result.rows[0]?.result).toEqual({ all_reviewed: false, stage: "review" });
    expect(await visit()).toEqual({ stage: "review", status: "open" });
  });

  it("moves to pharmacy only after both lab and scan are reviewed", async () => {
    await review(lab); await review(scan);
    expect(await visit()).toEqual({ stage: "pharmacy", status: "open" });
    const rows = await db.query<{ reviewed_by: string; reviewed_at: string }>("SELECT reviewed_by, reviewed_at FROM hospital_diagnostic_orders");
    expect(rows.rows.every((r) => r.reviewed_by === user && r.reviewed_at !== null)).toBe(true);
  });

  it("does not change prescription vetting or payment amounts", async () => {
    await review(lab); await review(scan);
    expect((await db.query("SELECT release_status, amount_due_kobo, amount_paid_kobo FROM hospital_prescriptions")).rows[0])
      .toEqual({ release_status: "awaiting_vetting", amount_due_kobo: 100000, amount_paid_kobo: 0 });
  });

  it("retains review while another requested test is unfinished", async () => {
    await db.query("UPDATE hospital_diagnostic_orders SET status = 'ordered' WHERE id = $1", [scan]);
    await review(lab);
    expect(await visit()).toEqual({ stage: "review", status: "open" });
  });

  it("rejects reviewing an unfinished result", async () => {
    await db.query("UPDATE hospital_diagnostic_orders SET status = 'ordered' WHERE id = $1", [lab]);
    await expect(review()).rejects.toThrow("Wait for the completed test result");
    expect((await db.query("SELECT reviewed_at FROM hospital_diagnostic_orders WHERE id = $1", [lab])).rows[0])
      .toEqual({ reviewed_at: null });
  });

  it("blocks a direct pharmacy transition while results are unreviewed", async () => {
    await expect(db.exec("UPDATE hospital_encounters SET stage = 'pharmacy'")).rejects.toThrow("Complete and review all requested test results");
    expect(await visit()).toEqual({ stage: "review", status: "open" });
  });

  it("allows a direct pharmacy transition when no tests were requested", async () => {
    await db.exec("DELETE FROM hospital_diagnostic_orders");
    await db.exec("UPDATE hospital_encounters SET stage = 'pharmacy'");
    expect(await visit()).toEqual({ stage: "pharmacy", status: "open" });
  });

  it("does not send a visit with no prescriptions to pharmacy", async () => {
    await db.exec("DELETE FROM hospital_prescriptions");
    await review(lab); await review(scan);
    expect(await visit()).toEqual({ stage: "review", status: "open" });
  });

  it("rejects non-doctor staff", async () => {
    await db.exec("SET test.job = 'lab_scientist'");
    await expect(review()).rejects.toThrow("Only a hospital doctor");
  });

  it("rejects a different hospital", async () => {
    await expect(review(lab, "00000000-0000-0000-0000-000000000099")).rejects.toThrow("Only a hospital doctor");
  });

  it("completion triggers restore an open doctor review queue instead of pending_review status", async () => {
    await db.exec("UPDATE hospital_encounters SET stage = 'diagnostics', status = 'pending_review'");
    await db.query("UPDATE hospital_diagnostic_orders SET status = 'completed' WHERE id = $1", [lab]);
    expect(await visit()).toEqual({ stage: "review", status: "open" });
  });

  it("editing an already reviewed result does not pull a pharmacy visit backwards", async () => {
    await review(lab); await review(scan);
    await review(lab);
    expect(await visit()).toEqual({ stage: "pharmacy", status: "open" });
  });

  it("completion cannot reopen a closed visit", async () => {
    await db.exec("UPDATE hospital_encounters SET stage = 'completed', status = 'closed'");
    await db.query("UPDATE hospital_diagnostic_orders SET status = 'completed' WHERE id = $1", [lab]);
    expect(await visit()).toEqual({ stage: "completed", status: "closed" });
    await expect(review()).rejects.toThrow("This visit is not open for review");
  });
});