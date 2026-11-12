import { afterEach, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

let db: PGlite | undefined;
afterEach(async () => { await db?.close(); });
async function setup() {
  db = new PGlite();
  await db.exec(`CREATE TABLE hospitals(id uuid PRIMARY KEY, mrn_prefix text, mrn_seq integer DEFAULT 0);
    CREATE TABLE hospital_patients(id serial PRIMARY KEY, hospital_id uuid, mrn text, UNIQUE(hospital_id,mrn));
    INSERT INTO hospitals VALUES ('00000000-0000-0000-0000-000000000001','VH',7),('00000000-0000-0000-0000-000000000002','AH',0);`);
  await db.exec(readFileSync(new URL("../../drizzle/migrations/0052_hospital_patient_number_format.sql", import.meta.url), "utf8"));
  await db.exec(`CREATE TRIGGER assign_mrn BEFORE INSERT ON hospital_patients FOR EACH ROW EXECUTE FUNCTION assign_hospital_mrn();`);
  return db;
}
describe("hospital-owned patient numbers", { timeout: 20000 }, () => {
  it("registers the next patient as VH/00008, never DCM/00008", async () => {
    const connection = await setup();
    const result = await connection.query<{ mrn: string }>(`INSERT INTO hospital_patients(hospital_id,mrn) VALUES ('00000000-0000-0000-0000-000000000001','DCM/00008') RETURNING mrn`);
    expect(result.rows[0]?.mrn).toBe("VH/00008");
  });
  it("keeps each hospital's number sequence separate", async () => {
    const connection = await setup();
    const result = await connection.query<{ mrn: string }>(`INSERT INTO hospital_patients(hospital_id,mrn) VALUES ('00000000-0000-0000-0000-000000000002','') RETURNING mrn`);
    expect(result.rows[0]?.mrn).toBe("AH/00001");
  });
  it("advances beyond an existing imported hospital number", async () => {
    const connection = await setup();
    await connection.exec(`INSERT INTO hospital_patients(hospital_id,mrn) VALUES ('00000000-0000-0000-0000-000000000001','VH/00020')`);
    const result = await connection.query<{ mrn: string }>(`INSERT INTO hospital_patients(hospital_id,mrn) VALUES ('00000000-0000-0000-0000-000000000001','') RETURNING mrn`);
    expect(result.rows[0]?.mrn).toBe("VH/00021");
  });
});