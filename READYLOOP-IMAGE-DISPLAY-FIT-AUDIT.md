# ReadyLoop Image Display Fit Audit

Date: 2026-05-03 HKT
Deployment target: Apps Script @187
Public URL: unchanged

## Purpose

This pass separates three visual jobs that were previously mixed together:

- Hero scenes: show the full important scene.
- Small cards: use close-up or text-free diagrams that remain readable.
- Operational dashboards: support workflow understanding without relying on tiny embedded screenshot text.

The app remains in `PUBLIC_DEMO` by default. This visual pass does not change Sheet, Drive, Gmail, AI, technician decision, or school-internal behaviour.

## Display-Fit Table

| Asset key | Primary context | Fit decision | Embedded text reliance | Action |
| --- | --- | --- | --- | --- |
| `heroHomeLearningStudio` | Student Home hero | Full contain, tighter 4:3 scene crop | None | `USE_FULL_CONTAIN` |
| `heroOverviewReadyLoop` | Overview hero | Full contain | Decorative only | `USE_FULL_CONTAIN` |
| `heroJourneyProgress` | My Journey hero | Text-free progress SVG override | None | `CREATE_TEXT_FREE_VARIANT` |
| `heroStudyStudio` | Study Studio hero | Full contain | Decorative only | `KEEP` |
| `lessonCadCamFoundations` | Up Next / lesson cards | Text-free CAD to machine diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `lessonVectorRaster` | Up Next / lesson cards | Text-free vector/pixel comparison | None | `CREATE_TEXT_FREE_VARIANT` |
| `lessonLineColourRules` | Lesson cards | Text-free line-colour strokes | None | `CREATE_TEXT_FREE_VARIANT` |
| `lessonToleranceKerf` | Lesson cards | Text-free joint/gap close-up | None | `CREATE_TEXT_FREE_VARIANT` |
| `lesson3dPrintBasics` | Lesson cards | Text-free 3D print/support close-up | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueOpenPathPreview` | Pre-submit / Revision | Text-free open-path close-up | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueRasterImagePreview` | Pre-submit / File analysis | Text-free pixel-grid close-up | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueTextNotOutlinedPreview` | Pre-submit / File analysis | Text-free outlined letter-path diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueLineColourPreview` | Pre-submit / File analysis | Text-free stroke-colour diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueDuplicateLinesPreview` | Pre-submit / File analysis | Text-free offset duplicate-path diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueMissingDimensionsPreview` | Pre-submit / File analysis | Text-free dimension arrows | None | `CREATE_TEXT_FREE_VARIANT` |
| `issueScaleUnclearPreview` | Pre-submit / File analysis | Text-free scale-change diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `analysisDetectedPossibleManual` | File analysis grouping | Text-free detected/possible/manual grouping | None | `CREATE_TEXT_FREE_VARIANT` |
| `sampleSvgAnalysisVisual` | SVG analysis | Text-free open-path analysis diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `sampleStlAnalysisVisual` | STL analysis | Text-free mesh/support diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `thumbFixReturned` | Revision/returned work | Text-free revision issue diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `thumbReflectionStudio` | Reflection | Text-free reflection/check diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `submissionsStatusTimeline` | Submissions | Text-free status-flow diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `coachBadgeReadyLoop` | Studio Coach / Ask Coach | Text-free close-up coach SVG | None | `CREATE_TEXT_FREE_VARIANT` |
| `teacherIssueTrendsVisual` | Teacher insights | Text-free trend/cluster diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `teacherReteachPlanVisual` | Teacher reteach | Text-free trend-to-plan diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `technicianFileReviewVisual` | Technician review | Text-free file-review issue diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `technicianHumanDecisionVisual` | Technician decision boundary | Text-free human decision diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `adminAnalysisCapabilityVisual` | Admin capability | Text-free capability matrix | None | `CREATE_TEXT_FREE_VARIANT` |
| `emptyStateUnsupportedFile` | Unsupported-file empty state | Text-free file-warning diagram | None | `CREATE_TEXT_FREE_VARIANT` |
| `loadingAnalysisVisual` | Analysis loading | Text-free loading/check grouping | None | `CREATE_TEXT_FREE_VARIANT` |

## Implementation

- Added `scripts/generate-readyloop-display-fit-assets.mjs`.
- Generated text-free SVG overrides in `assets/images/readyloop-dashboard/`.
- Preserved the stable asset-key contract. The new SVG files use the same kebab-case filenames as the existing dashboard images, so Apps Script sync resolves the same camelCase keys.
- Left original PNG/JPEG assets in place for review and large hero contexts.
- Updated manifest entries for SVG overrides to `SUITABLE_TEXT_FREE_VARIANT`.
- Updated Student Studio, Submission, Teacher, Technician, and Ask Coach image rules to use contained display for informative visuals.

## Fit Rules

- Hero scenes use full contain unless the crop is intentionally controlled.
- Small cards use text-free SVG close-ups or simple diagrams.
- Issue visuals are contained, not cover-cropped.
- Role dashboard images use contained display and text-free schematic variants.
- Embedded screenshot text is never the source of user instruction.
- Informative images keep alt text; decorative coach icons remain aria-hidden where used as compact chrome.

## Remaining Gaps

- Some full-page hero/dashboard images still contain visual UI text inside the source image, but these are treated as decorative and are not used for small-card teaching content.
- Future image-generation batches should produce separate hero, card-thumbnail, and icon variants rather than one screenshot-style image for every use case.

## Live Verification

- Apps Script public and execution deployments updated to `@187`.
- The previous `@186` label was superseded because the first push was run from a stale local clasp root; `@187` is the verified served bundle with the new image-fit classes.
- HTTP check returned `200`.
- Safari live smoke loaded Overview, Student Home, Study Studio, and Technician without a Study Studio crash.
- Student Home shows the full fabrication hero scene using contained fit.
- Study Studio pathway and lesson cards are larger and use contained/text-free assets where available; any remaining screenshot-style pathway art is supporting imagery only, not the source of readable instruction.
