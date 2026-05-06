# ReadyLoop Release Candidate Diff Summary

This summary does not rely on the dirty Git history. It describes what the clean release candidate contains and what reviewers should check.

Candidate path: `/tmp/readyloop-release-candidate`

## App Areas Included

- Student learning loop: Study Studio, Pre-Submit Check, guided submission, submissions, revision, progress, reflection, and Help.
- Ask Coach: bounded role-aware learning/workflow support with safe context, broad question-bank routing, visible context labels, and dead-fallback regression coverage.
- Teacher view: formative issue trends, reteach planning, nudge drafting, and reflection signals.
- Technician view: queue/detail workflow, guarded human-controlled transitions, issue-code notes, and revision/status history.
- Admin view: public-demo safety, school-internal preflight, staff-pilot diagnostics, handoff/export, and release/setup guidance.
- Bounded file-analysis layer: metadata/reference checks, safe SVG text/sample analysis, limited STL metadata checks, and clear unsupported/manual checks.

## Apps Script Backend Areas Included

- Web app entry and generated frontend fragments.
- Config/preflight and mode gating.
- Jobs/submissions persistence paths.
- Audit helpers.
- File/Drive evidence helpers.
- Mail/Gmail preview/send policy helpers.
- AI fallback/known-answer guard.
- Auth/role handling.
- File analysis helpers for metadata/reference, SVG content, and bounded STL checks.

## Tests Included

- Public-demo safety.
- AI boundaries and coverage.
- Student UI and responsive layout.
- Submission integration.
- School-internal readiness/preflight.
- Staff-pilot readiness.
- Release safety scanner.
- Release candidate verifier.
- Backend schema/state/auth/mail/migration tests.
- File-analysis tests for reference checks, SVG heuristics, STL limitations, integration surfaces, and AI boundaries.
- Ask Coach question-bank tests for student, technician, teacher, admin, and judge prompts.

## Docs Included

- Clean release inventory.
- Release candidate manifest.
- GitHub PR checklist.
- Reviewer summary.
- GitHub README draft and generated README.
- School-owned deployment checklist.
- Script properties, Sheet schema, Drive, Gmail, UAT, pilot runbook, diagnostics, and role workflow docs.

## Generated Files Policy

- Generated Apps Script fragments are included in `appsscript/` so the candidate mirrors the current deployed source.
- `npm run sync` is verified and can regenerate fragments.
- Human reviewer should decide whether the GitHub repo should commit generated fragments or document regeneration only.

## Excluded Policy

- Real `appsscript/.clasp.json` is excluded.
- Redacted `appsscript/.clasp.example.json` is included.
- Dirty historical phase docs, local files, credentials, CSV exports, and unrelated scratch docs are excluded.

## Known Warnings

- Local install reports Node engine warnings because current Node is `v18.14.0` and `@google/clasp` prefers Node `>=20`.
- `npm audit` reports 5 moderate warnings after install; review before public release.
- Asset licensing still needs human review.
- Generated fragments commit policy still needs human decision.
- `SCHOOL_INTERNAL` requires school-owned Apps Script, Sheet, Drive, Gmail, Users, Audit, privacy, retention, and staff UAT before real rollout.
- File analysis is bounded: Drive links alone are not content-inspected, SVG analysis is heuristic, STL manifold/dimensions are not verified, and technicians remain final reviewers.

## Current Verification

- Release safety scan: `PASS`.
- Candidate verifier: `PASS`.
- Candidate tests: `458 passed, 0 failed`.
- Candidate sync: completed.
- GitHub source release target: `v0.1.0`.

## v0.1.0 GitHub Source Release Delta - 2026-05-06

