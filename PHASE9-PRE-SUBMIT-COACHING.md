# Phase 9 — Pre-Submit Coaching

## What was already real

- The product already had a pre-submit coach derived from:
  - year level
  - machine
  - pathway
- The coach already produced checks and common mistakes.

## What changed

### `/Users/wcchun/Documents/DT Fabrication Dashboard/lib/data.jsx`

- Expanded structured study-pathway metadata with:
  - `entryQuestion`
  - `whatYouWillLearn`
- Expanded common mistake entries with richer teaching fields:
  - `whatStudentsOftenDo`
  - `whyItFails`
  - `conceptBehindIt`
  - `howToFix`
  - `howToCheckNextTime`
  - `nextLearningStep`
- Expanded pre-submit coach checks with:
  - `whyItMatters`
  - `quickChecks`
  - `terms`

### `/Users/wcchun/Documents/DT Fabrication Dashboard/lib/SubmissionForm.jsx`

- Added a calmer “Before you upload this…” self-check card inside the form.
- Converted coach content toward short questions, terms, and visible self-check bullets.
- Kept deeper explanation in the side rail instead of front-loading everything.
- Reframed the page from warning-first to coaching-first.
- Improved the “avoid this” panel so each mistake teaches:
  - what students often do
  - why it fails
  - what to check next time
  - what the DT lesson is

## Why this matters

- Submission now feels like the end of a learning pass, not the start of one.
- The student sees likely failure points before human review.
- The system teaches file readiness using DT vocabulary and machine logic rather than generic reminders.

## Validation note

- Learning-model tests now explicitly assert that:
  - pathways expose entry questions and learning outcomes
  - mistake cards expose richer teaching structure
  - coach checks expose structured bullets and DT terms
