# Full Inspection Report — DT Fabrication Dashboard

**Inspected:** Session starting from commit `611c38b2`  
**Produced:** Session ending at commit `a989f99c` (@39)  
**Scope:** All files in `lib/`, `appsscript/`, `tests/`, `scripts/`

---

## 1. Architecture Summary

| Layer | Files | Role |
|---|---|---|
| React SPA | `lib/*.jsx` | All UI — role-gated views, forms, AI panel |
| API adapter | `lib/api.jsx` | Wraps `google.script.run` or in-memory store |
| Apps Script backend | `appsscript/*.gs` | Auth, Jobs, Audit, Mail, AI, Config |
| AI layer | `lib/ai.jsx` | Pre-authored library + optional live Anthropic API |
| State machine | `lib/state.jsx` | Pure deterministic FSM for job lifecycle |
| Data catalogue | `lib/data.jsx` | ISSUE_CODES, MACHINES, DEMO_JOBS, STATE_META |
| Test suite | `tests/*.test.mjs` | Node.js, no browser, vm contexts |
| Sync tooling | `scripts/sync-to-appsscript.mjs` | Converts `lib/*.jsx` → `appsscript/*_jsx.html` |

---

## 2. What Was Working Before This Session

- Full role routing: student / teacher / technician / admin views rendered correctly
- State machine with 7 states (draft → submitted → in\_review → in\_production → completed / needs\_fix / rejected)
- Submission form with file upload and machine selection
- Student history view (all past jobs with status indicators)
- AI sidekick UI (AskPanel) accessible from student and teacher views
- Audit logging for all state changes and AI calls
- Demo mode (server mutations blocked via `__DT_DEMO_MODE`)
- Security hardening: actorEmail scoping, listUsers forbidden, cross-student job access blocked, Audit\_read gated, demo guard on all mutating routes
- 36 tests passing (state machine, auth boundaries, demo mode)

---

## 3. Demo-Only Items Found and Status After This Session

| Item | Status Before | Status After | Method |
|---|---|---|---|
| Reviewer Approve button | Static (no onClick) | ✅ Wired | `onJobUpdate(id, "approved")` |
| Reviewer Send Back button | Static (no onClick) | ✅ Wired | Issue picker → `onJobUpdate(id, "needs_fix", {codes, note})` |
| Reviewer Reject button | Static (no onClick) | ✅ Wired | Reason field → `onJobUpdate(id, "rejected", {note})` |
| Teacher Nudge button | Static (no onClick) | ✅ Wired | `mailto:` with pre-composed subject + body |
| Student history nudge | Hardcoded "artwork importing" text | ✅ Computed | Frequency-counts issue codes across student's actual jobs |
| Search/filter bar | Placeholder input | ⚠️ Still placeholder | Not wired (client-side filter, low priority for school use) |
| Admin overview counts | Confirmed live from `listJobs()` | ✅ Live | Was already pulling live data |

---

## 4. AI Layer Before and After

| Concern | Before | After |
|---|---|---|
| OFFTOPIC\_RE: "email" not blocked | Missing | ✅ Added — `email` in regex |
| askSidekick object vs string input | Object arg mismatch fixed in prior session | ✅ Confirmed working by 3 tests |
| Pre-authored fallback library | Untested | ✅ 27 tests cover all 4 layers |
| Bilingual locale selection | Untested | ✅ EN + ZH tested |
| Server-side issue code validation | None | ✅ Regex `^[A-Z][A-Z0-9_]{2,49}$` in `Jobs_setIssues` |

---

## 5. Test Coverage After This Session

| File | Tests | Topics |
|---|---|---|
| `state-machine.test.mjs` | 11 | FSM transitions, role gating, reducer purity |
| `auth-boundaries.test.mjs` | 16 | Role resolution, cross-student access, scoping |
| `demo-mode.test.mjs` | 6 | DEMO\_MODE on/off for all mutating API calls |
| `ai-guidance.test.mjs` | 27 (new) | OFFTOPIC\_RE (9), on-topic (3), object input (3), paraphraseIssues (4), explainRule (2), bilingual (3), shape contract (3) |
| **Total** | **63** | **0 failed** |

React component rendering is not covered by Node.js tests (requires jsdom or browser). This is expected and consistent with the project's test philosophy.

---

## 6. Known Remaining Limits

| Area | Limit | Severity |
|---|---|---|
| Search/filter | Not wired; input is decorative | Low — technician queue is short in real use |
| Teacher class scoping | `teacherClassIds` compared to `job.classId` — requires class IDs to be configured in Config.gs | Medium — functional once Config populated |
| File upload to Drive | Works but no virus/MIME scan | Low — school Drive environment |
| AI live API | Requires `ANTHROPIC_API_KEY` in Script Properties; fallback works without it | Informational |
| Print failure nudge email | Mail.gs sends on state change; SMTP quotas apply (100/day Apps Script limit) | Informational |
| No React component tests | Would need jsdom or playwright setup | Low for current deployment phase |
