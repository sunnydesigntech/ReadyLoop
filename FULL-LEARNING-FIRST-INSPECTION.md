# Full Learning-First Inspection

## Inspection Scope

This inspection covered:

- frontend source in `lib/`
- Apps Script backend in `appsscript/*.gs`
- synced frontend bundle in `appsscript/*_jsx.html`
- AI client and server logic
- prompt files in `prompts/`
- demo data and issue taxonomy
- role-based flows for student, teacher, technician, admin, and demo
- tests in `tests/`
- repo-level documentation and verification notes

## Core Diagnosis

The current system was not yet a true learning-first DT platform when inspected. It was a strong workflow system with unusually good learning language, a serious issue-code model, and honest AI boundaries. That made it promising, but still mainly workflow-first in its runnable IA.

After Phase 1 in this round, the student-facing system is materially closer to a learning-first DT self-study platform, but the repo still has deeper work to do on concept modelling, explicit progress, and teacher-facing pedagogy.

## Classification

### 1. Already working and real

- hardened auth and role scoping
- submission and review workflow
- issue-code model
- needs-fix coaching loop
- teacher class-scoped visibility
- audit logging
- bounded AI role definition
- deterministic fallback AI guidance
- test coverage across auth, schema, demo mode, AI guidance, and live ops

### 2. Partially working

- student learning-first IA
- AI contextual guidance
- teacher learning analytics
- explicit curriculum / learning alignment
- visible learning progress beyond workflow state

### 3. Fake or demo-only

- some public/demo framing assets and seeded walkthroughs remain demo-oriented
- certain analytics-like learning claims are still narrative rather than backed by persistent learning data

### 4. Missing

- full concept library
- explicit DT vocabulary progression model
- robust self-study transcript
- reflection capture after completion or revision
- visible IB-aligned concept tags in the UI

### 5. Misleading or overclaimed before this round

- the Ask architecture implied contextual student/job guidance, but the client was not sending the history/current-job context the server prompt expected
- the system story suggested learning-first value more strongly than the runnable IA actually delivered

### 6. Strong enough to keep

- issue-code taxonomy
- revision clinic structure
- human-in-the-loop AI framing
- technician precision surfaces
- teacher follow-up signals
- Google Sheets / Drive / Mail integration model

### 7. Must be repositioned for competition fit

- student home
- Ask framing
- submission framing
- status framing
- public overview narrative
- teacher top-level language

## Surface-by-Surface Findings

### Student Home

Before this round, `StudentHome` already had strong learning language but still behaved like a dashboard home. It foregrounded jobs and actions more than concepts, pathways, or self-study.

Status after this round:

- now reframed as a learning studio
- concept cards added
- CAD/CAM foundations added
- machine learning pathways added
- Ask entry points tied to learning goals

### Submission Flow

`SubmissionForm` was technically strong, but framed mainly as a submission event.

Status after this round:

- reframed as guided practice
- clearer learning language added
- rule panel reframed as `Rules and learning cues`

### Needs-Fix Flow

`NeedsFixView` was already the best learning surface in the repo.

Status after this round:

- stronger `revision clinic` framing
- clearer concept visibility
- issue follow-up asks now point to concept understanding

### Status Flow

`StatusView` remained mostly operational.

Status after this round:

- now includes explicit `Use the wait time well` learning prompt
- still needs richer concept and reflection tie-in in later phases

### Ask / AI Layer

The repo already had serious safeguards and a useful fallback content library. The main weakness was contextual mismatch between architecture and actual client payload.

Status after this round:

- Ask renamed toward a learning-guide frame
- client now sends `history_json` and `current_job_json`
- deterministic fallback can now use current-job context for better guidance

### Teacher View

`TeacherOverview` already surfaced real class patterns, but it still read partly as a workflow screen.

Status after this round:

- renamed to `Class learning pulse`
- still needs deeper concept analytics and explicit reteach pathways in later phases

### Technician and Admin Views

These remain operationally strong and appropriately human-controlled. They are already credible enough for competition framing because they preserve accountability and real workflow anchors.

They should not be made more AI-heavy.

## Learning-System Strengths Found In Real Code

- `ISSUE_CODES.learnLink` already provides the seed of a concept system
- prompt files clearly limit AI scope to explanation and guidance
- `AI.gs` rate-limits Ask and logs all AI calls
- `Jobs.gs` preserves server-side auth and validation boundaries
- `TeacherOverview` already identifies repeated issues, which is strong raw material for learning analytics

## Competition-Fit Weaknesses Found In Real Code

- learning progress is still largely inferred rather than tracked directly
- IB/DT alignment is still more visible in narrative docs than in the product UI
- student self-study architecture is still shallow compared with the workflow model
- machine literacy and CAD/CAM concepts were under-expressed before this round

## Final Inspection Verdict

This repo was never just a shallow dashboard. It already had a stronger pedagogical core than most workflow systems. But it still needed a serious IA and framing shift to become convincingly competition-ready as a DT self-study learning platform.

That Phase 1 shift has now started, but the platform still needs Phase 2 and Phase 3 work to make progress, curriculum alignment, and concept learning truly first-class product systems.