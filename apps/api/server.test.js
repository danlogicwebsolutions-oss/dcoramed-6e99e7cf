const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { app, pool } = require("./server");

let server;
let baseUrl;

before(async () => {
  process.env.HOSPITAL_ID = "test-hospital";
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await pool.end();
});

test("health is public and reports the configured hospital", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.hospital_id, "test-hospital");
  assert.ok(Number.isFinite(Date.parse(body.time)));
});

test("patient routes reject requests without a JWT", async () => {
  const response = await fetch(`${baseUrl}/api/patients`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: "Authentication required" });
});
