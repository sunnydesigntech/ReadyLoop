# Phase 3 Reflection Layer

## Goal

Phase 3 adds a saved self-explanation layer to the revision clinic.

Students can now record:

- what they changed
- what concept became clearer
- why it matters to the machine or workflow
- what they will check earlier next time
- which DT terms they can now use more accurately

## Persistence Design

Reflection is persisted in the Jobs sheet through one append-only field:

- `student_reflection_json`

This keeps migration risk low and matches the repo's existing JSON-backed schema pattern.

## Auth Boundaries

- students can save reflection only on their own jobs
- teachers remain read-only
- technicians and admins can read the signal and may update in trusted admin flows if needed
- anonymous users cannot write reflections

## UI Flow

The reflection form now lives directly inside the `NeedsFixView` revision clinic.

That creates one learning loop:

1. technician issue
2. plain-language explanation
3. fix checklist
4. student reflection
5. resubmission

## Why It Matters

Without reflection, the platform can tell that a revision happened.

With reflection, it can also capture what the student thinks they learned, which is much closer to a real self-study loop.
