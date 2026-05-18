# ReadyLoop Pilot Stage 1 Readiness Report

Assessment time: 2026-05-04 20:21:50 HKT  
Assessment type: Stage 1 Staff Pilot Start readiness  
Decision standard: evidence-based GO/NO-GO only

## 1. Baseline

| Field | Assessment record |
| --- | --- |
| Project path used | Current local ReadyLoop workspace checkout |
| Release-candidate path used | `/tmp/readyloop-release-candidate` after clean candidate refresh |
| Source documents used | `docs/release-candidate/STAFF-PILOT-RUNBOOK.md`, `docs/release-candidate/UAT-EVIDENCE-LOG.md`, `docs/release-candidate/FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md`, `docs/release-candidate/PILOT-GO-NOGO-CHECKLIST.md`, `READYLOOP-FULL-SYSTEM-REPORT.md`, `READYLOOP-PRD.md` |
| Public deployment baseline | Apps Script `@190` |
| Test baseline | `497 passed, 0 failed` |
| Public demo status | `PUBLIC_DEMO` ready and frozen; sample/session-only |
| School-internal status | `SCHOOL_INTERNAL` config-ready, but blocked until school-owned Apps Script, Sheet, `Users`, `Audit`, Script Properties, Drive/reference policy, Gmail policy, preflight, dry-run rehearsal, and staff UAT evidence exist |
| Live student status | `NO-GO`; blocked by UAT, privacy, retention, email, Drive/access, support, rollback, and staff sign-off |
| Evidence source for this assessment | Local documentation and release-candidate files only |
| Actual school-owned resources used | None available during this assessment |

No school-owned Apps Script, Sheet, Users, Audit, or Script Properties evidence was available during this assessment. Stage 1 remains NO-GO until school IT/admin provides those resources.

## 2. Stage 1 Checklist Assessment

Status meanings:

- `GO`: actual evidence exists for this item.
- `NO-GO`: required evidence is missing or the item is blocked.
- `UNKNOWN`: the item cannot be verified from available evidence and must be confirmed by school IT/admin.

| Required item | Status | Evidence | Owner | Next safe action |
| --- | --- | --- | --- | --- |
| School-owned Apps Script exists | NO-GO | No school-owned Apps Script project name, deployment, or owner evidence was provided. | School IT/admin | Create a separate school-owned Apps Script project and record the project name as safe evidence. |
| Public demo remains separate and unchanged | GO | `READYLOOP-FULL-SYSTEM-REPORT.md` and `READYLOOP-PRD.md` record public deployment `@190`, `PUBLIC_DEMO` ready/safe, and no production behavior in public demo. This assessment changed docs/templates only. | ReadyLoop maintainer | Keep public demo frozen; do not enable `SCHOOL_INTERNAL`, Gmail, Drive upload, private Drive fetch, or school Sheet writes on the public deployment. |
| School-owned Sheet exists | NO-GO | No school-owned Sheet name or ownership evidence was provided. | School IT/admin | Create or identify the school-owned pilot Sheet and record the Sheet name only. |
| `Jobs` tab exists | NO-GO | No school-owned Sheet evidence; therefore no `Jobs` tab evidence. | School IT/admin | Add `Jobs` tab or configured submissions tab to the school-owned Sheet. |
| `Users` tab exists | NO-GO | No school-owned Sheet evidence; therefore no `Users` tab evidence. | School IT/admin | Add `Users` tab to the school-owned Sheet. |
| `Audit` tab exists | NO-GO | No school-owned Sheet evidence; therefore no `Audit` tab evidence. | School IT/admin | Add `Audit` tab or configured audit tab to the school-owned Sheet. |
| Required `Jobs` headers exist | NO-GO | No school-owned `Jobs` tab/preflight evidence was provided. Sanitized header template exists at `docs/release-candidate/pilot-templates/Jobs.headers.csv`; it is not live evidence. | School IT/admin | Apply current `JOB_COLS` headers to `Jobs`, then run preflight. |
| Required `Users` headers exist | NO-GO | No school-owned `Users` tab/preflight evidence was provided. Sanitized sample template exists at `docs/release-candidate/pilot-templates/Users.sample.csv`; it is not live evidence. | School IT/admin | Apply required `Users` headers and add sample users only, then run preflight. |
| Required `Audit` headers exist | NO-GO | No school-owned `Audit` tab/preflight evidence was provided. Sanitized header template exists at `docs/release-candidate/pilot-templates/Audit.headers.csv`; it is not live evidence. | School IT/admin | Apply required `Audit` headers, then run preflight. |
| Script Properties configured in school-owned project | NO-GO | No school-owned Script Properties evidence was provided. Sanitized sample exists at `docs/release-candidate/pilot-templates/ScriptProperties.sample.md`; it is not live evidence. | School IT/admin | Configure Script Properties in the school-owned Apps Script project only. |
| `READYLOOP_MODE=SCHOOL_INTERNAL` only in school-owned project | NO-GO | No school-owned project or Script Properties evidence was provided. | School IT/admin | Set `READYLOOP_MODE=SCHOOL_INTERNAL` only after the separate school-owned project exists; never set it on the public deployment. |
| Gmail disabled with `READYLOOP_EMAIL_ENABLED=false` | NO-GO | No school-owned Script Properties/preflight evidence was provided. The sample template sets `READYLOOP_EMAIL_ENABLED=false`; this is not live evidence. | School IT/admin | Set `READYLOOP_EMAIL_ENABLED=false` in the school-owned project and capture preflight Gmail status. |
| Drive/reference policy selected | NO-GO | No approved Drive/reference policy evidence was provided. | School IT/admin with DT staff | Choose reference-only for first UAT unless a managed school folder has been approved; record policy in the evidence log. |
| Sample admin user created | NO-GO | No school-owned `Users` sheet evidence was provided. | School IT/admin | Add active sample admin account such as `admin@demo.school` or approved staff test account. |
| Sample teacher user created | NO-GO | No school-owned `Users` sheet evidence was provided. | School IT/admin | Add active sample teacher account scoped to the pilot class/year. |
| Sample technician user created | NO-GO | No school-owned `Users` sheet evidence was provided. | School IT/admin | Add active sample technician account. |
| Sample student user created | NO-GO | No school-owned `Users` sheet evidence was provided. | School IT/admin | Add active sample student account scoped to the same pilot class/year as the sample teacher. |
| Preflight passes or returns no blocking condition | NO-GO | No school-owned preflight was run or provided. | School IT/admin | Run `getReadyLoopPreflightStatus()` in the school-owned project and capture the verdict. |
| Dry-run rehearsal passes | NO-GO | No school-owned dry-run rehearsal was run or provided. | School IT/admin | Run `runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })` after preflight is safe. |
| Planned sample rows all use `RL-PILOT-*` IDs | NO-GO | Sanitized seed template uses `RL-PILOT-*` IDs, but no school-owned dry-run planned IDs were provided. | School IT/admin | Use the guarded dry-run seed/rehearsal and verify every planned ID starts with `RL-PILOT-`. |
| No real student data in UAT scope | UNKNOWN | Local docs and templates use sample-only values. No actual school-owned UAT scope, Sheet, Users, or seed plan was provided, so this cannot be proven for the school environment yet. | School IT/admin with privacy owner | Confirm UAT scope uses sample users and `RL-PILOT-*` rows only; record the confirmation before UAT. |

