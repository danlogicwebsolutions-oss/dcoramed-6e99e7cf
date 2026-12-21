require("dotenv").config();

const crypto = require("node:crypto");
const cors = require("cors");
const express = require("express");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const corsOrigins = [
  process.env.CORS_ORIGIN,
  "http://localhost:3000",
  "https://dcoramed.com",
].filter(Boolean);

app.use(cors({
  origin: corsOrigins,
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "x-hospital-id", "x-api-key"],
}));
app.use(express.json({ limit: "1mb" }));

function authJWT(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token || !process.env.JWT_SECRET) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    const role = claims.app_metadata?.role
      || claims.user_role
      || (claims.role === "authenticated" ? null : claims.role);
    const hospitalId = claims.hospital_id || claims.app_metadata?.hospital_id;
    const userId = claims.user_id || claims.sub;
    if (typeof userId !== "string" || typeof role !== "string") {
      return res.status(401).json({ error: "Invalid authentication token" });
    }
    if (role !== "super_admin" && typeof hospitalId !== "string") {
      return res.status(403).json({ error: "Hospital access is not present in the authenticated session" });
    }
    req.user = { user_id: userId, hospital_id: hospitalId || null, role };
    req.authToken = token;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid authentication token" });
  }
}

function authApiKey(req, res, next) {
  const authorization = req.get("authorization") || "";
  const supplied = req.get("x-api-key")
    || (authorization.startsWith("Bearer ") ? authorization.slice(7) : "");
  const expected = process.env.API_KEY || "";
  const suppliedBuffer = Buffer.from(supplied);
  const expectedBuffer = Buffer.from(expected);
  const valid = expected.length > 0
    && suppliedBuffer.length === expectedBuffer.length
    && crypto.timingSafeEqual(suppliedBuffer, expectedBuffer);
  if (!valid) return res.status(401).json({ error: "Invalid API key" });
  return next();
}

function enforceTenant(req, res, next) {
  if (req.user.role !== "super_admin"
    && req.user.hospital_id !== req.get("x-hospital-id")) {
    return res.status(403).json({ error: "Hospital access denied" });
  }
  return next();
}

function requireHospitalAdmin(req, res, next) {
  if (req.user.role !== "hospital_admin" && req.user.role !== "super_admin") {
    return res.status(403).json({ error: "Hospital administrator access required" });
  }
  return next();
}

function requireTenant(req, res, next) {
  if (!req.user.hospital_id) {
    return res.status(403).json({ error: "A hospital-scoped session is required" });
  }
  return next();
}

async function withTenantTransaction(req, callback) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('request.jwt.claims', $1, true)",
      [JSON.stringify(req.user)],
    );
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

function encryptionKey() {
  const value = process.env.ENCRYPTION_KEY || "";
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes encoded as 64 hexadecimal characters");
  }
  return Buffer.from(value, "hex");
}

function encryptSecret(plaintext) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return ["v1", iv.toString("hex"), cipher.getAuthTag().toString("hex"), ciphertext.toString("hex")].join(":");
}

function decryptSecret(value) {
  const [version, ivHex, tagHex, ciphertextHex] = (value || "").split(":");
  if (version !== "v1" || !ivHex || !tagHex || !ciphertextHex) {
    throw new Error("Stored API key has an unsupported encrypted format");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

function maskSecret(encrypted) {
  if (!encrypted) return null;
  const secret = decryptSecret(encrypted);
  return secret ? `****${secret.slice(-4)}` : null;
}

function validBaseUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol)
      && !parsed.username
      && !parsed.password
      && !parsed.search
      && !parsed.hash;
  } catch {
    return false;
  }
}

function apiError(error, req, res, next) {
  console.error("API request failed:", error);
  if (res.headersSent) return next(error);
  return res.status(500).json({ error: "The request could not be completed" });
}

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    hospital_id: process.env.HOSPITAL_ID,
    time: new Date().toISOString(),
  });
});

