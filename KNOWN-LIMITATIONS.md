# Known Limitations

This document records what the system intentionally does not do, what it does imperfectly, and what would need to change before scaling beyond a single-class pilot.

---

## Intentional scope limits

### No real file analysis
The AI helper paraphrases human-written issue codes and answers student questions about fabrication. It does not scan uploaded files. The TechDetail panel shows a summary of the job's metadata; the technician still opens the file manually and makes the approval decision.

### No drag-and-drop queue ordering
The technician queue is sorted by submission time. There is no manual reordering. Prioritisation is done offline.

### No student notifications
Students are not emailed when their job state changes. They must check the dashboard. Adding outbound student email would require adding student emails to the USERS config and adding Mail_ calls in `Jobs_updateState`.

### No multi-file jobs
A job has exactly one design file. Assemblies or projects with multiple parts must be submitted as separate jobs or combined into a single file before upload.

### No pathway filtering in SubmissionForm
The `allowedMachines` list is identical for all pathways (both branches of the pathway conditional are the same). If your school has separate machine pools for different courses, this would need to be implemented in `Config.gs` and surfaced through the API.

### No real-time push
Job list updates are fetched on page load and on explicit user action (approve/return/reject etc.). There is no polling or WebSocket. A student who is waiting will not see their job status update until they refresh.

---

## Things that work but have rough edges

### File sharing failures are silent to the student
If Google Drive setSharing fails (permissions, quota), the audit log records `file_sharing_failed`, but the student and technician see a normal "file uploaded" response. The file link may return "no access". The admin must inspect the audit log to find these.

### Audit log is append-only with no UI
`Audit.gs` writes rows to the `AUDIT` sheet. There is no built-in view in the dashboard for it. An admin must open the spreadsheet directly. This is fine for a small-scale pilot; a larger deployment would want a filtered admin view.

### AI responses are not personalised
`askSidekick`, `paraphraseIssues`, and `explainRule` use a fixed system prompt. They do not know the student's specific file, the actual dimensions, or their prior submission history. Responses are general fabrication guidance only.

### Issue code config is in code, not the spreadsheet
`ISSUE_CODES` is defined in `data.jsx`. Adding new issue types requires a code change and a new deployment. A technician cannot add a new code type from the dashboard.

### Machine and year rule config requires a redeployment
`MACHINES` and `YEAR_RULES` live in `Config.gs`. Changing them requires pushing via clasp and creating a new deployment version. There is no admin UI for these.

### NeedsFixView progress is local-only
The step-by-step fix checklist state (which checkboxes the student has ticked) is stored in React component state, not persisted to the server. Refreshing the page resets progress.

---

## Scale limits

| Limit | Current behaviour | What breaks |
|---|---|---|
| Concurrent users | Untested above ~30 | Apps Script quotas; Spreadsheet contention |
| Jobs per class | Untested above ~200 | `Jobs_list` reads the whole sheet on every call |
| File size | Apps Script `Utilities.newBlob` is fine to ~5 MB; Drive upload via `doPost` raw bytes may fail over ~10 MB | Upload silently fails or times out |
| AI API cost | Each `askSidekick` call hits the configured LLM endpoint | No rate limiting or quota guard; a class of 30 all asking simultaneously could spike cost |

---

## Security scope

The system is designed for **within a school Google Workspace domain**. It relies on `Session.getActiveUser().getEmail()` for identity. It is not designed for:

- Public internet access (no authentication for non-Workspace users)
- Sharing jobs across schools
- Student-editable configs

The demo mode (`?demo=1`) allows UI exploration without auth. Demo endpoints are gated at the server so no data is written in demo mode.

---

## Out of scope by design

- Grading or marks — the system explicitly refuses AI grading requests
- Parent visibility — no parent-facing role
- Timetable / booking — no machine booking calendar
- Material inventory — no stock tracking
