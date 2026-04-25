# MakeReady: Full Project Pitch

## Core Identity

Project title: MakeReady: Learn Before You Submit

Platform name: DT Learning Studio

Competition framing: AIREA 2026 · Stream 1 · Use of GenAI Tools

Live demo: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Existing dashboard origin: https://bit.ly/dtjobs

## One-Sentence Pitch

MakeReady turns DT fabrication submission into a GenAI-supported learning loop, helping students learn, check, submit, revise, and reflect before workshop feedback becomes stressful or wasteful.

## 30-Second Pitch

MakeReady: Learn Before You Submit is a GenAI-supported IB Design Technology learning and revision layer built on Victoria Shanghai Academy’s existing DT fabrication dashboard. The original dashboard was developed in two days using Google Apps Script and Google Workspace tools, and within two months it supported more than 500 laser cutting and 3D printing submissions. Instead of treating submission as a form, MakeReady turns it into a learning journey. Students check files, answer short DT questions, receive AI-supported explanations, revise mistakes, and reflect on what they improved. The AI coach supports learning, but it does not grade, approve, reject, fabricate, or replace teachers and technicians. Human review remains final.

## 60-Second Pitch

In Design & Technology, students often submit laser cutting or 3D printing files before they fully understand how the machine will read them. A file can look correct on screen but fail because of open paths, wrong line colours, duplicate lines, unconverted text, poor tolerances, unsuitable material thickness, or non-manifold STL geometry.

MakeReady solves this by adding a GenAI-supported learning layer to an existing DT fabrication dashboard. The original dashboard already helped students submit jobs and helped the workshop manage more than 500 fabrication requests in two months. MakeReady now turns that workflow into a learning loop: learn, check, submit, revise, reflect.

Students receive short concept cards, pre-submit checks, misconception feedback, revision prompts, and reflection support. Teachers see learning patterns. Technicians keep human control of review and production decisions. The AI coach explains concepts and suggests next steps, but does not grade, approve, reject, fabricate, or replace staff. The public demo uses sample data only.

## 3-Minute Presentation Script

### 0:00-0:20 Opening

This project is called MakeReady: Learn Before You Submit. It is part of DT Learning Studio and is submitted for AIREA 2026 Stream 1: Use of GenAI Tools. The idea is simple: students should learn while they prepare, submit, revise, and reflect, not only after something fails.

### 0:20-0:50 Real Dashboard Origin

Our DT department already had a real fabrication dashboard at bit.ly/dtjobs. It was developed in two days with Google Apps Script, Google Sheets, Google Drive, and Gmail. It helped students submit laser cutting and 3D printing requests, monitor job progress, and receive email notifications. Within two months, it supported more than 500 fabrication submissions. That proved the workflow was real, useful, and worth improving. But it also revealed a learning gap.

### 0:50-1:20 The Problem

Many fabrication problems are not just technical errors. They are concept misunderstandings. Students may confuse vector and raster, forget laser line colour rules, leave open paths, ignore kerf, or export non-manifold STL files. In a traditional submission workflow, students often learn only after the job is returned. That can waste time, material, machine capacity, and student confidence.

### 1:20-2:00 MakeReady Solution

MakeReady turns submission into a learning loop: learn, check, submit, revise, reflect. Students begin with one calm next step. They can explore concept cards, run a pre-submit check, answer quick questions, receive misconception-based feedback, retry, and then submit with more confidence. If work is returned, Revision Clinic guides them through one issue at a time: understand the problem, fix the cause, ask for help, retry, reflect, and resubmit.

### 2:00-2:30 Responsible AI

The AI coach is deliberately bounded. It explains DT concepts, helps students understand likely misconceptions, suggests one next action, supports revision, and helps turn reflection into a future check. It does not grade students, approve jobs, reject files, replace teachers, or replace technicians. Teachers and technicians remain responsible for learning judgement, safety, review, approval, rejection, and production decisions.

### 2:30-3:00 Impact and Closing

MakeReady makes DT learning more equitable and less stressful. Quiet students get the same first explanation as confident students. Teachers see common misconceptions to reteach. Technicians receive better-prepared submissions. The wider message is that GenAI can be useful when it is embedded responsibly inside a real educational workflow. MakeReady helps students learn before they submit.

