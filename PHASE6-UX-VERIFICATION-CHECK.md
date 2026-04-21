# Phase 6 UX Verification Check

Repository inspected: `/Users/wcchun/Documents/DT Fabrication Dashboard`

Verification date: 2026-04-21

## 1. What is confirmed

- Working tree was clean at the start of this phase.
- `HEAD` at verification start was `7f9626a2`.
- Current full test result from the working tree is `219 passed, 0 failed`.
- The learning-first seam is real in code, not only in docs:
  - mastery / evidence / reflection layers exist
  - study mode exists
  - common mistakes mode exists
  - pre-submission coaching exists
- `student_reflection_json` is present in the Apps Script Jobs schema and codec.
- Reflection persistence is wired end to end:
  - schema in `appsscript/Config.gs`
  - row read/write in `appsscript/Jobs.gs`
  - shims in `appsscript/Code.gs`
  - client API in `lib/api.jsx`
  - student UI in `lib/NeedsFixView.jsx` and `lib/App.jsx`
- AI prompt alignment is still real:
  - `ask_sidekick` is on version `5.0` in `lib/ai.jsx`
  - `appsscript/AI.gs`
  - `prompts/ask-sidekick.md`
- The current student surfaces are pedagogically stronger than the older workflow-first versions:
  - concept-linked cards
  - reflection evidence
  - common mistake teaching
  - year-level rule framing
  - machine-specific study pathways

## 2. What is partial

- The product is clearly more learning-first than before, but the student experience still feels like several good panels stacked together rather than one paced learning journey.
- Study mode exists, but it still exposes too many concepts and sections at once.
- Pre-submission coaching exists, but it still reads as attached guidance beside a form, not yet as a calm coach-led preflight.
- The revision clinic is supportive, but still visually heavy in places because the file preview, issue cards, reflection prompts, and timeline all compete for attention.
- Teacher/admin signals are strong enough for demo credibility, but they are not the right place to spend this phase unless changes directly help the student-facing story.

## 3. What is too text-heavy

- `lib/StudentHome.jsx`
  - the home surface still contains too many explanatory paragraphs and section intros in a single long scroll
  - several sections repeat the same learning-first message in different wording
  - concept library, concept explorer, CAD/CAM explanation, machine pathways, guide cards, and workflow loop all compete on one page
- `lib/SubmissionForm.jsx`
  - the right rail coaching is helpful, but the density still feels like “rules plus warnings” more than “one thing to learn now”
- `lib/NeedsFixView.jsx`
  - the reflection area is useful, but the revision page still asks the student to process a lot at once

## 4. What is visually dense

- Student home currently presents too many equal-weight cards and grids:
  - learning progress
  - mastery map
  - evidence ledger
  - current focus
  - recommended focus
  - reflection summary
  - missions
  - study pathways
  - common mistakes
  - concept library
  - concept explorer
  - CAD/CAM panels
  - machine pathways
  - guide cards
  - workflow loop
- The page is functionally rich, but visually it still behaves like a dashboard stack rather than a sequenced student studio.
- The existing `tokens.css` responsive helpers are sound, but the information architecture above them still pushes too much visible content onto one screen.

## 5. What is confusing for students

- “Choose your mode” is clearer than before, but it still assumes the student knows whether they want progress, study mode, or mistakes mode before the UI has helped them decide.
- The student home does not yet answer “where do I start today?” strongly enough in one obvious place.
- The concept explorer is powerful, but it still behaves more like a knowledge catalogue than a guided “learn one thing now” flow.
- The mastery / evidence language is honest, but still heavier than many students will comfortably parse on first entry.
- Submission support explains many correct things, but not yet in a calmer step-by-step pre-submit sequence.

## 6. What feels admin-like instead of learning-like

- The student home still uses too many summary surfaces that feel like reporting:
  - “learning progress”
  - “mastery map”
  - “evidence ledger”
  - “concept explorer”
- These are not wrong, but they still feel closer to an analytics dashboard than a low-pressure DT studio unless they are progressively revealed.
- The submission side rail still carries a compliance flavour in parts because the checks are presented in one solid block instead of a guided preflight sequence.

## 7. What is stale or misleading

- `PHASE5-VERIFICATION-CHECK.md` is partly stale now:
  - it reports `217 passed, 0 failed`
  - current repo reality is `219 passed, 0 failed`
- The working tree was clean before verification, but running `npm run sync` immediately changed `appsscript/includes.json`.
  - The only diff was the regenerated `generatedAt` timestamp.
  - That means the source and generated bundle were functionally aligned, but the sync artifact was not byte-for-byte up to date.

## 8. Highest-value UX / design fix next

Turn the student experience into a paced studio flow:

1. one clear “start here” lane
2. one current learning step at a time
3. one lighter study pathway view instead of many equal-weight concept surfaces
4. one calmer pre-submit coaching sequence

The highest-value next fix is not adding more concepts.
It is reducing visible density and introducing progressive reveal so students can:

- know where to start
- learn one thing now
- see only the next useful step
- check before submitting
- discover deeper evidence only when they want it

## 9. Recommendation

Continue, but patch the student information architecture first.

The core data model, reflection seam, and AI boundary are already strong enough.
The next gain comes from UX pacing, not more backend capability.
