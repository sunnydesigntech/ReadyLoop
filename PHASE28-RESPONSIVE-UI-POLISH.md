# Phase 28 Responsive UI Polish

## Layout changes

- Student shell now gives the sidebar a stable width and lets the main page scroll naturally.
- Student page grids use a stable main column plus a clamped right rail.
- The right rail width is capped so it stays readable without crushing central content.
- Home action cards use `auto-fit` by default and a 3-column laptop breakpoint.
- Home lower cards use their own responsive grid rather than the generic two-up layout.
- Home stats cards use a dedicated compact grid to prevent one-word wrapping.

## Component polish

- Action cards now protect against overflow with `minWidth: 0`, wrapped badges, shorter icon blocks, and `overflowWrap`.
- Sidebar coach card is shorter and less likely to push navigation into clipping.
- The Concepts card affordance now performs a visible action: it selects the concept and scrolls to the detail card.

## Remaining design note

The Home page still intentionally scrolls on smaller laptop heights because the hero, action zone, right rail, and lower learning cards cannot all fit without making text too small. The important first-screen story is now clear without broken overlap.
