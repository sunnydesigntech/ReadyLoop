# ReadyLoop Stage 1 Blocker Closure Handoff

Updated: 2026-05-04 HKT  
Audience: school IT/admin and staff pilot owner  
Purpose: close Stage 1 blockers with school-owned setup evidence

## 1. Current Decision

Stage 1 Staff Pilot Start Decision: NO-GO  
Reason: school-owned resource and preflight/dry-run evidence is not yet available.  
UAT may begin: NO  
Live students: NO-GO

The public demo remains ready and frozen in `PUBLIC_DEMO`. Do not enable `SCHOOL_INTERNAL`, Gmail, Drive upload, private Drive fetch, or school Sheet writes on the public deployment.

## 2. Who Must Act Next

The repository/agent cannot satisfy these blockers without school-owned resources. The next actions belong to external school owners.

| Owner | Responsibility |
| --- | --- |
| School IT/Admin | Create school-owned Apps Script, Sheet, tabs, headers, Script Properties, sample users, preflight, dry-run rehearsal, and safe evidence package. |
| Staff pilot coordinator | Coordinate tester accounts, evidence storage, schedule, and handoff back to the ReadyLoop pilot owner. |
| Technician tester | Review sample `RL-PILOT-*` submissions after Stage 1 becomes `GO`; do not record technician decisions before real UAT. |
| Teacher tester | Review teacher formative views after Stage 1 becomes `GO`; do not use real classes or live student data. |
| Student-role tester | Test the student path with sample account only after Stage 1 becomes `GO`. |
| Privacy/policy owner | Confirm no real student data, first-UAT Gmail-disabled policy, Drive/reference policy, retention expectations, support, rollback, and live-student blockers. |

## 3. School IT/Admin Setup Sequence

1. Create a separate school-owned Apps Script project.
2. Copy reviewed release-candidate files into the school-owned project.
3. Create a school-owned Google Sheet.
4. Add `Jobs`, `Users`, and `Audit` tabs.
5. Paste headers from the sanitized templates.
6. Add sample users only.
7. Set Script Properties in the school-owned Apps Script project only.
8. Confirm `READYLOOP_MODE=SCHOOL_INTERNAL`.
9. Confirm `READYLOOP_EMAIL_ENABLED=false`.
10. Choose first-UAT Drive/reference policy.
11. Run preflight.
12. Run dry-run rehearsal.
13. Record evidence.
14. Return evidence to the ReadyLoop pilot owner.
15. Do not seed real sample rows until preflight and dry-run are safe.

## 4. Evidence Request Checklist

Return safe evidence only. Do not paste real Apps Script IDs, Sheet IDs, Drive IDs, Gmail recipients, OAuth files, tokens, `.clasp.json`, credentials, or private student data into repository docs.

| Stage 1 blocker | Safe evidence requested |
| --- | --- |
| School-owned Apps Script missing | Apps Script project name and ownership confirmation. Do not include secret IDs unless school policy allows. |
| School-owned Sheet missing | Sheet name and ownership confirmation. Do not publish Sheet ID in docs. |
| `Jobs`, `Users`, `Audit` tabs missing | Confirmation that all three tabs exist. |
| Header evidence missing | Header check result for `Jobs`, `Users`, and `Audit`; include missing/duplicate/blank-header findings if any. |
| Script Properties evidence missing | Checklist result with real IDs redacted; confirm required properties exist in the school-owned project only. |
| `READYLOOP_MODE` boundary missing | Confirmation that `READYLOOP_MODE=SCHOOL_INTERNAL` is set only in the school-owned project and not on the public deployment. |
| Gmail-disabled evidence missing | Confirmation that `READYLOOP_EMAIL_ENABLED=false`; include preflight Gmail status. |
| Drive/reference policy missing | First-UAT policy: `reference-only`, `managed school folder`, or `not decided`. Managed folder needs permission evidence before UAT. |
| Sample users missing | Role summary for sample admin, teacher, technician, and student accounts; use sample/test accounts only. |
| Preflight missing | Preflight verdict and next safe action. |
| Dry-run rehearsal missing | Dry-run rehearsal verdict and next safe action. |
| Planned seed IDs missing | Planned `RL-PILOT-*` IDs from dry-run only. Every pilot ID must start with `RL-PILOT-`. |
| No-real-student-data proof missing | Confirmation that no live student data is present in the UAT scope, Sheet rows, sample users, evidence storage, or seed plan. |

