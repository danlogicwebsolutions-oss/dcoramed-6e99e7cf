# Hospital Management System – 6 sections, built in 6 phases

Much of this already exists (reception, triage, doctor, lab/radiology, pharmacy, drug store, accounts, intake bills, price list, medical catalog). Each phase below extends what's there rather than rebuilding it. One phase per "continue", each typechecked and reported honestly.

## Phase 1 – Roles & NHIS department
- New staff job roles: NHIS Front Desk Officer, Billing Officer, NHIS Billing Officer (Cashier, Accountant, Lab, Radiographer, Pharmacist, Nurse, Doctor, Front Desk already exist).
- Each gets its own menu, workstation and access rules; invites and "add staff" support them.
- New "NHIS desk" and "Billing / Cashier desk" workstations.

## Phase 2 – Registration & specialist add-ons
- Private registration: attach extra registrations (ANC, Immunization, specialist consult for Cardiology, Neurology, O&G, Paediatrics, Orthopaedics, Ophthalmology, Dermatology, Nephrology, General Surgery).
- 30-day consultation rule: if consultation paid within the validity window, no fee; otherwise auto-added to the bill. Admin sets the window.
- NHIS/HMO registration form: HMO provider (from admin's HMO list), enrollee ID, plan type, employer, principal name, relationship.

## Phase 3 – Routing engine
- Visits carry a payer type (private or HMO).
- Doctor orders split into lab, radiology and pharmacy items, each routed only to its own department.
- Private: lab/radiology orders wait in the cashier queue and unlock to their department only after payment.
- HMO: all orders go to the NHIS Billing Officer for vetting, co-pay and pre-authorization code, then dispatch.
- Pharmacy: pharmacist vets and bills → cashier takes full or partial payment → returns to pharmacy as PAID / PARTIALLY PAID with a floating outstanding-balance alert → dispense.
- Database rules stop any department seeing or acting on unpaid/unvetted orders.

## Phase 4 – Admin configuration
- One settings page: consultation fee + validity days, specialist fees per specialty, ANC/programme fees, link to medical catalog and drug prices, HMO list, default co-pay %, and HMO tariff tables (price per item per HMO).

## Phase 5 – Announcement ticker & broadcasts
- Admin broadcast page: post notices, birthdays, updates with start/end dates.
- Smooth scrolling ticker at the top of staff and patient dashboards, replacing warning banners.
- One-click message to all hospital patients by SMS, email and in-app notification.

## Phase 6 – Accounting
- Expense form (salaries, equipment, utilities, vendor invoices, drug restocking) by department.
- Daily/weekly/monthly income split by private, HMO co-pay, specialist/ANC.
- Gross revenue vs expenses, net profit/loss margin, HMO receivables (pending vs settled), live uncollected patient balances.

## Technical details
- New tables: hospital_hmos, hospital_hmo_tariffs, hospital_patient_coverage, hospital_order_items (dept, payer, status: awaiting_payment / awaiting_vetting / released / done, preauth_code, copay_kobo), hospital_consult_validity, hospital_announcements, hospital_expenses, hospital_settings; extend hospital_job_role enum and hospital_service_prices categories.
- All tables: GRANTs + RLS via has_hospital_role; triggers enforce payment/vetting before release and partial-payment balances.
- Broadcasts via server functions reusing existing SMS and email queue.