- Added `CHANGELOG.md` and package metadata version `0.1.0`.
- Replaced the old mixed GitHub working tree with the clean release-candidate file set.
- Removed tracked legacy phase/history scratch files from the publishable branch.
- Preserved release-safe source, generated Apps Script fragments, tests, selected docs, assets, prompt files, and scripts.
- Kept `PUBLIC_DEMO` as sample/session-only and kept `SCHOOL_INTERNAL` disabled by default.
- Added visual QA handoff documentation for the owner-approved AI/deterministic asset pass.
- Kept staff pilot status as `NO-GO`; no UAT or live-student evidence is included.
## Whole-System Refinement Delta - 2026-05-01

- Apps Script deployment advanced to `@171` after the whole-system refinement pass.
- Source and candidate tests target `424 passed, 0 failed`.
- Added `READYLOOP-WHOLE-SYSTEM-REFINEMENT-AUDIT.md`.
- Student/file-analysis changes make the best next action and manual checks more visible.
- Technician changes add an editable analysis-to-issue send-back helper and clearer session/demo action boundary.
- Ask Coach context changes include selected issue, analysis, and status in the conversation key to reduce stale-context answers.

## Targeted Image Asset Refinement Delta - 2026-05-01

- Apps Script deployment advanced to `@172` after replacing broad stopgap student visuals with targeted ReadyLoop SVG assets.
- Source and candidate tests target `429 passed, 0 failed`.
- Added `READYLOOP-IMAGE-ASSET-REFINEMENT-AUDIT.md`.
- Added `scripts/generate-readyloop-svg-assets.mjs` for deterministic local SVG generation.
- Student, submission, overview, and teacher surfaces now prefer page-specific and task-specific assets such as Study Studio, Pre-Submit, laser pathway, 3D pathway, open-path issue, bad-mesh issue, and returned-work thumbnails.
- The Canva connector was not exposed as a direct image-generation/editing tool in this workspace, so this pass used local deterministic SVGs instead of external generation.

## Visual-System Refinement Delta - 2026-05-02

- Apps Script deployment advanced to `@173` after the visual-system and product-coherence pass.
- Source and candidate tests target `432 passed, 0 failed`.
- Added `READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md`.
- Added `assets/student/thumb-reflection-studio.svg` and kept the stable `thumbReflectionStudio` key for reflection/revision support.
- Improved student pathway and returned-work image alt text so informative visuals are semantically clearer.
- The candidate still uses deterministic local SVG assets, not external Canva-hosted images, and still requires human visual/licensing review before public repository publication.

## End-to-End Product QA Delta - 2026-05-02

- Apps Script deployment advanced to `@174` after the final end-to-end product QA pass.
- Source and candidate tests target `441 passed, 0 failed`.
- Added `READYLOOP-END-TO-END-PRODUCT-QA.md`.
- Added `tests/readyloop-end-to-end-product-qa.test.mjs`.
- Ask Coach now has deterministic coverage for `How reliable is this analysis?` in both client and Apps Script guards.
- File-analysis and submission surfaces now include the explicit student-facing boundary `Technician still reviews` while preserving the previous `Technician review is still required` contract.
- Live HTTP check returned `200`; the public URL remains unchanged.

## Study Studio Crash Fix Delta - 2026-05-03

- Apps Script deployment advanced to `@175` after the Study Studio crash fix.
- Source and candidate tests target `443 passed, 0 failed`.
- Added `READYLOOP-STUDY-STUDIO-CRASH-INVESTIGATION.md`.
- Fixed missing Study Studio progress props: `openedConceptIds`, `quizAttemptCount`, `quizCorrectCount`, `markLessonOpened`, and `recordQuizAttempt`.
- Added safe demo session-progress normalisation/clearing and a page-level recovery fallback.
- Public URL remains unchanged; `PUBLIC_DEMO` remains sample/session-only.

## User Image Asset Mapping Delta - 2026-05-03

