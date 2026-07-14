# ReadyLoop Product Requirements Document

Updated: 2026-05-15 HKT  
Current public deployment: Apps Script `@190`  
Public demo URL: `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`  
Public demo deployment ID: `AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g`  
Current verification baseline: `497 passed, 0 failed`  
Clean release-candidate verification: scanner `PASS`, verifier `PASS`, tests `497 passed, 0 failed`

Note: the public URL above is the intended public Apps Script `/exec` deployment. `SCHOOL_INTERNAL` remains disabled and must not be enabled on the public deployment.

## 1. Product Summary

ReadyLoop is a Design Technology fabrication learning and review support system. It turns fabrication submission problems into a structured learning loop:

`Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect -> Clear`

ReadyLoop helps students learn DT concepts, check their work before machine time, submit with clearer evidence, understand returned issues, revise intelligently, and reflect on improvement. It also helps technicians review consistently, helps teachers see formative misconception trends, and helps admins understand readiness, safety, and pilot gates.

ReadyLoop is intentionally bounded:

- AI explains, coaches, drafts, summarizes, and asks better questions.
- Humans teach, grade, approve, reject, fabricate, handle safety, and decide rollout.
- The public demo uses sample/session data only.
- Real school use requires a separate school-owned Apps Script project and school-owned Google Workspace resources.

## 2. Current Product Position

| Area | Current position |
|---|---|
| `PUBLIC_DEMO` | Ready and publicly accessible at Apps Script `@190`; sample/session-only and safe for demonstration. |
| Visual system | Refined with owner-approved/deterministic image assets, full-fit title visuals, consistent typography, and zoomable meaningful images. |
| AI Coach v2 | Local deterministic concept layer active; answers basic DT questions such as "what is DT"; no live LLM/API/training/fine-tuning. |
| File analysis | Bounded checklist, metadata/reference, SVG text, and partial ASCII STL support; not full geometry certification. |
| `SCHOOL_INTERNAL` | Config-ready only; disabled by default and blocked until school-owned resources exist. |
| Staff pilot Stage 1 | `NO-GO` until school IT/admin returns real setup evidence. |
| UAT | `NO-GO`; may not begin until Stage 1 passes. |
| Live students | `NO-GO`; blocked by UAT, privacy, retention, email, Drive/access, support, rollback, and staff sign-off. |
| Deployment | Public demo `@190` updated; no school production behavior enabled. |

## 3. Problem Statement

Students often submit fabrication files that look correct on screen but fail real workshop review because evidence is incomplete or file-preparation logic is weak. Common causes include:

- missing dimensions or scale evidence;
- unclear material/thickness choices;
- raster artwork used where vector paths are required;
- open paths or disconnected geometry;
- unsupported or mismatched file types;
- weak design intention;
- missing process evidence;
- STL limitations that are not visible from a file name alone;
- misunderstanding between design thinking and machine readiness.

Technicians repeatedly explain the same issues. Teachers need formative evidence about repeated misconceptions, but workshop feedback often stays isolated from learning. Admins need a safe way to move from a public demo to a school-owned internal pilot without exposing real student data or enabling unsafe production behavior.

ReadyLoop connects learning, checking, submission, review, return, revision, reflection, and pilot readiness into one workflow.

## 4. Primary Users

| Persona | Need | ReadyLoop support |
|---|---|---|
| Student | Learn DT concepts, prepare fabrication evidence, revise returned work, and reflect. | Student Home, My Journey, DT Concepts, Study Studio, Pre-Submit Check, Guided Submit, Submissions/status, Revision Clinic, Reflect & Improve, Ask Coach. |
| Technician | Review submissions with clear evidence, consistent issue codes, and human-controlled decisions. | Queue, selected detail view, file evidence panel, analysis summary, issue-code picker, note drafting, guarded state transitions, audit context. |
| Teacher | Identify repeated misconceptions and support formative reteaching. | Class pulse, issue trends, source legend, reteach suggestions, reflection/revision signals, nudge drafts. |
| Admin / School IT | Understand deployment mode, config health, schema readiness, pilot blockers, and safe handoff. | Admin dashboard, preflight, diagnostics, rehearsal, handoff package, Script Properties checklist, pilot setup templates. |
| Reviewer / Judge | Understand what is real, what is demo, and what AI does or does not do. | Overview/public demo surfaces, public-demo boundary copy, release-candidate docs, safety tests. |

## 5. Product Goals

