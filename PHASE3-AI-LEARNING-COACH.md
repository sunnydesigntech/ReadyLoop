# Phase 3 AI Learning Coach

## Upgrade Summary

The Ask sidekick is now version `3.0`.

It still stays bounded and non-decisional, but it now has a better learning context:

- current job and issue families
- concept focus
- concept library cards already visible in UI
- mastery-map signals
- saved student reflection
- progress signals and vocabulary history

## New Behaviors

The fallback and server prompt now support more coaching-like responses for:

- direct concept explanation
- comparing two fabrication concepts
- interpreting the student's mastery-map signals honestly
- reusing saved reflection as a self-check
- reinforcing concept-specific DT vocabulary

## Boundaries Kept Intact

The AI still does not:

- approve or reject work
- change workflow state
- grade students
- act as a teacher or technician
- discuss personal data or other students' submissions

## Important Design Choice

Mastery-map and reflection inputs are treated as evidence, not certainty.

The prompt explicitly tells the model not to turn them into fake grades or overconfident claims.
