# ReadyLoop School Pilot Smoke Tests

These tests are for a controlled school-owned staff pilot using sample users and `RL-PILOT-*` sample submissions. Do not use live student data.

## Student Smoke Tests

- Open Study Studio.
- Complete one lesson open and one quiz attempt.
- Submit one `RL-PILOT-*` laser request with a safe Drive reference.
- Submit one `RL-PILOT-*` 3D printing request with a safe file reference.
- View the receipt and confirm data mode is pilot/demo, not production public demo.
- View returned issue codes and technician note after send-back.
- Save one reflection.
- Start a revision and confirm revision number/original submission ID are visible.

## Technician Smoke Tests

- Open the queue.
- Open an `RL-PILOT-*` submission detail.
- Open or inspect the file reference label without implying hidden file inspection.
- Send back with issue code plus student-facing note.
- Reject with reason.
- Approve a valid sample submission.
- Queue an approved sample submission.
- Mark in production.
- Mark completed.
- Verify status history and audit context.
- Confirm invalid transitions are disabled with reasons.
- Confirm AI can draft wording but cannot apply a decision.

## Teacher Smoke Tests

- Review issue-code trends.
- Review returned submission count.
- Review revision chains.
- Review reflection pending/saved counts.
- Draft a nudge or reteach note with AI.
- Confirm no message is sent automatically.
- Confirm issue trends are formative evidence, not grades.

## Admin Smoke Tests

- Run preflight.
- Run pilot diagnostics.
- Run dry-run rehearsal.
- Verify audit.
- Copy staff-pilot handoff.
- Copy preflight and rehearsal reports.
- Dry-run clear.
- Clear only listed `RL-PILOT-*` rows after UAT.
- Confirm public-demo boundary remains visible.

## Pass Criteria

- No real student data is used.
- No real Gmail is sent during first UAT.
- No non-`RL-PILOT-*` rows are seeded or cleared.
- Audit verification explains any missing event clearly.
- Staff can identify the next safe action from Admin.
- Teachers and technicians understand that humans make final review, safety, approval, rejection, queueing, and fabrication decisions.
