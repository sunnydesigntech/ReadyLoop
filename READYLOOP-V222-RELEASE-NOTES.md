# ReadyLoop public demo v222

Release date: 15 July 2026  
Public deployment: [ReadyLoop public demo](https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec)

## Release outcome

ReadyLoop v222 is the presentation-ready public demo of the IB Design Technology learning and fabrication-readiness platform. It presents a continuous Learn → Check → Submit → Revise → Reflect loop while keeping teacher judgement, technician approval, safety review, and production decisions human-controlled.

## Product and UI/UX improvements

- Unified Student, Teacher, Technician, Admin, Overview, and Ask Coach surfaces around the same typography, spacing, colour, card, navigation, and responsive-layout system.
- Reworked role pages so each audience sees the information and actions relevant to its responsibility.
- Improved button placement, interactive states, modal layouts, issue-cluster views, submission workflows, and laptop/mobile responsiveness.
- Replaced repeated or mismatched illustrations with contextual ReadyLoop artwork and corrected image cropping, borders, overflow, and zoom presentation.
- Added project-specific technician submission previews instead of reusing a single preview for every job.
- Preserved explicit PUBLIC_DEMO wording and sample-data boundaries throughout the interface.

## AI Coach improvements

- Expanded deterministic, context-aware answers for students, teachers, technicians, admins, and presentation visitors.
- Grounded answers in the selected page, submission, issue code, learning concept, file-analysis evidence, and role.
- Added safe refusals for grading, approval, rejection, production scheduling, fabrication, private Drive inspection, and other decisions outside the Coach boundary.
- Improved follow-up continuity so a second question stays connected to the current submission rather than returning generic advice.
- Added submission-grounded curriculum size-cap guidance for J-2043:
  - current file: 312 × 280 mm;
  - Y9 laser curriculum cap: 250 × 250 mm;
  - correction: 62 mm narrower and 30 mm shorter;
  - resubmission checks: units, artboard and bounding box, proportional scaling, vector paths, kerf/slot widths, versioning, and dimension evidence;
  - larger work remains a teacher-led Special Request and technician review remains final.

## Verification evidence

- Full automated dashboard suite: **517 passed, 0 failed**.
- AI Coach deterministic evaluation: **47/47 browser prompts passed**.
- Apps Script Coach mirror: **47/47 prompts passed**.
- Coach robustness probes: **12/12 browser and 12/12 server prompts passed**.
- Public payload verified after deployment for the v222 Coach route and exact size-cap values.
- Google Apps Script deployment updated in place to version **222**.

## Important boundaries

- The public demo uses sample/session data and must not be treated as the school production system.
- AI provides explanation, preparation guidance, and drafting support only.
- Teachers retain learning and grading judgement.
- Technicians retain safety, approval, rejection, queue, and production decisions.
- Real student records, Drive access, Gmail notifications, and school workflows require a separately configured and approved SCHOOL_INTERNAL deployment.

## Maintainer checks

```bash
npm install
npm test
npm run coach:eval
npm run sync
```

The generated Apps Script mirrors are committed with the source so the repository and deployed application can be audited together.