## What Problem MakeReady Solves

Students often treat fabrication submission as a final upload step. They may focus on whether the drawing looks right instead of whether the file is machine-ready. This matters because laser cutters and 3D printers do not read intention. They read geometry, paths, colours, scales, material settings, and printable structures.

Typical student problems include:

- Laser files that use raster images instead of vector cut paths.
- Open paths that do not form complete cut shapes.
- Duplicate lines that can cause repeated cutting or burning.
- Text that remains as a font instead of converted outlines.
- Wrong line colours or line weights.
- Slots and tabs designed without kerf, tolerance, or real material thickness.
- STL files with non-manifold geometry.
- 3D models with thin walls, unsupported overhangs, wrong scale, or poor orientation.

MakeReady turns those recurring issues into teachable moments.

## How The System Works

### 1. Learn

Students start with short, student-friendly concept cards. The goal is not to read a long manual. The goal is to understand one idea at a time, such as vector vs raster, CAD vs CAM, kerf, tolerance, material thickness, STL manifold geometry, support orientation, or technical drawing.

### 2. Check

Before uploading, students run a pre-submit check for laser cutting or 3D printing. The system shows likely issues, explains why they matter, links each issue to a DT concept, and offers a quick retry or Ask Coach prompt.

### 3. Submit

Students enter the guided submission flow with more confidence. The submission path still supports real workshop workflow, but it is framed as part of learning rather than only as a form.

### 4. Revise

If work is returned, Revision Clinic focuses on one issue at a time. The student sees what went wrong, why it matters, how to fix it, and what to check before resubmitting. The tone is low-pressure: returned work is a revision point, not failure.

### 5. Reflect

Students write short reflections about what they understood, what they changed, and what they will check next time. This helps move learning from a single correction into better future judgement.

## The AI Coach

The AI coach is not an autonomous assessor. It is a bounded learning coach.

It can:

- Explain DT terms in plain language.
- Diagnose likely misconceptions.
- Connect file issues to concepts.
- Give a short concept refresher.
- Suggest one next check.
- Help students retry a question.
- Help students draft a support question.
- Help students turn reflection into a next action.

It cannot:

- Grade students.
- Approve jobs.
- Reject files.
- Decide machine safety.
- Replace teachers.
- Replace technicians.
- Claim that it has fully inspected a file unless the workflow actually supports that check.

## Student Experience

The student view is designed to feel like a calm learning studio, not an admin dashboard. Students see a clear path: Learn, Check, Submit, Revise, Reflect. They can start with Home, move to Study Studio, run Pre-Submit Check, use Guided Submission, fix returned work in Revision Clinic, review Concepts, track Progress, Reflect, and ask for Help.

The core learning loop is:

Question -> wrong answer -> misconception feedback -> concept refresher -> retry -> reinforcement -> next step.

This makes mistakes useful. The system does not simply say “incorrect”. It explains what the student may be confusing, why the concept matters, how the machine or workflow reads the file, and what to try next.

## Teacher Experience

Teachers can see class learning signals and common misconceptions. The goal is not to generate grades. The goal is to reveal teaching priorities: which concepts students are struggling with, which mistakes repeat, and which students may need encouragement or follow-up.

Teachers keep instructional judgement. The AI can summarise patterns and suggest reteaching priorities, but it does not make assessment decisions.

## Technician Experience

Technicians keep control of fabrication review. The queue, job details, issue selection, notes, approve/send-back/reject actions, and machine status remain human-controlled.

MakeReady helps technicians because common issues are linked to student-friendly explanations. Instead of every returned job feeling like a private correction, repeated issues can become reusable learning content.

## Admin and Overview Experience

The Overview page is the competition visitor landing page. It explains the project idea, the existing dashboard origin, the 500+ submission context, the learning loop, the role views, and the responsible AI boundaries.

The Admin view shows system, role, audit, machine, and operations context in a demo-safe way. The public demo uses sample data only and does not show real student information.

## DT Concepts Covered

MakeReady currently focuses on fabrication concepts that commonly cause student submission problems:

