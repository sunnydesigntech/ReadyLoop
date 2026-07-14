# Phase 2 Issue-to-Concept Model

## Purpose

Phase 2 turns issue codes from rich workflow messages into reusable learning units.

The new model lives in `lib/data.jsx` and enriches every `ISSUE_CODES` record with structured learning metadata instead of leaving concept meaning scattered across UI copy.

## New shared structures

- `LEARNING_DIMENSIONS`: the progress dimensions used across the product
- `ISSUE_FAMILY_META`: reusable family-level learning definitions
- `ISSUE_LEARNING_OVERRIDES`: issue-specific concept overrides
- `getIssueCodesForJob(job)` and `getIssueRecordsForJob(job)`: safe normalizers
- `deriveStudentLearningProfile(jobs, yearLevel)`: student-facing progress inference
- `deriveClassLearningSignals(jobs)`: teacher/admin pattern inference

## Concept families

- `laser_file_logic`
  Focus: vector logic, open paths, text-to-curves, duplicate lines, mixed bitmap content
  Example codes: `LC_PIXEL_LAYER_FOUND`, `LC_NOT_VECTOR_ONLY`, `LC_OPEN_PATHS`, `LC_TEXT_NOT_CURVES`, `LC_DUPLICATE_LINES`

- `laser_fit_tolerance`
  Focus: kerf, slot sizing, fit, material thickness
  Example codes: `LC_KERF_NOT_ACCOUNTED`

- `workflow_constraints`
  Focus: size caps, workflow limits, special-request judgement
  Example codes: `LC_SIZE_OVER_YEAR_LIMIT`, `P3_EXCEEDS_SIZE`

- `workflow_hygiene`
  Focus: traceable naming and workshop handling discipline
  Example codes: `LC_FILENAME_UNCLEAR`

- `print_geometry`
  Focus: manifold geometry, wall thickness, slicer-readiness
  Example codes: `P3_NON_MANIFOLD`, `P3_THIN_WALLS`

- `print_scale_proof`
  Focus: dimension proof and unit clarity
  Example codes: `P3_MISSING_DIMENSIONS`

- `submission_pack`
  Focus: complete evidence and pathway readiness
  Example codes: `GENERAL_INCOMPLETE`

## Metadata now attached to each issue

Each `ISSUE_CODES[code]` record now includes:

- `conceptFamily`
- `familyTitle`
- `conceptTitle`
- `whyItMatters`
- `dtTerms`
- `machineContext`
- `learningLevel`
- `nextStudyStep`
- `relatedChecks`
- `ibAlignmentTag`
- `progressDimensions`
- `blocksSubmission`
- `submissionImpact`
- `submissionImpactLabel`
- `recommendedAsk`

## Learning sequencing

The model intentionally sequences learning in a student-usable order:

1. issue appears in real workflow
2. issue maps to concept family and concept title
3. student sees why it matters and which DT terms matter
4. student gets `relatedChecks` for revision verification
5. product suggests `nextStudyStep`
6. AI receives the same concept metadata as context

## How it connects to workflow

This model does not replace the workflow state machine.

Instead, it sits on top of the existing workflow and explains the learning value inside it:

- submission states still belong to humans
- issue codes still originate from technician review
- revision steps remain deterministic
- AI only interprets the structured learning layer

## Honest limitation

This is still an inferred learning model, not a mastery database. It is strongest where the workflow already exposes real issue evidence.