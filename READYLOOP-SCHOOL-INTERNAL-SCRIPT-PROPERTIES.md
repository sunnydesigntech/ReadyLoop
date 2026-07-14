# ReadyLoop School-Internal Script Properties

These Apps Script properties control whether ReadyLoop stays a public demo or becomes a controlled internal school workflow.

| Property | Purpose | PUBLIC_DEMO | DEMO_SHEET | SCHOOL_INTERNAL | Safe default | Danger if misconfigured | UI masking / preflight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `READYLOOP_MODE` | Selects `PUBLIC_DEMO`, `DEMO_SHEET`, or `SCHOOL_INTERNAL`. | Required safe default. | Required. | Required. | `PUBLIC_DEMO` | Wrong mode can route writes to the wrong workflow. | Shown as mode/verdict. |
| `READYLOOP_SHEET_ID` | Approved school or staging spreadsheet. | Not used. | Required for Sheet pilot. | Required. | blank | Wrong ID can write to an unintended Sheet. | Masked; preflight reports configured/reachable/header status. |
| `READYLOOP_SUBMISSIONS_SHEET_NAME` | Submissions tab. | Not used. | Required. | Required. | `Jobs` | Wrong tab can hide or misplace pilot rows. | Shown as tab/header status. |
| `READYLOOP_AUDIT_SHEET_NAME` | Audit tab. | Preview only. | Required for pilot audit. | Required. | `Audit` | Missing audit weakens rollback and accountability. | Shown as audit tab/header status. |
| `READYLOOP_DRIVE_FOLDER_ID` | Approved Drive evidence folder. | Not used. | Optional. | Required if school policy requires managed folder. | blank / reference-only | Wrong folder can expose files or block technician access. | Masked; preflight reports Drive mode/reachability. |
| `READYLOOP_EMAIL_ENABLED` | Enables real Gmail sending only after approval. | Must be `false`. | Normally `false`. | Optional after policy approval. | `false` | Incorrect `true` can send unintended email. | Shown as Gmail mode. |
| `READYLOOP_TEST_EMAIL_RECIPIENT` | Pilot-only test recipient. | Not used. | Optional. | Required for test-send pilot. | blank | Wrong recipient can leak pilot notifications. | Masked; preflight shows configured/not configured. |

## Required Approval Before Live Students

- approved school Sheet and tabs
- approved Drive evidence policy
- role provisioning for admin, teacher, technician, and sample student
- audit policy and retention/access review
- Gmail policy and test recipient review
- staff UAT using only sample users and `RL-PILOT-*` rows

`SCHOOL_INTERNAL` must not be enabled on the public demo deployment.

## Release Boundary

Do not publish real property values. Public GitHub docs should describe property names, purposes, and safe defaults only. School-owned deployments should set real IDs and recipients inside Apps Script Script Properties, not in source files.
