# Phase 11 — Revision Studio Refinement

## Goal

Make returned-work coaching feel calmer and more sequential, especially after the student lands on a dense revision page.

## Main changes

- added a page-level repair mode with four stages: `Understand`, `Fix`, `Reflect`, and `Upload`
- kept issue cards intact, but stopped showing preview, reflection, and re-upload surfaces all at once
- preserved technician diagnosis, preview markers, and reflection prompts behind stage-based pacing
- auto-advance only happens when the checklist is complete, so student-controlled pacing remains intact

## Files touched

- `lib/NeedsFixView.jsx`

## User-facing effect

- the revision clinic now behaves more like a guided repair studio than a long stacked document
- students can focus on understanding first, then fixing, then reflecting, then uploading
- resubmit becomes the final stage instead of a button competing with everything else on the page

## Limits

- no changes to issue-code templates
- no changes to reflection storage