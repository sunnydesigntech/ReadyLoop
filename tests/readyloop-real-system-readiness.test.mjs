import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const codeSrc = read("appsscript/Code.gs");
const configSrc = read("appsscript/Config.gs");
const jobsSrc = read("appsscript/Jobs.gs");
const filesSrc = read("appsscript/Files.gs");
const mailSrc = read("appsscript/Mail.gs");
const apiSrc = read("lib/api.jsx");
const adminSrc = read("lib/Admin.jsx");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("real-system readiness: Apps Script exposes explicit mode and config health shims", () => {
  [
    "READYLOOP_MODE",
    "PUBLIC_DEMO",
    "SCHOOL_INTERNAL",
    "ReadyLoop_configHealth_",
    "getSystemConfigHealth",
    "createSubmission",
    "getSubmissions",
    "getSubmissionById",
    "updateSubmissionStatus",
    "appendAuditEvent",
  ].forEach((token) => assert.ok(codeSrc.includes(token), `missing Code.gs token: ${token}`));
});

test("real-system readiness: Sheet config supports ReadyLoop property names without removing legacy fallback", () => {
  assert.match(configSrc, /READYLOOP_SHEET_ID.*SHEET_ID_JOBS/s);
  assert.match(configSrc, /READYLOOP_SUBMISSIONS_SHEET_NAME/);
  assert.match(configSrc, /READYLOOP_AUDIT_SHEET_NAME/);
});

test("real-system readiness: school-internal submissions accept approved Drive links and set notification mode", () => {
  [
    "ReadyLoop_extractDriveFileId_",
    "ReadyLoop_isDriveLink_",
    "ReadyLoop_normalizeSubmissionPayload_",
    "file_reference",
    "file_url",
    "Validation: a design file upload or approved Google Drive file link is required before submitting.",
    "notification_status",
  ].forEach((token) => assert.ok(jobsSrc.includes(token), `missing Jobs.gs token: ${token}`));
});

test("real-system readiness: Drive upload is school-internal only and can use ReadyLoop Drive folder", () => {
  assert.match(filesSrc, /ReadyLoop_mode_\(\) !== 'SCHOOL_INTERNAL'/);
  assert.match(filesSrc, /READYLOOP_DRIVE_FOLDER_ID.*DRIVE_FOLDER_ID/s);
  assert.match(filesSrc, /Public demo uses file references only/);
});

test("real-system readiness: Gmail is preview-only by default and test-recipient safe when enabled", () => {
  [
    "READYLOOP_EMAIL_ENABLED",
    "READYLOOP_TEST_EMAIL_RECIPIENT",
    "mail_preview",
    "PREVIEW_ONLY",
    "emailSent: false",
    "testRecipient",
  ].forEach((token) => assert.ok(mailSrc.includes(token), `missing Mail.gs token: ${token}`));
});

test("real-system readiness: frontend exposes ReadyLoop mode and Admin surfaces operational modes", () => {
  assert.match(apiSrc, /__READYLOOP_MODE/);
  assert.match(apiSrc, /readyLoopMode/);
  assert.match(apiSrc, /PUBLIC_DEMO/);
  assert.match(adminSrc, /Current mode/);
  assert.match(adminSrc, /Preview\/log only by default/);
  assert.match(adminSrc, /Reference\/link mode/);
});

test("real-system readiness: AI covers school-internal workflow, technician notes, and admin configuration", () => {
  [
    "how do i submit real work",
    "where should my drive file be",
    "how do i know if technician returned it",
    "how do i resubmit after fixing",
    "what should i write in my reflection",
    "what does approved mean",
    "drive link is inaccessible",
    "material is unsafe",
    "how do i configure sheet persistence",
    "public demo separated from school internal mode",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `missing client AI phrase: ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `missing server AI phrase: ${needle}`);
  });
  assert.match(promptSrc, /SCHOOL_INTERNAL/);
  assert.match(promptSrc, /READYLOOP_MODE/);
});

test("real-system readiness: required implementation docs exist and distinguish demo from school-internal mode", () => {
  [
    "READYLOOP-REAL-SYSTEM-READINESS-AUDIT.md",
    "READYLOOP-SUBMISSION-DATA-MODEL.md",
    "READYLOOP-DRIVE-EVIDENCE-FLOW.md",
    "READYLOOP-GMAIL-NOTIFICATION-FLOW.md",
    "READYLOOP-SCHOOL-INTERNAL-SETUP.md",
    "READYLOOP-TECHNICIAN-WORKFLOW.md",
    "READYLOOP-TEACHER-MONITORING-FLOW.md",
    "READYLOOP-ADMIN-OPERATIONS.md",
  ].forEach((rel) => {
    const full = path.join(root, rel);
    assert.ok(existsSync(full), `missing doc: ${rel}`);
    const text = read(rel);
    assert.match(text, /PUBLIC_DEMO/);
    assert.match(text, /SCHOOL_INTERNAL|school-internal/i);
    assert.match(text, /AI|human|technician|teacher/i);
  });
});

export default tests;
