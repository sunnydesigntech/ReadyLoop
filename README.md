# VSA DT Fabrication Dashboard v2

A GenAI-supported guidance and feedback environment for design-to-fabrication learning — Victoria Shanghai Academy, Design & Technology department. AIREA 2026 Stream 1 submission.

## Entry points

| File | Purpose |
| --- | --- |
| `Dashboard.html` | Live prototype — role switcher: student / teacher / technician / admin / demo |
| `Design Notes.html` | Design-canvas: thesis, information architecture, state machine, AI integration map |
| `appsscript/` | Apps Script project for production deployment (Google Sheets + Drive + Mail backend) |

## Competition submission: MakeReady

- Entry title: **MakeReady: Learn Before You Submit**
- Platform name: **DT Learning Studio**
- Stream: **AIREA 2026 · Stream 1 · Use of GenAI Tools**
- Public demo: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec
- Final checklist: `MAKE_READY_FINAL_SUBMISSION_CHECKLIST.md`
- Submission form copy: `SUBMISSION-FORM-ANSWERS-MAKEREADY.md`
- Pitch script: `PITCH-SCRIPT-3-MINUTES.md`
- Slide outline: `SLIDE-DECK-OUTLINE-15-SLIDES.md`
- Demo click path: `FINAL-DEMO-CLICK-PATH.md`
- Responsible AI and privacy: `FINAL-RESPONSIBLE-AI-AND-PRIVACY.md`

## Quick start

```
# Preview locally (any static server)
npx serve .
open http://localhost:3000/Dashboard.html

# Run smoke tests
node tests/run.mjs
```

## Layout

```
Dashboard.html                    Live React prototype (Babel-standalone, zero build)
Design Notes.html                 Design canvas
lib/
  App.jsx                         Shell + routing only
  api.jsx                         Async data adapter (in-memory → Apps Script)
  state.jsx                       Workflow state machine + reducer
  audit.jsx                       Append-only audit log (every state + AI call)
  ai.jsx                          Typed AI client with deterministic fallback
  i18n.jsx                        EN / 繁中 translations
  data.jsx                        Fixtures: MACHINES, YEAR_RULES, ISSUE_CODES, DEMO_JOBS
  AppBar.jsx                      Top chrome
  StudentHome.jsx, SubmissionForm.jsx, NeedsFixView.jsx
  RoleViews.jsx                   Technician queue + Teacher overview
  Admin.jsx                       Admin surfaces (rules, users, machines, audit log)
  Judge.jsx                       AIREA judge landing (extracted from App)
  Tweaks.jsx                      Dev-only prototype harness panel
  primitives.jsx                  Button, Card, StateChip, AIExplainer, AIBadge
  Icon.jsx, tokens.css
appsscript/
  Code.gs                         doGet(), include(), router
  Config.gs, Jobs.gs, Files.gs, Mail.gs, Audit.gs, AI.gs, Auth.gs
  Index.html, tokens_css.html, *_jsx.html
  appsscript.json
tests/
  run.mjs                         Smoke-test runner (plain Node + node:assert)
  state-machine.test.mjs
prompts/
  paraphrase-issues.md            Versioned AI prompt templates
  explain-rule.md
  ask-sidekick.md
uploads/                          Student file uploads (in local dev)
```

## Architecture

```
┌────────────── Client (React via Babel-standalone) ──────────────┐
│                                                                  │
│   UI  →  dispatch(action)  →  state reducer                      │
│                    ↓                                             │
│                 api.jsx  ────→  in-memory (demo)                 │
│                          ────→  google.script.run.* (prod)       │
│                    ↓                                             │
│                 audit.jsx — every state + AI call logged         │
│                    ↓                                             │
│                 ai.jsx   ────→  fallback paraphraser (no key)    │
│                          ────→  AI.gs → Anthropic API (prod)     │
└──────────────────────────────────────────────────────────────────┘
```

## GenAI safeguards

- AI never approves, rejects, grades, schedules, or sends email.
- Every AI-generated string wears a violet `<AIBadge>` tag.
- Every AI call is logged (actor, prompt version, model, input, output) to the Audit sheet.
- Technician reviews AI-drafted student-facing text before send.
- `askSidekick` is scoped to workshop concepts + the student's own submissions; rate-limited per-user per-day; refusal surface for off-topic queries.
- Prompts are versioned in `prompts/`. Changes bump the version.

