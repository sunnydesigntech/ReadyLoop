# Phase 2 Teacher Learning Signals

## Purpose

Phase 2 adds concept-aware learning visibility for teachers and admins so the system is not only showing queue movement.

## Teacher-facing signals now available

In `lib/RoleViews.jsx`, `TeacherOverview` now shows:

- top concept struggle areas
- repeated issue-code hotspots
- a suggested reteach focus
- students repeating the same issue family when supported by data
- evidence of students applying feedback across later ready jobs

## Admin-facing signals now available

In `lib/Admin.jsx`, `AdminOps` now shows:

- top concept struggle areas across the system
- repeating misconception signals
- evidence of students applying feedback

## How to interpret these signals

- these are pattern indicators, not grades
- `top concept struggle areas` suggest what to reteach to a class or cohort
- `repeating misconception` suggests a student may need human intervention or a mini-conference
- `applying feedback` suggests evidence of learning transfer after revision

## What remains intentionally simple

- no time-series analytics
- no fake mastery percentages
- no teacher-facing AI summary generator
- no persistent mastery profile yet

## Why this is competition-relevant

These additions make the product easier to defend as a learning platform because staff can now see concept-level patterns emerging from real workshop evidence rather than only operational status.