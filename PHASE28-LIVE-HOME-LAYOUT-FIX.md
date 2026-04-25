# Phase 28 Live Home Layout Fix

## Live issue

The deployed Apps Script Home page showed a broken laptop layout: the action cards were squeezed into a fixed five-column row beside the right rail, card badges collided with text, the left sidebar had an awkward internal scrollbar, and lower Home cards became cramped below the fold.

## Root cause

The desktop Home grid kept the right rail visible while the action zone still used a fixed five-card layout. At normal laptop widths, the centre column did not have enough width for five action tiles. Sidebar `max-height` plus `overflow-y: auto` also created a narrow nested scroll area.

## Fixes

- Replaced the fixed Home action tile layout with a responsive action grid.
- Added a controlled 3-column desktop breakpoint for laptop widths, producing a stable 3+2 action card layout.
- Reduced sidebar vertical pressure and removed the awkward sidebar-only scroll.
- Added dedicated Home lower-card grids so “Learning in Motion” and “Recent Learning Snapshot” stay readable.
- Updated action tile internals so badges wrap cleanly and text cannot overflow into adjacent content.
- Added route scroll reset for student navigation inside the Apps Script iframe context.
- Fixed Concepts page cards so `Open Details` / `View Details` scroll to the actual concept detail card.

## Verification

The public Apps Script URL was deployed and checked live. Home was visually checked in Chrome and via Playwright screenshots at:

- 1280 x 800
- 1366 x 768
- 1440 x 900
- 1512 x 982

The corrected deployed layout no longer shows overlapping action cards, right-rail collision, badge collisions, or sidebar internal clipping at these laptop sizes.
