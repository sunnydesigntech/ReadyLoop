# ReadyLoop Sheet Schema

## Submissions Sheet

Default tab: `Jobs` or `READYLOOP_SUBMISSIONS_SHEET_NAME`.

Required headers are defined in `JOB_COLS`:

- `id`
- `student_email`
- `student_name`
- `year`
- `class`
- `title`
- `pathway`
- `machine`
- `material`
- `file_drive_id`
- `thumbnail_drive_id`
- `submitted_at`
- `state`
- `reviewer_email`
- `issues_json`
- `note`
- `queue_pos`
- `progress`
- `due_back`
- `updated_at`
- `brief`
- `teacher_email`
- `file_url`
- `issue_pins_json`
- `student_reflection_json`

School-internal writes now require these headers before saving or updating records.

## Audit Sheet

Default tab: `Audit` or `READYLOOP_AUDIT_SHEET_NAME`.

Required headers:

- `ts`
- `actor_email`
- `job_id`
- `action`
- `before_json`
- `after_json`
- `meta_json`

Audit writes now require the audit headers before appending.

## Users Sheet

Default tab: `Users`.

Required headers:

- `email`
- `display_name`
- `role`
- `year`
- `class`
- `active`

## Mode Separation

- `PUBLIC_DEMO` does not write production rows.
- `DEMO_SHEET` may write only to an explicitly configured safe demo/test Sheet.
- `SCHOOL_INTERNAL` may write to the configured school Sheet only after preflight is ready and staff UAT is complete.
## Staff-Pilot Schema Diagnostics

Preflight now reports:

- missing headers,
- extra headers,
- duplicate headers,
- blank header row,
- tab missing,
- row count,
- audit availability,
- role provisioning status from the Users sheet.

Pilot sample rows must use IDs beginning `RL-PILOT-`. Clear operations must only target that prefix and must not delete production rows.
# ReadyLoop Sheet Schema — Pilot Diagnostics Addendum

Pilot schema checks report:

- missing headers
- extra headers
- duplicate headers
- blank header row
- missing tabs
- inaccessible Sheet
- Audit tab availability
- Users role provisioning state

Seed and clear helpers operate only on IDs beginning `RL-PILOT-`. Clearing must report the exact IDs that would be deleted in dry-run mode and the exact IDs cleared in real safe mode.
