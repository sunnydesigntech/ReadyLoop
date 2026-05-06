# Changelog

All notable ReadyLoop source releases are documented here.

## v0.1.0 - 2026-05-06

Initial clean GitHub source release for the ReadyLoop public-demo and school-pilot preparation codebase.

### Public Demo And Safety

- Keeps `PUBLIC_DEMO` as the public default and sample/session-only boundary.
- Keeps `SCHOOL_INTERNAL` disabled by default and documented as school-owned only.
- Excludes real `.clasp.json`, `.clasprc*`, OAuth tokens, credentials, production Sheet IDs, production Drive IDs, and private student data.
- Adds release safety scanner and release candidate verifier scripts for repeatable publication checks.
- Includes redacted `appsscript/.clasp.example.json` for school-owned setup.

### Product Surface

- Student loop includes Student Home, Study Studio, Pre-Submit Check, Guided Submit, Submissions/status, Revision Clinic, My Progress, Reflect, Help, and Ask Coach.
- Teacher view includes issue trends, reteach planning, formative interpretation, reflection evidence, and safe demo actions.
- Technician view includes queue/detail review, human-controlled transitions, issue-code send-back notes, status history, and demo-safe reference actions.
- Admin view includes public-demo safety, school-internal preflight, diagnostics, dry-run/seed/clear controls, and release/setup guidance.

### AI And File Analysis

- Ask Coach includes role-aware and context-aware support for student, technician, teacher, admin, and reviewer questions.
- AI remains bounded to explanation, preparation, revision, reflection, and note drafting.
- AI does not grade, approve, reject, schedule, fabricate, inspect hidden Drive file contents, or replace staff decisions.
- File analysis is bounded to checklist guidance, metadata/reference checks, safe SVG text/sample heuristics, and limited ASCII STL metadata warnings.
- Technician review remains required for fabrication decisions.

### Visual Assets And Readability

- Replaces active Canva UI asset references with approved local/generated ReadyLoop assets or deterministic SVG variants.
- Adds stable asset-key routing for supplied ReadyLoop dashboard images and display-fit SVG overrides.
- Adds `ZoomableImage` lightbox behavior for detail-heavy instructional visuals.
- Supports mouse/tap, Enter, Space, Escape, close button, backdrop close, caption/alt text, and focus return.
- Fixes lightbox stacking by rendering the modal through a React portal.

### Staff Pilot Package

- Adds staff-pilot runbook, UAT evidence log template, technician decision comparison log, go/no-go checklist, Stage 1 readiness report, and blocker-closure handoff.
- Keeps Stage 1 staff pilot start as `NO-GO` until school IT/admin returns real school-owned setup evidence.
- Keeps UAT and live students blocked until the documented school-owned evidence and policy gates pass.

### Verification

- Local clean-candidate tests: `458 passed, 0 failed`.
- Clean release-candidate safety scan: `PASS`.
- Clean release-candidate verifier: `PASS`.
- Generated Apps Script fragments synced with `npm run sync`.

### Not Included

- No Apps Script deployment is performed by this release.
- No `SCHOOL_INTERNAL` activation is performed by this release.
- No Gmail sending is enabled by this release.
- No real Drive upload, private Drive fetch, production Sheet write, live student data, UAT evidence, or technician decision evidence is included.
