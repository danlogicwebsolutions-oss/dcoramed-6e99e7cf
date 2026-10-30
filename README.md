# D-Coramed

## Current platform and deployment notes

D-Coramed (dcoramed) is the SaaS product owned by the D-Coramed team. Vicar Hospital, Abuja is a client/tenant, not the platform owner. The historical product brief below is retained for reference, not current deployment instructions.

- Both doctors photos are source-controlled JPEGs: `public/images/doctors-3.jpg` and `public/images/doctors-fallback.jpg`. The homepage uses `/images/doctors-3.jpg` and a local fallback. `npm run prebuild` validates both JPEGs; no install/build-time download is required.
- This is a full-stack TanStack Start application, not a static React SPA. Keep the existing Vite/Worker configuration. A catch-all redirect to `/index.html` would bypass server routes and does not belong in this deployment.
- Deploy the generated server/Worker and its client assets together. Do not assume a standalone `dist/index.html` or `dist/images` output; the framework controls output locations.
- GitHub delivery uses the connected Lovable Git integration. Tracked files are available for sync, but repository push completion must be checked in the connected repository.
- This project remains connected to Lovable Cloud. An external backend cutover has **not** been completed or verified; do not describe it as connected or point only the browser at a second backend while server authorization, payments and storage still target Cloud.
- Private service credentials must stay server-only. Preserve committed public backend settings; do not add `.env` to `.gitignore`.
- HMO eligibility must use real insurer evidence or an authorized manual decision. A simulated response must never mark a patient ACTIVE or imply confirmed insurance coverage.

MASTER SYSTEM PROMPT: BUILD TELEMEDICINE MARKETPLACE (LEGAL & COMPLIANT EDITION)

Act as an expert Full-Stack Software Engineer, Principal Database Administrator, and Healthcare Tech Compliance Expert. Build a production-ready, medical-grade, and legally compliant Telemedicine Marketplace named Polycare, owned and operated by the technology firm Dan Logic Web Solutions as an independent SaaS portal.

The platform operates on a "Marketplace Model" where Dan Logic Web Solutions provides the software infrastructure (zero clinical liability, purely an IT intermediary) and collects a dynamic platform fee on every booking.

All development must comply strictly with the Nigeria Data Protection Act (NDPA) 2023 and Medical and Dental Council of Nigeria (MDCN) Telemedicine Guidelines.

1. DESIGN SYSTEM & VISUAL BRANDING (TRUST & CLINICAL QUALITY)

Primary Theme: Clinical, highly trustworthy, modern, and secure.

