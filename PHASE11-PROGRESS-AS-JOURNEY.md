# Phase 11 — Progress As Journey

## Goal

Show progress as a calm, inspectable journey rather than a dense block of mastery, evidence, reflection, and history cards.

## Main changes

- kept the progress summary visible first
- split detailed progress into four panels: `What now`, `Map`, `Evidence`, and `History`
- prevented the full lower progress stack from appearing at once when students open detail
- preserved existing evidence, reflection, and journey data without schema changes

## Files touched

- `lib/StudentHome.jsx`

## User-facing effect

- opening detailed progress now feels like stepping into one view at a time
- mastery, evidence, and history are still available, but no longer compete on first reveal
- new students with little evidence get a clearer empty-state explanation

## Schema impact

- none