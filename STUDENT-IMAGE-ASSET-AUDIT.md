# Student Image Asset Audit

Phase 21 image audit for the DT Learning Studio student-facing system.

This audit focuses on images that either already exist and should be retained, or are still missing / too weak for a competition-ready student experience. The goal is to keep the visual system consistent: light-background friendly, clean educational product illustration, premium but approachable, soft 3D or polished flat-3D hybrid, and readable at card size.

## Existing assets already in use

These assets are already present under `assets/student/` and should remain part of the shared visual system:

| Asset | Current use | Keep / update |
| --- | --- | --- |
| `hero-laser-cutting.png` | Home / shared fabrication hero / submit hero | Keep |
| `hero-3d-workspace.png` | 3D-print-oriented hero / submit hero | Keep |
| `coach-robot-wave.png` | Friendly coach / welcoming states | Keep |
| `coach-robot-think.png` | Reflection / concept / retry states | Keep |
| `concept-cad-to-cam.png` | CAD/CAM / technical communication cards | Keep |
| `concept-vector-vs-raster.png` | Vector vs raster lesson cards | Keep |
| `concept-open-vs-closed-path.png` | Open path / file logic / laser cards | Keep |
| `concept-non-manifold-vs-printable.png` | STL manifold / printability cards | Keep |
| `presubmit-laser-analysis.png` | Laser pre-submit preview | Keep |
| `presubmit-3dprint-analysis.png` | 3D print pre-submit preview | Keep |

## Stopgap production art now wired into the student UI

These temporary renders are now in `assets/student/` and actively used to strengthen broad hero banners, side panels, and thumbnails until the final bespoke batch is generated:

| Asset | Current use |
| --- | --- |
| `modern_maker_workspace_with_creative_tools.png` | Home hero, default guided-submit hero |
| `creative_workspace_with_fabrication_workflow.png` | Submissions hero, generic fabrication-support scenes |
| `creative_workspace_with_3d_design_tools.png` | Study Studio hero, 3D-oriented submit hero, print thumbnails |
| `modern_maker_workspace_with_laser_cutting_setup.png` | Pre-Submit hero, laser-oriented submit hero, laser thumbnails |
| `minimalist_design_studio_workspace_with_laser_cutt.png` | Revision Clinic hero |
| `pastel_workspace_with_creative_design_accents.png` | Help hero |
| `step_by_step_design_and_crafting_workflow.png` | My Journey hero |
| `crafting_success_in_pastel_hues.png` | My Progress hero |
| `cozy_crafting_workspace_with_tech_and_decor.png` | Reflect hero, reflection thumbnails |
| `modern_maker_workspace_with_geometric_focus.png` | Concepts hero, geometric concept / issue contexts |

## Phase 22 targeted replacements now completed

The highest-priority teaching visuals below are now present in `assets/student/` and wired into the student UI:

1. `concept-kerf-fit.png`
2. `concept-orthographic-vs-isometric.png`
3. `concept-material-thickness-tolerance.png`
4. `issue-double-lines-preview.png`
5. `issue-text-not-converted-preview.png`
6. `issue-line-colour-mismatch-preview.png`
7. `issue-support-orientation-preview.png`
8. `thumb-revision-laser.png`
9. `thumb-reflection-studio.png`
10. `coach-robot-pointing.png`

For deployment stability, the live app now serves these Phase 22 assets through Drive-backed public URLs, while the source masters are stored in `assets/phase22-generated/`.

## Remaining exact filenames still missing after Phase 22 targeted replacements

The broad hero / supporting visuals are now covered by stopgap renders, and the first-priority concept / issue / coach replacements above are complete. The next image batch should therefore focus on the remaining bespoke filenames below.

## ReadyLoop targeted SVG refinement batch

The current product pass adds deterministic local SVG replacements for the previously mismatched stopgap image contexts. These files live in `assets/student/`, are embedded by `npm run sync`, and keep the visual system source-controlled and sample-safe.

New exact filenames now present:

