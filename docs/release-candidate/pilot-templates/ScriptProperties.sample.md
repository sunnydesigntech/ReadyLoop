# ReadyLoop Staff Pilot Script Properties Sample

Use this as a sanitized checklist only. Set real values only inside the school-owned Apps Script project's Script Properties.

| Property | First-UAT sample value | Notes |
| --- | --- | --- |
| `READYLOOP_MODE` | `SCHOOL_INTERNAL` | Use only in the separate school-owned Apps Script project. Do not set this on the public deployment. |
| `READYLOOP_SHEET_ID` | `YOUR_SCHOOL_OWNED_SHEET_ID` | Store the real value only in Script Properties. Do not put real IDs in docs. |
| `READYLOOP_SUBMISSIONS_SHEET_NAME` | `Jobs` | Must match the school-owned Sheet tab. |
| `READYLOOP_AUDIT_SHEET_NAME` | `Audit` | Must match the school-owned Sheet tab. |
| `READYLOOP_DRIVE_FOLDER_ID` |  | Leave blank for reference-only first UAT unless a managed school folder is approved. |
| `READYLOOP_EMAIL_ENABLED` | `false` | Required for first UAT. |
| `READYLOOP_TEST_EMAIL_RECIPIENT` |  | Leave blank for first UAT. Add only after email policy approval. |
| `READYLOOP_DEMO_SUBMISSIONS_ENABLED` | `false` | Not needed for `SCHOOL_INTERNAL` staff pilot. |
| `READYLOOP_DEMO_SHEET_ID` |  | Leave blank unless an approved separate demo/test Sheet exists. |

First UAT rule: Gmail remains disabled, sample users only, and seed/clear actions target only `RL-PILOT-*` rows after preflight and dry-run pass.
