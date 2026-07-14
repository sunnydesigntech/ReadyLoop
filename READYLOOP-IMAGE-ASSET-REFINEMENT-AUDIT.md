# ReadyLoop Image Asset Refinement Audit

Source deployment before first image pass: Apps Script `@171`
Latest visual-system refinement source: Apps Script `@172`

## Finding

Several student-facing surfaces still used broad stopgap workspace renders. Those images were safe, but they did not consistently match the actual page purpose: study, pre-submit analysis, revision, submission tracking, reflection, school help, or fabrication issue explanation.

## Approach

The Canva connector is not exposed as a direct image-generation/editing tool in this workspace. To avoid blocking the product pass, this tranche creates deterministic local SVG assets that match the existing ReadyLoop visual system and can be embedded by the Apps Script asset pipeline.

The SVGs are:

- local and source-controlled,
- sample-safe,
- text-free inside the visual artwork,
- free of private emails, IDs, paths, Sheet IDs, Drive IDs, or deployment credentials,
- aligned to DT fabrication concepts rather than generic studio decoration.

## New targeted asset batch

Hero assets:

- `hero-home-learning-studio.svg`
- `hero-journey-progress.svg`
- `hero-study-studio.svg`
- `hero-pre-submit-check.svg`
- `hero-submissions-tracker.svg`
- `hero-revision-clinic.svg`
- `hero-concepts-browser.svg`
- `hero-progress-growth.svg`
- `hero-reflect-studio.svg`
- `hero-help-support.svg`

Learning and issue assets:

- `pathway-laser-cut-basics.svg`
- `pathway-3d-print-basics.svg`
- `pathway-technical-drawing.svg`
- `issue-open-path-preview.svg`
- `issue-bad-mesh-preview.svg`
- `concept-joints-assembly.svg`

Thumbnail and support assets:

- `thumb-fix-returned.svg`
- `thumb-next-move-laser.svg`
- `thumb-journey-quick-challenge.svg`
- `thumb-laser-build-sample.svg`
- `thumb-3d-build-sample.svg`
- `thumb-progress-evidence.svg`
- `thumb-help-quick-answer.svg`
- `thumb-reflection-studio.svg`
- `coach-robot-mini-badge.svg`

## Wiring result

- Student page heroes now prefer page-specific ReadyLoop art instead of broad stopgap workspace scenes.
- Study Studio pathway cards now use laser, 3D print, and technical drawing specific art.
- Open-path and bad-mesh issue contexts now have direct issue visuals.
- Submission form hero and teaching cards now prefer workflow-specific pathway visuals.
- Job thumbnails now use laser-build and 3D-build specific thumbnails.
- Reflection support cards now use `thumbReflectionStudio` instead of falling back to a generic legacy workspace image.
- Pathway visuals now carry process-specific alt text for laser cutting, 3D printing, and technical drawing.
- Returned-work visuals now use issue-specific alt text rather than generic mistake wording.
- Teacher overview can prefer ReadyLoop concept/submission hero art when available.
- Legacy stopgap assets remain as fallbacks so the live app remains robust if a generated asset is missing.

## Visual-system refinement result

The follow-up visual-system audit is recorded in `READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md`.

Key refinements:

- Stable asset keys remain in place for future illustrated replacements.
- The generated SVG batch now includes `thumb-reflection-studio.svg`.
- Meaningful image alt text is documented for informative visuals.
- Decorative artwork remains text-free inside the SVGs; semantic wording is supplied by UI copy and image alt text.
- No external Drive, public image, or Canva-hosted dependency is required for the tested ReadyLoop path.

## Safety result

The new SVG batch does not change data mode, persistence, Drive, Gmail, AI, or technician decision boundaries. `PUBLIC_DEMO` remains sample/session-only. `SCHOOL_INTERNAL` remains disabled unless explicitly configured in a school-owned deployment.

## Remaining limitation

These are deterministic local illustrations, not Canva-hosted assets. If Canva generation becomes directly available, the same filenames and art direction can be used as prompts for a higher-fidelity visual batch without changing app wiring.

## User Replacement Image Mapping Addendum - 2026-05-03

The user supplied 52 replacement PNGs in `assets/images`. They are inventoried in `READYLOOP-IMAGE-ASSET-MAPPING-AUDIT.md` and mapped one-to-one to the requested ReadyLoop target keys.

Implementation result:

