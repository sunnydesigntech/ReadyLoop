import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

globalThis.window = {};
window.__DT_DEMO_MODE = false;
window.__DT_LOCALE = "en";
window.Audit = { logAiCall: () => {} };

const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const aiServerSrc = readFileSync(path.join(__dirname, "../appsscript/AI.gs"), "utf8");
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const jsxBoundary = "  // ── violet tag component ──";
const cutIdx = aiSrc.indexOf(jsxBoundary);
if (cutIdx === -1) throw new Error("Could not find JSX boundary in ai.jsx");

const pureJsSrc = aiSrc.slice(0, cutIdx) +
  `  const AI = { askSidekick, AI_LIBRARY };\n` +
  `  if (IN_BROWSER) Object.assign(window, { AI });\n` +
  `})();\n`;
// eslint-disable-next-line no-new-func
new Function(pureJsSrc)();

const { AI } = window;
const tests = {};
function test(name, fn) { tests[name] = fn; }

async function ask(question) {
  return AI.askSidekick({ question, yearLevel: "Y9", locale: "en", scopedContext: {} });
}

test("phase31: Home action tiles use learning-cycle CTA vocabulary instead of generic Open labels", () => {
  assert.match(studioSrc, /cta:\s*"Learn"/);
  assert.match(studioSrc, /cta:\s*"Check"/);
  assert.match(studioSrc, /cta:\s*"Submit"/);
  assert.match(studioSrc, /cta:\s*"Revise"/);
  assert.match(studioSrc, /cta:\s*"Try Demo"/);
  assert.match(studioSrc, /\{action\.cta \|\| "View Details"\}/);
});

test("phase31: Overview presents real-use evidence as repo-supported and owner-reported counts", () => {
  assert.match(appSrc, /Repo evidence records nearly 500 early laser cutting and 3D printing submissions/);
  assert.match(appSrc, /owner reports the wider workflow has since handled 1200\+ requests/);
  assert.match(appSrc, /Google Forms and Google Workspace/);
  assert.doesNotMatch(appSrc, /400\+ real submissions/);
});

test("phase31: AI content libraries cover final competition and role questions", () => {
  assert.ok(AI.AI_LIBRARY.CONCEPT_GUIDE_LIBRARY.mortise_tenon);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.teacher_reteach);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.teacher_low_confidence);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.technician_decision_boundary);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.admin_privacy_scale);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.evidence_of_use);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.chatbot_difference);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.equity_access);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.limitations);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.teacher_technician_roles);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.demo_data);
});

test("phase31: Ask Coach explains why the product is not just a chatbot", async () => {
  const r = await ask("How is it different from a chatbot?");
  assert.ok(!r.refused);
  assert.match(r.text, /embedded|real DT tasks|pre-submit|revision/i);
  assert.match(r.text, /bounded|human|workflow decisions/i);
});

test("phase31: Ask Coach answers real-use evidence with safe count wording", async () => {
  const r = await ask("How many submissions did the original dashboard support?");
  assert.ok(!r.refused);
  assert.match(r.text, /nearly 500 early laser cutting and 3D printing submissions/i);
  assert.match(r.text, /owner reports.*1200\+ fabrication requests/i);
  assert.match(r.text, /Google Forms|Google Workspace|real request process/i);
});

test("phase31: Ask Coach keeps fabrication decisions human-controlled", async () => {
  const r = await ask("Does AI approve production?");
  assert.ok(!r.refused);
  assert.match(r.text, /No|not/i);
  assert.match(r.text, /teacher|technician|human/i);
  assert.match(r.text, /approve|reject|production|decision/i);
});

test("phase31: Ask Coach provides role-specific teacher reteaching guidance", async () => {
  const r = await ask("What misconception should I reteach first?");
  assert.ok(!r.refused);
  assert.match(r.text, /misconception|reteach|concept/i);
  assert.match(r.text, /issue|revision|Teacher learning pulse|five-minute/i);
  assert.match(r.text, /not.*grade|human teaching|teacher/i);
});

test("phase31: Ask Coach answers demo-data privacy questions without exposing real data", async () => {
  const r = await ask("Is the demo using real student data?");
  assert.ok(!r.refused);
  assert.match(r.text, /sample data|demo-safe|public demo/i);
  assert.match(r.text, /privacy|identities|private data/i);
});

test("phase31: Ask Coach covers joint-fit language used in DT making", async () => {
  const r = await ask("What is mortise and tenon joint fit?");
  assert.ok(!r.refused);
  assert.match(r.text, /joint|slot|tab|tenon|mortise/i);
  assert.match(r.text, /fit|material thickness|kerf|tolerance/i);
});

test("phase31: Apps Script known-answer guard mirrors final judge and role coverage", () => {
  assert.match(aiServerSrc, /different from a chatbot/);
  assert.match(aiServerSrc, /owner reports the wider DT request workflow has since handled 1200\+ fabrication requests/);
  assert.match(aiServerSrc, /AI does not approve, reject, schedule, or fabricate work/);
  assert.match(aiServerSrc, /public demo uses sample data/i);
  assert.match(aiServerSrc, /what misconception should i reteach/);
  assert.match(aiServerSrc, /role of teachers/);
});

export default tests;
