# ReadyLoop Staff Pilot Runbook

Updated: 2026-05-04 HKT  
Current public deployment: Apps Script `@190`  
Current verification baseline: `497 passed, 0 failed`

## Purpose

This runbook lets school IT, admin, teachers, and technicians run a controlled ReadyLoop staff pilot with sample users and `RL-PILOT-*` rows only.

The next gate for ReadyLoop is school-owned staff pilot evidence. It is not feature expansion. The public demo is already demo-ready and must remain frozen unless a concrete, reproducible bug is found.

The staff pilot should prove:

- school-owned Google Workspace resources are configured correctly;
- `SCHOOL_INTERNAL` works only in a separate school-owned Apps Script project;
- staff can complete the workflow `Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect -> Clear`;
- audit events can be verified;
- existing ReadyLoop file-analysis warnings are useful enough to save technician time;
- live students remain blocked until policy and staff sign-off are complete.

## Scope

In scope:

- a separate school-owned Apps Script project;
- a school-owned Sheet with `Jobs`, `Users`, and `Audit` tabs;
- sample admin, teacher, technician, and student users;
- sample `RL-PILOT-*` rows only;
- Gmail disabled for first UAT;
- reference-only Drive evidence unless the school has approved a managed Drive folder;
- Admin preflight, diagnostics, dry-run rehearsal, seed, UAT, audit verification, dry-run clear, and clear;
- staff evidence capture in `UAT-EVIDENCE-LOG.md`;
- file-analysis comparison capture in `FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md`.

Out of scope:

- live student rollout;
- real student data;
- enabling `SCHOOL_INTERNAL` on the public deployment;
- real Gmail notification sending during first UAT;
- real Drive upload or private Drive fetch from `PUBLIC_DEMO`;
- advanced parser work for binary STL, DXF, PDF, slicer, geometry, or Drive-content retrieval;
- AI grading, approval, rejection, scheduling, fabrication, or hidden file inspection;
- GitHub publication from dirty local `main`.

## Required School-Owned Resources

Before UAT starts, school IT/admin must provide:

- school-owned Apps Script project, separate from the public demo;
- school-owned Google Sheet;
- `Jobs` tab or configured `READYLOOP_SUBMISSIONS_SHEET_NAME`;
- `Users` tab;
- `Audit` tab or configured `READYLOOP_AUDIT_SHEET_NAME`;
- sample test accounts or approved staff accounts for all roles;
- approved Drive/reference policy;
- staff-approved first-UAT Gmail-disabled policy;
- browser/device access for testers;
- agreed screenshot/evidence storage location controlled by the school;
- rollback owner and support contact.

Do not use personal Apps Script ownership, personal Sheet ownership, real student records, real Gmail recipients, or undocumented Drive folders.

## Setup Checklist

Use this checklist in a clean school-owned working copy copied from the reviewed release candidate.

| Check | Required result | Evidence |
| --- | --- | --- |
| Public demo remains separate | Public deployment stays `PUBLIC_DEMO` and unchanged | Admin screenshot or copied status |
| School-owned Apps Script exists | Separate project owned by the school or approved shared account | Apps Script project name |
| Candidate files copied | Reviewed release-candidate source copied, no local secrets | File inventory confirmation |
| Real clasp config isolated | Internal `.clasp.json` exists only in the school-owned working copy | IT confirmation |
| School-owned Sheet exists | Sheet owned by school-controlled account | Sheet name only, no public ID in docs |
| `Jobs` tab exists | Required headers present | Preflight output |
| `Users` tab exists | Required headers present | Preflight output |
| `Audit` tab exists | Required headers present | Preflight output |
| Sample users created | admin, teacher, technician, student active | Users role summary |
| Gmail disabled | `READYLOOP_EMAIL_ENABLED=false` | Preflight Gmail status |
| Drive policy selected | reference-only or approved managed folder | Admin policy note |
| Preflight run | No blocking config or safety issue | Preflight evidence |
| Dry-run rehearsal run | `DRY_RUN_READY` or `READY_FOR_STAFF_PILOT` | Rehearsal evidence |
| No live students | No real student records used in UAT | Tester declaration |

## Script Properties Checklist

Set Script Properties only in the school-owned Apps Script project.

| Property | First UAT value | Required? | Notes |
| --- | --- | ---: | --- |
| `READYLOOP_MODE` | `SCHOOL_INTERNAL` only in the school-owned project | Yes | Never set this on the public demo deployment |
| `READYLOOP_SHEET_ID` | school-owned Sheet ID | Yes | Store only in Script Properties |
| `READYLOOP_SUBMISSIONS_SHEET_NAME` | `Jobs` unless overridden | Yes | Must match tab name |
| `READYLOOP_AUDIT_SHEET_NAME` | `Audit` unless overridden | Yes | Must match tab name |
| `READYLOOP_DRIVE_FOLDER_ID` | blank for reference-only, configured only if approved | Conditional | Do not use public demo Drive upload |
| `READYLOOP_EMAIL_ENABLED` | `false` | Yes | Required for first UAT |
| `READYLOOP_TEST_EMAIL_RECIPIENT` | blank for first UAT | No | Add later only after email policy approval |
| `READYLOOP_DEMO_SUBMISSIONS_ENABLED` | `false` unless running separate demo/test Sheet mode | No | Not needed for `SCHOOL_INTERNAL` staff pilot |
| `READYLOOP_DEMO_SHEET_ID` | blank unless approved demo/test Sheet exists | No | Do not mix with school pilot evidence |

