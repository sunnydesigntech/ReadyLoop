# ReadyLoop Image Asset Mapping Audit

Date: 2026-05-03

Source folder: `assets/images`

Optimized dashboard folder: `assets/images/readyloop-dashboard`

Result: 52 requested target asset keys are mapped. After user review on 2026-05-03, Student Home now intentionally uses the restored original laser/CAD fabrication workspace image from `student-home-original.png`; the previous supplied `2.png` is retained as an unused replacement mismatch for that specific use case. `.DS_Store` is ignored.

`UNUSED_MISMATCH: 2.png for heroHomeLearningStudio only`

`NO_NEW_IMAGE_MATCH: none for the 52 requested priority keys`

Runtime policy: the source PNGs remain as review/source assets. Optimized JPEG overrides are embedded into the Apps Script bundle through stable keys. Existing SVG assets remain as fallbacks, so no stable asset key was removed.

## Inventory And Mapping

| Source | Size | Key | Optimized file | Page/role | Visual description | Text | Transparent | Style match | Status |
|---|---:|---|---|---|---|---|---|---|---|
| `1.png` | 1448x1086 | `heroOverviewReadyLoop` | `hero-overview-ready-loop.jpg` | Overview | ReadyLoop overview dashboard collage | Yes, legible but not required | No | Yes | SUITABLE |
| `student-home-original.png` | 1448x1086 | `heroHomeLearningStudio` | `hero-home-learning-studio.jpg` | Student Home | original laser/CAD fabrication workspace with laptop, laser cutter, and cut wood samples | No meaningful UI text | No | Yes | SUITABLE |
| `2.png` | 1536x1024 | UNUSED_MISMATCH | not embedded | Student Home candidate | full UI mockup/dashboard composition rather than the requested original fabrication workspace | Yes, legible but not required | No | Yes | UNUSED_REPLACED_BY_ORIGINAL |
| `3.png` | 1774x887 | `pathwayLearnCheckSubmit` | `pathway-learn-check-submit.jpg` | Overview/Student Home | ReadyLoop learn-check-submit-revise-reflect pathway | Yes, legible but not required | No | Yes | SUITABLE |
| `4.png` | 1536x1024 | `heroStudyStudio` | `hero-study-studio.jpg` | Study Studio | study studio screen with lessons and coach | Yes, legible but not required | No | Yes | SUITABLE |
| `5.png` | 1536x1024 | `lessonCadCamFoundations` | `lesson-cad-cam-foundations.jpg` | Study Studio | CAD/CAM foundations lesson visual | Yes, legible but not required | No | Yes | SUITABLE |
| `6.png` | 1536x1024 | `lessonVectorRaster` | `lesson-vector-raster.jpg` | Study Studio | vector vs raster lesson visual | Yes, legible but not required | No | Yes | SUITABLE |
| `7.png` | 1536x1024 | `lessonLineColourRules` | `lesson-line-colour-rules.jpg` | Study Studio | line and colour rules lesson visual | Yes, legible but not required | No | Yes | SUITABLE |
| `8.png` | 1536x1024 | `lessonToleranceKerf` | `lesson-tolerance-kerf.jpg` | Study Studio | tolerance and kerf lesson visual | Yes, legible but not required | No | Yes | SUITABLE |
| `9.png` | 1536x1024 | `lesson3dPrintBasics` | `lesson-3d-print-basics.jpg` | Study Studio | 3D print basics lesson visual | Yes, legible but not required | No | Yes | SUITABLE |
| `10.png` | 1536x1024 | `heroPreSubmitCheck` | `hero-pre-submit-check.jpg` | Pre-Submit | pre-submit readiness dashboard | Yes, legible but not required | No | Yes | SUITABLE |
| `11.png` | 1536x1024 | `issueOpenPathPreview` | `issue-open-path-preview.jpg` | Pre-Submit/File Analysis | open path issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `12.png` | 1536x1024 | `issueRasterImagePreview` | `issue-raster-image-preview.jpg` | Pre-Submit/File Analysis | raster image issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `13.png` | 1536x1024 | `issueTextNotOutlinedPreview` | `issue-text-not-outlined-preview.jpg` | Pre-Submit/File Analysis | text not outlined issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `14.png` | 1536x1024 | `issueLineColourPreview` | `issue-line-colour-preview.jpg` | Pre-Submit/File Analysis | line colour issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `15.png` | 1536x1024 | `issueDuplicateLinesPreview` | `issue-duplicate-lines-preview.jpg` | Pre-Submit/File Analysis | duplicate lines issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `16.png` | 1448x1086 | `issueMissingDimensionsPreview` | `issue-missing-dimensions-preview.jpg` | Pre-Submit/File Analysis | missing dimensions issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `17.png` | 1448x1086 | `issueScaleUnclearPreview` | `issue-scale-unclear-preview.jpg` | Pre-Submit/File Analysis | unclear scale issue preview | Yes, legible but not required | No | Yes | SUITABLE |
| `18.png` | 1448x1086 | `analysisLevelsVisual` | `analysis-levels-visual.jpg` | File Analysis | checklist, metadata, and content-analysis levels | Yes, legible but not required | No | Yes | SUITABLE |
| `19.png` | 1448x1086 | `analysisDetectedPossibleManual` | `analysis-detected-possible-manual.jpg` | File Analysis | detected/possible/manual grouping | Yes, legible but not required | No | Yes | SUITABLE |
| `20.png` | 1448x1086 | `sampleSvgAnalysisVisual` | `sample-svg-analysis-visual.jpg` | File Analysis | safe sample SVG analysis | Yes, legible but not required | No | Yes | SUITABLE |
| `21.png` | 1448x1086 | `sampleStlAnalysisVisual` | `sample-stl-analysis-visual.jpg` | File Analysis | safe sample STL analysis | Yes, legible but not required | No | Yes | SUITABLE |
| `22.png` | 1448x1086 | `heroGuidedSubmit` | `hero-guided-submit.jpg` | Guided Submit | guided submission flow | Yes, legible but not required | No | Yes | SUITABLE |
| `23.png` | 1448x1086 | `driveReferenceOnlyVisual` | `drive-reference-only-visual.jpg` | Submit/Receipt | Drive reference-only boundary | Yes, legible but not required | No | Yes | SUITABLE |
| `24.png` | 1448x1086 | `receiptDemoSafeVisual` | `receipt-demo-safe-visual.jpg` | Receipt | public-demo safe receipt | Yes, legible but not required | No | Yes | SUITABLE |
| `25.png` | 1448x1086 | `submissionsStatusTimeline` | `submissions-status-timeline.jpg` | Submissions | submission status timeline | Yes, legible but not required | No | Yes | SUITABLE |
| `26.png` | 1448x1086 | `heroRevisionClinic` | `hero-revision-clinic.jpg` | Revision Clinic | revision clinic hero | Yes, legible but not required | No | Yes | SUITABLE |
| `27.png` | 1448x1086 | `thumbFixReturned` | `thumb-fix-returned.jpg` | Revision Clinic | returned-work fix visual | Yes, legible but not required | No | Yes | SUITABLE |
| `28.png` | 1448x1086 | `thumbReflectionStudio` | `thumb-reflection-studio.jpg` | Reflect | reflection studio visual | Yes, legible but not required | No | Yes | SUITABLE |
| `29.png` | 1448x1086 | `heroProgressLearningMap` | `hero-progress-learning-map.jpg` | My Progress | learning progress map | Yes, legible but not required | No | Yes | SUITABLE |
| `30.png` | 1448x1086 | `heroHelpSupport` | `hero-help-support.jpg` | Help | help and support visual | Yes, legible but not required | No | Yes | SUITABLE |
| `31.png` | 1448x1086 | `coachBadgeReadyLoop` | `coach-badge-ready-loop.jpg` | Ask Coach | coach badge | Yes, legible but not required | No | Yes | SUITABLE |
| `32.png` | 1448x1086 | `coachContextVisual` | `coach-context-visual.jpg` | Ask Coach | context-aware coach visual | Yes, legible but not required | No | Yes | SUITABLE |
| `33.png` | 1448x1086 | `heroTeacherMonitoring` | `hero-teacher-monitoring.jpg` | Teacher | teacher dashboard monitoring | Yes, legible but not required | No | Yes | SUITABLE |
| `34.png` | 1448x1086 | `teacherIssueTrendsVisual` | `teacher-issue-trends-visual.jpg` | Teacher | issue trends visual | Yes, legible but not required | No | Yes | SUITABLE |
| `35.png` | 1448x1086 | `teacherReteachPlanVisual` | `teacher-reteach-plan-visual.jpg` | Teacher | reteach planning visual | Yes, legible but not required | No | Yes | SUITABLE |
| `36.png` | 1448x1086 | `teacherReflectionEvidenceVisual` | `teacher-reflection-evidence-visual.jpg` | Teacher | reflection evidence visual | Yes, legible but not required | No | Yes | SUITABLE |
| `37.png` | 1448x1086 | `heroTechnicianQueue` | `hero-technician-queue.jpg` | Technician | technician queue dashboard | Yes, legible but not required | No | Yes | SUITABLE |
| `38.png` | 1448x1086 | `technicianFileReviewVisual` | `technician-file-review-visual.jpg` | Technician | technician file review visual | Yes, legible but not required | No | Yes | SUITABLE |
| `39.png` | 1448x1086 | `technicianHumanDecisionVisual` | `technician-human-decision-visual.jpg` | Technician | human decision boundary visual | Yes, legible but not required | No | Yes | SUITABLE |
| `40.png` | 1448x1086 | `technicianStatusHistoryVisual` | `technician-status-history-visual.jpg` | Technician | status history visual | Yes, legible but not required | No | Yes | SUITABLE |
| `41.png` | 1448x1086 | `heroAdminSafety` | `hero-admin-safety.jpg` | Admin | admin safety dashboard | Yes, legible but not required | No | Yes | SUITABLE |
| `42.png` | 1448x1086 | `adminPreflightVisual` | `admin-preflight-visual.jpg` | Admin | preflight check visual | Yes, legible but not required | No | Yes | SUITABLE |
| `43.png` | 1448x1086 | `adminAnalysisCapabilityVisual` | `admin-analysis-capability-visual.jpg` | Admin | analysis capability matrix | Yes, legible but not required | No | Yes | SUITABLE |
| `44.png` | 1448x1086 | `adminSchoolOwnedDeploymentVisual` | `admin-school-owned-deployment-visual.jpg` | Admin | school-owned rollout visual | Yes, legible but not required | No | Yes | SUITABLE |
| `45.png` | 1448x1086 | `publicDemoSafetyVisual` | `public-demo-safety-visual.jpg` | Admin/Overview | public demo safety visual | Yes, legible but not required | No | Yes | SUITABLE |
| `46.png` | 1448x1086 | `schoolInternalConfigVisual` | `school-internal-config-visual.jpg` | Admin | school-internal setup visual | Yes, legible but not required | No | Yes | SUITABLE |
| `47.png` | 1448x1086 | `googleWorkspaceStackVisual` | `google-workspace-stack-visual.jpg` | Admin | Google Workspace stack visual | Yes, legible but not required | No | Yes | SUITABLE |
| `48.png` | 1448x1086 | `releaseCandidateVisual` | `release-candidate-visual.jpg` | Admin/Release | release candidate visual | Yes, legible but not required | No | Yes | SUITABLE |
| `49.png` | 1448x1086 | `emptyStateNoSubmissions` | `empty-state-no-submissions.jpg` | Empty state | no submissions visual | Yes, legible but not required | No | Yes | SUITABLE |
| `50.png` | 1448x1086 | `emptyStateUnsupportedFile` | `empty-state-unsupported-file.jpg` | Empty state | unsupported file visual | Yes, legible but not required | No | Yes | SUITABLE |
| `51.png` | 1448x1086 | `emptyStateAskCoachContext` | `empty-state-ask-coach-context.jpg` | Ask Coach | no selected context visual | Yes, legible but not required | No | Yes | SUITABLE |
| `52.png` | 1448x1086 | `loadingAnalysisVisual` | `loading-analysis-visual.jpg` | Loading state | file analysis loading visual | Yes, legible but not required | No | Yes | SUITABLE |

