# Explore Pathway Prompt Wiring

This pass tightens the connection between learning pathway UI controls and Ask Coach.

## Prompt Mapping

Learning pathway prompts now use exact, prepared questions:

- Learn DT foundations -> `Teach me the DT foundations I should know before a fabrication submission.`
- Learn laser cutting essentials -> `Teach me the laser cutting basics before I submit.`
- Learn 3D printing essentials -> `Teach me the 3D printing basics before I submit.`
- Learn CAD and CAM logic -> `Explain CAD vs CAM for DT fabrication.`
- Learn materials and making logic -> `Teach me kerf, tolerance, and material thickness.`
- Learn drawing and representation -> `Explain orthographic and isometric drawing for DT fabrication.`
- Learn common mistakes and revision habits -> `Help me learn from my fabrication mistake.`

## UI Behavior

Ask Coach now auto-sends seeded prompts. This means a student clicking a pathway or contextual coach action sees the prepared answer immediately rather than landing on an empty panel with a question sitting in the input.

The Ask Coach answer bubble also preserves line breaks, so structured mini-lessons remain readable.

## Guardrails

The answer remains bounded:

- AI explains concepts and next checks.
- AI does not grade, approve, reject, fabricate, or replace teachers or technicians.
- Human review remains final for workflow, safety, grading, approval, and production decisions.

## Deployment Validation

- Full test suite: `298 passed, 0 failed`.
- Apps Script public and execution deployments updated to `@119`.
- Synced fragments verified: `appsscript/ai_jsx.html`, `appsscript/data_jsx.html`, and `appsscript/roleviews_jsx.html` contain the learning pathway guides, exact pathway prompts, Ask Coach auto-send behavior, and readable line-break preservation.
- Live Ask Coach verification confirmed that the DT foundations pathway no longer falls back to generic concept-card or technician-hour guidance.
