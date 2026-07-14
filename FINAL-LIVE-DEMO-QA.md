# Final Live Demo QA

Date tested: 2026-04-24 13:06 HKT  
Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Version tested: Apps Script deployment `@146`

## Method

The deployed Apps Script public build was used as the source of truth. Local preview was not used for final claims. Live checks were run through Chrome against the public deployment, with source/tests used only to confirm the implementation and regression coverage.

## Student Walkthrough Result

The Home page loaded from the live deployment with the learning-first story visible: guided hero, action cards, journey panel, and pre-submit support. The ReadyLoop Coach demo opened from Home, displayed realistic IB Design Technology misconception topics, accepted an incorrect answer, showed misconception feedback and concept refresher content, and closed cleanly with Escape. Ask Coach opened from the live build and answered “Why do red lines matter?”, “What is CAD and CAM?”, and “Is AI grading me?” with bounded, learning-focused answers.

Pre-Submit Check loaded live. Laser Cut and 3D Print modes switched correctly, and the visible issue explanation updated with relevant issue count, readiness score, and teaching content. Concepts loaded with searchable/filterable concept cards and visible concept detail content. Student navigation remained usable.

## Teacher Walkthrough Result

Teacher view loaded with class learning pulse, class filters, follow-up rows, misconception signals, and nudge controls. Ask Coach in teacher context now opens with a teacher-specific prompt and no retained student transcript after role switching.

## Technician Walkthrough Result

Technician view loaded with queue counts, machine load, job list, selected job detail, file/screenshot references, review details, and human-controlled approve/send-back/reject actions. The language stays clear that technicians decide workflow outcomes.

## Admin / Overview Walkthrough Result

Admin loaded with system operations, deployment/data-store context, workflow distribution, and clear demo-mode read-only storage language. Overview loaded with the AIREA Stream 1 story, responsible AI guardrails, and clear “AI never approves, rejects, or grades” framing.

## Issues Found And Fixes Made

Live Ask Coach originally routed the exact wording “Is AI grading me?” through a generic fallback. This was fixed in both `lib/ai.jsx` and `appsscript/AI.gs`, with regression coverage added.

During teacher rehearsal, Ask Coach could retain the previous student transcript when switching roles. This was fixed by adding a role/screen/job conversation key and resetting the Ask Coach thread whenever the context changes.

Final technician/judge boundary wording was tightened so the deployed answer explicitly says AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs.

## Final Go / No-Go

Go. The live public deployment is usable for principal, school leadership, and competition judge demos. Remaining polish is optional rather than blocker-level.
