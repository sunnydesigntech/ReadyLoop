# Phase 30 Responsive Top-Bar Fix

## Live Issue

The deployed Apps Script UI showed the top bar and student Home shell breaking at common laptop widths. The header used a wrapping flex layout, so the brand subtitle, demo badge, role tabs, Ask Coach, and profile controls competed for one row. Depending on viewport width, this caused awkward wrapping, excessive header height, and uneven content positioning.

## Root Cause

- `lib/AppBar.jsx` used inline `flexWrap: "wrap"` for the whole header.
- The role segmented control could wrap internally, which made the role tabs unpredictable.
- The shell used fixed sidebar and rail widths that left too little stable room for Home cards at some widths.
- The Home hero and action card grid used fixed sizes that narrowly missed the intended wide layout.

## Changes

- Replaced the inline wrapping AppBar structure with named responsive classes: `.dt-appbar`, `.dt-appbar-brand`, `.dt-appbar-demo-badge`, `.dt-appbar-role-scroll`, `.dt-appbar-actions`, and `.dt-appbar-profile`.
- Made the role tabs non-wrapping inside a horizontal scroller at constrained widths.
- Shortened the demo badge to `Demo` at medium widths and hid the long subtitle where it would force header wrapping.
- Kept Ask Coach and profile controls visible without forcing a second messy header row.
- Added primitive support for `className` on `Button`, `Card`, and `Segmented`, plus a `wrap={false}` option for `Segmented`.

## Deployment

Synced to Apps Script fragments, pushed with `clasp`, created Apps Script version `115`, and updated the existing public and execution deployments.

Public deployment verified HTTP `200`:

`https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`

