# ReadyLoop Real-System Readiness Audit

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Apps Script deployment: @155  
Latest local test baseline after this pass: 352 passing, 0 failed

ReadyLoop now supports a dual-mode architecture: PUBLIC_DEMO remains safe and session/demo-only, while SCHOOL_INTERNAL can save authorised submissions to configured Google Workspace resources.

## UI and AI follow-up

The post-readiness UI pass fixed a Study Studio card-grid issue that made lesson cards unreadable at laptop widths. Ask Coach now receives safe page, progress, submission, role, and mode context so it can guide students through Learn -> Check -> Submit -> Revise -> Reflect without claiming hidden file inspection or automated decisions.

| Feature | Status | Evidence / next action |
| --- | --- | --- |
| Student form validation | READY_REAL | Client validates required fields; Apps Script revalidates title, machine, material, file evidence, special-request teacher, and 3D dimension evidence. |
| Job ID generation | READY_REAL | School-internal path keeps `J-####`; public demo uses `RL-DEMO-YYYYMMDD-###` in browser session. |
| Sheet persistence | PARTIAL | SCHOOL_INTERNAL writes to configured Sheet via `READYLOOP_SHEET_ID` or legacy `SHEET_ID_JOBS`; PUBLIC_DEMO never writes production. |
| Drive file upload | BLOCKED_BY_CONFIG | Real upload only works in SCHOOL_INTERNAL with `READYLOOP_DRIVE_FOLDER_ID` or legacy `DRIVE_FOLDER_ID`; public demo uses references only. |
| Drive file-link/reference storage | READY_REAL | Google Drive links are accepted, file IDs are extracted server-side, and references are visible to technician/admin views. |
| Gmail notification | PARTIAL | Preview/log-only by default; real send requires `READYLOOP_EMAIL_ENABLED=true` in SCHOOL_INTERNAL and can use `READYLOOP_TEST_EMAIL_RECIPIENT`. |
| Student receipt | READY_REAL | Receipt shows ID, data mode, file reference, design intention, no-production-write, and no-real-email boundary in public demo. |
| Student status tracking | READY_REAL | PUBLIC_DEMO session records update across Student/Technician in same browser; SCHOOL_INTERNAL status updates persist to Sheet. |
| Technician queue | READY_REAL | Reads shared visible job store; public-demo records appear in same session; staff mode reads authorised Sheet rows. |
| Technician detail review | READY_REAL | Detail view shows file evidence, material, dimensions/reference, issue codes, notes, and human decision controls. |
| Approve / queue / send back / reject | READY_REAL | Actions update state; send-back/reject are guarded in UI and server state transitions remain role-gated. |
| Issue-code selection | READY_REAL | Technician/admin can assign issue codes; issue codes become student learning material. |
| Technician note saving | READY_REAL | Notes persist in demo session or Sheet-backed job row; audit event is recorded in school-internal mode. |
| Teacher learning signals | PARTIAL | Teacher view aggregates visible sample/session/school rows into misconception and reteach signals. |
| Teacher nudge / reteach view | READY_DEMO_ONLY | Functional planning/nudge UI with AI support; marking follow-up done remains future operational work. |
| Admin user/role management | PARTIAL | Admin can inspect users/roles and masking; editing users remains a setup/admin Sheet responsibility. |
| Admin config view | READY_REAL | Admin Ops now surfaces mode, Sheet/Drive/Mail health, and preview/send boundaries. |
| Audit log | READY_REAL | School-internal create/update/state/mail preview events are logged; public demo uses local/demo audit display. |
| AI question coverage | READY_REAL | Client and Apps Script deterministic answers cover public-demo and school-internal workflow questions. |
| Privacy / masking | READY_REAL | Public demo uses sample data and masks email-like values in admin surfaces. |
| Public-demo separation | READY_REAL | PUBLIC_DEMO never writes production, uploads Drive files, or sends real email. |
| School-internal mode separation | PARTIAL | Implemented behind config; final production rollout still needs school-approved properties, scopes, provisioning, and retention policy. |

Remaining blockers for full school rollout:
- Configure a school-approved Sheet, Drive folder, and user provisioning.
- Decide whether real Gmail notifications should be enabled or kept preview-only.
- Run staff-only user acceptance testing before using real student submissions.
- Confirm school data-retention and access-review policy.
