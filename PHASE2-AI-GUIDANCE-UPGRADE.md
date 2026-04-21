# Phase 2 AI Guidance Upgrade

## Purpose

Phase 2 upgrades AI guidance from generic contextual Q&A into a more structured DT learning coach, while keeping the system bounded, deterministic-first, and human-controlled.

## Files changed

- `lib/App.jsx`
- `lib/ai.jsx`
- `lib/RoleViews.jsx`
- `appsscript/AI.gs`
- `prompts/ask-sidekick.md`

## What changed

### Richer Ask context

`App.jsx` now builds a richer `askContext` that includes:

- current job
- issue families
- current and recommended concept focus
- revision state
- machine label and process
- related DT terms and checks
- derived progress dimensions

### Stronger client contract

`lib/ai.jsx` now sends:

- `history_json`
- `current_job_json`
- `issue_families_json`
- `concept_focus_json`
- `progress_json`

### Stronger deterministic fallback

The fallback Ask path now handles more learning-coach questions such as:

- why an issue matters
- what to review before resubmitting
- which DT terms matter for this revision
- what to learn next
- what to focus on in the current job

### Live prompt upgrade

`appsscript/AI.gs` and `prompts/ask-sidekick.md` were updated to version `2.0` so live AI receives the same richer learning context and the same bounded role framing.

## What AI now supports more clearly

- explain a concept
- explain a machine/process
- explain why an issue matters
- suggest next learning step
- suggest what to review before resubmitting
- reinforce DT vocabulary
- guide self-directed learning from real workflow data

## What AI still does not do

- approve
- reject
- grade
- change workflow state
- reveal personal data
- discuss other students' work
- replace teacher or technician judgement

## Safety and ethics boundary

The system remains safe because:

- the best educational content is still deterministic
- AI is interpreting structured metadata, not inventing workflow decisions
- auth and role scoping remain unchanged
- demo/public behaviour remains unchanged
- off-topic refusal guards remain in place

## Result

The AI layer now behaves more like a DT learning coach without turning the product into a generic chatbot.