## Mismatch Result

`2.png` is not used for `heroHomeLearningStudio` after user review because it is a full ReadyLoop UI mockup/dashboard composition, while the Student Home hero should keep the original fabrication-workspace image with laptop, CAD drawing, laser cutter, and cut samples. This is a visual-fit mismatch only; it does not contain private data or unsafe claims.

No other image was rejected. None contained private people/school data, conflicting safety claims, production claims, Drive IDs, Sheet IDs, Gmail recipients, or visually unrelated content. The image text is treated as illustrative only; app UI copy remains the source of truth for safety, file-analysis boundaries, and workflow decisions.

## Remaining Fallbacks

Existing generated SVGs remain available as fallbacks for older compatibility keys such as `heroSubmissionsTracker`, `heroProgressGrowth`, `conceptCadToCam`, `conceptVectorVsRaster`, and `presubmitLaserAnalysis`. Where a new visual is a better match, aliases now prefer the optimized dashboard image while keeping the fallback key stable.

## Visual QA Result

The optimized set is approximately 3.6 MB total before Apps Script embedding, compared with roughly 70 MB for the original PNG source set. This avoids a large Apps Script bundle while preserving visual fidelity for dashboard use.

## Fit Correction - 2026-05-03 19:15 Screenshot

The supplied screenshot showed the `heroOverviewReadyLoop` artwork being cropped in the Overview/Home hero card. The image itself is a suitable match, but the container was using `object-fit: cover`, which hides edges of infographic-style artwork. The Overview hero now uses `object-fit: contain` with responsive padding so the full generated dashboard image remains visible instead of being cropped.

