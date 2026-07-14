# Phase 28 Changes

## Source inspected

- `lib/StudentStudio.jsx`
- `lib/tokens.css`
- `lib/App.jsx`
- `lib/AppBar.jsx`
- `lib/primitives.jsx`
- `appsscript/studentstudio_jsx.html`
- `appsscript/tokens_css.html`
- `appsscript/Index.html`
- student UI regression tests

## Changes made

- Fixed the live Home action zone layout by replacing the old fixed five-column behaviour with responsive card wrapping.
- Added a 3-column laptop breakpoint for Home action tiles so the right rail no longer crushes the centre grid.
- Added Home-specific lower-card and stats grids.
- Compact sidebar spacing and coach card content to avoid an internal scrollbar on laptop viewports.
- Updated action tile internals so badges and body text wrap safely.
- Added student route scroll reset to avoid landing mid-page after navigating from a scrolled student route.
- Fixed Concepts page cards so `Open Details` and `View Details` select the concept and scroll to the concept focus card.

## Tests

- Updated `tests/phase26-usability.test.mjs`.
- Added `tests/phase28-layout.test.mjs`.
- Updated `tests/student-ui-interactions.test.mjs`.
- Final full suite: 265 passed, 0 failed.

## Deployment

Phase 28 was synced to Apps Script fragments, pushed, versioned, and deployed to the existing public and execution deployments.
