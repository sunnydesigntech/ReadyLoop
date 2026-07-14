# Phase 2 Changes

## Files changed

- `lib/data.jsx`
- `lib/StudentHome.jsx`
- `lib/NeedsFixView.jsx`
- `lib/App.jsx`
- `lib/ai.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `appsscript/AI.gs`
- `prompts/ask-sidekick.md`
- `tests/ai-guidance.test.mjs`
- `tests/learning-model.test.mjs`
- synced `appsscript/*_jsx.html`

## Features implemented

- structured issue-to-concept learning metadata across all issue codes
- reusable issue family model
- reusable student progress derivation helper
- reusable class learning signal helper
- student progress cards based on real issue/workflow evidence
- current learning focus and recommended next review in the student hub
- stronger needs-fix revision clinic with DT terms, concept meaning, related checks, and next study step
- richer Ask context contract and safer learning-coach fallback responses
- teacher concept struggle and improvement signals
- admin learning visibility panel

## Tests added or updated

- updated `tests/ai-guidance.test.mjs`
  - richer Ask payload forwarding
  - resubmission guidance from related checks
  - vocabulary reinforcement from learning context

- new `tests/learning-model.test.mjs`
  - issue metadata enrichment
  - sparse-data safety for student profile
  - student current-focus inference
  - class learning-signal derivation

## Validation

- edited-file error check: no errors reported in changed files
- frontend sync: `node scripts/sync-to-appsscript.mjs`
- full test suite: `node tests/run.mjs`
- result: `209 passed, 0 failed`

## Constraints preserved

- hardened auth boundaries preserved
- role scoping preserved
- safe demo/public behaviour preserved
- AI remains bounded and non-decisional
- deterministic fallback remains active and safe

## Not done yet

- persistent concept library beyond issue-linked learning units
- fuller teacher learning analytics
- student mastery map over time
- reflection transcript after revision/completion
- stronger curriculum progression model for later competition packaging

## Next best Phase 3 move

Build a real concept library and mastery map on top of the Phase 2 issue-family and progress foundations, rather than adding more isolated UI surfaces.