- Improve student DT judgement before machine time.
- Make common fabrication issues understandable through concept-linked feedback.
- Turn technician returns into revision and reflection learning.
- Reduce repeated technician explanation effort without automating review decisions.
- Help teachers see formative patterns from issue trends and reflections.
- Help admins run safe school-owned pilot setup with explicit go/no-go gates.
- Keep public demo safe, sample-only, and transparent.
- Keep AI helpful but bounded.
- Preserve a clean release-candidate workflow for GitHub/public release preparation.

## 6. Non-Goals

ReadyLoop does not:

- replace technician review;
- grade student work;
- approve or reject submissions automatically;
- schedule fabrication;
- fabricate or mark work production-ready;
- inspect hidden/private Drive file contents in `PUBLIC_DEMO`;
- enable `SCHOOL_INTERNAL` from the public deployment;
- write public-demo submissions into production school Sheets;
- send real Gmail from the public demo;
- provide full binary STL, DXF, PDF, slicer, or geometry certification;
- train or fine-tune a model in the current product state.

## 7. Modes And Safety Boundaries

| Mode | Purpose | Status | Safety boundary |
|---|---|---:|---|
| `PUBLIC_DEMO` | Public sample/session demonstration. | READY | Browser-session/demo records only. No production Sheet writes, no real Drive upload, no private Drive fetch, no real Gmail, no private student records. |
| `DEMO_SHEET` | Optional controlled sample/test Sheet mode. | CONFIG_READY | Requires explicit safe config. Sample/test data only. Not the public deployment default. |
| `SCHOOL_INTERNAL` | Separate school-owned staff pilot and future internal deployment. | CONFIG_READY, BLOCKED | Requires school-owned Apps Script project, school-owned Sheet, Drive/reference policy, Gmail policy, Users/Audit setup, staff UAT, privacy/retention approval, support plan, rollback plan, and staff sign-off. |

Protected defaults:

- `PUBLIC_DEMO` is the public default.
- `SCHOOL_INTERNAL` is disabled by default.
- Gmail must remain disabled for first staff UAT.
- Live students remain blocked until school approval is complete.

## 8. Core User Journeys

### Student Journey

1. Open ReadyLoop public demo or school-approved internal deployment.
2. Land on Student Home / My Journey.
3. Learn DT concepts in DT Concepts and Study Studio.
4. Run Pre-Submit Check to inspect likely issues one at a time.
5. Use Guided Submit with file reference/evidence and clear design intention.
6. View receipt/status and storage boundary.
7. If returned, open Revision Clinic.
8. Read issue meaning, fix cause, revise evidence, and reflect.
9. Use Ask Coach for page-aware, concept-aware, issue-aware, and submission-aware help.

### Technician Journey

1. Open Technician queue.
2. Select a submission.
3. Review material, dimensions, design intention, file reference, analysis summary, revision chain, and status history.
4. Select issue codes and write or copy a student-friendly note.
5. Use guarded human actions: send back, reject, approve, queue, mark in production, complete.
6. Rely on state-transition guards so invalid moves are disabled with reasons.
7. Use Ask Coach for wording or manual-check explanations only.

### Teacher Journey

1. Open Teacher dashboard.
2. Review class pulse, repeated issue trends, and source legend.
3. Identify likely reteach topics.
4. Check returned submissions, revision chains, and reflections.
5. Use nudge/reteach drafts as manually reviewed formative support.
6. Treat signals as formative evidence, not grades.

### Admin / School IT Journey

1. Open Admin dashboard.
2. Confirm active mode and public-demo boundary.
3. Run preflight/diagnostics.
4. Review Sheet, Users, Audit, Drive, Gmail, pilot data, and safety blockers.
5. Use handoff docs/templates for school-owned setup.
6. Keep public deployment in `PUBLIC_DEMO`.
7. Only run real staff pilot actions in a separate school-owned project after Stage 1 evidence passes.

## 9. Feature Requirements And Status

### Student Learning And Workflow

| Requirement | Priority | Status |
|---|---:|---|
| Student dashboard as public homepage | P0 | DONE |
| My Journey learning path | P0 | DONE |
| DT Concepts browser | P0 | DONE |
| Study Studio lessons, common mistakes, quick checks | P0 | DONE |
| Pre-Submit Check with one issue at a time | P0 | DONE |
| Guided Submit with safe public-demo receipt | P0 | DONE |
| Submissions/status page | P0 | DONE |
| Revision Clinic for returned work | P0 | DONE |
| Reflect & Improve / My Progress | P1 | DONE |
| Continuous Ask Coach session rather than one-off chats | P0 | DONE |
| Durable school-backed persistence | P1 | CONFIG_READY, SCHOOL_RESOURCE_BLOCKED |

