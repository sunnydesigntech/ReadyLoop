# ReadyLoop Admin Operations

Admin view shows the operating boundary between public demo and school-internal use.

## Current Admin Capabilities

- Show current mode: PUBLIC_DEMO or SCHOOL_INTERNAL.
- Show Sheet, Drive, Mail, AI, and Site integration status.
- Show storage row counts and links where authorised.
- Show users/roles with demo-safe masking in public context.
- Show audit log or demo audit equivalent.
- Copy privacy statement.
- Export audit summary.
- Open Google Workspace references where configured.

## Config Health Signals

Admin Ops reports:
- Sheet configured/missing.
- Submission and audit sheet names.
- Drive mode: REFERENCE_ONLY or MANAGED_DRIVE_FOLDER.
- Email mode: PREVIEW_ONLY or SEND_ENABLED.
- Demo Sheet status.
- Public-demo safety boundaries.

## Human-Controlled Boundaries

ReadyLoop admin safeguards must keep these visible:
- AI does not grade.
- AI does not approve/reject/schedule/fabricate.
- Teachers and technicians make final decisions.
- Public demo uses sample/demo data only.
- School-internal mode requires authorised accounts and configured Google Workspace resources.

## Hardening Update

- Admin now surfaces the exact rollout boundary: `PUBLIC_DEMO does not write production records`.
- Admin also states that `SCHOOL_INTERNAL requires approved Sheet, Drive folder, roles, audit policy, and staff UAT`.
- Config health remains read-only in the public demo; real operational use depends on Apps Script properties and Google Workspace permissions.
## @157 School-Internal Readiness Panel

Admin now shows a read-only `School internal readiness` panel driven by `opsContext().preflight`.

It reports:

- Current mode.
- Sheet, Drive, Gmail, role, and audit status.
- Public-demo boundary.
- UAT checklist.
- Staff-pilot verdict.

The panel does not allow public users to toggle production mode. It is an operations check, not a configuration editor.
## File-Analysis Capability Panel

Admin operations now surface the file-analysis boundary:

- Metadata/reference checks are enabled.
- Safe SVG text/sample content analysis is enabled.
- STL analysis is limited to ASCII metadata and not-verified warnings.
- PUBLIC_DEMO does not fetch private Drive content.
- No external file-analysis service is connected.
- Technician review remains the final workflow decision.

School-internal Drive content retrieval remains blocked until school-owned configuration, permissions, data policy, and staff UAT approve that path.
## Whole-System Refinement Note - 2026-05-01

- Admin remains the control centre for mode, public-demo safety, preflight, diagnostics, rehearsal, handoff, and file-analysis capability.
- The current public demo is still not production: SCHOOL_INTERNAL belongs in a school-owned deployment with Script Properties, approved Sheet/Drive resources, role provisioning, audit policy, email policy, and staff UAT.
- File-analysis capability remains bounded: metadata/reference checks and safe content samples are available, while PUBLIC_DEMO does not fetch private Drive contents and technician review remains final.

## End-to-End Product QA Addendum - 2026-05-02

Final QA classifies Admin operations as `ACCEPTABLE` for `PUBLIC_DEMO`:

- Current mode, public-demo safety, preflight, diagnostics, rehearsal, handoff, script property guidance, file-analysis capability, and release/GitHub boundary are visible.
- Blocked-state copy identifies the affected resource, exact reason, dry-run possibility, UAT stop condition, and next safe action.
- School-owned rollout remains `CONFIG_BLOCKED` until approved Google Workspace resources and staff UAT exist.
- Live student rollout remains `BLOCKED_BY_POLICY` until privacy, retention, email, access-control, and staff sign-off are complete.
