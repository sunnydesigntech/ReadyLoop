# ReadyLoop Product Requirements Document

Updated: 2026-05-04 HKT  
Current public deployment: Apps Script `@188`  
Public demo URL: `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`  
Current verification baseline: `456 passed, 0 failed`

## 1. Product Summary

ReadyLoop is an IB Design Technology fabrication learning and workflow support system. It turns fabrication submission feedback into a structured learning loop:

`Learn -> Check -> Submit -> Revise -> Reflect`

The system sits on top of a Google Workspace / Apps Script dashboard model for DT fabrication requests. It supports students, technicians, teachers, and admins while keeping AI bounded: AI explains, coaches, drafts, and summarizes; humans remain responsible for teaching, review, safety, approval, rejection, production, and grading.

## 2. Problem Statement

Students often submit laser-cutting or 3D-printing files that look correct on screen but fail in workshop review because of missing dimensions, raster images, open paths, line-colour rules, scale ambiguity, unsupported file references, STL uncertainty, or weak design intention.

Technicians repeatedly explain the same file-preparation issues. Teachers need formative evidence about what students misunderstand, but issue-code patterns are often trapped inside workshop feedback. Admins need a safe way to move from public demo to school-owned internal pilot without exposing real student data or enabling unsafe production actions.

ReadyLoop addresses this by connecting student learning content, pre-submit checks, bounded file analysis, submission receipts, technician review, teacher monitoring, admin readiness, and Ask Coach into one coherent workflow.

## 3. Primary Users

| Persona | Need | ReadyLoop Role |
|---|---|---|
| Student | Understand what to learn, check, fix, submit, revise, and reflect on. | Student dashboard, Study Studio, Pre-Submit, Submit, Revision Clinic, Ask Coach. |
| Technician | Review submissions operationally, explain issues clearly, and keep human control of decisions. | Queue, detail view, issue codes, note drafting, valid transitions, status history. |
| Teacher | See repeated misconceptions and support formative reteaching without turning workshop issues into grades. | Class pulse, issue trends, reteach concepts, reflection/revision monitoring, nudge drafts. |
| Admin / School IT | Understand mode, config, safety, preflight, pilot readiness, and deployment boundaries. | Admin operations, preflight, diagnostics, rehearsal, handoff package, script-property guidance. |
| Reviewer / Judge | Understand what is real, what is demo, and what AI does or does not do. | Overview role remains available, public demo safety copy, release candidate docs. |

## 4. Product Goals

- Help students build DT judgement before machine time starts.
- Make common fabrication issues understandable through issue-to-concept learning.
- Make submission feedback reusable as revision and reflection evidence.
- Help technicians give consistent, student-friendly feedback without automating decisions.
- Help teachers identify formative reteach priorities from issue trends and reflection signals.
- Help admins run preflight, diagnostics, dry-run rehearsal, and school-owned pilot setup safely.
- Preserve strict public-demo safety: no real student data, no production Sheet writes, no real Drive upload, and no real Gmail send.
- Preserve responsible AI boundaries: no grading, approval, rejection, scheduling, fabrication, hidden file inspection, or staff replacement.

## 5. Non-Goals

- ReadyLoop does not replace technician review.
- ReadyLoop does not grade student work.
- ReadyLoop does not approve, reject, schedule, fabricate, or mark production-ready.
- ReadyLoop does not inspect hidden/private Drive file contents in `PUBLIC_DEMO`.
- ReadyLoop does not enable `SCHOOL_INTERNAL` from the public UI.
- ReadyLoop does not store public-demo submissions in production school Sheets.
- ReadyLoop does not send real emails from `PUBLIC_DEMO`.

## 6. Modes And Safety Boundaries

| Mode | Purpose | Status | Data / Safety Boundary |
|---|---|---:|---|
| `PUBLIC_DEMO` | Public sample/session demonstration. | READY | Browser-session/demo data only. No production Sheet writes, no real Drive upload, no real Gmail, no private student records. |
| `DEMO_SHEET` | Optional controlled test Sheet mode. | CONFIG_READY | Requires explicit safe config. Still sample/test data only. |
| `SCHOOL_INTERNAL` | School-owned pilot / future internal deployment. | CONFIG_READY | Disabled by default. Requires school-owned Apps Script, Sheet, Drive/Gmail policy, Users/Audit setup, staff UAT, privacy/retention approval. |

