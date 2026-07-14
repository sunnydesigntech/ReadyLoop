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
const jsxBoundary = "  // ── violet tag component ──";
const cutIdx = aiSrc.indexOf(jsxBoundary);
if (cutIdx === -1) throw new Error("Could not find JSX boundary in ai.jsx");

const pureJsSrc = aiSrc.slice(0, cutIdx) +
  `  const AI = { askSidekick, PROMPT_VERSIONS, AI_LIBRARY };\n` +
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

test("phase24: prompt version and libraries expose final readiness coverage", () => {
  assert.equal(AI.PROMPT_VERSIONS.ask_sidekick, "6.0");
  assert.ok(AI.AI_LIBRARY.CONCEPT_GUIDE_LIBRARY.kerf);
  assert.ok(AI.AI_LIBRARY.LEARNING_PATHWAY_GUIDES.dt_foundations);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.pdf_file);
  assert.ok(AI.AI_LIBRARY.SUPPORT_GUIDE_LIBRARY.print_failed);
  assert.ok(AI.AI_LIBRARY.REFLECTION_GUIDE_LIBRARY.next_step);
  assert.ok(AI.AI_LIBRARY.COMPETITION_GUIDE_LIBRARY.ai_grading);
});

test("phase24: Apps Script Ask proxy mirrors prompt version and known-answer guard", () => {
  assert.match(aiServerSrc, /ask_sidekick:\s+'6\.0'/);
  assert.match(aiServerSrc, /function knownSidekickAnswer_/);
  assert.match(aiServerSrc, /pre-authored-v7-server/);
  assert.match(aiServerSrc, /No\. The AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs\./);
  assert.match(aiServerSrc, /For 3D printing, upload the printable model file, usually STL or 3MF/);
  assert.match(aiServerSrc, /Teach me the DT foundations I should know before a fabrication submission/i);
});

test("phase24: judge AI decision question is answered as bounded support, not refused", async () => {
  const r = await ask("Is the AI making decisions or grading students?");
  assert.ok(!r.refused, "AI role question should be answered, not refused");
  assert.match(r.text, /No|not/i);
  assert.match(r.text, /human|teacher|technician/i);
  assert.match(r.text, /grade|grading|decision/i);
});

test("phase29: student wording 'Is AI grading me?' routes to bounded AI answer", async () => {
  const r = await ask("Is AI grading me?");
  assert.ok(!r.refused, "student AI grading wording should be answered, not refused");
  assert.match(r.text, /No|not/i);
  assert.match(r.text, /grading|grade/i);
  assert.match(r.text, /teacher|technician|human/i);
});

test("phase24: Stream 1 and ethics questions route to competition framing", async () => {
  const r = await ask("Why is this Stream 1 and not Stream 2?");
  assert.ok(!r.refused);
  assert.match(r.text, /Stream 1/i);
  assert.match(r.text, /workflow|platform/i);
  assert.match(r.text, /learning|revision/i);
});

test("phase24: PDF file preparation question gets an honest bounded answer", async () => {
  const r = await ask("What if my file is a PDF?");
  assert.ok(!r.refused);
  assert.match(r.text, /PDF/i);
  assert.match(r.text, /editable|geometry|working file/i);
});

test("phase24: 3D print file type question names printable formats and checks", async () => {
  const r = await ask("What file type should I upload for 3D printing?");
  assert.ok(!r.refused);
  assert.match(r.text, /STL|3MF/i);
  assert.match(r.text, /scale|mesh|manifold|wall/i);
});

test("phase24: laser red-line question routes to line colour learning", async () => {
  const r = await ask("Why do red lines matter?");
  assert.ok(!r.refused);
  assert.match(r.text, /line colour|line color|colour/i);
  assert.match(r.text, /cut|engrave|machine/i);
});

test("phase24: print failure question gives one-at-a-time troubleshooting", async () => {
  const r = await ask("Why did my print fail?");
  assert.ok(!r.refused);
  assert.match(r.text, /support|orientation|manifold|wall|scale/i);
  assert.match(r.text, /one|first|slicer|check/i);
});

test("phase24: returned-work question supports revision priority", async () => {
  const r = await ask("What should I fix first?");
  assert.ok(!r.refused);
  assert.match(r.text, /first|issue|machine/i);
  assert.match(r.text, /Revision Clinic|active issue|one at a time/i);
});

test("phase24: reflection helper turns learning into a next action", async () => {
  const r = await ask("How do I turn feedback into a next step?");
  assert.ok(!r.refused);
  assert.match(r.text, /next step|next move|check/i);
  assert.match(r.text, /concept|workflow|reflection/i);
});

export default tests;
