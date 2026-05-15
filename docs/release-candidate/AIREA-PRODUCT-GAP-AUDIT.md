# ReadyLoop AIREA Product Gap Audit

Generated: 2026-05-14 18:45 HKT  
Scope: public-demo product and documentation audit against AIREA 2026 Stream 1 / Topic 6 judging criteria.  
Mode: `PUBLIC_DEMO` only. No deployment, live API, training, fine-tuning, embeddings, Gmail, Drive upload, private Drive fetch, production Sheet writes, UAT, or live-student use.

## Summary

ReadyLoop already aligns strongly with AIREA Stream 1 because it embeds GenAI-supported learning into an existing educational workflow, not a standalone chatbot. The highest-impact safe gap was not model training. It was evidence clarity and deterministic coverage: reviewers need to see the problem, the human-control boundary, and the exact DT learning value quickly, while the AI Coach must answer common DT questions reliably without falling back to generic fabrication wording.

This pass fixed safe, high-leverage gaps only:

- removed stale public README naming that weakened the ReadyLoop product story;
- added an AIREA judging evidence snapshot to the Overview surface;
- expanded Coach v2 automated eval coverage from 38 to 42 main prompts;
- added deterministic server/browser coverage for `kerf`, `tolerance`, `what is scale in CAD`, and `what should I check next time`;
- refreshed the automated Coach v2 eval report.
- added a source-of-truth origin/impact audit that separates repo-supported nearly 500 early submissions from owner-reported 1200+ wider workflow requests;
- added an AIREA Topic 6 pedagogy-integration mapping;
- updated product-visible copy so reviewers see the shift from request management to judgement formation.

## Criteria Audit

| AIREA criterion | What ReadyLoop already shows well | Under-communicated gap | Gap type | Safe fix | Fixed in this pass |
|---|---|---|---|---|---|
| Problem Identification and Relevance in Education | Repeated workshop errors are tied to IB DT concepts: vector/raster, open paths, material thickness, kerf, tolerance, STL, support/orientation, revision, and reflection. ReadyLoop also has a real workflow origin in a Google Forms / Google Workspace DT request process. | The Overview already told the story, but the judging evidence and origin count wording needed clearer separation between verified repo evidence and owner-reported growth. | High-impact polish | Add a compact Overview evidence snapshot, origin/impact audit, and safe count wording. | Yes |
| Feasibility and Functionality | Public demo runs in `PUBLIC_DEMO`, uses sample/session data, and has role views for student, teacher, technician, admin, and overview. | README still used stale public naming, and Topic 6 fit was implicit rather than explicit. | Demo-blocking if published unchanged | Rewrite public README naming to ReadyLoop only and add Topic 6 mapping. | Yes |
| Social Impact and Responsibility | The system states that AI supports explanation, learning, revision, and reflection while humans keep final decisions. | The boundary was present but not visible enough in the judging snapshot. | High-impact polish | Add Overview copy that explicitly says local AI Coach does not grade, approve, inspect hidden files, or replace staff. | Yes |
| Innovation and Creativity | ReadyLoop turns a fabrication submission workflow into Learn -> Check -> Submit -> Revise -> Reflect, using issue codes as teachable material. | Coach v2 coverage was strong, but AIREA prompt categories lacked a few exact eval prompts and the "from request form to learning loop" innovation needed sharper wording. | High-impact quality gate | Add automated eval prompts for exact kerf/tolerance/scale/next-time-check wording, fix deterministic routes, and add origin-to-pedagogy copy. | Yes |
| Scalability and Sustainability | The architecture is based on familiar school Workspace tools, with `SCHOOL_INTERNAL` gated behind school-owned resources and staff evidence. | The scale path needed to be stated without implying readiness for real students or treating owner-reported counts as verified repository metrics. | High-impact polish | Add Overview and docs copy: repo evidence records nearly 500 early submissions, owner reports 1200+ wider workflow requests, and real school use remains gated by school-owned evidence. | Yes |

## Deferred Gaps

| Gap | Reason deferred | Required future evidence |
|---|---|---|
| Real staff pilot impact | Stage 1 remains `NO-GO`; no school-owned setup evidence has returned. | Completed Stage 1 evidence form, staff UAT logs, technician/teacher/student-role feedback. |
| Technician time saved | No controlled staff pilot comparison data exists yet. | `FILE-ANALYSIS-VS-TECHNICIAN-DECISIONS.md` entries from real `RL-PILOT-*` staff submissions. |
| Optional LLM/RAG path | Training, embeddings, and live LLM calls are explicitly out of scope and not approved. | Reviewed corpus, guardrails, eval benchmark, school policy approval, and staff-only QA. |
| Live student readiness | Live students remain blocked. | Privacy, retention, email, Drive/access, support, rollback, and staff sign-off. |

## Audit Decision

AIREA Product Gap Audit Decision: READY_FOR_HUMAN_REVIEW

This decision means the public demo and supporting reports are ready for human product review. It does not mean deployment approval, school pilot approval, UAT approval, or live-student approval.
