import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const read = (rel) => readFileSync(path.join(__dirname, "..", rel), "utf8");

const appSrc = read("lib/App.jsx");
const apiSrc = read("lib/api.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const studentSrc = read("lib/StudentStudio.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const aiSrc = read("lib/ai.jsx");
const codeSrc = read("appsscript/Code.gs");
const configSrc = read("appsscript/Config.gs");
const jobsSrc = read("appsscript/Jobs.gs");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("ReadyLoop submission flow: frontend accepts safe file references and returns created job", () => {
  [
    "submissionReferenceLooksValid_",
    "driveEvidenceFromReference_",
    "fileReference",
    "dimensionReference",
    "Dimension screenshot or reference",
    "design intention",
    "Your design file or Drive reference",
    "file_reference",
    "data_mode",
    "onSubmit(job)",
  ].forEach((token) => assert.ok(submissionSrc.includes(token), `missing SubmissionForm token: ${token}`));
  assert.match(submissionSrc, /Public demo mode saves this as a browser-session reference only/);
});

test("ReadyLoop submission flow: demo API persists only browser-session demo submissions", () => {
  [
    "readyloop_demo_session_jobs_v1",
    "RL-DEMO-",
    "demoSubmission",
    "storage_note",
    "No production spreadsheet, Drive folder, or real student record was changed",
    "email_preview",
    "Demo only",
  ].forEach((token) => assert.ok(apiSrc.includes(token), `missing API demo token: ${token}`));
  assert.match(apiSrc, /window\.sessionStorage \|\| window\.localStorage/);
});

test("ReadyLoop submission flow: App inserts created demo submission into visible job list", () => {
  [
    "handleSubmissionCreated",
    "setBaseJobs",
    "newActivity",
    "setScreen({ name: \"status\", jobId: job.id })",
    "onAsk={openAsk}",
    "onCheckAgain",
    "onSubmit={handleSubmissionCreated}",
  ].forEach((token) => assert.ok(appSrc.includes(token), `missing App token: ${token}`));
});

test("ReadyLoop submission flow: student receipt exposes demo ID, file reference, and storage boundary", () => {
  [
    "demo submission receipt",
    "Submission ID",
    "Data mode",
    "Submission evidence",
    "Design intention",
    "Ask Coach what happens next",
    "browser session",
    "No production spreadsheet, Drive folder, real student record, or email was changed",
    "fileReference",
    "dimensionReference",
  ].forEach((token) => assert.ok(roleSrc.includes(token), `missing StatusView receipt token: ${token}`));
  [
    "Demo submission",
    "Saved as sample/demo data only",
    "fileReference",
    "RL-DEMO",
  ].forEach((token) => assert.ok(studentSrc.includes(token), `missing Student submissions receipt token: ${token}`));
});

test("ReadyLoop submission flow: Apps Script exposes optional demo/test Sheet persistence only", () => {
  [
    "createReadyLoopDemoSubmission",
    "ReadyLoop_createDemoSubmission",
    "READYLOOP_DEMO_SUBMISSIONS_ENABLED",
    "READYLOOP_DEMO_SHEET_ID",
    "ReadyLoopDemoSubmissions",
    "READYLOOP_DEMO_SUBMISSION_COLS",
    "ReadyLoop_sanitizeDemoText_",
    "Validation: design intention is required.",
    "dataMode: 'DEMO'",
    "status: 'submitted'",
    "email_preview_status",
    "Demo only — no real email sent",
  ].forEach((token) => {
    const source = `${codeSrc}\n${configSrc}\n${jobsSrc}`;
    assert.ok(source.includes(token), `missing Apps Script demo persistence token: ${token}`);
  });
});

test("ReadyLoop submission flow: demo row schema includes required school-workflow fields", () => {
  [
    "student_display",
    "project_title",
    "machine",
    "material",
    "file_reference",
    "design_intention",
    "pre_submit_issue_codes",
    "ai_summary",
    "reviewer_notes",
    "email_preview_status",
  ].forEach((token) => assert.ok(configSrc.includes(token), `missing demo submission column: ${token}`));
});

test("ReadyLoop AI coverage: client and server know key submission workflow questions", () => {
  [
    "how do i submit a laser cutting file",
    "how do i submit a 3d printing file",
    "what google drive link should i attach",
    "what if my file is not ready",
    "what does missing dimensions mean",
    "what should i write in the design intention box",
    "can ai check my file fully",
    "what happens after i submit",
    "did my submission get saved",
    "what does my rl-demo id mean",
    "why is this public demo not sending a real email",
    "does this write to the production dashboard",
    "optional sheet persistence",
    "should i approve this submission",
    "draft a student-friendly note for missing dimensions",
    "draft a send-back note for text not converted",
    "how do i explain line colour mismatch",
    "how does readyloop store demo submissions",
    "are emails sent in the public demo",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `missing client AI phrase: ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `missing server AI phrase: ${needle}`);
  });
});

test("ReadyLoop AI coverage: prompt spec documents submission and demo-storage boundaries", () => {
  assert.match(promptSrc, /version: "6\.0"/);
  assert.match(promptSrc, /submission workflow, Drive links, design intention, demo storage, or what happens after submitting/);
  assert.match(promptSrc, /RL-DEMO.*browser-session storage.*optional Sheet persistence/s);
  assert.match(promptSrc, /do not imply that public demo submissions write to real student records/);
});

test("ReadyLoop submission safety: public demo wording avoids real email or production-write claims", () => {
  const combined = `${apiSrc}\n${jobsSrc}\n${submissionSrc}\n${aiSrc}`;
  assert.match(combined, /Demo only/i);
  assert.match(combined, /browser-session reference only|browser session only/i);
  assert.match(combined, /No production spreadsheet, Drive folder, or real student record was changed/i);
  assert.doesNotMatch(combined, /public demo.*real email sent/i);
});

export default tests;
