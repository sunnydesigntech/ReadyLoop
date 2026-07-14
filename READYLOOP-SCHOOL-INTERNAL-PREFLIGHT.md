# ReadyLoop School-Internal Preflight

Current deployment: Apps Script `@156` before this tranche; this document describes the school-internal preflight added for the next controlled staff pilot.

## Purpose

`PUBLIC_DEMO` stays safe for public visitors:

- Browser/session demo records only.
- No production Sheet writes.
- No real Drive upload.
- No real Gmail send.
- No private student data exposed.

`SCHOOL_INTERNAL` is only pilot-ready when configured and approved by staff. The preflight is read-only and does not toggle production mode.

## Preflight Function

Apps Script exposes:

- `getReadyLoopPreflightStatus()`
- `ReadyLoop_preflightStatus_(actor)`

The Admin view also receives the same object through `opsContext().preflight`.

## Status Returned

The structured report includes:

- Active/requested mode: `PUBLIC_DEMO`, `DEMO_SHEET`, or `SCHOOL_INTERNAL`.
- Masked current user and resolved role.
- Sheet ID status, submissions tab status, Audit tab status, Users tab status, and required header checks.
- Drive mode: `REFERENCE_ONLY` or `MANAGED_DRIVE_FOLDER`, plus folder reachability where safe.
- Gmail mode: `PREVIEW_ONLY` or `SEND_ENABLED`.
- Role provisioning counts for admin, teacher, technician, and student.
- Public-demo protections: production writes blocked, Drive upload blocked, real email blocked, private data masked.
- Dangerous config warnings.
- UAT checklist.
- Final verdict: `PUBLIC_DEMO_SAFE`, `READY_FOR_STAFF_PILOT`, or `NOT_READY_FOR_STAFF_PILOT`.

## Staff Pilot Rule

`READY_FOR_STAFF_PILOT` requires:

- `READYLOOP_MODE=SCHOOL_INTERNAL`.
- Approved Sheet ID and required headers.
- Submissions, Audit, and Users sheets present.
- Approved Drive folder reachable.
- Admin, teacher, technician, and student roles provisioned.
- No dangerous config warnings.
- Staff UAT and data-retention/access review still completed outside the code.

AI remains bounded: it explains, drafts, and guides. It does not grade, approve, reject, schedule, fabricate, or replace staff.
## Staff-Pilot Diagnostic Update

ReadyLoop now includes guarded pilot helpers:

- `getReadyLoopPilotDiagnostics()` gives read-only staff-pilot diagnostics.
- `setupReadyLoopSchoolInternalPilot()` refuses public-demo setup writes.
- `seedReadyLoopPilotSampleData()` seeds only guarded `RL-PILOT-*` sample rows when configuration is safe.
- `clearReadyLoopPilotSampleData()` clears only `RL-PILOT-*` rows, never production rows.
- `testReadyLoopDriveReference(url)` parses Drive IDs without uploading or exposing file contents.

`PUBLIC_DEMO` remains sample/session-only. `SCHOOL_INTERNAL` must stay disabled until approved Sheet, Drive, Gmail, roles, audit policy, and staff UAT are complete.
# ReadyLoop School-Internal Preflight — Dry-Run Gate

Preflight now feeds the staff-pilot dry-run sequence. A deployment is not pilot-ready until Sheet headers, Users roles, Drive evidence policy, Gmail policy, audit sheet, public-demo protections, and staff UAT requirements are clear.

`BLOCKED_BY_CONFIG` means staff must fix one or more missing or unsafe conditions before real pilot actions. Dry-run setup/seed/clear can still be used to see planned actions without mutation.
