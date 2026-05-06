# ReadyLoop Demo Script

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Deployment note: use the unchanged public URL for the demo; confirm the current Apps Script version in Apps Script before recording or handoff.  
Test baseline: 352 passed, 0 failed  
Project: ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication  
Slogan: 準備好，先好交  

## 30-Second Pitch

ReadyLoop is an AI-supported IB Design Technology learning layer built around real fabrication submission practice. Instead of treating laser cutting and 3D printing submission as a final upload step, it turns the process into a learning loop: Learn, Check, Submit, Revise, Reflect.

Students learn key DT concepts before machine time is used. Teachers see misconception patterns. Technicians keep human control of safety and production decisions. Admins can see the Google Workspace safeguards. AI supports explanation, preparation, revision, and reflection, but humans keep review, grading, approval, rejection, safety, and fabrication decisions.

The public demo uses sample/demo data only. It does not write real student records, upload real Drive files, or send real emails.

## 3-Minute Walkthrough

### 0:00-0:25 — Overview
- Open the public URL.
- Point to the ReadyLoop title, Chinese slogan, and Learn · Check · Submit · Revise · Reflect loop.
- Say: "This is Stream 1: practical GenAI use inside an existing IB Design Technology workflow."
- Mention the real origin: an existing school DT fabrication dashboard with nearly 500 laser cutting and 3D printing submissions within two months.

### 0:25-0:55 — Student Study Studio
- Click Student learning loop or Student.
- Open Study Studio.
- Show quick lessons and Learn by mistake cards.
- Say: "The student starts with short concept learning, not a long instruction manual."
- Ask Coach prompt to use: "What should I learn next?"

### 0:55-1:25 — Ask Coach
- Open Ask Coach.
- Ask: "Teach me the DT foundations I should know before a fabrication submission."
- Highlight that the answer covers CAD/CAM, vector/raster, line colour, open paths, dimensions, material thickness, kerf/tolerance, STL/manifold, support/orientation, and checking before upload.
- Say: "The coach teaches concepts and next steps. It does not claim to inspect the real file fully."

### 1:25-1:50 — Pre-Submit Check
- Go to Pre-Submit Check.
- Show one likely issue or explanation.
- Use prompt if needed: "Can AI fully check my file?"
- Say: "ReadyLoop helps students prepare better evidence before submitting, but it keeps the final workshop decision with staff."

### 1:50-2:15 — Demo Submission Receipt
- Go to Submit or Submissions.
- Show an `RL-DEMO` receipt if a demo submission exists.
- Point out file reference, design intention, machine/material, and demo/test data mode.
- Say: "The public demo stores session demo records only. No production record, no real Drive upload, and no real email is sent."

### 2:15-2:35 — Revision and Reflection
- Open Revision Clinic or Reflect.
- Show how issue codes become concept learning and reflection.
- Say: "Returned work becomes a guided revision point, not just a failure message."

### 2:35-2:50 — Teacher and Technician
- Switch to Teacher.
- Show misconception signals, reteach planning, or a nudge.
- Switch to Technician.
- Show queue/review language and issue-code wording support.
- Say: "AI can draft explanations, but teachers and technicians make the decisions."

### 2:50-3:00 — Admin Safeguards / Closing
- Switch to Admin or Overview.
- Show public-demo boundary, Google Workspace architecture, and safeguards.
- Closing line: "ReadyLoop demonstrates how GenAI can be embedded responsibly into a real school workflow: learning support first, human decisions always."

## Responsible AI Explanation

Use this wording if asked:

ReadyLoop uses AI as a bounded learning coach. It explains DT concepts, suggests preparation checks, helps students revise, and supports reflection. It does not grade students, approve or reject submissions, schedule fabrication, fabricate work, replace teachers, or replace technicians. Human staff remain responsible for learning judgement, safety, approval, rejection, and production decisions.

## Public Demo Boundary

- Public demo data is sample/demo data only.
- Public demo submissions use browser/session demo records by default.
- Public demo does not write real student records.
- Public demo uses file references only and does not upload real Drive files.
- Public demo does not send real email.
- Optional demo/test Sheet persistence must be explicitly configured and separated from production data.

## School Prototype Next Steps

Before school-internal use:

- Configure an approved school Sheet and submissions tab.
- Configure an approved Drive folder or file-link policy.
- Provision student, teacher, technician, and admin roles.
- Confirm audit logging and retention policy.
- Decide email policy and test-recipient settings.
- Run staff UAT with sample submissions before live student rollout.
- Keep public demo and school-internal mode separated.

## Exact Prompts For Recording

- "Teach me the DT foundations I should know before a fabrication submission."
- "What should I learn next?"
- "Can AI fully check my file?"
- "What should I revise first?"
- "Does AI grade?"
- "Does public demo save real student records?"
- "What is the difference between PUBLIC_DEMO and SCHOOL_INTERNAL?"
