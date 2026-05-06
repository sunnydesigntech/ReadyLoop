# ReadyLoop Pilot Go/No-Go Checklist

Updated: 2026-05-04 HKT  
Source of truth: public deployment `@188`, `456 passed, 0 failed`, `PUBLIC_DEMO` ready, `SCHOOL_INTERNAL` config-ready but blocked until school-owned resources exist

## Decision Rule

ReadyLoop's next gate is school-owned staff pilot evidence, not more features.

Use this checklist to decide whether ReadyLoop can:

1. start a staff pilot;
2. complete a staff pilot;
3. move toward live student readiness.

Any unchecked required item means `NO-GO` for that stage.

## Stage 1: Staff Pilot Start

Required before starting controlled UAT:

| Required item | Status | Evidence | Owner |
| --- | --- | --- | --- |
| School-owned Apps Script exists | GO / NO-GO |  |  |
| Public demo remains separate and unchanged | GO / NO-GO |  |  |
| School-owned Sheet exists | GO / NO-GO |  |  |
| `Jobs` tab exists | GO / NO-GO |  |  |
| `Users` tab exists | GO / NO-GO |  |  |
| `Audit` tab exists | GO / NO-GO |  |  |
| Required `Jobs` headers exist | GO / NO-GO |  |  |
| Required `Users` headers exist | GO / NO-GO |  |  |
| Required `Audit` headers exist | GO / NO-GO |  |  |
| Script Properties configured in school-owned project | GO / NO-GO |  |  |
| `READYLOOP_MODE=SCHOOL_INTERNAL` only in school-owned project | GO / NO-GO |  |  |
| Gmail disabled with `READYLOOP_EMAIL_ENABLED=false` | GO / NO-GO |  |  |
| Drive/reference policy selected | GO / NO-GO |  |  |
| Sample admin user created | GO / NO-GO |  |  |
| Sample teacher user created | GO / NO-GO |  |  |
| Sample technician user created | GO / NO-GO |  |  |
| Sample student user created | GO / NO-GO |  |  |
| Preflight passes or returns no blocking condition | GO / NO-GO |  |  |
| Dry-run rehearsal passes | GO / NO-GO |  |  |
| Planned sample rows all use `RL-PILOT-*` IDs | GO / NO-GO |  |  |
| No real student data in UAT scope | GO / NO-GO |  |  |

Staff pilot start decision:

- Decision: GO / NO-GO
- Decision owner:
- Date/time:
- Blocking items:
- Next safe action:

## Stage 2: Staff Pilot Completion

Required before calling staff pilot complete:

| Required item | Status | Evidence | Owner |
| --- | --- | --- | --- |
| Full workflow completed: `Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect -> Clear` | GO / NO-GO |  |  |
| Admin preflight evidence captured | GO / NO-GO |  |  |
| Admin diagnostics evidence captured | GO / NO-GO |  |  |
| Admin dry-run rehearsal evidence captured | GO / NO-GO |  |  |
| Student Study Studio evidence captured | GO / NO-GO |  |  |
| Student Pre-Submit Check evidence captured | GO / NO-GO |  |  |
| Student Guided Submit evidence captured | GO / NO-GO |  |  |
| Student receipt/status evidence captured | GO / NO-GO |  |  |
| Technician queue review evidence captured | GO / NO-GO |  |  |
| Technician send-back with issue code and note captured | GO / NO-GO |  |  |
| Invalid technician transition guard captured | GO / NO-GO |  |  |
| Student Revision Clinic evidence captured | GO / NO-GO |  |  |
| Student reflection evidence captured | GO / NO-GO |  |  |
| Teacher issue trends evidence captured | GO / NO-GO |  |  |
| Teacher formative interpretation evidence captured | GO / NO-GO |  |  |
| Audit events verified | GO / NO-GO |  |  |
| `RL-PILOT-*` rows safely cleared or retained intentionally | GO / NO-GO |  |  |
| Technician feedback captured | GO / NO-GO |  |  |
| Teacher feedback captured | GO / NO-GO |  |  |
| Student-role usability feedback captured | GO / NO-GO |  |  |
| File-analysis comparison log started | GO / NO-GO |  |  |
| Gmail-disabled confirmation captured | GO / NO-GO |  |  |
| Public-demo boundary confirmation captured | GO / NO-GO |  |  |
| Bugs triaged by severity and owner | GO / NO-GO |  |  |

Staff pilot completion decision:

- Decision: GO / NO-GO
- Decision owner:
- Date/time:
- Blocking issues:
- Accepted risks:
- Next safe action:

## Stage 3: Live Student Readiness

Live students remain blocked until the school completes policy, operations, and staff sign-off.

Required before any live student rollout:

| Required item | Status | Evidence | Owner |
| --- | --- | --- | --- |
| Staff pilot completed with sample users only | GO / NO-GO |  |  |
| Privacy review complete | GO / NO-GO |  |  |
| Retention policy complete | GO / NO-GO |  |  |
| Email notification policy complete | GO / NO-GO |  |  |
| Drive access policy complete | GO / NO-GO |  |  |
| Role/access-control review complete | GO / NO-GO |  |  |
| Support plan complete | GO / NO-GO |  |  |
| Rollback plan complete | GO / NO-GO |  |  |
| Audit review complete | GO / NO-GO |  |  |
| Gmail behavior approved and tested under policy | GO / NO-GO |  |  |
| File/reference handling approved under policy | GO / NO-GO |  |  |
| Staff sign-off complete | GO / NO-GO |  |  |
| Remaining risks accepted by school leadership | GO / NO-GO |  |  |

Live student readiness decision:

- Decision: GO / NO-GO
- Decision owner:
- School leadership sign-off:
- Date/time:
- Remaining risks:
- Rollback contact:

## Automatic No-Go Conditions

Any of these conditions forces `NO-GO`:

- public demo is changed to production behavior;
- `SCHOOL_INTERNAL` is enabled on the public deployment;
- preflight is blocked by config, permission, or safety issue;
- dry-run rehearsal fails;
- Gmail is enabled before first-UAT email policy approval;
- pilot rows include IDs outside `RL-PILOT-*`;
- UAT uses live students;
- required `Jobs`, `Users`, or `Audit` headers are missing;
- audit verification fails;
- clear operation includes non-pilot IDs;
- role scoping exposes records outside the sample test scope;
- AI wording implies grading, approval, rejection, scheduling, fabrication, or hidden file inspection;
- privacy, retention, email, Drive, support, rollback, or staff sign-off is incomplete before live students.

## Final Position

`PUBLIC_DEMO`: ready and frozen.  
`SCHOOL_INTERNAL`: config-ready, school-owned staff pilot only.  
Live students: `NO-GO` until policy and staff sign-off are complete.  
Next gate: school-owned staff pilot evidence, not more features.
