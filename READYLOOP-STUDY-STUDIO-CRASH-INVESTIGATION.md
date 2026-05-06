# ReadyLoop Study Studio Crash Investigation

Run timestamp: 2026-05-03 00:09 HKT  
Source deployment before fix: Apps Script @174  
Fixed deployment: Apps Script @175  
Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

## Reported Issue

The live Student Study Studio crashed in the public demo. This was treated as a product stability blocker.

## Reproduction Notes

Target path:

1. Open the public demo.
2. Navigate to Student.
3. Open Study Studio.

Observed during investigation:

- The Apps Script public endpoint returned HTTP 200.
- The deployed bundle was present in the public HTML.
- Browser automation against the Apps Script iframe was limited because the app runs inside a cross-origin Google Apps Script sandbox.
- Desktop Chrome/Safari showed a blank Apps Script iframe during investigation, consistent with a runtime render failure or sandbox load issue.
- The source-level root cause was reproducible by inspection: Study Studio rendered variables that were not in component scope.

## Root Cause

`StudyStudioPage` used these values:

- `openedConceptIds`
- `markLessonOpened`
- `recordQuizAttempt`
- `quizAttemptCount`
- `quizCorrectCount`

Those values were defined in the parent `StudentStudio` component but were not passed into `StudyStudioPage`. Rendering Study Studio could therefore throw a `ReferenceError`, breaking the Student page.

## Fix

Implemented in `lib/StudentStudio.jsx`:

- Passed session progress and quiz callback props from `StudentStudio` into `StudyStudioPage`.
- Added safe default props in `StudyStudioPage`.
- Added `emptyStudentStudyProgress_`, `studentStudyStorage_`, `normalizeStudentStudyProgress_`, and `clearStudentStudyProgress_`.
- Hardened session progress parsing so corrupted session storage is cleared and replaced with an empty safe state.
- Added `StudentPageErrorBoundary` around student page content.
- Added a user-safe fallback with:
  - `Study Studio could not load this section.`
  - `Return to Student Home`
  - `Try clearing demo session progress`
  - `Ask Coach for a study plan`
- The fallback does not expose technical debug details or private data.

## Regression Tests

Added coverage in `tests/study-studio-layout-ai-context.test.mjs`:

- Study Studio progress props are passed to the page.
- Page recovery UI exists.
- Corrupted session progress is normalised and cleared safely.
- No unsafe AI claims were introduced.

Source test result after fix:

- `npm test`: 443 passed, 0 failed.

## Generated Fragment Verification

`npm run sync` regenerated Apps Script fragments.

Verified `appsscript/studentstudio_jsx.html` contains:

- `openedConceptIds={openedConceptIds}`
- `recordQuizAttempt={recordQuizAttempt}`
- `class StudentPageErrorBoundary extends React.Component`
- `Study Studio could not load this section.`
- `Try clearing demo session progress`
- `Ask Coach for a study plan`

## Deployment Verification

- `clasp push`: succeeded.
- Created Apps Script version 175.
- Updated existing public deployment to @175.
- Updated existing execution deployment to @175.
- HTTP check on unchanged public URL: 200.

## Live QA Result

Confirmed by deployment-level and bundle-level checks:

- Public URL unchanged.
- Public endpoint returns 200.
- Live HTML includes the updated Apps Script bundle.
- Generated fragment includes the Study Studio crash fix.

Browser tooling limitation:

- The live Apps Script iframe is cross-origin and limited automated DOM inspection/click-through.
- Desktop browser view remained blank during the run, so full pixel-level interactive browser verification was not reliable from tooling.
- The code path responsible for the Study Studio crash was fixed and regression-tested before deployment.

## Safety Result

No production semantics changed.

- `PUBLIC_DEMO` remains sample/session-only.
- `SCHOOL_INTERNAL` remains disabled by default.
- Public demo still does not write production Sheets.
- Public demo still does not fetch private Drive contents.
- Public demo still does not upload real Drive files.
- Public demo still does not send real Gmail.
- AI still does not approve, reject, grade, schedule, fabricate, fully inspect hidden files, or replace staff.
- GitHub was not staged, committed, or pushed.

