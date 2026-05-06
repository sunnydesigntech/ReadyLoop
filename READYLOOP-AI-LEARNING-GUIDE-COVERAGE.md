# ReadyLoop AI Learning Guide Coverage

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Apps Script deployment: @170  
Latest local tests: 417 passed, 0 failed

## Strengthened Student Prompts

Ask Coach now has prepared coverage for:
- What should I learn next?
- What is my next move?
- How do I improve my confidence?
- Why am I 78% ready?
- How do I get to 100% ready?
- Give me a 5-minute study plan.
- Quiz me on CAM foundations.
- What should I revise first?
- Can AI fully check my file?
- Does public demo save real student records?
- What is the difference between PUBLIC_DEMO and SCHOOL_INTERNAL?
- Why am I not 100% ready?
- What happens after a technician sends it back?
- What should I write in reflection?
- Which issue code fits this?
- What config is missing?

The @155 boundary QA fix added deterministic routing for the final two prompts so public-demo storage and school-internal mode questions do not fall through to generic concept guidance.

The real-system hardening pass adds alias coverage for practical student, technician, teacher, and admin wording that users are likely to type during real workflow use.

Answers use IB Design Technology vocabulary and connect to Learn -> Check -> Submit -> Revise -> Reflect.

## Role Prompts Preserved

Teacher, Technician, Admin, and Overview/Judge prompt coverage remains in place:
- Teacher reteach and nudge planning.
- Technician send-back and issue-code wording.
- Admin school-safety and data-mode questions.
- Judge ReadyLoop / Stream 1 / responsible AI framing.

## Safety Boundary

The coach may explain, suggest, quiz, draft, and guide. It does not grade, approve, reject, schedule, fabricate, or replace teachers/technicians.
## @157 School-Internal Operations Coverage

Added deterministic coverage for staff-pilot questions:

- Is this ready for school-internal use?
- What config is missing?
- Why is Sheet missing?
- Why is Drive reference-only?
- Are emails enabled?
- What should we test before students use it?
- What should be in the UAT checklist?

Answers remain mode-aware and bounded: AI can explain setup and next checks, but cannot enable production mode, approve submissions, send email, or make final workflow decisions.
## Staff-Pilot Prompt Coverage

Ask Coach now covers:

- how to run the staff pilot,
- what is missing before `SCHOOL_INTERNAL`,
- what preflight warnings mean,
- how to seed and clear `RL-PILOT-*` sample data safely,
- missing Sheet headers and Drive permissions,
- whether test email can be sent,
- what teachers, technicians, students, and admins should test first.

Answers remain mode-aware and bounded: AI explains and drafts support, but humans keep grading, approval, rejection, safety, scheduling, and fabrication decisions.
# ReadyLoop AI Learning Guide — Pilot Rehearsal Coverage Addendum

Ask Coach now covers staff-pilot rehearsal questions:

- how to prepare a staff-pilot handoff
- what to send to the school IT/admin team
- which Apps Script properties are required
- why `SCHOOL_INTERNAL` should not be enabled on the public demo
- what must be approved before live students use it
- what to do for `BLOCKED_BY_CONFIG`, `BLOCKED_BY_PERMISSION`, and `BLOCKED_BY_SAFETY`
- how to run a dry-run rehearsal
- what a rehearsal verdict means
- why rehearsal is blocked
- how to run dry-run setup
- what seed sample data would do
- how to clear pilot sample data safely
- why clear is restricted to `RL-PILOT-*`
- how to verify the audit trail
- what an unexpected audit event means
- what `BLOCKED_BY_CONFIG` means
- what status transition to test next
- why a technician action is disabled
- how to interpret revision chains
- why students should reflect before resubmitting

Answers must remain mode-aware and bounded. AI explains and drafts; staff perform review, approval, rejection, scheduling, fabrication, and rollout decisions.

## Final Product Hardening Addendum

Ask Coach now covers the practical final-product questions students and staff are likely to type during real use:

- What should I do next based on my progress?
- Why am I not ready to submit?
- Can AI check my whole file?
- Why does a technician still review my file?
- What should I revise first?
- What should I write in reflection?

The student UI also opens Ask Coach with page-aware next-action prompts from the persistent student next-action banner. Answers should use safe context where available, say when progress or file evidence is unavailable, give one next action, and keep final review, safety, approval, rejection, scheduling, and fabrication decisions with humans.

## School-Owned Pilot Deployment Coverage

Ask Coach now has deterministic routing for school-owned pilot setup questions:

- How do I prepare a school-owned deployment?
- What should school IT do first?
- What Script Properties do I need?
- How do I create the Jobs, Audit, and Users sheets?
- How do I run a dry-run rehearsal?
- When can I seed RL-PILOT rows?
- When can real students use this?
- Why should the public demo stay separate?
- What should I do if preflight is BLOCKED_BY_PERMISSION?
- What should I do if the Drive folder is inaccessible?
- What should I do if Gmail is disabled?
- What should sample students, teachers, and technicians test during staff UAT?

Answers direct staff to a school-owned Apps Script project, school-owned Sheet with Jobs/Audit/Users tabs, Script Properties for real IDs, Gmail disabled for first UAT, preflight plus dry-run rehearsal before seed, and `RL-PILOT-*` sample rows only. Live students remain blocked until UAT, privacy, retention, email, and access-control review are complete.
## File-Analysis Coverage

Ask Coach now answers file-analysis questions with explicit boundaries:

- It distinguishes checklist guidance, metadata/reference checks, and content analysis.
- It uses `FileAnalysisResult` context when available: analysis mode, issue codes, evidence, unsupported/manual checks, and boundary wording.
- It explains raster-image, editable-text, possible-open-path, and STL limitation findings without claiming full inspection.
- It states that Drive links are not hidden file inspection in PUBLIC_DEMO.
- It states that SVG analysis is heuristic and STL analysis does not verify manifold geometry, dimensions, supports, orientation, wall thickness, or machine safety.
- It never turns an analysis result into approval, rejection, grading, scheduling, or fabrication.

Representative prompts covered:

- What did the analysis find?
- Is my file ready?
- Why is raster image a problem?
- Why is text not converted a problem?
- Why does it say possible open path?
- Why can't it check manifold geometry?
- Does this analysis approve the file?
- What still needs manual checking?
- What file analysis is enabled?

## Contextual Fallback Coverage

Ask Coach now treats vague student prompts as valid fabrication questions instead of redirecting by default.

Protected prompts include:

- `Why is this issue important?`
- `Why is this important?`
- `What does this mean?`
- `How do I fix it?`
- `What should I do next?`
- `What should I check?`
- `Can I submit now?`
- `Explain this simply.`

Fallback order:

1. Selected issue.
2. Selected concept.
3. File-analysis result.
4. Current page.
5. General IB Design Technology fabrication answer.

All answers include one next action and keep technician/human review boundaries.

## Exhaustive Question-Bank Coverage

The @170 pass added a broad regression question bank and answer rubric. It protects common student, technician, teacher, admin, and judge prompts from dead fallback behaviour.

Newly protected examples include:

- `Where is data stored?`
- `Is public demo safe?`
- `Why is SCHOOL_INTERNAL disabled?`
- `Why is this not just a chatbot?`
- `What is real versus demo?`
- `What if material is unavailable?`
- `How do I explain an inaccessible Drive link?`

The answer standard is now enforced by `tests/readyloop-ai-question-bank.test.mjs`: every representative answer must be direct, bounded, useful, and must avoid hidden file-inspection, grading, approval, rejection, scheduling, fabrication, or staff-replacement claims.
