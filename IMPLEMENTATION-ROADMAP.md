# Implementation Roadmap

## Objective

Reposition the product from a workflow-first dashboard into an AI-supported DT self-study learning platform without breaking the existing operational workflow.

## Phase 1

### Name

Learning-first reframing

### Goal

Make the current product honest about what it already does well: guided understanding, revision, and fabrication literacy.

### User-facing outcomes

- student home becomes a learning hub rather than a pure dashboard
- Ask becomes a contextual learning guide
- submission, status, and needs-fix screens speak in learning language
- concept focus is visible even before deeper platform features exist

### Recommended code scope

- `lib/App.jsx`
- `lib/AppBar.jsx`
- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/RoleViews.jsx`
- `lib/ai.jsx`

### Risk

Low. Mostly interface, context wiring, and framing changes.

### Success criteria

- the first student screen foregrounds learning concepts and next steps
- Ask receives actual scoped context
- judges can immediately understand the self-study story from the overview

## Phase 2

### Name

Concept architecture and curriculum visibility

### Goal

Add explicit concept structures and curricular visibility on top of the existing issue taxonomy.

### User-facing outcomes

- reusable concept library
- visible IB DT / school curriculum tags
- teacher concept analytics and reteach signals
- stronger student progress view beyond workflow state

### Recommended code scope

- issue-to-concept map in data layer
- student concept pages or expanded learning cards
- teacher class learning analytics
- admin taxonomy maintenance surfaces

### Risk

Medium. Requires new model conventions and design decisions, but still fits existing backend.

### Success criteria

- each issue code can be understood as part of a wider learning topic
- teacher screens surface concept clusters, not only students and states
- curriculum alignment becomes visible in-product rather than only in docs

## Phase 3

### Name

Reflection, evidence, and longitudinal learning

### Goal

Turn the platform from a guided feedback environment into a durable DT learning record.

### User-facing outcomes

- reflection prompts after revision or completion
- concept progress transcript across submissions
- exportable evidence for journals, conferencing, or exhibitions
- richer analytics around misconceptions and growth over time

### Recommended code scope

- persistent reflection storage
- transcript or evidence views
- trend analysis by concept and year group
- optional teacher and admin reporting views

### Risk

Medium to high. Requires schema extension, new UX patterns, and careful privacy review.

### Success criteria

- students can see how their judgement changed over time
- teachers can point to evidence of growth, not just completed jobs
- the platform supports portfolio and reflection use cases credibly

## Prioritisation Logic

Phase 1 should happen first because the repo already contains the pedagogy but hides it behind dashboard IA.

Phase 2 should happen next because visible concept architecture is what makes the learning-first claim structurally true.

Phase 3 should happen last because transcripts and reflection are valuable, but only after the platform clearly teaches and classifies the concepts it wants students to learn.

## Non-Goals For Phase 1

- no workflow-state redesign
- no backend schema migration
- no replacement of technician authority
- no attempt to make AI more autonomous

## Final Recommendation

Implement Phase 1 immediately. It is the highest-leverage change, the safest technically, and the fastest way to align the runnable product with the story the repo already wants to tell.