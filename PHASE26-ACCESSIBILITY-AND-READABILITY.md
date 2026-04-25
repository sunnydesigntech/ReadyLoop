# Phase 26 Accessibility And Readability

Phase 26 focused on small but important access and readability details that affect live student and judge demos.

## Modal Accessibility

The CardQuest AI demo is now easier to dismiss and more keyboard-friendly:

- Large top-right close button.
- Accessible label: "Close CardQuest AI demo".
- Escape key closes the modal.
- Backdrop click closes the modal.
- Focus lands inside the dialog when opened and returns to the previous element on close.
- The dialog uses `role="dialog"` and `aria-modal="true"`.

## Quick Check Readability

Quick check cards now guide the student before assessment-like feedback appears:

- "Check answer" is disabled until an answer is selected.
- A visible helper says "Choose an answer first."
- Selected options use a stronger visual ring.
- Correct-answer styling appears only after checking.
- Retry clears the selection and feedback state.

## Plain-Language Term Hints

A reusable term hint pattern now supports core DT terminology:

- CAD
- CAM
- vector
- raster
- kerf
- tolerance
- material thickness
- manifold
- STL
- support
- orientation
- orthographic
- isometric
- infill
- line colour
- double lines
- open path
- text to curves

Each hint gives a student-friendly definition, why it matters in DT/fabrication, and one self-check.

## Long Page Navigation

The student navigation rail now scrolls independently on laptop viewports, and a compact Back to top control appears after scrolling long student pages. This keeps route navigation discoverable without adding another heavy UI panel.
