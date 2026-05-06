# ReadyLoop Submission Integration Audit

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Apps Script deployment: @152

Latest tests: 345 passed, 0 failed.

## Architecture Map

- Student submissions are created in `lib/SubmissionForm.jsx` and passed through `API.createJob`.
- In the public demo, `lib/api.jsx` keeps demo submissions in browser session storage only.
- Demo IDs use the `RL-DEMO-YYYYMMDD-###` format.
- Student-facing receipts now show the submission ID, file reference, design intention, data mode, and safe storage boundary.
- Real school workflow persistence remains in `appsscript/Jobs.gs`, `appsscript/Files.gs`, and `appsscript/Mail.gs`.
- Optional demo/test Sheet persistence is available through `createReadyLoopDemoSubmission`, but only if `READYLOOP_DEMO_SUBMISSIONS_ENABLED=true`.

## What Is Real

- The Apps Script project has real backend routes for jobs, files, audit, roles, mail, and operations.
- The Google Workspace architecture is real: Apps Script, Sheets, Drive, Gmail, and app properties.
- Staff role views can manage the in-memory demo state during public presentation.

## What Is Demo/Test

- The public deployment does not write public submissions into the production student job database.
- Public demo submissions are browser-session records unless a separate configured demo/test Sheet is explicitly enabled.
- File handling in the public demo accepts a Drive link or realistic filename as a safe reference.
- 3D print submissions also require a dimension screenshot/reference so scale evidence is visible without uploading a real private file.
- Public demo email is preview/status wording only; no real student email is sent.
- Technician storage cards display the safe file reference directly and label it as demo/reference evidence rather than pretending a Drive upload happened.

## Safety Result

No real student data is required or exposed in the public demo. AI supports explanation, preparation, revision, and reflection only. Teachers and technicians keep final learning, safety, approval, rejection, and fabrication decisions.
