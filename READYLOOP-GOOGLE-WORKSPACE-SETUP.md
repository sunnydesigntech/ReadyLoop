# ReadyLoop Google Workspace Setup

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Apps Script deployment: @152

Latest tests: 345 passed, 0 failed.

## Production Dashboard Foundation

ReadyLoop builds on a Google Workspace fabrication dashboard pattern:

- Google Apps Script: web app, server functions, role logic, audit, and integration glue.
- Google Sheets: job rows, users/roles, audit events, and workflow metadata.
- Google Drive: uploaded fabrication files and optional screenshots.
- Gmail: workflow notifications in controlled live mode.

## Public Demo Mode

The public demo is intentionally safe:

- Submissions are saved in browser session storage.
- File input is stored as a Drive link or filename reference.
- 3D print dimension evidence is stored as a safe screenshot/reference label unless a separate demo Drive folder is later configured.
- Technician view labels demo file evidence as a reference and explicitly states that no real Drive upload is performed in the public demo.
- Email is preview/status only.
- No production student records are changed.
- No real student information is shown.

## Optional Demo/Test Sheet Persistence

Server support exists for a separate demo/test Sheet:

- Set `READYLOOP_DEMO_SUBMISSIONS_ENABLED=true`.
- Set `READYLOOP_DEMO_SHEET_ID` to a safe demo spreadsheet.
- Optionally set `READYLOOP_DEMO_SUBMISSIONS_TAB`; otherwise the tab is `ReadyLoopDemoSubmissions`.
- The schema includes ID, timestamp, data mode, display student, year/class, project title, machine, material, file reference, design intention, issue codes, AI summary, status, reviewer notes, and email preview status.

## Drive Setup

Use a separated demo/test Drive folder before any live pilot:

- Store `READYLOOP_DEMO_DRIVE_FOLDER_ID` or equivalent property if actual Drive writes are later enabled.
- Do not use a personal uncontrolled folder.
- Keep file permissions role-based.
- Do not expose private file contents in the public demo.

## Gmail Setup

Email should stay disabled or preview-only for the public demo. If email is enabled later, use a test-recipient allowlist first and avoid emailing real students from the competition deployment.
## School-Internal Preflight Update

Run `getReadyLoopPreflightStatus()` before staff UAT. The report checks configured Sheet ID, required submissions/audit/users headers, Drive folder reachability, Gmail mode, role provisioning, public-demo protection, and dangerous config warnings.

`SCHOOL_INTERNAL` must stay disabled until the school approves the Sheet, Drive folder, role list, audit policy, email policy, data-retention policy, and staff UAT.
