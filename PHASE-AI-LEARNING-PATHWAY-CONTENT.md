# AI Learning Pathway Content

This pass fixes the generic Ask Coach fallback for core learning-pathway questions. The key failure was:

> Teach me the DT foundations I should know before a fabrication submission.

That question now resolves to a prepared DT foundations mini-lesson instead of redirecting the student back to concept cards or workshop hours.

## Prepared Pathway Answers

- `dt_foundations`: design intent, CAD vs CAM, machine-readable geometry, material/tolerance, check-revise-reflect.
- `laser_cutting_basics`: vector paths, line colour, line weight, open paths, double lines, text outlines, kerf, material thickness, safe layout.
- `three_d_printing_basics`: STL, manifold geometry, scale, wall thickness, supports, orientation, infill, overhangs, print time.
- `cad_cam_workflow`: CAD as editable design, CAM as machine instruction preparation.
- `vector_vs_raster`: paths/nodes for cutting versus pixels for images or engraving.
- `kerf_tolerance_material`: kerf, tolerance, material thickness, slot/tab fit.
- `technical_drawing`: orthographic and isometric drawing for fabrication communication.
- `file_returned`: returned files as revision points, not failure.
- `pre_submit_checking`: five-minute laser and 3D print upload check.
- `revision_and_reflection`: name issue, connect concept, fix cause, recheck, reflect.
- `stream_one`: MakeReady as Stream 1 GenAI integration inside an existing workflow.
- `ai_grading_boundary`: AI supports learning; humans keep grading, review, approval, and production decisions.

## Runtime Coverage

Frontend fallback coverage lives in `lib/ai.jsx` under `LEARNING_PATHWAY_GUIDES`.

Apps Script server-side deterministic coverage lives in `appsscript/AI.gs` through `knownSidekickAnswer_`.

Prompt guidance in `prompts/ask-sidekick.md` now says learning-pathway questions must be answered as structured mini-lessons, not redirected to concept cards.

## Validation

Regression tests now verify:

- DT foundations answer exists.
- Laser cutting basics answer exists.
- 3D printing basics answer exists.
- CAD vs CAM answer exists.
- Kerf/tolerance/material thickness answer exists.
- Orthographic/isometric answer exists.
- Returned-file and before-upload answers exist.
- Apps Script guards include the same known prompts.

Final validation:

- Full test suite: `298 passed, 0 failed`.
- Apps Script deployment updated: public and execution deployments are both `@119`.
- Live public build was tested with: `Teach me the DT foundations I should know before a fabrication submission.`
- Live result: Ask Coach returned the structured `DT foundations before you submit` mini-lesson with design intent, CAD vs CAM, machine-readable geometry, material/tolerance, check-revise-reflect, self-check, and next action.