Legacy properties such as `SHEET_ID_JOBS` and `DRIVE_FOLDER_ID` may exist for compatibility, but the staff pilot should prefer the explicit `READYLOOP_*` properties above.

## Sheet Schema Checklist

### `Jobs`

Required headers:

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

UAT rule: all pilot submissions must have IDs beginning `RL-PILOT-`.

### `Users`

Required headers:

- `email`
- `display_name`
- `role`
- `year`
- `class`
- `active`

UAT rule: provision only sample accounts or approved staff test accounts. Do not add live student cohorts.

### `Audit`

Required headers:

- `ts`
- `actor_email`
- `job_id`
- `action`
- `before_json`
- `after_json`
- `meta_json`

UAT rule: audit rows must identify pilot actions and must not expose unnecessary private data.

## Sample User Setup

Create at least one active sample user per role.

| Role | Example account | Required fields | UAT responsibility |
| --- | --- | --- | --- |
| admin | `admin@demo.school` | role `admin`, active `true` | preflight, diagnostics, rehearsal, seed, audit, clear |
| teacher | `teacher@demo.school` | role `teacher`, active `true`, class/year scoped | issue trends, formative interpretation |
| technician | `technician@demo.school` | role `technician`, active `true` | queue review, send-back, transition guards |
| student | `student@demo.school` | role `student`, active `true`, class/year scoped | Study Studio, Pre-Submit, Guided Submit, Revision Clinic, reflection |

The sample student class/year must match the teacher scope so teacher monitoring can be tested without expanding access.

## Gmail-Disabled Policy For First UAT

First UAT must keep `READYLOOP_EMAIL_ENABLED=false`.

Expected behavior:

- no real Gmail is sent;
- receipts and notifications are preview/status only;
- Admin diagnostics show Gmail disabled or preview-only;
- UAT evidence records the Gmail-disabled confirmation;
- staff do not enter real student recipients.

Do not enable real sending until email notification policy, recipient rules, retention expectations, and staff sign-off are complete.

## Drive/Reference Policy For First UAT

Preferred first-UAT policy: reference-only.

Reference-only means:

- sample users may provide approved sample Drive links or file references;
- ReadyLoop records the reference and visible metadata only;
- public demo does not fetch private Drive contents;
- no real Drive upload is performed;
- private Drive content retrieval remains out of scope.

If the school chooses a managed Drive folder:

- the folder must be school-owned;
- technician/admin permissions must be checked before UAT;
- dry-run Drive checks must pass;
- staff must record the Drive policy decision in the UAT evidence log.

## Preflight Steps

Run preflight from the school-owned Apps Script project or Admin surface.

