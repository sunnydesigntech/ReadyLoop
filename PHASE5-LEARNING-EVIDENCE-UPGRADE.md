# Phase 5 — Learning Evidence Upgrade

## Goal

Make the learning evidence model easier to read honestly.

The system already had concept coverage, mastery bands, and reflection persistence. Phase 5 strengthens the meaning of those signals so students and judges can see the difference between:

- exposure to a concept
- active revision around a concept
- demonstrated understanding shown through later ready work or reflection

## What changed

- `lib/data.jsx`
  - concept signals now expose:
    - `exposureCount`
    - `demonstratedCount`
    - `evidenceStageLabel`
  - evidence summaries now describe exposure vs demonstrated signals explicitly
  - student evidence ledger now includes:
    - demonstrated concepts
    - active blockers
    - reflection quality
- `lib/StudentHome.jsx`
  - mastery cards now show exposure vs demonstrated evidence
  - concept explorer now shows an evidence-stage label
  - student evidence copy now explains that evidence is not the same as a grade

## Why this matters

This makes the product read more like a learning system than a dashboard.

Students can now see:

- what has merely surfaced in feedback
- what is still actively blocking a submission
- what the system can honestly call applied evidence

## Competition value

This supports the Stream 1 story because the GenAI layer is operating inside a real evidence model rather than free-floating chat or fake scores.
