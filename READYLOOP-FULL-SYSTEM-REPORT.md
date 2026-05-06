# ReadyLoop Full System Report

Updated: 2026-05-04 HKT  
Current public deployment: Apps Script `@188`  
Public demo URL: `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`  
Latest source verification: `456 passed, 0 failed`  
Release candidate: `/tmp/readyloop-release-candidate`  
Candidate verification: scanner `PASS`, verifier `PASS`, tests `456 passed, 0 failed`

## 1. Executive Summary

ReadyLoop has evolved from a DT fabrication dashboard into a full learning-and-review system for IB Design Technology fabrication submissions. The public demo is currently safe and functional, with the Student dashboard now serving as the homepage. The system supports Student, Technician, Teacher, Admin, and Overview roles, plus bounded Ask Coach guidance and bounded file-analysis utilities.

The public demo is ready for demonstration and review. A clean release candidate exists for human review. A school-owned internal pilot is config-ready but blocked until school-controlled Apps Script, Sheet, Drive/Gmail policy, Users, Audit, and UAT resources exist. Live student rollout remains blocked by privacy, retention, email, access-control, and staff sign-off policy.

## 2. Current Confirmed State

| Item | Status |
|---|---:|
| Public URL | Unchanged |
| Apps Script deployment | `@188` |
| HTTP check | `200` |
| Source tests | `456 passed, 0 failed` |
| Release candidate tests | `456 passed, 0 failed` |
| Release candidate scanner | `PASS` |
| Release candidate verifier | `PASS` |
| `PUBLIC_DEMO` | Safe, sample/session-only |
| `SCHOOL_INTERNAL` | Disabled by default |
| GitHub | Not staged, not committed, not pushed |
| Dirty local `main` | Still ahead/behind origin; must not be published directly |

## 3. What Has Been Built

### Student Product

Built:

- Student dashboard as public homepage.
- Home hero and learning pathway.
- Study Studio with concept cards, lesson-open tracking, quiz attempts, and crash guard.
- Pre-Submit Check with issue-to-concept learning.
- Guided Submit with safe demo receipts.
- Submissions list with status, analysis summary, and public-demo storage boundary.
- Revision Clinic with issue explanation, fix path, reflection prompt, and resubmission framing.
- My Progress and Reflect surfaces as formative evidence.
- Help and Ask Coach integration.
- Student next-action banner.
- Student Home cleanup so it no longer leads with `Close the returned issue in J-2043`.

Working:

- Student can land directly on the dashboard, continue learning, check before uploading, submit a demo-safe request, view receipt/status, understand returned issues, and ask context-aware questions.

Remaining:

- Durable school-backed student submission/reflection persistence requires configured school-owned Sheet schema.

### File Analysis

Built:

- Canonical file-analysis result model.
- Metadata/reference checks for missing reference, unsupported extension, machine-extension mismatch, Drive URL parsing, missing material, missing thickness, missing dimensions, missing design intention, and reference-only warnings.
- Safe SVG content analysis from pasted/sample text.
- ASCII STL metadata/facet-count analysis.
- Student and technician explanations.
- Teacher/admin capability visibility.
- Ask Coach file-analysis context.

Working:

- ReadyLoop now clearly distinguishes checklist guidance, metadata/reference check, and content analysis.
- Public demo does not fetch private Drive contents.
- SVG content analysis works only when safe SVG text/sample content is supplied.
- STL analysis is explicitly limited and honest.

Remaining:

- Binary STL, DXF, PDF geometry parsing, true manifold checking, dimension verification, support/orientation verification, and Drive content retrieval require future approved parser/service work.

### Technician Product

Built:

- Queue and selected detail view.
- File evidence/reference panel.
- Analysis summary panel.
- Issue-code selection.
- Student-friendly note drafting and copy action.
- Human-controlled actions with validation.
- Send-back requires issue code and note.
- Reject requires reason.
- Valid/invalid transitions and disabled reasons.
- Status history/audit context and revision chain.
- Ask Coach support for review wording and manual checks.

Working:

- Technician workflow is operational as a review aid.
- No AI action is automatic.
- Invalid state transitions are guarded.

Remaining:

- Durable audit and real school role enforcement require configured `SCHOOL_INTERNAL` resources.

### Teacher Product

Built:

- Class pulse.
- Issue trends.
- Source legend distinguishing checklist/self-declared, metadata/reference, SVG analysis, and technician-confirmed signals.
- Returned submission counts.
- Revision pending/completed counts.
- Reflection pending/saved counts.
- Suggested reteach concept.
- Manual nudge/reteach draft support.
- Ask Coach teacher prompts.

Working:

- Teacher can see repeated misconceptions and decide what to reteach.
- Signals are formative, not grades.

Remaining:

