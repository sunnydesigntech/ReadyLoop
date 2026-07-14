import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const roleViewsSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const promptSrc = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");
const aiServerSrc = readFileSync(path.join(__dirname, "../appsscript/AI.gs"), "utf8");
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");

globalThis.window = {};
window.__DT_DEMO_MODE = false;
window.__DT_LOCALE = "en";
window.Audit = { logAiCall: () => {} };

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

test("Study Studio layout: lesson and mistake grids keep readable minimum card widths", () => {
  assert.match(cssSrc, /\.dt-studio-lesson-grid\s*\{[\s\S]*repeat\(auto-fit,\s*minmax\(220px,\s*1fr\)\)/);
  assert.match(cssSrc, /\.dt-studio-mistake-strip\s*\{[\s\S]*repeat\(auto-fit,\s*minmax\(300px,\s*1fr\)\)/);
  assert.match(cssSrc, /\.dt-studio-pathway-grid\s*\{[\s\S]*repeat\(auto-fit,\s*minmax\(220px,\s*1fr\)\)/);
  assert.match(cssSrc, /\.dt-studio-concept-grid\s*\{[\s\S]*repeat\(auto-fit,\s*minmax\(210px,\s*1fr\)\)/);
  assert.doesNotMatch(cssSrc, /\.dt-studio-lesson-grid\s*\{[\s\S]*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
});

test("Study Studio layout: lesson cards have overflow-safe card hooks", () => {
  assert.match(studioSrc, /className="dt-studio-lesson-tile"/);
  assert.match(studioSrc, /className="dt-studio-lesson-tile-title"/);
  assert.match(studioSrc, /className="dt-studio-mistake-card"/);
  assert.match(studioSrc, /gridTemplateColumns:\s*"minmax\(88px,\s*112px\) minmax\(0,\s*1fr\)"/);
  assert.match(cssSrc, /\.dt-studio-lesson-tile-title[\s\S]*overflow-wrap:\s*anywhere/);
});

test("Study Studio focus controls are real buttons that jump to sections", () => {
  [
    /const conceptFocusRef = React\.useRef\(null\)/,
    /const pathwayFocusRef = React\.useRef\(null\)/,
    /const mistakeFocusRef = React\.useRef\(null\)/,
    /const quickFocusRef = React\.useRef\(null\)/,
    /focusStudySection/,
    /scrollIntoView\?\.\(\{ behavior: "smooth", block: "start" \}\)/,
    /className=\{`dt-studio-focus-chip\$\{studyFocusKey === item\.key \? " is-active" : ""\}`\}/,
    /aria-pressed=\{studyFocusKey === item\.key\}/,
    /onClick=\{\(\) => focusStudySection\(item\.key\)\}/,
  ].forEach(pattern => assert.match(studioSrc, pattern));
  [
    /\.dt-studio-focus-chip\s*\{/,
    /\.dt-studio-focus-chip:hover/,
    /\.dt-studio-focus-chip\.is-active/,
    /\.dt-studio-section-anchor\s*\{[\s\S]*scroll-margin-top:\s*96px/,
  ].forEach(pattern => assert.match(cssSrc, pattern));
});

test("Study Studio crash guard: progress props are passed and page recovery is user-safe", () => {
  [
    /openedConceptIds=\{openedConceptIds\}/,
    /quizAttemptCount=\{quizAttemptCount\}/,
    /quizCorrectCount=\{quizCorrectCount\}/,
    /markLessonOpened=\{markLessonOpened\}/,
    /recordQuizAttempt=\{recordQuizAttempt\}/,
    /class StudentPageErrorBoundary extends React\.Component/,
    /Study Studio could not load this section\./,
    /Return to Student Home/,
    /Try clearing demo session progress/,
    /Ask Coach for a study plan/,
  ].forEach(pattern => assert.match(studioSrc, pattern));
  assert.doesNotMatch(studioSrc, /stack trace|stackTrace|error\.stack/i);
});

test("Study Studio crash guard: corrupted session progress is normalised and cleared safely", () => {
  [
    /function emptyStudentStudyProgress_/,
    /function studentStudyStorage_/,
    /function normalizeStudentStudyProgress_/,
    /function clearStudentStudyProgress_/,
    /storage\.removeItem\(STUDENT_STUDY_PROGRESS_KEY\)/,
    /return normalizeStudentStudyProgress_\(parsed\)/,
  ].forEach(pattern => assert.match(studioSrc, pattern));
  assert.match(studioSrc, /openedConceptIds:\s*Array\.isArray\(source\.openedConceptIds\)/);
  assert.match(studioSrc, /quizAttempts:\s*source\.quizAttempts && typeof source\.quizAttempts === "object"/);
});

test("Ask Coach context model: App passes safe page, loop, progress, submission, and role context", () => {
  [
    "learningLoopByPage",
    "learningLoopStep",
    "learningContext",
    "submissionContext",
    "roleContext",
    "confidenceScore",
    "latestSubmissionStatus",
    "dataMode",
    "safetyBoundary",
  ].forEach(text => assert.ok(appSrc.includes(text), `missing ${text}`));
  assert.doesNotMatch(appSrc, /studentEmail:\s*latestSubmission/);
});

test("Ask Coach UI: suggestions change for Study Studio, Pre-Submit, Submit, Revision, and roles", () => {
  [
    "ASK_PANEL_STUDENT_SUGGESTIONS_BY_PAGE",
    "What should I learn next?",
    "Quiz me on CAM foundations.",
    "Explain this simply.",
    "Give me a 5-minute study plan.",
    "Why is this issue important?",
    "How do I fix this?",
    "What did analysis inspect?",
    "What should I write in the design intention box?",
    "Why does technician still review?",
    "What should I revise first?",
    "Draft my reflection.",
    "Explain the technician note.",
    "askSuggestionsForRole_",
  ].forEach(text => assert.ok(roleViewsSrc.includes(text), `missing ${text}`));
});

test("Ask Coach context payload: client and server prompt carry role, learning, and submission context", () => {
  [
    "role_context_json",
    "learning_context_json",
    "submission_context_json",
  ].forEach(text => {
    assert.ok(aiSrc.includes(text), `client missing ${text}`);
    assert.ok(aiServerSrc.includes(text), `server missing ${text}`);
    assert.ok(promptSrc.includes(text), `prompt missing ${text}`);
  });
});

test("AI learning-guide coverage: new student study prompts are useful and bounded", async () => {
  const context = {
    currentPage: "studio",
    learningContext: {
      currentPage: "studio",
      loopStep: "learn",
      confidenceScore: 78,
      currentConceptFocus: "CAM foundations",
      recommendedConceptFocus: "Vector vs raster",
      activeRevisionCount: 1,
    },
    submissionContext: {
      latestSubmissionId: "RL-DEMO-20260430-001",
      latestSubmissionStatus: "needs_fix",
      latestIssueCodes: ["LC_OPEN_PATHS"],
    },
    dataMode: "PUBLIC_DEMO",
  };
  const checks = [
    ["What should I learn next?", /next fabrication decision|Study Studio|Pre-Submit Check|not grades/i],
    ["Give me a 5-minute study plan.", /Minute 1|quick check|next file check|not a grade/i],
    ["Quiz me on CAM foundations.", /CAD creates|CAM prepares|toolpath|CAM/i],
    ["Why am I 78% ready?", /78%|learning signal|not a grade|Pre-Submit Check/i],
    ["What should I revise first?", /open path|Next action|technician/i],
    ["Is this safe for school use?", /PUBLIC_DEMO|SCHOOL_INTERNAL|config|production records/i],
    ["Does public demo save real student records?", /browser session storage|production dashboard|real student production records/i],
    ["What is the difference between PUBLIC_DEMO and SCHOOL_INTERNAL?", /PUBLIC_DEMO|SCHOOL_INTERNAL|Sheet|Drive|email/i],
  ];
  for (const [question, pattern] of checks) {
    const result = await ask(question, context);
    assert.ok(result?.text, `missing result for ${question}`);
    assert.match(result.text, pattern, question);
    assert.doesNotMatch(result.text, /Try asking from one of your concept cards/i, question);
    assert.doesNotMatch(result.text, /AI approves|AI rejects|AI grades/i, question);
  }
});

test("AI learning-guide coverage: Apps Script guard mirrors new study prompts", () => {
  [
    "what should i learn next",
    "give me a 5-minute study plan",
    "quiz me on cam foundations",
    "why am i 78% ready",
    "what should i revise first",
    "is this safe for school use",
  ].forEach(text => assert.ok(aiServerSrc.toLowerCase().includes(text), `missing server guard ${text}`));
});

export default tests;
