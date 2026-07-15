<div align="center">

# ReadyLoop

## AI-Supported DT Learning Before Fabrication

### 準備好，先好交

**Learn · Check · Submit · Revise · Reflect**

[![AIREA 2026](https://img.shields.io/badge/AIREA_2026-Stream_1-7C5CFF?style=for-the-badge)](#competition-framing)
[![IB Design Technology](https://img.shields.io/badge/IB_Design_Technology-Fabrication_Learning-00A0C6?style=for-the-badge)](#why-this-matters)
[![Responsible AI](https://img.shields.io/badge/Responsible_AI-Human_Led-2EAD7A?style=for-the-badge)](#responsible-ai-boundaries)
[![Google Apps Script](https://img.shields.io/badge/Google_Apps_Script-Deployed-F4B400?style=for-the-badge)](#system-architecture)

**Public demo:**
https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

**Mode boundary:** `PUBLIC_DEMO` is sample/session-only. `SCHOOL_INTERNAL` is disabled by default and requires a separate school-owned setup, staff evidence, policy review, and sign-off before real students.

</div>

---

## Latest Release — v0.3.0 (15 July 2026)

ReadyLoop v0.3.0 is the presentation-ready public-demo release. It brings the complete Student, Teacher, Technician, Admin, Overview, and AI Coach experiences into one coherent visual system and publishes the tested build as **Google Apps Script version 229**.

### Release highlights

| Area | Latest improvement |
| --- | --- |
| Student experience | Refined the full Learn → Check → Submit → Revise → Reflect journey, interactive concept coaching, readiness checks, project previews, progress, and reflections. |
| Teacher experience | Completed Class Pulse, Teaching Studio, Submission Signals, Reteach Library, Reflection Evidence, and Concepts with functional, demo-safe actions. |
| Technician experience | Improved queue readability, project-specific submission previews, issue selection, audit history, and guarded human review actions. |
| Admin experience | Clarified the authorized school IT/external administrator boundary, deployment health, governance, identity/access, audit, and responsible-AI safeguards. |
| Overview | Rebuilt the visitor and judge-facing story around ReadyLoop's origin, role views, features, learning loop, evidence, and human decision boundaries. |
| AI Coach | Expanded role-aware, context-aware deterministic guidance while retaining explicit refusal boundaries for grading, approval, rejection, hidden-file inspection, and production decisions. |
| Visual system | Replaced generic and mismatched artwork with contextual fabrication illustrations for dimension proof, line-colour rules, text-to-curves, support/orientation, and project previews. |
| Quality | **517 automated checks pass with 0 failures.** The generated Apps Script asset bundle and source repository are synchronized. |

For complete technical and scope notes, see [CHANGELOG.md](CHANGELOG.md) and the [v0.3.0 release notes](docs/releases/v0.3.0.md).

---

## Project In One Sentence

**ReadyLoop is a GenAI-supported IB Design Technology learning layer inside DT Learning Studio that helps students understand fabrication concepts before they submit laser cutting or 3D printing work.**

It turns a normal school fabrication request into a guided learning loop:

```mermaid
flowchart LR
  A["Learn<br/>DT concept cards"] --> B["Check<br/>pre-submit issues"]
  B --> C["Submit<br/>guided upload"]
  C --> D["Revise<br/>issue codes and coaching"]
  D --> E["Reflect<br/>next check for future work"]
  E --> A
```

---

## Competition Framing

| Item | Detail |
| --- | --- |
| Project title | **ReadyLoop: AI-Supported DT Learning Before Fabrication** |
| Repository / system name | **ReadyLoop** |
| Platform name | **DT Learning Studio** |
| Competition | **AIREA 2026** |
| Stream | **Stream 1: Use of GenAI Tools** |
| Chosen topic | **Topic 6: Effective Integration of Generative AI Tools in Pedagogies** |
| School context | **Victoria Shanghai Academy, IB Design Technology** |
| Existing dashboard origin | https://bit.ly/dtjobs |
| Live demo data | **Sample/demo data only** |

ReadyLoop is not mainly a chatbot. It is a practical GenAI learning layer embedded into an existing Design Technology fabrication workflow.

---

## Why This Matters

Students often submit fabrication files that look correct on screen but are not machine-ready.

Common problems include:

| Fabrication area | What students often miss |
| --- | --- |
| Laser cutting | open paths, wrong line colour, duplicate lines, unconverted text, raster images instead of vector paths |
| 3D printing | non-manifold STL geometry, wrong scale, thin walls, poor orientation, missing supports |
| Material logic | kerf, tolerance, material thickness, tab-and-slot fit |
| Design communication | CAD vs CAM, orthographic views, isometric views, dimensions, technical communication |

In the original workflow, students might only learn these issues after a teacher or technician returns the job. ReadyLoop moves the learning moment earlier, while still keeping human review central.

---

## Real Workflow Origin

ReadyLoop grew from a real DT fabrication request workflow. The first version helped collect and manage workshop jobs; ReadyLoop adds the missing learning layer before submission.

The original DT fabrication dashboard was built quickly using **Google Forms + Google Apps Script + Google Workspace**:

| Tool | Role in the system |
| --- | --- |
| Google Forms | original request intake |
| Google Apps Script | web app, routing, server logic, deployment |
| Google Sheets | job data, audit records, users, workflow state |
| Google Drive | student file references and upload storage |
| Gmail | workflow notifications |

Within two months, the original dashboard supported **nearly 500 laser cutting and 3D printing submissions**. The project owner reports that the wider DT request workflow has since handled **1200+ fabrication requests**. This public repository does not include private request rows or student data to verify the 1200+ total directly.

ReadyLoop extends that working operational base into a learning-first system: students learn concepts, check common risks, submit clearer evidence, revise from technician feedback, and reflect on improvement.

---

## How The Whole System Works

### 1. Learn

Students start with short IB DT concept cards instead of a long instruction document.

Examples:

| Concept | Student-friendly purpose |
| --- | --- |
| CAD vs CAM | understand the difference between design and machine preparation |
| Vector vs raster | know why laser cutters need editable paths |
| Kerf and tolerance | predict whether parts will actually fit |
| STL and manifold geometry | understand what makes a 3D model printable |
| Orthographic vs isometric | communicate shape and dimensions clearly |

### 2. Check

The Pre-Submit Check helps students catch likely fabrication issues before uploading.

It shows:

| Check area | Example guidance |
| --- | --- |
| Laser cut vectors | check closed paths, line colour, line weight, duplicate lines, text outlines |
| 3D print readiness | check STL/3MF, scale, wall thickness, manifold geometry, supports, orientation |
| Material fit | check real material thickness, kerf allowance, slot width, tab size |

### 3. Submit

Students use a guided upload flow rather than a plain form.

The form asks for:

| Field | Why it matters |
| --- | --- |
| machine | laser cutting and 3D printing have different rules |
| material | thickness, fit, heat, and production time depend on material |
| brief | helps reviewers understand design intent |
| file reference | connects learning to real fabrication work |

### 4. Revise

If work is returned, the Revision Clinic turns issue codes into learning.

Example:

| Issue code | Learning link |
| --- | --- |
| `LC_OPEN_PATHS` | closed vector paths |
| `LC_TEXT_NOT_CONVERTED` | text to outlines/curves |
| `LC_LINE_COLOUR_MISMATCH` | machine-readable line colour |
| `P3_NON_MANIFOLD` | watertight 3D geometry |
| `P3_SUPPORT_ORIENTATION` | overhangs, supports, and print orientation |

### 5. Reflect

Students write a short next-step reflection so the learning transfers to the next fabrication task.

The aim is not just to fix one file. The aim is to improve DT judgement.

---

## Role Views

ReadyLoop is designed as a full school workflow, not a single student page.

| Role | What the role sees | What the role can do |
| --- | --- | --- |
| Student | learning studio, pre-submit check, guided upload, revision clinic, concepts, progress, reflection, help | learn concepts, check work, ask coach, submit, revise, reflect |
| Teacher | class pulse, Teaching Studio planner, submission signals, reteach library, reflection evidence | identify misconceptions, plan mini-lessons, nudge students, use feedback as teaching evidence |
| Technician | workshop queue, job detail, issue picker, human review actions | approve, queue, send back, reject, attach issue codes, write student-friendly feedback |
| Admin | system safeguards, ops/storage, users/roles, machines, audit log, AI safeguards | monitor demo safety, role access, audit evidence, privacy wording, system readiness |
| Visitor / judge | Overview landing page | understand the project story, AI boundary, live demo pathways, and school workflow |

---

## AI Coach

The Ask Coach panel is a bounded learning guide, not an autonomous assessor.

It can answer:

| Category | Example question |
| --- | --- |
| DT foundations | "Teach me the DT foundations I should know before a fabrication submission." |
| Laser cutting | "Why do red lines matter?" |
| 3D printing | "What does manifold mean?" |
| CAD/CAM | "What is the difference between CAD and CAM?" |
| Revision | "Why was my file returned?" |
| Reflection | "How do I turn this feedback into a next step?" |
| Teacher support | "Draft a 5-minute mini-lesson for CAM foundations." |
| Technician support | "Draft student-friendly feedback for open paths." |
| Admin/judge | "Does AI grade students?" |

The AI answers are supported by structured curriculum-linked content and deterministic fallback guards in both the frontend and Apps Script backend.

---

## Responsible AI Boundaries

ReadyLoop uses AI to support learning, explanation, retry, and reflection.

It does **not**:

| AI must not do | Human responsible party |
| --- | --- |
| grade students | teachers |
| approve fabrication jobs | technicians |
| reject student files | technicians |
| schedule machine production | technicians / workshop process |
| fabricate work | humans and machines under supervision |
| replace teachers or technicians | school staff |
| expose real student information in public demo | admin governance |

The public demo uses sample/demo data only.

---

## System Architecture

```mermaid
flowchart TB
  subgraph Client["Client UI"]
    O["Overview"]
    S["Student Studio"]
    T["Teacher Studio"]
    W["Technician Queue"]
    A["Admin Safeguards"]
    C["Ask Coach"]
  end

  subgraph AppsScript["Google Apps Script Backend"]
    Code["Code.gs router"]
    Jobs["Jobs.gs workflow"]
    Auth["Auth.gs role boundary"]
    Audit["Audit.gs audit log"]
    AI["AI.gs deterministic AI guard"]
    Mail["Mail.gs notifications"]
  end

  subgraph Workspace["Google Workspace"]
    Sheets["Google Sheets<br/>Jobs, Users, Audit"]
    Drive["Google Drive<br/>file references"]
    Gmail["Gmail<br/>notifications"]
  end

  O --> Code
  S --> Code
  T --> Code
  W --> Code
  A --> Code
  C --> AI
  Code --> Jobs
  Code --> Auth
  Jobs --> Sheets
  Audit --> Sheets
  Jobs --> Drive
  Mail --> Gmail
```

---

## What Makes It Different

| Difference | Why it matters |
| --- | --- |
| Built on a real workflow | The project extends an existing DT dashboard instead of inventing a disconnected demo. |
| Feedback becomes teaching material | Issue codes become concept cards, mini-lessons, revision prompts, and reflections. |
| AI is embedded, not centralised | Students meet AI at learning moments, not as a separate chatbot destination. |
| Human-led decisions | Teachers and technicians remain responsible for judgement, safety, approval, rejection, and grading. |
| Scalable pattern | The same Learn -> Check -> Submit -> Revise -> Reflect model can extend to other practical subjects. |

---

## Repository Map

| Path | Purpose |
| --- | --- |
| `Dashboard.html` | standalone browser prototype shell |
| `lib/` | React source for app shell, student, teacher, technician, admin, AI, data, and UI primitives |
| `appsscript/` | generated Apps Script deployable project |
| `assets/` | student-facing and concept visual assets |
| `prompts/` | versioned AI prompt specifications |
| `tests/` | Node-based regression tests |
| `scripts/sync-to-appsscript.mjs` | syncs frontend source into Apps Script HTML fragments |
| `docs/release-candidate/` | current AIREA readiness, safety, pilot, QA, and review artifacts |
| `docs/release-candidate/AIREA-PRODUCT-READINESS-REPORT.md` | current product-readiness source of truth |
| `docs/release-candidate/AIREA-TOPIC6-PEDAGOGY-INTEGRATION-MAPPING.md` | Topic 6 pedagogy-integration mapping |
| `docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md` | deterministic Coach v2 evaluation summary |
| `docs/release-candidate/PILOT-STAGE-1-READINESS-REPORT.md` | school-owned staff-pilot gate status |

---

## AIREA Review Support

Current review support lives in `docs/release-candidate/`. Those files separate product-readiness evidence, AI Coach QA, public-demo journey QA, origin evidence, and staff-pilot blockers.

| File | Use |
| --- | --- |
| `AIREA-PRODUCT-READINESS-REPORT.md` | final product/demo readiness summary for human review |
| `AIREA-PRODUCT-GAP-AUDIT.md` | criterion-by-criterion AIREA product gap audit |
| `AIREA-IMPACT-AND-RESPONSIBILITY-COPY-REVIEW.md` | responsibility, human-control, and impact-copy review |
| `AIREA-ORIGIN-AND-IMPACT-EVIDENCE-AUDIT.md` | real workflow origin and request-count wording audit |
| `AIREA-TOPIC6-PEDAGOGY-INTEGRATION-MAPPING.md` | why ReadyLoop fits Topic 6 |
| `AI-COACH-V2-HUMAN-REVIEW-PACKET.md` | DT teacher / technician / curriculum review packet |

Older presentation-support files, if present in a local working copy, should be treated as historical drafting aids. The release-candidate docs above are the current source of truth for AIREA Stage 2 readiness.

---

## Quick Start For Developers

```bash
npm install
npm test
```

Local static preview:

```bash
npx serve .
# open Dashboard.html from the served directory
```

Sync frontend source into Apps Script fragments:

```bash
npm run sync
```

Push to Apps Script:

```bash
npm run push
```

---

## Apps Script Deployment

The live public Apps Script deployment is:

https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Apps Script editor project:

The Apps Script editor project ID is intentionally not published in this public README. Maintainers should connect their own local `.clasp.json` or request access through the school Google Workspace account.

Required school-owned script properties for a future internal deployment:

| Property | Purpose |
| --- | --- |
| `SHEET_ID_JOBS` | spreadsheet containing Jobs, Users, Audit |
| `DRIVE_FOLDER_ID` | Drive folder for uploaded/reference files |
| `DEMO_MODE` | public-demo write guard |

Live AI provider keys are not used in the current `PUBLIC_DEMO`. The active Coach v2 layer is deterministic/local. Any future live provider integration requires separate policy, privacy, safety, and school approval.

---

## Testing

The regression suite checks:

| Area | Coverage |
| --- | --- |
| student flow | learning loop, deterministic AI Coach demo, quick checks, CTAs |
| teacher role | Teaching Studio planner, class pulse, reteach actions |
| technician role | human-controlled review, guarded send-back/reject, issue picker |
| admin role | privacy masking, safeguards, audit/ops surfaces |
| AI content | DT foundations, fabrication concepts, role-specific and judge prompts |
| deployment safety | Apps Script fragment sync, prompt guard parity |
| responsive layout | top bar, role shell, right rail, laptop breakpoints |

Latest reported validation:

```txt
517 passed, 0 failed for the v0.3.0 presentation-ready source and generated Apps Script bundle.
Public demo deployed as Google Apps Script version 229.
```

---

## Current Status

ReadyLoop is competition-demo ready.

| Area | Status |
| --- | --- |
| Student learning loop | ready |
| Teacher Teaching Studio | ready |
| Technician review studio | ready |
| Admin safeguards | ready |
| Overview visitor page | ready |
| Ask Coach content | ready with bounded known answers |
| Public demo | deployed with sample/demo data as Apps Script version 229 |
| Tests | 517 passing, 0 failing |

---

## Final Message

ReadyLoop helps IB Design Technology students become more fabrication-ready before machine time starts.

It does not try to make AI the judge.
It uses AI to make learning clearer, earlier, calmer, and more accessible.

**準備好，先好交.**
