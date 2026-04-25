# Phase 26 CTA Vocabulary

The student-facing CTA vocabulary was normalised so the same action type uses the same language across Home, My Journey, Study Studio, Pre-Submit Check, Revision Clinic, Reflect, Help, App Bar, and guided submission.

## Vocabulary

- Learn: concept lessons and study content.
- Check: pre-submit checks, validation, and readiness work.
- Submit: guided upload and file submission.
- Revise: returned-work issue correction.
- Ask Coach: bounded AI learning guide and support prompts.
- Try Demo: scripted CardQuest AI misconception demo.
- Reflect: reflection and learning summary.
- Continue: resume an already-started flow.
- View Details: open read-only detail views.

## Applied Changes

- "Ask learning guide", "Ask me anything", "Ask a quick question", and "Start a chat" were replaced with "Ask Coach" in student-facing surfaces.
- "Demo the AI coach" and "Try CardQuest AI demo" were replaced with "Try Demo".
- "Submit a file" and "Start guided upload" were replaced with "Submit with guidance".
- "Continue check" was normalised to "Continue Check".
- Generic "Open now" was replaced with "Continue".
- "Learn more" was retained only where it opens a real learning follow-up, otherwise shortened to "Learn" or made more specific.

## Guardrails

`tests/phase26-usability.test.mjs` asserts the removed labels do not remain in the student-facing source files and that the new vocabulary appears in the relevant surfaces.