## 7. Core User Journeys

### Student Journey

1. Student lands on the Student dashboard.
2. Student sees one clear next action.
3. Student studies a concept in Study Studio.
4. Student runs a Pre-Submit Check.
5. Student submits a safe demo request or school-configured request.
6. Student receives a receipt that clearly states what was saved and what was not.
7. If returned, student opens Revision Clinic.
8. Student understands issue codes, fixes the file cause, saves a reflection, and resubmits where supported.
9. Ask Coach answers page-aware, issue-aware, concept-aware, and analysis-aware questions.

### Technician Journey

1. Technician opens queue.
2. Technician selects a submission.
3. Technician reviews file reference, material, dimensions, design intention, analysis summary, revision chain, and status history.
4. Technician selects issue codes and drafts/copies a student-friendly note.
5. Technician performs guarded human-controlled actions: send back, reject, approve, queue, mark in production, complete.
6. Invalid transitions are disabled with reasons.
7. Ask Coach can draft wording or explain manual checks, but never acts.

### Teacher Journey

1. Teacher opens class monitoring.
2. Teacher reviews issue trends and source legend.
3. Teacher checks returned submissions, revision chains, and reflection signals.
4. Teacher reviews suggested reteach concept and optional nudge draft.
5. Teacher uses the signals as formative evidence, not grades.

### Admin Journey

1. Admin views current mode and public-demo boundary.
2. Admin runs or copies preflight/diagnostic status.
3. Admin reviews Sheet/Drive/Gmail/Users/Audit readiness.
4. Admin runs dry-run rehearsal only where safe.
5. Admin copies handoff, preflight, rehearsal, UAT, and school-owned setup guidance.
6. Admin keeps `SCHOOL_INTERNAL` disabled on public demo and prepares a separate school-owned deployment.

## 8. Feature Requirements And Current Status

### Student Features

| Requirement | Priority | Status |
|---|---:|---:|
| Student dashboard as public homepage | P0 | DONE in `@188` |
| Remove returned J-2043 banner from Student Home | P0 | DONE in `@188` |
| Persistent next-action banner on student pages | P0 | DONE |
| Study Studio with lesson opens and quiz attempts | P0 | DONE |
| Pre-Submit Check with issue-to-concept mapping | P0 | DONE |
| Guided Submit with safe public-demo receipt | P0 | DONE |
| Submissions list with status and analysis summary | P0 | DONE |
| Revision Clinic with returned issue, fix path, and reflection prompt | P0 | DONE |
| Reflect / My Progress as formative evidence | P1 | DONE |
| School-backed submission/reflection persistence | P1 | CONFIG_READY |

### File Analysis Features

| Requirement | Priority | Status |
|---|---:|---:|
| Distinguish checklist guidance, metadata/reference check, and content analysis | P0 | DONE |
| Metadata/reference analysis for file name, URL, extension, material, dimensions, intention | P0 | DONE |
| Google Drive URL ID extraction without fetching content in public demo | P0 | DONE |
| Safe SVG content analysis from pasted/sample SVG text | P0 | DONE / BOUNDED |
| ASCII STL metadata/facet-count analysis | P1 | PARTIAL |
| Binary STL, DXF, PDF geometry parsing | P2 | FUTURE |
| School-approved Drive content retrieval | P2 | FUTURE / POLICY_BLOCKED |

### Ask Coach Features

| Requirement | Priority | Status |
|---|---:|---:|
| Context-aware fallback for vague student questions | P0 | DONE |
| Issue/concept/file-analysis/page/submission routing | P0 | DONE |
| Student, Technician, Teacher, Admin, Overview question bank | P0 | DONE |
| UI context label and role-aware prompt chips | P0 | DONE |
| Server-side Apps Script AI guard mirrors bounded answers | P0 | DONE |
| No unsafe AI claims | P0 | DONE / TESTED |

