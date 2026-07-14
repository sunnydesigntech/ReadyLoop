# Phase 21 Changes

## Scope

Phase 21 focused on:

1. AI / coach content completion
2. coach-flow smoothness
3. student-facing image asset audit

## Source changes

- `lib/StudentStudio.jsx`
  - added `coachPromptForFaq_`
  - expanded CardQuest scenario library
  - replaced remaining inconsistent coach prompts with shared prompt helpers
  - improved support / reflection / concept / revision / pre-submit coach entry consistency
- `lib/SubmissionForm.jsx`
  - added `submissionCoachPrompt_`
  - fixed no-context coach actions in the guided upload flow
- `lib/ai.jsx`
  - bumped sidekick prompt version to `5.4`
  - added fallback coverage for duplicate lines, orthographic/isometric, pre-submit value, reflection value, and support drafting
- `prompts/ask-sidekick.md`
  - bumped to `5.4`
  - aligned prompt instructions to the bounded learning-coach flow
- `tests/student-ui-interactions.test.mjs`
  - added regression coverage for new prompt helpers, scenario set, and sidekick prompt version

## New docs

- `PHASE21-AI-COACH-CONTENT-COMPLETION.md`
- `STUDENT-IMAGE-ASSET-AUDIT.md`

## Expected product outcome

The student should now experience the coach as one coherent system:

- answer
- get misconception help
- see one concept refresher
- retry
- move into the next DT action

without the tone shifting between pages.
