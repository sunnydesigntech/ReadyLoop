# ReadyLoop UAT Checklist

## Before UAT

- Confirm `PUBLIC_DEMO` public URL remains safe.
- Confirm `SCHOOL_INTERNAL` is not enabled by default.
- Configure approved Sheet, Drive folder, roles, and audit policy.
- Keep Gmail in `PREVIEW_ONLY` unless school email policy approves test sending.
- Run `getReadyLoopPreflightStatus()`.

## Student Checks

- Submit laser cutting sample with Drive evidence.
- Submit 3D printing sample with dimension evidence.
- Confirm receipt/status.
- Confirm returned issue display.
- Save reflection after revision.
- Confirm AI explains next steps without claiming file inspection or approval.

## Technician Checks

- Open queue and detail.
- Open file reference.
- Select issue codes.
- Send back with required issue code and note.
- Reject with required reason.
- Approve, queue, mark in production, and complete.
- Confirm status updates and audit events.

## Teacher Checks

- Review repeated issue-code patterns.
- Review returned-submission counts.
- Draft a nudge/reteach prompt with AI.
- Confirm outputs are formative, not grading.

## Admin Checks

- Confirm mode, Sheet, Drive, Gmail, roles, and audit status.
- Confirm public-demo boundary copy is visible.
- Confirm no full private emails in public UI.
- Confirm audit rows record state changes.

## Go/No-Go

Staff pilot is `GO` only when preflight is ready, staff UAT passes, and data-retention/access review is complete.
## Staff-Pilot Additions

- Run Admin pilot diagnostics and confirm the next safe action.
- Seed only `RL-PILOT-*` sample data through the guarded helper.
- Confirm technician status history/audit trail appears for selected sample submissions.
- Confirm students can save reflection before starting a revision resubmission.
- Confirm teacher monitoring shows returned submissions, revision chains, reflection pending/saved counts, and issue-code trends as formative signals.
- Clear only `RL-PILOT-*` rows after UAT.
- Do not use live student data, production records, real file uploads, or real email recipients during staff pilot testing.
# ReadyLoop UAT Checklist — Controlled Staff Pilot

Use sample users and `RL-PILOT-*` sample submissions only.

1. Run preflight and confirm the active mode.
2. Run pilot diagnostics and check Sheet, Users, Drive, Gmail, and audit status.
3. Dry-run setup and dry-run seed before any write.
4. Run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })` and record the verdict plus `nextSafeAction`.
5. Seed `RL-PILOT-*` sample rows only if safe config is present.
6. Student opens the sample submission and checks current status.
7. Technician sends back with at least one issue code and a student-facing note.
8. Student saves reflection and starts a linked revision/resubmission.
9. Technician approves, queues, marks in production, and completes only through valid transitions.
10. Teacher reviews issue trends, returned counts, revision chains, and reflection signals as formative evidence only.
11. Admin verifies audit trail and checks for missing or unexpected events.
12. Dry-run clear, confirm listed IDs, then clear only `RL-PILOT-*` sample rows.

Do not use live student data during UAT.

Stop UAT if the rehearsal verdict is `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, `BLOCKED_BY_SAFETY`, or `FAILED_REHEARSAL`.

Before sharing the pilot with staff, copy the staff-pilot handoff package and confirm it contains no live student data, no full private emails in public-demo mode, and no instruction to enable `SCHOOL_INTERNAL` on the public deployment.
