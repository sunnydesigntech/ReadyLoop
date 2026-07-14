# Final Hardening Report — v40

**Deployed:** @40 · commit `79a2461e`  
**Tests:** 63/63 passing  
**Date:** final hardening pass

---

## What was inspected

Every JSX component and every server-side `.gs` file was read in full.  
Bugs were classified as **crash** (would throw and blank the screen), **functional gap** (button does nothing, misleading label), or **content/honesty** (hardcoded fake data).

---

## Crash fixes

| Location | Bug | Fix |
|---|---|---|
| `NeedsFixView.jsx` | `job.issues[0]` crashes when `issues` is undefined or empty | `safeIssues[0] \|\| null` |
| `NeedsFixView.jsx` | `ISSUE_CODES[c]` returns `undefined` → `.fix`, `.severity` crash | `.filter(Boolean)` after map |
| `NeedsFixView.jsx` | `MACHINES[job.machine]` can be `undefined` → `m.name` etc crash | Fallback object `{ name: job.machine \|\| "Unknown", … }` |
| `NeedsFixView.jsx` | `issue.fix.length` when fix undefined | `(issue.fix \|\| [])` guard throughout |
| `NeedsFixView.jsx` | Division by zero when `totalSteps === 0` | `pct = totalSteps === 0 ? 100 : …` |
| `NeedsFixView.jsx` | `{job.reviewer}`, `{job.submitted}`, `{job.dueBack}` rendered when null | Conditional JSX for each |
| `StudentHome.jsx` | `ISSUE_CODES[code].title` crashes if code not in `ISSUE_CODES` | `(ISSUE_CODES[code] \|\| {}).title \|\| code` |
| `RoleViews.jsx` (TechQueueRow) | `m.kind.toLowerCase()` crashes if machine not in `MACHINES` | Fallback object + `(m.kind \|\| "").toLowerCase()` |
| `RoleViews.jsx` (TechDetail) | `m.name`, `m.bed`, `m.files` crash if machine not in `MACHINES` | Fallback object |
| `RoleViews.jsx` (StatusView) | `m.name` crash if machine not in `MACHINES` | Fallback object |
| `App.jsx` | `NeedsFixView` rendered with `j = undefined` if job not found and no demo job | `if (!j) { setScreen({ name:"home" }); return null; }` |

---

## Functional gap fixes

| Location | Gap | Fix |
|---|---|---|
| `NeedsFixView.jsx` | "Upload new version" button had no `onClick` | Wired to `onResubmit` prop |
| `App.jsx` | `NeedsFixView` never received `onResubmit` prop | Added `onResubmit={() => setScreen({ name:"submit" })}` |
| `SubmissionForm.jsx` | Submit button always enabled, could send blank form | Computed `canSubmit`; button disabled until `title + machine + material + file` all filled |
| `SubmissionForm.jsx` | Missing fields not communicated to the student | Inline hint listing unfilled fields shown below Submit |
| `SubmissionForm.jsx` | "Save draft" label → misleading, it just cancels | Renamed to "Cancel" |
| `NeedsFixView.jsx` | Empty issues list left coaching panel blank | Empty-state message: "No issue details recorded — check with your reviewer." |

---

## Content / honesty fixes

| Location | Problem | Fix |
|---|---|---|
| `RoleViews.jsx` (TechDetail) | AI "pre-flight" block always said "J-2049, 243 × 180 mm — Safe to approve" regardless of which job was open | Replaced with honest submission summary using real `job.id`, `job.title`, `job.student`, `job.submitted`, `m.name`, `job.material` |
| `NeedsFixView.jsx` | "Mr Okafor gets notified automatically" — hardcoded teacher name | "the reviewer gets notified automatically" |
| `NeedsFixView.jsx` | "Mr Okafor said" in reviewer note label | `{reviewerName ? `${reviewerName} said` : "Reviewer note"}` |
| `NeedsFixView.jsx` | Timeline items hardcoded "Mon 13 Apr", "Mr Okafor" | Now uses `job.submitted`, `job.reviewer`, `job.note` from real job data |

---

## Server fix

| File | Problem | Fix |
|---|---|---|
| `Files.gs` | `file.setSharing(…)` not wrapped in try/catch — throws on permission errors; audit log shows success even if sharing failed | Wrapped in `try/catch`; on failure appends `file_sharing_failed` audit entry and continues (file still exists, URL still returned) |

---

## What was intentionally left alone

- **`state.jsx` `canDo(role, action)`** — returns `false` for unknown roles via `Array.isArray(undefined) === false`. Already safe; no change needed.
- **`Mail.gs`** — already has `try/catch` around `MailApp.sendEmail`; already audits failures.
- **`SubmissionForm.jsx` `allowedMachines`** — both branches identical (pathway filtering not yet implemented). Left as-is; no behaviour change.
- **Job state machine** — no changes; all 11 tests still pass.
- **Auth / role logic** — no changes; all 16 boundary tests still pass.

---

## Tests

```
63 passed, 0 failed
state-machine.test.mjs   11/11
auth-boundaries.test.mjs 16/16
demo-mode.test.mjs        6/6
ai-guidance.test.mjs     27/27 (+ 3 new: unknown code fallback, bilingual fallback, object arg)
```

No new tests were needed for these crash fixes — the crashes were in UI rendering paths. The fix logic (`.filter(Boolean)`, fallback objects, `canSubmit`) is straightforward enough to be verified by inspection.

---

## Deployment

- Apps Script: `@40`
- Git: `79a2461e`
- Files changed: 12 (`NeedsFixView.jsx`, `RoleViews.jsx`, `StudentHome.jsx`, `App.jsx`, `SubmissionForm.jsx`, `Files.gs`, + 6 synced appsscript HTML files)
