# Phase 31 Changes

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Deployment: Apps Script version 124

Final test result: 322 passed, 0 failed

## Scope

Phase 31 completed the role-readiness pass for MakeReady: Learn Before You Submit inside DT Learning Studio. The work preserved the strong Student view and upgraded Teacher, Technician, Admin, Overview, and Ask Coach coverage so the competition demo feels complete across roles.

## Source Changes

- `lib/RoleViews.jsx`
  - Rebuilt Teacher as a polished Teaching Studio with role navigation, Class Pulse, Teaching Studio planner, Submission Signals, Reteach Library, Reflection Evidence, Concepts, Help, and right-rail interventions.
  - Added working teacher actions for review pulse, plan mini-lesson, nudge, preview slides, edit lesson, copy plan, save plan, send-to-class demo confirmation, export list, and Ask Coach prompts.
  - Strengthened Technician actions with Ask Coach issue explanations, copy technician note, guarded send-back/reject actions, and student-friendly issue code wording.

- `lib/Admin.jsx`
  - Added Admin safeguards framing and the AI Safeguards tab.
  - Added demo-safe controls for system health, audit log, spreadsheet/folder references, masked users, privacy statement copy, audit summary export, and Admin Ask Coach.

- `lib/ai.jsx`, `appsscript/AI.gs`, `prompts/ask-sidekick.md`
  - Added deterministic rich answers for DT foundations and learning pathway prompts.
  - Added role-specific teacher, technician, admin, and judge answers.
  - Reinforced boundaries: AI explains, suggests, coaches, and helps reflection; humans keep grading, review, safety, approval, rejection, scheduling, and production decisions.

- `lib/tokens.css`
  - Added role-shell, role-sidebar, role-main, right-rail, modal, table, planner, and responsive layout classes.
  - Fixed the live 1024px Teacher right-rail overflow by stacking right-rail table rows at medium widths.

- `tests/`
  - Added role-completion, AI coverage, button affordance, Overview, and responsive layout regression tests.

## Deployment

- Ran full test suite: 322 passed, 0 failed.
- Synced frontend and CSS to Apps Script fragments.
- Verified generated fragments contain the new Teacher, Admin, AI, and responsive layout strings.
- Pushed Apps Script files.
- Created Apps Script version 124.
- Updated both existing Apps Script deployments to version 124.
- Verified public URL returned HTTP 200.

## Live QA

The deployed Apps Script build was checked with browser automation through the Apps Script iframe.

Viewports checked for Overview and Teacher overflow:

- 1024x768
- 1280x720
- 1366x768
- 1440x900
- 1512x982
- 1600x900
- 1920x1080

Additional live smoke checks passed at 1366x768 for Technician, Admin, Overview, and Ask Coach answering:

`Teach me the DT foundations I should know before a fabrication submission.`

## Remaining Gaps

No live demo blocker remains. Optional future work is staff workflow QA with real school permissions and production data under school governance; the public demo remains sample/demo data only.
