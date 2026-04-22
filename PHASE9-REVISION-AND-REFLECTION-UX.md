# Phase 9 — Revision and Reflection UX

## What was already real

- The revision clinic already had:
  - a strong page-level sequence
  - issue cards
  - checklist progress
  - saved student reflection
- The gap was inside each issue card:
  - strong diagnosis and fix support
  - weaker “what this teaches you” pacing

## What changed

### `/Users/wcchun/Documents/DT Fabrication Dashboard/lib/NeedsFixView.jsx`

- Added a fourth issue-card tab:
  - `Reflect`
- The reflect tab now shows:
  - what this issue teaches you
  - what changed in the file
  - what to check earlier next time
  - what good looks like now
  - the DT terms the student should now be able to use
- Added a bounded AI action:
  - “Ask how to phrase this reflection”
- Kept page-level reflection prompts below the diagnosis/fix flow so the student reflects after understanding the change.

## Why this matters

- Returned work now reads more clearly as guided improvement, not just a failure report.
- Each issue can become a small learning cycle:
  1. understand
  2. fix
  3. get help
  4. reflect
- This better supports:
  - revision literacy
  - concept retention
  - reflective learning habits

## No schema change

- Reflection persistence already existed.
- This phase only improved pacing and use of that existing reflection seam.
