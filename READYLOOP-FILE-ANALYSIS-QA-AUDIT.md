# ReadyLoop File Analysis QA Audit

Updated: 2026-05-01 HKT

## QA Focus

This pass verified that Ask Coach can explain file-analysis and pre-submit findings without overclaiming.

## Student Questions Covered

- What did the analysis find?
- Is my file ready?
- Can I submit now?
- Why is this issue important?
- What does this mean?
- How do I fix it?
- What should I check first?
- Why is raster image a problem?
- Why is text not converted a problem?
- Why does it say possible open path?
- Why can't it check manifold geometry?

## Technician Questions Covered

- Which detected issue should I review first?
- Turn this analysis into a send-back note.
- Which issue code should I use?
- What still needs manual checking?
- Does this analysis approve the file?

## Teacher/Admin Questions Covered

- What misconceptions are appearing from file analysis?
- Which concept should I reteach from these issue codes?
- Are file-analysis results grades?
- What file analysis is enabled?
- What does SVG heuristic mean?
- What can ReadyLoop detect automatically?
- What can it not detect?
- Can ReadyLoop inspect Drive files in public demo?

## @170 Ask Coach QA Addendum

The exhaustive Ask Coach question-bank pass added regression coverage for file-analysis-adjacent prompts that commonly appear as vague questions:

- What did analysis inspect?
- What did it not inspect?
- Does this analysis approve the file?
- What still needs manual checking?
- How do I explain an inaccessible Drive link?
- What if material is unavailable?
- Can ReadyLoop inspect Drive files in public demo?

These answers must distinguish actual content analysis from metadata/reference checks, describe unsupported/manual checks, and state that technician review remains required.

## QA Result

- Metadata/reference checks are labelled as metadata/reference checks.
- SVG content analysis works only with supplied safe SVG text or sample content.
- STL analysis remains bounded to ASCII metadata/facet checks and explicit not-verified warnings.
- Public demo does not fetch private Drive contents.
- Technician review remains required.
- Live @170 targeted QA confirmed the deployed bundle answers file-analysis limit prompts without dead fallback or approval language.

## Remaining Limitations

- No hidden/private Drive fetch in `PUBLIC_DEMO`.
- No true binary STL geometry repair or manifold proof.
- No dimensions/support/orientation certification.
- No automatic approval or rejection.
## Whole-System Refinement Note - 2026-05-01

- The Student Submit file-analysis panel now highlights a single “Best next action” so students know what to do after a metadata/reference or content-analysis result.
- Unsupported checks are labelled as “Manual checks still needed” to avoid implying ReadyLoop completed hidden Drive inspection, manifold validation, machine setup verification, or technician approval.
- Technician detail can map the first bounded analysis issue into an editable send-back issue/note draft, but the technician still chooses and sends any action manually.
- PUBLIC_DEMO still does not fetch private Drive contents, upload real files, write production Sheets, or send Gmail.

## Visual-System Refinement Note - 2026-05-02

- File-analysis visuals remain text-first and bounded.
- Detected issues, possible SVG heuristic issues, unsupported/manual checks, and not-inspected content remain visually and semantically separated.
- The Admin file-analysis capability panel still states that metadata/reference checks are enabled, safe SVG content analysis requires supplied text/sample content, STL checks are limited, and private Drive content fetch is disabled in PUBLIC_DEMO.
- Technician review remains required; visuals must not imply automated approval, rejection, grading, scheduling, fabrication, or full hidden file inspection.

## End-to-End Product QA Note - 2026-05-02

- Student, Technician, Teacher, and Admin surfaces now have final QA evidence that the same file-analysis result is explained consistently.
- Metadata/reference checks remain labelled as metadata/reference checks.
- Safe SVG analysis remains available only when SVG text/sample content is supplied.
- STL analysis remains bounded to ASCII metadata/facet count and not-verified manual checks.
- No unsupported STL/manifold/dimension/orientation check is presented as a detected issue.
- PUBLIC_DEMO still does not fetch private Drive contents or imply hidden file inspection from a link.
