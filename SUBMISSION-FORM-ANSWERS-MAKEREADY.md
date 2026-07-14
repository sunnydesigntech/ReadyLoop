# Submission Form Answers: MakeReady

## 1. Participant Information

### 1.1 Participant Type

Individual

### 1.2 Team Name

N/A

### 1.3 Nation or Region

Hong Kong SAR

### 1.4 Details of Individual/Team Members

Title: [insert title]

First/Given Name: [insert first name]

Last/Family Name: [insert family name]

Middle Name: N/A

Organisation/Faculty: Victoria Shanghai Academy

Email: [insert email]

Phone Number: [insert phone number]

Team Leader: Yes

## 2. Entry Information

### 2.1 Entry Title

MakeReady: Learn Before You Submit

### 2.2 Expected Stream

Stream 1: Use of GenAI Tools

### 2.3 Project Description

MakeReady: Learn Before You Submit is a GenAI-supported IB Design Technology learning and revision platform built on an existing school fabrication submission dashboard. The original DT dashboard was developed in two days using Google Apps Script and Google Workspace tools, including Google Sheets, Google Drive, and Gmail. Within two months, it supported more than 500 laser cutting and 3D printing submissions, allowing students to submit requests, monitor job progress, and receive email notifications. MakeReady extends this real workflow by turning submission into a guided learning process.

Many students submit fabrication files without fully understanding how machines interpret digital designs. A file may look correct on screen but still fail because of open paths, wrong line colours, duplicate lines, unconverted text, poor tolerance planning, unsuitable material thickness, or non-manifold STL geometry. MakeReady helps students understand these issues before or after submission through short interactive cards, pre-submit checks, concept explanations, revision prompts, and AI-supported feedback.

The key innovation is that every submission becomes a learning opportunity. Students can learn a concept, check their file, answer short IB Design Technology concept questions, receive misconception-based feedback, review a related concept, retry, submit, and reflect on what they improved. This creates a low-pressure learning loop: learn, check, submit, revise, reflect.

The AI coach supports explanation, feedback, revision, and reflection, but does not grade students, approve jobs, reject files, fabricate work, or replace teachers and technicians. Human review remains central to learning, safety, and production decisions. The public demo uses sample data only and does not show real student information.

### 2.4 File Upload

Presentation deck: `MakeReady_Learn_Before_You_Submit.pdf`

## 3. Project Details

### 3.1 Problem Identification and Relevance in Education

This project was inspired by a real problem in IB Design Technology fabrication learning. Students often submit laser cutting or 3D printing files without fully understanding how machines interpret digital designs. A file can look correct on screen but still fail in production because of open paths, raster images instead of vector geometry, wrong line colours, duplicate lines, unconverted text, incorrect tolerances, unsuitable material thickness, poor support orientation, or non-manifold 3D geometry.

The existing DT Department dashboard already helps students submit fabrication requests, track job stages, and receive email notifications. However, submission alone does not always lead to understanding. Students may only realise what went wrong after a teacher or technician returns the job. This can make mistakes feel like failure rather than a normal part of design learning.

The hypothesis behind MakeReady is that students learn more effectively when feedback is immediate, contextual, visual, and connected to the action they are taking. Instead of front-loading long instructions, the system embeds short learning moments inside the submission journey. Students answer quick IB Design Technology concept questions, receive AI-supported explanations, review key DT concepts, and retry before submitting or resubmitting.

This is educationally relevant because it connects GenAI to an authentic school workflow and supports IB Design Technology skills such as prototyping, modelling, testing, iterative improvement, design-for-manufacture, and evaluation. It also makes workshop knowledge more accessible to students who may be less confident asking for help. Teachers and technicians benefit because common misconceptions become visible and reusable as teaching content.

The project therefore addresses a real classroom and workshop problem: how to help students learn from fabrication mistakes before they waste time, material, machine capacity, or confidence.

### 3.2a Feasibility and Functionality

MakeReady is feasible because it builds on an existing DT fabrication dashboard rather than requiring a completely new school system. The original dashboard was developed in two days using Google Apps Script and Google Workspace tools, including Google Sheets for job data, Google Drive for file links, and Gmail for notifications. Within two months, it supported more than 500 laser cutting and 3D printing submissions. This shows that the foundation is practical, low-cost, fast to deploy, and suitable for a school environment.

MakeReady adds an IB Design Technology learning layer to this established workflow. The prototype is implemented as a web-based platform using Google Apps Script and structured sample data. It includes student, teacher, technician, admin, and overview views. The student view includes a learning studio, pre-submit check, guided submission flow, revision clinic, concept library, progress page, reflection area, help page, and Ask Coach panel.

The core functions are interactive revision cards, pre-submit file checks, AI-supported explanations, concept refreshers, misconception feedback, quick concept-check questions, guided retry, submission tracking, technician feedback, and reflection prompts. The AI layer is bounded through pre-authored IB Design Technology-aligned content, structured concept libraries, issue codes, and fallback responses. This makes the demo reliable and reduces the risk of inappropriate or hallucinated feedback.

A positive user experience is supported through short cards, visual issue previews, simple next-step buttons, and low-pressure language. Effectiveness can be evaluated using pre-submit checks completed, repeated issue reduction, revision loops completed, concept-check attempts, reflection quality, and teacher/technician feedback workload.

