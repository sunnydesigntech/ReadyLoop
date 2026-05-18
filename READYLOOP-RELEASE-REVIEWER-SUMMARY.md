# ReadyLoop Release Reviewer Summary

This document is for a human reviewer inspecting the clean release candidate before any GitHub push.

Candidate path: `/tmp/readyloop-release-candidate`

## What ReadyLoop Is

ReadyLoop is an Apps Script / Google Workspace prototype for IB Design Technology fabrication learning. It helps students learn, check, submit, revise, and reflect before fabrication while keeping teacher and technician decisions human-controlled.

## What Is Included

- React app source in `lib/`.
- Apps Script backend and generated fragments in `appsscript/`.
- Prompt files in `prompts/`.
- Test suite in `tests/`.
- Sync, live-ops, release-scan, and release-verification scripts in `scripts/`.
- Bounded file-analysis utilities and docs for metadata/reference, safe SVG content, and limited STL checks.
- Ask Coach question bank, answer rubric, and robustness audit covering common student/staff/judge prompts.
- Sample/demo-safe visual assets in `assets/`.
- Package files and selected ReadyLoop docs.
- `README.md` generated from `READYLOOP-GITHUB-README-DRAFT.md`.
- Redacted clasp template: `appsscript/.clasp.example.json`.

## What Is Excluded

- Real `appsscript/.clasp.json`.
- `.clasprc*`, OAuth tokens, API keys, and credential files.
- `.git/`, `.claude/`, `node_modules/`, local temp files, screenshots, recordings, CSV exports, and old phase/history docs.
- Real student data, real student emails, real Sheet IDs, real Drive folder IDs, and hard-coded Gmail recipients.

## How To Verify

From the candidate folder:

```bash
node scripts/readyloop-release-safety-scan.mjs /tmp/readyloop-release-candidate
node scripts/readyloop-verify-release-candidate.mjs /tmp/readyloop-release-candidate
npm test
npm run sync
```

Expected current result:

- Release safety scan: `PASS`.
- Candidate verifier: `PASS`.
- Tests: `497 passed, 0 failed`.
- Sync: completes and regenerates Apps Script fragments.

## School-Owned Apps Script Setup

The real `.clasp.json` is excluded because it contains a deployment-specific Apps Script project ID. For a school-owned deployment:

1. Create a school-owned Apps Script project.
2. Copy `appsscript/.clasp.example.json` to `appsscript/.clasp.json`.
3. Replace `YOUR_SCHOOL_OWNED_SCRIPT_ID` with the school-owned script ID.
4. Configure Script Properties from `READYLOOP-SCHOOL-INTERNAL-SCRIPT-PROPERTIES.md`.
5. Run preflight and dry-run rehearsal before any live student use.

Do not deploy `SCHOOL_INTERNAL` on the public demo URL.

## Mode Boundary

- `PUBLIC_DEMO`: sample/session-only, no production writes, no real Drive upload, no real Gmail, no real student data.
- `DEMO_SHEET`: optional sample/test Sheet mode only after safe demo config.
- `SCHOOL_INTERNAL`: school-owned internal workflow only after approved Sheet, Drive, Gmail, Users, Audit, privacy, retention, and staff UAT setup.

## Known Limitations

- No hidden/full file-content inspection; metadata/reference checks do not inspect Drive file contents.
- SVG analysis is available only when safe SVG text/sample content is provided and is heuristic where marked.
- STL support is bounded to basic metadata/facet checks; manifold, dimensions, support, and orientation remain manual or externally verified.
- Real Gmail is disabled by default.
- School-internal rollout requires approved Google Workspace configuration.
- Generated Apps Script fragments may be committed or regenerated; reviewer should choose one policy.
- Asset licensing must be checked before public release.
- Licence is not final and must be chosen before public repository publication.

## Human Review Checklist