1. `hero-home-learning-studio.svg`
2. `hero-journey-progress.svg`
3. `hero-study-studio.svg`
4. `hero-pre-submit-check.svg`
5. `hero-submissions-tracker.svg`
6. `hero-revision-clinic.svg`
7. `hero-concepts-browser.svg`
8. `hero-progress-growth.svg`
9. `hero-reflect-studio.svg`
10. `hero-help-support.svg`
11. `pathway-laser-cut-basics.svg`
12. `pathway-3d-print-basics.svg`
13. `pathway-technical-drawing.svg`
14. `issue-open-path-preview.svg`
15. `issue-bad-mesh-preview.svg`
16. `thumb-fix-returned.svg`
17. `thumb-next-move-laser.svg`
18. `thumb-journey-quick-challenge.svg`
19. `thumb-laser-build-sample.svg`
20. `thumb-3d-build-sample.svg`
21. `concept-joints-assembly.svg`
22. `thumb-progress-evidence.svg`
23. `thumb-help-quick-answer.svg`
24. `coach-robot-mini-badge.svg`

Updated wiring:

- Student page heroes now prefer page-specific ReadyLoop visuals.
- Study Studio pathway cards use laser, 3D print, and technical drawing art.
- Open-path and bad-mesh issue cards use specific issue visuals.
- Submission and overview surfaces prefer targeted ReadyLoop art.
- Existing stopgap images remain available only as fallbacks.

### Secondary polish batch

1. `thumb-fix-returned.png`
2. `thumb-next-move-laser.png`
3. `thumb-journey-quick-challenge.png`
4. `pathway-laser-cut-basics.png`
5. `pathway-3d-print-basics.png`
6. `pathway-technical-drawing.png`
7. `issue-open-path-preview.png`
8. `issue-bad-mesh-preview.png`
9. `thumb-laser-build-sample.png`
10. `thumb-3d-build-sample.png`
11. `concept-joints-assembly.png`
12. `thumb-progress-evidence.png`
13. `thumb-help-quick-answer.png`
14. `coach-robot-mini-badge.png`

## Asset requirements by page

### Home

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Home | Hero scene | Main fabrication studio visual that communicates “learn before submit” | `hero-home-learning-studio.png` | 16:10 wide | soft 3D educational product scene, light background | `A premium educational product illustration for a DT learning platform hero: laptop showing a CAD model, desktop laser cutter actively cutting a wood panel, one purple 3D printed object beside it, clean light studio background, polished soft 3D style, light pastel violet and warm orange accents, no text, wide composition, high clarity for UI hero.` |
| Home | Action tile support visual for “Fix Returned” | Thumbnail that signals revision without feeling punitive | `thumb-fix-returned.png` | 4:3 | soft 3D card illustration | `A clean educational illustration of a DT revision moment: a returned laser-cut panel with one highlighted issue circle and small repair tools nearby, calm and encouraging tone, polished soft 3D style, light background, no text.` |
| Home | Next helpful move | Small thumbnail for active next step | `thumb-next-move-laser.png` | 3:2 | crop-friendly thumbnail | `A compact soft-3D thumbnail of a laser-cut plywood pattern with one area highlighted for checking, warm wood material, light background, high clarity at small UI card size, no text.` |

### My Journey

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| My Journey | Hero scene | Confidence-building “learning path” scene | `hero-journey-progress.png` | 16:10 wide | soft 3D hybrid, lighter than operational dashboards | `A polished educational hero scene for a DT learning journey page: laptop with simple CAD model, laser-cut sample and 3D printed object arranged like milestones, subtle path/progress feeling, light airy background, premium soft 3D illustration, no text.` |
| My Journey | Quick challenge support visual | Small engaging quiz visual | `thumb-journey-quick-challenge.png` | 1:1 | square card visual | `A square educational concept visual comparing two DT options side by side, designed for a quick challenge card, soft 3D / flat-3D hybrid, light background, strong clarity at small size.` |

### Study Studio

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Study Studio | Hero scene | Main study hub anchor | `hero-study-studio.png` | 16:10 wide | clean educational hero | `A premium DT study hub hero illustration: laptop with CAD workspace, laser cutter in background, 3D printed lattice object, technical drawing sheet nearby, calm light background, polished soft 3D educational style, no text.` |
| Study Studio | Laser Cut pathway card | Stronger learning-path visual | `pathway-laser-cut-basics.png` | 4:3 | bright, readable card art | `An educational card illustration for "Laser Cut Basics": simplified laser head above clean vector cut lines on a wood board, calm premium soft 3D style, light background, no text.` |
| Study Studio | 3D Print pathway card | Stronger learning-path visual | `pathway-3d-print-basics.png` | 4:3 | bright, readable card art | `An educational card illustration for "3D Print Basics": desktop 3D printer producing a simple purple printed part, clean light background, polished soft 3D style, no text.` |
| Study Studio | Technical Drawing pathway card | Stronger study-hub card | `pathway-technical-drawing.png` | 4:3 | technical but friendly | `A soft 3D educational card illustration for technical drawing: sheet with orthographic and isometric sketches, ruler and drafting tools, clean light background, high clarity at card size, no text.` |

