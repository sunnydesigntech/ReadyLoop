# Phase 9 — Student Studio Redesign

## What was already real

- The repo was already learning-first rather than submission-first.
- The student side already had:
  - mastery and evidence signals
  - study pathways
  - a concept explorer
  - a pre-submit coach
  - a revision clinic with reflection persistence
- The main remaining problem was pacing:
  - too many equal-weight surfaces
  - too many “features” visible before the first learning decision
  - strong content, but not yet enough guided flow

## What changed

### `/Users/wcchun/Documents/DT Fabrication Dashboard/lib/StudentHome.jsx`

- Reworked the page into a clearer long-scroll studio:
  1. Start here
  2. Study studio
  3. Common mistakes gallery
  4. Check before submission
  5. My learning progress
- Added explicit learning-route cards:
  - Learn DT foundations
  - Learn laser cutting
  - Learn 3D printing
  - Check before submission
  - Fix and improve returned work
  - Track your learning progress
- Added calmer “today” logic:
  - one primary next action
  - limited secondary actions
  - fewer equal-priority first-screen choices
- Moved deeper content behind clearer reveals:
  - full studio opening
  - mission disclosure
  - concept library toggle
  - detailed progress toggle
- Improved route actions so “open study studio” and similar actions now move the student into the right section instead of only toggling state.

## Why this matters

- The page now behaves more like a self-study studio than a feature directory.
- The student can decide one thing at a time:
  - where to start
  - what to study now
  - what mistake to avoid
  - whether deeper evidence is needed
- This reduces dashboard feel and improves the competition story:
  - AI-supported learning
  - guided progression
  - student self-direction

## What remains for later

- Add stronger visual differentiation between pathway families if a later polish phase focuses on styling.
- Add richer in-page examples or media if the product later grows beyond text-and-card learning support.
