import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const codeSrc = read("appsscript/Code.gs");
const apiSrc = read("lib/api.jsx");
const adminSrc = read("lib/Admin.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const studentSrc = read("lib/StudentStudio.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("staff pilot readiness: Apps Script exposes guarded setup, seed, clear, diagnostics, and Drive parser", () => {
  [
    "function getReadyLoopPilotDiagnostics",
    "function setupReadyLoopSchoolInternalPilot",
    "function seedReadyLoopPilotSampleData",
    "function clearReadyLoopPilotSampleData",
    "function verifyReadyLoopPilotAuditTrail",
    "function runReadyLoopStaffPilotRehearsal",
    "function buildReadyLoopStaffPilotHandoffPackage",
    "function testReadyLoopDriveReference",
    "function testReadyLoopManagedDriveFolder",
    "RL-PILOT-*",
    "ReadyLoop_staffPilotPropertyChecklist_",
    "ReadyLoop_staffPilotHandoffText_",
    "readOnly",
    "copyReadyStaffPilotInstructions",
    "dryRun",
    "wouldWrite",
    "wouldCreate",
    "wouldDelete",
    "ReadyLoop_rehearsalVerdict_",
    "ReadyLoop_mergeRehearsalStep_",
    "ReadyLoop_clearPilotRows_",
    "ReadyLoop_findPilotRowIds_",
    "ReadyLoop_canWritePilotSamples_",
    "PUBLIC_DEMO_SAFE",
    "DRY_RUN_READY",
    "READY_FOR_STAFF_PILOT",
    "BLOCKED_BY_CONFIG",
    "BLOCKED_BY_SAFETY",
    "FAILED_REHEARSAL",
  ].forEach((token) => assert.ok(codeSrc.includes(token), `missing ${token}`));
  assert.match(codeSrc, /PUBLIC_DEMO cannot seed Sheet rows/);
  assert.match(codeSrc, /PUBLIC_DEMO has no Sheet pilot rows to clear/);
  assert.match(codeSrc, /\^RL-PILOT-/);
  assert.match(codeSrc, /clearedIds/);
  assert.match(codeSrc, /readyloop_pilot_sample_data_cleared/);
  assert.match(codeSrc, /Dry-run only: no Sheet rows, Drive files, Gmail messages, or Audit rows were changed/);
  assert.match(codeSrc, /if \(opts\.dryRun\)/);
  assert.match(codeSrc, /Auth_requireRole_\(actor,\s*'admin'\)/);
});

test("staff pilot readiness: schema and role diagnostics expose missing, duplicate, and masked states", () => {
  [
    "extraHeaders",
    "duplicateHeaders",
    "headerRowBlank",
    "provisioningStatus",
    "MISSING_USERS_SHEET",
    "MISSING_ROLE",
    "PERMISSION_UNKNOWN",
    "PUBLIC_DEMO_MASKED",
    "activeFlagRespected",
    "duplicateRoleRows",
    "duplicateUserEmails",
  ].forEach((token) => assert.ok(codeSrc.includes(token), `missing ${token}`));
});

test("staff pilot readiness: frontend API and Admin panel expose safe pilot actions", () => {
  [
    "getReadyLoopPilotDiagnostics",
    "setupReadyLoopSchoolInternalPilot",
    "seedReadyLoopPilotSampleData",
    "clearReadyLoopPilotSampleData",
    "verifyReadyLoopPilotAuditTrail",
    "runReadyLoopStaffPilotRehearsal",
    "buildReadyLoopStaffPilotHandoffPackage",
    "testReadyLoopDriveReference",
    "testReadyLoopManagedDriveFolder",
    "demoPilotWriteBlocked_",
  ].forEach((token) => assert.ok(apiSrc.includes(token), `missing API token ${token}`));
  [
    "Staff pilot setup",
    "Run pilot diagnostics",
    "Dry-run setup",
    "Run dry-run rehearsal",
    "Copy staff-pilot handoff",
    "Copy preflight report",
    "Copy rehearsal report",
    "Copy dry-run rehearsal report",
    "Dry-run seed",
    "Dry-run clear",
    "Verify pilot audit",
    "Rehearsal verdict",
    "Blocked-state details",
    "Affected resource",
    "UAT stop condition",
    "Copy setup checklist",
    "Copy UAT checklist",
    "Seed RL-PILOT sample data",
    "Clear RL-PILOT sample data",
    "Audit verification",
    "nextSafeAction",
    "RL-PILOT sample rows",
    "Public users cannot toggle production mode",
  ].forEach((token) => assert.ok(adminSrc.includes(token), `missing Admin token ${token}`));
  [
    "pilotStarted",
    "auditAvailable",
    "unexpectedEvents",
    "maskedActorStatus",
  ].forEach((token) => assert.ok(codeSrc.includes(token), `missing audit token ${token}`));
});

test("staff pilot readiness: technician, teacher, and student revision surfaces show pilot-relevant workflow", () => {
  [
    "Status history and audit trail",
    "File access",
    "Revision #",
    "Original ID",
    "Valid next transitions",
    "disabled — invalid transition",
    "Copy student-friendly note",
    "SCHOOL_INTERNAL status changes should be recorded in Audit",
  ].forEach((token) => assert.ok(roleSrc.includes(token), `missing technician token ${token}`));
  [
    "Staff pilot monitoring",
    "Returned submissions",
    "Revision chains",
    "Reflections pending",
    "Reflections saved",
    "Revision chain",
    "Original submission",
    "Previous issue codes",
    "Ask Coach for UAT focus",
  ].forEach((token) => assert.ok(roleSrc.includes(token), `missing teacher token ${token}`));
  [
    "Start revision",
    "Save a reflection first",
  ].forEach((token) => assert.ok(studentSrc.includes(token), `missing student token ${token}`));
  [
    "revisionSourceJob",
    "originalSubmissionId",
    "revisionNumber",
    "resubmittedAt",
    "previousIssueCodes",
    "Revision resubmission",
  ].forEach((token) => assert.ok(submissionSrc.includes(token), `missing submission token ${token}`));
});

test("staff pilot readiness: AI covers pilot setup, UAT, revision, and technician workflow prompts", () => {
  [
    "how do i run the staff pilot",
    "how do i seed sample data",
    "how do i clear pilot sample data safely",
    "what sheet headers are missing",
    "what drive permission is missing",
    "how do i run a dry-run setup",
    "what would seed sample data do",
    "how do i verify the audit trail",
    "why is clear restricted to rl-pilot rows",
    "what does blocked_by_config mean",
    "can i send test email",
    "what should staff test first",
    "run a dry-run rehearsal",
    "what does the rehearsal verdict mean",
    "why is rehearsal blocked",
    "what does unexpected audit event mean",
    "prepare a staff-pilot handoff",
    "what should i send to the school it/admin team",
    "which apps script properties are required",
    "why should school_internal not be enabled on the public demo",
    "what must be approved before live students use this",
    "what should i do if the rehearsal is blocked_by_config",
    "what should i do if the rehearsal is blocked_by_permission",
    "what should i do if the rehearsal is blocked_by_safety",
    "what should i look for during uat",
    "what should i test in the pilot queue",
    "what transition should i test next",
    "why is this action disabled",
    "how do i verify this action was audited",
    "what should i review after pilot submissions",
    "how do i interpret revision chains",
    "can i approve this during pilot",
    "what does revision number mean",
    "why should i reflect before resubmitting",
    "what changed from my original submission",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `missing client AI alias: ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `missing server AI alias: ${needle}`);
  });
  assert.match(promptSrc, /RL-PILOT-\*/);
  assert.match(promptSrc, /clearing must never delete production records/);
  assert.match(promptSrc, /dry-run performs checks/);
});

test("staff pilot readiness: docs describe safe pilot functions and rollout boundaries", () => {
  [
    "READYLOOP-PILOT-SETUP-RUNBOOK.md",
    "READYLOOP-STAFF-PILOT-HANDOFF.md",
    "READYLOOP-SCHOOL-INTERNAL-SCRIPT-PROPERTIES.md",
    "READYLOOP-PILOT-DIAGNOSTICS.md",
    "READYLOOP-SCHOOL-INTERNAL-PILOT-PLAN.md",
    "READYLOOP-UAT-CHECKLIST.md",
    "READYLOOP-SHEET-SCHEMA.md",
    "READYLOOP-DRIVE-EVIDENCE-FLOW.md",
    "READYLOOP-GMAIL-NOTIFICATION-FLOW.md",
    "READYLOOP-TECHNICIAN-WORKFLOW.md",
    "READYLOOP-TEACHER-MONITORING-FLOW.md",
    "READYLOOP-STUDENT-LEARNING-LOOP-FUNCTIONALITY.md",
    "READYLOOP-AI-LEARNING-GUIDE-COVERAGE.md",
    "READYLOOP-STAFF-PILOT-REHEARSAL-REPORT.md",
  ].forEach((rel) => {
    assert.ok(existsSync(path.join(root, rel)), `missing doc ${rel}`);
    const text = read(rel);
    assert.match(text, /PUBLIC_DEMO/);
    assert.match(text, /SCHOOL_INTERNAL|staff pilot|UAT/i);
  });
});

export default tests;
