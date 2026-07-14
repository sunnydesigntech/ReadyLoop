# Judge Demo Script

**VSA DT Fabrication Dashboard — AIREA 2026 · Stream 1**

---

## 60-Second Demo Flow

> Use this when you have one minute at a booth or during a lightning pitch.

**Open the app at the live URL. The public demo view loads automatically.**

1. **(0–10 s)** Point to the demo banner: "This is competition showcase mode — it's running on live Google infrastructure with sample data, so nothing you click here changes anything real."

2. **(10–25 s)** Click **"Student"** in the role switcher. Show a job card in the "Needs Fix" column. "This is what a Year 10 student sees when their laser cutter file was returned. They get the specific issue codes — not just 'rejected'."

3. **(25–40 s)** Click the **Needs Fix** card → show the coaching drawer. Point to the issue explanation and the step-by-step fix guide. "The AI doesn't reject the file. It translates the technician's issue code into language the student can act on."

4. **(40–55 s)** Click **"Ask guidance"**. Type: *"What line thickness do I need for the laser cutter?"* Show the response. "That's a pre-authored answer — it works without any API key. In production it can also call a live model."

5. **(55–60 s)** "Every approval decision stays with the human technician. The AI explains. The teacher and technician decide."

---

## 3-Minute Demo Flow

> Use this for a panel presentation or walkthrough with judges.

### Act 1 — The Problem (0:00–0:45)

"Design Technology students submit files to a shared queue for laser cutting or 3D printing. Before this system, a rejected file got a one-line note: 'line weight too thin'. Students didn't know what that meant or how to fix it. Our question: can structured AI feedback make this a learning moment rather than a dead end?"

### Act 2 — The Student Experience (0:45–1:45)

- Switch to **Student** role. Show the job board — "this student only sees their own jobs."
- Open the **Needs Fix** card. Walk through: issue codes → AI-generated explanation → step-by-step fix guide → resubmit button.
- "The system turns one issue code into a revision coaching sequence. The student understands what failed and exactly what to change."
- Open **Ask guidance**. Ask a workshop question. Show the bilingual toggle (EN ↔ 中文). "We serve a multilingual cohort. Every response is available in both languages."

### Act 3 — The Technician Experience (1:45–2:30)

- Switch to **Technician** role. Show the full job queue across all students.
- Open a job in review. Show issue code selection, notes field, state transition buttons.
- "The technician sets the issue codes. The AI then explains those codes to the student in plain language. Human expertise in, student understanding out."
- "The technician approves, rejects, and schedules. Not the AI."

### Act 4 — Safety and Boundaries (2:30–3:00)

- Point to the demo badge. "In public mode, the server returns an empty job list. No student data is visible. All writes are blocked server-side — not just in the UI."
- "We also tested the auth boundaries with a unit test suite: 36 tests, 0 failures. Students cannot read each other's files. Anonymous visitors cannot escalate to admin."
- "This is a production system. It has processed real fabrication requests for real students at VSA."

---

## What to Click, in Order

| Step | Action | What to say |
|---|---|---|
| 1 | Open the live URL | "This is running on Google Apps Script — same infrastructure as Google Workspace for Education." |
| 2 | Show the demo banner | "Competition showcase mode — sample data, all writes blocked server-side." |
| 3 | Click Student role | "Students only see their own jobs. That's enforced on the server, not just in the UI." |
| 4 | Open a Needs Fix card | "This is what the student actually sees — not 'rejected', but a specific coaching sequence." |
| 5 | Show issue explanation | "The AI translated the technician's issue code into language a 14-year-old can act on." |
| 6 | Click Ask guidance | "Students can ask follow-up questions about machine rules, file prep, or workshop workflow." |
| 7 | Toggle to Chinese (中文) | "Every response is bilingual. We serve a predominantly Cantonese-speaking cohort." |
| 8 | Switch to Technician role | "Technicians see the full queue. They set the issue codes. They approve fabrication." |
| 9 | Open a review drawer | "Issue codes, notes, state transitions — all reviewer-only actions, all role-gated server-side." |
| 10 | Switch to Admin role | "Admin sees user management and the full audit log of every AI call and state change." |

---

## What to Say About the AI Boundary

> Use this exact language if a judge asks "what does the AI actually do?"

"The AI has three jobs: First, it explains issue codes to students — taking a technician's short code like 'LINE_TOO_THIN' and turning it into a step-by-step revision guide. Second, it answers scoped workshop questions — what line thickness, what materials, what file format. Third, it paraphrases reviewer notes into student-friendly language.

What the AI does *not* do: it never approves or rejects a job, it never sets a status, it never makes a fabrication decision. All of that stays with the human technician. If you ask it to approve something, it refuses."

---

## What to Say About Human Review

> Use this if a judge asks "why do you still need a human technician?"

"Three reasons. First, fabrication safety — a laser cutter job with wrong material specifications can cause real damage. That's a human call. Second, nuance — the same line weight might be fine for cardboard and wrong for acrylic. A technician knows the context. Third, accountability — in a school setting, every approval decision needs a named human responsible for it. The AI can explain rules at scale; it can't take responsibility for a 40-watt laser job."

---

## What to Say About Public Demo Safety

> Use this if a judge asks "what if I try to access student data from this URL?"

"In demo mode, the server returns an empty job list to all anonymous visitors — that check is on the server, not in JavaScript. The identity resolution explicitly rejects the 'effective user' API that Google provides for web apps, because that API returns the script owner's email to anonymous visitors, which would grant admin access to anyone with the link. We tested this boundary in our unit test suite."

---

## What to Say If Asked "Why Not Fully Automate This?"

"We asked that question early and deliberately chose not to. Three reasons:

First, trust. Students and parents need to know that a real technician reviewed their file before it went into the laser cutter. An AI stamp of approval doesn't carry the same accountability — and shouldn't in a school environment.

Second, edge cases. Our issue code library covers the 20 most common problems. The twentieth-most-common case still happens weekly. But fabrication jobs have long tails — unusual materials, custom jigs, structural concerns. A technician catches those. An AI trained on past approvals might not.

Third, learning design. The goal isn't to process jobs faster. It's to help students understand *why* their design didn't meet the spec, so they make better design decisions next time. Full automation would close that loop before the student learned anything."

---

## Backup: If the Live URL Is Unavailable

Open `Dashboard.html` directly in a browser. It runs entirely in-browser with the same UI and the same pre-authored AI response library. All role switching and coaching flows work identically. Explain: "This is the static prototype version — same codebase, runs without a server, used for local development and testing."
