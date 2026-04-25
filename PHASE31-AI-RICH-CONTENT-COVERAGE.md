# Phase 31 AI Rich Content Coverage

Deployment: Apps Script version 124

Final test result: 322 passed, 0 failed

## Root Issue Addressed

The prompt `Teach me the DT foundations I should know before a fabrication submission.` previously fell through to generic support guidance. This was a core learning-pathway failure.

## Client Coverage

`lib/ai.jsx` now includes deterministic rich answers and routing for:

- DT foundations before submission
- IB DT fabrication basics
- CAD vs CAM
- Vector vs raster
- Laser cutting file preparation
- 3D printing file preparation
- Open and closed paths
- Line colour and line weight
- Text to curves/outlines
- Duplicate lines
- Kerf, tolerance, material thickness, tab and slot fit
- Scale and dimensions
- Orthographic, isometric, exploded view, and technical communication
- STL, 3MF, manifold, watertight geometry
- Wall thickness, support orientation, overhangs, infill
- Pre-submit checklist
- Why a file was returned
- Revising returned work
- Reflection after feedback
- Asking a technician for help
- Machine-ready file judgement

## Role-Specific Coverage

Teacher coverage includes:

- workshop feedback as IB DT teaching evidence
- misconception reteaching
- 5-minute CAM foundations mini-lesson
- supportive student nudge
- repeated issue-code interpretation
- using reflections without grading

Technician coverage includes:

- student-friendly open-path feedback
- explaining issues without approving or rejecting
- choosing issue codes
- calm send-back wording
- technician approval checks

Admin and judge coverage includes:

- what MakeReady is
- AIREA Stream 1 fit
- AI does not grade
- AI does not approve or reject jobs
- AI does not replace teachers or technicians
- demo uses sample data only
- Google Workspace architecture
- scale, sustainability, and extension beyond IB DT

## Server Guard Coverage

`appsscript/AI.gs` mirrors the high-risk deterministic answers so the deployed Apps Script build can answer known prompts even without relying on a live model response.

## Prompt Spec

`prompts/ask-sidekick.md` now states that learning-pathway prompts must be answered as short structured mini-lessons, not redirected to concept cards or workshop hours.

## Live Verification

The deployed Ask Coach was tested with:

`Teach me the DT foundations I should know before a fabrication submission.`

The live answer returned the expected rich mini-lesson structure, including CAD vs CAM, machine-readable geometry, material/tolerance, check-revise-reflect, a self-check, and a next action.

## Boundary

All role and judge answers preserve the same responsible-AI boundary: AI supports learning, explanation, retry, and reflection; humans keep final decisions for grading, review, safety, approval, rejection, scheduling, and production.
