# ReadyLoop School-Owned Dry-Run Checklist

Use this checklist before any controlled staff pilot. Use sample users and `RL-PILOT-*` rows only.

## Exact Staff Actions

1. Create a school-owned Apps Script project.
2. Copy release-candidate files from `/tmp/readyloop-release-candidate`.
3. Create a school-owned Google Sheet.
4. Add `Jobs`, `Audit`, and `Users` tabs, or the configured equivalent tab names.
5. Add required headers from `READYLOOP-SHEET-SCHEMA.md`.
6. Create an approved Drive folder or choose reference-only mode.
7. Set Apps Script Properties in the school-owned project.
8. Keep `READYLOOP_EMAIL_ENABLED=false`.
9. Add sample users only: admin, teacher, technician, and sample student.
10. Run `getReadyLoopPreflightStatus()`.
11. Run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })`.
12. Stop if the verdict is `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, `BLOCKED_BY_SAFETY`, or `FAILED_REHEARSAL`.
13. Seed `RL-PILOT-*` rows only if preflight and dry-run report safe configuration.
14. Run staff UAT with sample users only.
15. Verify audit events with `verifyReadyLoopPilotAuditTrail()`.
16. Dry-run clear with `clearReadyLoopPilotSampleData({ dryRun: true })`.
17. Clear only the listed `RL-PILOT-*` rows.
18. Review privacy, retention, email policy, and access control before any live student rollout.

## Expected Dry-Run Behaviour

Dry-run actions must:

- report planned writes, creates, and deletes;
- avoid mutating Sheets, Drive, Gmail, or Audit;
- never send email;
- never create Drive files;
- never seed or clear production records;
- name exact `RL-PILOT-*` IDs where relevant.

## Stop Conditions

Stop UAT if any of these appear:

- missing Sheet ID;
- missing `Jobs`, `Audit`, or `Users` tab;
- missing or duplicate required headers;
- unresolved admin/teacher/technician/sample-student role;
- inaccessible Drive folder;
- Gmail enabled without policy approval;
- real student data present;
- clear operation includes any non-`RL-PILOT-*` row;
- AI wording implies grading, approval, rejection, scheduling, fabrication, or hidden file inspection.

## First Safe Next Action

If blocked, do not continue to seed. Copy the preflight/rehearsal report from Admin, fix the named configuration or permission issue, then rerun dry-run rehearsal.
