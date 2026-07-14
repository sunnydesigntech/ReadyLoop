# ReadyLoop School-Owned Deployment Checklist

Use this checklist for a controlled internal school pilot. Do not enable `SCHOOL_INTERNAL` on the public demo URL.

## 1. Create School-Owned Apps Script Project

- Create a new Apps Script project owned by the school or approved shared drive.
- Copy only inventory-approved ReadyLoop files.
- Keep the public demo deployment separate.
- Do not copy local `.clasprc` credentials or personal config files.

## 2. Create Approved Google Sheet

- Create a school-owned spreadsheet.
- Add tabs: `Jobs`, `Audit`, and `Users`.
- Add required headers from `READYLOOP-SHEET-SCHEMA.md`.
- Use sample users and `RL-PILOT-*` sample rows during UAT only.

## 3. Configure Drive Evidence Policy

- Choose reference-only Drive links or an approved managed Drive folder.
- If using a managed folder, set `READYLOOP_DRIVE_FOLDER_ID`.
- Confirm technician and admin access before UAT.
- Do not upload real Drive files from `PUBLIC_DEMO`.

## 4. Set Apps Script Properties

- `READYLOOP_MODE=PUBLIC_DEMO`, `DEMO_SHEET`, or `SCHOOL_INTERNAL` depending on the deployment.
- `READYLOOP_SHEET_ID`
- `READYLOOP_SUBMISSIONS_SHEET_NAME`
- `READYLOOP_AUDIT_SHEET_NAME`
- `READYLOOP_DRIVE_FOLDER_ID`
- `READYLOOP_EMAIL_ENABLED=false` for first UAT
- `READYLOOP_TEST_EMAIL_RECIPIENT` only after email policy approval

## 5. Provision Sample Users

- Add at least one sample admin, teacher, technician, and student to `Users`.
- Keep inactive users ignored.
- Use sample accounts or approved staff test accounts only.

## 6. Run Pilot Checks

1. Run preflight.
2. Run pilot diagnostics.
3. Run dry-run rehearsal.
4. Fix `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, or `BLOCKED_BY_SAFETY`.
5. Seed only `RL-PILOT-*` rows after preflight is safe.
6. Run student, technician, teacher, and admin UAT.
7. Verify audit trail.
8. Dry-run clear and confirm IDs.
9. Clear only listed `RL-PILOT-*` rows.

## 7. Before Real Students

- Complete staff UAT.
- Review privacy, retention, and access policy.
- Review email policy.
- Confirm Drive access.
- Confirm audit and rollback process.
- Confirm AI boundary wording.

Live students are not allowed until the school signs off on configuration, privacy, retention, roles, Drive, email, and staff workflow.