## Student Home And Study Studio Fit Correction - 2026-05-03 19:25 Screenshots

The Student Home screenshot showed that the new dashboard-style image was not the desired hero. `heroHomeLearningStudio` now uses `student-home-original.png`, restored from the original laser/CAD fabrication workspace image, and the optimized runtime image is `assets/images/readyloop-dashboard/hero-home-learning-studio.jpg`.

The Study Studio screenshot showed lesson/pathway thumbnails appearing as cropped strips and several quick lessons using the same CAD/CAM image. The UI now renders pathway and lesson thumbnails with `object-fit: contain`, responsive padding, and a taller image area. Concept-to-image routing was tightened so revision/self-check, layer geometry, drawing/nets, workflow/queue, CAD/CAM, vector/raster, line-colour, kerf/tolerance, and 3D print lessons resolve to more appropriate stable image keys.

## Final Live Mapping Result - Apps Script @184

- Student Home uses the original fabrication-workspace image via `heroHomeLearningStudio` (`student-home-original.png`, optimized as `hero-home-learning-studio.jpg`).
- `2.png` remains unused for Student Home because it is a ReadyLoop dashboard composition rather than the requested original laser/CAD workspace hero.
- Study Studio image frames use contained fit with padding, so the full generated image is visible instead of a cropped strip.
- Explore learning pathways now route by pathway title: laser/cut/engrave topics use `pathwayLaserCutBasics`, 3D print/STL topics use `pathway3dPrintBasics`, CAD/CAM topics use `lessonCadCamFoundations`, and foundation/drawing topics use `pathwayLearnCheckSubmit` or `pathwayTechnicalDrawing`.
- The SubmissionForm resolver was renamed to `submissionAssetSrc_`, preventing it from overriding Student Studio's `studentAssetSrc_` and preventing stale `heroHomeLearningStudio -> heroGuidedSubmit` aliasing.
- Live @184 HTTP check returned `200`; source tests passed at `452 passed, 0 failed`.

