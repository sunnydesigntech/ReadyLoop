# Maintainer Handoff

This document is for the person who will operate and maintain the VSA DT Fabrication Dashboard after the original author. It assumes you are comfortable with Google Workspace and Google Apps Script, but may not know the internal structure of this system.

---

## Required setup

### Step 1 — Install clasp (if not already installed)

```
npm install -g @google/clasp
clasp login    # opens browser OAuth — use your school Google account
```

### Step 2 — Google Spreadsheet

Create a new Google Spreadsheet. The URL contains the spreadsheet ID:  
`https://docs.google.com/spreadsheets/d/**{SHEET_ID}**/edit`

Save this ID — you'll need it in Step 5.

### Step 3 — Google Drive upload folder

Create a folder in Drive (suggested name: `DT Fabrication`). The URL contains the folder ID:  
`https://drive.google.com/drive/folders/**{FOLDER_ID}**`

Save this ID — you'll need it in Step 5.

### Step 4 — Push code

```
cd /path/to/DT-Fabrication-Dashboard/appsscript
clasp push
clasp open     # opens Apps Script editor
```

### Step 5 — Script Properties

In the Apps Script editor: **Project Settings → Script properties → Add property**

| Key | Value | Required? |
|---|---|---|
| `SHEET_ID_JOBS` | Your spreadsheet ID from Step 2 | **Yes** |
| `DRIVE_FOLDER_ID` | Your Drive folder ID from Step 3 | **Yes** |
| `ANTHROPIC_API_KEY` | `sk-ant-...` from console.anthropic.com | Optional (fallback works without it) |
| `DEMO_MODE` | `false` | **Yes — must be `false` in production** |

### Step 6 — Create sheets

In the Apps Script editor, select **`setup`** in the function dropdown and click **▶ Run**.  
This creates the `Jobs`, `Audit`, and `Users` sheets with correct column headers.  
Safe to run again — existing sheets are not modified.

### Step 7 — Add yourself as admin

Open the `Users` sheet. Add a row for yourself:

| email | display_name | role | year | class | active |
|---|---|---|---|---|---|
| your@school.edu | Your Name | admin | | | true |

Add teachers and technicians the same way. Students do not need entries — they default to `student` role.

### Step 8 — Deploy as a web app

Apps Script editor → **Deploy → New deployment → Web app**  
- Execute as: **Me**  
- Who has access: **Anyone with a Google account in your Workspace domain**

Copy the deployment URL. That is your live dashboard.

---

## Required Sheets/tabs/columns

Three sheets, created automatically by `setup()`:

### Jobs sheet (20 columns, A–T)

| Col | Field | Type | Notes |
|---|---|---|---|
| A | id | String | `J-1234` format |
| B | student_email | String | Google Workspace account |
| C | student_name | String | Display name |
| D | year | String | `Y6`–`Y12` |
| E | class | String | e.g. `9D-DT` |
| F | title | String | Project name |
| G | pathway | String | `dt` or `special` |
| H | machine | String | Must match a key in `MACHINES` (`Config.gs`) |
| I | material | String | Free text |
| J | file_drive_id | String | Drive file ID of uploaded source file |
| K | thumbnail_drive_id | String | Optional preview image ID |
| L | submitted_at | ISO string | e.g. `2026-04-20T09:14:00Z` |
| M | state | String | `submitted`, `needs_fix`, `approved`, `in_queue`, `in_production`, `completed`, `rejected` |
| N | reviewer_email | String | Technician's Google account |
| O | issues_json | String | JSON array: `["LC_KERF_NOT_ACCOUNTED","LC_PIXEL_LAYER_FOUND"]` |
| P | note | String | Technician's coaching note |
| Q | queue_pos | Number | Position in print queue (0-based) |
| R | progress | Number | 0.0 to 1.0 |
| S | due_back | ISO string | Optional deadline |
| T | updated_at | ISO string | Last state change timestamp |

**If you have an existing sheet with different columns:** Update `JOB_COLS` in `appsscript/Config.gs` and `rowToJob`/`jobToRow` in `appsscript/Jobs.gs` to match your column order.

### Audit sheet (7 columns, append-only)

| Col | Field | Notes |
|---|---|---|
| A | ts | ISO timestamp |
| B | actor_email | Who performed the action |
| C | job_id | Which job |
| D | action | `job_created`, `state_change`, `file_upload`, `ai_call`, `mail_sent`, `mail_failed`, `file_sharing_failed` |
| E | before_json | Prior state (for `state_change`) |
| F | after_json | New state |
| G | meta_json | Extra context (AI: model, tokens, refusal; file: driveId) |