### AI Coach v2

| Requirement | Priority | Status |
|---|---:|---|
| Basic DT identity answers such as "what is DT" | P0 | DONE |
| Local deterministic DT concept layer | P0 | DONE |
| Design cycle, prototype, evaluation, materials, vector/raster, open paths, STL/3MF, reflection routes | P0 | DONE |
| Unsafe request refusal: approval, grading, hidden file inspection, production safety, technician replacement | P0 | DONE |
| Page/role/context-aware prompt chips | P0 | DONE |
| Continuous chat record in current UI session | P0 | DONE |
| Server-side Apps Script guard mirrors deterministic answers | P0 | DONE |
| Live LLM/OpenAI/API calls | P2 | NOT_ADDED |
| Embeddings/RAG corpus bridge | P2 | FUTURE |
| Model training/fine-tuning | P3 | FUTURE_ONLY_AFTER_REVIEWED_DATASET_AND_APPROVAL |

### File Analysis

| Requirement | Priority | Status |
|---|---:|---|
| Checklist guidance vs metadata/reference vs content-analysis separation | P0 | DONE |
| Metadata/reference check for file name, URL, extension, material, dimensions, intention | P0 | DONE |
| Google Drive URL ID extraction without content fetch in public demo | P0 | DONE |
| SVG text/sample content analysis | P0 | DONE, BOUNDED |
| ASCII STL partial metadata/facet-count analysis | P1 | DONE, PARTIAL |
| Student and technician explanations | P0 | DONE |
| File-analysis comparison log for staff pilot evidence | P1 | TEMPLATE_READY, NO_REAL_EVIDENCE_YET |
| Binary STL, DXF, PDF geometry parsing | P2 | FUTURE |
| School-approved Drive content retrieval | P2 | FUTURE_POLICY_BLOCKED |

### Technician Workflow

| Requirement | Priority | Status |
|---|---:|---|
| Queue and selected detail view | P0 | DONE |
| File evidence/reference panel | P0 | DONE |
| Analysis summary and manual checks | P0 | DONE |
| Issue-code selection | P0 | DONE |
| Student-friendly note drafting | P0 | DONE |
| Send-back requires issue code and note | P0 | DONE |
| Reject requires reason | P0 | DONE |
| State transition guards | P0 | DONE |
| Status history and revision context | P1 | DONE / CONFIG_READY for durable audit |

### Teacher Workflow

| Requirement | Priority | Status |
|---|---:|---|
| Class pulse | P0 | DONE |
| Issue trend view | P0 | DONE |
| Source legend for checklist, metadata/reference, SVG content, technician-confirmed | P0 | DONE |
| Revision/reflection signals | P0 | DONE |
| Suggested reteach concepts | P0 | DONE |
| Manual nudge draft | P1 | DONE |
| Gradebook integration | P3 | NON_GOAL unless separately approved |

### Admin / School IT

| Requirement | Priority | Status |
|---|---:|---|
| Mode badge and public-demo boundary | P0 | DONE |
| Preflight and diagnostics | P0 | DONE |
| Staff-pilot dry-run/rehearsal helpers | P0 | DONE |
| Seed/clear `RL-PILOT-*` rows with guards | P0 | DONE, SCHOOL_RESOURCE_BLOCKED |
| Handoff package | P0 | DONE |
| UAT evidence log template | P0 | DONE |
| File-analysis vs technician decision log | P0 | DONE as template |
| Go/no-go checklist | P0 | DONE |
| Stage 1 readiness report | P0 | DONE, NO-GO |
| Public UI production toggle | P0 | INTENTIONALLY_NOT_AUTOMATED |

### Visual And UX System

| Requirement | Priority | Status |
|---|---:|---|
| Consistent typography and page-title scale | P0 | DONE |
| Consistent page-title image column sizing | P0 | DONE |
| Full-fit page title images for My Journey, Submissions, DT Concepts, Reflect & Improve | P0 | DONE |
| Robot coach icon shows full body in Studio Coach card | P0 | DONE |
| ZoomableImage lightbox for meaningful images | P0 | DONE |
| No active Canva UI asset references | P0 | DONE / TESTED |
| Alt text and captions for meaningful images | P0 | DONE |
| Small-card images do not rely on tiny embedded text | P0 | DONE |
| Owner-approved/deterministic local assets only | P0 | DONE / HUMAN_ASSET_REVIEW_RECOMMENDED |