## Image Exhibition Fit Pass - Apps Script @185

The 2026-05-03 20:45 screenshots showed that some suitable images were still not exhibited well: the Student Home fabrication scene had too much internal white margin, the "Up next for you" Study Studio lesson image was too small to read, and the Studio Coach robot image was too small.

Corrections:

- `hero-home-learning-studio.jpg` was regenerated from `student-home-original.png` with a conservative crop around the laptop, purple model, laser cutter, and cut samples. The Student Home hero frame now removes extra image padding for this key so the full useful scene is larger without cropping out the workpiece.
- `coach-badge-ready-loop.jpg` was regenerated from `31.png` with a crop around the robot and ReadyLoop Coach badge. The compact Studio Coach visual is enlarged so the robot is legible; small internal image text is not relied on.
- Study Studio "Up next for you" now uses `LessonPreviewArt` with title-aware routing instead of the generic CAD/CAM miniature, and the preview frame is larger.
- Pathway and concept image frames were enlarged from `152px/154px` to `174px` with reduced padding so visuals are easier to read while preserving contained fit.

Validation:

- Source tests: `452 passed, 0 failed`.
- Apps Script public and execution deployments updated to @185.
- Public URL unchanged and HTTP check returned `200`.

## Full Display-Fit Pass - Apps Script @187

The @187 pass distinguishes hero scenes from small teaching/card visuals.

Changes:

- Added `READYLOOP-IMAGE-DISPLAY-FIT-AUDIT.md`.
- Added `scripts/generate-readyloop-display-fit-assets.mjs`.
- Generated text-free SVG overrides in `assets/images/readyloop-dashboard/` for small-card and operational contexts where the supplied dashboard screenshots had tiny embedded UI text.
- Updated `assets/images/readyloop-image-manifest.json` so small-card/issue/role support keys using the overrides are marked `SUITABLE_TEXT_FREE_VARIANT`.
- Kept `heroHomeLearningStudio` as the original fabrication scene, but rebuilt the optimized crop to a fuller 4:3-ish scene so the laptop, purple model, laser cutter, and cut samples stay visible.
- Updated Student, Submission, Teacher, Technician, and Ask Coach image display rules to use contained fit for informative images.

Result:

- Hero scenes show the complete important artwork.
- Small lesson cards no longer depend on unreadable screenshot text.
- Stable asset keys are preserved.
- Source tests: `455 passed, 0 failed`.
- Deployment note: `@187` is the verified live bundle after correcting the local Apps Script root push. The earlier `@186` label did not serve the expected image-fit classes.
