# ReadyLoop

**ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication**  
**準備好，先好交**  
Learn · Check · Submit · Revise · Reflect

ReadyLoop is a Google Workspace and Apps Script prototype for IB Design Technology fabrication learning. It turns pre-submit checking, workshop feedback, revision, and reflection into a guided learning loop before students fabricate.

This repository should be treated as a prototype release candidate, not a turnkey production system.

## What It Does

- Helps students learn DT foundations before submitting fabrication work.
- Supports laser cutting and 3D printing pre-submit checks.
- Distinguishes checklist guidance, metadata/reference checks, and bounded content analysis when safe SVG/STL content is actually available.
- Lets students create safe demo submissions and see receipt/status feedback.
- Helps technicians explain issue codes and manage human-controlled workflow states.
- Helps teachers monitor repeated misconceptions and plan formative reteaching.
- Gives admins preflight, pilot diagnostics, handoff, and public-demo safety information.

## Responsible AI Boundary

AI supports explanation, preparation, revision, reflection, and note drafting. It does not grade, approve, reject, schedule, fabricate, inspect hidden file contents, or replace teachers/technicians.

File-analysis results are advisory. Metadata/reference checks do not inspect Drive file contents; SVG analysis is heuristic when safe text/sample content is supplied; STL support is limited to basic metadata checks unless a separate approved parser is added.

## Modes

- `PUBLIC_DEMO`: sample/session-only. No production Sheet writes, no real Drive upload, no real Gmail.
- `DEMO_SHEET`: optional safe demo/test Sheet mode for controlled sample-row testing.
- `SCHOOL_INTERNAL`: internal school workflow only after approved Sheet, Drive, Users, Audit, email policy, role provisioning, and staff UAT.

## Google Workspace Stack

- Google Apps Script web app
- Google Sheets for submissions, users, and audit
- Google Drive evidence links or managed folder after approval
- Gmail preview by default; real sending only after explicit school policy approval

## Staff-Pilot Workflow

1. Run preflight.
2. Run dry-run rehearsal.
3. Fix missing config or permission blockers.
4. Seed only `RL-PILOT-*` sample rows.
5. Run student, technician, teacher, and admin UAT.
6. Verify audit.
7. Clear only `RL-PILOT-*` rows.

## Public Demo Safety

The public demo must use sample/demo data only. Do not connect public demo submissions to production records or live student data.

Do not use live students until school-owned deployment, staff UAT, privacy review, retention policy, and email policy are complete.

## Tests

Run:

```bash
npm test
```

Before Apps Script deployment:

```bash
npm run sync
```

## Known Limitations

- No hidden full file-content inspection.
- No automatic fabrication approval from file-analysis output.
- School-internal use requires approved Google Workspace configuration.
- Real email sending is disabled by default.
- GitHub release requires a clean branch and release safety scan.

## Future Work

- Staff UAT with sample users.
- School-owned deployment.
- Stronger managed Drive evidence workflow.
- External or deeper file-analysis services only if explicit, bounded, logged, and staff-approved.

## Version

Current source release: `v0.1.0`.

See `CHANGELOG.md` for version changes.

## Licence

MIT License. See `LICENSE`.
