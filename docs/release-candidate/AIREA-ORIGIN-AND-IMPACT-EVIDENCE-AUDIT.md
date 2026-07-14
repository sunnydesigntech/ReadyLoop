# ReadyLoop AIREA Origin And Impact Evidence Audit

Generated: 2026-05-14 HKT  
Scope: evidence audit for ReadyLoop's real workflow origin, request-count wording, and AIREA Topic 6 public-demo positioning.  
Mode: repository and source review only. No private Google Sheets, Drive files, student records, or school-owned resources were inspected.

## Summary

ReadyLoop's origin story is supported in the repository as a real DT fabrication request/dashboard workflow built with Google Apps Script and Google Workspace. The repository currently supports the earlier baseline that the original dashboard handled nearly/more than 500 laser cutting and 3D printing submissions within its early two-month period.

The `1200+` request count was not found as repository evidence during this audit. It is therefore treated as an owner-provided wider-workflow update, not as a verified public-demo metric.

## Where The Real Workflow Origin Is Currently Stated

| Location | Evidence found | Visibility |
|---|---|---|
| `README.md` | Real workflow origin section describes the original DT fabrication dashboard and Google Workspace stack. | Public docs |
| `lib/App.jsx` Overview | Public-demo Overview describes ReadyLoop as growing from a real DT request workflow and adds the learning loop before submission. | Product-visible |
| `appsscript/app_jsx.html` | Synced Apps Script fragment mirrors the Overview after sync. | Generated deployable fragment |
| `lib/Admin.jsx` | Admin copy describes ReadyLoop as a Google Workspace layer over a real DT workflow. | Product-visible |
| `docs/release-candidate/AIREA-PRODUCT-GAP-AUDIT.md` | Mentions existing educational workflow and Google Workspace feasibility. | Release-candidate docs |
| `docs/release-candidate/AIREA-IMPACT-AND-RESPONSIBILITY-COPY-REVIEW.md` | Mentions the real DT fabrication workflow origin and impact visibility. | Release-candidate docs |

## Where Request Counts Are Currently Stated

| Count / wording | Repository support | Notes |
|---|---|---|
| nearly 500 submissions | Supported in `README.md` before this pass. | Framed as early two-month dashboard evidence. |
| more than 500 submissions / 500+ submissions | Present in Overview, Ask Coach deterministic answers, generated Apps Script, and tests before this pass. | Used as public-demo evidence of real workflow origin. |
| 1200+ requests | Not found in repository or source search before this pass. | Owner-provided wider-workflow claim; not directly verified from repository artifacts. |

## 1200+ Verification Result

The repository did not contain direct evidence for `1200+` at the start of this pass. No private Google Sheet, Drive folder, request log, or school-owned data source was inspected.

Safe classification:

| Claim | Classification | Safe wording |
|---|---|---|
| early dashboard submissions | Repository-supported | "Repo evidence records nearly 500 early laser cutting and 3D printing submissions in the first two months." |
| wider workflow 1200+ requests | Owner-provided | "The owner reports the wider DT request workflow has since handled 1200+ fabrication requests." |

## Recommended Safe Wording

Use this wording in public docs and product copy:

> ReadyLoop grew from a real Google Forms and Google Workspace DT fabrication request workflow. Repo evidence records nearly 500 early laser cutting and 3D printing submissions in the first two months, and the owner reports that the wider DT request workflow has since handled 1200+ fabrication requests.

Use this shorter UI wording where space is tight:

> Nearly 500 early submissions are recorded in repo evidence; the owner reports 1200+ wider workflow requests.

Do not write:

- "ReadyLoop public demo processed 1200+ live submissions."
- "1200+ student records are verified in this repository."
- "1200+ requests prove measured student learning gains."
- "1200+ requests prove technician time saved."

## Product Visibility

| Claim | Current visibility after this pass |
|---|---|
| Real workflow origin | Product-visible in Overview and docs-visible in README/release-candidate reports. |
| Google Forms / Google Workspace foundation | Product-visible in Overview and docs-visible in README. |
| Nearly 500 early submissions | Product-visible as repo-supported early evidence. |
| Owner-reported 1200+ wider requests | Product-visible with explicit owner-report wording. |
| Live student impact | Not claimed. |
| Measured technician time saved | Not claimed. |
| School pilot readiness | Still `NO-GO`; not claimed. |

## Private Data Risk

No private request rows, student names, student emails, Google Sheet IDs, Apps Script IDs, Drive IDs, OAuth files, `.clasp.json`, credentials, or tokens were added to repository documentation.

The safe pattern is:

- cite aggregated counts only;
- distinguish repository-supported evidence from owner-reported evidence;
- keep raw request data outside the public repository;
- keep real school-owned resource identifiers out of docs.

## Audit Decision

AIREA Origin And Impact Evidence Decision: READY_FOR_HUMAN_REVIEW

The origin and request-count wording is safe for human review because it separates verified repository evidence from owner-reported wider workflow history and does not expose private data.
