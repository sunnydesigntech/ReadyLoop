# Phase 23 AI Content Library

Phase 23 expands the bounded learning-coach layer so student questions no longer fall back to generic helper copy. The AI layer now uses a richer pre-authored library before it drops to older regex-only responses.

## Structure

The library now includes four reusable content groups in [lib/ai.jsx](/Users/wcchun/Documents/DT%20Fabrication%20Dashboard/lib/ai.jsx):

- `CONCEPT_GUIDE_LIBRARY`
- `SUPPORT_GUIDE_LIBRARY`
- `REFLECTION_GUIDE_LIBRARY`
- `QUESTION_BANK_LIBRARY`

Each concept guide includes:

- `short_title`
- `student_friendly_definition`
- `why_it_matters`
- `common_misconception`
- `machine_or_workflow_truth`
- `self_check`
- `mini_example`
- `retry_prompt`
- `reinforcement_if_correct`
- `related_terms`
- `follow_up_question`

Each support guide includes:

- `direct_answer`
- `what_to_check_first`
- `one_concept_link`
- `one_next_action`
- `optional_escalation_to_workshop`

Each reflection guide includes:

- `direct_answer`
- `what_to_notice`
- `one_concept_link`
- `one_next_action`
- `encouragement`

## Core DT Topics Added

The concept library now covers these student-facing topics:

- CAD
- CAM
- Vector
- Raster
- Open path
- Closed path
- Double lines
- Line colour mapping
- Line weight / stroke width
- Text to curves
- Kerf
- Tolerance
- Material thickness
- Fit
- Joints and assembly
- STL
- Manifold geometry
- Supports and orientation
- Infill
- Scale and dimensions
- Orthographic drawing
- Isometric drawing
- Exploded view
- Technical communication
- Prototype / iteration / testing
- Evaluation
- Fabrication workflow
- Pre-submit checking
- Reflection

## Student Support Questions Now Covered

The support library now gives richer bounded answers for:

- What file type should I submit?
- Why was my file returned?
- What is wrong with my line colours?
- Why will the laser not cut this?
- What makes an STL printable?
- What should I check before upload?
- How do I explain my problem to the workshop team?
- I feel stuck. What should I do first?

## Reflection Helpers Now Covered

The reflection library now supports:

- What did I learn from this mistake?
- What should I check next time?
- Turn this reflection into a next step
- Which DT term fits this issue?
- How do I improve my judgement, not just this file?

## Prompt / Fallback Alignment

- `ask_sidekick` prompt version is now `5.5`.
- [prompts/ask-sidekick.md](/Users/wcchun/Documents/DT%20Fabrication%20Dashboard/prompts/ask-sidekick.md) now explicitly asks for short mini-lessons when the system recognises a DT concept, support question, or reflection prompt.
- Fallback responses now render concept, support, reflection, and quiz content through shared helper functions instead of only scattered regex branches.