### Pre-Submit Check

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Pre-Submit Check | Hero scene | Strong page anchor explaining “inspect before upload” | `hero-pre-submit-check.png` | 16:10 wide | polished product hero | `A premium DT pre-submit hero illustration: laptop showing design preview, laser cutter and 3D printer tools in a calm studio arrangement, subtle highlighted inspection markers, light background, soft 3D educational style, no text.` |
| Pre-Submit Check | Open path issue | Visual explanation for laser file logic | `issue-open-path-preview.png` | 4:3 | annotated educational comparison | `A clean educational illustration showing open path vs closed path in a laser-cut vector file, one broken path highlighted in orange and one correct path in purple, light background, polished flat-3D hybrid, no text labels embedded.` |
| Pre-Submit Check | Text not converted | Visual explanation for outline conversion | `issue-text-not-converted-preview.png` | 4:3 | technical comparison visual | `An educational comparison illustration showing live text versus converted curves/outlines in a fabrication file, with subtle path nodes visible on the correct version, soft 3D / flat-3D hybrid, light background, no text.` |
| Pre-Submit Check | Line colour mismatch | Machine-logic preview | `issue-line-colour-mismatch-preview.png` | 4:3 | clear colour-coded visual | `A fabrication education illustration showing laser cut line colour mapping: correct pure red cut line versus incorrect mixed colour line, subtle machine preview context, light background, polished product style, no text.` |
| Pre-Submit Check | Double lines | Over-cut explanation | `issue-double-lines-preview.png` | 4:3 | close-up technical visual | `A close-up educational illustration of duplicate vector lines on the same edge causing over-cutting in laser fabrication, one duplicated edge highlighted, one corrected single edge shown beside it, clean light background, no text.` |
| Pre-Submit Check | STL manifold issue | 3D print failure logic | `issue-bad-mesh-preview.png` | 4:3 | comparison visual | `An educational illustration comparing a broken non-manifold 3D mesh and a clean printable manifold model, with highlighted problem areas, polished soft 3D style, light background, no text.` |
| Pre-Submit Check | Supports / orientation issue | Printability teaching visual | `issue-support-orientation-preview.png` | 4:3 | product teaching visual | `A DT education illustration showing one 3D printed part in poor orientation with heavy supports and one in improved orientation with cleaner support strategy, light background, polished soft 3D style, no text.` |

### Submissions

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Submissions | Hero scene | “Track and learn from builds” anchor | `hero-submissions-tracker.png` | 16:10 wide | operational but student-friendly | `A clean DT workflow hero illustration: laptop showing job progress, laser-cut sample, 3D printed object, subtle progress/status feel without looking like admin software, light background, premium soft 3D style, no text.` |
| Submissions | Laser build thumbnail | Sample build card | `thumb-laser-build-sample.png` | 3:2 | product thumbnail | `A small polished thumbnail of a laser-cut decorative wood panel, high clarity, soft 3D style, light neutral background, no text.` |
| Submissions | 3D print build thumbnail | Sample build card | `thumb-3d-build-sample.png` | 3:2 | product thumbnail | `A small polished thumbnail of a purple 3D printed DT object, high clarity, light background, soft 3D style, no text.` |

### Revision Clinic

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Revision Clinic | Hero scene | Main guided-repair anchor | `hero-revision-clinic.png` | 16:10 wide | calm corrective tone | `A polished DT revision clinic hero illustration: returned laser-cut or 3D print file with one highlighted problem area, coach-like calm visual tone, light background, premium soft 3D educational style, no text.` |
| Revision Clinic | Revision thumbnail | “Fix this issue first” card | `thumb-revision-laser.png` | 3:2 | actionable thumbnail | `A focused close-up thumbnail of a laser-cut file issue with one highlighted error circle, educational and calm, soft 3D / flat-3D hybrid, light background, no text.` |

