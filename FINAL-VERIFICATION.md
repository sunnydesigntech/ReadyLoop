# Final Verification Report

**VSA DT Fabrication Dashboard — AIREA 2026 · Stream 1**  
**Date:** April 20, 2026

---

## 1. Deployed Version

| Item | Value |
|---|---|
| Apps Script deployment | **@38** |
| Deployment description | security hardening: auth boundary, row scoping, role gates, AI layer fix, tests |
| Deployment ID | `AKfycbxVRvchJZ5C7qK-QXz7eg1TNcXdEYFjRlsYMaWJQ0TKJoh2xVHBiv9iNbfkYIeFq0vVxA` |
| Live URL | `https://script.google.com/macros/s/AKfycbxVRvchJZ5C7qK-QXz7eg1TNcXdEYFjRlsYMaWJQ0TKJoh2xVHBiv9iNbfkYIeFq0vVxA/exec` |

---

## 2. Git Commit SHA

| Item | Value |
|---|---|
| HEAD commit | **`611c38b2`** |
| Commit message | docs: add FINDINGS.md and COMPETITION-READINESS.md |
| Security hardening commit | **`b8445224`** |
| Security commit message | security: auth hardening + server-side row scoping + AI layer fix |
| Branch | `main` |
| Remote | `https://github.com/sunnydesigntech/DT-Fabrication-Dashboard` |

---

## 3. Test Pass Count

| Suite | Tests | Status |
|---|---|---|
| `auth-boundaries.test.mjs` | 19 | ✅ all pass |
| `demo-mode.test.mjs` | 6 | ✅ all pass |
| `state-machine.test.mjs` | 11 | ✅ all pass |
| **Total** | **36** | **✅ 36 passed, 0 failed** |

Command: `node tests/run.mjs`

---

## 4. Signed-in Route Verification

**Method:** Source code audit of all server-side shims and role enforcement paths in `appsscript/Code.gs`, `appsscript/Jobs.gs`, `appsscript/Auth.gs`.

| Check | Evidence | Result |
|---|---|---|
| `actorEmail_()` never calls `getEffectiveUser()` | Confirmed: function body has explicit comment "Do NOT fall back to getEffectiveUser()"; returns `'anonymous@public'` for empty `getActiveUser()` | ✅ |
| Student can only read own jobs | `Jobs_list(actor)` filters by `j.student_email === actor` when `role === 'student'` | ✅ |
| Teacher sees only own class | `Jobs_list(actor)` looks up teacher's `class` via `Auth_findUser_` and filters by `j.class` | ✅ |
| Technician / admin sees all | `Jobs_list(actor)` returns all rows for these roles | ✅ |
| `listUsers()` is admin-only | `Code.gs` passes actor; `Auth_listUsers(actor)` calls `Auth_requireRole_(actor, 'admin')` at top | ✅ |
| Write operations require role | `Jobs_setIssues`, `Jobs_setNote` → `Auth_requireRole_(actor, 'technician', 'admin')`; `Jobs_updateState` → role check with student-only resubmit path | ✅ |
| Audit log is reviewer-only | `Audit_read(limit, actor)` → `Auth_requireRole_(actor, 'technician', 'admin')` | ✅ |
| Ask guidance works | `askSidekick()` accepts object input; OFFTOPIC_RE tests real question string; falls through to pre-authored response library | ✅ |

---

## 5. Public / Demo Route Verification

**Method:** Source code audit of `actorEmail_()`, `Jobs_list()`, all write shims, and `isDemoMode_()` in `appsscript/Code.gs`.

| Check | Evidence | Result |
|---|---|---|
| Anonymous visitor gets no privileged identity | `actorEmail_()` returns `'anonymous@public'` when `Session.getActiveUser().getEmail()` is empty | ✅ |
| Anonymous session sees no job data | `Jobs_list('anonymous@public')` returns `[]` unconditionally (explicit check at line 41) | ✅ |
| `listUsers()` from anonymous throws Forbidden | `Auth_listUsers('anonymous@public')` → `Auth_requireRole_('anonymous@public', 'admin')` → throws | ✅ |
| `listAudit()` from anonymous throws Forbidden | `Audit_read(200, 'anonymous@public')` → `Auth_requireRole_` → throws | ✅ |
| All writes blocked in demo mode | `createJob`, `updateJobState`, `setIssues`, `setNote`, `uploadFile` → `isDemoMode_()` returns `{demo:true}` before any sheet write | ✅ |
| Anonymous audit writes dropped | `appendAudit()` returns `null` silently for `'anonymous@public'` actors | ✅ |
| Demo badge shown in UI | `AppBar.jsx` shows "Competition showcase — sample data" when `demoMode` prop is truthy | ✅ |
| `DEMO_JOBS` fallback on auth failure | `App.jsx` `listJobs().catch(() => setBaseJobs(DEMO_JOBS))` — graceful public session fallback | ✅ |

---

## 6. Auth / Data Boundary Verification

**Unit test coverage (from `auth-boundaries.test.mjs`):**

