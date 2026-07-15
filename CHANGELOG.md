# Changelog

All notable ReadyLoop source releases are documented here.

## v0.3.0 - 2026-07-15

Presentation-ready public-demo release for ReadyLoop Apps Script `@229`.

### Complete Role Experience

- Brings Student, Teacher, Technician, Admin, Overview, and AI Coach into one coherent ReadyLoop visual system.
- Completes functional, demo-safe actions across student learning, teacher planning, technician review, and administration/governance surfaces.
- Clarifies the responsibility boundary for every role and keeps teacher and technician judgement final.

### Student Learning Loop

- Refines Study Studio, Pre-Submit Check, guided submission, Submissions, Revision Clinic, Concepts, My Progress, Reflect, and Help.
- Improves the Interactive Concept Coach with clearer concept selection, inspect/retry/apply stages, scenario questions, answer feedback, and contextual next steps.
- Adds project-specific previews and improves zoom, containment, borders, and responsive image presentation.

### Teacher, Technician, And Admin

- Completes teacher Class Pulse, Teaching Studio, Submission Signals, Reteach Library, Reflection Evidence, and Concepts workflows.
- Improves technician queue scanning, distinct submission previews, issue-code review, workflow progress, evidence, actions, and audit history.
- Reframes Admin as an authorized school IT/external administrator workspace for deployment health, access, policy, audit, machine registry, and AI safeguards.

### AI Coach

- Expands role-aware, page-aware, submission-aware, and issue-aware deterministic guidance.
- Improves fabrication explanations, revision coaching, reflection support, and student-safe feedback wording.
- Preserves refusal boundaries for grading, approval, rejection, scheduling, hidden-file inspection, and production decisions.
- Keeps the public demo free of live provider keys and real student information.

### Contextual Artwork

- Replaces generic visuals with fabrication-specific artwork for dimension proof, line-colour rules, text-to-curves, support/orientation, and the nameplate prototype.
- Removes obsolete placeholder SVGs for migrated image contexts.
- Synchronizes the local asset registry, manifest, generated Apps Script bundle, and public deployment.

### Verification

- Source and generated-bundle tests: `517 passed, 0 failed`.
- Frontend-to-Apps-Script synchronization: `PASS`.
- Apps Script source push: `PASS`.
- Public deployment: Apps Script `@229`.
- Public embedded JPEG asset verification: `PASS`.

### Safety And Scope

- `PUBLIC_DEMO` remains sample/session-only.
- `SCHOOL_INTERNAL` remains disabled pending school-owned setup and approval.
- No live LLM provider, production Sheet writes, real Gmail sending, private Drive fetch, autonomous grading, or autonomous fabrication approval is enabled.

## v0.2.0 - 2026-05-14

Public-demo refresh for ReadyLoop Apps Script `@190`.

### Public Demo Deployment

- Updates the public demo baseline to Apps Script `@190`.
- Keeps `PUBLIC_DEMO` as the public default and sample/session-only boundary.
- Keeps `SCHOOL_INTERNAL` disabled and config-ready only.
- Keeps UAT and live student use blocked until school-owned evidence and policy gates pass.

### AI Coach v2

- Adds a local deterministic DT concept layer before generic fallback behavior.
- Fixes basic questions such as "what is DT", "what does DT mean", and "what is design technology" so they answer directly with a Design Technology explanation.
- Adds deterministic support for design cycle, prototype, evaluation, materials, vector/raster, open paths, STL/3MF, reflection, revision, and returned-work questions.
- Preserves unsafe-request refusal for approval, grading, hidden file inspection, production-safety, and technician-replacement prompts.
- Adds automated Coach v2 eval coverage and a human review packet.
- Does not add live LLM/OpenAI/API calls, embeddings, training, or fine-tuning.

### Ask Coach Session UX

- Keeps Ask Coach as a continuous role-scoped session instead of opening a new chat for each prompt.
- Avoids auto-sending page-default prompts when the top-bar coach is opened.
- Keeps page, role, selected issue, submission, and safe learning context bounded.

### Visual And Accessibility Refinement

- Adds the reusable `ZoomableImage` lightbox for meaningful instructional images.
- Adds keyboard, close-button, backdrop, Escape, caption/alt-text, and focus-return coverage.
- Removes active Canva UI references and adds static guard coverage.
- Refreshes page-title visuals for My Journey, Submissions, DT Concepts, and Reflect & Improve so artwork fits without cropping important content.
- Updates the Studio Coach robot image so the full icon is visible.
- Aligns page title typography, image columns, cards, and button tone across the student-facing surfaces.

### File Analysis And Workflow Safety

- Keeps file analysis bounded to checklist guidance, metadata/reference checks, safe SVG text/sample heuristics, and partial ASCII STL metadata warnings.
- Keeps Drive content fetch disabled in `PUBLIC_DEMO`.
- Keeps technician review required for fabrication decisions.
- Keeps real Gmail, real Drive upload, and production Sheet writes disabled in the public demo.

### Staff Pilot Evidence Package

- Adds Stage 1 staff-pilot readiness, blocker-closure handoff, go/no-go, UAT evidence, and file-analysis comparison materials.
- Adds sanitized pilot templates for `Jobs`, `Users`, `Audit`, Script Properties, and `RL-PILOT-*` seed rows.
- Keeps Stage 1 staff pilot start as `NO-GO` until school IT/admin returns real school-owned setup evidence.
- Does not populate fake UAT evidence or technician decision evidence.

### Product Documentation

- Updates the full PRD and full system report with current deployment, safety, verification, AI Coach, visual, pilot, and release status.
- Documents release/version changes and the clean release-candidate workflow.
- Keeps publishable docs free of real Apps Script project IDs, private Sheet IDs, Drive IDs, Gmail recipients, credentials, tokens, OAuth files, and `.clasp.json`.

### Verification

- Source tests: `480 passed, 0 failed`.
- Clean release-candidate tests: `480 passed, 0 failed`.
- Clean release-candidate safety scan: `PASS`.
- Clean release-candidate verifier: `PASS`.
- Generated Apps Script fragments synced with `npm run sync`.

### Not Included

- No `SCHOOL_INTERNAL` activation.
- No live LLM/API integration.
- No model training or fine-tuning.
- No real Gmail sending.
- No real Drive upload or private Drive fetch in public demo.
- No production Sheet writes from public demo.
- No live student rollout.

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
