# ReadyLoop File Analysis Vs Technician Decisions

Updated: 2026-05-04 HKT  
Scope: controlled staff pilot evidence with sample users and `RL-PILOT-*` rows only

## Purpose

This log compares ReadyLoop file-analysis warnings against technician decisions during the school-owned staff pilot.

The goal is to prove which existing checks save technician review time before adding advanced parser work. Do not build binary STL, DXF, PDF, slicer, geometry, or Drive-content retrieval features for this gate.

## How To Use This Log

1. Use only `RL-PILOT-*` submissions.
2. Record every warning shown to the student or technician.
3. Record the technician decision after manual review.
4. Categorize the comparison as matched, missed, over-warned, unsupported, or unclear.
5. Decide whether the check should be kept, improved, removed, or deferred to future parser work.
6. Use technician feedback to prioritize real workflow hardening, not feature expansion.

## Warning Source Definitions

Use these exact source labels:

- `checklist`: student-entered or self-declared pre-submit checklist signal.
- `metadata/reference`: filename, extension, URL, process, material, thickness, dimensions, or design-intention signal.
- `SVG content`: safe SVG text/sample content analysis.
- `ASCII STL partial`: bounded ASCII STL metadata/facet-count analysis.
- `technician-confirmed`: issue confirmed by human review.

## Match Categories

| Category | Meaning |
| --- | --- |
| matched | ReadyLoop warning aligned with technician-confirmed issue |
| missed | Technician found an issue ReadyLoop did not warn about |
| over-warned | ReadyLoop warned, but technician found no actionable issue |
| unsupported | ReadyLoop correctly stated the check was not supported |
| unclear | Evidence was insufficient or staff disagreed |

## Decision Log

| Submission ID | File/process type | ReadyLoop warning | Warning source | Technician decision | Match category | Technician note | Student impact | Saved review time? | Keep/improve/remove | Parser need, if any | Owner | Follow-up status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `RL-PILOT-` | laser / SVG |  | checklist / metadata/reference / SVG content / technician-confirmed |  | matched / missed / over-warned / unsupported / unclear |  |  | yes / no / unsure | keep / improve / remove / defer | none / binary STL / DXF / PDF / slicer / Drive retrieval / other |  |  |
| `RL-PILOT-` | 3D print / STL |  | checklist / metadata/reference / ASCII STL partial / technician-confirmed |  | matched / missed / over-warned / unsupported / unclear |  |  | yes / no / unsure | keep / improve / remove / defer | none / binary STL / DXF / PDF / slicer / Drive retrieval / other |  |  |
| `RL-PILOT-` | unknown/reference |  | checklist / metadata/reference / technician-confirmed |  | matched / missed / over-warned / unsupported / unclear |  |  | yes / no / unsure | keep / improve / remove / defer | none / binary STL / DXF / PDF / slicer / Drive retrieval / other |  |  |

## Per-Submission Review Template

### Submission

- Submission ID:
- Student sample account:
- Technician sample account:
- File/process type:
- Material/thickness/dimensions supplied:
- File reference type:
- Analysis mode shown:
- Date/time reviewed:

### ReadyLoop Signals

| Warning | Source | Evidence shown | Confidence | Student explanation useful? | Technician summary useful? |
| --- | --- | --- | --- | --- | --- |
|  | checklist |  |  | yes / no / unsure | yes / no / unsure |
|  | metadata/reference |  |  | yes / no / unsure | yes / no / unsure |
|  | SVG content |  |  | yes / no / unsure | yes / no / unsure |
|  | ASCII STL partial |  |  | yes / no / unsure | yes / no / unsure |

### Technician Decision

- Final human decision:
- Issue codes selected:
- Note sent to student:
- Manual checks performed:
- Decision confidence:
- Audit row/event reference:

### Comparison

- Match category:
- Why:
- Student impact:
- Did this save technician review time:
- Should the check be kept, improved, removed, or deferred:
- Parser need, if any:
- Owner:
- Follow-up status:

## Aggregated Pilot Summary

| Metric | Count | Notes |
| --- | ---: | --- |
| Total `RL-PILOT-*` submissions compared |  |  |
| Matched warnings |  |  |
| Missed technician issues |  |  |
| Over-warnings |  |  |
| Correctly unsupported checks |  |  |
| Unclear comparisons |  |  |
| Checks that saved review time |  |  |
| Checks to keep |  |  |
| Checks to improve |  |  |
| Checks to remove |  |  |
| Future parser candidates |  |  |

## Improvement Triage

| Finding | Evidence | Impact | Recommendation | Decision |
| --- | --- | --- | --- | --- |
| Repeated matched warning |  | Students fixed before or during review | Keep and clarify wording if needed |  |
| Repeated missed issue |  | Technician repeatedly finds issue manually | Improve existing check or consider future parser |  |
| Repeated over-warning |  | Technician spends time dismissing warning | Reduce confidence, clarify as possible, or remove |  |
| Unsupported but important |  | Staff need this check often | Defer to policy-approved parser/service evaluation |  |

## Rules For Parser Decisions

Parser work remains future work unless pilot evidence shows a repeated, high-value review gap.

Before proposing a parser, record:

- repeated missed or unsupported issue pattern;
- number of affected `RL-PILOT-*` samples;
- technician time lost;
- student learning impact;
- privacy and Drive-access implication;
- whether technician final review remains required;
- policy owner for file access.

If evidence is weak, keep the existing bounded wording and prioritize school-mode persistence, audit clarity, and staff workflow hardening.