- CAD vs CAM.
- Vector vs raster.
- Open paths and closed paths.
- Line colour and line weight.
- Duplicate lines.
- Text converted to outlines or curves.
- Kerf.
- Tolerance.
- Material thickness.
- Tab and slot fit.
- STL export.
- Manifold and watertight geometry.
- Wall thickness.
- Supports.
- Orientation.
- Overhangs.
- Infill.
- Scale.
- Orthographic drawing.
- Isometric drawing.
- Exploded views.
- Dimensions and technical communication.
- Iteration, testing, and evaluation.

## Why It Fits AIREA Stream 1

MakeReady fits Stream 1 because it uses GenAI tools inside an existing educational workflow. The project is not mainly a chatbot. It is a GenAI-supported learning and revision framework embedded into a real DT submission platform.

It improves:

- Student engagement through interaction.
- Formative feedback through immediate explanation.
- Equity through consistent support.
- Practical learning through authentic workshop issues.
- Teacher insight through learning signals.
- Technician workflow through clearer issue communication.

It stays responsible because humans keep final decisions.

## Responsible AI And Data Privacy

MakeReady uses AI as support, not authority. The system is explicit that AI does not grade, approve, reject, or replace teachers and technicians. The public demo uses sample/demo data only. No real student information is shown.

In a live school setting, the system should continue using role-based access, staff oversight, audit logs, privacy-safe displays, and teacher-reviewed learning content.

## Impact

MakeReady can be evaluated through:

- Number of pre-submit checks completed.
- Reduction in repeated file errors.
- Revision loops completed.
- Concept quiz attempts.
- Reflection quality.
- Student confidence.
- Teacher feedback.
- Technician workload and repeated explanation patterns.
- Reduced material waste and unnecessary machine time.

The social impact is strongest for students who are less confident asking for help. The system gives them clear first-step guidance without embarrassment.

## Demo Click Path

1. Open the live URL and start on Overview.
2. Show the project story, Stream 1 framing, 500+ submission origin, and sample-data disclaimer.
3. Click Student learning loop.
4. On Student Home, show the Learn, Check, Submit, Revise, Reflect path.
5. Open Ask Coach and ask: “Is AI grading students?”
6. Go to Pre-Submit Check.
7. Select a likely issue and click Show me why or Teach me the term.
8. Open a coached retry or quick check.
9. Go to Revision Clinic and show one returned issue.
10. Switch to Teacher and show learning signals.
11. Switch to Technician and show human-controlled review.
12. Switch to Admin and show demo-safe system oversight.
13. Return to Overview.

## Judge Questions And Suggested Answers

### What is this project?

MakeReady is a GenAI-supported learning and revision layer inside DT Learning Studio. It turns fabrication submission into a guided learning loop so students can learn before they submit and revise more confidently after feedback.

### How is it different from a chatbot?

It is not a blank chatbot. The AI is embedded into the workflow through concept cards, pre-submit checks, issue codes, revision prompts, and reflection. Students receive support at the point of need.

### Does AI grade students?

No. AI supports explanation, retry, and reflection. Teachers remain responsible for learning judgement and grading.

### Does AI approve or reject fabrication jobs?

No. Technicians and teachers remain responsible for review, safety, approval, rejection, and production decisions.

### Does the demo use real student data?

No. The public demo uses sample data only and does not show real student information.

### What makes it scalable?

The model is reusable: issue -> concept -> explanation -> retry -> submit -> reflect. Schools can add new concept cards, issue codes, question banks, and workflow rules.

### What is the evidence that this is based on a real workflow?

It builds on an existing DT fabrication dashboard that was developed in two days with Google Workspace tools and supported more than 500 laser cutting and 3D printing submissions within two months.

### What is the educational value?

It moves learning earlier, makes feedback immediate and contextual, normalises revision, and helps students build DT judgement rather than only complete uploads.

## What Not To Claim

Do not claim that MakeReady fully analyses every uploaded file automatically.

Do not claim that AI detects all fabrication problems.

Do not claim that AI grades, approves, rejects, schedules, fabricates, or replaces staff.

Do not claim that public demo data is real student data.

Do not present it as a standalone chatbot product. The key idea is GenAI embedded inside a real educational workflow.

## Closing Line

MakeReady helps students learn before they submit, revise without fear, and build stronger DT judgement while keeping human teachers and technicians at the centre of the workflow.
