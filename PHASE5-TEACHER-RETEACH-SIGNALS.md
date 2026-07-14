# Phase 5 — Teacher Reteach Signals

## Goal

Make teacher/admin panels feel more like instructional support and less like passive analytics.

## What changed

- `lib/data.jsx`
  - instructional priorities now expose an `evidenceStageLabel`
  - reflection signals now include meaningful / generic quality counts
- `lib/RoleViews.jsx`
  - teacher instructional-priority ladder now shows whether a priority is:
    - exposure-led
    - reflection-backed
  - reflection engagement copy now distinguishes meaningful evidence from quick notes
- `lib/Admin.jsx`
  - admin learning signals now surface the same quality distinction system-wide

## Why this matters

A good reteach signal should answer:

- what concept needs attention
- how many students are affected
- whether it is still active
- whether students are only encountering the concept or already starting to apply it

That is more useful for a teacher than a flat “top issue list”.

## Competition value

This strengthens the claim that the platform improves pedagogy, not only workflow visibility.
