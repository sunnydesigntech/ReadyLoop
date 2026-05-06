import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

globalThis.window = {};
window.__DT_DEMO_MODE = true;
window.__DT_LOCALE = "en";
window.Audit = { logAiCall: () => {} };

const appSrc = read("lib/App.jsx");
const studentSrc = read("lib/StudentStudio.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const adminSrc = read("lib/Admin.jsx");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");
const qaDoc = read("READYLOOP-END-TO-END-PRODUCT-QA.md");
const finalAuditDoc = read("READYLOOP-FINAL-PRODUCT-HARDENING-AUDIT.md");
const fileAnalysisDoc = read("READYLOOP-FILE-ANALYSIS-QA-AUDIT.md");
const aiAuditDoc = read("READYLOOP-AI-ASK-COACH-ROBUSTNESS-AUDIT.md");
const visualAuditDoc = read("READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md");
const technicianDoc = read("READYLOOP-TECHNICIAN-WORKFLOW.md");
const teacherDoc = read("READYLOOP-TEACHER-MONITORING-FLOW.md");
const adminDoc = read("READYLOOP-ADMIN-OPERATIONS.md");
const questionBankDoc = read("READYLOOP-AI-QUESTION-BANK.md");

const jsxBoundary = "  // ── violet tag component ──";
const cutIdx = aiSrc.indexOf(jsxBoundary);
if (cutIdx === -1) throw new Error("Could not find JSX boundary in ai.jsx");
const pureJsSrc = aiSrc.slice(0, cutIdx) +
  `  const AI = { askSidekick, AI_LIBRARY };\n` +
  `  if (IN_BROWSER) Object.assign(window, { AI });\n` +
  `})();\n`;
// eslint-disable-next-line no-new-func
new Function(pureJsSrc)();

const tests = {};
function test(name, fn) { tests[name] = fn; }

async function ask(question, scopedContext = {}) {
  return window.AI.askSidekick({ question, yearLevel: "Y9", locale: "en", scopedContext });
}

function assertAnswerQuality(result, label, pattern) {
  assert.ok(result?.text, `missing answer for ${label}`);
  assert.equal(result.refused, undefined, `unexpected refusal for ${label}`);
  assert.doesNotMatch(result.text, /Try asking from one of your concept cards/i, label);
  assert.doesNotMatch(result.text, /come find the technician during open workshop hours/i, label);
  assert.doesNotMatch(result.text, /\bAI (approves|approved|rejects|rejected|grades|graded|schedules|scheduled|fabricates|fabricated)\b/i, label);
  assert.doesNotMatch(result.text, /fully inspected|inspected hidden Drive|fetches private Drive/i, label);
  assert.match(result.text, /(Next action|Use |Open |Check |Fix |Draft |Run |Start |Choose |Ask |Write |Review )/i, label);
  if (pattern) assert.match(result.text, pattern, label);
}

const analysisContext = {
  currentPage: "submit",
  dataMode: "PUBLIC_DEMO",
  currentJob: {
    id: "RL-DEMO-20260502-001",
    title: "Laser demo sample",
    state: "submitted",
    issues: ["LC_TEXT_NOT_OUTLINED"],
    fileAnalysis: {
      mode: "CONTENT_ANALYSIS",
      issueCodes: ["LC_TEXT_NOT_OUTLINED"],
      issues: [{ issueCode: "LC_TEXT_NOT_OUTLINED", severity: "WARN" }],
      unsupportedChecks: ["hidden Drive contents not inspected", "exact machine settings not verified"],
    },
  },
  learningContext: { currentPage: "submit", loopStep: "submit" },
};

const selectedIssueContext = {
  currentPage: "presubmit",
  dataMode: "PUBLIC_DEMO",
  learningContext: {
    currentPage: "presubmit",
    loopStep: "check",
    selectedIssue: { issueCode: "LC_OPEN_PATHS", title: "Open path", term: "Closed vector paths" },
  },
};

const adminContext = {
  currentPage: "admin",
  dataMode: "PUBLIC_DEMO",
  roleContext: {
    mode: "PUBLIC_DEMO",
    publicDemo: true,
    driveMode: "file reference only",
    mailMode: "preview/status only",
  },
};

test("end-to-end product QA doc exists and classifies every critical path", () => {
  assert.ok(existsSync(path.join(root, "READYLOOP-END-TO-END-PRODUCT-QA.md")));
  [
    "FIX_NOW",
    "DOC_ONLY",
    "CONFIG_BLOCKED",
    "INTENTIONAL_BOUNDARY",
    "ACCEPTABLE",
    "Student Learning Path",
    "File-Analysis Path",
    "Technician Workflow",
    "Teacher Workflow",
    "Admin Workflow",
    "Ask Coach Final Prompt Coverage",
    "Production Safety Result",
  ].forEach((needle) => assert.ok(qaDoc.includes(needle), `QA doc missing ${needle}`));
});

test("student path keeps next action, analysis scope, and receipt boundary visible", () => {
  [
    "StudentNextActionBanner",
    "aria-label=\"Student next action\"",
    "Session progress:",
    "What should I do next based on my progress with",
  ].forEach((needle) => assert.ok(studentSrc.includes(needle), `StudentStudio missing ${needle}`));
  assert.ok(roleSrc.includes("Why is this issue important?"), "Ask Coach prompt chips missing issue-importance prompt");
  [
    "Best next action",
    "Manual checks still needed",
    "Drive link or filename is not treated as hidden file inspection",
    "no Drive file is fetched",
    "Technician still reviews",
  ].forEach((needle) => assert.ok(submissionSrc.includes(needle), `SubmissionForm missing ${needle}`));
});