- Real roster/class scoping requires school-owned Users and Jobs data.

### Admin Product

Built:

- Mode badge.
- Public-demo boundary panel.
- Preflight status.
- Pilot diagnostics.
- Dry-run setup/seed/clear/rehearsal.
- Staff-pilot handoff package.
- Copy preflight, rehearsal, handoff, UAT/setup checklist.
- Script Properties guidance.
- Sheet/Drive/Gmail/Users/Audit readiness summaries.
- File-analysis capability matrix.
- Release/GitHub boundary.

Working:

- Admin can understand what is safe, what is blocked, and the next safe action.
- Public users cannot toggle production mode.

Remaining:

- School-owned deployment must be created outside the public deployment.

### Ask Coach

Built:

- Role-aware and page-aware Ask Coach.
- Context labels.
- Prompt chips by page and role.
- Issue/concept/file-analysis/page/submission fallback hierarchy.
- Broad question bank and answer rubric.
- Client and Apps Script server-side deterministic guards.

Working:

- Vague prompts such as "Why is this issue important?", "What does this mean?", "How do I fix it?", and "Can I submit now?" now produce useful bounded answers.
- AI does not claim approval, rejection, grading, scheduling, fabrication, or hidden file inspection.

Remaining:

- Answers are based only on safe visible context. Deeper file interpretation requires actual supplied content or approved parser integration.

### Visual System

Built:

- Deterministic local SVG asset system.
- User-generated image mapping under stable asset keys.
- Text-free variants for small cards.
- Full-fit hero image rules.
- Student Home image fit corrections.
- Study Studio image readability improvements.
- Role dashboard image containment.
- Accessibility and alt-text coverage.

Working:

- Student Home hero displays the important fabrication scene.
- Small-card images no longer rely on unreadable embedded text as the source of instruction.
- Stable keys remain preserved.

Remaining:

- Future image batches should provide purpose-specific text-free hero, card, issue, and coach variants.

## 4. What Is Working Now

Ready now in `PUBLIC_DEMO`:

- Student dashboard homepage.
- Study Studio.
- Pre-Submit Check.
- Guided Submit / demo receipt.
- Submissions list.
- Revision Clinic.
- Reflect and My Progress.
- Technician queue/detail/review actions.
- Teacher monitoring.
- Admin preflight/diagnostics/handoff.
- Ask Coach role/page/context support.
- Metadata/reference file checks.
- Safe SVG sample/pasted content analysis.
- Bounded ASCII STL analysis.
- Visual assets and responsive protections.
- Release candidate scanner/verifier/test workflow.

Config-ready but not active in public demo:

- School-owned Sheet-backed storage.
- Durable audit.
- School-owned Users/role provisioning.
- Managed Drive evidence folder.
- Gmail notification send mode.
- Staff-pilot seed/clear of `RL-PILOT-*` rows.

Intentionally not automated:

- AI grading.
- AI approval/rejection.
- AI scheduling.
- AI fabrication.
- AI hidden file inspection.
- Public production toggle.
- Public real email or Drive upload.

## 5. Deployment And Release History Highlights

Key milestones:

- Preflight and readiness diagnostics added.
- Staff-pilot setup, seed, clear, diagnostics, and dry-run helpers added.
- Staff-pilot rehearsal runner added.
- Handoff/export package added.
- Clean release inventory, scanner, verifier, candidate, PR checklist, and README draft added.
- Student workflow hardening added.
- File-analysis architecture added.
- Ask Coach contextual fallback fixed after live failure.
- Broad AI question bank and answer rubric added.
- Whole-system refinement completed.
- Study Studio crash fixed and guarded.
- User-generated images integrated and image-fit corrected.
- Public demo homepage changed to Student dashboard in `@188`.

## 6. Current Architecture

### Frontend

Main source:

