# ReadyLoop Submission Data Model

ReadyLoop uses one canonical submission object across frontend, Apps Script, and documentation. Existing Sheet columns are kept stable; additional canonical fields are mapped where safe rather than forcing a risky production schema rewrite.

## Canonical Object

```js
{
  submissionId,
  dataMode, // PUBLIC_DEMO | DEMO_SHEET | SCHOOL_INTERNAL
  createdAt,
  updatedAt,
  studentDisplayName,
  studentEmail,
  classGroup,
  yearGroup,
  projectTitle,
  projectType,
  machineType, // LASER | THREE_D_PRINT | OTHER
  material,
  materialThickness,
  dimensionsReference,
  fileName,
  fileUrl,
  driveFileId,
  driveFolderId,
  designIntention,
  preSubmitChecklist,
  detectedOrDeclaredIssues,
  issueCodes,
  aiSummary,
  status, // DRAFT | SUBMITTED | NEEDS_FIX | APPROVED | QUEUED | IN_PRODUCTION | COMPLETED | REJECTED | CANCELLED
  technicianNotes,
  teacherNotes,
  studentReflection,
  notificationStatus,
  auditEvents,
  originalSubmissionId,
  revisionNumber,
  resubmittedAt
}
```

## Current Mapping

| Canonical field | Current implementation |
| --- | --- |
| submissionId | `id` (`RL-DEMO-*` in public demo, `J-*` in school/internal Sheet flow) |
| dataMode | `data_mode` / mode from API and Apps Script config |
| createdAt | `submitted_at` or demo timestamp |
| updatedAt | `updated_at` |
| studentDisplayName | `student_name` / demo display |
| studentEmail | `student_email`, masked in public/demo admin surfaces |
| classGroup | `class` |
| yearGroup | `year` |
| projectTitle | `title` |
| machineType | `machine` mapped through machine config |
| material | `material` |
| dimensionsReference | `thumbnail_drive_id`, `thumbnail_url`, or `dimension_reference` |
| fileName | upload/file reference name where available |
| fileUrl | `file_url`, derived from `file_drive_id` where possible |
| driveFileId | `file_drive_id`, extracted from Drive link when present |
| designIntention | `brief` |
| issueCodes | `issues_json` |
| status | `state` |
| technicianNotes | `note` |
| studentReflection | `student_reflection_json` |
| notificationStatus | mail preview/send audit metadata |
| auditEvents | Audit sheet rows |

## Mode Semantics

- PUBLIC_DEMO: stored in browser session, visible across roles in the same browser, no production write.
- DEMO_SHEET: optional safe demo/test Sheet persistence only when explicitly configured.
- SCHOOL_INTERNAL: writes to configured school Sheet and authorised Drive evidence flow.

AI never becomes a canonical decision field. It may generate `aiSummary` or note drafts, but final status remains human-controlled.
