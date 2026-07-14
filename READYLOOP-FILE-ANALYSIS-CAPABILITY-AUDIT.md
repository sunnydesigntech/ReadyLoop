# ReadyLoop File Analysis Capability Audit

## Purpose

This tranche adds the first real, bounded file-analysis layer to ReadyLoop. It does not make AI the final reviewer. It separates:

- `CHECKLIST_GUIDANCE`: learning and self-check prompts only.
- `METADATA_OR_REFERENCE_CHECK`: filename, extension, process, material, dimensions, design intention, and Drive-link metadata checks only.
- `CONTENT_ANALYSIS`: actual parsing of supported content that the app already has, such as pasted/sample SVG text or ASCII STL text.

## Capability Status

| Capability | Status | Notes |
|---|---:|---|
| Metadata/reference check | READY_PUBLIC_DEMO | Runs safely from form values and file references. Does not fetch Drive content. |
| Google Drive ID extraction | READY_PUBLIC_DEMO | Extracts ID from common Drive URL patterns for metadata only. |
| SVG content analysis | PARTIAL | Runs on pasted/sample SVG text. Detects raster image tags, editable text, possible open paths, duplicate path data, stroke-colour concerns, and missing scale metadata. |
| STL content analysis | PARTIAL | Supports ASCII STL facet counting and honest limitation warnings. Does not verify manifold geometry, dimensions, supports, orientation, or wall thickness. |
| Public Drive content fetch | INTENTIONALLY_NOT_AUTOMATED | Disabled in PUBLIC_DEMO to avoid private-file access. |
| Binary STL analysis | MISSING | Requires a dedicated parser and approval before rollout. |
| DXF/PDF geometry parsing | MISSING | Currently metadata/reference only. |
| Technician final review | READY | Analysis results are shown as evidence only; humans still decide. |
| Teacher aggregation | PARTIAL | Shows analysis source and issue-code trends as formative signals, not grades. |
| Admin capability visibility | READY | Admin explains enabled checks, public-demo limits, and human boundary. |

## Safety Boundary

ReadyLoop must not say it inspected geometry from a filename or Drive link. It may say it checked the reference metadata. It may say it analysed SVG or STL content only when that content was supplied to the app.

Technicians still review file evidence, safety, material, process, machine fit, approval, rejection, queue, and fabrication decisions.

## Next Engineering Steps

- Add school-approved Drive content retrieval only in `SCHOOL_INTERNAL` after permission review.
- Add robust binary STL parsing if the school approves local/server-side parsing.
- Add DXF/PDF parsing only after choosing a safe parser and test corpus.
- Add technician-confirmed analysis feedback loop to compare heuristics with real review outcomes.
