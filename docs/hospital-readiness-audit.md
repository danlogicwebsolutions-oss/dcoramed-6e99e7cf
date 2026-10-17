# Hospital readiness audit

## Verified repairs
- Automatic build checks reported `build OK` after the wallet, IT and navigation changes.
- 35 tests passed: module registry, session guard, checkout, Paystack webhook.
- Restored complete hospital administration controls from the previous implementation: bank setup, departments, staff accounts/invites/additional roles, service prices, HMO configuration, broadcasts, server settings and catalog pricing. Only the selected sidebar section renders.
- Restored patient hospital bills, vitals and online Pay action; removed the replacement page's non-persistent doctor editing controls.
- Replaced missing wallet RPCs with existing wallet/ledger reads and a shared read-only, server-authorized platform-admin overview.
- IT diagnostics use hospital diagnostic orders; activity uses hospital stage history; invitations use the existing token-based invitation service rather than constructing an unverified role link.
- Removed dead reception-dashboard, vetting and approved sidebar destinations; added module inventory and IT dashboard links.

## Module coverage
The registry at `src/config/hospital-modules.ts` contains 26 modules grouped under patient care, diagnostics, finance/supplies and operations. Thirteen entries have existing React destinations; thirteen are explicitly integration pending. A connected destination is not a certification that its complete business flow is verified. Reception is included as a distinct module; the old Vue dashboard advertised 26 but contained only 25 module links.

Legacy-only modules pending React integration: hospital telemedicine, ICU/HDU/NICU, surgical theatre, ambulance dispatch, blood bank, equipment interfaces, pharmacy POS, wholesale, payroll, CSSD, kitchen/dietary, laundry/linen and biomedical maintenance. Existing independent telemedicine does not establish hospital scheduling/tenant integration. Equipment/FHIR/HL7/PACS claims have not been validated against real devices.

## Blocking decisions and safety gaps
- Existing legacy module tables permit unrestricted authenticated and, for most tables, anonymous access. They must not be exposed as live hospital modules without tenant/role isolation. No unrequested security finding or policy was modified.
- NHIS benefit rules in the uploaded brief conflict between 10% patient share and zero payable. Use hospital-configured tariffs/co-pay unless the user specifies a replacement; do not invent coverage or prices.
- Dedicated NHIS claim-batch and price-list workflows are not implemented. Existing HMO receivables and order vetting are not a substitute for the requested batch/CSV lifecycle.
- Reception stores the NHIS/HMO selection as `hmo` and does not collect a separate NHIS identifier/authorization in that path.
- Doctor review now advances open visits with prescriptions to pharmacy only after all requested lab/scan results are completed and reviewed. A database stage guard also prevents manual handoffs from skipping unfinished reviews. Fixed three legacy completion triggers that set encounter status to pending_review and hid visits from open-work queues; completed results now use the review stage with open status and never reopen closed visits. Thirteen isolated handoff tests passed; 62 total tests passed with existing dispensing/payment/navigation regressions. Live role-account verification remains outstanding.
- Pharmacy now uses an atomic caller-authorized transaction for prescription dispensing and linked stock deduction. Fourteen isolated database tests passed, including insufficient stock, rollback on prescription failure, repeat dispensing, hospital/role checks and existing paid/partial/released gates. Together with module/session/checkout/webhook regression tests, 49 tests passed. Live hospital-pharmacist verification remains blocked on an authorized account; non-stock dispensing retains the previous explicit stock-unchanged behavior.
- Real card payment, wallet credit, SMS and email delivery were not exercised; no money was charged or production patient data created.

## Session verification
The requesting user's available session has the independent `doctor` role and no hospital staff membership. Hospital administration/module/IT URLs redirected to the independent dashboard without browser exceptions, as expected. This does not verify hospital-admin, receptionist, pharmacist, NHIS officer or patient flows. An authorized hospital account is required for those checks.

## Next release gate
Obtain approval for legacy-module tenant restrictions, confirm NHIS coverage/co-pay, and identify a hospital administrator account for approved testing. Implement and test remaining modules against real scoped data before claiming 26 live modules or hospital production readiness. Keep existing verified payment confirmation boundaries intact.