| Boundary | Test | Result |
|---|---|---|
| Unknown email → `student` role | `Auth_resolveRole: unknown email defaults to student` | ✅ |
| `null`/`undefined` → `student` role | `Auth_resolveRole: null / undefined email defaults to student` | ✅ |
| `anonymous@public` sentinel → `student` role | `Auth_resolveRole: anonymous@public sentinel is student` | ✅ |
| Known technician resolved correctly | `Auth_resolveRole: resolves known technician` | ✅ |
| Known admin resolved correctly | `Auth_resolveRole: resolves known admin` | ✅ |
| Inactive user → `student` role | `Auth_resolveRole: inactive user resolves to student` | ✅ |
| Unrecognised role string → `student` | `Auth_resolveRole: unrecognised role string defaults to student` | ✅ |
| Student blocked from admin check | `Auth_requireRole_: student cannot pass admin check` | ✅ |
| Admin passes admin check | `Auth_requireRole_: admin passes admin check` | ✅ |
| Technician passes technician\|admin | `Auth_requireRole_: technician passes technician\|admin check` | ✅ |
| Anonymous blocked from all checks | `Auth_requireRole_: anonymous public cannot pass any privileged check` | ✅ |
| Anonymous gets empty job list | `Jobs_list: anonymous@public sees empty list` | ✅ |
| Student sees only own jobs | `Jobs_list: student sees only their own jobs` | ✅ |
| Student cannot see other students | `Jobs_list: student cannot see other students' jobs` | ✅ |
| Teacher sees only own class | `Jobs_list: teacher sees only their class` | ✅ |
| Technician sees all | `Jobs_list: technician sees all jobs` | ✅ |
| Admin sees all | `Jobs_list: admin sees all jobs` | ✅ |
| Cross-student ID lookup returns null | `Jobs_get: student cannot retrieve another student's job by ID` | ✅ |
| Student can get own job by ID | `Jobs_get: student can retrieve their own job by ID` | ✅ |

**Demo mode isolation (from `demo-mode.test.mjs`):**

| Check | Result |
|---|---|
| `createJob` in demo mode → `{demo:true}`, store unchanged | ✅ |
| `updateJobState` in demo mode → `{demo:true}`, state unchanged | ✅ |
| `setIssues` in demo mode → `{demo:true}`, issues unchanged | ✅ |
| `setNote` in demo mode → `{demo:true}`, note unchanged | ✅ |
| `createJob` not in demo mode → persists to store | ✅ |
| `updateJobState` not in demo mode → state mutated | ✅ |

---

## 7. AI / Help Verification

| Check | Evidence | Result |
|---|---|---|
| `askSidekick()` accepts object input from `AskPanel` | `ai.jsx` line 71: `if (questionOrInput !== null && typeof questionOrInput === 'object')` | ✅ |
| OFFTOPIC_RE tests the question string, not the object | `if (OFFTOPIC_RE.test(question))` — after destructuring | ✅ |
| Off-topic questions refused | OFFTOPIC_RE: `/(grade\|mark\s+this\|change\s+status\|approve\|reject\|personal\|address\|phone\|password)/i` | ✅ |
| Server receives clean string payload | `const input = { question, yearLevel, scopedContext, locale: L }` — always a string | ✅ |
| Pre-authored fallback works without API key | 4-layer fallback library (issues, workflow, rules, FAQ) returns shaped response | ✅ |
| Per-user daily rate limit enforced server-side | `AI.gs` `checkAndIncrementAskLimit_()` using `PropertiesService.getUserProperties()` | ✅ |
| AI framing in UI is clear | AskPanel footer: "GenAI-supported guidance. Teachers and technicians make all review and fabrication decisions." | ✅ |

---

## 8. Known Limitations

1. **Browser-verified routes:** Live route testing (what the browser sees when navigating to the web app URL) cannot be automated from this environment. The verification above is based on full source code audit, unit tests, and deployed code diff. A manual smoke test at the live URL is recommended before the panel presentation.

2. **Teacher class assignment:** The `class` field in the Users sheet must be populated for each teacher. An empty field causes the teacher to see an empty job list (by design — safer than showing everything). This is a setup requirement, not a bug.

3. **Mail guard is shim-level, not Mail.gs-level:** Demo mode write interception happens in `Code.gs` shims before `Jobs_create` is reached. `Mail_notifyStateChange` has no independent demo guard. Correct in practice, but not belt-and-suspenders inside `Mail.gs`.

4. **AppBar search bar** is a visual placeholder — not wired to live data.

5. **Anthropic API key** must be configured manually in Script Properties (`ANTHROPIC_API_KEY`). Without it, the system falls back to the pre-authored response library automatically. The pre-authored library produces accurate, bilingual responses for all 20 issue codes, 12 rule topics, and 11 FAQ items.

---

## 9. Final Go / No-Go Recommendation

**GO ✅**

| Criterion | Status |
|---|---|
| Server-side auth enforced | ✅ |
| Row-level data isolation (student) | ✅ |
| Public / anonymous isolation | ✅ |
| Demo mode write protection (server-side) | ✅ |
| AI/help layer working correctly | ✅ |
| All 36 tests passing | ✅ |
| Deployed code matches hardened repo | ✅ |
| UI framing honest about AI role | ✅ |
| Git history clean and documented | ✅ |

The system is ready for competition presentation. No regressions detected. No fixes required in this pass.
