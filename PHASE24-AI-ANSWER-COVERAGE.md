# Phase 24 AI Answer Coverage

Phase 24 hardens the bounded Ask guide so common student and judge questions route to specific learning answers instead of generic fallback copy.

## Added Coverage

- File preparation: laser file types, 3D print file types, SVG/DXF/STL preference, screenshots, PDF limits, large files, multiple files, and file naming.
- Laser cutting: red line meaning, vector cutting, raster engraving, open paths, duplicate lines, kerf, material thickness, fit, safe spacing, and laser pre-submit checks.
- 3D printing: STL/3MF export, manifold geometry, supports, orientation, infill, overhangs, wall thickness, print failure, and model printability.
- Revision: what to fix first, how to know a fix worked, how to resubmit, what to do when feedback is unclear, how to learn from returned work, and how to avoid repeating mistakes.
- Reflection: turning feedback into a next step, connecting reflection to a DT term, and improving judgement through repeatable checks.
- Competition framing: what CardQuest AI is, how AI helps, whether AI grades, whether AI replaces teachers or technicians, human oversight, ethics, scalability, data use, and why the project fits Stream 1.

## Routing Improvements

- `ask_sidekick` moved to version `5.6`.
- The off-topic guard still refuses direct grading/status-changing requests such as "approve my job" or "give me a grade".
- Meta questions about AI boundaries such as "Does AI grade students?" now route to bounded competition answers instead of refusal.
- The Apps Script `AI_askSidekick` proxy now includes a matching known-answer guard for high-risk demo questions, so deployed server-backed Ask answers stay aligned with the client fallback.
- Known concept routing now recognises `why do`, `why should`, and `what does` phrasing, so questions such as "Why do red lines matter?" trigger the correct concept/support answer.
- A new `COMPETITION_GUIDE_LIBRARY` is exposed alongside concept, support, reflection, and question libraries.

## Guardrails

- The guide does not claim live file parsing.
- The guide does not claim autonomous grading or approval.
- The guide frames AI as a learning coach that explains, scaffolds, drafts, and suggests next steps.
- Teachers and technicians remain responsible for review, approval, production, and grading decisions.
