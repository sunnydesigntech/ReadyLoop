# Real-Use Checklist

Use this before handing the system to a live class. Each item is a binary pass/fail check a teacher or technician can do in under five minutes total.

---

## Setup checks (admin, before first use)

- [ ] **Spreadsheet named `DT_FABRICATION_DB`** exists in the same Google Drive as the deployment. *(Jobs will not persist otherwise.)*
- [ ] **`setup()` run** — Jobs (23 columns), Audit, and Users sheets exist with full header rows. Safe to re-run: idempotent.
- [ ] **`preflight()` run** — all items green in the Apps Script log. Fix any warnings before students arrive.
- [ ] **MACHINES config** in `Config.gs` reflects your actual machines — names, bed sizes, accepted file types.
- [ ] **YEAR_RULES config** in `Config.gs` reflects your school's size limits per year level.
- [ ] **All users provisioned in the Users sheet**: at least one technician and one teacher (`active: true`, correct `class` value). **All students** who will submit must have a row with `year` and `class` filled in. Unprovisioned students are rejected at submission.
- [ ] **ISSUE_CODES** in `data.jsx` cover the real error types your technicians flag. Any unrecognised code will degrade gracefully (no crash), but the student will see a generic fallback.
- [ ] **Mail notifications** — test by submitting a job as a student account and checking the technician receives an email. If not: confirm `MailApp` service is enabled in Apps Script and the email addresses in USERS are correct.
- [ ] **Google Drive sharing** — upload a test file and confirm it appears in the class folder and is viewable by a link. If not: the Apps Script service account may need Drive scope.

---

## Pre-class checks (teacher, each lesson)

- [ ] **Log in as yourself** (teacher account, not admin). Confirm you see the Teacher Overview — your class's jobs, nudge buttons.
- [ ] **Demo mode off** in the live URL. The URL should NOT contain `?demo=1`.
- [ ] **At least one technician** is logged into the system during the cut session so jobs move through the queue.

---

## Student submission check (teacher or technician)

Ask a student to submit a job and verify:

- [ ] Submit button stays **disabled** until: title entered, machine chosen, material chosen, file attached.
- [ ] After submitting, the student's home screen shows the job in `submitted` state.
- [ ] The technician's queue shows the job.
- [ ] The technician can open the job detail, see the file link, and click Approve / Return / Reject.

---

## Needs-fix flow check

Return a job with at least one issue code and verify:

- [ ] Student's home screen shows the "Needs Fix" spotlight card.
- [ ] Clicking through shows the issue coaching cards with the right number of fix steps.
- [ ] All steps can be checked off; progress bar reaches 100%.
- [ ] "Upload new version" becomes active at 100% and navigates to the submission form.

---

## AI helper check

- [ ] Sidekick responds to a question like "what does kerf mean?".
- [ ] Sidekick refuses "give me a grade" or "approve my job" with a boundary message.
- [ ] Paraphrase Issues shows student-friendly text in the coaching card header.
- [ ] AIExplainer in TechDetail shows real job data (job ID, student name, machine) — NOT placeholder text.

---

## Known failure modes (not blockers, but worth noting)

See `KNOWN-LIMITATIONS.md` for the full list. The most likely real-use failure modes:

1. **File sharing permission error** — logged to audit, URL still returned. Student's file link may say "no access". Admin fix: check Apps Script Drive scope.
2. **Unknown issue code** — renders gracefully (shows code string as title). Fix: add the code to `data.jsx`.
3. **Unknown machine ID** — renders gracefully (shows machine ID string). Fix: add the machine to `Config.gs` and `data.jsx`.
4. **Mail delivery failure** — silent to the user, logged to audit. Recipients may need to check spam on first use.
