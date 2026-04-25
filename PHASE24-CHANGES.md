# Phase 24 Changes

## Source Changes

- Updated `lib/ai.jsx` prompt version to `ask_sidekick` `5.6`.
- Updated `appsscript/AI.gs` prompt version to `ask_sidekick` `5.6` and added server-side known answers for critical student/judge questions.
- Added `AI_ROLE_QUESTION_RE` so meta questions about AI grading, decisions, teachers, ethics, Stream 1, data, and privacy are answered as product-boundary questions instead of being refused as direct grading requests.
- Expanded `SUPPORT_GUIDE_LIBRARY` with file preparation, laser cutting, 3D printing, revision, and resubmission answers.
- Added `COMPETITION_GUIDE_LIBRARY` and renderer for judge-facing product questions.
- Improved concept matching for `why do`, `why should`, and `what does` question phrasing.
- Updated `prompts/ask-sidekick.md` with Phase 24 guidance for file-prep questions and AI boundary questions.

## Test Changes

- Added `tests/ai-phase24-coverage.test.mjs`.
- Updated AI content library tests for new support and competition libraries.
- Updated student UI interaction tests to expect prompt version `5.6`.

## Deployment Notes

After source changes, run the full suite, sync generated Apps Script fragments, push to Apps Script, create a new version, update both existing deployments, and verify the public URL returns HTTP 200.
