# Competition Framing — DT Fabrication Dashboard

**Category:** AI in Real Educational Environments (AIREA-aligned)

---

## 1. The Problem

Secondary school design and technology departments run fabrication workshops (laser cutters, 3D printers) that are shared by hundreds of students. The workflow is broken:

- Students submit files to an email inbox or shared folder
- Technicians manually check each file, then email individual feedback
- Feedback is inconsistent: different technicians apply different rules
- Students resubmit blind — they don't know what they got wrong or why
- Teachers have no visibility into which students are stuck in revision loops
- Fabrication queues back up; equipment sits idle waiting for corrected files

The result: students waste fabrication time, technicians spend hours on repetitive feedback, and students who don't understand the rules keep making the same mistakes.

---

## 2. The Solution

A role-differentiated dashboard that replaces the email inbox with a structured workflow:

| Role | What they get |
|---|---|
| **Student** | Submit once, see exactly why a job was returned, get AI-explained guidance on each issue, resubmit when ready |
| **Technician** | Prioritised review queue, one-click approve/return/reject, standardised issue codes, keyboard shortcuts |
| **Teacher** | Live class overview, nudge stuck students with one click, see which issue codes recur across the class |
| **Admin** | User management, full job history, audit log |

---

## 3. The Pedagogical Argument

The system is not built to automate decisions — it is built to make learning visible.

**Students learn fabrication rules** not by being told "file rejected" but by receiving a structured explanation of which rule was broken, why it matters for the machine, and exactly what to change. This explanation is always grounded in the pre-authored rule library (written by the technician), not guessed by an LLM.

**Teachers see patterns** that were previously invisible. Which issue codes appear most in a class? Which students are on their third revision cycle? The dashboard surfaces these without requiring any manual tracking.

**Technicians stop repeating themselves.** Every piece of feedback they give is codified, consistent, and carries exactly the same educational explanation to every student.

---

## 4. The AI Role — Honest and Bounded

The AI does three things, and only three things:

1. **Paraphrase issue codes** into age-appropriate, bilingual (EN/ZH) explanations
2. **Explain fabrication rules** on request (kerf, vector, material limits)
3. **Answer student questions** about file prep and workshop process

The AI does **not**:
- Approve or reject jobs
- Tell students whether their file will pass
- Have access to any student's personal information
- Make decisions that belong to the teacher or technician

Every AI response carries an "AI-generated" label. The system introduction tells students explicitly that final decisions belong to humans. The off-topic guardrail refuses any attempt to use the AI to influence grades, statuses, or other students' data.

This is honest AI integration: the AI extends what a technician can communicate, not what they decide.

---

## 5. Why It Fits the AIREA Frame

**Real environment:** This is a Google Workspace school deployment using Google Apps Script, Google Sheets for persistence, and Google Drive for file storage. It runs inside the school's existing infrastructure with no new data processors.

**Real AI architecture decision:** The system uses a pre-authored library as the primary source of truth and escalates to a live Anthropic API only when configured. The pre-authored library was written specifically for this curriculum. A generic LLM response is not the goal — consistent, rule-grounded guidance is.

**Real ethical reasoning:** The system was designed with a deliberate "AI does not decide" principle. The audit log records every AI call with prompt ID and version so the school can review what the system said. Students are told they are receiving AI-generated guidance.

**Real school constraints:** The system respects year-group size limits, material choices, file naming conventions, and machine-specific rules. It handles a bilingual student body (English + Traditional Chinese). It works within Apps Script's daily quotas.

---

## 6. Differentiation from Generic AI Tools

| Dimension | Generic AI chatbot | This system |
|---|---|---|
| Decision authority | Ambiguous | Explicit: humans decide, AI explains |
| Curriculum relevance | Generic | Pre-authored for this school's rules |
| Audit trail | None | Every call logged with prompt version |
| Role awareness | None | Four roles with different views and access |
| Failure mode | Hallucination | Falls back to pre-authored library; never invents rules |
| PII exposure | High (user submits freely) | None — AI receives no student names or emails |
| Integration | External tool | Embedded in workflow; no context-switching |
