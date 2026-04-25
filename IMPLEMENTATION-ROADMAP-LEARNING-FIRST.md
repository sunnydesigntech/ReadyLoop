# Implementation Roadmap Learning-First

## Current Status

Phase 1 has now been implemented in a safe first pass.

## Phase 1

### Priority

Highest.

### What is now done

- student home reframed as learning studio
- CAD/CAM foundations surfaced in the student hub
- machine learning pathways surfaced in the student hub
- Ask reframed as learning guide
- Ask context contract fixed
- submission reframed as guided practice
- needs-fix reframed as revision clinic
- status reframed with learning prompts
- teacher top-level framing improved
- public overview narrative improved for Stream 1
- new inspection and architecture docs added

### Risk profile

Low. No workflow-state redesign, no auth change, no schema migration.

## Phase 2

### Priority

High.

### Recommended focus

- concept library
- issue-family grouping
- DT vocabulary layer
- visible student progress dimensions
- teacher concept analytics
- explicit curriculum-facing learning labels

### Risk profile

Medium. Requires new UI structures and probably light data-model expansion.

## Phase 3

### Priority

Medium.

### Recommended focus

- richer learning analytics
- reflection capture
- evidence exports
- stronger contextual AI pattern summaries
- teacher insight into learning over time

### Risk profile

Medium to high. Requires careful design around privacy, signal quality, and schema persistence.

## What Should Happen Next

1. unify the repo-wide documentation around the new learning-first framing
2. build a reusable concept-system layer on top of `ISSUE_CODES.learnLink`
3. add visible progress dimensions beyond workflow state
4. add teacher-facing concept cluster summaries
5. decide whether Phase 2 needs a schema extension or can stay mostly derived from existing jobs data

## Key Constraint

Do not weaken the existing production-safe workflow, auth boundaries, or deterministic fallback behavior while adding learning-system features.

## Roadmap Verdict

The highest-leverage work was Phase 1 and it is now in place. The next meaningful jump in competition quality will come from turning concept visibility into a real learning model rather than just better framing.