# Phase 27 Deployed Build Fixes

## Source Of Truth

The deployed Apps Script public URL was used as the QA reference. The local preview was not used to claim visual or interaction readiness.

## Fixes

### Ask Coach closed-state accessibility

Symptom on live deployment:

- The Ask Coach panel was visually closed.
- Chrome accessibility inspection still exposed Ask Coach content, suggestion buttons, and input.

Cause:

- `AskPanel` always rendered the side panel and moved it off-screen with CSS.

Fix:

- `AskPanel` now returns `null` when closed.
- Open panel uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `tabIndex={-1}`.
- Escape closes the panel.
- Focus lands inside the panel on open and returns to the previous element on close.
- Backdrop is labelled as a close target.

### Role switch context safety

Symptom:

- A visible Ask Coach panel could retain a seeded prompt while switching role tabs.

Fix:

- Role changes now close Ask Coach and clear the seeded question.
- This keeps student job context out of teacher, technician, admin, and overview role checks.

## Tests

Added `tests/phase27-live-readiness.test.mjs` to guard:

- Closed Ask Coach is not exposed.
- Ask Coach has dialog semantics and Escape handling.
- Role switching closes Ask Coach and clears stale seeded prompts.

Final suite result before deployment: 260 passed, 0 failed.