See `Design Notes.html` → "Where GenAI lives (and where it doesn't)".

## Sheets schema (inferred — verify before production)

This is the column schema the code assumes. If the live v1 master sheet differs, update `appsscript/Config.gs → SHEET_COLUMNS` before pushing.

**Jobs sheet (23 columns, A–W as of v44)**

| col | name | type | notes |
| --- | --- | --- | --- |
| A | id | string | `J-` prefix + monotonic integer |
| B | student_email | string | always set server-side from the actor's identity |
| C | student_name | string | resolved from Users sheet; never trusted from client |
| D | year | string | `Y6`..`Y12` — resolved from Users sheet |
| E | class | string | e.g. `9D-DT` — resolved from Users sheet; required for teacher filtering |
| F | title | string |  |
| G | pathway | string | `dt` \| `special` |
| H | machine | string | key from `MACHINES` |
| I | material | string |  |
| J | file_drive_id | string | Drive file ID of the source file |
| K | thumbnail_drive_id | string | Drive file ID of dimension screenshot (required for 3D print jobs) |
| L | submitted_at | ISO string |  |
| M | state | string | workflow state key |
| N | reviewer_email | string |  |
| O | issues_json | string | JSON array of issue codes |
| P | note | string | technician note (+ AI paraphrase ref if any) |
| Q | queue_pos | number |  |
| R | progress | number | 0..1 |
| S | due_back | ISO string |  |
| T | updated_at | ISO string |  |
| U | brief | string | student's design brief / intention |
| V | teacher_email | string | required when `pathway === 'special'` |
| W | file_url | string | public Drive view URL — derived from `file_drive_id` for legacy rows |

**Audit sheet** (append-only)

| col | name | notes |
| --- | --- | --- |
| A | ts | ISO string |
| B | actor_email | who did this |
| C | job_id |  |
| D | action | e.g. `state_change`, `ai_call`, `file_upload` |
| E | before_json | prior state (for state_change) |
| F | after_json | new state |
| G | meta_json | e.g. AI prompt version, model, token counts |

**Users sheet**

| col | name | notes |
| --- | --- | --- |
| A | email | Google account |
| B | display_name |  |
| C | role | `student` \| `teacher` \| `technician` \| `admin` |
| D | year | for students |
| E | class | for students |
| F | active | boolean |

## Assumptions, to confirm

1. The current live sheet schema matches the columns above. _If not: update `Config.gs → SHEET_COLUMNS` and `Jobs.gs → rowToJob / jobToRow`._
2. File uploads go to a single top-level Drive folder, `DT Fabrication/`, organised `/{year}/{student_email}/{job_id}/{file}`.
3. Anthropic API key lives in Apps Script `PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY')`. If absent, AI falls back to deterministic paraphrasing (still safe, less eloquent).
4. Demo / judge mode never writes to Sheets; guarded at the API adapter.

## Deployment

```
# From repo root:
npm run push         # sync lib/ → appsscript/ then clasp push
```

Or manually:
```
node scripts/sync-to-appsscript.mjs
cd appsscript && npx clasp push -f
```

Script property setup (once, in Apps Script editor → Project Settings → Script properties):

```
SHEET_ID_JOBS=<spreadsheet id>
DRIVE_FOLDER_ID=<drive folder id>
DEMO_MODE=false
ANTHROPIC_API_KEY=sk-ant-...   # optional — fallback works without it
```

## Live ops (terminal commands)

After the one-time API setup below, run live diagnostics from the repo root:

```
npm run live:setup            # migrate/create sheets on the live project
npm run live:preflight        # verify configuration (print report)
npm run live:preflight:save   # verify + save report to ops/
```

**One-time prerequisites for these commands:**
1. Run `npx clasp login` (browser OAuth — use the school Google account).
2. Go to <https://script.google.com/home/usersettings> → turn on **Google Apps Script API**.
3. In the Apps Script editor: **Deploy → New deployment → API executable → Deploy** (enables Execution API access).

The scripts use the Execution API directly (no extra npm packages). They fail with a clear message if either prerequisite is missing.

## Step-by-step first deploy

These steps take ~30 minutes for someone who has not used Apps Script before.

### 1 — Prerequisites

```
node --version       # 18+ required
npm install -g @google/clasp
clasp login          # browser OAuth — use the school Google account
```

### 2 — Create the spreadsheet

