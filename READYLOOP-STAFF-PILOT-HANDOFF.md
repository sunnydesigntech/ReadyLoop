# ReadyLoop Staff-Pilot Handoff

Current deployment target: Apps Script `@161+` on the existing public URL.

## Purpose

The staff-pilot handoff package gives school staff a copy-ready operational summary before any controlled internal pilot. It is read-only and safe in all modes.

## Handoff Package Contents

- public URL
- Apps Script deployment version if available
- active mode
- preflight verdict
- dry-run rehearsal verdict
- next safe action
- Sheet, Users/roles, Drive, Gmail, Audit, and sample-data summaries
- required setup steps
- UAT checklist
- forbidden actions
- AI boundary statement
- data/privacy statement
- copy-ready staff-pilot instructions

## Public-Demo Safety

`PUBLIC_DEMO` remains sample/session-only. The handoff package must not write Sheets, upload Drive files, send Gmail, clear sample rows, or expose full private emails.

## School-Internal Boundary

`SCHOOL_INTERNAL` must only be used in an approved internal school deployment with configured Sheet, Drive, Users, Audit, role access, retention policy, email policy, and staff UAT.

## UAT Stop Conditions

Stop the pilot if the rehearsal verdict is:

- `BLOCKED_BY_CONFIG`
- `BLOCKED_BY_PERMISSION`
- `BLOCKED_BY_SAFETY`
- `FAILED_REHEARSAL`

## GitHub Boundary

GitHub publishing remains separate. The current mixed dirty tree must not be pushed until a clean release branch isolates the ReadyLoop files and checks for secrets, deployment IDs, and sample-only data.

## Release Boundary

- Public demo is not production.
- School-internal deployment should be school-owned.
- GitHub release must remove secrets, local paths, and deployment-specific config.
- Use `READYLOOP-CLEAN-RELEASE-INVENTORY.md` and `scripts/readyloop-release-safety-scan.mjs`.
- Current dirty tree must not be committed or pushed as a release.
