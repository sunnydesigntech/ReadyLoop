# Phase 1 Changes

## Goal

Shift the runnable product from a workflow-first dashboard into a learning-first DT self-study experience without breaking the existing submission, review, and queue logic.

## Implemented Changes

### Student learning hub

- Reframed the top-level student landing from `Student workspace` into `DT learning studio`.
- Changed the hero copy so the primary promise is concept understanding, guided revision, and fabrication judgement.
- Reordered top actions so learning and revision entry points appear before raw submission where appropriate.
- Added `What to learn next` concept cards driven by year level and real issue-history patterns.
- Added a `Learning snapshot` panel so the home page shows concept progress and revision context, not only workflow data.

### Contextual Ask support

- Added seeded Ask entry points from learning cards and revision surfaces.
- Wired student history and current-job context from `App.jsx` into the Ask panel.
- Updated `lib/ai.jsx` so `askSidekick` now sends `history_json` and `current_job_json`, matching the server-side prompt contract.
- Kept AI bounded to explanation and study support only.

### Submission and revision reframing

- Reframed `SubmissionForm` as the start of a feedback loop rather than a pure upload form.
- Updated labels and helper copy to emphasise why rules exist and what the student is trying to learn.
- Reframed `NeedsFixView` as a concept-rich revision clinic with explicit learning-focus chips and stronger revision language.
- Changed issue-card follow-up from a generic Ask action to `Ask about this concept`.

### Status and teacher framing

- Added a learning-oriented `Use the wait time well` block to `StatusView`.
- Retitled the teacher landing to `Class learning pulse`.
- Updated the public overview narrative so the competition story leads with self-study and learning access rather than queue administration.

### Branding

- Updated the top bar brand to `DT Learning Studio`.
- Renamed the Ask button to `Ask learning guide`.

## Files Touched

- `lib/AppBar.jsx`
- `lib/App.jsx`
- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/RoleViews.jsx`
- `lib/ai.jsx`
- `appsscript/*_jsx.html` via sync
- new markdown reports in the repo root

## Validation

- Synced `lib/*` changes into `appsscript/*_jsx.html` using `node scripts/sync-to-appsscript.mjs`.
- Ran the test suite with `node tests/run.mjs`.
- Result: `200 passed, 0 failed`.

## Residual Gaps After Phase 1

- The product still does not have a full concept library or mastery transcript.
- IB DT alignment is now documented, but not yet fully surfaced in the UI as explicit tags or progress maps.
- Teacher and admin surfaces are still more operational than pedagogical.
- Reflection capture and evidence export remain Phase 2 / Phase 3 work.

## Outcome

Phase 1 makes the live product much more honest about what it already does well: guided understanding, structured revision, bounded AI support, and learning through authentic workshop feedback.