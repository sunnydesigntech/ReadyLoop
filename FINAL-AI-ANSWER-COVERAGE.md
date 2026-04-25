# Final AI Answer Coverage

Date: 2026-04-25

Live deployment checked: Apps Script version 121.

## Judge And Competition Questions

Ask Coach has deterministic coverage for:
- What is this project?
- What is MakeReady?
- How does MakeReady fit AIREA Stream 1?
- How is this different from a chatbot?
- How does it build on the existing DT dashboard?
- Why is this useful for DT learning?
- Is AI grading students?
- Does AI replace teachers?
- Does AI replace technicians?
- Does the demo use real student data?
- What happens when a student gets an answer wrong?

## DT Mini-Lessons

Covered:
- CAD vs CAM
- Vector vs raster
- Kerf, tolerance, and material thickness
- Line colour mapping
- STL and manifold geometry
- Laser cutting pre-submit checklist
- 3D printing pre-submit checklist
- Supports and orientation
- Orthographic and isometric drawing
- Returned-file revision loop

## Issue Fixed In This Pass

The live fallback previously routed “Why must an STL be manifold?” too broadly. The matcher now prefers the most specific recognised concept, so that question returns the manifold mini-lesson rather than the generic STL/file answer.

## Responsible Boundary

Answers stay bounded to learning, explanation, retry, reflection, and support drafting. They do not claim grading, approval, rejection, production scheduling, or teacher/technician replacement.

## Regression Tests

`tests/final-competition-readiness.test.mjs` now asserts the manifold answer is specific and does not fall back to the generic STL or upload answer.

Full local result: 300 passed, 0 failed.
