# Phase 31 AI Coach Coverage Upgrade

## Purpose

This phase strengthened Ask Coach so it can answer likely student, judge, teacher, technician, and admin questions without overclaiming AI capability.

## Client Library Additions

Updated `lib/ai.jsx` with:

- `mortise_tenon` concept guide for joint fit, material thickness, kerf, and tolerance.
- Teacher support guidance for "What misconception should I reteach first?"
- Teacher support guidance for low-confidence students and human intervention.
- Technician boundary guidance for "Does AI approve production?"
- Technician issue-tag guidance for explaining returned files.
- Admin privacy, demo mode, permissions, scale, and operational risk guidance.
- Competition answers for:
  - how this differs from a chatbot
  - real-use evidence and nearly 500 historical submissions
  - equity/access
  - limitations
  - teacher and technician roles
  - demo/sample-data safety

## Server Known-Answer Guard

Updated `appsscript/AI.gs` so the Apps Script deployment can answer the same high-risk judge and role questions deterministically even when no live model call is available.

Server answers now cover:

- AI does not grade or make fabrication decisions.
- CardQuest AI is embedded in real DT tasks, not a standalone chatbot.
- The original dashboard proved the workflow with nearly 500 historical submissions.
- Demo uses sample data and demo-safe rendering.
- Teachers/technicians keep final decisions.
- AI does not approve, reject, schedule, or fabricate work.
- Admin/public privacy and production governance boundaries.

## Regression Coverage

Added `tests/phase31-competition-readiness.test.mjs` covering:

- Home CTA vocabulary
- Overview real-use wording
- AI library topic presence
- chatbot distinction answer
- nearly 500 submissions answer
- AI approval boundary answer
- teacher reteaching answer
- demo-data privacy answer
- mortise/tenon joint-fit answer
- Apps Script known-answer parity

## Responsible AI Boundary

The final answer patterns keep the same boundary:

- AI explains, scaffolds, suggests, and helps students retry.
- Humans decide review, approval, rejection, grading, production, and safety.
- Public demo uses sample/demo-safe data.
