# Competition Readiness Summary

**VSA DT Fabrication Dashboard — AIREA 2026 · Stream 1**  
**Version:** @38 · Commit `b8445224` · April 20, 2026

---

## What this is

A **GenAI-supported guidance and feedback environment** for Victoria Shanghai Academy Design & Technology. It wraps a real Google Sheets–backed fabrication queue (400+ submissions processed) with:

- Structured issue codes and AI-paraphrased explanations so students understand *why* their file was returned
- A human-reviewed workflow — every approval and rejection is made by a teacher or technician
- A learning loop: fix → resubmit → see progress, not just "rejected"

**AI does not approve, reject, grade, schedule, or replace human reviewers.**

---

## Signed-in experience — ✅ Ready

| Feature | Status |
|---|---|
| Student job list (own jobs only, server-enforced) | ✅ |
| Needs-fix coaching view with issue codes | ✅ |
| Resubmit flow (student) | ✅ |
| Ask guidance panel (AI-supported, bilingual) | ✅ |
| Technician queue with review drawer | ✅ |
| Teacher class overview (dynamic, scoped to class) | ✅ |
| Admin user management | ✅ |
| Drive file upload | ✅ |
| State-change email notifications | ✅ |
| Audit log (technician/admin only) | ✅ |
| Role enforcement server-side | ✅ |

---

## Public / competition demo experience — ✅ Ready

| Behaviour | Status |
|---|---|
| Public visitor gets `anonymous@public` identity (never owner email) | ✅ |
| Demo badge shows "Competition showcase — sample data" | ✅ |
| Anonymous session sees no live job data | ✅ |
| All write calls blocked server-side in demo mode | ✅ |
| Sample student, technician, teacher, admin views navigable | ✅ |
| AI guidance panel works in demo (pre-authored fallback) | ✅ |
| No admin/reviewer content leaks to public session | ✅ |

---

## AI / help boundary — clear and honest

> "This assistant provides structured guidance about fabrication rules, file preparation, and revision feedback. It helps students understand the process more clearly, while teachers and technicians still make all final review and production decisions."

- Pre-authored deterministic responses work without any API key configured
- Anthropic API call is optional enhancement — identical output shape either way
- Every AI output is badged visibly in the UI
- Off-topic questions (grades, approval, personal data) are refused with a clear message
- Per-user daily limit: 20 Ask requests (enforced server-side via PropertiesService)
- AI is never in the approval loop — it explains, not decides

---

## What judges should understand in 30 seconds

1. **Real workflow:** This replaced a plain Google Sheets form. It processes real fabrication requests (laser cutter, 3D printer) for real students.

2. **The problem it solves:** When a job is returned ("needs fix"), the old system gave students a single-line technician note. Students didn't learn anything. This system translates that into structured coaching — with bilingual explanations, step-by-step fix guides, and a progress tracker.

3. **The AI role:** AI explains rules and paraphrases technician feedback into student-friendly language. It does not approve or reject anything. Teachers and technicians remain in full control.

4. **The safeguards:** Server-side role enforcement, per-user AI rate limiting, demo-mode write isolation, audit logging of every AI call, off-topic refusal, bilingual (EN/ZH) coverage.

5. **The learning outcome:** Students who use the coaching loop understand *why* their file failed, not just that it did. That is the core learning claim.
