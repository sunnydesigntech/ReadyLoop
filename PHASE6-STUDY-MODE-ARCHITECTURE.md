# Phase 6 — Study Mode Architecture

## Core idea

Study mode is implemented as a student-facing mode layer on top of the existing learning profile, not as a separate data silo.

## Shared model additions

- `lib/data.jsx`
  - `STUDY_PATHWAYS`
  - `STARTER_ISSUES_BY_YEAR`
  - `buildStudyPathways_()`
  - `buildCommonMistakeGallery_()`
  - `derivePreSubmissionCoach_()`

## Student profile additions

`deriveStudentLearningProfile()` now also returns:

- `studyPathways`
- `commonMistakes`
- `onboardingMissions`

## Why this architecture is strong

- no schema change was needed
- no auth boundary changed
- no duplicate source of truth was created
- study mode stays grounded in the same real evidence model
- the same data can support:
  - student browsing
  - pre-submit coaching
  - AI context
  - future dedicated study routes

## Next-step architecture option

If Phase 7 happens, the strongest next move is a dedicated route for study mode rather than only a tab inside student home.