### Concepts

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Concepts | Hero scene | Concept-browser anchor | `hero-concepts-browser.png` | 16:10 wide | study-library visual | `A premium DT concepts hero illustration: laptop with CAD model, technical sketch sheet, laser and print references arranged cleanly on a light desk, polished educational soft 3D style, no text.` |
| Concepts | Kerf concept card | Stronger concept card image | `concept-kerf-fit.png` | 1:1 square | educational comparison visual | `A square educational illustration showing laser kerf and fit: slot too tight, slot too loose, corrected fit, simple material samples, polished flat-3D hybrid, light background, no text.` |
| Concepts | Orthographic / Isometric concept card | Technical communication concept | `concept-orthographic-vs-isometric.png` | 1:1 square | clean technical visual | `A square educational illustration comparing orthographic views and an isometric view of the same DT object, clear visual difference, soft 3D / flat-3D hybrid, light background, no text.` |
| Concepts | Material thickness / tolerance concept | Fit and dimension communication | `concept-material-thickness-tolerance.png` | 1:1 square | readable card visual | `A square educational illustration showing material thickness, tolerance, and fit logic in a DT assembly, clean measurement hints, polished light-background soft 3D style, no text.` |
| Concepts | Joints / assembly concept | Assembly logic card | `concept-joints-assembly.png` | 1:1 square | small-card-friendly | `A square educational illustration of slot-tab joints and simple assembly logic for DT fabrication, clean soft 3D style, light background, no text.` |

### My Progress

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| My Progress | Hero scene | Encouraging evidence-based progress visual | `hero-progress-growth.png` | 16:10 wide | premium abstract-learning hybrid | `A polished educational hero illustration for a DT progress page: subtle growth line, CAD object, laser and print references, calm evidence-based feel, light background, soft 3D hybrid, no text.` |
| My Progress | Evidence thumbnail | Visual cue for learning evidence | `thumb-progress-evidence.png` | 3:2 | light thumbnail | `A compact educational thumbnail representing DT learning evidence: one concept card, one sample part, one checked note, soft 3D style, light background, no text.` |

### Reflect

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Reflect | Hero scene | Quiet reflective page anchor | `hero-reflect-studio.png` | 16:10 wide | calm light desktop visual | `A calm educational hero scene for reflection: notebook, small DT model, technical sketch, warm desk light, light background, premium soft 3D illustration, no human faces, no text.` |
| Reflect | Reflection thumbnail | Saved reflection card support | `thumb-reflection-studio.png` | 3:2 | calm thumbnail | `A compact soft-3D thumbnail of a DT reflection moment: small model, note card, and concept tag visual, light background, calm premium educational style, no text.` |

### Help

| Page | Section | Purpose | Suggested filename | Ratio | Style | Prompt |
| --- | --- | --- | --- | --- | --- | --- |
| Help | Hero scene | Calm support anchor with coach presence | `hero-help-support.png` | 16:10 wide | support-friendly hero | `A premium educational support hero illustration: friendly DT coach robot beside speech bubbles, laptop, and simple fabrication references, light background, clean soft 3D style, no text.` |
| Help | Coach quick answers visual | Small support cue | `thumb-help-quick-answer.png` | 1:1 | icon-like tile visual | `A square educational support visual with friendly DT coach icon, speech bubble, and simple file-prep cue, polished soft 3D style, transparent background preferred, no text.` |

## Coach / mascot asset audit

| Use | Suggested filename | Ratio | Background | Prompt |
| --- | --- | --- | --- | --- |
| Friendly greeting | `coach-robot-wave.png` | 1:1 | transparent | `A friendly small white-and-violet studio coach robot waving, polished soft 3D style, transparent background, no text.` |
| Thinking / concept help | `coach-robot-think.png` | 1:1 | transparent | `A small white-and-violet studio coach robot in a thoughtful pose with a subtle idea bubble, polished soft 3D style, transparent background, no text.` |
| Pointing / guided help | `coach-robot-pointing.png` | 1:1 | transparent | `A small white-and-violet studio coach robot pointing toward an invisible UI panel, friendly educational soft 3D style, transparent background, no text.` |
| Small hint badge | `coach-robot-mini-badge.png` | 1:1 | transparent | `A minimal icon-sized version of the DT studio coach robot head, friendly and clean, transparent background, suitable for small UI badges.` |

## Visual style rules

- Use the same palette family as the current UI: soft violet, cool blue, warm orange, light neutral background.
- Keep the background bright enough for product cards and rails.
- Prefer no embedded text in the image; UI text should remain in code.
- For hero scenes, use wide compositions with open space around the focal objects.
- For concept cards, keep forms large and readable at small sizes.
- For coach assets, prefer transparent backgrounds.
- For issue previews, prefer side-by-side comparison logic where the “wrong vs corrected” difference is obvious even without labels.