### Technician Features

| Requirement | Priority | Status |
|---|---:|---:|
| Queue and selected submission detail | P0 | DONE |
| File reference/evidence panel | P0 | DONE |
| Analysis summary and manual checks | P0 | DONE |
| Issue-code selection and note drafting | P0 | DONE |
| Send-back requires issue code plus note | P0 | DONE |
| Reject requires reason | P0 | DONE |
| Valid/invalid transition display | P0 | DONE |
| Status history and revision chain context | P1 | DONE / CONFIG_READY for durable audit |

### Teacher Features

| Requirement | Priority | Status |
|---|---:|---:|
| Class pulse and issue trends | P0 | DONE |
| Source legend: checklist, metadata, SVG analysis, technician-confirmed | P0 | DONE |
| Returned/revision/reflection counters | P0 | DONE |
| Suggested reteach concept | P0 | DONE |
| AI nudge draft for manual review | P1 | DONE |
| Gradebook integration | P3 | NON-GOAL / FUTURE ONLY IF POLICY APPROVED |

### Admin Features

| Requirement | Priority | Status |
|---|---:|---:|
| Mode badge and public-demo boundary | P0 | DONE |
| Preflight and pilot diagnostics | P0 | DONE |
| Dry-run setup, seed, clear, rehearsal | P0 | DONE |
| Staff-pilot handoff package | P0 | DONE |
| School-owned deployment guidance | P0 | DONE |
| Script Properties checklist | P0 | DONE |
| File-analysis capability matrix | P0 | DONE |
| Production toggle from public UI | P0 | INTENTIONALLY_NOT_AUTOMATED |

## 9. Data Model Requirements

ReadyLoop uses demo/session data in `PUBLIC_DEMO`, and is config-ready for Sheet-backed persistence in school-owned modes.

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

Important schema requirements:

- Submission / Jobs sheet must include required workflow, issue, reflection, and file-analysis columns.
- Audit sheet must include event, actor, timestamp, before/after, and context headers.
- Users sheet must include role, active flag, year/class where required, and must be masked in public UI.
- Sample pilot rows must use `RL-PILOT-*`.
- Public demo rows must remain browser-session/demo-only unless explicitly configured as safe demo/test Sheet mode.

## 10. FileAnalysisResult Contract

The system must return bounded file-analysis results with:

- analysis ID
- submission ID
- mode: `CHECKLIST_GUIDANCE`, `METADATA_OR_REFERENCE_CHECK`, or `CONTENT_ANALYSIS`
- file name / URL / type
- process: laser, 3D print, or unknown
- access status
- supported status
- confidence
- detected issues
- warnings
- unsupported checks
- next actions
- student explanation
- technician summary
- AI boundary message
- raw metadata
- data mode

Every issue must include:

- issue code
- severity
- evidence
- why it matters
- suggested fix
- related concept
- `technicianReviewRequired: true`

## 11. Responsible AI Requirements

Ask Coach must:

- Answer valid DT/fabrication questions directly.
- Use safe visible context when available.
- Distinguish detected, possible, unsupported, metadata-only, and not-inspected states.
- Give one next action.
- Keep humans in control.
- State limitations honestly.

Ask Coach must not:

- Grade.
- Approve.
- Reject.
- Schedule.
- Fabricate.
- Claim hidden Drive/file inspection.
- Replace staff.
- Expose private emails or private student records.

## 12. Visual And UX Requirements

- Student Home is the public homepage and should feel like the core product entry point.
- Hero imagery should show full important scenes without cropping key fabrication objects.
- Small cards must not rely on tiny embedded screenshot text.
- Stable asset keys must be preserved.
- Images are supporting evidence, not the source of critical instructions.
- Informative images require meaningful alt text.
- Decorative images should not burden screen readers.
- Study Studio must not crash with missing or corrupted session progress.
- Layouts must remain stable across common laptop/desktop widths.

## 13. Acceptance Criteria

ReadyLoop public demo is acceptable when:

