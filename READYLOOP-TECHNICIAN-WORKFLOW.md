# ReadyLoop Technician Workflow

The technician workflow is the production-control layer. AI can draft explanations, but technicians make every fabrication decision.

## Current Flow

1. Open Technician queue.
2. Select a submission.
3. Review machine, material, dimensions/reference, design intention, file evidence, and current status.
4. Select issue code(s) if the submission needs fixing.
5. Add a technician note.
6. Apply a human-controlled action:
   - Approve
   - Queue
   - Send back with issues
   - Reject
   - Mark in production
   - Mark completed

## Guards

- Send-back requires at least one issue code and a note in the UI flow.
- Reject requires a reason.
- Server status transitions are role-gated.
- PUBLIC_DEMO changes stay in browser/session demo state.
- SCHOOL_INTERNAL changes write to Sheet and Audit.

## Issue-Code Purpose

Issue codes should connect a returned file to a learnable IB Design Technology concept: open paths, text conversion, line colour, duplicate lines, kerf/material fit, STL manifold geometry, missing dimensions, or support/orientation.

AI note drafts are allowed only as wording support. The technician applies the status change.

## Hardening Update

- Demo and school-internal status updates now reject invalid state transitions instead of trusting the UI alone.
- Send-back now requires both at least one issue code and a technician note at the UI, demo API, and Apps Script validation boundary.
- Rejection requires a reason at the UI, demo API, and Apps Script validation boundary.
- Failed backend updates roll back the optimistic UI state so the queue does not display a misleading status.
## Staff-Pilot Update

Technician detail now surfaces status history/audit-trail context, file-evidence access status, revision number/original submission ID where present, and a student-friendly note copy action.

Send-back remains guarded: issue code plus student-facing note are required. Rejection requires a reason. AI can draft wording, but the human technician applies every status decision.
# ReadyLoop Technician Workflow — Staff Pilot Addendum

Technician UAT should use a selected `RL-PILOT-*` sample row. The detail view must show file evidence/reference, file access status, issue codes, revision number, original submission ID, status history, and audit context.

Guarded actions remain required:

- send-back requires issue code and student-facing note
- reject requires reason
- approve, queue, production, and complete must follow valid transitions
- AI may draft notes but cannot apply decisions

The pilot detail should show valid next transitions and disabled invalid transitions with a reason. After each real sample-row action, staff should verify the student-visible status, status history, and audit summary before continuing to the next transition.
## File-Analysis Review Support

Technician detail now shows a bounded file-analysis summary when available:

- Analysis mode: checklist, metadata/reference, or content analysis.
- Detected or possible issue codes with evidence.
- Unsupported/manual checks that still require technician inspection.
- Student explanation and technician summary.
- Copyable issue note and Ask Coach prompt for student-friendly wording.

This does not automate any decision. Send-back, approval, queue, rejection, in-production, and completion remain human-controlled and guarded by status-transition rules.
## Whole-System Refinement Note - 2026-05-01

- Technician detail now exposes a clearer bridge from bounded file analysis to human review: “Use analysis issue” maps the first analysis finding to a technician issue code where possible, opens send-back mode, and drafts an editable student-facing note.
- Demo/session actions now state that they update the safe demo queue only and do not write production Sheets, send Gmail, upload Drive files, or make an AI decision.
- The action guards remain unchanged: send-back requires at least one issue code and a note, rejection requires a reason, invalid transitions stay disabled, and AI can draft/explain but cannot apply a status change.

## End-to-End Product QA Addendum - 2026-05-02

Final QA classifies the Technician path as `ACCEPTABLE` for `PUBLIC_DEMO`:

- Queue/detail, file reference, analysis summary, issue-code selection, note drafting/copying, and revision/status context are visible.
- Analysis-to-issue-code support is a review aid only.
- Send-back/reject guards and invalid-transition reasons remain visible.
- Public-demo actions remain session/sample-only and do not imply production Sheet writes, real Gmail, real Drive upload, or AI decision-making.
