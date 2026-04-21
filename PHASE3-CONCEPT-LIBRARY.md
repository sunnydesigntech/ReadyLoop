# Phase 3 Concept Library

## Purpose

Phase 3 turns the shared learning model into a reusable DT concept library rather than leaving concepts buried inside issue-code copy.

The concept library now gives the system a stable way to talk about:

- CAD and CAM foundations
- laser file logic and kerf/tolerance
- printable 3D geometry and wall thickness
- workflow, revision, and evidence habits

## Shared Structures

The shared data layer now exposes:

- `CONCEPT_GROUP_META`: high-level concept families for foundations, laser, print, and workflow
- `DT_CONCEPTS`: reusable concept cards with definition, why it matters, terms, self-check, and what-good-looks-like guidance
- `STARTER_CONCEPTS_BY_YEAR`: year-level starting concepts for self-study even when a student has little submission history
- `CONCEPT_IDS_BY_ISSUE_CODE`: issue-to-concept mapping so the same concept can drive student UI, teacher analytics, and AI context

## Each Concept Card Includes

- title and definition
- why the concept matters in real fabrication
- DT terms worth reinforcing
- related machines and issue codes
- common misconceptions
- a self-check prompt
- a what-good-looks-like description
- suggested next concepts
- an IB-aligned tag used as a teaching lens, not as a grading claim

## Why This Matters

Before Phase 3, the product could explain issue codes well, but the concept model still depended heavily on those issue codes showing up first.

Now the platform can:

- surface a concept before a student makes the mistake
- reuse the same concept language across student, teacher, admin, and AI surfaces
- connect issue history to a larger mastery-oriented learning story

## Guardrails

- concepts are teaching objects, not grades
- concept status is derived from workflow evidence, not guessed percentages
- concept cards stay bounded to real workshop knowledge in this repo
