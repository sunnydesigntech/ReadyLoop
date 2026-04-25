# Phase 31 Button And Feature Audit

Deployment: Apps Script version 124

Final test result: 322 passed, 0 failed

## Audit Rule

Every visible control must be one of:

- a real action
- disabled with a clear reason
- styled as static and not clickable

## Source-Level Audit

Inspected source controls across:

- `lib/App.jsx`
- `lib/AppBar.jsx`
- `lib/StudentStudio.jsx`
- `lib/StudentHome.jsx`
- `lib/SubmissionForm.jsx`
- `lib/NeedsFixView.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `lib/primitives.jsx`

The audit covered buttons, `onClick` handlers, chevron rows, role tabs, Ask Coach entries, Learn/View/Continue CTAs, quiz controls, copy/export/send controls, modal controls, and generated Apps Script fragments.

## Teacher Controls Completed

- Review class pulse
- Plan mini-lesson
- Ask Coach
- Stat cards
- Nudge
- Priority concept chips
- Concept insight rows
- Use draft
- Edit lesson
- Preview slides
- Copy plan
- Send to class
- Save plan
- Reflection evidence toggles
- View all
- Export list
- Create mini-lesson
- Open issue cluster
- Create reteach task
- Export demo CSV
- View reflection
- Create follow-up

All teacher actions either navigate, update demo state, open a modal, copy/export sample content, show a toast, or open Ask Coach with a structured prompt.

## Technician Controls Completed

- Status and machine filters
- Job selection
- Issue picker
- AI issue explanation
- Approve confirmation
- Queue action
- Send back guarded by issue selection
- Reject guarded by reason
- Ask Coach
- Open file reference demo-safe note
- Copy technician note

Technician actions keep human review language and do not imply AI approval.

## Admin Controls Completed

- Check system health
- View audit log
- Ops/rules/users/machines/audit/safeguards tabs
- Open spreadsheet references
- Open Jobs sheet
- Open uploads folder
- Open audit sheet
- Masked demo user rendering
- Export audit summary
- Copy privacy statement
- Ask Coach

Unsupported real admin operations remain demo-safe or read-only.

## Overview Controls

Overview pathway buttons remain working:

- Student learning loop
- Pre-submit check
- Revision Clinic
- Ask Coach
- Teacher dashboard
- Technician queue
- Admin safeguards

## Regression Coverage

Added tests protect role-specific nav labels, no fake chevrons without handlers, teacher planner actions, technician issue picker guards, admin safeguards, Overview story/pathways, rich Ask Coach answers, and responsive role layout classes.
