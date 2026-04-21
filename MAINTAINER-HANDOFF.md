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

### Step 6 — Create or migrate sheets

In the Apps Script editor, select **`setup`** in the function dropdown and click **▶ Run**.  
- For a **fresh spreadsheet**: creates the `Jobs`, `Audit`, and `Users` sheets with all column headers.  
- For an **existing spreadsheet**: appends any missing column headers to each sheet without touching existing data or column order.  
Safe to run again at any time — idempotent.

**Or from the terminal (preferred — no editor needed):**

```
npm run live:setup
```

Requires a one-time setup (see "Live terminal ops" below).

### Step 6a — Run the live preflight

After `setup`, verify the configuration:

```
npm run live:preflight
```

This calls `preflight()` on the live project and prints a structured report.  
On success it exits 0; on any blocking problem it exits 1 with warnings listed.

**If `npm run live:preflight` fails with "Forbidden (403)":**  
Do not assume the Apps Script API is disabled. There are two common causes:
1. The Google Apps Script API is off: <https://script.google.com/home/usersettings> → turn on **Google Apps Script API**
2. The current `clasp` OAuth token is missing a required scope such as `spreadsheets`

The script now checks for the second case and prints the exact `npx clasp login --scopes "..."`
command to fix it.

**If `npm run live:preflight` fails with "API error 404: Requested entity was not found":**  
The project needs an "API executable" deployment (one-time, ~1 min):  
1. `clasp open` → **Deploy → New deployment** → type: **API executable** → **Deploy**.  
2. Retry `npm run live:preflight`.

**If you prefer not to use the terminal**, select **`preflight`** in the Apps Script editor function dropdown → **▶ Run** → **View → Logs** — the JSON report is printed there.

### Step 7 — Provision users

Open the `Users` sheet. Add a row for **every person** who will use the system:

| email | display_name | role | year | class | active |
|---|---|---|---|---|---|
| your@school.edu | Your Name | admin | | | true |
| tech@school.edu | Tech Name | technician | | | true |
| teacher@school.edu | Teacher Name | teacher | | 9D-DT | true |
| student@school.edu | Student Name | student | Y9 | 9D-DT | true |

**Critical — students require a Users row to submit jobs.**  
If a signed-in student is not in the Users sheet, or their `year` or `class` is blank, they will see:  
_"Your account is not configured in the DT dashboard yet. Contact the workshop admin."_  
This is intentional — blank `class` would silently break teacher filtering.

Admin and technician rows may leave `year` and `class` blank.

### Step 8 — Deploy as a web app

Apps Script editor → **Deploy → New deployment → Web app**  
- Execute as: **Me**  
- Who has access: **Anyone with a Google account in your Workspace domain**

Copy the deployment URL. That is your live dashboard.

---

## Required Sheets/tabs/columns

Three sheets, created and migrated automatically by `setup()`:

### Jobs sheet (23 columns, A–W)

| Col | Field | Type | Notes |
|---|---|---|---|
| A | id | String | `J-1234` format |
| B | student_email | String | Always resolved server-side; client value ignored |
| C | student_name | String | Resolved from Users sheet; client value discarded |
| D | year | String | `Y6`–`Y12` — resolved from Users sheet |
| E | class | String | e.g. `9D-DT` — resolved from Users sheet; drives teacher scoping |
| F | title | String | Project name |
| G | pathway | String | `dt` or `special` |
| H | machine | String | Must match a key in `MACHINES` (`Config.gs`) |
| I | material | String | Free text |
| J | file_drive_id | String | Drive file ID of uploaded source file |
| K | thumbnail_drive_id | String | Drive file ID of dimension screenshot (required for 3D printer jobs) |
| L | submitted_at | ISO string | e.g. `2026-04-20T09:14:00Z` |
| M | state | String | `submitted`, `needs_fix`, `approved`, `in_queue`, `in_production`, `completed`, `rejected` |
| N | reviewer_email | String | Technician's Google account |
| O | issues_json | String | JSON array: `["LC_KERF_NOT_ACCOUNTED","LC_PIXEL_LAYER_FOUND"]` |
| P | note | String | Technician's coaching note |
| Q | queue_pos | Number | Position in print queue (0-based) |
| R | progress | Number | 0.0 to 1.0 |
| S | due_back | ISO string | Optional deadline |
| T | updated_at | ISO string | Last state change timestamp |
| U | brief | String | Student's design brief / intention |
| V | teacher_email | String | Required when `pathway === 'special'` |
| W | file_url | String | Public Drive view URL — derived from `file_drive_id` for legacy rows (pre-v44) |

**Migrating an existing sheet:** If your Jobs sheet was created before v44 (fewer than 23 columns), run `setup()` — it will append the missing `brief`, `teacher_email`, and `file_url` columns to row 1 without touching existing data. Legacy rows without `file_url` still show a working file link via `file_drive_id` fallback.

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

