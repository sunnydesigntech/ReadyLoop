# Final ReadyLoop Submission Handoff

## Entry Details

- Project title: ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication
- Slogan: 準備好，先好交
- Platform: DT Learning Studio
- Stream: AIREA 2026 · Stream 1 · Use of GenAI Tools
- Public demo URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec
- Apps Script deployment: @146
- GitHub: https://github.com/sunnydesigntech/ReadyLoop
- Existing dashboard origin: https://bit.ly/dtjobs

## Core Story

ReadyLoop is a GenAI-supported IB Design Technology learning layer built on a real school fabrication workflow. The original DT dashboard was built quickly with Google Apps Script, Google Sheets, Google Drive, and Gmail, then supported more than 500 laser cutting and 3D printing submissions within two months.

ReadyLoop extends that workflow into a learning journey: Learn · Check · Submit · Revise · Reflect. Students learn key fabrication concepts, run a pre-submit check, submit with guidance, revise returned work, and reflect on what they improved.

## Responsible AI Boundary

AI supports explanation, preparation, revision, and reflection. It does not grade, approve, reject, fabricate, schedule machine work, or replace teachers/technicians. Public demo data is sample/demo data only and no real student information is shown.

## Submission Assets

- Final slide deck filename: `ReadyLoop_AI_Supported_DT_Learning_Before_Fabrication.pdf`
- Final video filename: `ReadyLoop_3_Minute_AIREA_Stream1_Demo.mp4`
- Voiceover script: `FINAL-VIDEO-VOICEOVER-SCRIPT.md`
- Click path: `FINAL-3-MINUTE-VIDEO-CLICK-PATH.md`
- Assets checklist: `FINAL-SUBMISSION-ASSETS-CHECKLIST.md`

## Current QA State

- Latest tests: 326 passed, 0 failed.
- Live public URL: HTTP 200.
- Live smoke checked: Overview, Student, Ask Coach, Pre-Submit Check, Revision Clinic, Teacher, Technician, Admin.
- Absolute final live check on 2026-04-29 passed the 3-minute demo route, role prompt audit, and responsive viewport sweep on the public Apps Script deployment.
- Final Ask Coach hardening: direct teacher, technician, admin, and judge prompts now answer from prepared ReadyLoop guidance instead of generic fallback.
- Final AI boundary wording: technician/judge prompts now state explicitly that AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs.
- Final accessibility polish: Ask Coach close/send icon controls have explicit accessible labels.
- Remaining optional polish: none required for submission; future polish can improve exported slide/video visuals.
