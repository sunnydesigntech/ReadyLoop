Phase 22 focused on replacing the most important stopgap teaching visuals with targeted concept, issue, thumbnail, and coach assets that better support student understanding.

Completed exact filenames:

- `concept-kerf-fit.png`
- `concept-orthographic-vs-isometric.png`
- `concept-material-thickness-tolerance.png`
- `issue-double-lines-preview.png`
- `issue-text-not-converted-preview.png`
- `issue-line-colour-mismatch-preview.png`
- `issue-support-orientation-preview.png`
- `thumb-revision-laser.png`
- `thumb-reflection-studio.png`
- `coach-robot-pointing.png`

Key UI replacements:

- Concepts now uses targeted concept visuals for kerf / fit, orthographic vs isometric, and material thickness / tolerance instead of the broader geometric stopgap image.
- Pre-Submit Check now shows issue-specific teaching visuals for text conversion, colour mapping, duplicate lines, and support / orientation within the selected issue workflow.
- Revision Clinic now shows issue-specific visuals inside the active issue understanding and help tabs.
- Reflect saved reflections now use `thumb-reflection-studio.png`.
- Revision-oriented thumbnails now use `thumb-revision-laser.png`.
- Non-greeting coach guidance cards now use `coach-robot-pointing.png`.

Deployment note:

- The source master files for these assets are stored in `assets/phase22-generated/`.
- The live student app uses Drive-backed public URLs for these ten new assets so the Apps Script bundle stays small enough to push and deploy reliably.

Remaining image gaps are listed in `STUDENT-IMAGE-ASSET-AUDIT.md`.