- Public URL is unchanged.
- Student dashboard opens as homepage.
- Student Home does not lead with the returned J-2043 issue prompt.
- Study Studio loads without crash.
- Student can learn, check, submit, view receipt/status, revise, reflect, and ask Coach.
- Technician can review and take guarded human-controlled actions.
- Teacher can interpret issue/revision/reflection signals formatively.
- Admin can see mode, blockers, preflight, diagnostics, and next safe action.
- File analysis clearly separates metadata/reference checks from content analysis.
- Ask Coach gives robust bounded answers without dead fallback.
- `PUBLIC_DEMO` remains safe.
- `SCHOOL_INTERNAL` remains disabled by default.
- Tests pass.

## 14. Success Metrics

Public-demo success:

- Zero unsafe public writes.
- Zero real Gmail sends.
- Zero real Drive uploads.
- Zero private student data exposure.
- Zero unsafe AI claims.
- All regression tests passing.

Pilot success:

- Preflight passes in school-owned environment.
- Dry-run rehearsal reaches safe verdict.
- Sample users cover admin, teacher, technician, and student roles.
- `RL-PILOT-*` sample rows can be seeded, reviewed, revised, audited, and cleared safely.
- Staff can explain what is working and what remains blocked before real student rollout.

Learning success:

- Students can name the issue, why it matters, what to check, and one next action.
- Technician notes become more consistent and student-friendly.
- Teachers can identify repeated misconceptions and reteach concepts.
- Reflections connect returned work to a future improvement.

## 15. Future Plan

### Phase 1: Public Demo Stabilization

Status: Complete.

- Keep Student dashboard as homepage.
- Keep public demo safe and sample/session-only.
- Continue fixing concrete UI/UX issues found by live use.

### Phase 2: School-Owned Staff Pilot

Status: Config-ready, blocked until school resources exist.

Required:

- School-owned Apps Script project.
- School-owned Sheet with Jobs, Audit, Users tabs and required headers.
- Approved Drive evidence folder or reference-only policy.
- Gmail disabled during first UAT.
- Sample users only.
- Preflight.
- Dry-run rehearsal.
- Seed `RL-PILOT-*` rows only when safe.
- Staff UAT.
- Audit verification.
- Dry-run clear, then clear only listed `RL-PILOT-*` rows.

### Phase 3: Pilot Evaluation

Required:

- Capture technician workflow feedback.
- Capture teacher formative-use feedback.
- Capture student revision/reflection usability feedback.
- Compare file-analysis warnings with technician-confirmed outcomes.
- Decide whether additional parsers are worth adding.

### Phase 4: Controlled Internal Rollout

Blocked by policy.

Required:

- Privacy review.
- Retention policy.
- Email notification policy.
- Access-control review.
- Staff sign-off.
- Support plan.
- Rollback plan.

### Phase 5: Advanced File Analysis

Future options:

- School-approved Drive content retrieval in `SCHOOL_INTERNAL`.
- Binary STL parser.
- DXF/PDF parser.
- External geometry/slicer service.
- Technician-confirmed feedback loop for improving heuristics.

### Phase 6: Clean GitHub Release

Status: Candidate ready for human review only.

Required:

- Use `/tmp/readyloop-release-candidate`.
- Fresh clone or clean branch.
- Do not push dirty `main`.
- Exclude real `.clasp.json`, credentials, IDs, tokens, real emails, real data.
- Run scanner, verifier, tests, and sync.
- Human review before PR.

## 16. Open Risks

- Current dirty local `main` remains ahead/behind origin and must not be published directly.
- Asset licensing should be reviewed before public repository release.
- Node engine warnings exist locally because `@google/clasp` prefers Node 20+ while local Node is older.
- Some npm audit warnings remain for human review.
- School-owned deployment requires policy and operational decisions outside the app.
- File-analysis remains bounded and must not be marketed as full geometry certification.

## 17. Final Product Position

ReadyLoop is a working public-demo product and a config-ready school-owned pilot candidate. It is not yet a turnkey production system for live students. The correct next gate is a controlled school-owned staff pilot using sample users and `RL-PILOT-*` rows.

