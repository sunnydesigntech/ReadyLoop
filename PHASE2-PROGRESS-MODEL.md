# Phase 2 Progress Model

## Purpose

Phase 2 adds a lightweight but real progress layer so students can see learning state, not only queue state.

The progress model is derived from existing evidence in jobs data. It does not invent grades or fake analytics.

## Progress dimensions used

- `cad_cam_understanding`
- `machine_literacy`
- `file_readiness`
- `revision_skill`
- `fabrication_vocabulary`
- `submission_readiness`
- `self_correction_habits`

## How progress is inferred

The product now derives progress from:

- issue codes encountered
- issue families encountered
- active open revision issues
- jobs that cleared review or moved beyond review
- machines and machine types explored
- DT vocabulary surfaced by issue metadata
- repeated issue-family patterns

## What is real

- counts of issue-linked signals
- counts of active blockers
- ready-job counts
- revision-round counts
- vocabulary terms surfaced from real issue metadata
- repeated misconception signals
- current concept focus from the latest open revision

## What is approximate

- the status labels on progress cards such as `Current focus`, `Building`, and `Applying`
- the evidence interpretation that an older surfaced issue with no current blocker may indicate progress

These are intentionally framed as derived signals, not mastery claims.

## Student-facing surfaces added

The student now sees, in `lib/StudentHome.jsx`:

- progress dimension cards
- current learning focus
- recommended next review focus
- repeated misconception alert when supported by history
- DT terms connected to progress signals

## Teacher/admin visibility

The same data layer also supports class-level and system-level signals via `deriveClassLearningSignals(jobs)`.

## Honest boundary

This model is evidence-first, not analytics-first. It works because it derives from real issue and workflow data already in the system.