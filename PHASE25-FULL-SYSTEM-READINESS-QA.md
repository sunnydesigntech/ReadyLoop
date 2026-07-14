# Phase 25 Full-System Readiness QA

Date: 2026-04-24

## Scope Inspected

Phase 25 inspected the current source tree, generated Apps Script seam, tests, Phase 24 handoff docs, current git state, current Apps Script deployments, and the live public deployment.

Source surfaces checked:

- `lib/App.jsx`
- `lib/AppBar.jsx`
- `lib/StudentStudio.jsx`
- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `lib/ai.jsx`
- `lib/api.jsx`
- `lib/data.jsx`
- `lib/primitives.jsx`
- `lib/tokens.css`
- `appsscript/Code.gs`
- `appsscript/Auth.gs`
- `appsscript/Jobs.gs`
- `appsscript/Files.gs`
- `appsscript/Audit.gs`
- `appsscript/Config.gs`
- `appsscript/Mail.gs`
- `appsscript/AI.gs`
- `appsscript/Index.html`
- generated `appsscript/*_jsx.html`
- `prompts/ask-sidekick.md`
- `tests/*`
- Phase 23/24 docs and student image audit

## Browser QA Method

The live public deployment was opened in Google Chrome through Computer Use. Manual smoke coverage verified that:

- The public URL loads without a blank screen.
- Student surfaces are present through the deployed shell.
- Teacher, Technician, Admin, and Overview role tabs render their role views.
- Technician review actions open human-controlled workflows.
- Overview demo paths and Stream 1 framing render in the public build.

Browser console inspection was not available through the Computer Use tool, so runtime health was compensated by rendered role smoke checks, source inspection, and the full test suite.

## Issues Found

- Non-student Ask panels inherited the student demo job context, which could make Teacher, Technician, Admin, and Overview Ask prompts feel student-specific.
- Teacher roster rows showed a chevron affordance even when the row itself was not clickable.
- Switching roles could leave the viewport mid-page, making some role views feel like they opened into the middle of a dashboard.
- Admin user and audit surfaces did not have explicit bounded loading/error states if live data was unavailable.

## Fixes Made

- Ask context is now restricted to a current job only in the student role.
- Teacher, Technician, Admin, and Overview now seed the Ask panel with role-specific bounded prompts.
- Role switching now resets the viewport to the top.
- Teacher roster rows no longer show a fake chevron; non-actionable rows are labelled as learning evidence instead.
- Admin Users and Audit now show honest loading/read-only/error states rather than silently failing.

## Readiness Status

Student flow remained intact from Phase 24. Teacher, Technician, Admin, and Overview now have fewer misleading affordances and safer role-specific Ask behavior.

