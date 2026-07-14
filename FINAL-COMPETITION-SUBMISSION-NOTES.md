# Final Competition Submission Notes

AIREA 2026, Stream 1 — VSA DT Fabrication Dashboard  
Victoria Shanghai Academy, Design & Technology Department  
April 20, 2026  

---

## Short product summary

A GenAI-supported fabrication workflow system for secondary school Design & Technology students. Students submit digital fabrication files (laser cutter, 3D printer) and receive structured, AI-paraphrased coaching when work is returned for revision. Technicians manage the queue and make all approval decisions. The AI assists communication — it does not decide.

---

## Honest AI summary

The system uses three typed AI functions built on Anthropic Claude:

1. **Paraphrase Issues** — Converts technician issue codes (`LC_KERF_NOT_ACCOUNTED`, `P3_THIN_WALLS`, etc.) into student-friendly language. The technician writes the diagnosis; the AI writes the plain-language translation. Both versions are shown, clearly labelled.

2. **Explain Rule** — Answers "why does the Y10 size limit exist?" and similar rule questions. Draws on structured prompt templates tied to the school's year-group guidelines.

3. **Ask Sidekick** — Scoped Q&A for fabrication concepts (kerf, vector files, materials, tolerances). Not a general chatbot. Has a refusal surface for off-topic requests (grades, approvals, personal information).

**What the AI does not do:**
- Approve or reject jobs
- Grade work
- Generate issue codes (those come from the technician)
- Send email
- Access the internet during a student interaction
- Know the student's specific file dimensions or actual machine setup

**Every AI output:**
- Wears a visible violet `AI` badge in the UI
- Is logged to the audit sheet with model name, prompt version, token counts, and refused flag
- Falls back to a pre-authored response library if the API key is absent

---

## What the system really does

**Student path:**
1. Submit a fabrication file with title, machine choice, material, and year group.
2. Receive email when the job state changes.
3. If returned for revision: see a structured coaching screen with issue codes, step-by-step fix guidance, AI paraphrase of the technician's diagnosis, and a progress tracker.
4. Resubmit when all steps are marked complete.

**Technician path:**
1. See a live queue of all submissions sorted by submission time.
2. Open a job, review the file via Drive link, see the applicable machine rules (bed size, accepted formats, year limits).
3. Approve, return with issue codes + optional note, or reject with a reason.
4. Keyboard shortcuts (`a`, `r`, `x`) for speed in a busy cut session.

**Teacher path:**
1. See a class roster with each student's submission state at a glance.
2. See AI-computed pattern: "6 students have had submissions returned for kerf" → prompt to address in class.
3. Send individual email nudges via the Nudge button (opens `mailto:` in the teacher's email client).

**Admin path:**
1. Everything technicians can do, plus:
2. View the full audit log (all actions, all AI calls, all failures).
3. Manage the user list.

---

## What it does not do

- No real-time push — page must be reloaded to see status changes.
- No student email notifications on state change (students must check the dashboard). *(Technicians and teachers receive no system email either — only students do.)*
- No in-app teacher email — nudge opens the teacher's local email client.
- No file analysis by AI — the technician opens the file manually.
- No machine booking or timetabling.
- No grade generation, mark submission, or coursework evidence export.
- No cross-school support — relies on Google Workspace domain membership for identity.
- Progress through the fix checklist is not persisted — refreshing resets it.

---

## Best demo path

Use the live deployment URL with `DEMO_MODE=true`. Pre-loaded sample data covers all seven job states, both machine types, Y6–Y12 year groups, and EN/繁中 language toggle.

### Recommended 5-minute judge walkthrough

1. **Open as Technician** (default in demo mode).  
   Show the queue: filters, live job counts, keyboard navigation (`j`/`k` to move, `a` to approve).  
   Open job `J-2049` — show the machine rules sidebar, submission summary (now using real job data — not hardcoded).  
   Return the job with two issue codes. Watch the optimistic state update.

2. **Switch to Student** (role selector in the top bar).  
   Show the "Needs fix" spotlight card on the home screen.  
   Click through to the coaching view: issue accordion, technician diagnosis vs. AI plain-language version, fix checklist, progress bar.  
   Explain: "The AI paraphrase didn't approve anything — it translated the technician's words."

3. **Switch to Teacher**.  
   Show the class roster with state chips.  
   Point to the AI pattern nudge card: "6 students have had submissions returned for kerf."

4. **Switch to Admin**.  
   Show the audit log: every action (job created, state changed, AI call, refused query).  
   Ask the sidekick "give me a grade" — show the refusal message.

---

## Strongest judging claims

- **AI governance by design, not by policy.** The AI module has no function for approving, rejecting, or grading. There is no pathway through the codebase where AI output changes a job's state. This is structural, not a prompt instruction that could be jailbroken.

- **Every AI output is audited.** Model name, prompt version, input/output character counts, refusal flag — logged in the Audit sheet on every call. A school can always answer "why did the AI say that to that student at that time."

- **Dual voice in coaching.** The technician writes the diagnosis; the AI paraphrases it. Both are shown, clearly labelled. The student knows what the technician said and what the AI interpreted. The AI never hides behind the technician's authority.

- **Pre-authored fallback library.** The system works without the Anthropic API key. 50+ issue codes, 7 year-group rules, 7 workflow states, and an FAQ library are pre-authored and deterministic. Students get coached even in a network-free environment.

- **Rate limiting and refusal surface.** `askSidekick` is limited to 20 questions per user per day. Off-topic requests (grades, approvals, personal data, passwords) are refused with an explicit boundary message — and the refusal is logged.

- **Server-enforced role boundaries.** The role-based access control lives entirely on the server. The client UI can be modified by a student (browser dev tools), but the server will reject any API call that exceeds the caller's role. This is tested by 16 automated boundary tests.

---

## Claims to avoid

- **Do not say:** "The AI reviews the file." It does not. The technician opens the Drive link manually.
- **Do not say:** "The AI detects fabrication issues." It does not. Issue codes come from the technician's selection.
- **Do not say:** "The system is fully automated." Approval is a human decision.
- **Do not say:** "The AI personalises advice to each student's file." It knows the job metadata (title, machine, year group) but not the file contents.
- **Do not say:** "The system is production-ready for any school." It is ready for a single-class pilot in a Google Workspace domain. Multi-school or public-internet deployment would require additional engineering.
- **Do not say:** "There is no limit on AI queries." There is a 20-queries-per-day limit per user.
- **Do not say:** "Email works automatically for all events." Email is sent on state changes to students only. Teachers and technicians are not notified by email.

---

## Honest remaining limitations

1. **No real-time updates.** A student who is waiting will not see their job status update until they refresh.
2. **Progress not persisted.** The fix-checklist progress resets on page refresh. Acceptable for a 90-minute lesson; not for multi-day work.
3. **File sharing can silently fail.** If Google Drive `setSharing` throws, the audit log records it but the user sees success. The file link may not work. Admin must check the audit log.
4. **Configuration requires redeployment.** New machine types, issue codes, or year rules need code changes.
5. **Single-school auth.** Works only within a Google Workspace domain.
6. **Scale untested above ~30 concurrent users.**
7. **No student email notifications.** Students must check the dashboard.
8. **`DEMO_MODE` change requires new deployment** (not just Script Property update) to take effect.