- Apps Script deployment advanced to `@184` after wiring and correcting the user-generated dashboard image set.
- Source and candidate tests target `452 passed, 0 failed`.
- Added `READYLOOP-IMAGE-ASSET-MAPPING-AUDIT.md`.
- Added `assets/images/readyloop-image-manifest.json` and optimized JPEG overrides in `assets/images/readyloop-dashboard/`.
- All requested target keys resolve to a supplied image or preserved fallback. `2.png` is intentionally unused for Student Home because it is a dashboard mockup rather than the requested original fabrication-workspace image.
- Apps Script sync now embeds `assets/student/*.svg` fallbacks first and optimized `assets/images/readyloop-dashboard/*` overrides second, preserving stable keys while keeping the live bundle smaller than embedding the original PNGs.
- Public URL remains unchanged; `PUBLIC_DEMO` remains sample/session-only.

## Overview Hero Fit Delta - 2026-05-03

- Apps Script deployment advanced to `@178` for the Overview/Home hero fit correction.
- Source and candidate tests target `448 passed, 0 failed`.
- `heroOverviewReadyLoop` remains mapped to the supplied overview dashboard image; the fix changes the presentation rule from cropped cover to contained full-image fit with responsive padding.
- Stable asset keys, Apps Script image embedding, public URL, and `PUBLIC_DEMO` safety semantics remain unchanged.

## Student Home And Study Studio Image Fit Delta - 2026-05-03

- Apps Script deployment advanced to `@184`.
- Source and candidate tests target `452 passed, 0 failed`.
- `heroHomeLearningStudio` now uses the restored original laser/CAD fabrication workspace image instead of `2.png` or the Guided Submit image.
- SubmissionForm image lookup now uses `submissionAssetSrc_`, preventing a global resolver collision with Student Studio's `studentAssetSrc_`.
- Study Studio pathway and quick-lesson images now use contained frames and tighter title-to-asset routing for laser, 3D print, CAD/CAM, drawing, workflow, revision, and geometry topics.
- Stable asset keys, public URL, and `PUBLIC_DEMO` safety semantics remain unchanged.

## Image Exhibition Fit Delta - 2026-05-03

- Apps Script deployment advanced to `@185`.
- Source and candidate tests target `452 passed, 0 failed`.
- `assets/images/readyloop-dashboard/hero-home-learning-studio.jpg` was rebuilt with a tighter crop around the useful fabrication scene while preserving the original image choice.
- `assets/images/readyloop-dashboard/coach-badge-ready-loop.jpg` was rebuilt with a tighter robot/badge crop for compact card readability.
- `HeroFabricationScene`, `RobotMini`, `PathwayArt`, `ConceptMiniArt`, and the new `LessonPreviewArt` rendering path were adjusted so dashboard images are exhibited larger and still contained.
- Stable asset keys, public URL, and `PUBLIC_DEMO` safety semantics remain unchanged.

## Full Image Display-Fit Delta - 2026-05-03

- Apps Script deployment advanced to `@187`.
- Source and candidate tests target `455 passed, 0 failed`.
- Added `READYLOOP-IMAGE-DISPLAY-FIT-AUDIT.md`.
- Added `scripts/generate-readyloop-display-fit-assets.mjs`.
- Generated text-free SVG overrides for small teaching cards, issue previews, file-analysis visuals, Teacher/Technician/Admin support visuals, empty states, and coach badge contexts.
- Added context-specific image-fit classes so hero scenes use full contained fit while small cards use contained close-up/text-free variants.
- Corrected the local Apps Script push root before deploying `@187`; the public URL remains unchanged and `PUBLIC_DEMO` remains sample/session-only.

## Student Dashboard Landing Delta - 2026-05-04

- Apps Script deployment advanced to `@188`.
- Source and candidate tests target `456 passed, 0 failed`.
- Public demo mode now starts on the Student dashboard instead of the Overview.
- Overview remains available from the role switcher for judge/demo context.
- Student Home suppresses the returned `J-2043` next-action banner so the homepage does not lead with "Close the returned issue"; Revision Clinic still preserves the returned-issue workflow.