- Run scanner, verifier, tests, and sync in a clean branch.
- Confirm no real private data, credentials, Sheet IDs, Drive IDs, Gmail recipients, or real `.clasp.json`.
- Confirm `PUBLIC_DEMO` remains default and safe.
- Confirm `SCHOOL_INTERNAL` remains gated and school-owned.
- Confirm current Coach v2 remains deterministic/local only: no live LLM/API calls, no embeddings, no training, and no fine-tuning.
- Confirm README and AIREA release docs use the final `497 passed, 0 failed` validation baseline.
- Review Apps Script config, Mail, Files, Jobs, and Code backend files.
- Review public README wording and licence placeholder.

## Stop Conditions

Stop publication if any of these are true:

- Release safety scan fails.
- Candidate verifier fails.
- Tests fail.
- Real `.clasp.json`, `.clasprc`, token, secret, Sheet ID, Drive ID, Gmail recipient, or student record appears.
- `SCHOOL_INTERNAL` is enabled by default or suggested for the public demo.
- AI wording implies grading, approval, rejection, scheduling, fabrication, hidden file inspection, or staff replacement.

## AIREA Final Repo-Readiness Update - 2026-05-18

- Current public deployment reference: Apps Script `@190`.
- Current source and clean candidate test target: `497 passed, 0 failed`.
- The candidate now includes `docs/release-candidate/AIREA-FINAL-CODE-AND-REPO-READINESS-AUDIT.md` and `docs/release-candidate/AIREA-FINAL-DEMO-READINESS-CHECK.md`.
- README now points reviewers to current release-candidate AIREA docs instead of old presentation-pack draft files.
- README states that live AI provider keys are not used in the current `PUBLIC_DEMO`; Coach v2 is deterministic/local and future provider integration requires separate policy, privacy, safety, and school approval.
- Stage 1 staff pilot, UAT, and live students remain `NO-GO`.
## Whole-System Refinement Update - 2026-05-01

- Current source deployment: Apps Script `@171`.
- Current source and candidate test target: `424 passed, 0 failed`.
- The candidate now includes `READYLOOP-WHOLE-SYSTEM-REFINEMENT-AUDIT.md`.
- Product refinements include clearer file-analysis next actions, manual-check wording, technician analysis-to-note drafting, session-only technician action copy, and Ask Coach conversation refresh keys for selected issue, analysis, and status context.
- These refinements do not change the public URL, do not enable SCHOOL_INTERNAL by default, and do not add hidden Drive inspection or automated fabrication decisions.

## Targeted Image Asset Update - 2026-05-01

- Current source deployment: Apps Script `@172`.
- Current source and candidate test target: `429 passed, 0 failed`.
- The candidate now includes `READYLOOP-IMAGE-ASSET-REFINEMENT-AUDIT.md`.
- The student-facing image system now uses targeted local SVG assets for page heroes, process pathways, issue previews, returned-work thumbnails, and the mini coach badge instead of relying on generic workspace stopgap images.
- The Canva connector was not available as a direct callable image-generation/editing tool in this workspace, so the release candidate uses deterministic local SVG assets. Reviewers should still check visual fit and any future asset-licensing decision before publication.

## Visual-System Refinement Update - 2026-05-02

- Current source deployment: Apps Script `@173`.
- Current source and candidate test target: `432 passed, 0 failed`.
- The candidate now includes `READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md`.
- The generated local SVG batch includes `thumb-reflection-studio.svg`, wired through the stable `thumbReflectionStudio` asset key.
- Student pathway and returned-work visual alt text has been tightened for accessibility.
- Reviewers should confirm the visual fit across Student, Technician, Teacher, Admin, and Ask Coach surfaces before public release.

## End-to-End Product QA Update - 2026-05-02

- Current source deployment: Apps Script `@174`.
- Current source and candidate test target: `441 passed, 0 failed`.
- The candidate now includes `READYLOOP-END-TO-END-PRODUCT-QA.md` and `tests/readyloop-end-to-end-product-qa.test.mjs`.
- Final QA protects Student next-action flow, analysis grouping and manual-check boundaries, Technician human-only workflow, Teacher/Admin formative/safety framing, Ask Coach final prompt coverage, and public-demo/release boundaries.
- Ask Coach includes explicit reliability guidance for file-analysis questions, and submission/file-analysis surfaces now visibly state that the technician still reviews.

## Study Studio Crash Fix Update - 2026-05-03