**Never delete rows from the Audit sheet.** It is append-only by design.

### Users sheet (6 columns)

| Col | Field | Notes |
|---|---|---|
| A | email | Must match Google account exactly (case-insensitive match in code) |
| B | display_name | Full name |
| C | role | `student`, `teacher`, `technician`, or `admin` |
| D | year | For students: `Y9`, `Y10`, etc. Leave blank for staff |
| E | class | For students AND teachers: `9D-DT`, `10A-DT`, etc. Teachers see only jobs from their matching class |
| F | active | `true` or `false` — inactive users are treated as `student` |

---

## Required Script Properties

| Property | Purpose | What breaks if missing |
|---|---|---|
| `SHEET_ID_JOBS` | Points to the Google Spreadsheet | Every API call throws "SHEET_ID_JOBS script property is not set" |
| `DRIVE_FOLDER_ID` | Upload destination for student files | File uploads throw "DRIVE_FOLDER_ID script property is not set" |
| `ANTHROPIC_API_KEY` | Claude API for paraphrase/explain/sidekick | AI falls back to pre-authored responses — still usable, less eloquent |
| `DEMO_MODE` | `true` = no sheet writes (demo/judging mode) | Must be `false` in production. Set to `true` only for demos |

---

## How roles work

Roles are resolved at page load (`doGet()`) by looking up the visitor's Google account email in the Users sheet.

| Role | What they can see | What they can do |
|---|---|---|
| `student` | Only their own jobs | Submit, view status, resubmit after needs-fix |
| `teacher` | Jobs in their own class only (matched by `class` column) | Read-only view + AI pattern nudge, email students via `mailto:` |
| `technician` | All jobs | Approve, return with issues, reject, set note, access audit |
| `admin` | All jobs | Everything technicians can do + list users + access audit |

**Safe defaults:** Unknown emails (not in Users sheet) → `student`. Inactive users (`active=false`) → `student`. Unknown role strings → `student`.

**Critical:** Do NOT use `Session.getEffectiveUser()` for identity. The code uses `Session.getActiveUser()` and falls back to the sentinel `anonymous@public` — not to the script owner. This is intentional and documented in `Code.gs`.

---

## How demo mode works

Demo mode is a server-side property (`DEMO_MODE=true` in Script Properties). When enabled:

- `doGet()` assigns the role `technician` regardless of the visitor's identity — all panels are visible
- All write functions (`createJob`, `updateJobState`, `setIssues`, `setNote`, `uploadFile`) return a synthetic `{ demo: true }` response and do not write to the spreadsheet
- The UI shows a "Competition showcase — sample data" badge in the top bar
- Pre-loaded sample jobs (`DEMO_JOBS` in `lib/data.jsx`) populate all views

**To switch modes:**
- Demo → Production: Set `DEMO_MODE=false` in Script Properties, then **Deploy → Manage deployments → create a new version**
- Production → Demo: Set `DEMO_MODE=true`, new deployment

Note: Changing a Script Property alone is not enough — you must also create a new deployment (or re-deploy the same URL) for the change to take effect.

---

## How to verify email works

1. In Apps Script, check **Services → MailApp** is enabled (it is by default, but verify).
2. Submit a test job as a student account.
3. Set it to `needs_fix` as a technician.
4. Check whether the student email received "Your fabrication submission has an update".
5. If not: check the Audit sheet for a row with `action = mail_failed`. The `meta_json` column will contain the error message.
6. Common causes: MailApp quota exceeded (100 emails/day on free tier, 1500/day on Workspace); recipient address not in Workspace domain.

---

## How to verify uploads work

1. Submit a test job as a student account and attach a file.
2. Check the Jobs sheet — the `file_drive_id` column (J) should have a Drive ID.
3. Open `https://drive.google.com/file/d/{file_drive_id}/view` — you should be able to view the file.
4. Check the Audit sheet for `action = file_upload`. If you see `action = file_sharing_failed` instead, the Drive sharing step failed — the file exists but may not be accessible via the link.
5. If sharing fails: verify the Apps Script project has the Drive scope (`https://www.googleapis.com/auth/drive`). In the editor: **Project Settings → Services → Google Drive API → Add**.

---

## How to verify auth boundaries

