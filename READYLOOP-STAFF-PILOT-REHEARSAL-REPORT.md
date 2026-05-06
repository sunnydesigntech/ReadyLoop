# ReadyLoop Staff-Pilot Rehearsal Report

## Scope

This report covers controlled staff-pilot rehearsal readiness after Apps Script deployment `@161`.

## Safe rehearsal mode

PUBLIC_DEMO remains safe and session/sample-only. It does not write production Sheet rows, upload Drive files, send Gmail, or expose private student data.

SCHOOL_INTERNAL remains disabled unless explicitly configured with approved Sheet, Drive, Gmail, role, audit, retention, and staff UAT settings.

## New rehearsal controls

- `runReadyLoopStaffPilotRehearsal({ dryRun, mode, includeSeed, includeClear, includeDriveCheck, includeAuditCheck })`
- `setupReadyLoopSchoolInternalPilot({ dryRun: true })`
- `seedReadyLoopPilotSampleData({ dryRun: true })`
- `clearReadyLoopPilotSampleData({ dryRun: true })`
- `testReadyLoopManagedDriveFolder({ dryRun: true })`
- `verifyReadyLoopPilotAuditTrail()`

Dry-run reports planned writes, creates, deletes, warnings, errors, and next steps without mutating Sheets, Drive, Gmail, or Audit.

## Rehearsal Verdicts

- `PUBLIC_DEMO_SAFE`: public demo remains sample/session-only; write actions are blocked or dry-run only.
- `DRY_RUN_READY`: config checks can be rehearsed without mutation; staff can review planned writes/deletes first.
- `READY_FOR_STAFF_PILOT`: preflight is safe enough for controlled sample-user rehearsal.
- `BLOCKED_BY_CONFIG`: required Sheet, Users, Audit, Drive, Gmail, role, or UAT configuration is missing.
- `BLOCKED_BY_PERMISSION`: Apps Script cannot access a configured school resource.
- `BLOCKED_BY_SAFETY`: requested action would violate public-demo or `RL-PILOT-*` safety rules.
- `FAILED_REHEARSAL`: an unexpected runtime failure occurred and staff should inspect diagnostics before retrying.

The Admin panel surfaces the rehearsal verdict, completed steps, planned writes/creates/deletes, exact `RL-PILOT-*` IDs where known, audit verification, and the next safe action.

The Admin panel also provides a read-only staff-pilot handoff package. This export is for school IT/admin sharing and includes setup requirements, script-property expectations, UAT stop conditions, AI boundaries, and public-demo privacy boundaries without exposing full private emails.

## Rehearsal Path

1. Run preflight and diagnostics.
2. Run dry-run setup and dry-run seed.
3. If approved sample resources are configured, seed only `RL-PILOT-*` rows.
4. Test technician send-back, revision/resubmission, approval/queue/production/complete, teacher monitoring, and admin audit verification.
5. Dry-run clear, then clear only listed `RL-PILOT-*` rows.

## Rollback rule

Clearing sample data is restricted to rows whose ID starts with `RL-PILOT-`. Non-pilot rows must never be deleted by the helper.

## If blocked

If diagnostics show missing config, staff should treat the pilot as `BLOCKED_BY_CONFIG`, fix the reported Sheet, Users, Drive, Gmail, audit, or UAT issue, then rerun dry-run setup and dry-run seed.

## Recommendation

ReadyLoop can rehearse the staff-pilot workflow safely with sample users and `RL-PILOT-*` rows once school-internal configuration is approved. It is not cleared for live student production data until UAT, privacy, retention, and email policy are complete.
