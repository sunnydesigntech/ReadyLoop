# Phase 26 Changes

Phase 26 completed the usability bug fix, CTA consistency, hitbox/accessibility polish, and readability finalisation pass requested after Phase 25.

## Source Changes

- `lib/StudentStudio.jsx`
  - Made My Journey step cards real route controls.
  - Added a scroll-triggered Back to top control.
  - Added `TERM_HINTS`, term aliases, and a reusable `TermHint` component.
  - Updated quick check behaviour so answer checking requires a selected option.
  - Improved CardQuest AI demo close behaviour, Escape handling, backdrop close, and focus handling.
  - Normalised student CTA labels to the Phase 26 vocabulary.

- `lib/AppBar.jsx`
  - Renamed the global learning guide CTA to "Ask Coach".

- `lib/SubmissionForm.jsx`
  - Renamed the guided submission coach demo CTA to "Try Demo".

- `lib/Admin.jsx`
  - Added demo/public privacy helpers for masking emails and names.
  - Masked Admin Users and Audit actor identity fields in demo/public contexts.
  - Added visible demo privacy labelling.

- `lib/tokens.css`
  - Made the student sidebar independently scrollable on long laptop viewports.
  - Added styling for the Back to top control.

## Tests

- Added `tests/phase26-usability.test.mjs`.
- Updated `tests/student-ui-interactions.test.mjs` for the new CTA vocabulary.
- Full suite result during implementation: `257 passed, 0 failed`.

## Deployment Notes

This phase must be synced into the Apps Script fragments before deployment so the public build receives the updated usability and CTA fixes.