## 3. Decision

Stage 1 Staff Pilot Start Decision: NO-GO

Blocking items:

- no school-owned Apps Script project evidence;
- no school-owned Sheet evidence;
- no `Jobs`, `Users`, or `Audit` tab evidence;
- no required header/preflight evidence;
- no school-owned Script Properties evidence;
- no proof that `READYLOOP_MODE=SCHOOL_INTERNAL` is configured only in a school-owned project;
- no school-owned Gmail-disabled preflight evidence;
- no Drive/reference policy evidence;
- no sample user provisioning evidence;
- no passing preflight evidence;
- no passing dry-run rehearsal evidence;
- no school-owned planned `RL-PILOT-*` seed evidence;
- no verified school-owned UAT scope proving absence of real student data.

Responsible owner:

- School IT/admin owns school-owned Apps Script, Sheet, tabs, headers, Script Properties, role provisioning, preflight, dry-run rehearsal, and seed/clear controls.
- DT staff own Drive/reference policy selection, technician/teacher/student-role UAT participation, and workflow feedback.
- Privacy/policy owner owns no-real-student-data confirmation before UAT and all live-student policy gates.

Next safe action:

1. School IT/admin creates the separate school-owned Apps Script project.
2. School IT/admin creates the school-owned Sheet with `Jobs`, `Users`, and `Audit`.
3. School IT/admin applies the sanitized headers/templates from `docs/release-candidate/pilot-templates/`.
4. School IT/admin configures Script Properties in the school-owned project with Gmail disabled.
5. School IT/admin runs preflight and captures the verdict.
6. If preflight is safe, school IT/admin runs dry-run rehearsal and captures planned `RL-PILOT-*` IDs.
7. Only after those pass may controlled staff UAT begin.

UAT may begin: NO.

Live students remain blocked: YES.

## 4. Evidence Handling

Actual school-owned resources were not available during this assessment.

Do not add secret IDs, real Sheet IDs, real Drive IDs, real Gmail recipients, OAuth files, or private student data to this report. When school-owned resources become available, capture only safe evidence references:

- Apps Script project name, not secret IDs unless school policy allows;
- Sheet name, not public Sheet ID in docs;
- preflight verdict;
- dry-run verdict;
- Gmail disabled status;
- Drive/reference policy;
- sample user role summary;
- planned `RL-PILOT-*` IDs.

The sanitized templates created for setup are documentation aids only. They do not prove that the school-owned environment exists or is ready.

## 5. UAT Log Update Rules

`docs/release-candidate/UAT-EVIDENCE-LOG.md` remains a blank template.

No real staff UAT evidence was available during this assessment, so no UAT rows were marked passed and no evidence fields were populated. Fill the UAT log only after controlled staff UAT actions are run in the school-owned environment.

## 6. File-Analysis Comparison Rules

`docs/release-candidate/FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md` remains a template.

No technician-reviewed `RL-PILOT-*` staff-pilot submissions were available during this assessment. File-analysis comparison is ready to start, but it has no evidence until staff UAT submissions exist and a technician records manual decisions against ReadyLoop warnings.

## 7. Final Position

`PUBLIC_DEMO`: ready and frozen.  
`SCHOOL_INTERNAL`: config-ready, school-owned staff pilot only.  
Stage 1 staff pilot start: `NO-GO` because school-owned evidence does not exist yet.  
Live students: `NO-GO`.  
Next gate: school-owned staff pilot evidence, not more features.