- Original PNGs are retained as source/review assets.
- Optimized JPEG overrides are generated in `assets/images/readyloop-dashboard`.
- Apps Script sync embeds SVG fallbacks first, then optimized dashboard-image overrides.
- No stable key was removed.
- `2.png` is classified as `UNUSED_MISMATCH` for the Student Home hero after user review. It is a safe dashboard/UI mockup, but it does not match the requested original fabrication-workspace image for `heroHomeLearningStudio`.
- No requested priority key is missing a new image match.
- All visual usage remains behind stable keys such as `heroOverviewReadyLoop`, `heroStudyStudio`, `heroGuidedSubmit`, `heroTeacherMonitoring`, `heroTechnicianQueue`, and `heroAdminSafety`.

Safety result:

- The images are illustrative dashboard visuals only.
- App copy remains the source of truth for PUBLIC_DEMO, SCHOOL_INTERNAL, file-analysis, and AI decision-boundary wording.
- No image is used to claim approval, grading, fabrication, hidden Drive inspection, production writes, or real email.

## Student Home And Study Studio Fit Addendum - 2026-05-03

- Student Home now uses the restored original laser/CAD fabrication workspace image for `heroHomeLearningStudio`.
- The previous `2.png` candidate is documented as an unused visual mismatch for Student Home because it shows a dashboard mockup rather than the requested original fabrication scene.
- Study Studio pathway and lesson thumbnails now preserve the full image using contained fit, padding, and taller image frames.
- Quick lesson concept routing was tightened so the cards no longer repeat the CAD/CAM image for unrelated revision, workflow, drawing, layer-geometry, and 3D-print topics.

Final @184 result:

- The global image resolver collision was fixed by isolating SubmissionForm image lookup as `submissionAssetSrc_`, so it no longer overrides Student Studio's `studentAssetSrc_`.
- `heroHomeLearningStudio` resolves to the restored original Student Home image, not the Guided Submit visual or `2.png`.
- Study Studio pathway cards use title-aware routing and full-image containment for laser, 3D print, CAD/CAM, drawing, and workflow concepts.
- Source tests passed at `452 passed, 0 failed`; the public URL remained unchanged.

## Image Exhibition Fit Pass - Apps Script @185

The latest visual pass focused on how images are displayed rather than adding new asset keys.

Changes:

- Regenerated `assets/images/readyloop-dashboard/hero-home-learning-studio.jpg` from the original Student Home fabrication-workspace image with a tighter scene crop, preserving the laptop, CAD drawing, purple model, laser cutter, and cut samples.
- Regenerated `assets/images/readyloop-dashboard/coach-badge-ready-loop.jpg` with a tighter crop around the ReadyLoop Coach robot and badge so it remains legible in the compact Studio Coach card.
- Enlarged `RobotMini`, `PathwayArt`, and `ConceptMiniArt` rendering sizes in `lib/StudentStudio.jsx`.
- Added `LessonPreviewArt` so "Up next for you" lesson previews use the relevant concept asset instead of a tiny repeated fallback.
- Added CSS hooks for `.dt-studio-lesson-preview-art` and increased Studio Coach image height in `lib/tokens.css`.

Result:

- Images now exhibit more of the useful subject area without relying on tiny embedded text.
- Existing stable asset keys remain unchanged.
- Source tests: `452 passed, 0 failed`.
- Public deployment updated to Apps Script @185 with the public URL unchanged.

## Full Display-Fit Pass - Apps Script @187

This pass added a separate generated visual layer for contexts where full dashboard screenshots are too detailed.

Implementation:

- `scripts/generate-readyloop-display-fit-assets.mjs` now creates text-free SVG overrides in `assets/images/readyloop-dashboard/`.
- Small teaching visuals, issue previews, teacher/technician/admin operational support visuals, empty states, and Ask Coach badge contexts prefer those SVG overrides.
- Hero image contexts keep full-scene artwork and use contained display rules.
- `hero-home-learning-studio.jpg` was rebuilt as a fuller scene crop rather than a wide crop, improving fit in the right-hand Student Home hero panel.

Validation:

- Apps Script sync embeds 25 SVG fallbacks plus 93 dashboard image assets/overrides.
- Source tests: `455 passed, 0 failed`.
- No stable asset key was removed.
- Deployment note: `@187` is the verified live image-fit deployment after correcting the local Apps Script root push.
