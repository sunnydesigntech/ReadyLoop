# Phase 27 Live Deployment QA

Public deployment tested:
https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

## Method

- Used the live Apps Script deployment in Google Chrome as the source of truth.
- Used `curl -L` only to confirm HTTP status and deployment response.
- Used local source inspection only after a live symptom was observed.

## Live Checks

- Public URL returned HTTP 200.
- Student home rendered from the deployed Apps Script build.
- Student route navigation worked for Home, My Journey, and Pre-Submit Check during live smoke.
- CardQuest demo opened from the deployed build, showed the scripted misconception flow, and closed with Escape.
- My Journey step cards acted as real buttons in the deployed build.
- Pre-Submit Check issue demo opened the CardQuest misconception flow.
- Admin `Users & roles` showed a read-only permission state instead of a crash.
- Admin permission error masking was verified live after version 106: full emails are masked.

## Live-Only Issue Found

Chrome's accessibility tree still exposed Ask Coach panel content while the panel was visually closed. This happened because the panel stayed mounted off-screen with `transform: translateX(100%)`.

## Fix

The Ask Coach panel now returns `null` while closed, so hidden controls are not exposed to assistive tech or keyboard focus. When open, it is a proper dialog with Escape close and focus restoration.

Role switching also closes Ask Coach and clears seeded prompts, preventing stale student context from carrying into teacher/admin/overview role checks.

## Remaining Notes

The public Apps Script deployment remains the final QA target. Local preview is only used for debugging source-level implementation details.