1. Confirm active mode is `SCHOOL_INTERNAL` in the school-owned project only.
2. Confirm the public demo remains `PUBLIC_DEMO`.
3. Run `getReadyLoopPreflightStatus()` or the equivalent Admin preflight action.
4. Capture the preflight verdict.
5. Check Sheet status for `Jobs`, `Users`, and `Audit`.
6. Check missing, duplicate, and blank headers.
7. Check sample role provisioning.
8. Check Gmail status is disabled.
9. Check Drive/reference status.
10. Stop if preflight reports `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, `BLOCKED_BY_SAFETY`, or an equivalent blocking condition.

Evidence to capture:

- preflight date/time;
- tester role;
- active mode;
- Sheet/User/Audit status;
- Gmail status;
- Drive/reference status;
- next safe action.

## Dry-Run Rehearsal Steps

Run the rehearsal before any real sample-row seed.

Recommended call:

```js
runReadyLoopStaffPilotRehearsal({
  dryRun: true,
  includeSeed: true,
  includeDriveCheck: true,
  includeAuditCheck: true
})
```

Expected dry-run behavior:

- reports planned writes, creates, and deletes;
- does not mutate Sheets, Drive, Gmail, or Audit;
- lists only `RL-PILOT-*` IDs for sample operations;
- returns `DRY_RUN_READY`, `READY_FOR_STAFF_PILOT`, or a blocking verdict with a specific next safe action.

Stop if the verdict is:

- `BLOCKED_BY_CONFIG`
- `BLOCKED_BY_PERMISSION`
- `BLOCKED_BY_SAFETY`
- `FAILED_REHEARSAL`

## Seed Procedure For `RL-PILOT-*` Rows

Seed only after preflight and dry-run rehearsal are safe.

1. Confirm all planned IDs start with `RL-PILOT-`.
2. Confirm the target tab is `Jobs`.
3. Confirm seeded rows use sample accounts only.
4. Confirm no live student data is present.
5. Run the guarded seed helper from Admin or Apps Script.
6. Record seeded IDs in `UAT-EVIDENCE-LOG.md`.
7. Verify seed audit events where supported.

Do not manually paste unreviewed rows into the school Sheet unless school IT/admin explicitly chooses manual seed and records the exact rows.

## UAT Workflow

Run this workflow end to end:

`Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect -> Clear`

### Learn

Student sample account opens Student dashboard and Study Studio.

Expected result:

- Student dashboard is the entry point.
- Study Studio loads without crash.
- Concept content is visible.
- Public-demo wording is not confused with school-internal storage.

### Check

Student runs Pre-Submit Check with sample metadata/reference.

Expected result:

- checklist guidance, metadata/reference checks, and bounded content-analysis wording are clearly separated;
- unsupported checks are stated honestly;
- no hidden Drive inspection is claimed.

### Submit

Student completes Guided Submit using a sample project and approved sample reference.

Expected result:

- `RL-PILOT-*` row is saved in `Jobs`;
- receipt/status explains what was saved;
- Gmail remains disabled.

### Review

Technician opens queue and selected detail.

Expected result:

- sample submission appears with file evidence/reference panel;
- analysis summary is visible;
- manual review remains required.

### Return

Technician sends back the sample submission.

Expected result:

- send-back requires at least one issue code and a student-friendly note;
- state transition is valid;
- invalid transitions are disabled with reasons;
- audit event is written.

### Revise

Student opens Revision Clinic.

Expected result:

- returned issue is explained;
- fix path and reflection prompt are visible;
- resubmission framing remains human-reviewed.

### Reflect

Student saves reflection.

Expected result:

- reflection is stored against the `RL-PILOT-*` sample row;
- teacher can interpret reflection status formatively;
- audit event is written where supported.

### Clear

Admin dry-runs clear, then clears only listed `RL-PILOT-*` rows.

Expected result:

- dry-run clear names exact `RL-PILOT-*` IDs;
- real clear deletes only those IDs;
- no non-pilot records are affected;
- audit evidence is retained or handled according to school policy.

## Audit Verification Procedure

After UAT, run audit verification.

Recommended checks:

1. Confirm `Audit` headers are present.
2. Confirm audit rows exist for setup/seed where supported.
3. Confirm audit rows exist for submit/status change/send-back/reflection/clear where supported.
4. Confirm `job_id` values for pilot workflow begin with `RL-PILOT-`.
5. Confirm actor emails are sample/test accounts or appropriately masked in public-demo contexts.
6. Confirm there are no unexpected actions outside the staff pilot scope.
7. Record audit row/event references in `UAT-EVIDENCE-LOG.md`.

If audit verification fails, staff pilot completion is `NO-GO`.

## Clear Procedure For Pilot Rows

1. Run dry-run clear.
2. Confirm every listed ID starts with `RL-PILOT-`.
3. Confirm the count matches expected seeded/sample rows.
4. Confirm no live student records appear in the clear report.
5. Run clear only after admin approval.
6. Record cleared IDs and clear audit evidence.
7. If rows are intentionally retained for review, document owner, reason, retention date, and access scope.

Never clear by broad filter, class, date, or role. Clear only exact `RL-PILOT-*` IDs.

## Rollback Procedure

If staff pilot setup or UAT fails:

1. Stop UAT.
2. Disable access to the school-owned deployment if there is a safety or permission issue.
3. Keep `READYLOOP_EMAIL_ENABLED=false`.
4. Preserve evidence logs and audit output for review.
5. Dry-run clear `RL-PILOT-*` rows if safe.
6. Clear only confirmed `RL-PILOT-*` rows if approved.
7. Remove or deactivate sample users if access control is uncertain.
8. Revert Script Properties to a safe disabled state if needed.
9. Record root cause, owner, and next safe action.

The public demo must remain unchanged during rollback.

## Staff Sign-Off

Each role signs off only after reviewing evidence.

| Role | Name | Sign-off item | Decision | Date |
| --- | --- | --- | --- | --- |
| School IT/Admin |  | Config, access, Sheet, Drive/reference, Gmail disabled, rollback | GO / NO-GO |  |
| Technician |  | Queue, issue codes, send-back, transition guards, review-time evidence | GO / NO-GO |  |
| Teacher |  | Issue trends, formative interpretation, reflection visibility | GO / NO-GO |  |
| Student-role tester |  | Learn, Check, Submit, Revise, Reflect usability | GO / NO-GO |  |
| Privacy/policy owner |  | No live students yet; privacy/retention/email policy status recorded | GO / NO-GO |  |

## Go/No-Go Before Live Students

Live students remain `NO-GO` unless all items below are complete.

Required:

- staff UAT passed with sample users only;
- full workflow evidence captured;
- audit events verified;
- `RL-PILOT-*` rows cleared or intentionally retained under school policy;
- technician feedback captured;
- teacher feedback captured;
- student-role usability feedback captured;
- file-analysis comparison log started;
- bugs triaged with owners;
- privacy review complete;
- retention policy complete;
- email notification policy complete;
- Drive access policy complete;
- support plan complete;
- rollback plan complete;
- staff sign-off complete;
- remaining risks accepted by school leadership.

If any item is incomplete, keep ReadyLoop at the school-owned staff pilot evidence gate.
