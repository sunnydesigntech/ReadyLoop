# Final AI Answer Coverage

## Coverage Added Or Reconfirmed

Competition / judge:
- What is this project?
- What is MakeReady?
- How does MakeReady fit AIREA Stream 1?
- How is this different from a chatbot?
- How does it build on the existing DT dashboard?
- How many submissions did the original dashboard support?
- Is AI grading students?
- Does AI replace teachers or technicians?
- Does the demo use real student data?
- What happens when a student gets an answer wrong?
- Why is this useful for DT learning?

Student DT concepts:
- CAD vs CAM
- Vector vs raster
- Kerf
- Line colour / line color
- STL and manifold geometry
- Laser cutting pre-submit checklist
- 3D printing pre-submit checklist
- Supports and orientation
- Tolerance, material thickness, and fit

Teacher:
- What misconception should I reteach first?
- Which students need help?
- How can I support low-confidence students without overgrading?

Technician:
- Does AI approve production?
- Who makes final fabrication decisions?
- How should returned files be explained?

Admin:
- Is personal data exposed?
- How does demo mode work?
- What operational risks remain?

## Responsible Boundary

Ask Coach responses are bounded to learning, explanation, retry, reflection, and support drafting. They do not claim grading, approval, rejection, scheduling, production, or teacher/technician replacement.

## Regression Tests

`tests/final-competition-readiness.test.mjs` protects MakeReady naming, Stream 1 response coverage, wrong-answer learning loop, laser/3D checklist coverage, STL manifold coverage, line-colour coverage, and Apps Script known-answer guard aliases.
