# Phase 27 Changes

## Summary

Phase 27 treated the deployed Apps Script build as the source of truth. A live Chrome QA pass confirmed version 106 loaded and surfaced one deployed-environment accessibility issue in Ask Coach.

## Files Changed

- `lib/RoleViews.jsx`
- `lib/App.jsx`
- `tests/phase27-live-readiness.test.mjs`
- `PHASE27-LIVE-DEPLOYMENT-QA.md`
- `PHASE27-DEPLOYED-BUILD-FIXES.md`
- `PHASE27-CHANGES.md`

## User-Facing Changes

- Ask Coach no longer remains mounted off-screen while closed.
- Ask Coach now behaves like a modal dialog when open.
- Escape closes Ask Coach.
- Focus is restored after closing Ask Coach.
- Switching roles closes Ask Coach and clears stale seeded prompts.

## Validation

- Full test suite passed: 260 passed, 0 failed.
- Public deployment URL returned HTTP 200 before patching.
- Live Chrome QA verified the public deployment as the baseline.

## Deployment

To be completed after sync/push/version/deploy in the same phase.
