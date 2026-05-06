import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const appSrc = read("lib/App.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const adminSrc = read("lib/Admin.jsx");
const auditDoc = read("READYLOOP-WHOLE-SYSTEM-REFINEMENT-AUDIT.md");
const fileAnalysisDoc = read("READYLOOP-FILE-ANALYSIS-QA-AUDIT.md");
const technicianDoc = read("READYLOOP-TECHNICIAN-WORKFLOW.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("whole-system audit exists and classifies the end-to-end path", () => {
  assert.ok(existsSync(path.join(root, "READYLOOP-WHOLE-SYSTEM-REFINEMENT-AUDIT.md")));
  [
    "Overview",
    "Student Home",
    "Sample SVG analysis",
    "Technician queue/detail",
    "Teacher monitoring",
    "Admin operations",
    "CONFIG_BLOCKED",
    "INTENTIONALLY_NOT_AUTOMATED",
  ].forEach((needle) => assert.ok(auditDoc.includes(needle), `audit missing ${needle}`));
});

test("student file-analysis panel shows a strongest next action and manual checks", () => {
  [
    "fileAnalysisPrimaryNextAction",
    "Best next action",
    "Manual checks still needed",
    "no Drive file is fetched",
  ].forEach((needle) => assert.ok(submissionSrc.includes(needle), `SubmissionForm missing ${needle}`));
  assert.match(fileAnalysisDoc, /Best next action/);
  assert.match(fileAnalysisDoc, /Manual checks still needed/);
});

test("technician can turn a bounded analysis issue into an editable human send-back draft", () => {
  [
    "FILE_ANALYSIS_TO_TECH_ISSUE_CODE",
    "applyAnalysisIssueToSendBack",
    "Use analysis issue",
    "Analysis issue mapped",
    "Review and edit the note before sending back",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `RoleViews missing ${needle}`));
  assert.match(technicianDoc, /Use analysis issue/);
  assert.match(technicianDoc, /AI can draft\/explain but cannot apply a status change/);
});

test("technician demo actions are visibly session-only and guarded", () => {
  [
    "Session/demo update only",
    "does not write production Sheets",
    "send real Gmail",
    "upload Drive files",
    "selectedCodes.length === 0 || !noteText.trim()",
    "disabled — invalid transition",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `RoleViews missing ${needle}`));
});

test("Ask Coach conversation key changes when selected issue, analysis, or status changes", () => {
  [
    "selectedIssueCode",
    "analysisKey",
    "issueCodes",
    "latestSubmissionStatus",
    "statusKey",
    "currentAskJob?.id || \"no-job\"",
  ].forEach((needle) => assert.ok(appSrc.includes(needle), `App context key missing ${needle}`));
});

test("teacher and admin retain formative source and next-safe-action framing", () => {
  [
    "File-analysis signal source",
    "Use these as formative signals only",
    "technician-confirmed issue codes remain the strongest workflow evidence",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `Teacher source framing missing ${needle}`));
  [
    "Next safe action",
    "File analysis capability",
    "PUBLIC_DEMO does not fetch private Drive contents or approve files",
    "SCHOOL_INTERNAL belongs in a school-owned deployment",
  ].forEach((needle) => assert.ok(adminSrc.includes(needle), `Admin framing missing ${needle}`));
});

test("whole-system refinement keeps protected public-demo and AI boundaries", () => {
  const combined = [appSrc, submissionSrc, roleSrc, adminSrc, auditDoc].join("\n");
  assert.match(combined, /PUBLIC_DEMO/);
  assert.match(combined, /SCHOOL_INTERNAL/);
  assert.match(combined, /Technician review|technician remains final reviewer|human action/i);
  assert.doesNotMatch(combined, /\bAI approves\b|\bAI rejects\b|\bAI grades\b|\bAI schedules\b|\bAI fabricates\b/i);
  assert.doesNotMatch(combined, /fully inspects hidden file contents/i);
});

export default tests;