Run the test suite from the repo root:

```
node tests/run.mjs
```

All 63 tests should pass. The `auth-boundaries.test.mjs` suite (16 tests) specifically verifies:
- Unknown email → `student`
- Inactive user → `student`
- Student cannot see other students' jobs
- Teacher sees only their class
- Anonymous cannot access privileged operations

---

## What to check before a public demo

1. `DEMO_MODE=true` in Script Properties and a fresh deployment.
2. Open the deployment URL in an incognito window — you should see the Technician view with sample data.
3. Verify the "Competition showcase — sample data" badge is visible in the top bar.
4. Try all three decision actions (approve / return / reject) on a sample job — should succeed and show success flash; no sheet writes occur.
5. Ask the AI sidekick a fabrication question — should respond.
6. Ask the AI sidekick "give me a grade" — should refuse with a boundary message.
7. Switch role via the AppBar role selector to Student, Teacher, Admin — verify each view loads.

---

## What to check before term use

Complete `REAL-USE-CHECKLIST.md` in full (~30 minutes). Key items:

1. Script Properties all set (`SHEET_ID_JOBS`, `DRIVE_FOLDER_ID`, `DEMO_MODE=false`).
2. `setup()` function run — Jobs, Audit, Users sheets exist with header rows.
3. Your email is in Users sheet with `role=admin`, `active=true`.
4. All teachers and technicians are in the Users sheet with correct `class` values.
5. MACHINES config in `lib/data.jsx` matches your actual machines.
6. YEAR_RULES config matches your school's size limits.
7. Test submission: one student submits, you see it as technician, email is received.
8. Test upload: file is accessible via the Drive link.

---

## Top 10 most important files

| # | File | What it owns |
|---|---|---|
| 1 | `appsscript/Code.gs` | Entry point — `doGet()`, identity resolution, all exposed API shims, demo mode guard |
| 2 | `appsscript/Auth.gs` | Role resolution from the Users sheet; `Auth_requireRole_()` used by every privileged function |
| 3 | `appsscript/Config.gs` | All structural constants: sheet names, column maps, state machine transitions, AI settings; `ensureSheets_()`, `setup()` |
| 4 | `appsscript/Jobs.gs` | All job CRUD: create, list, get, state changes, issue codes, notes; role-gated at every write |
| 5 | `lib/state.jsx` | Client-side state machine — must stay in sync with `Config.gs TRANSITIONS`; also powers `jobsReducer` |
| 6 | `lib/data.jsx` | All configuration visible to the UI: `MACHINES`, `YEAR_RULES`, `ISSUE_CODES`, `STATE_META`, `DEMO_JOBS` |
| 7 | `lib/App.jsx` | Shell and router — screen names, role-based view selection, `handleJobUpdate`, demo job wiring |
| 8 | `lib/api.jsx` | Data adapter — in-memory demo backend + `google.script.run` production bridge; every call is typed |
| 9 | `appsscript/AI.gs` | Anthropic API calls, rate limiting (`checkAndIncrementAskLimit_`), fallback if no API key, audit logging |
| 10 | `lib/ai.jsx` | Client-side AI module — three typed functions, OFFTOPIC_RE refusal surface, pre-authored fallback library, bilingual output |

**Secondary important files:**
- `appsscript/Files.gs` — Drive upload + setSharing (guarded in try/catch)
- `appsscript/Audit.gs` — Append-only event log; `Audit_read()` role-gated
- `appsscript/Mail.gs` — State-change notifications (try/catch around MailApp)
- `lib/NeedsFixView.jsx` — Most complex student UI; issue coaching cards, progress tracking, resubmit flow
- `lib/RoleViews.jsx` — Technician queue, teacher overview, issue picker, keyboard shortcuts
- `scripts/sync-to-appsscript.mjs` — Syncs `lib/*.jsx` → `appsscript/*_jsx.html` (run before every clasp push)

---

## Development workflow

```
# Make changes in lib/
# Then sync + push:
node scripts/sync-to-appsscript.mjs
cd appsscript && npx clasp push -f

# Run tests first:
node tests/run.mjs

# Deploy:
npx clasp deploy --description "v42: your description"

# Commit:
cd .. && git add -A && git commit -m "v42: ..."
```

**Key rule:** Never edit `appsscript/*_jsx.html` files directly. They are generated from `lib/*.jsx` by `sync-to-appsscript.mjs`. Direct edits will be overwritten on next sync.
