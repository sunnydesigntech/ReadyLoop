# Submission Form Answers: MakeReady

## Entry Title

MakeReady: Learn Before You Submit

## Expected Stream

Stream 1: Use of GenAI Tools

## Project Description

MakeReady: Learn Before You Submit is a GenAI-supported learning and revision layer inside DT Learning Studio, our school’s Design Technology fabrication platform. It builds on an existing DT dashboard that has already supported nearly 500 laser cutting and 3D printing submissions. The original system helped students submit work and helped the workshop manage fabrication requests. MakeReady adds the missing learning layer.

Instead of treating submission as a form and feedback as a rejection, MakeReady turns the workflow into a guided learning loop: learn, check, submit, revise, reflect. Students explore DT concepts, run pre-submit checks, receive issue-linked explanations, retry short question cards, and reflect on what they improved. AI is used as a bounded coach that explains misconceptions, links errors to curriculum concepts, and suggests one next step. Teachers and technicians remain responsible for review, safety, grading, approval, and production decisions.

The public demo uses sample data only and shows no real student information. The system demonstrates how GenAI can be embedded responsibly inside an existing educational workflow rather than presented as a standalone chatbot.

## Problem Identification and Relevance in Education

In DT fabrication, students often learn too late. A file is submitted, the workshop finds a problem, and the student receives feedback after time has already been lost. Common issues such as open paths, wrong line colours, unconverted text, kerf, tolerance, non-manifold STL files, and unsupported 3D print geometry are not just technical mistakes. They reveal gaps in concept understanding.

The existing DT dashboard solved an operational problem by making fabrication requests easier to manage. However, it did not fully solve the learning problem: students still needed help understanding why a file failed and how to avoid repeating the mistake. Confident students could ask for help, but quieter students often waited until feedback arrived.

MakeReady addresses this educational gap by moving learning earlier in the process. Students receive short explanations, concept checks, and retry prompts before and during submission. Returned work becomes a revision loop rather than a punishment. Teachers gain clearer insight into repeated misconceptions, while technicians can keep review decisions human-controlled and still give clearer feedback.

This is relevant because DT combines design thinking, technical communication, CAD/CAM, material knowledge, and safe fabrication. Students need to build judgement, not only complete uploads.

## Feasibility and Functionality

MakeReady is feasible because it is built on a real school workflow, not a hypothetical platform. The existing DT fabrication dashboard has already handled nearly 500 submissions across laser cutting and 3D printing. MakeReady extends that operational foundation with student learning features: concept cards, pre-submit checks, issue codes, AI-supported explanations, revision clinic flows, progress signals, and reflection prompts.

The prototype is already deployed as a public Apps Script web app with sample data. Students can navigate a learning-first Home page, run a pre-submit check, open a guided submission flow, review returned work, explore concepts, ask the bounded coach, and reflect on next steps. Teacher, technician, admin, and overview views demonstrate the wider school ecosystem.

The AI layer is intentionally bounded. It provides prepared and context-aware explanations, misconception feedback, support drafting, and next-step guidance. It does not approve, reject, grade, or make fabrication decisions. This makes the system realistic for school use because the human workflow remains intact.

The implementation also includes demo-mode safety, role views, regression tests, privacy-aware public rendering, and a stable live deployment. This shows that the concept can function inside a real educational environment.

## Innovation and Creativity

The innovation is not simply adding a chatbot to a school system. MakeReady changes the meaning of submission. It turns an operational workflow into a learning framework where every check, returned issue, and reflection can become a concept-learning moment.

The system uses GenAI as a bounded coach embedded at the point of need. A student does not have to open a blank chatbot and know what to ask. Instead, the platform prompts them with short, relevant actions: learn one concept, inspect one issue, answer one question, retry, and apply the idea to the next file. If a student gets an answer wrong, the system explains the likely misconception, connects it to a DT term, gives a short refresher, and invites a retry.

This approach is creative because it uses real workshop feedback as teaching material. Repeated fabrication issues become curriculum-linked learning cards. Technical rules become understandable concepts. Revision becomes low-pressure practice rather than a sign of failure.

MakeReady also supports multiple stakeholders. Students learn before failure, teachers see learning patterns, technicians keep human review control, and admins can present a privacy-safe evidence story. The result is a practical GenAI integration that improves learning without pretending AI can replace professional judgement.

## Scalability and Sustainability

MakeReady is scalable because the core pattern can be reused across DT topics and other practical subjects: identify a recurring issue, link it to a concept, provide a short explanation, ask a quick check question, support retry, and capture reflection. The same structure can support laser cutting, 3D printing, CAD/CAM, technical drawing, material testing, and future fabrication processes.

The system is sustainable because it builds on an existing workflow rather than requiring a completely new platform. Schools can adapt the concept library, issue codes, machine rules, and teacher-authored prompts to fit their context. The AI layer remains bounded, which reduces operational and ethical risk.

The approach also supports teacher and technician workload. Common explanations can be handled consistently by the coach, while humans focus on higher-value support, safety, feedback, and judgement. Over time, learning signals from revision loops can help teachers plan reteaching and help workshops identify where students need clearer preparation.

Future development could include deeper file analysis, additional curriculum packs, stronger analytics for teachers, and integration with school learning systems. However, the current prototype already demonstrates a realistic path from operational dashboard to scalable GenAI-supported learning framework.

## Social Impact and Responsibility

MakeReady aims to make DT learning more equitable and less stressful. Students who are unsure, quiet, or afraid of making mistakes can receive the same first explanation and retry opportunity as more confident students. The system normalises revision by showing that mistakes are part of the design and fabrication process.

The responsible AI boundary is central. AI supports learning, explanation, retry, support drafting, and reflection. It does not grade students, approve jobs, reject work, schedule machines, replace teachers, or replace technicians. Human judgement remains final for assessment, safety, workshop review, and production.

The public demo uses sample data only and shows no real student information. In a production context, role-based access, audit logs, school account permissions, data retention rules, and staff review would remain essential.

The social value is that MakeReady helps students build confidence and technical judgement before failure. It also helps teachers and technicians communicate feedback more clearly. By embedding GenAI inside a real school workflow, the project shows a practical and ethical model for using AI in education: not as an authority, but as a scaffold for learning.
