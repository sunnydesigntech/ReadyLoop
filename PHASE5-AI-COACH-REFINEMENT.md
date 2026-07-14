# Phase 5 — AI Coach Refinement

## Goal

Make the bounded sidekick behave more like a DT learning coach while preserving the same safety boundary.

## What changed

- Ask-sidekick prompt/version moved to `5.0`
  - `lib/ai.jsx`
  - `appsscript/AI.gs`
  - `prompts/ask-sidekick.md`
- new deterministic fallback behaviors:
  - plain-language CAD vs CAM comparison
  - plain-language vector vs raster comparison
  - honest explanation of exposure vs demonstrated understanding
  - stronger “understand → check → revise → reflect” resubmission scaffold

## What did not change

The AI still does not:

- approve or reject work
- change workflow state
- grade students
- replace teacher or technician judgment

## Why this matters

For the competition story, the strongest AI claim is not “smarter chat”.
It is:

- bounded
- explainable
- context-aware
- educationally useful
- honest about evidence limits