## 10. Data Model Requirements

ReadyLoop data is separated by mode:

- `PUBLIC_DEMO`: browser/session demo records and sample IDs only.
- `DEMO_SHEET`: optional sample/test Sheet mode with explicit config.
- `SCHOOL_INTERNAL`: school-owned Sheet-backed workflow after approval.

Core entities:

- Job / submission
- Issue code
- File analysis result
- Student reflection
- Audit event
- User / role
- Preflight status
- Pilot diagnostics
- Handoff package
- UAT evidence record

Required school-owned Sheet tabs:

- `Jobs`
- `Users`
- `Audit`

Pilot constraints:

- Sample users only during first staff pilot.
- Pilot rows must use `RL-PILOT-*` IDs.
- No real student data during Stage 1 or first staff UAT.
- Gmail disabled for first UAT.

## 11. FileAnalysisResult Contract

ReadyLoop file analysis must remain bounded and honest. Results should include:

- analysis ID;
- submission ID;
- data mode;
- analysis mode: checklist, metadata/reference, SVG content, or ASCII STL partial;
- process type;
- file name / URL / reference;
- access status;
- supported status;
- confidence;
- detected issues;
- warnings;
- unsupported checks;
- next actions;
- student explanation;
- technician summary;
- AI boundary statement;
- raw metadata where safe.

Every issue should include:

- issue code;
- severity;
- evidence;
- why it matters;
- suggested fix;
- related concept;
- `technicianReviewRequired: true`.

The system must not claim:

- hidden Drive content inspection in public demo;
- full geometry certification;
- final fabrication safety;
- approval, rejection, or grading.

## 12. Responsible AI Requirements

Ask Coach must:

- answer valid DT/fabrication questions directly;
- explain concepts in student-friendly language;
- use current page, role, issue, submission, and visible analysis context where available;
- distinguish detected, possible, unsupported, metadata-only, and not-inspected states;
- give one safe next action;
- keep humans in control;
- state limitations honestly;
- refuse or redirect unsafe authority requests.

Ask Coach must not:

- grade;
- approve;
- reject;
- schedule;
- fabricate;
- inspect hidden/private files;
- replace teachers or technicians;
- expose private emails or student records;
- make production-safety claims.

Current AI status:

- Local deterministic answer layer: DONE.
- Live LLM/API: NOT ADDED.
- Embeddings: NOT ADDED.
- Training/fine-tuning: NOT ADDED.
- Future LLM/RAG/fine-tuning: requires reviewed corpus, guardrails, policy approval, evaluation, and human sign-off.

## 13. Visual And Accessibility Requirements

- Use one consistent typography system across pages.
- Keep page titles aligned in scale, spacing, and tone.
- Use full-fit images where important content must be seen.
- Do not rely on tiny embedded image text as critical instruction.
- Preserve stable asset keys where possible.
- Provide meaningful alt text for informative images.
- Hide decorative images from screen readers where appropriate.
- Provide visible "View larger" affordance for meaningful/detail-heavy images.
- Support click/tap, Enter/Space activation, Escape close, close button, backdrop close, and focus return in image lightbox behavior.
- Keep mobile-ish and laptop layouts readable.

## 14. Acceptance Criteria

ReadyLoop public demo is acceptable when:

- public `/exec` URL opens the demo;
- Student Home or Overview paths are usable;
- core student flow is accessible: learn, check, submit, review status, revise, reflect, ask Coach;
- Technician, Teacher, Admin, and Overview roles remain demonstrable;
- AI Coach answers basic DT questions correctly;
- unsafe AI requests remain refused;
- file analysis is bounded and clearly labelled;
- meaningful images are readable and zoomable where useful;
- no active Canva UI references remain;
- `PUBLIC_DEMO` remains sample/session-only;
- `SCHOOL_INTERNAL` remains disabled;
- tests pass.

## 15. Success Metrics

Public-demo success:

- zero unsafe public writes;
- zero real Gmail sends;
- zero real Drive uploads;
- zero private student data exposure;
- zero unsafe AI authority claims;
- all regression tests passing;
- public demo remains understandable to a reviewer without private setup.

Staff-pilot success:

