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
const coachPrompt = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");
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

async function ask(question) {
  return window.AI.askSidekick({ question, yearLevel: "Y9", locale: "en", scopedContext: {} });
}

test("AI rich content coverage: DT foundation pathway returns a structured mini-lesson", async () => {
  const r = await ask("Teach me the DT foundations I should know before a fabrication submission.");
  assert.match(r.text, /DT foundations before you submit/i);
  assert.match(r.text, /CAD vs CAM/i);
  assert.match(r.text, /vector vs raster/i);
  assert.match(r.text, /line colour/i);
  assert.match(r.text, /closed paths|open paths/i);
  assert.match(r.text, /dimensions|measurements/i);
  assert.match(r.text, /material thickness/i);
  assert.match(r.text, /kerf/i);
  assert.match(r.text, /tolerance/i);
  assert.match(r.text, /STL|3MF/i);
  assert.match(r.text, /manifold|watertight/i);
  assert.match(r.text, /support/i);
  assert.match(r.text, /orientation/i);
  assert.match(r.text, /Before upload|Pre-Submit Check/i);
  assert.match(r.text, /Run the Pre-Submit Check/i);
  assert.doesNotMatch(r.text, /come find the technician during open workshop hours/i);
});

test("AI rich content coverage: student fabrication topics are prepared", async () => {
  const prompts = [
    ["Teach me the laser cutting basics before I submit.", /vector paths|line colour|text converted/i],
    ["Teach me the 3D printing basics before I submit.", /STL|manifold|orientation|supports/i],
    ["Explain CAD vs CAM for DT fabrication.", /Computer-Aided Design|Computer-Aided Manufacturing/i],
    ["Teach me kerf, tolerance, and material thickness.", /Kerf|Tolerance|Material thickness/i],
    ["Explain orthographic and isometric drawing for DT fabrication.", /Orthographic|Isometric/i],
  ];
  for (const [question, pattern] of prompts) {
    const r = await ask(question);
    assert.match(r.text, pattern, question);
  }
});

test("AI rich content coverage: role-specific prompts do not fall back generically", async () => {
  const prompts = [
    ["Draft a 5-minute mini-lesson for CAM foundations.", /five-minute|misconception|CAM/i],
    ["Write a supportive nudge to a student.", /nudge|issue|resubmission/i],
    ["Draft student-friendly feedback for open paths.", /Open paths|continuous vector loop|technician/i],
    ["What should I check before approving?", /file type|scale|human technician decision|AI does not approve/i],
    ["How does Google Workspace support the system?", /Sheets|Drive|Gmail|Apps Script/i],
  ];
  for (const [question, pattern] of prompts) {
    const r = await ask(question);
    assert.match(r.text, pattern, question);
    assert.doesNotMatch(r.text, /Try asking from one of your concept cards/i);
  }
});

test("AI rich content coverage: Apps Script guard and prompt spec mirror rich-role coverage", () => {
  [
    "draft a 5-minute mini-lesson for cam foundations",
    "draft student-friendly feedback for open paths",
    "what should i check before approving",
    "how does google workspace support the system",
    "teach me the dt foundations i should know before a fabrication submission",
  ].forEach(text => assert.ok(aiServerSrc.toLowerCase().includes(text), `missing server guard ${text}`));
  assert.match(coachPrompt, /teacher asks about reteaching/);
  assert.match(coachPrompt, /technician asks about issue codes/);
  assert.match(coachPrompt, /admin or judge asks about safeguards/);
});

export default tests;
