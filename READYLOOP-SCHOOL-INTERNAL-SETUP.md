# ReadyLoop School-Internal Setup

Use this only for a controlled school deployment. The public AIREA demo should remain PUBLIC_DEMO unless deliberately configured otherwise.

## Required Script Properties

| Property | Purpose |
| --- | --- |
| `READYLOOP_MODE` | `PUBLIC_DEMO` or `SCHOOL_INTERNAL` |
| `READYLOOP_SHEET_ID` | Preferred school workflow spreadsheet ID |
| `READYLOOP_SUBMISSIONS_SHEET_NAME` | Optional submissions tab override, default `Jobs` |
| `READYLOOP_AUDIT_SHEET_NAME` | Optional audit tab override, default `Audit` |
| `READYLOOP_DRIVE_FOLDER_ID` | Approved Drive folder for managed uploads |
| `READYLOOP_EMAIL_ENABLED` | `true` only after notification testing |
| `READYLOOP_TEST_EMAIL_RECIPIENT` | Optional safe recipient for email testing |
| `READYLOOP_DEMO_SUBMISSIONS_ENABLED` | Optional demo/test Sheet persistence toggle |
| `READYLOOP_DEMO_SHEET_ID` | Optional separate demo/test Sheet ID |

Legacy properties `SHEET_ID_JOBS` and `DRIVE_FOLDER_ID` remain supported for compatibility.

## Setup Steps

1. Create or approve the school workflow spreadsheet.
2. Run `setup()` in Apps Script to verify Jobs, Audit, and Users sheets.
3. Provision Users with email, display name, role, year, class, and active flag.
4. Configure Drive folder permissions for student evidence and technician access.
5. Keep `READYLOOP_EMAIL_ENABLED=false` until test emails are verified.
6. Run `preflight()` and Admin Ops config health.
7. Test one student submission, technician send-back, resubmission, approval, queue, and completion path with non-sensitive test accounts.

## Safety Position

- Public demo data remains separate.
- AI supports explanation and note drafting only.
- Teachers and technicians make final decisions.
- Role access and audit trails must be reviewed before real student rollout.