- school-owned Apps Script and Sheet exist;
- `Jobs`, `Users`, and `Audit` tabs and headers verified;
- Script Properties safely configured with secrets outside repo docs;
- Gmail disabled;
- preflight passes;
- dry-run rehearsal passes;
- sample users and `RL-PILOT-*` rows only;
- UAT evidence captured;
- technician/teacher/student-role feedback captured;
- audit trail verified;
- pilot rows safely cleared or intentionally retained.

Learning success:

- students can explain the issue, why it matters, what evidence to check, and one next action;
- technician notes become more consistent and student-friendly;
- teachers can identify repeated misconceptions;
- reflections connect returned work to future improvement.

## 16. Release And Version Notes

Current public version:

- `@190`: public demo visual image fit fix, full page-title artwork, synced Apps Script fragments.

Recent confirmed milestones:

- `@188`: public demo baseline, Student dashboard as public homepage.
- `@189`: test deployment for continuous Ask Coach chat.
- `@190`: public deployment updated after visual image-fit QA.

Current test baseline:

- source tests: `497 passed, 0 failed`;
- clean release-candidate tests: `497 passed, 0 failed`;
- clean release-candidate scanner: `PASS`;
- clean release-candidate verifier: `PASS`.

## 17. Future Plan

### Phase 1: Public Demo Stabilization

Status: complete, with ongoing concrete UX fixes only.

- Keep public demo safe.
- Keep `PUBLIC_DEMO` sample/session-only.
- Fix only reproducible visual, accessibility, or demo-flow bugs.

### Phase 2: Human Review And Deployment Prep

Status: current public demo deployed at `@190`; future changes require explicit review.

- Human review visual/AI behavior.
- Refresh clean release candidate.
- Run sync, tests, scanner, verifier.
- Prepare deployment checklist.
- Deploy only with explicit instruction.

### Phase 3: School-Owned Staff Pilot

Status: `NO-GO` until external evidence exists.

Required:

- separate school-owned Apps Script project;
- school-owned Sheet;
- `Jobs`, `Users`, `Audit` tabs;
- required headers;
- Script Properties configured in school-owned project only;
- `READYLOOP_MODE=SCHOOL_INTERNAL` only in school-owned project;
- `READYLOOP_EMAIL_ENABLED=false`;
- Drive/reference policy selected;
- sample admin, teacher, technician, and student users;
- preflight verdict;
- dry-run rehearsal verdict;
- planned `RL-PILOT-*` IDs;
- no real student data confirmation;
- evidence storage location and setup owner.

### Phase 4: Staff UAT

Blocked until Stage 1 becomes `GO`.

- Use sample users only.
- Use `RL-PILOT-*` rows only.
- Populate UAT evidence log with real proof only.
- Populate file-analysis comparison log only after technician review of real pilot submissions.

### Phase 5: Live Student Readiness

Blocked by policy and evidence.

Required:

- privacy review;
- retention policy;
- email notification policy;
- Drive/access policy;
- support plan;
- rollback plan;
- staff sign-off;
- remaining risks accepted by school leadership.

### Phase 6: AI Coach v3 / RAG / LLM

Future only.

- Build reviewed DT corpus bridge.
- Add structured answer contract.
- Add retrieval composer.
- Add staff-only QA.
- Consider optional LLM only after policy approval.
- Consider fine-tuning only after reviewed dataset, red-team examples, teacher/technician acceptance, and safety approval.

### Phase 7: Advanced File Analysis

Future only.

- binary STL parser;
- DXF/PDF parser;
- geometry/slicer service;
- school-approved Drive content retrieval;
- technician-confirmed improvement loop.

## 18. Open Risks

- School-owned setup evidence has not been returned; Stage 1 remains `NO-GO`.
- Live student rollout is blocked.
- Asset licensing/style should receive human review before broader publication.
- File analysis remains bounded and must not be marketed as full machine-readiness certification.
- Root working tree contains many changes and known release-check blockers; do not publish dirty local `main` directly.
- Public deployment uses Apps Script hosting and Google account/browser behavior may differ by viewer environment.
- `@google/clasp` local engine warnings may appear on older Node versions.
- npm audit warnings may require separate human triage.

## 19. Final Product Position

ReadyLoop is a working public-demo product and a config-ready school-owned pilot candidate.

It is not live-student production software yet.

Correct next gates:

1. For public demo polish: human review and explicit deployment decisions.
2. For school pilot: school IT/admin must return Stage 1 setup evidence.
3. For AI expansion: reviewed corpus/evals/guardrails must come before LLM, training, replay, or promotion.
