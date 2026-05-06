# ReadyLoop School-Owned Pilot Package

Public demo URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Current public deployment: Apps Script `@166`  
Release candidate path: `/tmp/readyloop-release-candidate`

This package prepares a controlled staff pilot in a school-owned Apps Script and Google Workspace environment. Do not enable `SCHOOL_INTERNAL` on the public demo deployment.

## Copy From The Release Candidate

Copy only reviewed release-candidate files:

- `lib/`
- `appsscript/` source and generated fragments
- `tests/`
- `prompts/`
- `scripts/`
- `assets/` sample/demo-safe assets
- `package.json`
- `package-lock.json`
- selected ReadyLoop docs and `README.md`

Use `/tmp/readyloop-release-candidate` as the source after scanner, verifier, tests, and sync pass.

## Do Not Copy

Do not copy:

- `.git/`
- `.claude/`
- `node_modules/`
- `.clasprc*`
- real `appsscript/.clasp.json`
- OAuth tokens or credential files
- local screenshots, recordings, temp files, or CSV exports
- real Sheet IDs, Drive IDs, Gmail recipients, private emails, or real student data

Use `appsscript/.clasp.example.json` as a template only. The real school-owned script ID belongs in the internal deployment, not in public source.

## School-Owned Apps Script Project

1. Create a new Apps Script project owned by the school or approved service account.
2. Copy candidate `appsscript/` files into that project.
3. Copy `appsscript/.clasp.example.json` to `appsscript/.clasp.json` only in the internal working copy.
4. Replace `YOUR_SCHOOL_OWNED_SCRIPT_ID` with the school-owned script ID.
5. Keep the public demo URL separate. Do not repurpose it as the internal pilot.

## School-Owned Sheet

Create one approved spreadsheet with these tabs:

- `Jobs` or configured `READYLOOP_SUBMISSIONS_SHEET_NAME`
- `Audit` or configured `READYLOOP_AUDIT_SHEET_NAME`
- `Users`

Add the headers documented in `READYLOOP-SHEET-SCHEMA.md`. Preflight must report the required headers as present before any staff pilot write.

## Drive Evidence Folder

Choose one policy before UAT:

- `REFERENCE_ONLY`: ReadyLoop stores an approved Drive link/reference and does not move or upload files.
- `MANAGED_DRIVE_FOLDER`: ReadyLoop uses a configured folder only after permissions and scopes are approved.

For the first staff pilot, prefer reference-only unless the managed folder has already passed dry-run checks.

## Gmail Policy

Keep `READYLOOP_EMAIL_ENABLED=false` during first UAT. Gmail should stay preview/status-only until email policy, recipient rules, retention, and staff approval are complete.

If test email is later enabled, use only a configured safe test recipient. Do not email real students during UAT.

## Required Script Properties

Set real values only inside Apps Script Script Properties:

- `READYLOOP_MODE`
- `READYLOOP_SHEET_ID`
- `READYLOOP_SUBMISSIONS_SHEET_NAME`
- `READYLOOP_AUDIT_SHEET_NAME`
- `READYLOOP_DRIVE_FOLDER_ID`
- `READYLOOP_EMAIL_ENABLED`
- `READYLOOP_TEST_EMAIL_RECIPIENT`

Use `PUBLIC_DEMO` for the public demo. Use `SCHOOL_INTERNAL` only in the school-owned deployment after the Sheet, Drive, Users, Audit, and policy checks are ready.

## Pilot Sequence

1. Run `getReadyLoopPreflightStatus()`.
2. Run `getReadyLoopPilotDiagnostics()`.
3. Run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })`.
4. Stop if the verdict is `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, `BLOCKED_BY_SAFETY`, or `FAILED_REHEARSAL`.
5. Seed `RL-PILOT-*` rows only after preflight and dry-run are safe.
6. Run staff UAT with sample users only.
7. Verify audit events.
8. Dry-run clear.
9. Clear only the listed `RL-PILOT-*` rows.

## Stop Conditions Before Real Students

Do not use live students if:

- Preflight is not ready.
- Sheet, Audit, Users, Drive, or Gmail status is missing or blocked.
- Staff roles are not provisioned.
- Audit verification fails.
- Email policy is not approved.
- Privacy, retention, and access-control review is incomplete.
- Staff UAT has not passed with sample users and `RL-PILOT-*` rows.

ReadyLoop remains a school prototype until those gates pass.
