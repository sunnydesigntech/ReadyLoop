# Final AI Answer Coverage

Date: 2026-04-25

Live deployment checked: Apps Script version 146.

## Judge And Competition Questions

Ask Coach has deterministic coverage for:
- What is this project?
- What is ReadyLoop?
- How does ReadyLoop fit AIREA Stream 1?
- How is this different from a chatbot?
- How does it build on the existing DT dashboard?
- Why is this useful for DT learning?
- Is AI grading students?
- Does AI approve or reject fabrication jobs?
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

The final deployed QA also found that the technician prompt “Does AI approve or reject fabrication jobs?” needed more explicit boundary wording. The answer now states that AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs.

## Responsible Boundary

Answers stay bounded to learning, explanation, retry, reflection, and support drafting. They do not claim grading, approval, rejection, production scheduling, or teacher/technician replacement.

## Regression Tests

`tests/final-competition-readiness.test.mjs` now asserts the manifold answer is specific and does not fall back to the generic STL or upload answer.

Full local result: 326 passed, 0 failed.