- Current source deployment: Apps Script `@175`.
- Current source and candidate test target: `443 passed, 0 failed`.
- The candidate now includes `READYLOOP-STUDY-STUDIO-CRASH-INVESTIGATION.md`.
- Study Studio no longer references parent-only session progress values without props.
- Demo session progress is normalised and corrupted progress is cleared safely.
- A user-safe recovery card lets students return home, clear demo session progress, or ask Coach for a study plan without exposing debug details or private data.

## User Image Asset Mapping Update - 2026-05-03

- Current source deployment: Apps Script `@184`.
- Current source and candidate test target: `452 passed, 0 failed`.
- The candidate now includes `READYLOOP-IMAGE-ASSET-MAPPING-AUDIT.md`.
- The 52 supplied PNGs in `assets/images/` were inventoried and mapped one-to-one onto the requested stable ReadyLoop asset keys.
- Optimized JPEG overrides in `assets/images/readyloop-dashboard/` are embedded into Apps Script after SVG fallbacks, preserving the existing stable asset-key contract.
- After user review, `2.png` is marked as an unused Student Home mismatch because it is a dashboard mockup rather than the requested original laser/CAD fabrication workspace hero.
- `heroHomeLearningStudio` now resolves to the restored original Student Home image, and Study Studio thumbnails preserve the full image instead of showing cropped strips.
- Original PNGs remain source/review assets and should still receive human licensing review before public repository publication.

## Overview Hero Fit Update - 2026-05-03

- Current source deployment: Apps Script `@178`.
- Current source and candidate test target: `448 passed, 0 failed`.
- The supplied `heroOverviewReadyLoop` image remains the correct visual match for the Overview/Home hero.
- The live layout now uses full-image containment with responsive padding instead of crop-first cover, so the complete dashboard artwork is visible without changing stable asset keys or image mapping.

## Student Home And Study Studio Image Fit Update - 2026-05-03

- Current source deployment: Apps Script `@184`.

## Full Image Display-Fit Update - 2026-05-03

- Current source deployment: Apps Script `@187`.
- Current source and candidate test target: `455 passed, 0 failed`.
- The candidate includes `READYLOOP-IMAGE-DISPLAY-FIT-AUDIT.md`.
- The image-fit pass separates full-scene hero assets from small-card teaching visuals.
- Student Home uses contained full-scene fabrication art; Study Studio, lesson, issue, role-dashboard, empty-state, and Ask Coach compact contexts prefer contained or text-free variants.
- `@187` is the verified live bundle after correcting the local Apps Script push root; public URL, PUBLIC_DEMO safety, and SCHOOL_INTERNAL gating remain unchanged.
- Current source and candidate test target: `452 passed, 0 failed`.
- Student Home keeps the original fabrication-workspace image requested by the user.
- Explore learning pathways use title-aware image routing and full-image containment so each pathway image is visible and matched to the topic.
- SubmissionForm image lookup was isolated as `submissionAssetSrc_`, preventing it from overriding Student Studio image keys.

## Image Exhibition Fit Update - 2026-05-03

- Current source deployment: Apps Script `@185`.
- Current source and candidate test target: `452 passed, 0 failed`.
- The Student Home fabrication-workspace hero was kept as requested, but the optimized runtime image was recropped around the laptop, CAD drawing, purple model, laser cutter, and cut samples so the useful scene appears larger.

## Student Dashboard Landing Update - 2026-05-04

- Current source deployment: Apps Script `@188`.
- Current source and candidate test target: `456 passed, 0 failed`.
- Public demo visitors now land directly on the Student dashboard; the Overview remains available from the role switcher.
- Student Home no longer shows the returned `J-2043` next-action banner. The returned-issue guidance remains available when the user opens Revision Clinic.
- The compact Studio Coach image was recropped around the robot/badge and enlarged in the card so the visual is legible.
- Study Studio "Up next for you" previews now use larger title-aware lesson art instead of a tiny repeated CAD/CAM fallback.
- Stable asset keys, public URL, `PUBLIC_DEMO`, and `SCHOOL_INTERNAL` boundaries remain unchanged.
