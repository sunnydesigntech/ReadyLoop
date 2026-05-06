# ReadyLoop Pilot Setup Runbook

Current target: controlled staff pilot with sample users and `RL-PILOT-*` sample submissions.

## Modes

- `PUBLIC_DEMO`: session/sample-only. No production Sheet writes, no real Drive upload, no real email.
- `DEMO_SHEET`: optional safe demo/test Sheet rows only, if explicitly configured.
- `SCHOOL_INTERNAL`: authorised school workflow only after Sheet, Drive, Gmail, roles, audit policy, and UAT are approved.

## Safe Admin Functions

- `runReadyLoopStaffPilotRehearsal(options)` coordinates preflight, diagnostics, setup dry-run, seed dry-run, optional Drive check, optional audit verification, and optional clear dry-run.
- `getReadyLoopPilotDiagnostics()` is read-only and safe in all modes.
- `setupReadyLoopSchoolInternalPilot()` refuses `PUBLIC_DEMO` writes and records setup audit only when `SCHOOL_INTERNAL` preflight is ready.
- `seedReadyLoopPilotSampleData()` refuses `PUBLIC_DEMO`; it only writes `RL-PILOT-*` sample rows to configured demo/test or school-internal resources.
- `clearReadyLoopPilotSampleData()` only clears rows whose ID starts `RL-PILOT-`; it must never delete production rows.
- `testReadyLoopDriveReference(url)` parses a Drive link without uploading or opening private file contents.

## Pilot Sequence

1. Run Admin preflight and pilot diagnostics.
2. Run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })`.
3. Fix any Sheet, Audit, Users, Drive, Gmail, or role warnings.
4. Seed `RL-PILOT-*` sample data only after the guarded helper says it is safe.
5. Test student submission, technician send-back/approve, student revision/reflection, teacher monitoring, and admin audit.
6. Run dry-run clear and confirm every listed ID starts with `RL-PILOT-`.
7. Clear only `RL-PILOT-*` rows after UAT.

## Safety Rule

Do not use live student data, production rows, or real notification recipients during the staff pilot until school approval, retention rules, and staff UAT are complete.
# ReadyLoop Pilot Setup Runbook — Dry-Run Rehearsal Update

Current deployment target: Apps Script `@158+` on the existing public URL.

## Safe rehearsal order

1. Run preflight.
2. Run pilot diagnostics.
3. Run `setupReadyLoopSchoolInternalPilot({ dryRun: true })`.
4. Run `seedReadyLoopPilotSampleData({ dryRun: true })`.
5. Seed real `RL-PILOT-*` sample rows only when DEMO_SHEET or SCHOOL_INTERNAL preflight is safe.
6. Run staff UAT with sample users only.
7. Run `verifyReadyLoopPilotAuditTrail()`.
8. Run `clearReadyLoopPilotSampleData({ dryRun: true })`.
9. Clear real sample rows only after confirming the listed IDs all start with `RL-PILOT-`.

Dry-run mode performs config, schema, role, Drive, Gmail, and audit checks. It reports `wouldWrite`, `wouldCreate`, and `wouldDelete`, but does not mutate Sheets, Drive, Gmail, or Audit.

## Clear safety rule

`clearReadyLoopPilotSampleData()` may only remove rows whose ID starts with `RL-PILOT-`. It must never delete production rows or rows without the pilot prefix.

## Rehearsal Output

The rehearsal report returns `ok`, `mode`, `dryRun`, `verdict`, `steps`, `wouldWrite`, `wouldCreate`, `wouldDelete`, `seededIds`, `clearedIds`, `auditVerification`, `warnings`, `errors`, and `nextSafeAction`. Treat `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, or `BLOCKED_BY_SAFETY` as stop conditions.

## Handoff Export

Use `buildReadyLoopStaffPilotHandoffPackage()` or the Admin “Copy staff-pilot handoff” action before UAT. The package is read-only and includes mode/verdict, Sheet/Drive/Gmail/Users/Audit summaries, required setup steps, UAT checklist, forbidden actions, AI boundary, and public-demo privacy boundary.

Do not send staff a production-go message if the handoff says `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, `BLOCKED_BY_SAFETY`, or `FAILED_REHEARSAL`.

## Release Boundary

Do not use the public demo deployment as the school-internal pilot. For GitHub, publish only inventory-approved files from a clean branch and run the release safety scan before opening a PR.
