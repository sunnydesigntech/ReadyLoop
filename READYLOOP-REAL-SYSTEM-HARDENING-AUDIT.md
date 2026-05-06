# ReadyLoop Real-System Hardening Audit

Public demo URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

This audit separates public competition-demo behaviour from school-internal rollout behaviour. PUBLIC_DEMO remains sample/session-only: it does not write production records, upload real Drive files, send real email, or expose private student data. SCHOOL_INTERNAL is only ready after approved Google Workspace configuration, role provisioning, audit policy, email settings, and staff UAT.

## Classification Key

- READY_REAL: implemented for real school use once authorised users and configured resources are present.
- READY_PUBLIC_DEMO: implemented safely for the public demo only.
- PARTIAL: usable, but still needs operational tightening before real rollout.
- CONFIG_READY: implementation exists but requires Script Properties or school-owned resources.
- BLOCKED_BY_CONFIG: cannot operate until the required Sheet, Drive, Gmail, role, or audit configuration is supplied.
- BLOCKED_BY_PERMISSION: depends on Google Workspace permissions or domain policy.
- MISSING: not implemented yet.

## Capability Audit

| Area | Capability | Status | Next Engineering Step |
| --- | --- | --- | --- |
| Student | Study progress and lesson completion | READY_PUBLIC_DEMO | Connect to per-user Sheet-backed progress in SCHOOL_INTERNAL after roles are provisioned. |
| Student | Quiz attempts and readiness signals | READY_PUBLIC_DEMO | Persist attempt history to the configured school Sheet when SCHOOL_INTERNAL is approved. |
| Student | Pre-submit issue guidance | READY_REAL | Keep issue-code to concept mapping current with technician practice. |
| Student | Submission receipt and status tracking | CONFIG_READY | Confirm production Sheet headers and Drive policy before accepting real student submissions. |
| Student | Revision and reflection loop | PARTIAL | Add staff-reviewed reflection reporting rules before school rollout. |
| Teacher | Misconception aggregation and reteach prompts | READY_PUBLIC_DEMO | Validate class visibility rules with staff UAT and school data-retention policy. |
| Teacher | Student follow-up/nudge drafting | PARTIAL | Keep nudge sending manual unless school email policy explicitly enables sending. |
| Technician | Queue/detail review and issue-code selection | READY_REAL | Pilot with sample submissions before live fabrication decisions. |
| Technician | Send back, approve, queue, reject, production, completed | READY_REAL | Maintain human technician decision boundary and audit every SCHOOL_INTERNAL state change. |
| Technician | File evidence and Drive references | CONFIG_READY | Configure approved Drive folder and access policy; public demo uses references only. |
| Admin | Mode, config, roles, audit, and safety panels | READY_PUBLIC_DEMO | Use live preflight with the school-owned deployment before rollout. |
| Backend | PUBLIC_DEMO separation | READY_REAL | Keep demo writes isolated from production resources. |
| Backend | SCHOOL_INTERNAL persistence | BLOCKED_BY_CONFIG | Configure Sheet ID, tabs, roles, Drive folder, email settings, and audit sheet. |
| Backend | Google Workspace permissions | BLOCKED_BY_PERMISSION | Verify Apps Script execution identity can access Sheet, Drive, Gmail, and domain users. |
| AI | Safe context builder | READY_REAL | Continue excluding private emails and hidden file contents in PUBLIC_DEMO. |
| AI | Student, teacher, technician, and admin guidance | READY_PUBLIC_DEMO | Validate with staff prompts during UAT before real use. |
| AI | File-content inspection and autonomous decisions | MISSING | Do not claim this exists; any future file analysis must be explicit, bounded, logged, and staff-approved. |

## Rollout Gate

Competition demo: ready when PUBLIC_DEMO loads, role paths work, AI remains bounded, and tests pass.

School prototype demo: ready after configured sample Sheet/Drive resources and staff-only UAT.

Real school rollout: not ready until SCHOOL_INTERNAL has approved Sheet, Drive folder, roles, audit logging, email policy, data-retention/access review, and staff sign-off.
## @157 School-Internal Preflight Tranche

Added a strict school-internal pilot preflight:

- `getReadyLoopPreflightStatus()` returns active mode, masked user, Sheet/header status, Drive reachability, Gmail mode, role provisioning, public-demo protection, dangerous warnings, UAT checklist, and staff-pilot verdict.
- Production submission writes now require `SCHOOL_INTERNAL`.
- Status updates now require `SCHOOL_INTERNAL` outside the safe public/session demo path.
- Submissions and Audit writes now require expected headers before appending.
- Admin surfaces a read-only “School internal readiness” panel. Public users cannot toggle production mode from the UI.

Remaining blockers for real rollout are unchanged: approved Sheet/Drive resources, role provisioning, email policy, staff UAT, data-retention/access review, and school approval.

## Staff-Pilot Handoff Package

`buildReadyLoopStaffPilotHandoffPackage()` is `READY_PUBLIC_DEMO` and read-only. It packages preflight, rehearsal verdict, next safe action, Sheet/Users/Drive/Gmail/Audit/sample-data summaries, setup steps, UAT checklist, forbidden actions, AI boundary, and public-demo privacy wording. It is intended for internal school staff sharing and must not expose full private emails in `PUBLIC_DEMO`.

## Release Boundary

Public demo is not production. A real school pilot should use a school-owned Apps Script project, school-owned Sheet, approved Drive policy, and approved role/audit/email settings. GitHub release must be prepared from a clean branch or fresh clone, pass the release safety scan, and exclude secrets, private data, and deployment-specific config.

## Next Gate: School-Owned Pilot

| Gate | Status | Required Next Step |
|---|---:|---|
| Public demo | READY | Keep `PUBLIC_DEMO` sample/session-only with no production writes, real Drive upload, real Gmail, or private student data. |
| Clean release candidate | READY_FOR_HUMAN_REVIEW | Human-review the refreshed candidate and keep the dirty local `main` out of GitHub publication. |
| School-owned deployment | CONFIG_READY | Create a school-owned Apps Script project, school-owned Sheet, approved Drive policy, Script Properties, Users roles, and Audit tab. |
| Staff pilot with sample users | BLOCKED_BY_CONFIG | Run preflight and dry-run rehearsal; seed only `RL-PILOT-*` rows after safe verdict. |
| Live student rollout | BLOCKED_BY_POLICY | Complete UAT, privacy/retention/access review, email policy, and staff sign-off before any real student data. |
