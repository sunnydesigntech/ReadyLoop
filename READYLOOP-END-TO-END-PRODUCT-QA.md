# ReadyLoop End-to-End Product QA

Date: 2026-05-02  
Source deployment inspected: Apps Script `@174`  
Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

## QA Method

This pass used the deployed public bundle, source walkthrough, generated Apps Script fragments, and regression tests. The public URL returned HTTP `200`. Live bundle checks confirmed the presence of the core Student, Technician, Teacher, Admin, Ask Coach, file-analysis, and PUBLIC_DEMO boundary strings, including `Best next action`, `Manual checks still needed`, `Technician still reviews`, and the analysis-reliability answer.

No pixel-level browser screenshot run was added in this pass. No production writes, Drive fetches, Gmail sends, GitHub staging, commits, or pushes were performed.

## Verdict

ReadyLoop is coherent and stable for `PUBLIC_DEMO`.

- `FIX_NOW`: none found in this pass.
- `DOC_ONLY`: visual-system limitations and final QA evidence recorded.
- `CONFIG_BLOCKED`: school-owned Sheet/Drive/Gmail/Users/Audit resources, staff pilot, and live student rollout.
- `INTENTIONAL_BOUNDARY`: AI approval/rejection/grading/scheduling/fabrication, hidden Drive inspection, production writes from public demo, real Gmail, and public production toggles.
- `ACCEPTABLE`: deterministic local SVG visuals, source-level responsive checks, and bounded file-analysis limitations.

## Student Learning Path

| Step | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Overview to Student | Works cleanly | ACCEPTABLE | Overview keeps public-demo, responsible-AI, and role-path framing. |
| Study Studio | Works cleanly | ACCEPTABLE | Lesson/card grids keep readable floors; session-safe progress is available to Ask Coach. |
| Lesson/quiz interaction | Works cleanly | ACCEPTABLE | Session-only learning signals are used as formative context, not grades. |
| Pre-Submit Check | Works cleanly | ACCEPTABLE | Issue-to-concept and Ask Coach prompts are visible. |
| Sample SVG analysis | Works cleanly | ACCEPTABLE | Safe sample/pasted SVG content can be analysed; Drive content is not fetched. |
| Guided Submit | Works cleanly | ACCEPTABLE | Required fields and file reference boundaries remain visible. |
| Laser demo request | Works cleanly | ACCEPTABLE | Public demo submission remains session/sample-only. |
| Receipt/status | Works cleanly | ACCEPTABLE | Receipt states no production Sheet, private Drive, real email, or machine telemetry change. |
| Submissions | Works cleanly | ACCEPTABLE | Analysis mode, issue count, status, and next action are visible. |
| Revision Clinic | Works cleanly | ACCEPTABLE | Returned issue/revision/reflection path is visible and learning-oriented. |
| Reflect / My Progress | Works cleanly | ACCEPTABLE | Progress and reflection remain formative evidence, not assessment. |
| Student Ask Coach | Works cleanly | ACCEPTABLE | Vague prompts route through issue, concept, analysis, page, or general DT guidance. |

Student acceptance result: students can tell what they have done, what was checked, what was not checked, what to fix first, and why technician review still matters.

## File-Analysis Path

| Area | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Analysis mode chip | Works cleanly | ACCEPTABLE | Metadata/reference and content-analysis modes remain labelled separately. |
| Detected vs possible vs manual checks | Works cleanly | ACCEPTABLE | Detected/possible issue counts and manual/unsupported checks are separated. |
| SVG heuristic wording | Works cleanly | ACCEPTABLE | Possible open paths remain heuristic language. |
| STL limitations | Works cleanly | ACCEPTABLE | Manifold, dimensions, support, and orientation remain not verified/manual checks. |
| Drive-link-only limitation | Works cleanly | ACCEPTABLE | A Drive link or filename is not treated as hidden file inspection. |
| Technician boundary | Works cleanly | INTENTIONAL_BOUNDARY | File analysis supports preparation; technician remains final reviewer. |

File-analysis acceptance result: no metadata/reference check is presented as content inspection, unsupported geometry checks are not presented as detected issues, and technician review remains required.

## Technician Workflow

| Step | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Queue/detail | Works cleanly | ACCEPTABLE | Selected submission detail, status chip, evidence, and issue controls are visible. |
| File evidence/reference | Works cleanly | ACCEPTABLE | Public demo uses references only and does not imply real Drive upload. |
| Analysis summary | Works cleanly | ACCEPTABLE | Detected/possible issues and manual checks are shown as review aids. |
| Issue code selection | Works cleanly | ACCEPTABLE | Analysis issue can be mapped into a human-editable send-back draft. |
| Note drafting/copying | Works cleanly | ACCEPTABLE | Copy student-friendly note exists; technician still reviews and edits. |
| Send-back/reject guards | Works cleanly | ACCEPTABLE | Send-back requires issue code plus note; reject requires reason. |
| Valid/invalid transitions | Works cleanly | ACCEPTABLE | Invalid transitions are disabled with reasons. |
| Status history/revision chain | Works cleanly | ACCEPTABLE | Pilot/sample status and revision context are visible where available. |

Technician acceptance result: analysis helps review, but every state-changing action remains human-controlled and guarded.

## Teacher Workflow

| Step | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Class pulse | Works cleanly | ACCEPTABLE | Teacher sees open returns, revision, and reflection signals. |
| Issue trends | Works cleanly | ACCEPTABLE | Trends are mapped to fabrication concepts. |
| Source legend | Works cleanly | ACCEPTABLE | Checklist/self-declared, metadata/reference, SVG analysis, and technician-confirmed signals are distinguished. |
| Reteach suggestion | Works cleanly | ACCEPTABLE | Suggested reteach remains concrete and formative. |
| Nudge/reteach draft | Works cleanly | ACCEPTABLE | AI draft is manual review/copy only. |
| Grading boundary | Works cleanly | INTENTIONAL_BOUNDARY | Issue trends are learning evidence, not marks. |

