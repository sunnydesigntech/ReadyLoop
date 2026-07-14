# ReadyLoop Pilot Templates

These templates are sanitized setup aids for the school-owned Stage 1 staff pilot. They are not evidence that the school-owned environment exists.

## Files

| File | Purpose |
| --- | --- |
| `Jobs.headers.csv` | Header row for the school-owned `Jobs` tab. |
| `Users.sample.csv` | Sample/test users for admin, teacher, technician, and student roles. |
| `Audit.headers.csv` | Header row for the school-owned `Audit` tab. |
| `ScriptProperties.sample.md` | Script Properties checklist for the school-owned Apps Script project. |
| `RL-PILOT-seed-sample.csv` | Sample `RL-PILOT-*` row shape for dry-run-reviewed seed planning. |

## Rules

- Real Apps Script IDs, Sheet IDs, Drive IDs, Gmail recipients, OAuth files, credentials, and tokens never belong in repository docs.
- Set real Script Properties only inside the school-owned Apps Script project.
- `READYLOOP_EMAIL_ENABLED=false` is required for first UAT.
- Every pilot row ID must begin with `RL-PILOT-`.
- Use sample/test accounts only; live students remain blocked.
- Do not seed sample rows until preflight and dry-run rehearsal are safe.
