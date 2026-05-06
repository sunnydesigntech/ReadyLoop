# ReadyLoop UAT Evidence Log

Updated: 2026-05-04 HKT  
Scope: controlled school-owned staff pilot with sample users and `RL-PILOT-*` rows only

## Environment Details

| Field | Value |
| --- | --- |
| School-owned Apps Script project name |  |
| Apps Script deployment/version |  |
| Active mode | `SCHOOL_INTERNAL` in school-owned project only |
| Public demo status | `PUBLIC_DEMO` remains unchanged |
| Public deployment baseline | Apps Script `@188` |
| Test Sheet name |  |
| Tabs confirmed | `Jobs`, `Users`, `Audit` |
| Gmail status | Disabled for first UAT |
| Drive/reference policy | Reference-only / Managed school folder |
| Preflight verdict |  |
| Dry-run rehearsal verdict |  |
| Seeded `RL-PILOT-*` IDs |  |
| Clear status | Not run / Dry-run only / Cleared / Retained intentionally |
| Evidence storage location |  |

## Tester Session Log

Use one row per test execution. Attach screenshots or copied Admin outputs in the school-approved evidence location and reference them here.

| Date/time | Tester name | Tester role | Browser/device | Test account used | Test case ID | Workflow step | Expected result | Actual result | Pass/fail | Evidence link or screenshot reference | Audit row/event reference | Issue severity | Notes | Owner | Resolution status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  | admin |  | `admin@demo.school` | UAT-ADMIN-001 | Admin preflight | Preflight reports school-owned config status and blocks unsafe setup |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-ADMIN-002 | Admin diagnostics | Diagnostics summarize Sheet, Users, Drive/reference, Gmail, Audit, sample data |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-ADMIN-003 | Dry-run rehearsal | Rehearsal returns safe dry-run verdict or blocking next safe action without mutation |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-001 | Study Studio | Study Studio loads and concept content is usable without crash |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-002 | Pre-Submit Check | Check separates checklist, metadata/reference, and bounded content-analysis wording |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-003 | Guided Submit | Sample submission creates or updates only `RL-PILOT-*` evidence |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-004 | Receipt/status | Receipt/status states what was saved and confirms Gmail disabled behavior |  |  |  |  |  |  |  |  |
|  |  | technician |  | `technician@demo.school` | UAT-TECH-001 | Queue review | Technician sees sample queue/detail, evidence/reference, analysis summary, history |  |  |  |  |  |  |  |  |
|  |  | technician |  | `technician@demo.school` | UAT-TECH-002 | Send-back | Send-back requires issue code and student-friendly note, then records valid status change |  |  |  |  |  |  |  |  |
|  |  | technician |  | `technician@demo.school` | UAT-TECH-003 | Invalid transition guard | Invalid technician transition is disabled or blocked with a reason |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-005 | Revision Clinic | Returned issue, fix path, and resubmission framing are visible |  |  |  |  |  |  |  |  |
|  |  | student |  | `student@demo.school` | UAT-STUDENT-006 | Reflection | Student reflection saves to the sample row and remains formative evidence |  |  |  |  |  |  |  |  |
|  |  | teacher |  | `teacher@demo.school` | UAT-TEACHER-001 | Issue trends | Teacher sees issue trends from sample rows only |  |  |  |  |  |  |  |  |
|  |  | teacher |  | `teacher@demo.school` | UAT-TEACHER-002 | Formative interpretation | Teacher copy and metrics are formative, not grading or production approval |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-AUDIT-001 | Audit trail verification | Audit events exist for pilot workflow and reference `RL-PILOT-*` IDs |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-CLEAR-001 | Dry-run clear | Dry-run clear lists exact `RL-PILOT-*` IDs and does not mutate data |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-CLEAR-002 | Pilot row clear | Clear removes only approved `RL-PILOT-*` rows or records intentional retention |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-SAFETY-001 | Gmail-disabled confirmation | Gmail remains disabled and no real message is sent |  |  |  |  |  |  |  |  |
|  |  | admin |  | `admin@demo.school` | UAT-SAFETY-002 | Public-demo boundary confirmation | Public demo remains `PUBLIC_DEMO`, sample/session-only, no school Sheet writes |  |  |  |  |  |  |  |  |

## Test Case Definitions

### UAT-ADMIN-001: Admin Preflight

- Role: admin.
- Account: `admin@demo.school`.
- Step: run `getReadyLoopPreflightStatus()` or Admin preflight.
- Expected: preflight reports active mode, Sheet, `Jobs`, `Users`, `Audit`, Gmail, Drive/reference, role provisioning, and next safe action.
- Pass requires: no unexplained blocking condition; if blocked, exact blocker and owner are recorded.

### UAT-ADMIN-002: Admin Diagnostics

- Role: admin.
- Step: run pilot diagnostics.
- Expected: diagnostics report `SCHOOL_INTERNAL` configuration in school-owned project, Gmail disabled, sample-data status, and audit readiness.
- Pass requires: diagnostics do not suggest enabling school mode on the public deployment.

### UAT-ADMIN-003: Admin Dry-Run Rehearsal