**Safe defaults for read-only access:** Unknown emails (not in Users sheet) → `student` view, read-only. Inactive users (`active=false`) → `student` view. Unknown role strings → `student` view.

**Submission guard:** Students must be in the Users sheet with `year` and `class` filled in. Missing provisioning → clear error at submission time, no silent data corruption.

**Critical:** Do NOT use `Session.getEffectiveUser()` for identity. The code uses `Session.getActiveUser()` and falls back to the sentinel `anonymous@public` — not to the script owner. This is intentional and documented in `Code.gs`.

---

## How demo mode works

Demo mode is a server-side property (`DEMO_MODE=true` in Script Properties). When enabled:

- `doGet()` assigns the role `technician` regardless of the visitor's identity — all panels are visible
- All write functions (`createJob`, `updateJobState`, `setIssues`, `setNote`, `uploadFile`) return a synthetic `{ demo: true }` response and do not write to the spreadsheet
- The UI shows a **"Demo — sample data"** badge in the top bar (the role-switcher selector is also shown, allowing you to preview all role views)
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

All 129 tests should pass. The `auth-boundaries.test.mjs` suite (19 tests) specifically verifies:
- Unknown email → `student`
- Inactive user → `student`
- Student cannot see other students' jobs
- Teacher sees only their class
- Anonymous cannot access privileged operations

The `schema.test.mjs` suite (25 tests) verifies provisioning guards:
- Unprovisioned user rejected at submission
- Inactive user rejected at submission
- User missing `year` rejected at submission
- User missing `class` rejected at submission

---

## What to check before a public demo

1. `DEMO_MODE=true` in Script Properties and a fresh deployment.
2. Open the deployment URL in an incognito window — you should see the Technician view with sample data.
3. Verify the **"Demo — sample data"** badge is visible in the top bar.
4. Try all three decision actions (approve / return / reject) on a sample job — should succeed and show success flash; no sheet writes occur.
5. Ask the AI sidekick a fabrication question — should respond.
6. Ask the AI sidekick "give me a grade" — should refuse with a boundary message.
7. Use the role selector in the top bar (visible in demo mode) to switch to Student, Teacher, Admin — verify each view loads.

---

## What to check before term use

Complete `REAL-USE-CHECKLIST.md` in full (~30 minutes). Key items:

1. Script Properties all set (`SHEET_ID_JOBS`, `DRIVE_FOLDER_ID`, `DEMO_MODE=false`).
2. `setup()` function run — Jobs (23 cols), Audit, Users sheets exist with header rows.
3. `preflight()` run — log shows all-green; fix any warnings before students arrive.
4. Your email is in Users sheet with `role=admin`, `active=true`.
5. All teachers and technicians are in the Users sheet with correct `class` values.
6. **All students who will submit are in the Users sheet** with `year` and `class` filled in.
7. MACHINES config in `lib/data.jsx` matches your actual machines.
8. YEAR_RULES config matches your school's size limits.
9. Test submission: one provisioned student submits, you see it as technician, email is received.
10. Test upload: file is accessible via the Drive link.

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

## Live terminal ops

These commands run functions directly against the live Apps Script project from your terminal — no editor needed.

```
npm run live:setup               # migrate/create sheets (idempotent)
npm run live:preflight           # verify full configuration, exit 0 if ready
npm run live:preflight:save      # verify + save report to ops/live-preflight-<date>.json
```

**One-time prerequisites (per machine):**

1. `npx clasp login` — browser OAuth, stores credentials in `~/.clasprc.json`
2. Enable the Google Apps Script API:  
   <https://script.google.com/home/usersettings> → **Google Apps Script API** → On
3. Create an API executable deployment (project-level, once per script project):  
   `clasp open` → **Deploy → New deployment** → type: **API executable** → **Deploy**

| Error | Fix |
|---|---|
| "Forbidden (403)" | Enable the Apps Script API (step 2 above) |
| "API error 404: Requested entity was not found" | Create API executable deployment (step 3 above) |
| "Not logged in" | Run `npx clasp login` |
| "Token refresh failed" | Run `npx clasp login` to refresh credentials |

The scripts use no extra npm packages — they call the Execution API via Node's built-in `https` module and read the credentials that `clasp login` writes.

---

## Development workflow

```
# Make changes in lib/
# Then test, sync, and push:
npm test                                          # run all 153 tests
npm run push                                      # sync lib/ → appsscript/ then clasp push

# Deploy:
cd appsscript && npx clasp deploy --description "v47: ..."

# Commit:
cd .. && git add -A && git commit -m "v47: ..."

# Verify live:
npm run live:preflight
```

**Key rule:** Never edit `appsscript/*_jsx.html` files directly. They are generated from `lib/*.jsx` by `sync-to-appsscript.mjs`. Direct edits will be overwritten on next sync.
