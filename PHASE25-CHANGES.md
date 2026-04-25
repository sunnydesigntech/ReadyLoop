# Phase 25 Changes

Date: 2026-04-24

## Code Changes

- `lib/App.jsx`
  - Restricted current Ask job context to the student role.
  - Added role-specific default Ask seeds for Teacher, Technician, Admin, and Overview.
  - Reset viewport to top on role switch.

- `lib/RoleViews.jsx`
  - Removed fake chevron affordance from teacher student rows.
  - Added honest static evidence label for non-clickable rows.

- `lib/Admin.jsx`
  - Added loading and read-only error states for Users.
  - Added read-only error state for Audit.

- `tests/role-readiness.test.mjs`
  - Added regression coverage for role-specific Ask context, role-scroll reset, teacher fake-affordance removal, technician action wiring, admin error states, and overview bounded-AI framing.

## Validation

- Full test suite: 250 passed, 0 failed.
- Browser smoke: public URL rendered; Teacher, Technician, Admin, and Overview role views opened; Technician send-back flow opened the issue picker.

## Deployment

- Apps Script push completed.
- Created Apps Script version 103: `Phase 25 full-system readiness QA`.
- Updated public deployment `AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g` to version 103.
- Updated execution deployment `AKfycbwK-GaNwvlM6bHMG_4K6vfHPbR_s34fmlH3GRqQKyD1RXbv8Eu-7Bv2-1AcDjH-7wLuDQ` to version 103.
- Public URL returned HTTP 200.