Palette: Premium Clinical Blue (#1a365d and #2b6cb0) as the primary tone, crisp White backgrounds, with subtle Emerald/Teal Green accents (#10b981) to represent wellness and successful transactions.

Typography: Inter or System Sans-serif, sharp, highly readable, with premium spacing.

Responsive layouts: Mobile-first, rounded corners (rounded-xl or rounded-2xl), smooth transitions, and clean elevation shadows.

Iconography: Use modern Lucide/FontAwesome medical, shield, lock, and financial indicators.

Emergency Interceptor: A flashing, high-contrast Red Emergency Warning Banner must persist at the top of all booking and checkout screens:

"🚨 EMERGENCY WARNING: If you are experiencing severe chest pain, heavy bleeding, shortness of breath, or any life-threatening symptoms, do not use Polycare. Please proceed immediately to your nearest physical hospital emergency room."

2. DYNAMIC APP PAGES & USER INTERFACES

Page 1: Landing Page

Showcase "Polycare Telemedicine (By Dan Logic Web Solutions)".

Feature two entry paths: "Access Online Care (Patient Portal)" and "Join as an Independent Practitioner (Doctor/Hospital Portal)".

Include trusted legal badges: "NDPA Compliant Data Processing", "Verified MDCN Providers Only", and secure payment graphics.

Footer must clearly display the links for the /privacy policy page and /terms of service page.

Page 2: Three-Way Interactive Onboarding & Registration

Allow users to toggle between three distinct sign-up tracks:

Patient: Basic profile inputs (full name, email, password, contact number).

Independent Doctor: Inputs for full name (matching MDCN register), email, bank name (NUBAN-compatible drop-down), local bank account number, and mandatory text field for MDCN Folio Number (Format: FM/XXXXX or M/XXXXX) plus a file upload widget for their practicing license.and an upload photo and a signed signature photo to be uploaded

Partner Hospital Facility: Inputs for facility name, local State Ministry of Health (SMOH/HEFAMAA) license number, CAC RC number, local bank details, supervising Medical Director's full name, and the Medical Director's MDCN Folio Number and an upload photo and a signed signature photo to be uploaded

Page 3: Interactive Booking, Pricing, & Scroll-Locked Consent

When a patient schedules a consultation:

Interactive Pricing Slider: Display a session fee range (from ₦5,000 to ₦50,000). Let the user scale the slider. Show a dynamic real-time breakdown of where the money goes based on the platform commission $C$:

$\text{Dan Logic Web Solutions Fee} = \text{Session Fee} \times (C / 100)$

$\text{Doctor/Hospital Direct Payout} = \text{Session Fee} - \text{Dan Logic Web Solutions Fee}$

Scroll-Locked Consent Modal: When they click "Proceed to Checkout", a pop-up must show the Polycare Telehealth Informed Consent and Emergency Disclaimer.

The "I Agree and Consent" checkbox and the "Authorize Secure Paystack Transaction" buttons must remain hard-locked and disabled.

They must scroll 100% to the bottom of the consent text container to unlock the interactive controls.

Page 4: Secure Digital Consulting Room

A mock/interactive consulting layout for active sessions:

Adaptive VoIP Call UI: A dual-window video/audio interface displaying "Connected via secure Peer-to-Peer TLS". Include a mock network latency indicator. If simulated bandwidth drops below 150kbps, display an alert: "Network unstable: dropping video resolution. Transitioning to encrypted, high-clarity audio-only VoIP stream."

E-Prescription Pad (With Controlled Drug Interceptor): A form for the doctor to type medications. If they type controlled narcotics (e.g., "tramadol", "codeine", "diazepam", "fentanyl", "morphine"), immediately intercept the action with a warning popup: "Regulation Violation: Controlled narcotic elements cannot be prescribed via virtual consult. You must redirect the patient to a physical clinic for a supervised evaluation."

Authorized Print Output: When signed, generate a clean, secure PDF-like receipt showing the consultation details, the physician's MDCN folio number, and a digital cryptographic signature stamp. 

Page 5: Administrator Command Console

A dashboard for Dan Logic's platform admins containing:

Provider Vetting Queue: Review pending provider sign-ups. Show their uploaded details. Add a verified "Check MDCN Portal" redirect link and a simple "Approve & Activate" button. Clicking this must trigger a simulated backend call to generate a Paystack subaccount.

Global Commission Percent Controller: A slider (ranging from 5% to 40%) that writes directly to the database. Adjusting this slider immediately updates the commission rate $C$ globally across the patient checkout calculators.

3. SUPABASE DATABASE SCHEMAS & ACCESS SECURITY (SQL)

Configure and initialize the database with these secure structures. Enable Row-Level Security (RLS) on all clinical datasets so that administrative users are programmatically blocked from viewing patient medical dialogues or logs.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- A. Table: System Settings
create table system_settings (
    id uuid primary key default uuid_generate_v4(),
    platform_commission_percent integer not null default 20 check (platform_commission_percent between 5 and 40),
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
insert into system_settings (platform_commission_percent) values (20);

-- B. Table: Providers (Doctors & Hospitals)
create table providers (
    id uuid primary key default uuid_generate_v4(),
    provider_type text not null check (provider_type in ('independent_doctor', 'hospital_facility')),
    email text unique not null,
    full_name text not null,
    verification_status text not null default 'pending' check (verification_status in ('pending', 'active', 'suspended')),
    mdcn_folio text unique,
    smoh_license_number text unique,
    license_document_url text,
    bank_code text not null,
    nuban_account_number text not null,
    paystack_subaccount_code text unique,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- C. Table: Patients
create table patients (
    id uuid primary key default uuid_generate_v4(),
    email text unique not null,
    full_name text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- D. Table: Bookings (Payments & Consent Logs)
create table bookings (
    id uuid primary key default uuid_generate_v4(),
    patient_id uuid references patients(id) on delete cascade not null,
    provider_id uuid references providers(id) on delete cascade not null,
    session_fee_kobo integer not null, -- Stored in Kobo for Paystack compatibility
    platform_commission_kobo integer not null,
    provider_share_kobo integer not null,
    payment_status text not null default 'pending' check (payment_status in ('pending', 'successful', 'failed')),
    paystack_reference text unique,
    consent_agreed boolean not null check (consent_agreed = true),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- E. Table: Consultation Logs (Confidential - Protected Health Records)
create table consultation_logs (
    id uuid primary key default uuid_generate_v4(),
    booking_id uuid references bookings(id) on delete cascade not null,
    patient_id uuid references patients(id) not null,
    provider_id uuid references providers(id) not null,
    chat_history jsonb not null default '[]'::jsonb,
    clinical_notes text,
    prescribed_medications text[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ROW LEVEL SECURITY (RLS) FOR NDPA COMPLIANCE
alter table consultation_logs enable row level security;

create policy "Patients can only read their own clinical logs"
on consultation_logs for select using (auth.uid() = patient_id);

create policy "Providers can only read their assigned clinical logs"
on consultation_logs for select using (auth.uid() = provider_id);

create policy "Only assigned providers can update clinical logs"
on consultation_logs for update using (auth.uid() = provider_id);


4. INTEGRATION LOGIC & EXTERNAL CALLS

Paystack Subaccount Setup: When the admin approves a provider, execute a programmatic API call to POST https://api.paystack.co/subaccount passing the provider's account details and the platform's global settings percent. Capture the subaccount_code and store it dynamically on the provider's record.

Split Transaction Initializer: During checkout, compute the exact split distribution based on the global slider variable. Initialize the Paystack payment gateway passing the provider's subaccount_code in the transaction payload to automate the payout division on the network.

Database Duplication Interceptor: Enforce unique database indexing constraints. If a new registration attempts to clone a previously registered MDCN folio or SMOH license number, trigger a clear error message in the UI: "Registration Alert: This medical credential is already active on our servers."

Generate the complete React application using these specifications, connecting our Supabase schemas directly to the interactive components. use the logo as the favicon too. cantans. 09077329120/08114567946 email; danlogicwebsolutions@gmail.com.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://dcoramed.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8b5e3236-6c57-40d2-9734-8f8680a9d252).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
