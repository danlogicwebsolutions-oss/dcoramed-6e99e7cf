
# D-Coramed — Backend hardening, PWA, then premium redesign

Delivered in 4 sequential slices. Each slice ships in one pass and is verified before the next starts.

## Slice 1 — Paystack subaccount hard gate on doctor signup

Goal: no doctor/hospital record is written unless Paystack accepts the NUBAN and returns a `subaccount_code`.

- New server function `createPaystackSubaccount` (`src/lib/paystack.functions.ts`) — no auth middleware (signup is pre-auth). Input: `business_name`, `bank_code`, `account_number`, `percentage_charge` (defaults to provider share = 100 − platform commission). Calls `POST https://api.paystack.co/subaccount` with `PAYSTACK_SECRET_KEY`, returns `{ subaccount_code, account_name }` or a structured error the UI can render.
- Update `src/routes/onboarding.tsx` `ProviderForm`: after bank fields, add a **"Verify bank account"** step. Button calls `createPaystackSubaccount`. On success the resolved account holder name is displayed for confirmation and `paystack_subaccount_code` is stored in local state. The "Submit for verification" button stays disabled until a subaccount code is present. Duplicate NUBAN errors surface as inline messages.
- On final submit, insert `paystack_subaccount_code` into `providers`.

## Slice 2 — Split payments at booking + webhook

- Update `initPaystackTransaction` to accept optional `subaccountCode` and pass `subaccount` + `bearer: "subaccount"` in the initialize payload so Paystack routes the provider's cut automatically.
- `src/routes/booking.tsx`: after fetching the chosen provider, pass `provider.paystack_subaccount_code` into the init call. If the provider has no subaccount, block booking with a clear message ("Provider bank not verified yet").
- `src/routes/api/public/paystack-webhook.ts`: verify HMAC, on `charge.success` update `payments.status='successful'`, `bookings.payment_status='successful'`, and log split amounts. Already-existing verify path stays for the callback URL.

## Slice 3 — Post-approval slot editing

- Verified doctors already reach `/_authenticated/availability`. Ensure the sidebar surfaces it prominently for `doctor`/`nurse` roles and that a first-run empty-state card on `/_authenticated/dashboard` (for verified providers with zero slots) links directly to availability with a "Add your first availability" CTA.

## Slice 4 — PWA

- Add `public/manifest.webmanifest` (name "D-Coramed", short_name "D-Coramed", theme_color `#0F172A`, background_color `#0F172A`, display `standalone`, icons 192/512).
- Add `apple-touch-icon` PNG (reuse existing D-Coramed mark).
- Add head tags in `src/routes/__root.tsx`: `manifest`, `theme-color`, `apple-touch-icon`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`.
- No service worker (per Lovable PWA default: installability only; add offline later on request).

## Slice 5 — Premium 2026-2028 redesign (registration + booking first, then platform-wide)

After slices 1–4 are green, redesign begins on the two pages you called out (Registration and Booking), then radiates to dashboards, consult, admin. Uses existing tokens (deep navy `#0F172A`, teal `#14B8A6`) plus new gradient tokens (indigo→teal→violet) and glass surfaces. Adds:
- Registration: colorful role cards with gradient borders, glass form panel, "Quick consultation by profile number" input above the tabs.
- Booking: hero search bar, doctor grid (photo, name, specialty, rating, availability chip), filters, slot modal, reason field, prominent gradient CTA.

## Technical notes

- New secret required: `PAYSTACK_SECRET_KEY` (checked via `fetch_secrets`; requested with `add_secret` if missing before Slice 1 runs).
- No schema changes needed — `providers.paystack_subaccount_code` and `consultation_fee_kobo` already exist.
- Paystack subaccount `percentage_charge` = provider's share (100 − `system_settings.platform_commission_percent`), fetched inside the server fn.
- Webhook idempotency by `paystack_reference`; already partially handled — hardened in Slice 2.

## Verification per slice

- Slice 1: `tsgo` typecheck + view onboarding to confirm gate.
- Slice 2: log inspection of a test init call payload contains `subaccount`.
- Slice 3: visual check of dashboard empty state.
- Slice 4: `curl` of `/manifest.webmanifest` and head tag presence.
- Slice 5: Playwright screenshots of Registration and Booking after redesign.

Proceed?
