# ReadyLoop Drive Evidence Flow

ReadyLoop supports file evidence without turning the public demo into an uncontrolled uploader.

## PUBLIC_DEMO

- Uses file reference / Drive-link text only.
- Saves references in browser session as demo data.
- Does not upload files.
- Does not copy files.
- Does not expose private file contents.
- Labels should say `file reference / Drive link`, not `uploaded`.

## SCHOOL_INTERNAL

School-internal mode can use one of two approved patterns:

1. Drive link/reference:
   - Student pastes a school-approved Google Drive file or folder link.
   - Apps Script extracts the Drive file/folder ID when possible.
   - The Sheet stores `file_drive_id` and/or `file_url`.
   - Technician opens the link using authorised school permissions.

2. Managed Drive folder upload:
   - Requires `READYLOOP_MODE=SCHOOL_INTERNAL`.
   - Requires `READYLOOP_DRIVE_FOLDER_ID` or legacy `DRIVE_FOLDER_ID`.
   - Uploads are grouped by month and school account.
   - Sharing is attempted for domain-with-link access and audit-logged if it fails.

## Safety Guards

- Anonymous public users cannot upload.
- PUBLIC_DEMO upload calls return safe demo metadata or are blocked.
- Actual Drive upload is only available in SCHOOL_INTERNAL mode.
- Invalid/missing evidence returns a validation error instead of pretending the file was saved.

## Admin Health

Admin Ops reports Drive mode as:
- `REFERENCE_ONLY` when no managed folder is configured.
- `MANAGED_DRIVE_FOLDER` when a configured folder exists.

Before real rollout, confirm Drive permissions with a test student, technician, and admin account.
## Preflight And Pilot Policy

The Admin preflight reports Drive mode as `REFERENCE_ONLY` or `MANAGED_DRIVE_FOLDER`.

- `PUBLIC_DEMO`: file reference only; no real Drive upload.
- `DEMO_SHEET`: demo/test references only unless a safe test folder is explicitly configured.
- `SCHOOL_INTERNAL`: approved Drive link or managed folder only after `READYLOOP_DRIVE_FOLDER_ID` is configured and reachable.

Do not label a file as uploaded unless the actual Drive upload path has run successfully.
## Staff-Pilot Diagnostics

Drive remains reference-only in `PUBLIC_DEMO`. The safe helper `testReadyLoopDriveReference(url)` only parses a Drive file/folder ID and does not upload, copy, or inspect private file contents.

For `SCHOOL_INTERNAL`, managed-folder testing is allowed only after the configured folder is approved and reachable. Until then, staff UAT should use approved Drive links and verify technician access manually.
