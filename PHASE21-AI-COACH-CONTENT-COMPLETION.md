# Phase 21: AI Coach Content Completion

This pass focused on finishing the bounded learning-coach layer rather than changing the product architecture.

## Goals

- Make every coach / AI / demo / walkthrough entry feel like the same bounded coach
- Keep the flow low-pressure and student-facing
- Standardise around:
  - student intent
  - one likely misunderstanding
  - why it matters in DT / fabrication
  - one key concept
  - one practical fix or self-check
  - one retry or next move

## What changed

### Shared prompt helpers

Added shared helpers in `lib/StudentStudio.jsx` for:

- `coachPromptForConcept_`
- `coachPromptForIssue_`
- `coachPromptForPreSubmit_`
- `coachPromptForSupportDraft_`
- `coachPromptForReflection_`
- `coachPromptForNextMove_`
- `coachPromptForFaq_`

These are now used to keep tone and structure consistent across:

- Home coach actions
- Study Studio prompts
- Pre-Submit walkthroughs
- Revision Clinic support
- Concepts prompts
- Progress “what next” prompts
- Reflection revisit / next-step prompts
- Help / support drafting actions

### CardQuest scenario library expansion

Expanded the reusable demo scenario set to include:

- CAD vs CAM
- Vector vs Raster
- Open Path
- Line Colour
- Text to Curves
- STL Manifold
- Supports / Orientation
- Double Lines
- Kerf / Fit
- Material Thickness / Dimensions
- Orthographic vs Isometric
- Why Pre-Submit Matters
- Why Reflection Matters

Each scenario now carries:

- `studentIntent`
- misconception explanation
- concept refresher
- retry hint
- apply-next-step message

### Submission coach prompts

`lib/SubmissionForm.jsx` now uses structured prompts for:

- Ask upload guide
- Show me why
- Open learning guide
- Ask what this machine checks
- Demo the AI coach

This removes the remaining no-context coach entry points from the guided upload flow.

### Prompt spec version bump

Updated `prompts/ask-sidekick.md` to version `5.4` and tightened the reply structure to better match the in-product coach experience.

### Fallback sidekick coverage

Updated `lib/ai.jsx` fallback handling so it responds more coherently to:

- double / duplicate lines
- orthographic vs isometric
- why pre-submit matters
- why reflection matters
- support drafting help

## Result

The AI layer now reads as one bounded learning coach across the student system instead of several slightly different helpers.