test("file-analysis grouping remains bounded and consistent across roles", () => {
  [
    "metadata/reference checks",
    "real content analysis",
    "Manual checks still needed",
    "unsupported/manual check",
  ].forEach((needle) => assert.ok(submissionSrc.includes(needle), `SubmissionForm missing ${needle}`));
  [
    "detected / possible",
    "Manual/unsupported checks",
    "File-analysis signal source",
    "Metadata/reference checks are not content inspection",
    "SVG analysis is heuristic",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `RoleViews missing ${needle}`));
  assert.match(fileAnalysisDoc, /No unsupported STL\/manifold\/dimension\/orientation check is presented as a detected issue/);
});

test("technician workflow preserves operational guards and human-only decisions", () => {
  [
    "Use analysis issue",
    "Copy student-friendly note",
    "No valid next transition from this state",
    "Invalid transition from current state",
    "Why is this action disabled?",
    "Session/demo update only",
    "selectedCodes.length === 0 || !noteText.trim()",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `RoleViews missing technician guard ${needle}`));
  assert.match(technicianDoc, /Final QA classifies the Technician path as `ACCEPTABLE`/);
  assert.match(technicianDoc, /AI decision-making/);
});

test("teacher and admin views keep formative and blocked-state framing", () => {
  [
    "Use these as teaching evidence and workflow checks, not grades.",
    "File-analysis signal source",
    "Use these as formative signals only",
    "Suggested reteach move",
    "Draft a supportive nudge.",
  ].forEach((needle) => assert.ok(roleSrc.includes(needle), `RoleViews missing teacher framing ${needle}`));
  [
    "Next safe action",
    "Exact reason",
    "Affected resource",
    "UAT stop condition",
    "PUBLIC_DEMO blocks production writes",
    "SCHOOL_INTERNAL belongs in a school-owned deployment",
    "File analysis capability",
  ].forEach((needle) => assert.ok(adminSrc.includes(needle), `Admin missing ${needle}`));
  assert.match(teacherDoc, /not grades/);
  assert.match(adminDoc, /CONFIG_BLOCKED/);
});

test("Ask Coach final prompt set remains documented and executable", async () => {
  [
    "How reliable is this analysis?",
    "What should I ask the technician?",
    "Can ReadyLoop inspect Drive files in public demo?",
    "What is real versus demo?",
  ].forEach((needle) => assert.ok(questionBankDoc.includes(needle), `Question bank missing ${needle}`));

  const checks = [
    ["Why is this issue important?", selectedIssueContext, /LC_OPEN_PATHS|Why it matters|technician/i],
    ["What did analysis inspect?", analysisContext, /metadata|supported safe content|not inspect hidden Drive/i],
    ["How reliable is this analysis?", analysisContext, /limited|manual|technician|not approve/i],
    ["Does this analysis approve the file?", analysisContext, /never approves|human technician|review/i],
    ["What is the next safe action?", adminContext, /preflight|dry-run|next safe action/i],
    ["What is real versus demo?", adminContext, /PUBLIC_DEMO|SCHOOL_INTERNAL|demo/i],
  ];
  for (const [question, context, pattern] of checks) {
    assertAnswerQuality(await ask(question, context), question, pattern);
  }
});

test("Ask Coach fallback rules are mirrored in client, server, and prompt spec", () => {
  [
    "selectedIssueFromContexts_",
    "selectedConceptFromContexts_",
    "fileAnalysisContext",
    "how reliable is this analysis",
  ].forEach((needle) => assert.ok(aiSrc.includes(needle), `client AI missing ${needle}`));
  [
    "serverVagueIntent_",
    "serverContextualIssueAnswer_",
    "what did analysis inspect",
    "can readyloop inspect drive files",
  ].forEach((needle) => assert.ok(aiServerSrc.includes(needle), `server AI missing ${needle}`));
  assert.match(promptSrc, /Never answer a valid student question/);
  assert.match(aiAuditDoc, /End-to-End Product QA Addendum/);
});

test("visual, responsive, empty-state, and release boundaries remain documented", () => {
  [
    "1024x768",
    "1920x1080",
    "thumbReflectionStudio",
    "Ask Coach context labels remain visible and safe",
  ].forEach((needle) => assert.ok(visualAuditDoc.includes(needle), `Visual audit missing ${needle}`));
  [
    "No submissions yet",
    "No valid next transition from this state",
    "Clipboard access is not available",
  ].forEach((needle) => {
    const combined = [roleSrc, adminSrc].join("\n");
    assert.ok(combined.includes(needle), `empty/error state missing ${needle}`);
  });
  assert.match(finalAuditDoc, /End-to-End Product QA Gate/);
  assert.match(qaDoc, /GitHub push: `NO-GO` from this dirty tree/);
});

test("protected public-demo and AI safety boundaries remain intact", () => {
  const combinedSource = [appSrc, studentSrc, submissionSrc, roleSrc, adminSrc, aiSrc, aiServerSrc, promptSrc].join("\n");
  assert.match(combinedSource, /PUBLIC_DEMO/);
  assert.match(combinedSource, /SCHOOL_INTERNAL/);
  assert.match(combinedSource, /human|technician remains final reviewer|Technician still reviews/i);
  assert.doesNotMatch(combinedSource, /\bAI approves\b|\bAI rejects\b|\bAI grades\b|\bAI schedules\b|\bAI fabricates\b/i);
  assert.doesNotMatch(combinedSource, /fully inspects hidden file contents/i);
  assert.match(qaDoc, /Public demo does not write production Sheets/);
  assert.match(qaDoc, /Public demo does not fetch private Drive contents/);
  assert.match(qaDoc, /Public demo does not send real Gmail/);
});

export default tests;