1. Go to [sheets.new](https://sheets.new) and create a new Google Spreadsheet.
2. Note the spreadsheet ID from the URL:  
   `https://docs.google.com/spreadsheets/d/**{SHEET_ID}**/edit`

### 3 — Create the Drive upload folder

1. Go to [drive.google.com](https://drive.google.com).
2. Create a folder named `DT Fabrication` (or any name — only the ID matters).
3. Open the folder. The URL will look like:  
   `https://drive.google.com/drive/folders/**{FOLDER_ID}**`
4. Note that folder ID.

### 4 — Push the code

```
cd appsscript
clasp push
clasp open     # opens the Apps Script editor
```

### 5 — Set Script Properties

In the Apps Script editor: **Project Settings** → **Script properties** → **Add**:

| Key | Value |
|---|---|
| `SHEET_ID_JOBS` | the spreadsheet ID from Step 2 |
| `DRIVE_FOLDER_ID` | the Drive folder ID from Step 3 |
| `ANTHROPIC_API_KEY` | your Anthropic key (optional — fallback works without it) |
| `DEMO_MODE` | `false` |

### 6 — Create or migrate the sheets

In the Apps Script editor, select **setup** in the function picker and click **▶ Run**.  
This creates the `Jobs`, `Audit`, and `Users` sheets with the correct column headers.  
For existing sheets it appends any missing column headers without touching existing data.  
Safe to run again at any time — idempotent.

### 6a — Enable live terminal ops (one-time, optional but recommended)

To run `npm run live:preflight` or `npm run live:setup` from the terminal you need **two** one-time steps:

**A. Enable the Google Apps Script API** (user-level, ~30 s):
1. Go to <https://script.google.com/home/usersettings> → turn on **Google Apps Script API**.
2. Run `npx clasp login` in the repo root (if not done yet).

**B. Create an API executable deployment** (project-level, ~1 min):
1. Open the Apps Script editor (`clasp open`).
2. **Deploy** → **New deployment** → set the type to **API executable** → click **Deploy**.
3. You don't need to note the deployment ID — `devMode: true` runs the current saved code regardless.

After both steps, run the live ops from the terminal:

```
npm run live:setup           # migrate/create sheets (same as clicking ▶ Run on setup())
npm run live:preflight       # verify configuration (prints a structured report)
npm run live:preflight:save  # verify + save report to ops/
```

If any step fails the script prints a clear error message with the exact fix.  
Common real-world blocker: a generic `403 PERMISSION_DENIED` usually means the current `clasp` OAuth token is missing the `spreadsheets` scope, not that the Apps Script API itself is off. The script now tells you the exact re-login command when that happens.  
Without this setup you can still trigger both functions from the Apps Script editor function picker.

### 7 — Provision users

Open the `Users` sheet in your spreadsheet. Add a row for every person who will use the system:

| email | display_name | role | year | class | active |
|---|---|---|---|---|---|
| your@school.edu | Your Name | admin | | | true |
| tech@school.edu | Tech Name | technician | | | true |
| teacher@school.edu | Teacher Name | teacher | | 9D-DT | true |
| student@school.edu | Student Name | student | Y9 | 9D-DT | true |

**Students must have a Users sheet row** with `year` and `class` filled in before they can submit jobs.  
An unprovisioned or incomplete student sees: _"Your account is not configured in the DT dashboard yet. Contact the workshop admin."_  
Admin and technician rows may leave `year` and `class` blank.

### 8 — Deploy a web app

In the Apps Script editor:  
**Deploy** → **New deployment** → **Web app**  
- Execute as: **Me**  
- Who has access: **Anyone with a Google account in your Workspace domain**

Copy the deployment URL — that is your live dashboard.

> **Note:** A web app deployment and an API executable deployment are two separate things.  
> Step 6a requires creating an **API executable** deployment (for terminal live-ops).  
> Step 8 creates a **web app** deployment (for the browser dashboard URL).  
> You need both if you want terminal access — they can coexist in the same script project.

### 9 — Verify

1. Open the deployment URL.
2. Log in with your Google account.
3. You should see the Admin view (because your email is in Users with role `admin`).
4. Run `npm run live:preflight` to verify the live configuration, or select **preflight** in the Apps Script editor and click **▶ Run** (then View → Logs).
5. Check `REAL-USE-CHECKLIST.md` and complete all items before going live.
