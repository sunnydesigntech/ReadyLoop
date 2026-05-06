# ReadyLoop Pilot Diagnostics

Apps Script deployment target after this pass: existing public URL only.

## What Diagnostics Report

- Active mode: `PUBLIC_DEMO`, `DEMO_SHEET`, or `SCHOOL_INTERNAL`.
- Sheet status: configured ID, submissions tab, audit tab, users tab, expected headers, missing headers, duplicate headers, blank header row, and row counts.
- Role provisioning: admin, teacher, technician, sample student, active/inactive counts, and current user role resolution where available.
- Drive evidence: reference-only vs managed folder, folder reachability, public-demo upload block, and Drive link parser result.
- Gmail: preview-only vs send-enabled, test-recipient status, public-demo send block, and preview subject.
- Sample data: `RL-PILOT-*` count, whether seeding is guarded, and whether clearing is restricted to pilot rows.

## Safe Results

- `PUBLIC_DEMO` should report `PUBLIC_DEMO_SAFE`, no production writes, no real Drive upload, no real email, and masked/private-safe context.
- `SCHOOL_INTERNAL` should report `READY_FOR_STAFF_PILOT` only when Sheet, Audit, Users, roles, Drive, and dangerous warnings are clear.

## Interpreting Warnings

- Missing Sheet or headers: run setup/migration only on approved school or staging resources.
- Missing role: provision at least one admin, teacher, technician, and sample student.
- Drive reference-only: acceptable for pilot if staff agree links are manually managed.
- Gmail preview-only: expected default; enable real sending only after email policy approval.
# ReadyLoop Pilot Diagnostics — Dry-Run And Audit Checks

Pilot diagnostics now include dry-run readiness, sample-data status, Drive reference parsing, Gmail preview status, role provisioning, and audit verification.

Expected `PUBLIC_DEMO` result:

- `PUBLIC_DEMO_SAFE`
- no production writes
- no Drive upload
- no Gmail send
- private data masked
- seed/setup/clear blocked or dry-run only

Expected staff-pilot result before real sample rows:

- preflight ready or exact `BLOCKED_BY_CONFIG` style missing-config explanation
- `wouldCreate` IDs all start with `RL-PILOT-`
- `wouldDelete` IDs all start with `RL-PILOT-`
- audit verification lists missing events until UAT actions have actually happened

## Rehearsal Runner Diagnostics

`runReadyLoopStaffPilotRehearsal({ dryRun: true })` combines preflight, pilot diagnostics, setup dry-run, seed dry-run, optional Drive check, audit verification, and optional clear dry-run into one structured report. The report includes `verdict`, completed `steps`, planned writes/creates/deletes, `seededIds`, `clearedIds`, `auditVerification`, `warnings`, `errors`, and `nextSafeAction`.

Verdicts must be interpreted conservatively:

- `PUBLIC_DEMO_SAFE`: public demo is behaving correctly; no production resource is touched.
- `DRY_RUN_READY`: staff can review planned changes before a real sample-row run.
- `READY_FOR_STAFF_PILOT`: approved sample resources appear configured for controlled UAT.
- `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, or `BLOCKED_BY_SAFETY`: stop and fix the reported item before running real actions.

`verifyReadyLoopPilotAuditTrail()` distinguishes no pilot started yet, dry-run only, setup/seed/status-change/clear event gaps, unavailable Audit sheet, invalid headers, actor masking status, and unexpected non-`RL-PILOT-*` pilot events.

## Diagnostic Export

Admin can copy a school-internal readiness export with mode and verdict, missing config, permission warnings, dangerous warnings, required next action, UAT stop conditions, sample-data status, Sheet/Drive/Gmail/Users/Audit status, AI boundary, and public-demo boundary. This export is read-only and must not include full private emails in `PUBLIC_DEMO`.
