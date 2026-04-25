# Phase 11 — Student Flow Simplification

## Goal

Reduce lower-page density in the student experience so learners see one clear next move instead of several equally loud panels.

## Main changes

- turned the lower half of the student homepage into a guided one-lane-at-a-time journey
- kept `Start here` and `My next step` as the main entry points
- moved deeper study, mistakes, pre-submit checks, and progress into explicit journey lanes
- kept deeper detail available, but behind intentional reveal states instead of showing everything in sequence

## Files touched

- `lib/StudentHome.jsx`

## User-facing effect

- students are not asked to read study, mistakes, submission prep, and progress all at once
- the page now behaves more like a studio coach choosing the next lane, not a dashboard stacking sections
- optional depth still exists, but it is quieter and easier to ignore until needed

## Limits

- this phase does not remove any learning data or coaching logic
- this phase does not change backend schema or persistence