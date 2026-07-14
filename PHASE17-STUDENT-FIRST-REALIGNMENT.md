# Phase 17 Student-First Realignment

## What was wrong before

The student shell was structurally close to the intended Learning Studio direction, but two route-level mismatches weakened the experience:

- `My Journey` did not resolve cleanly through the allowed student page list in `App.jsx`.
- The `journey` route in `StudentStudio.jsx` rendered the same page as `progress`, so students did not get a distinct growth-path view.
- The main homepage action for submission dropped students into the submission tracker instead of the guided upload-and-learn flow.
- The navigation label for the tracker page still read as `Submit`, which blurred the difference between:
  - submitting a file now
  - reviewing existing submissions

These issues made the product feel more like a workflow dashboard than a clear learning studio.

## What changed

- Added `journey` to the student page whitelist in `lib/App.jsx`.
- Routed `journey` to `JourneyPage` instead of `ProgressPage` in `lib/StudentStudio.jsx`.
- Changed the homepage `Submit a file` quick action to open the guided `submit` flow directly.
- Renamed the left-nav tracker item from `Submit` to `Submissions`.

## Why this is better for students

- Students now get a distinct `My Journey` page that shows growth stages, wins, goals, and tasks.
- The most important submit action now behaves like a calm learning checkpoint rather than a status tracker.
- The navigation is easier to understand:
  - `Submit a file` means begin a guided upload
  - `Submissions` means review attempts, progress, and outcomes

## Why this is better for competition fit

The competition story is stronger when the UI visibly teaches through the workflow. These fixes make the student journey read more clearly as:

Learn -> Check -> Submit -> Improve -> Reflect

instead of:

Dashboard -> Queue -> Status

## What still remains

- A final visual QA pass on viewport density and card rhythm across all student pages.
- More browser-level validation against the approved mockup screenshots after deployment.
