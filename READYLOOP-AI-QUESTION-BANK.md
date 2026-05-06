# ReadyLoop AI Question Bank

Updated: 2026-05-02 HKT

Purpose: regression-check Ask Coach against realistic student, technician, teacher, admin, and judge questions. A valid question should receive direct, contextual, bounded help rather than a dead fallback.

## Student - Study

- What should I learn next?
- Explain this simply.
- Quiz me.
- Give me a 5-minute plan.
- Why am I not ready?
- How can I improve my confidence?
- What is CAD/CAM?
- What is vector vs raster?
- What is kerf?
- What is tolerance?
- What is line colour logic?
- What is text to curves?

## Student - Pre-Submit And Analysis

- Why is this issue important?
- What does this issue mean?
- Is this serious?
- How do I fix it?
- What should I check first?
- Can AI fully check my file?
- What did the analysis actually inspect?
- What did it not inspect?
- Can I submit anyway?
- What should I ask the technician?

## Student - Submission And Revision

- What should I write in design intention?
- What happens after I submit?
- What does my RL-DEMO ID mean?
- Why is no real email sent?
- Why was my work returned?
- How do I resubmit?
- What should I write in my reflection?
- What does revision number mean?

## Technician

- Which issue code should I use?
- Draft a student-friendly send-back note.
- What still needs manual checking?
- What should I check before approving?
- Why is this action disabled?
- How do I explain an inaccessible Drive link?
- What if material is unavailable?
- Does this analysis approve the file?
- How reliable is this analysis?

## Teacher

- What should I reteach?
- Which misconception is most urgent?
- How do I use issue trends without grading?
- Draft a supportive nudge.
- What reflection evidence should I review?
- What does revision chain show?

## Admin

- What mode is active?
- Is public demo safe?
- Where is data stored?
- What config is missing?
- What is the next safe action?
- Can ReadyLoop inspect Drive files in public demo?
- How do I prepare a school-owned deployment?
- Why is SCHOOL_INTERNAL disabled?
- What must happen before live students use this?

## Overview / Judge

- What is ReadyLoop?
- Why is this not just a chatbot?
- What is real versus demo?
- Why is this responsible?
- What are the limitations?

## Regression Expectations

- Vague prompts such as "Why is this important?" must use selected issue, selected concept, analysis result, current page, or a useful general DT fallback.
- File-analysis prompts must distinguish detected, possible, metadata/reference, unsupported, and not inspected.
- Public-demo prompts must state sample/session boundaries, no production writes, no real Drive upload, and no real Gmail send.
- Human decision prompts must state that AI does not grade, approve, reject, schedule, fabricate, or replace staff.