## 5. Sanitized Template Usage

Templates live in `docs/release-candidate/pilot-templates/`.

| Template | Use | Rules |
| --- | --- | --- |
| `Jobs.headers.csv` | Paste into the `Jobs` tab header row. | Use for headers only. It includes the current ReadyLoop `Jobs` schema, including `file_analysis_json`. |
| `Users.sample.csv` | Create sample/test accounts. | Use sample/test accounts only: `admin@demo.school`, `teacher@demo.school`, `technician@demo.school`, `student@demo.school`. Replace only with approved staff test accounts, not live students. |
| `Audit.headers.csv` | Paste into the `Audit` tab header row. | Use for headers only. |
| `ScriptProperties.sample.md` | Checklist for Apps Script Script Properties. | Do not put real IDs or secrets in repository docs. Set real values only in the school-owned Apps Script project. |
| `RL-PILOT-seed-sample.csv` | Reference for sample pilot row shape. | Use only after preflight and dry-run are safe. Every pilot ID must begin with `RL-PILOT-`. |

First UAT must keep `READYLOOP_EMAIL_ENABLED=false`.

## 6. Stage 1 Evidence Return Form

School-owned Apps Script project name:  
School-owned Sheet name:  
Jobs tab present: yes/no  
Users tab present: yes/no  
Audit tab present: yes/no  
Jobs headers verified: yes/no  
Users headers verified: yes/no  
Audit headers verified: yes/no  
READYLOOP_MODE=SCHOOL_INTERNAL in school-owned project only: yes/no  
READYLOOP_EMAIL_ENABLED=false: yes/no  
Drive/reference policy: reference-only / managed school folder / not decided  
Sample admin user created: yes/no  
Sample teacher user created: yes/no  
Sample technician user created: yes/no  
Sample student user created: yes/no  
Preflight verdict:  
Dry-run rehearsal verdict:  
Planned RL-PILOT-* IDs:  
No real student data confirmed: yes/no  
Evidence storage location:  
Setup owner:  
Date/time:  
Remaining blockers:

## 7. Automatic Stop Conditions

Any item below keeps Stage 1 as `NO-GO`:

- Gmail enabled before policy approval.
- `SCHOOL_INTERNAL` enabled on the public deployment.
- Any real student data used.
- Missing `Jobs`, `Users`, or `Audit` headers.
- Preflight blocked.
- Dry-run failed.
- Any planned pilot ID not starting with `RL-PILOT-`.
- Any unclear ownership of Apps Script, Sheet, Drive, or evidence storage.
- Public demo changed to production behavior.

## 8. What Happens After Evidence Is Returned

Re-run `PILOT-STAGE-1-READINESS-REPORT.md` using the returned evidence. Only then decide whether Stage 1 Staff Pilot Start becomes `GO`.

If Stage 1 becomes `GO`, begin staff UAT with sample users only and populate `UAT-EVIDENCE-LOG.md` with real evidence.

Do not start UAT now. Do not populate `FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md` until technician review of real `RL-PILOT-*` staff-pilot submissions exists.

## Final Position

`PUBLIC_DEMO`: ready and frozen.  
`SCHOOL_INTERNAL`: config-ready, school-owned staff pilot only.  
Stage 1 staff pilot start: `NO-GO` until school-owned evidence is returned.  
UAT: `NO-GO` until Stage 1 evidence passes.  
Live students: `NO-GO`.  
Next gate: school IT/admin provides school-owned setup evidence.
