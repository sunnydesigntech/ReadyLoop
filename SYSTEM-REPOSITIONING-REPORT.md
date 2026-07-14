# System Repositioning Report

## Executive Shift

The product should no longer be framed as a fabrication submission dashboard with some helpful AI. It should be framed as an AI-supported DT self-study learning platform that uses real workshop submissions as authentic practice, evidence, and coaching triggers.

The repo already contains the right raw ingredients for that story:

- structured issue codes
- plain-language AI explanation layers
- year-group rule scaffolds
- revision checklists
- teacher pattern views
- clear human-in-the-loop boundaries

The problem is not the absence of learning logic. The problem is that the runnable product still presents workflow as the main object and learning as a helpful by-product.

## Current State Audit

### What already supports the new story

- `NeedsFixView` is already the strongest learning screen in the system. It turns a returned fabrication job into a coaching loop with issue cards, checklist steps, annotated previews, and explicit concept labels.
- `ISSUE_CODES` already encode high-value DT learning moments such as vector hygiene, kerf, non-manifold meshes, wall thickness, dimension proof, and communication standards.
- `AI.gs`, `lib/ai.jsx`, and the prompt files already enforce a bounded explainer role. AI is prohibited from approving, rejecting, grading, scheduling, or impersonating staff.
- `TeacherOverview` already surfaces repeated class-wide issues, which is a strong base for teacher-facing learning interventions.
- `Design Notes.html` and the overview narrative already argue that the product is a learning environment rather than an automation tool.

### What keeps the current product workflow-first

- Student IA still starts from jobs, statuses, and submission actions rather than concept study, guided preparation, or learning goals.
- `StudentHome` uses good language, but the page still behaves like a dashboard home rather than a self-study hub.
- `SubmissionForm` is still framed primarily as a transfer step: fill form, upload file, wait for review.
- `StatusView` is operationally clear but weak as a learning surface. It explains ownership and queue state, but not what the student should understand or practise while waiting.
- `AskPanel` is framed as a utility side panel rather than a guided study companion.
- Teacher and admin IA remain heavily operational. They show queue, users, storage, and audit well, but not yet learning pathways, concept mastery, or curricular coverage.

### Real implementation gaps found during inspection

- The prompt and server contract for `askSidekick` expect student history and current-job context, but the client currently sends only the question, year level, and locale. This means the AI layer is less contextual than the architecture claims.
- `ISSUE_CODES.learnLink` already exists, but the student home page does not fully use it as a concept-library or next-step learning surface.
- There is no explicit learning transcript, mastery model, or concept-progress map yet.
- There is no dedicated IB DT alignment layer in the product. Alignment is implied in copy rather than made visible.

## Repositioned Product Statement

Proposed product statement:

> A bounded, AI-supported DT self-study platform that helps students understand fabrication rules, diagnose mistakes, revise confidently, and build manufacturing judgement through real workshop feedback.

## Repositioning Principles

1. Learning first, workflow second.
2. Submission is evidence, not the product.
3. Every issue code is a learning unit.
4. Revision is guided practice, not administrative rework.
5. AI explains and scaffolds; humans decide.
6. Progress should be legible as concepts learned, not just states changed.
7. Teacher views should surface reteaching opportunities, not only queue pressure.

## Target Product Framing

### Student-facing promise

Students should feel that the system helps them answer:

- What concept am I learning?
- Why does this constraint exist?
- What does this feedback actually mean?
- What should I practise next?
- How is my fabrication judgement improving over time?

### Teacher-facing promise

Teachers should be able to see:

- which DT concepts are repeatedly blocking their class
- which students are stuck in revision loops
- where a quick reteach would have the biggest payoff
- how workshop data can support reflection and evidence of learning

### Competition-facing promise

For AIREA Stream 1, the strongest story is not “we added a chatbot to a queue.” The strongest story is:

- a real school workflow already existed
- structured workshop knowledge was hidden and unevenly accessible
- GenAI was used narrowly to make that knowledge teachable and equitable
- human experts remained the decision-makers
- the redesigned product improves learning access, not just admin efficiency

## Safe Phase 1 Direction

Phase 1 should stay inside the current product boundaries and make the architecture honest:

- convert the student landing into a learning hub
- elevate concept study and next-step guidance above raw submission workflow
- make the Ask panel truly contextual
- reframe submission, status, and revision copy around guided learning
- keep all existing operational flows intact

This is the right first move because it improves the product story immediately without requiring risky backend migrations.

## What should wait for later phases

- full concept library and lesson graph
- IB outcome tagging visible across all screens
- persistent mastery / reflection transcript
- teacher lesson-pack generation
- analytics for repeat misconceptions across year groups
- student reflection exports or portfolio evidence packs

## Final Assessment

The repo is already much closer to a DT learning platform than a normal dashboard. The missing step is not invention. It is interface honesty. The data structures, issue taxonomy, prompts, and coaching surfaces already point in the right direction. The platform now needs its IA and narrative to make learning the first thing students see and the clearest thing judges understand.