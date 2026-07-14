# Phase 31 Full Competition Readiness QA

Public deployment tested: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Deployed version: 116

Test result: 282 passed, 0 failed

## Scope

This pass inspected the live Apps Script deployment and the current working tree for the student product, all role views, Ask Coach/CardQuest AI behaviour, generated Apps Script fragments, and deployment state.

Source files inspected and touched in this phase:

- `lib/StudentStudio.jsx`
- `lib/App.jsx`
- `lib/ai.jsx`
- `appsscript/AI.gs`
- generated `appsscript/*_jsx.html` fragments after sync
- tests under `tests/`

## Live QA Result

Student pages loaded and remained readable on the deployed build:

- Home: hero, action zone, journey rail, and right rail render without collision.
- My Journey: step cards are real buttons and visible actions have destinations.
- Study Studio: quick MCQ selection, disabled answer state, and learning cards are visible.
- Pre-Submit Check: Laser/3D toggle, issue workflow, and visual issue support render.
- Concepts: concept card buttons open concept focus content below, fixing the earlier "Open concept card" concern.
- Ask Coach: panel opens, closes, answers role-bounded questions, and does not overclaim.
- CardQuest demo: Try Demo opens, wrong answer shows misconception feedback, refresher, and retry path.

Responsive live smoke was captured against the deployed URL at:

- 1280 x 720
- 1280 x 800
- 1366 x 768
- 1440 x 900
- 1512 x 982
- 1600 x 900
- 1920 x 1080

The Home shell, top bar, sidebar, hero, action zone, and right rail remained readable with no detected document-level horizontal overflow. The only console note during the headless smoke was a Google Apps Script wrapper report-only CSP message, not an application runtime error.

Role views loaded and remained credible:

- Teacher: class learning pulse, misconception signals, and nudge controls render.
- Technician: queue, job detail, issue/action controls, and human decision language render.
- Admin: operations, tabs, demo-safe data wording, and masked/public-safe behaviour remain intact.
- Overview: Stream 1 story, responsible AI boundary, and real-use evidence are visible.

## Issues Found And Fixed

- Home action tiles still used generic "Open" affordances. They now use learning-cycle CTA labels: Learn, Check, Submit, Revise, Try Demo.
- Overview still underplayed real-use evidence as "400+ real submissions" in source. It now states "nearly 500 historical submissions."
- Ask Coach client coverage was stronger than the server known-answer guard. Server deterministic answers now cover chatbot distinction, nearly 500 submissions, demo/sample data, teacher reteaching, technician decision boundaries, roles, limitations, equity/access, and admin privacy/scale questions.
- The concept library was missing explicit mortise/tenon joint-fit wording. It now has a joint-fit concept entry tied to material thickness, kerf, and tolerance.

## Remaining Gaps

No live demo blocker remains from this pass. Optional polish remains around generating more specific image assets for lower-priority concept thumbnails and performing an external accessibility audit with assistive technology.
