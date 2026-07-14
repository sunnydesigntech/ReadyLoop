# ReadyLoop AIREA Topic 6 Pedagogy Integration Mapping

Generated: 2026-05-14 HKT  
Chosen topic: Topic 6, Effective Integration of Generative AI Tools in Pedagogies.  
Scope: public-demo and release-candidate mapping only. No live LLM/API calls, embeddings, training, fine-tuning, UAT, or live-student use.

## 1. Topic 6 Fit

Topic 6 asks for frameworks, models, and standards for integrating generative AI tools into existing learning tools, teaching methods, curricula, and online learning platforms.

ReadyLoop fits this topic because it does not present AI as a standalone chatbot. It embeds bounded AI guidance into an existing Design Technology fabrication workflow:

- students learn DT concepts before submitting;
- students check likely fabrication risks before upload;
- returned issue codes become teachable moments;
- revision and reflection are part of the learning loop;
- teachers and technicians keep final judgement.

## 2. Existing Workflow Foundation

ReadyLoop grew from a real DT fabrication request workflow based on Google Forms, Google Apps Script, Google Sheets, Google Drive, and Gmail.

Repository evidence records nearly 500 early laser cutting and 3D printing submissions within the first two months of the original dashboard. The owner reports that the wider DT request workflow has since handled 1200+ fabrication requests. The public repository does not include private request rows or student data to verify the 1200+ total directly.

## 3. Pedagogical Integration Points

| Learning point | ReadyLoop integration |
|---|---|
| Learning tools | Concept cards, Study Studio, Pre-Submit Check, Revision Clinic, reflection prompts, and Ask Coach. |
| Teaching methods | Repeated workshop errors become mini-lessons, misconception prompts, issue-code explanations, and revision coaching. |
| DT curriculum concepts | CAD/CAM, vector/raster, kerf, tolerance, material thickness, STL/3MF, manifold geometry, supports, orientation, design criteria, prototyping, evaluation, and iteration. |
| Online learning platform | Google Apps Script web app with role-specific student, teacher, technician, admin, and overview surfaces. |
| Workshop submission workflow | Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect keeps the learning moment attached to real fabrication preparation. |
| Feedback loop | Technician issue codes and teacher trend views are used as formative learning signals, not grades. |

## 4. GenAI / AI Coach Role

The current public demo uses AI Coach v2 as a deterministic local concept layer. It answers common DT and fabrication questions, explains why an issue matters, suggests one safe next action, and refuses authority requests.

Implemented:

- deterministic local answers for basic DT, design process, fabrication, revision, reflection, and safety-boundary prompts;
- browser and Apps Script server mirror coverage;
- refusal of grading, approval, hidden Drive inspection, production safety, technician replacement, and review-bypass requests;
- no live LLM/API calls;
- no embeddings;
- no model training or fine-tuning.

Future-only:

- reviewed corpus bridge from Agent Lab;
- RAG composer integration;
- structured answer contract;
- optional LLM assistance after policy approval;
- fine-tuning only after reviewed dataset, red-team examples, evaluation gates, and safety approval.

## 5. Human Oversight Model

ReadyLoop's core standard is:

> AI explains and guides. Teachers and technicians still decide.

Human oversight remains in place for:

- grading;
- fabrication approval;
- rejection/send-back decisions;
- production safety;
- machine scheduling;
- hidden/private file inspection;
- school deployment and policy approval;
- live student rollout.

## 6. Scalability Through Google Workspace

ReadyLoop's deployment path is intentionally feasible for schools because it builds on familiar Google Workspace patterns:

- Apps Script web app for the UI/backend;
- Sheets for job, user, and audit records in a school-owned setup;
- Drive references or managed folders according to school policy;
- Gmail disabled for first staff UAT and only enabled after policy approval;
- Script Properties for environment configuration.

`PUBLIC_DEMO` remains sample/session-only. `SCHOOL_INTERNAL` is config-ready only and requires a separate school-owned Apps Script project, school-owned resources, preflight, dry-run rehearsal, staff UAT, privacy review, retention policy, support plan, rollback plan, and staff sign-off.

## 7. Boundaries And Non-Claims

ReadyLoop does not claim:

- live student readiness;
- school pilot completion;
- measured student learning gains;
- measured technician time saved;
- live LLM integration;
- trained or fine-tuned model deployment;
- AI grading;
- AI approval;
- AI production safety decisions;
- hidden Drive file inspection;
- replacement of teachers or technicians.

## 8. Evidence Currently Available

| Evidence area | Current status |
|---|---|
| Real workflow origin | Supported by repository docs and public-demo copy. |
| Early request volume | Repository-supported wording: nearly/more than 500 early submissions. |
| 1200+ wider workflow volume | Owner-reported only; not directly verified in repository artifacts. |
| Public demo safety | Source and release-candidate checks preserve `PUBLIC_DEMO` sample/session behavior. |
| AI Coach v2 local layer | Automated tests cover DT concept answers and unsafe-request refusals. |
| Agent Lab | Future responsible-AI evidence only; not a live trained model. |
| Staff pilot | Stage 1 remains `NO-GO` until school-owned evidence is returned. |

## 9. Future Evidence Needed

Before stronger impact claims or wider promotion:

- completed school-owned Stage 1 evidence return form;
- staff UAT logs with real controlled sample-user evidence;
- technician comparison entries for `RL-PILOT-*` submissions;
- teacher formative interpretation feedback;
- student-role usability feedback;
- privacy, retention, email, Drive/access, support, rollback, and staff sign-off;
- reviewed corpus and red-team evals before optional LLM/RAG/fine-tuning work.

## Mapping Decision

AIREA Topic 6 Pedagogy Integration Mapping Decision: READY_FOR_HUMAN_REVIEW

ReadyLoop is aligned with Topic 6 as a bounded AI-supported learning layer integrated into an existing DT workflow and Google Workspace learning platform. This mapping does not authorize deployment, UAT, live students, live LLM/API use, model training, or fine-tuning.