- `lib/App.jsx`
- `lib/StudentStudio.jsx`
- `lib/SubmissionForm.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `lib/ai.jsx`
- `lib/fileAnalysis.jsx`
- `lib/data.jsx`
- `lib/api.jsx`
- `lib/tokens.css`

Generated Apps Script fragments:

- `appsscript/app_jsx.html`
- `appsscript/studentstudio_jsx.html`
- `appsscript/submissionform_jsx.html`
- `appsscript/roleviews_jsx.html`
- `appsscript/ai_jsx.html`
- `appsscript/fileanalysis_jsx.html`
- `appsscript/tokens_css.html`
- `appsscript/student_assets_jsx.html`

### Backend / Apps Script

Main source:

- `appsscript/Code.gs`
- `appsscript/Config.gs`
- `appsscript/Jobs.gs`
- `appsscript/Files.gs`
- `appsscript/Mail.gs`
- `appsscript/Audit.gs`
- `appsscript/Auth.gs`
- `appsscript/AI.gs`
- `appsscript/FileAnalysis.gs`

### Tooling

- `npm test`
- `npm run sync`
- `scripts/readyloop-release-safety-scan.mjs`
- `scripts/readyloop-verify-release-candidate.mjs`
- `scripts/generate-readyloop-svg-assets.mjs`
- `scripts/generate-readyloop-display-fit-assets.mjs`

## 7. Safety And Privacy Controls

Public demo controls:

- Demo/session data only.
- No production Sheet write.
- No private Drive fetch.
- No real Drive upload.
- No real Gmail send.
- No full private emails in public UI.
- No real student records.
- No production mode toggle.

School-internal controls:

- Disabled by default.
- Requires explicit Script Properties.
- Requires Sheet headers.
- Requires Users roles.
- Requires Audit headers.
- Requires Drive/Gmail policy.
- Requires staff UAT.

AI controls:

- Deterministic known-answer guard.
- Prompt spec with human boundaries.
- Tests for unsafe claims.
- Refusal/redirect for grading, approval, rejection, personal data, or action-taking requests.

## 8. Verification Summary

Latest:

- Source tests: `456 passed, 0 failed`.
- Candidate tests: `456 passed, 0 failed`.
- Candidate scanner: `PASS`.
- Candidate verifier: `PASS`.
- Candidate sync: `PASS`.
- Public deployment: `@188`.
- Public URL: unchanged.
- HTTP: `200`.

Regression coverage includes:

- Public demo safety.
- School-internal gating.
- Role and auth boundaries.
- Sheet schema.
- Gmail/Drive policy.
- File analysis.
- Ask Coach question bank.
- Student Study Studio crash guard.
- Image asset mapping and display-fit rules.
- Technician transitions and required notes.
- Teacher formative wording.
- Admin preflight and diagnostics.
- Release scanner/verifier.

## 9. Known Limitations

- Public demo is not production.
- `SCHOOL_INTERNAL` is not enabled and should not be enabled on the public deployment.
- Live student rollout is not approved.
- Drive file contents are not fetched in public demo.
- File analysis is bounded and partial.
- SVG analysis is heuristic for open paths and similar patterns.
- STL analysis does not prove manifold geometry, dimensions, supports, orientation, or wall thickness.
- Durable persistence depends on school-owned Sheet setup.
- Real email depends on policy approval and explicit enablement.
- GitHub release must not use the dirty local `main`.
- Asset licensing still needs human review before public repository publication.

## 10. Future Plan

### Immediate Next Work

- Continue live usability QA on the Student homepage, Study Studio, Pre-Submit, Submit, Technician, Teacher, Admin, and Ask Coach.
- Keep fixing concrete UX bugs only after regression tests.
- Keep release candidate refreshed after meaningful changes.

### School-Owned Pilot Preparation

- Create school-owned Apps Script project.
- Copy release-candidate files.
- Create approved Sheet with Jobs, Audit, Users tabs.
- Add required headers.
- Configure Script Properties.
- Keep Gmail disabled.
- Add sample users.
- Run preflight.
- Run dry-run rehearsal.
- Seed only `RL-PILOT-*` rows if safe.
- Run staff UAT.
- Verify audit.
- Dry-run clear.
- Clear only listed `RL-PILOT-*` rows.

### Real Workflow Hardening

- Compare file-analysis results to technician-confirmed decisions.
- Improve revision/resubmission persistence in school Sheet mode.
- Add clearer audit drill-down for school-owned pilots.
- Add teacher export/reporting only if privacy-reviewed.
- Add admin health monitoring for school-owned deployment.

### Advanced File Analysis

- Evaluate safe binary STL parser.
- Evaluate DXF/PDF parser.
- Evaluate external geometry/slicer service.
- Add Drive content retrieval only after school permission and data policy approval.
- Keep technician final review required.

### Release / GitHub

- Use `/tmp/readyloop-release-candidate`.
- Fresh clone or clean branch only.
- Run scanner, verifier, tests, sync.
- Exclude real `.clasp.json`, OAuth, Sheet IDs, Drive IDs, Gmail recipients, local paths, and real data.
- Human review before PR.

## 11. Final Verdict

`PUBLIC_DEMO`: READY  
Clean release candidate: READY_FOR_HUMAN_REVIEW  
School-owned deployment: CONFIG_READY  
Staff pilot: BLOCKED_BY_CONFIG until school resources exist  
Live student rollout: BLOCKED_BY_POLICY until UAT/privacy/retention/email/access review  
GitHub publication: BLOCKED from dirty `main`; use clean candidate workflow

ReadyLoop is a coherent public-demo product and a credible school-owned pilot candidate. It should now move through school-owned pilot setup and human review rather than being treated as live-production software.