### 3.2b Technical Implementation and Performance

Not applicable. This entry is submitted under Stream 1: Use of GenAI Tools.

### 3.3 Innovation and Creativity

MakeReady is innovative because it changes the meaning of “submission”. In many school platforms, submission is the final administrative step: students upload work, wait for feedback, and respond only if something goes wrong. MakeReady turns submission into a formative learning journey for IB Design Technology.

The system uses GenAI-supported cards to help students learn before they submit. For example, if a laser cutting file may contain open paths, the platform explains that a laser cutter follows closed vector paths and may not cut correctly when a loop has a gap. If a student confuses CAD and CAM, the AI coach explains that CAD is used to create the design, while CAM prepares machine instructions. If a 3D print file has non-manifold geometry, the system explains why a printable model must be watertight.

The creative idea is the learning loop: answer, feedback, concept refresher, retry, submit, reflect. Mistakes become learning material instead of punishment. This supports IB Design Technology learning because students are encouraged to iterate, test, evaluate, and improve their work through evidence-based reflection.

The project also uses real workflow patterns as teaching content. Common issue codes from fabrication review become reusable concept cards, revision prompts, and teacher insights. This means the learning content is authentic, not abstract.

The AI is designed as a bounded learning coach. It explains, suggests, and prompts reflection, but it does not grade, approve, reject, fabricate, or replace human judgement. This makes the innovation both creative and responsible. It demonstrates how GenAI can be integrated into pedagogy, formative assessment, and school workflow in a practical way.

### 3.4 Scalability and Sustainability

MakeReady is scalable because it is designed as a learning layer that can be added to an existing school platform. The original DT dashboard was built quickly using Google Apps Script and Google Workspace tools already available in many schools, such as Google Sheets, Google Drive, and Gmail. Since it supported more than 500 submissions within two months and continues to operate as part of the DT workflow, it shows that this type of system can be deployed rapidly, maintained at low cost, and adapted to real school needs.

The new MakeReady version follows the same practical model. It runs under the same Google Workspace environment and builds on the same workflow foundation, but extends it with guided learning, pre-submit checking, AI-supported explanations, revision prompts, and reflection. The project has already gone through more than 120 deployment iterations, showing that the system can be updated quickly in response to user needs, interface issues, and changing educational requirements.

The learning-loop model is reusable: students attempt a task, receive AI-supported feedback, review a concept, retry, submit, and reflect. It can be extended to more IB Design Technology topics, such as electronics, mechanisms, product design, materials, sustainability, modelling, testing, and evaluation. In the longer term, the same framework could also support other subjects involving project work, coursework, practical tasks, or iterative feedback.

Its role-based structure also makes it sustainable. Students, teachers, technicians, and administrators each have a different view, allowing the same platform to support learning, feedback, workflow management, and oversight. With AI support, new content, questions, explanations, and learning pathways can be added over time, making MakeReady adaptable to fast-changing school needs and potentially expandable into a wider all-in-one learning platform.

### 3.5 Social Impact and Responsibility

MakeReady supports equity, confidence, and responsible AI use in IB Design Technology education. In a workshop environment, confident students may ask teachers or technicians for help, while quieter students may avoid asking questions and repeat the same mistakes. MakeReady gives every student access to clear, patient, and consistent explanations.

The system helps students understand feedback in plain language. Instead of only seeing that a file was returned or needs fixing, students learn why the issue matters, which DT concept is involved, and what they can try next. This supports learners with different confidence levels, language backgrounds, and processing speeds.

The project also reduces pressure. Mistakes are presented as part of the design process, not as failure. Students can revise, retry, and reflect before or after submitting. This supports a growth mindset and encourages students to build stronger DT judgement.

Responsible AI is central to the design. The AI coach does not grade students, approve jobs, reject files, replace teachers, or replace technicians. It supports explanation, revision, and reflection only. Teachers and technicians remain responsible for final review, safety, and fabrication decisions.

Privacy is also protected. The public competition demo uses sample/demo data only and does not show real student information. In a live school setting, access should remain role-based and limited to appropriate users.

The social impact can be measured through reduced repeated submission errors, increased pre-submit checks, improved student confidence, completed revision loops, reflection quality, and teacher/technician feedback. The broader goal is to show how GenAI can be used ethically and practically inside a real educational ecosystem to support more inclusive and effective learning.

## Short Project Introduction

MakeReady: Learn Before You Submit is a GenAI-supported IB Design Technology learning platform built on an existing school fabrication submission dashboard. It helps students prepare laser cutting and 3D printing work more thoughtfully by turning submission into a learning journey. Students can check their files, answer short DT concept questions, receive AI-supported explanations, revise mistakes, and reflect on what they learned. The AI coach supports learning and feedback, but teachers and technicians remain responsible for final decisions. The public demo uses sample data only.

## Very Short Pitch

MakeReady helps IB Design Technology students learn before they submit. It turns laser cutting and 3D printing requests into guided learning moments using pre-submit checks, revision cards, AI-supported explanations, and reflection. The AI supports students, but humans make the final decisions.
