import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

globalThis.window = {};
window.__DT_DEMO_MODE = false;
window.__DT_LOCALE = "en";
window.Audit = { logAiCall: () => {} };

const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const promptSrc = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const aiServerSrc = readFileSync(path.join(__dirname, "../appsscript/AI.gs"), "utf8");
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

test("final readiness: Overview presents ReadyLoop as the competition entry title", () => {
  assert.match(appSrc, /ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication/);
  assert.match(appSrc, /ReadyLoop \/ DT Learning Studio grew from a real Google Forms and Google Workspace DT fabrication request workflow/);
  assert.match(appSrc, /Repo evidence records nearly 500 early laser cutting and 3D printing submissions/);
  assert.match(appSrc, /owner reports the wider workflow has since handled 1200\+ requests/);
  assert.match(appSrc, /role: 'student'/);
  assert.match(appSrc, /Overview remains available from the role switcher/);
  assert.match(appSrc, /demo\/sample data for the AIREA presentation/);
  assert.match(appSrc, /AI does not grade, approve, reject, fabricate work, or replace teachers or technicians/);
});

test("final readiness: prompt explicitly explains ReadyLoop without overclaiming AI", () => {
  assert.match(promptSrc, /ReadyLoop or DT Learning Studio/);
  assert.match(promptSrc, /competition-facing IB Design Technology learning layer/);
  assert.match(promptSrc, /humans keep final review, grading, approval, safety, and production decisions/);
});

test("final readiness: Ask Coach answers ReadyLoop and Stream 1 questions", async () => {
  const r = await ask("How does ReadyLoop fit AIREA Stream 1?");
  assert.ok(!r.refused);
  assert.match(r.text, /ReadyLoop|Stream 1/i);
  assert.match(r.text, /GenAI|learning|revision|educational workflow/i);
  assert.match(r.text, /existing DT submission platform|school system of record|human/i);
});

test("final readiness: Ask Coach explains wrong-answer learning loop", async () => {
  const r = await ask("What happens when a student gets an answer wrong?");
  assert.ok(!r.refused);
  assert.match(r.text, /misconception|concept|refresher|retry|learning moment/i);
  assert.doesNotMatch(r.text, /grade|score|mark/i);
});

test("final readiness: Ask Coach covers exact fabrication readiness questions", async () => {
  const foundations = await ask("Teach me the DT foundations I should know before a fabrication submission.");
  assert.match(foundations.text, /DT foundations before you submit/i);
  assert.match(foundations.text, /CAD vs CAM/i);
  assert.match(foundations.text, /vector vs raster/i);
  assert.match(foundations.text, /line colour/i);
  assert.match(foundations.text, /dimensions|measurements/i);
  assert.match(foundations.text, /material thickness|kerf|tolerance/i);
  assert.match(foundations.text, /STL|3MF|manifold/i);
  assert.match(foundations.text, /support|orientation/i);
  assert.match(foundations.text, /Pre-Submit Check/i);

  const laserBasics = await ask("Teach me the laser cutting basics before I submit.");
  assert.match(laserBasics.text, /Laser cutting basics|vector paths|line colour|text.*outlines|kerf/i);

  const printBasics = await ask("Teach me the 3D printing basics before I submit.");
  assert.match(printBasics.text, /3D printing basics|STL|manifold|wall thickness|supports|orientation/i);

  const cadCam = await ask("Explain CAD vs CAM for DT fabrication.");
  assert.match(cadCam.text, /CAD vs CAM|Computer-Aided Design|Computer-Aided Manufacturing|machine instructions/i);

  const kerfFit = await ask("Teach me kerf, tolerance, and material thickness.");
  assert.match(kerfFit.text, /Kerf|tolerance|material thickness|slot|fit/i);

  const drawing = await ask("Explain orthographic and isometric drawing.");
  assert.match(drawing.text, /Orthographic|Isometric|dimensions|fabrication/i);

  const returned = await ask("Why was my file returned?");
  assert.match(returned.text, /returned|revision point|open paths|line colours|non-manifold|Revision Clinic/i);

  const upload = await ask("How should I check my file before uploading?");
  assert.match(upload.text, /Five-minute check|laser cutting|3D printing|machine/i);

  const line = await ask("Why do line colours matter?");
  assert.match(line.text, /line colour|colour|fabrication instruction|cut|engrave/i);

  const manifold = await ask("Why must an STL be manifold?");
  assert.match(manifold.text, /manifold|watertight|slicer|printable/i);
  assert.doesNotMatch(manifold.text, /^STL: An STL stores/i);
  assert.doesNotMatch(manifold.text, /Upload the editable working file/i);

  const laser = await ask("What should I check before laser cutting?");
  assert.match(laser.text, /vector|open path|duplicate|text|line colour|kerf/i);

  const print = await ask("What should I check before 3D printing?");
  assert.match(print.text, /scale|STL|3MF|manifold|wall|support|orientation/i);
});

test("final readiness: Apps Script known-answer guard mirrors ReadyLoop and readiness aliases", () => {
  [
    "how does readyloop fit airea stream 1",
    "teach me the dt foundations i should know before a fabrication submission",
    "teach me the laser cutting basics before i submit",
    "teach me the 3d printing basics before i submit",
    "explain cad vs cam for dt fabrication",
    "teach me kerf, tolerance, and material thickness",
    "explain orthographic and isometric drawing",
    "why was my file returned",
    "how should i check my file before uploading",
    "what happens when a student gets an answer wrong",
    "why do line colours matter",
    "why must an stl be manifold",
    "what should i check before laser cutting",
    "what should i check before 3d printing",
  ].forEach((text) => assert.ok(aiServerSrc.includes(text), `missing server alias: ${text}`));
});

export default tests;
