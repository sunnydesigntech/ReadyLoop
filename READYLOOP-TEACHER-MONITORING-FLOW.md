# ReadyLoop Teacher Monitoring Flow

Teacher view turns fabrication workflow evidence into teaching support, not grading automation.

## What Teachers Can See

- Class workflow pulse.
- Repeated issue families.
- Students needing follow-up.
- Reteach opportunities.
- Reflection evidence.
- AI-generated nudge or mini-lesson drafts.

## Data Sources

- PUBLIC_DEMO: seeded sample data plus browser-session demo submissions where visible.
- SCHOOL_INTERNAL: authorised Sheet rows scoped by class where the teacher account is provisioned.

## Teacher Actions

- Open issue cluster.
- Ask Coach for a reteach plan.
- Draft a supportive nudge.
- Use reflection evidence to plan feedback.

## Boundaries

- Teacher signals are formative.
- AI does not grade students.
- Issue counts should not become marks.
- Teachers keep instructional judgement and student-care decisions.

Future operational work could add explicit follow-up planned/done tracking if the school wants a teacher action log.

## Hardening Update

- Teacher signals remain derived from visible submissions, issue codes, workflow states, and saved reflections.
- Public demo uses seeded/sample data plus any browser-session demo submissions visible in the same session.
- School-internal rollout still requires configured Sheet rows scoped by class and provisioned teacher accounts.
- Nudge and reteach outputs remain manual teaching support; AI does not send messages or grade students.
## Staff-Pilot Update

Teacher monitoring now includes a staff-pilot monitoring block for returned submissions, revision chains, reflections pending, and reflections saved. These are formative workflow signals only, not grades.

Teachers can ask Coach for a UAT focus or nudge/reteach draft, but messages are copied or sent manually by staff.
# ReadyLoop Teacher Monitoring — Staff Pilot Addendum

Teacher UAT should confirm that issue-code trends, returned submissions, revision chains, reflection pending/saved counts, and suggested reteach concepts are visible as formative evidence.

Teachers should use issue trends to decide what to reteach, not as grades. AI can draft a nudge or reteach idea, but messages remain manually reviewed.

After a rehearsal run, teachers should check whether revision chains reduce repeated issue patterns and whether reflections name a concrete next file check. The teacher view should help answer what to reteach next, not who should be marked down.
## File-Analysis Signals For Teaching

Teacher monitoring distinguishes signal source:

- checklist/self-declared guidance,
- metadata/reference checks,
- SVG/STL content analysis where supplied,
- technician-confirmed issue codes.

These are formative signals only. Teachers can use repeated file-analysis issue codes to choose reteach concepts such as vector/raster, text-to-curves, open paths, line colour logic, scale proof, or STL/manifold limitations. They are not grades.
## Whole-System Refinement Note - 2026-05-01

- Teacher monitoring continues to distinguish checklist/self-declared, metadata/reference, content-analysis, and technician-confirmed evidence sources.
- File-analysis trends remain formative signals for reteaching and reflection review, not grades or automated assessment.
- Revision chains and reflection counts remain the teacher-facing evidence of whether students are applying feedback.

## End-to-End Product QA Addendum - 2026-05-02

Final QA classifies Teacher monitoring as `ACCEPTABLE` for `PUBLIC_DEMO`:

- Class pulse, issue trends, source legend, returned/revision/reflection counters, and reteach/nudge support remain coherent.
- Teachers can identify what to reteach next from repeated misconception signals.
- AI nudge/reteach support remains manual review/copy only.
- Issue trends, file-analysis warnings, and reflections remain formative evidence, not grades.
