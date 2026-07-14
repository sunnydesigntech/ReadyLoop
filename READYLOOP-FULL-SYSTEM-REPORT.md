# ReadyLoop Full System Report

Updated: 2026-05-15 HKT  
Current public deployment: Apps Script `@190`  
Public demo URL: `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`  
Latest source verification: `497 passed, 0 failed`  
Clean release candidate: `/tmp/readyloop-release-candidate`  
Candidate verification: scanner `PASS`, verifier `PASS`, tests `497 passed, 0 failed`

## 1. Executive Summary

ReadyLoop is now a coherent public-demo system for Design Technology fabrication learning and workflow review. It includes student learning pages, guided pre-submit checks, bounded file-analysis support, submission/status flows, revision/reflection support, technician review, teacher monitoring, admin readiness, and a deterministic AI Coach v2 layer.

The public demo has been updated to Apps Script `@190` and remains safe. It is public-demo software only: sample/session records, no real Gmail sending, no real Drive upload, no private Drive fetch, no production Sheet writes, and no real student data.

The school-owned internal pilot path is prepared but still blocked by external evidence. `SCHOOL_INTERNAL` is config-ready but disabled by default. Stage 1 staff pilot start remains `NO-GO` until school IT/admin provides a completed setup evidence form. UAT may not begin. Live students remain blocked.

The highest-leverage current product improvement has been the local deterministic AI Coach v2 concept layer and visual readability cleanup. These came before any training, replay, or promotion because they fixed observable failures safely without introducing live AI, credentials, private data, or new production risk.

## 2. Confirmed Current State

| Item | Status |
|---|---:|
| Public deployment | Apps Script `@190` |
| Public URL | `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec` |
| Public access | Apps Script manifest uses `ANYONE_ANONYMOUS` web app access |
| HTTP/browser-style check | `200` observed after `@190` deployment |
| Source tests | `497 passed, 0 failed` |
| Clean candidate tests | `497 passed, 0 failed` |
| Clean candidate scanner | `PASS` |
| Clean candidate verifier | `PASS` |
| `PUBLIC_DEMO` | Ready, sample/session-only |
| `SCHOOL_INTERNAL` | Disabled/config-ready only |
| Stage 1 staff pilot | `NO-GO` |
| UAT | `NO-GO` |
| Live students | `NO-GO` |
| Deployment status | Public demo updated to `@190`; no school production behavior enabled |
| Git status | Not staged, not committed, not pushed by this reporting task |

Root working tree note: the local repo has many existing modified/untracked files and known root release-check blockers. The safe publication path is the clean `/tmp/readyloop-release-candidate` workflow, not dirty local `main`.

## 3. Version And Release History

Recent active deployments:

| Version | Purpose |
|---|---|
| `@188` | Public demo baseline with Student dashboard as public homepage. |
| `@189` | Test deployment for continuous Ask Coach chat behavior. |
| `@190` | Current public demo: visual image-fit fix for page-title artwork and synced Apps Script fragments. |

Current public deployment ID:

- `AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g`

Dev/test deployment note:

- `/dev` URLs are editor/test deployment behavior, not the public `/exec` URL.
- Dev deployment IDs are intentionally not recorded in this publishable report.

## 4. What Has Been Built

### 4.1 Student Product

Built:

- Student dashboard/home as core entry point.
- My Journey learning path.
- DT Concepts browser.
- Study Studio with lessons, concept cards, pathways, mistakes, quiz/check behavior, and crash guards.
- Pre-Submit Check with issue-to-concept learning.
- Guided Submit with safe demo receipt and clear storage boundary.
- Submissions/status page.
- Revision Clinic for returned work.
- Reflect & Improve / My Progress surfaces.
- Persistent next-action framing.
- Continuous Ask Coach chat session within the UI.
- Page-title artwork and support images that are now full-fit/readable.

Working:

- Students can learn, check, submit demo-safe records, view status, understand returned issues, revise, reflect, and ask DT/fabrication questions.

Remaining:

- Durable school-backed records require a school-owned Sheet and approved `SCHOOL_INTERNAL` setup.

### 4.2 AI Coach v2

Built:

- Local deterministic answer layer for basic DT and fabrication concepts.
- Direct answers for prompts such as "what is DT", "what does DT mean", and "what is design technology".
- Routes for design cycle, prototypes, evaluation, materials, vector/raster, open paths, STL/3MF, reflection, revision, and returned work.
- Unsafe refusal routes for approval, grading, hidden file inspection, production safety, and technician replacement requests.
- Role-aware and page-aware prompt chips.
- Context labels for visible context.
- Client and Apps Script server guard alignment.
- Automated eval report and human review packet.

Working:

- "What is DT" now returns a direct Design Technology explanation rather than a generic fabrication fallback.
- Basic DT study questions get student-friendly answers.
- Unsafe authority requests remain refused.

Not added:

- no live OpenAI/LLM/API calls;
- no embeddings;
- no training;
- no fine-tuning;
- no private student-data retrieval.

Future:

- reviewed corpus bridge;
- RAG composer;
- structured answer contract;
- optional LLM after school/policy approval;
- fine-tuning only after reviewed examples, red-team cases, evals, and human approval.

### 4.3 File Analysis

Built:

- Canonical file-analysis model.
- Metadata/reference checks:
  - missing file reference;
  - unsupported extension;
  - machine-extension mismatch;
  - Drive URL ID parsing without public-demo content fetch;
  - missing material;
  - missing thickness;
  - missing dimensions;
  - weak/missing design intention.
- Safe SVG text/sample content analysis:
  - raster image warnings;
  - text tag warnings;
  - possible open paths;
  - duplicate path hints;
  - stroke/style rule hints;
  - missing scale hints.
- Partial ASCII STL metadata/facet-count support.
- Student explanations, technician summaries, manual-check prompts, and AI boundary text.
- File-analysis capability audit and evidence log template.

Working:

- ReadyLoop separates checklist guidance, metadata/reference checks, and content analysis.
- Public demo does not fetch private Drive contents.
- Content analysis is bounded and transparent.

Remaining:

- binary STL parsing;
- DXF/PDF parsing;
- true geometry/manifold checks;
- slicer-style support/orientation/wall-thickness checks;
- school-approved Drive content retrieval.

### 4.4 Technician Product

Built:

- Queue and selected submission detail.
- File evidence/reference panel.
- Analysis summary panel.
- Issue-code selection.
- Human-written or human-reviewed note drafting.
- Copy actions.
- Send-back requires issue code plus note.
- Reject requires reason.
- Guarded state transitions.
- Status history and revision context.
- Ask Coach support for explanation and wording.

Working:

- Technician workflow is operational as a human-controlled review aid.
- AI does not make decisions.

Remaining:

- durable audit and real role enforcement require `SCHOOL_INTERNAL` resources.

### 4.5 Teacher Product

Built:

- Class pulse.
- Issue trend summaries.
- Source legend:
  - checklist/self-declared;
  - metadata/reference;
  - SVG content;
  - ASCII STL partial;
  - technician-confirmed.
- Returned/revision/reflection counters.
- Suggested reteach concepts.
- Manual nudge/reteach draft support.
- Ask Coach teacher prompts.

Working:

- Teachers can interpret repeated misconceptions and decide what to reteach.
- Signals are explicitly formative, not grades.

Remaining:

- real roster/class scoping requires school-owned Users and Jobs data.

### 4.6 Admin / School IT Product

Built:

- Mode badge.
- Public-demo safety boundary panel.
- Preflight status.
- Pilot diagnostics.
- Dry-run setup, seed, clear, rehearsal helpers.
- Staff-pilot runbook.
- Stage 1 readiness report.
- Stage 1 blocker-closure handoff.
- Pilot go/no-go checklist.
- UAT evidence log template.
- File-analysis vs technician decision log template.
- Sanitized setup templates for Jobs, Users, Audit, Script Properties, and `RL-PILOT-*` rows.
- Script Properties guidance.
- Sheet/Drive/Gmail/Users/Audit readiness summaries.

Working:

- Admin can see safe mode, blockers, and next actions.
- Public users cannot toggle production mode from the public UI.

Remaining:

- school IT/admin must provision the actual school-owned environment and return evidence.

### 4.7 Visual And UX System

Built:

- Consistent typography direction using one display family.
- Shared page-title grid and title/image alignment.
- Full-fit page title artwork for My Journey, Submissions, DT Concepts, and Reflect & Improve.
- Robot coach icon adjusted to show the full body in the Studio Coach card.
- Reusable `ZoomableImage` lightbox.
- Meaningful images can be clicked/tapped to enlarge.
- Mouse/tap, Enter, Space, Escape, close button, backdrop close, and focus return behavior were verified.
- No active Canva UI references found.
- Static tests guard against Canva references and image/modal regression.
- Generated Apps Script fragments synced.

Working:

- Public demo visual language is more consistent.
- Page title images are full-fit rather than cropped.
- Small cards avoid relying on tiny embedded text.

Remaining:

- human asset/style/licensing review is still recommended before broad GitHub/public asset release.

## 5. Architecture

### 5.1 Frontend Source

Primary source files:

- `lib/App.jsx`
- `lib/StudentStudio.jsx`
- `lib/SubmissionForm.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `lib/ai.jsx`
- `lib/api.jsx`
- `lib/data.jsx`
- `lib/fileAnalysis.jsx`
- `lib/primitives.jsx`
- `lib/tokens.css`

Key UI primitives:

- `ZoomableImage`
- buttons/cards/fields/tabs;
- role shells;
- image asset registry;
- Ask Coach panel/session behavior.

### 5.2 Apps Script Backend

Main Apps Script files:

- `appsscript/Code.gs`
- `appsscript/Config.gs`
- `appsscript/Jobs.gs`
- `appsscript/Files.gs`
- `appsscript/Mail.gs`
- `appsscript/Audit.gs`
- `appsscript/Auth.gs`
- `appsscript/AI.gs`
- `appsscript/FileAnalysis.gs`

Generated frontend fragments:

- `appsscript/app_jsx.html`
- `appsscript/studentstudio_jsx.html`
- `appsscript/submissionform_jsx.html`
- `appsscript/roleviews_jsx.html`
- `appsscript/admin_jsx.html`
- `appsscript/ai_jsx.html`
- `appsscript/fileanalysis_jsx.html`
- `appsscript/primitives_jsx.html`
- `appsscript/tokens_css.html`
- `appsscript/student_assets_jsx.html`

### 5.3 Tooling

Available npm scripts:

- `npm test`
- `npm run sync`
- `npm run coach:eval`
- `npm run coach:eval:write`
- `npm run push`
- `npm run live:setup`
- `npm run live:preflight`
- `npm run live:preflight:save`

Release tools:

- `scripts/sync-to-appsscript.mjs`
- `scripts/evaluate-readyloop-ai-coach-v2.mjs`
- `scripts/readyloop-release-safety-scan.mjs`
- `scripts/readyloop-verify-release-candidate.mjs`
- `scripts/generate-readyloop-svg-assets.mjs`
- `scripts/generate-readyloop-display-fit-assets.mjs`

## 6. Safety And Privacy Controls

### Public Demo Controls

- `PUBLIC_DEMO` is sample/session-only.
- No production Sheet write.
- No private Drive fetch.
- No real Drive upload.
- No real Gmail send.
- No full private emails in public UI.
- No real student records.
- No production mode toggle.
- Public demo status and receipts state boundaries clearly.

### School-Internal Controls

- Disabled by default.
- Requires explicit Script Properties.
- Requires school-owned Apps Script project.
- Requires school-owned Sheet with `Jobs`, `Users`, and `Audit`.
- Requires required headers.
- Requires sample users for first staff pilot.
- Requires Drive/reference policy.
- Requires Gmail disabled for first UAT.
- Requires preflight and dry-run evidence.
- Requires staff UAT before live students.

### AI Controls

- Local deterministic known-answer guard.
- Structured prompt/routing strategy.
- Context-aware fallback.
- Unsafe authority refusals.
- No live LLM/API calls.
- No hidden file inspection claims.
- No grading/approval/rejection/scheduling/fabrication.
- Tests cover refusal and public-demo safety boundaries.

## 7. Release-Candidate Documentation Package

Existing release-candidate docs include:

- `docs/release-candidate/STAFF-PILOT-RUNBOOK.md`
- `docs/release-candidate/UAT-EVIDENCE-LOG.md`
- `docs/release-candidate/FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md`
- `docs/release-candidate/PILOT-GO-NOGO-CHECKLIST.md`
- `docs/release-candidate/PILOT-STAGE-1-READINESS-REPORT.md`
- `docs/release-candidate/PILOT-STAGE-1-BLOCKER-CLOSURE-HANDOFF.md`
- `docs/release-candidate/VISUAL-ASSET-QA-REPORT.md`
- `docs/release-candidate/AI-COACH-V2-QA-MATRIX.md`
- `docs/release-candidate/AI-COACH-V2-HUMAN-REVIEW-PACKET.md`
- `docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md`
- sanitized pilot templates under `docs/release-candidate/pilot-templates/`.

Important evidence rule:

- Templates are setup aids, not proof.
- UAT and file-analysis comparison logs must not be filled with fake evidence.
- Stage 1 remains `NO-GO` until real school-owned setup evidence is returned.

## 8. Verification Summary

Latest confirmed checks:

- `npm run sync`: PASS.
- `npm test`: PASS, `497 passed, 0 failed`.
- `node scripts/readyloop-release-safety-scan.mjs docs/release-candidate`: PASS.
- Clean `/tmp/readyloop-release-candidate` safety scan: PASS.
- Clean `/tmp/readyloop-release-candidate` verifier: PASS.
- Clean `/tmp/readyloop-release-candidate` tests: PASS, `497 passed, 0 failed`.

Root working tree checks:

- Root scanner/verifier can fail on known dirty-main blockers, including real local `.clasp.json`, legacy README wording, missing root release filelist, and non-publishable local folders.
- These are not fixed by publishing dirty local `main`.
- The safe release path is the clean release-candidate workflow.

Regression coverage includes:

- public demo safety;
- school-internal gating;
- role/auth boundaries;
- Sheet schema;
- Gmail/Drive policy;
- file analysis;
- AI Coach v2 evals and safety refusals;
- Study Studio crash guards;
- image asset mapping and display-fit rules;
- `ZoomableImage` behavior;
- no active Canva references;
- technician transitions and required notes;
- teacher formative wording;
- admin preflight and diagnostics;
- release scanner/verifier behavior.

## 9. Known Limitations

- Public demo is not production.
- `SCHOOL_INTERNAL` is not enabled and must not be enabled on the public deployment.
- Stage 1 staff pilot is `NO-GO` until school-owned evidence exists.
- UAT may not begin.
- Live students remain blocked.
- Drive file contents are not fetched in public demo.
- File analysis is bounded and partial.
- SVG analysis is heuristic.
- STL analysis does not prove manifold geometry, dimensions, supports, orientation, or wall thickness.
- Durable persistence depends on school-owned Sheet setup.
- Real email depends on policy approval and explicit enablement.
- Asset licensing/style should be reviewed by the owner before broader publication.
- Dirty local `main` should not be pushed.

## 10. Repo Maintenance And Tidying Guidance

Highest-priority repo maintenance:

1. Keep `PUBLIC_DEMO` and `SCHOOL_INTERNAL` boundaries explicit in docs and code.
2. Do not commit `.clasp.json`, OAuth files, credentials, tokens, real Sheet IDs, real Drive IDs, or real Gmail recipients.
3. Use the clean release candidate for GitHub publication, not dirty local `main`.
4. Keep generated Apps Script fragments synced after source changes.
5. Keep tests passing before deployment or release prep.
6. Keep release docs current with the real deployment version and test baseline.
7. Do not duplicate planning docs unless they close a concrete evidence or handoff gap.
8. Continue using deterministic/local AI answers until reviewed corpus and approval gates justify RAG/LLM work.

Recommended release workflow:

1. Make source/doc changes.
2. Run `npm run sync`.
3. Run `npm test`.
4. Run docs safety scan where relevant.
5. Refresh `/tmp/readyloop-release-candidate`.
6. Run candidate scanner/verifier/tests.
7. Human review.
8. Deploy only with explicit instruction.
9. Publish GitHub only from a clean branch/candidate.

## 11. Current Blockers

### External School Pilot Blockers

School IT/admin must provide:

- school-owned Apps Script project name;
- school-owned Sheet name;
- `Jobs`, `Users`, and `Audit` tab confirmations;
- header verification;
- Script Properties checklist with secrets redacted;
- `READYLOOP_MODE=SCHOOL_INTERNAL` in school-owned project only;
- `READYLOOP_EMAIL_ENABLED=false`;
- Drive/reference policy;
- sample admin, teacher, technician, and student users;
- preflight verdict;
- dry-run rehearsal verdict;
- planned `RL-PILOT-*` IDs;
- no-real-student-data confirmation;
- evidence storage location;
- setup owner;
- date/time;
- remaining blockers.

Until then:

- Stage 1 Staff Pilot Start: `NO-GO`.
- UAT may begin: `NO`.
- Live students remain blocked: `YES`.

### Product/Release Blockers

- Human owner should review visual assets and AI Coach v2 behavior before broader release/promotion.
- Dirty local repo must be cleaned or replaced by the clean release-candidate workflow for GitHub publication.
- Advanced AI/file-analysis features require policy and data-review gates.

## 12. Next Safe Actions

For public demo:

- human review of the `@190` public demo;
- fix only concrete bugs found by human review;
- redeploy only with explicit instruction.

For school pilot:

- wait for school IT/admin Stage 1 evidence;
- update only `docs/release-candidate/PILOT-STAGE-1-READINESS-REPORT.md` when real evidence is returned;
- keep Stage 1 `NO-GO` unless every required item has evidence and no stop condition is triggered.

For AI:

- keep local deterministic Coach v2 as the active safe layer;
- collect reviewed examples before RAG/LLM/training;
- do not train or fine-tune without reviewed dataset, red-team set, evals, and policy sign-off.

For GitHub/release:

- create a clean branch or candidate package;
- exclude private/local files;
- run scanner/verifier/tests;
- produce version notes;
- get human approval before push/PR.

## 13. Final Verdict

`PUBLIC_DEMO`: READY and deployed at `@190`.  
Visual cleanup: deployed to public demo and test-verified.  
AI Coach v2 local concept layer: implemented and test-verified.  
Clean release candidate: PASS.  
`SCHOOL_INTERNAL`: config-ready only, disabled by default.  
Stage 1 staff pilot: `NO-GO` until school IT/admin evidence returns.  
UAT: `NO-GO`.  
Live students: `NO-GO`.  
GitHub publication: use clean release-candidate workflow, not dirty local `main`.

ReadyLoop is not waiting on more speculative feature expansion. The next meaningful gates are human review for public/demo release decisions and external school-owned setup evidence for staff pilot decisions.
