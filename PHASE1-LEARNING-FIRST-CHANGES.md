# Phase 1 Learning-First Changes

## Scope

This round focused on safe repositioning and learning-first IA without breaking production workflow logic.

## Exact Changes Implemented

### Student home and learning hub

- reframed student landing as `DT learning studio`
- added concept-focused hero copy
- added learning snapshot
- added issue-derived concept cards
- added explicit CAD/CAM teaching section
- added machine learning pathway section

### Ask / AI guidance

- renamed Ask to `Ask learning guide`
- wired Ask seed prompts from multiple learning surfaces
- fixed client-to-server Ask context contract
- passed `history_json` and `current_job_json`
- improved deterministic fallback to use current-job context

### Submission and revision

- reframed submission as guided practice and feedback loop
- strengthened learning-oriented submission copy
- reframed needs-fix as revision clinic
- surfaced learning-focus chips in the clinic

### Status and overview

- added learning prompts to status view
- updated teacher framing to `Class learning pulse`
- updated public overview copy to foreground self-study and bounded AI support

### Reports added

- `FULL-LEARNING-FIRST-INSPECTION.md`
- `COMPETITION-FIT-GAP-ANALYSIS.md`
- `IB-DT-SELF-STUDY-ALIGNMENT.md`
- `AI-LEARNING-SYSTEM-ARCHITECTURE.md`
- `IMPLEMENTATION-ROADMAP-LEARNING-FIRST.md`
- `PHASE1-LEARNING-FIRST-CHANGES.md`

## Files Changed In Code

- `lib/App.jsx`
- `lib/AppBar.jsx`
- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/RoleViews.jsx`
- `lib/ai.jsx`
- `tests/ai-guidance.test.mjs`
- synced `appsscript/*_jsx.html`

## Tests Run

- static error check on edited source files
- `node scripts/sync-to-appsscript.mjs`
- `node tests/run.mjs`

## Remaining Work

- concept library
- explicit progress model
- teacher concept analytics
- reflection transcript
- repo-wide documentation unification around the new product story

## Result

The product now reads much more clearly as a learning-first AI-supported DT self-study platform, while preserving the hardened auth, workflow, and human-decision architecture already present in the repo.