app.get("/api/patients", authJWT, requireTenant, enforceTenant, async (req, res, next) => {
  try {
    const result = await withTenantTransaction(req, (client) => client.query(
      `SELECT id, hospital_id, first_name, last_name, dob, gender, phone, address,
              created_at, updated_at
       FROM patients WHERE hospital_id = $1 ORDER BY created_at DESC LIMIT 500`,
      [req.user.hospital_id],
    ));
    return res.json({ patients: result.rows });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/patients", authJWT, requireTenant, enforceTenant, async (req, res, next) => {
  const { first_name, last_name, dob, gender, phone, address } = req.body || {};
  if (typeof first_name !== "string" || !first_name.trim()
    || typeof last_name !== "string" || !last_name.trim()) {
    return res.status(400).json({ error: "first_name and last_name are required" });
  }
  try {
    const patient = await withTenantTransaction(req, async (client) => {
      const result = await client.query(
        `INSERT INTO patients (hospital_id, first_name, last_name, dob, gender, phone, address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, hospital_id, first_name, last_name, dob, gender, phone, address,
                   created_at, updated_at`,
        [
          req.user.hospital_id,
          first_name.trim(),
          last_name.trim(),
          dob || null,
          gender || null,
          phone || null,
          address || null,
        ],
      );
      return result.rows[0];
    });
    return res.status(201).json({ patient });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/patients/:id", authJWT, requireTenant, enforceTenant, async (req, res, next) => {
  try {
    const patient = await withTenantTransaction(req, async (client) => {
      const result = await client.query(
        `SELECT id, hospital_id, first_name, last_name, dob, gender, phone, address,
                created_at, updated_at
         FROM patients WHERE id = $1 AND hospital_id = $2`,
        [req.params.id, req.user.hospital_id],
      );
      return result.rows[0] || null;
    });
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    return res.json({ patient });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/hospital/settings", authJWT, requireTenant, enforceTenant, async (req, res, next) => {
  try {
    const settings = await withTenantTransaction(req, async (client) => {
      const result = await client.query(
        `SELECT h.mode, s.base_url, s.sync_interval, s.status,
                s.api_key_encrypted, s.last_sync_at
         FROM hospitals h
         LEFT JOIN hospital_local_servers s ON s.hospital_id = h.hospital_id
         WHERE h.hospital_id = $1`,
        [req.user.hospital_id],
      );
      return result.rows[0] || null;
    });
    if (!settings) return res.status(404).json({ error: "Hospital not found" });
    return res.json({
      mode: settings.mode,
      base_url: settings.base_url,
      sync_interval: settings.sync_interval ?? 15,
      status: settings.status ?? "disconnected",
      api_key: maskSecret(settings.api_key_encrypted),
      last_sync_at: settings.last_sync_at,
    });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/hospital/settings", authJWT, requireTenant, enforceTenant, requireHospitalAdmin, async (req, res, next) => {
  const { mode, base_url, api_key, sync_interval } = req.body || {};
  const interval = Number(sync_interval);
  if (!["cloud", "local", "hybrid"].includes(mode)
    || !Number.isInteger(interval) || interval < 1 || interval > 1440
    || (base_url != null && base_url !== "" && !validBaseUrl(base_url))
    || (api_key != null && typeof api_key !== "string")) {
    return res.status(400).json({ error: "Invalid server settings" });
  }
  if (mode !== "cloud" && !base_url) {
    return res.status(400).json({ error: "A server base_url is required for local or hybrid mode" });
  }

  try {
    const encryptedKey = api_key ? encryptSecret(api_key) : null;
    const settings = await withTenantTransaction(req, async (client) => {
      await client.query(
        "UPDATE hospitals SET mode = $1 WHERE hospital_id = $2",
        [mode, req.user.hospital_id],
      );
      const result = await client.query(
        `INSERT INTO hospital_local_servers
           (hospital_id, base_url, api_key_encrypted, sync_interval, updated_at)
         VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (hospital_id) DO UPDATE SET
           base_url = EXCLUDED.base_url,
           api_key_encrypted = COALESCE(EXCLUDED.api_key_encrypted, hospital_local_servers.api_key_encrypted),
           sync_interval = EXCLUDED.sync_interval,
           updated_at = now()
         RETURNING base_url, sync_interval, status, api_key_encrypted`,
        [req.user.hospital_id, base_url || null, encryptedKey, interval],
      );
      return result.rows[0];
    });
    return res.json({
      mode,
      base_url: settings.base_url,
      sync_interval: settings.sync_interval,
      status: settings.status,
      api_key: maskSecret(settings.api_key_encrypted),
    });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/hospital/test-connection", authJWT, requireTenant, enforceTenant, requireHospitalAdmin, async (req, res, next) => {
  try {
    const settings = await withTenantTransaction(req, async (client) => {
      const result = await client.query(
        `SELECT base_url, api_key_encrypted
         FROM hospital_local_servers WHERE hospital_id = $1`,
        [req.user.hospital_id],
      );
      return result.rows[0] || null;
    });
    if (!settings?.base_url || !validBaseUrl(settings.base_url)) {
      return res.json({ connected: false, latency_ms: null });
    }
    const started = Date.now();
    let response;
    try {
      const headers = settings.api_key_encrypted
        ? { "x-api-key": decryptSecret(settings.api_key_encrypted) }
        : {};
      response = await fetch(`${settings.base_url.replace(/\/+$/, "")}/health`, {
        headers,
        signal: AbortSignal.timeout(6000),
      });
    } catch {
      response = null;
    }
    const latencyMs = Date.now() - started;
    return res.json({ connected: !!response?.ok, latency_ms: latencyMs });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/sync/patient", authApiKey, async (req, res, next) => {
  const tenantId = process.env.CLOUD_HOSPITAL_ID || process.env.HOSPITAL_ID;
  const { kind, hospitalId, payload } = req.body || {};
  if (hospitalId !== tenantId) {
    return res.status(403).json({ error: "Hospital access denied" });
  }
  if (kind !== "patient" || !payload || typeof payload !== "object") {
    return res.status(400).json({ error: "Unsupported sync payload" });
  }
  const firstName = payload.first_name || payload.firstName;
  const lastName = payload.last_name || payload.lastName;
  if (typeof firstName !== "string" || !firstName.trim()
    || typeof lastName !== "string" || !lastName.trim()) {
    return res.status(400).json({ error: "Patient first and last names are required" });
  }
  const serviceRequest = {
    user: { user_id: "api-key-sync", hospital_id: tenantId, role: "hospital_admin" },
  };
  try {
    const result = await withTenantTransaction(serviceRequest, (client) => client.query(
      `INSERT INTO patients (id, hospital_id, first_name, last_name, dob, gender, phone, address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         first_name = EXCLUDED.first_name,
         last_name = EXCLUDED.last_name,
         dob = EXCLUDED.dob,
         gender = EXCLUDED.gender,
         phone = EXCLUDED.phone,
         address = EXCLUDED.address,
         updated_at = now()
       WHERE patients.hospital_id = EXCLUDED.hospital_id
       RETURNING id`,
      [
        payload.id || crypto.randomUUID(),
        tenantId,
        firstName.trim(),
        lastName.trim(),
        payload.dob || payload.date_of_birth || null,
        payload.gender || null,
        payload.phone || null,
        payload.address || null,
      ],
    ));
    if (result.rowCount !== 1) {
      return res.status(409).json({ error: "Record belongs to another hospital" });
    }
    return res.status(202).json({ received: true });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/sync/now", authJWT, requireTenant, enforceTenant, async (req, res, next) => {
  try {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
      return res.status(503).json({ error: "Supabase sync is not configured on this server" });
    }
    const result = await withTenantTransaction(req, (client) => client.query(
      `SELECT id, hospital_id, first_name, last_name, dob, gender, phone, address,
              created_at, updated_at
       FROM patients WHERE hospital_id = $1 ORDER BY created_at`,
      [req.user.hospital_id],
    ));
    const patients = result.rows.map((patient) => ({
      id: patient.id,
      hospital_id: patient.hospital_id,
      full_name: `${patient.first_name} ${patient.last_name}`.trim(),
      date_of_birth: patient.dob,
      gender: patient.gender,
      phone: patient.phone,
      address: patient.address,
      created_at: patient.created_at,
      updated_at: patient.updated_at,
    }));
    const response = await fetch(
      `${process.env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/hospital_patients?on_conflict=id`,
      {
        method: "POST",
        headers: {
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${req.authToken}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(patients),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) {
      const details = (await response.text()).slice(0, 1000);
      console.error("Supabase patient sync rejected:", response.status, details);
      return res.status(502).json({ error: "Supabase rejected the patient sync" });
    }
    await withTenantTransaction(req, (client) => client.query(
      `UPDATE hospital_local_servers
       SET last_sync_at = now(), status = 'connected', updated_at = now()
       WHERE hospital_id = $1`,
      [req.user.hospital_id],
    ));
    return res.json({ synced: patients.length });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/admin/hospitals", authJWT, (req, res, next) => {
  if (req.user.role !== "super_admin") {
    return res.status(403).json({ error: "Super administrator access required" });
  }
  withTenantTransaction(req, (client) => client.query(
    `SELECT h.hospital_id, h.name, s.status, s.last_sync_at
     FROM hospitals h
     LEFT JOIN hospital_local_servers s ON s.hospital_id = h.hospital_id
     ORDER BY h.name`,
  )).then(({ rows }) => res.json({
    hospitals: rows.map((row) => ({
      hospital_id: row.hospital_id,
      name: row.name,
      status: row.status || "disconnected",
      last_sync_at: row.last_sync_at,
    })),
  })).catch(next);
});

app.use(apiError);

async function start() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ role: "super_admin" })],
    );
    await client.query(
      `INSERT INTO hospitals (hospital_id, name)
       VALUES ($1, $2)
       ON CONFLICT (hospital_id) DO UPDATE SET name = EXCLUDED.name`,
      [process.env.CLOUD_HOSPITAL_ID || process.env.HOSPITAL_ID, process.env.HOSPITAL_NAME || "Hospital"],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  const port = Number(process.env.PORT || 8000);
  app.listen(port, "0.0.0.0", () => {
    console.log(`DcoraMed API running on ${port} for hospital: ${process.env.HOSPITAL_ID}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Unable to start DcoraMed API:", error);
    process.exitCode = 1;
  });
}

module.exports = {
  app,
  authApiKey,
  authJWT,
  decryptSecret,
  encryptSecret,
  enforceTenant,
  pool,
};