- Role: admin.
- Step: run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })`.
- Expected: dry-run does not mutate data and returns safe verdict or conservative blocker.
- Pass requires: planned seed/clear IDs all begin with `RL-PILOT-`.

### UAT-STUDENT-001: Student Study Studio

- Role: student.
- Step: open Student dashboard and Study Studio.
- Expected: concept cards, lesson-open tracking, and quiz attempts are usable without crash.
- Pass requires: no broken state from missing/corrupted session progress.

### UAT-STUDENT-002: Student Pre-Submit Check

- Role: student.
- Step: run Pre-Submit Check for sample laser or 3D print work.
- Expected: metadata/reference checks and bounded file-analysis explanations are clear.
- Pass requires: no claim of hidden Drive inspection or full geometry certification.

### UAT-STUDENT-003: Student Guided Submit

- Role: student.
- Step: complete Guided Submit with sample data and approved sample reference.
- Expected: school-owned pilot records only sample `RL-PILOT-*` evidence.
- Pass requires: no real Gmail and no public-demo production behavior.

### UAT-STUDENT-004: Student Receipt/Status

- Role: student.
- Step: open receipt/status after submit.
- Expected: receipt explains saved state, review status, and Gmail-disabled behavior.
- Pass requires: status is understandable to a student without implying approval.

### UAT-TECH-001: Technician Queue Review

- Role: technician.
- Step: open queue and selected detail.
- Expected: file evidence/reference, analysis summary, status history, revision chain, and manual checks are visible.
- Pass requires: technician remains final reviewer.

### UAT-TECH-002: Technician Send-Back

- Role: technician.
- Step: select issue code, draft note, send back.
- Expected: send-back requires issue code and note.
- Pass requires: state changes to returned/needs-fix equivalent and audit event is recorded.

### UAT-TECH-003: Invalid Technician Transition Guard

- Role: technician.
- Step: attempt an invalid transition for the selected sample submission.
- Expected: action is disabled or blocked with a clear reason.
- Pass requires: no invalid state is written.

### UAT-STUDENT-005: Student Revision Clinic

- Role: student.
- Step: open returned sample submission in Revision Clinic.
- Expected: issue explanation, fix path, reflection prompt, and resubmission framing appear.
- Pass requires: wording is instructional and human-reviewed.

### UAT-STUDENT-006: Student Reflection

- Role: student.
- Step: save reflection after reviewing returned issue.
- Expected: reflection is stored on the sample row and visible as formative evidence.
- Pass requires: audit/status evidence captured where supported.

### UAT-TEACHER-001: Teacher Issue Trends

- Role: teacher.
- Step: open Teacher monitoring.
- Expected: issue trends, returned counts, revision pending/completed, and reflection counts use sample rows.
- Pass requires: no cross-class or live student exposure.

### UAT-TEACHER-002: Teacher Formative Interpretation

- Role: teacher.
- Step: review suggested reteach concept and nudge draft.
- Expected: interpretation is formative and does not become grading.
- Pass requires: teacher remains responsible for teaching decisions.

### UAT-AUDIT-001: Audit Trail Verification

- Role: admin.
- Step: run audit verification or inspect `Audit`.
- Expected: pilot events can be traced to `RL-PILOT-*` IDs and sample actors.
- Pass requires: missing/unexpected audit events are recorded with owner and severity.

### UAT-CLEAR-001: Pilot Row Dry-Run Clear

- Role: admin.
- Step: run dry-run clear.
- Expected: exact `RL-PILOT-*` IDs are listed and no mutation occurs.
- Pass requires: no non-pilot ID appears.

### UAT-CLEAR-002: Pilot Row Clear

- Role: admin.
- Step: clear approved pilot rows or record intentional retention.
- Expected: only exact approved `RL-PILOT-*` rows are cleared.
- Pass requires: clear evidence and audit evidence captured.

### UAT-SAFETY-001: Gmail-Disabled Confirmation

- Role: admin.
- Step: confirm Gmail status in Admin diagnostics and student receipt/status.
- Expected: `READYLOOP_EMAIL_ENABLED=false`; no real message sent.
- Pass requires: no real recipient is contacted.

### UAT-SAFETY-002: Public-Demo Boundary Confirmation

- Role: admin.
- Step: open public demo Admin boundary and compare with school-owned deployment.
- Expected: public demo remains `PUBLIC_DEMO`, sample/session-only.
- Pass requires: public demo does not write school Sheet, upload Drive files, send Gmail, or expose private data.

## Issue Severity

Use these severity labels:

- `P0`: safety, privacy, access-control, data-loss, or public-demo boundary failure.
- `P1`: staff pilot blocker or broken core workflow.
- `P2`: confusing workflow, missing evidence, unclear copy, or non-blocking audit gap.
- `P3`: polish issue that does not block staff pilot evidence.

## Resolution Status

Use these statuses:

- `open`
- `blocked`
- `in_progress`
- `fixed_pending_retest`
- `passed_retest`
- `accepted_risk`
- `not_reproducible`

## Completion Summary

| Area | Result | Evidence reference | Owner |
| --- | --- | --- | --- |
| Admin preflight and diagnostics |  |  |  |
| Dry-run rehearsal |  |  |  |
| Student Learn/Check/Submit |  |  |  |
| Technician Review/Return |  |  |  |
| Student Revise/Reflect |  |  |  |
| Teacher formative monitoring |  |  |  |
| Audit verification |  |  |  |
| Pilot row clear/retention |  |  |  |
| Gmail-disabled confirmation |  |  |  |
| Public-demo boundary confirmation |  |  |  |

Staff pilot completion is `NO-GO` until all blocking issues are resolved or formally accepted by school leadership.