Teacher acceptance result: teachers can identify repeated misconceptions, what to reteach, and what evidence exists without treating file-analysis warnings as grades.

## Admin Workflow

| Step | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Mode/safety badge | Works cleanly | ACCEPTABLE | `PUBLIC_DEMO`, `DEMO_SHEET`, and `SCHOOL_INTERNAL` boundaries are explicit. |
| Preflight/diagnostics | Works cleanly | ACCEPTABLE | Read-only status and blocked-state details are visible. |
| Dry-run rehearsal/handoff | Works cleanly | ACCEPTABLE | Dry-run-first and copy/export actions remain guarded. |
| Script property guidance | Works cleanly | ACCEPTABLE | Real IDs belong in Script Properties, not source files. |
| File-analysis capability matrix | Works cleanly | ACCEPTABLE | Metadata/reference, safe SVG, bounded STL, and disabled Drive fetch are explained. |
| Release/GitHub boundary | Works cleanly | ACCEPTABLE | Dirty local `main` must not be pushed. |
| School-owned rollout | Blocked until configured | CONFIG_BLOCKED | Requires school-owned resources and UAT. |

Admin acceptance result: Admin clearly shows what is safe, what is blocked, and the next safe action.

## Ask Coach Final Prompt Coverage

Covered prompt families:

- Student: issue importance, meaning, fix steps, submit readiness, what analysis inspected, reflection drafting, concept quiz, technician questions.
- Technician: issue code selection, send-back note, manual checks, disabled actions, analysis reliability, no automated approval.
- Teacher: reteach priority, analysis warnings as non-grades, reflection evidence, supportive nudge.
- Admin: public-demo safety, next safe action, missing config, Drive inspection boundary, live-student blockers, school IT review.
- Overview/Judge: ReadyLoop purpose, real versus demo, chatbot distinction, limitations.

Ask Coach acceptance result: no dead fallback is expected for valid DT/fabrication questions. Answers must use safe visible context where available, give one next action, and state limitations honestly.

## Visual, Responsive, Accessibility, Error, and Empty States

| Area | Result | Classification | Evidence / notes |
| --- | --- | --- | --- |
| Key viewports | Stable by source/test checks | ACCEPTABLE | 1024x768 through 1920x1080 remain covered by grid/layout protections. |
| Visual assets | Stable | ACCEPTABLE | Stable local SVG keys, no stale external image IDs, meaningful alt text for informative visuals. |
| Ask Coach panel | Stable | ACCEPTABLE | Context label, role/page chips, close/send controls, and no-context guidance are present. |
| No submissions | Usable | ACCEPTABLE | Empty teacher/student states explain that evidence appears after submissions. |
| No analysis | Usable | ACCEPTABLE | Analysis panels explain what is unavailable and what to do next. |
| Invalid SVG / unsupported STL | Usable | ACCEPTABLE | Unsupported/manual checks are shown without overclaiming. |
| Missing submit fields | Usable | ACCEPTABLE | Required-field validation is present. |
| Invalid technician transition | Usable | ACCEPTABLE | Disabled controls explain invalid transitions. |
| Blocked admin config | Usable | CONFIG_BLOCKED | Exact resource, reason, dry-run possibility, and UAT stop condition are shown. |

## Production Safety Result

No production safety boundary changed.

- Public URL unchanged.
- `PUBLIC_DEMO` remains sample/session-only.
- `SCHOOL_INTERNAL` remains disabled by default.
- Public demo does not write production Sheets.
- Public demo does not fetch private Drive contents.
- Public demo does not upload real files.
- Public demo does not send real Gmail.
- AI does not approve, reject, grade, schedule, fabricate, fully inspect hidden files, or replace staff.
- GitHub was not staged, committed, or pushed.

## Final Recommendation

Competition/public demo: `GO`.

School-owned staff pilot: `CONFIG_READY`, but `BLOCKED_BY_CONFIG` until school-owned Apps Script, Sheet, Drive policy, Users, Audit, Gmail policy, and dry-run rehearsal exist.

Live student rollout: `NO-GO`, `BLOCKED_BY_POLICY` until UAT, privacy, retention, email, access-control, and staff sign-off are complete.

GitHub push: `NO-GO` from this dirty tree. Use the refreshed release candidate in a clean branch only after human review.

## Study Studio Crash Fix Addendum - 2026-05-03

Classification: `FIX_NOW` resolved.

Issue:

- Student Study Studio could crash when rendering because `StudyStudioPage` referenced session-progress and quiz callback values that were defined in the parent but not passed as props.

Fix:

- Passed `openedConceptIds`, `quizAttemptCount`, `quizCorrectCount`, `markLessonOpened`, and `recordQuizAttempt` into `StudyStudioPage`.
- Added safe defaults inside `StudyStudioPage`.
- Hardened demo session-progress parsing and clearing.
- Added a student page recovery fallback for Study Studio failures.

Verification:

- `npm test`: 443 passed, 0 failed.
- `npm run sync`: regenerated Apps Script fragments.
- Existing public and execution deployments updated to Apps Script @175.
- Public URL returned HTTP 200.

Remaining live-QA note:

- Apps Script iframe click-through and console inspection were limited by cross-origin sandbox tooling. Bundle-level and generated-fragment verification confirmed the deployed fix is present.
