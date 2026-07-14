# ReadyLoop Student Learning Loop Functionality

Current pass: real-system hardening after Apps Script @155.

## PUBLIC_DEMO

- Study progress: lesson opens and quiz attempts are stored in browser session storage under `readyloop_student_study_progress_v1`.
- Pre-submit check: laser and 3D print checks map common issues to DT concepts, self-checks, and Ask Coach prompts.
- Submission: students can create safe `RL-DEMO-YYYYMMDD-###` demo submissions with file reference/Drive-style link, material, machine, and design intention.
- Receipt/status: saved demo submissions show a receipt, data mode, file reference, and no-production-write/no-real-email messaging.
- Revision: returned/demo issue codes open Revision Clinic and concept explanations.
- Reflection: reflections can be saved against visible submissions in session/demo state.
- Ask Coach: receives safe page, loop step, concept, readiness, submission status, issue codes, and session study progress counts.

## SCHOOL_INTERNAL

- Submission persistence is `CONFIG_READY`: it requires `READYLOOP_MODE=SCHOOL_INTERNAL`, a configured Sheet, authorised users, and approved Drive evidence flow.
- Reflection persistence is `READY_REAL` when the configured Jobs sheet has `student_reflection_json`.
- File evidence can be Drive upload or approved Drive link only after Drive permissions and folder ID are configured.
- Email is preview-only unless school policy enables `READYLOOP_EMAIL_ENABLED=true`.

## Intentionally Not Automated

- AI does not grade learning, approve submissions, reject files, schedule work, fabricate, or replace staff.
- AI does not claim full file inspection. It can explain likely issues from visible metadata, issue codes, and concept cards only.

## Next Engineering Steps

- Add authenticated per-user study progress storage for `SCHOOL_INTERNAL`.
- Add explicit revision version fields such as `originalSubmissionId`, `revisionNumber`, and `resubmittedAt`.
- Add checklist persistence per submission if staff want evidence of completed pre-submit checks.
## Staff-Pilot Revision Update

Students can start a revision resubmission from Revision Clinic. In `PUBLIC_DEMO`, the resubmission carries session-safe linkage fields:

- `originalSubmissionId`
- `revisionNumber`
- `resubmittedAt`
- `previousIssueCodes`

`SCHOOL_INTERNAL` revision persistence is config-ready; the school Sheet schema must be approved before adding durable revision-chain columns.
# ReadyLoop Student Learning Loop — Pilot Revision Addendum

During staff UAT, a returned `RL-PILOT-*` submission should show the previous issue codes and technician note. Starting revision should create a linked resubmission carrying:

- `originalSubmissionId`
- `revisionNumber`
- `resubmittedAt`
- `previousIssueCodes`
- reflection context where available

Reflection should be saved or strongly prompted before resubmission so the loop remains Learn · Check · Submit · Revise · Reflect.

The receipt/status view should show the revision chain clearly: original submission ID, revision number, previous issue codes, resubmitted time where available, and reflection status. This lets the technician and teacher compare the latest revision against the original returned issue without exposing private data in the public demo.
## File-Analysis Learning Loop

Student submission now includes a bounded file-analysis layer:

- Metadata/reference checks run from the file reference, process, material, dimensions, and design intention.
- PUBLIC_DEMO can run safe local/sample SVG content analysis without fetching Drive files or uploading private files.
- Receipts show analysis mode, detected issue codes, unsupported/manual checks, and the technician-review boundary.
- SVG findings are phrased as direct detection where tags are present and as possible/heuristic where geometry is inferred.
- STL findings are limited to ASCII metadata/facet count plus not-verified warnings.

The learning loop remains: learn the concept, check the reference or supplied content, submit evidence, revise based on issue codes, and reflect on the next self-check.

## Ask Coach Contextual Fallback

Student Ask Coach now handles vague but common prompts from Pre-Submit, Submit, Revision Clinic, Study Studio, and status views. If a student asks `Why is this issue important?`, `What does this mean?`, `How do I fix it?`, or `Can I submit now?`, the answer uses the selected issue, selected concept, file-analysis result, current page, or latest submission before falling back to a general DT fabrication answer.

The selected Pre-Submit issue is stored as safe browser-session context only. It does not expose private data or write to production records.
## Whole-System Refinement Note - 2026-05-01

- Student Submit now makes the bounded file-analysis “Best next action” visible, so metadata/reference checks and safe SVG/STL analysis lead to one concrete student move.
- Manual/unsupported checks are separated from detected or possible issues, which keeps students from treating a reference check as hidden file inspection.
- The learning loop remains Learn -> Check -> Submit -> Revise -> Reflect: receipt/status, revision, and reflection stay connected to visible issue codes and technician notes where available.
