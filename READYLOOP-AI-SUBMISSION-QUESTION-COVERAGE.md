# ReadyLoop AI Submission Question Coverage

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Apps Script deployment: @152

Latest tests: 345 passed, 0 failed.

Prompt spec version: `ask_sidekick` 5.9.

## Student Coverage

- How do I submit a laser cutting file?
- How do I submit a 3D printing file?
- What Google Drive link should I attach?
- What if my file is not ready?
- What does missing dimensions mean?
- Why was my submission returned?
- What should I write in the design intention box?
- Can AI check my file fully?
- What happens after I submit?
- Did my submission get saved?
- What does my RL-DEMO ID mean?
- Why is this public demo not sending a real email?
- How do I submit real work?
- Where should my Drive file be?
- How do I know if the technician returned it?
- How do I resubmit after fixing?
- What should I write in my reflection?
- What does approved / queued / in production mean?

## Teacher Coverage

- How do I use submission issues as teaching evidence?
- How should I follow up after repeated `LC_OPEN_PATHS`?
- Draft a nudge for a student whose submission was returned.
- What should I reteach from this week’s submissions?
- How can I use issue codes for reteaching?
- How do I keep this formative rather than punitive?

## Technician Coverage

- Draft a student-friendly note for missing dimensions.
- Draft a send-back note for text not converted.
- How do I explain line colour mismatch?
- What should I check before approving a laser cutting request?
- What should I check before approving a 3D printing request?
- How should I explain why a Drive link is inaccessible?
- What should I do if material is unsafe or unavailable?
- Draft an approval note.

## Admin Coverage

- How does ReadyLoop store demo submissions?
- How does Drive integration work?
- How does Sheets integration work?
- Are emails sent in the public demo?
- Does this write to the production dashboard?
- How does optional Sheet persistence work?
- How do we keep student data private?
- How do I configure Sheet persistence?
- How do I configure Drive evidence?
- How do I configure email safely?
- What data is stored?
- What audit events are recorded?
- How is public demo separated from school internal mode?

## Answer Boundary

Answers are role-specific, practical, and bounded. They include one next action where useful and avoid claiming that AI grades, approves, rejects, schedules, fabricates, or replaces staff.

Mode-specific answers distinguish:

- `PUBLIC_DEMO`: browser-session/sample data, no production writes, no real email, file references only.
- `DEMO_SHEET`: optional separate demo/test Sheet persistence only when explicitly configured.
- `SCHOOL_INTERNAL`: authorised school accounts, configured Sheet/Drive resources, audit events, and email only when explicitly enabled.
