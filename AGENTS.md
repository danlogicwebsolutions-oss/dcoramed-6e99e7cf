<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Never add .env to .gitignore: the published build reads the public VITE_* backend settings from the committed .env, and ignoring it crashes the live site.
- Doctor dashboards share DoctorOverview, and reference page styling is scoped through reference-app/reference-workspace so other role pages and homepage styling remain unchanged.
- Authenticated layouts provide WorkspaceNavigationProvider; shared TabsList controls portal into its sidebar target, preserving the existing tab state and permissions while displaying one workflow section at a time.
- Role guides live on the protected workflow-guide page and are linked beside the sidebar identity; hospital server indicators render only for the hospital_admin job role.
- The public auth route owns inline portal selection and preserves account-derived redirects; selected login roles never grant privileges.
- Account home lookup uses exact AppRole keys, with patients and independent clinicians landing on the dashboard; hospital memberships retain the separate job-role workstation redirect to avoid substring collisions and dashboard loops.

- Hospital module coverage is recorded in src/config/hospital-modules.ts; only registered React workspaces count as connected, because legacy Vue pages do not run in this app.
- Pharmacy dispensing uses hms_dispense_prescription under caller RLS to commit prescription status and stock movement together; this prevents partially recorded dispensing and duplicate deductions without bypassing payment guards.
- Diagnostic review uses hms_review_diagnostic_order and a database pharmacy-stage guard; all requested results must be complete and reviewed before handoff, while completion triggers keep visits open in the doctor review queue.
- Both read-only wallet administration surfaces reuse AdminWalletOverview and the server-authorized getAdminWalletOverview, because wallet totals must not depend on missing or browser-privileged RPCs.
- Hospital administration settings use sidebar-ported tabs and render only the selected section, because bank, staff, catalog and broadcast tools must not clutter the overview.
- Hospital admin reuses HospitalBrandingSettings and a tenant-scoped NhisPriceEditor; pending staff requests are existing unexpired invitations awaiting acceptance, not inactive accounts or automatic role grants.
- Hospital station access uses active hospital job roles and tenant-scoped policies; app-role redirects wait for hospital membership loading to finish to avoid workstation login races, and login role selections never grant access.
- Insurance workstations share payer-access helpers and restrictive database policies across patients, encounters, orders and invoices; filtering only the displayed list does not prevent private-care access.
- Hospital staff login destinations reuse WORKSTATION_FOR_JOB and useHospital; password resets remain administrator-authorized server operations, never browser-admin calls or local-storage permission checks.
- NHIS services use hospital-approved price lists and server-calculated coverage; suggested catalog prices require administrator approval.
- Online hospital settlement and wallet funding use service-only locked transaction functions; desk collections use an authorized atomic collection function to prevent duplicate credits and premature visit closure.
- Patient hospital-care reads group owned charts by hospital and scope every child query to that hospital; failed reads must show a retry state rather than an empty medical history.
- The legacy /wallet URL redirects to the authenticated patient wallet; hospital chart wallets stay in reception, preventing platform and hospital wallet identifiers from being mixed.
- Hospital display helpers use the global HMO directory and existing prescription payment states; hospital copay settings stay in hospital_hmos so the existing vetting calculation reads the saved value.
- Clinical history is opened from a queued patient and scopes every child read to the current hospital; pharmacy paid history reads prescriptions independently of visit stage so paid and closed visits remain visible without enabling dispensing outside the guarded pharmacy stage.
- Pharmacy availability batches use authorized transactional RPCs and the existing hospital drug store; insurance decisions retain server-calculated tariffs and collection gates so status changes cannot substitute for payment.
- Pharmacy availability controls reuse hms_vet_pharmacy_batch instead of per-row status writes; unsupported insurance approval shortcuts open the billing desk, never fabricate approval or release.
- Hospital payroll reads tenant-scoped hospital_staff and hr_payroll; unsupported loan/query storage must report that nothing was saved instead of displaying fabricated records.
- Daily insurance billing groups tenant-scoped encounters by patient and UTC visit date, aggregates persisted invoices, and uses single-HMO claim batches; exports never imply external claim submission.
- Hospital context refresh depends on the authenticated user ID, not renewed session objects; focus refetch is disabled and visited workspace panels stay mounted but hidden to preserve unsaved work without writing clinical drafts to browser storage.
- Doctor diagnostic ordering uses the shared hospital-scoped TestPicker in inline search/select mode; diagnosis selections also populate chart codes so display and saved clinical notes remain aligned.
- Hospital department dashboards share DepartmentDashboard and use each station's existing tenant- and payer-scoped worklists; metric and task clicks select existing workflow tabs without changing permissions or remounting unfinished forms.
- Keep homepage doctor images as committed public JPEGs and verify them before builds; deployment must not depend on runtime asset proxies or network downloads.
- Public navigation shows only D-Coramed branding; no client/hospital name is rendered in the public header, and shared public navigation keeps its default branding so tenant presentation does not rename unrelated workflows.
- PWA installability is manifest-only with code-rendered icons from scripts/pwa-icon.svg; public/sw.js retires the previous app-shell worker without touching messaging workers, preventing stale preview caches.
- Hospital laboratory publishing requires a returned released order under caller permissions before showing success; preserve structured database errors so rejected saves are actionable.
- Hospital chart numbering is assigned by the database under a hospital row lock and read from hospital_patients.mrn; platform profile numbers never replace chart identifiers.
- Cashier collection delegates visit transitions exclusively to hms_record_invoice_collection; client-side stage writes must not undo the atomic intake-only triage handoff.
