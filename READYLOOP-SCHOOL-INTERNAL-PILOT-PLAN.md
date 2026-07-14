# ReadyLoop School-Internal Pilot Plan

## Scope

This pilot is for controlled school-internal testing with sample staff users and sample submissions. It must not use live student data until school approval, access policy, retention policy, and staff UAT are complete.

## Modes

- `PUBLIC_DEMO`: safe public/session demo. No production writes, real Drive upload, real Gmail send, or private student data.
- `DEMO_SHEET`: optional safe demo/test Sheet persistence. Still not production.
- `SCHOOL_INTERNAL`: authorised school workflow using configured Google Workspace resources.

## Required Setup

1. Configure `READYLOOP_MODE=SCHOOL_INTERNAL` only for an internal deployment.
2. Configure `READYLOOP_SHEET_ID`.
3. Configure `READYLOOP_SUBMISSIONS_SHEET_NAME` and `READYLOOP_AUDIT_SHEET_NAME`, or use defaults.
4. Run `setup()` to verify/append required headers.
5. Configure `READYLOOP_DRIVE_FOLDER_ID`.
6. Keep `READYLOOP_EMAIL_ENABLED=false` during first staff UAT.
7. If testing email, configure `READYLOOP_TEST_EMAIL_RECIPIENT`.
8. Provision admin, teacher, technician, and student sample users in Users sheet.
9. Run `getReadyLoopPreflightStatus()`.
10. Complete staff UAT before any real student rollout.

## Staff UAT Flow

1. Sample student submits one laser request and one 3D print request.
2. Technician opens the queue, checks file evidence, selects issue codes, sends back with note, approves, queues, marks in production, and completes.
3. Student sees returned issues, opens Revision Clinic, saves a reflection, and resubmits where appropriate.
4. Teacher checks issue-code aggregation, reteach/nudge support, and reflection evidence.
5. Admin checks preflight, audit log, Sheet/Drive/Gmail status, and privacy boundary.

## Non-Negotiable Boundaries

- AI does not grade, approve, reject, schedule, fabricate, or inspect hidden file contents.
- Technician and teacher decisions remain human-controlled.
- Public demo must remain safe even if school-internal config exists elsewhere.
## Staff-Pilot Setup Tools

The controlled pilot should use only sample users and `RL-PILOT-*` sample submissions until staff UAT passes.

Admin-visible helpers:

- Run preflight and pilot diagnostics.
- Copy setup checklist.
- Copy UAT checklist.
- Seed sample data only through the guarded `seedReadyLoopPilotSampleData()` helper.
- Clear sample data only through `clearReadyLoopPilotSampleData()`, which targets `RL-PILOT-*` rows only.

Do not enable `SCHOOL_INTERNAL` by default. Do not connect live student data until the approved Sheet, Drive folder, role provisioning, email policy, audit policy, retention rules, and staff UAT are complete.
