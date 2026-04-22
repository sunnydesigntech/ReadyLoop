# Phase 10 — Changes

## Scope

Focused on the student-facing learning journey:

- homepage / student landing
- pre-submit coaching
- revision clinic clarity
- bounded AI coach tone

## Files changed

- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/App.jsx`
- `lib/data.jsx`
- `lib/ai.jsx`
- `lib/tokens.css`
- `prompts/ask-sidekick.md`
- `appsscript/AI.gs`

## Key outcomes

- clearer 3-layer homepage flow
- fewer visible route cards at once
- stronger project-vs-support separation
- better visual guidance around workflow stages
- machine-perspective coaching in submission
- clearer preview-marker story in revision
- calmer Ask entry point for students
- AI sidekick prompt updated to `5.1` with more scan-friendly coaching style

## Validation

- Full local test suite passed after the changes
- Frontend was synced into `appsscript/*_jsx.html`

## Remaining limits

- The student pages are materially calmer than before, but the deeper progress surfaces are still feature-rich and can be reduced further in a later polish pass
- The current pass does not change schema
