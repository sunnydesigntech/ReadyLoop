# Final Role Ask Coach QA

Public deployment checked: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Deployment version: @146

## Role Contexts

- Student: prompts cover DT foundations, vector vs raster, resubmission review, STL printability, and upload checks.
- Teacher: prompts focus on class signals, reteach planning, misconception patterns, and non-grading follow-up.
- Technician: prompts focus on issue wording, review checks, student-friendly feedback, and human-controlled fabrication review.
- Admin: prompts focus on safeguards, demo data, operations, privacy, and responsible AI.
- Overview/Judge: prompts explain ReadyLoop, AIREA Stream 1 fit, existing dashboard origin, and why this is more than a chatbot.

## Live Checks

- Student Ask Coach opened live and showed the corrected placeholder: "Ask Coach about this submission, DT concept, or revision step..."
- The live DT foundations prompt returned a structured answer covering CAD/CAM, vector/raster, line rules, geometry readiness, and fabrication checks.
- Teacher, Technician, Admin, and Overview role surfaces retain role-specific Ask Coach copy and do not inherit the old global student prompt.
- Live @146 verified that "What should I reteach from these class signals?" returns a teacher planning answer instead of the generic support fallback.
- Live @146 verified that "Does AI approve or reject fabrication jobs?" returns the explicit boundary: AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs.
- Live @146 verified judge prompts for "How is this different from a chatbot?" and "Why is this responsible?" return ReadyLoop-specific answers rather than generic fallback.
- Ask Coach close and send icon controls are named for assistive technology.
- Deterministic coverage was added for teacher grading/follow-up prompts, technician LC_OPEN_PATHS, missing-dimensions, and approve/reject boundary prompts, plus admin and judge public-demo-safety prompts.

## Guardrails

- AI answers are bounded to learning support.
- The UI states that teachers and technicians make all review and fabrication decisions.
- Regression tests block the old global student-context Ask Coach wording from returning across roles.

## Tests

Full suite: 326 passed, 0 failed.
