# ReadyLoop Ask Coach Robustness Audit

Updated: 2026-05-01 HKT

## Live Failure Reproduced

Observed failure on the live `@168` public demo:

- Prompt: `Why is this issue important?`
- Surface: Student Ask Coach from a student/pre-submit context.
- Actual weak answer: redirected the student to concept cards or workshop hours instead of answering.
- Root cause: vague but valid student prompts did not reliably route through current issue, concept, file-analysis, page, or submission context before the final fallback.

The first fix was deployed in `@169`. The exhaustive question-bank hardening is deployed in `@170`. Source tests now report `417 passed, 0 failed`, and the public URL returned HTTP `200` after deployment.

## New Fallback Hierarchy

Ask Coach now treats vague fabrication prompts as valid questions:

1. Selected issue context: meaning, why it matters, what to check, how to fix, one next action, technician boundary.
2. Selected concept context: simple explanation, fabrication relevance, example, one next action.
3. File-analysis context: analysis mode, issue code, evidence/unsupported checks, highest-risk next action, technician boundary.
4. Current page context: Study Studio, Pre-Submit, Submit, Submissions, Revision Clinic, My Progress, Reflect.
5. General IB Design Technology fabrication fallback: useful explanation about machine-readable evidence instead of a dead redirect.

## Issue Knowledge Map

The deterministic map covers laser, 3D print, and workflow issues, including:

- `LC_OPEN_PATHS`, `LC_OPEN_PATHS_POSSIBLE`
- `LC_RASTER_IMAGE`
- `LC_TEXT_NOT_OUTLINED`, `LC_TEXT_NOT_CURVES`
- `LC_LINE_COLOUR_RULE`, `LC_WRONG_COLOUR_MAPPING`
- `LC_DUPLICATE_LINES`, `LC_DUPLICATE_LINES_POSSIBLE`
- `LC_MISSING_DIMENSIONS`, `LC_SCALE_UNCLEAR`, `LC_MATERIAL_THICKNESS_MISSING`
- `PR_STL_UNSUPPORTED_OR_MISSING`, `PR_LOW_TRIANGLE_COUNT_WARNING`, `PR_HIGH_TRIANGLE_COUNT_WARNING`
- `PR_MANIFOLD_NOT_VERIFIED`, `PR_DIMENSIONS_NOT_VERIFIED`, `PR_SUPPORT_ORIENTATION_REVIEW`
- `MISSING_FILE_REFERENCE`, `UNSUPPORTED_EXTENSION`, `MACHINE_EXTENSION_MISMATCH`
- `MISSING_DESIGN_INTENTION`, `DRIVE_LINK_REFERENCE_ONLY`, `DRIVE_LINK_INACCESSIBLE`
- `EMAIL_PREVIEW_ONLY`, `PUBLIC_DEMO_SESSION_ONLY`

Each entry stores student meaning, why it matters, what to check, how to fix, related concept, technician wording, severity guidance, and whether the evidence is detected/possible/unsupported/metadata-only.

## Protected Prompts

Regression tests now protect the original weak-answer class:

- `Why is this issue important?`
- `Why is this important?`
- `What does this mean?`
- `How do I fix it?`
- `What should I do next?`
- `What should I check?`
- `Can I submit now?`
- `Explain this simply.`

The broader question bank also protects realistic prompts across roles:

- Student study: `What should I learn next?`, `Quiz me.`, `Give me a 5-minute plan.`, `What is vector vs raster?`
- Student file analysis: `What did the analysis actually inspect?`, `What did it not inspect?`, `Can AI fully check my file?`
- Student workflow: `What does my RL-DEMO ID mean?`, `Why is no real email sent?`, `How do I resubmit?`
- Technician: `Which issue code should I use?`, `What still needs manual checking?`, `Does this analysis approve the file?`
- Teacher: `How do I use issue trends without grading?`, `What reflection evidence should I review?`
- Admin/Judge: `Where is data stored?`, `Is public demo safe?`, `Why is SCHOOL_INTERNAL disabled?`, `Why is this not just a chatbot?`, `What is real versus demo?`

Post-deployment spot checks confirmed:

- `Why is this issue important?` with `LC_OPEN_PATHS` explains meaning, why it matters, what to check, and the technician boundary.
- `How do I fix it?` with `LC_RASTER_IMAGE` gives a concrete vector/raster fix path.
- `Can I submit now?` with a file-analysis issue distinguishes preparation evidence from approval.
- `What should I check before laser cutting?` returns the specific laser checklist instead of a generic page fallback.
- `Where is data stored?` explains browser session storage in `PUBLIC_DEMO` and Sheet-backed storage only after configured `SCHOOL_INTERNAL`.
- `Why is this not just a chatbot?` explains the embedded Learn -> Check -> Submit -> Revise -> Reflect workflow.
- `What is real versus demo?` explains `PUBLIC_DEMO` versus `SCHOOL_INTERNAL` without implying production readiness.

## Question Bank And Rubric

- `READYLOOP-AI-QUESTION-BANK.md` lists the representative prompts used for regression coverage.
- `READYLOOP-AI-ANSWER-RUBRIC.md` defines direct-answer, context-use, next-action, limitation, and human-boundary requirements.
- `tests/readyloop-ai-question-bank.test.mjs` runs representative prompts through the deterministic Ask Coach guard and blocks dead fallbacks or unsafe claims.

## Boundaries Preserved

- Ask Coach does not approve, reject, grade, schedule, fabricate, or replace staff.
- Ask Coach does not claim hidden Drive-content inspection.
- File-analysis answers distinguish detected, possible, unsupported, metadata/reference, and content-analysis states.
- Public demo context remains sample/session-only.

## Remaining Limitations

- The selected Pre-Submit issue is stored as safe browser-session context for the Ask panel; it is not a production record.
- Without a selected issue, concept, analysis result, or current submission, the answer remains general but still actionable.
- Deeper geometry validation still requires external parser/slicer review and technician judgement.
## Whole-System Refinement Note - 2026-05-01

- Ask Coach context refresh now includes selected issue code, latest analysis mode/issues, selected submission, and current status in the conversation key.
- This prevents a user from navigating from one issue/status/analysis result to another while the panel keeps an older thread as if it were still current.
- If no specific context exists, Ask Coach still gives general IB Design Technology fabrication guidance rather than a dead fallback.

## End-to-End Product QA Addendum - 2026-05-02

The final product QA pass confirms that Ask Coach coverage remains broad across the complete public-demo path:

- Student prompts: issue importance, meaning, fix steps, submit readiness, analysis scope, reflection drafting, concept quiz, and technician questions.
- Technician prompts: issue code selection, send-back note drafting, manual checks, disabled actions, analysis reliability, and no automated approval.
- Teacher prompts: reteach priority, analysis warnings as non-grades, reflection evidence, and supportive nudge drafting.
- Admin prompts: public-demo safety, next safe action, missing config, Drive inspection boundary, live-student blockers, and school IT review.
- Overview prompts: ReadyLoop purpose, real versus demo, not-just-chatbot framing, and limitations.

Expected answer quality remains unchanged: direct answer, safe context where available, one next action, honest limitation, and human decision boundary where relevant.
