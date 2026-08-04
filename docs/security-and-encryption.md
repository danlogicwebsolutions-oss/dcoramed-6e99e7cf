# D-Coramed — Data protection posture

## Encryption

| Layer | Control |
| --- | --- |
| In transit | TLS 1.2+ for every browser, server function and Paystack/Twilio/Resend call. |
| At rest (database) | AES-256 full-disk encryption on the managed Postgres cluster, plus encrypted automated backups. |
| At rest (uploads) | `avatars`, `credentials` and `consult-files` are **private** buckets. Objects are never publicly addressable; access is only through short-lived signed URLs issued after an RLS check. |
| Secrets | Paystack, Twilio, Resend and the AI gateway keys live in the server secret store, injected per request into server handlers only. They are never bundled into browser code. |

Application-level (envelope) encryption of individual clinical columns is **not**
enabled. It was evaluated and deliberately deferred: it would break existing
stored files and records unless every object were migrated, and it does not add
protection against the realistic threat here (a stolen session or an over-broad
RLS policy), which is addressed by row-level security instead.

## Key management / rotation

- Provider secrets (Paystack, Twilio, Resend) rotate by replacing the project
  secret; server handlers read `process.env` at call time, so rotation needs no
  code change or redeploy of the database.
- The AI gateway key rotates through the platform's key rotation tool.
- Supabase API keys rotate through the managed key rotation flow; the queue
  service-role secret in Vault is refreshed by re-running email infrastructure setup.

## Access accountability

- `medical_access_logs` — append-only. Records who opened which patient
  resource, in what role, when, and why. No UPDATE or DELETE grant or policy
  exists for any role. Patients can read their own history at `/access-logs`.
- `clinical_audit_logs` — append-only before/after snapshots for prescriptions,
  lab orders, consult messages and consultation notes, written by database triggers.
- `payment_audit_log`, `booking_events`, `provider_verification_audit` and
  `notification_log` cover money movement, booking lifecycle, credential vetting
  and message delivery.

## Rate limiting

No standard rate-limiting primitive exists on this backend, and an ad-hoc
counter was explicitly declined. Abuse resistance today rests on authentication,
RLS scoping, server-side authorisation checks in every privileged server
function, Paystack webhook HMAC verification with replay protection, and
idempotency keys on outbound email.
