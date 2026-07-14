# ReadyLoop File Analysis Data Model

## FileAnalysisResult

```json
{
  "analysisId": "RLA-YYYYMMDDHHMMSS-abcde",
  "submissionId": "RL-DEMO-YYYYMMDD-001",
  "mode": "CHECKLIST_GUIDANCE | METADATA_OR_REFERENCE_CHECK | CONTENT_ANALYSIS",
  "fileName": "student_panel.svg",
  "fileUrl": "https://drive.google.com/file/d/...",
  "fileType": "svg",
  "process": "LASER | THREE_D_PRINT | UNKNOWN",
  "analysedAt": "2026-05-01T00:00:00.000Z",
  "analyserVersion": "readyloop-file-analysis-v1",
  "accessStatus": "REFERENCE_ONLY | CONTENT_PROVIDED | NO_CONTENT_FETCHED | MISSING_REFERENCE",
  "supported": true,
  "confidence": "LOW | MEDIUM | HIGH",
  "detectedIssues": [],
  "warnings": [],
  "unsupportedChecks": [],
  "nextActions": [],
  "studentExplanation": "",
  "technicianSummary": "",
  "aiBoundaryMessage": "Technician review is still required.",
  "rawMetadata": {},
  "dataMode": "PUBLIC_DEMO | DEMO_SHEET | SCHOOL_INTERNAL"
}
```

## Issue Object

```json
{
  "issueCode": "LC_RASTER_IMAGE",
  "severity": "INFO | WARN | BLOCKER",
  "evidence": "1 <image> element detected.",
  "whyItMatters": "Embedded raster images are pixels.",
  "suggestedFix": "Trace or remove the raster image.",
  "relatedConcept": "vector vs raster",
  "technicianReviewRequired": true
}
```

## Persistence

`file_analysis_json` is appended to the Jobs schema. Existing rows remain safe because the new column is append-only. Public-demo browser-session submissions store the analysis object in session state. Optional demo/test Sheet and school-internal Sheet paths can persist the same JSON after configured headers are present.

## Privacy

PUBLIC_DEMO analysis stores only sample/session metadata and pasted/sample content supplied in the browser. It does not fetch private Drive files, read real student files, send Gmail, or write production records.
