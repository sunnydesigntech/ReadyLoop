# ReadyLoop Gmail Notification Flow

ReadyLoop notification behaviour is deliberately conservative.

## PUBLIC_DEMO

- No real email is sent.
- Receipts and admin copy state that email is preview/status only.
- Mail audit entries are not required for public demo session records.

## SCHOOL_INTERNAL

Default behaviour remains preview/log-only unless explicitly enabled:

- `READYLOOP_EMAIL_ENABLED=false` or unset: record `mail_preview`, do not send.
- `READYLOOP_EMAIL_ENABLED=true`: send email using Apps Script `MailApp`.
- `READYLOOP_TEST_EMAIL_RECIPIENT` can redirect real sends to a safe test inbox during rollout.

## Notification Events

Implemented events:
- student submission receipt/status changes
- technician new submission / resubmission notifications
- teacher needs-fix / rejected / completed awareness updates
- special-request sponsor notification

## Audit

Mail actions record:
- `mail_preview` when disabled
- `mail_sent` when enabled and successful
- `mail_failed` when MailApp errors

Mail preview or failure must not make a submission save fail. Humans still make all approval, rejection, safety, and fabrication decisions.
## Preflight And Pilot Policy

Gmail remains `PREVIEW_ONLY` by default. `READYLOOP_EMAIL_ENABLED=true` is valid only in `SCHOOL_INTERNAL` after school email policy review.

For staff UAT, use `READYLOOP_TEST_EMAIL_RECIPIENT` first. Public demo mode never sends real email, even when students create `RL-DEMO` records.
## Staff-Pilot Diagnostics

Gmail stays preview-only by default. Public demo cannot send real mail. A real test send requires:

- `READYLOOP_MODE=SCHOOL_INTERNAL`,
- `READYLOOP_EMAIL_ENABLED=true`,
- `READYLOOP_TEST_EMAIL_RECIPIENT` configured,
- school email policy approval,
- explicit admin invocation.

Pilot diagnostics expose the mode and test-recipient status without sending mail.
