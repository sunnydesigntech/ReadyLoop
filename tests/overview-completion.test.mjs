import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("overview completion: visitor page carries the full ReadyLoop competition story", () => {
  [
    "ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication",
    "準備好，先好交 · Learn · Check · Submit · Revise · Reflect",
    "AIREA 2026 · STREAM 1 · TOPIC 6 · EFFECTIVE INTEGRATION OF GENAI TOOLS",
    "IB Design Technology",
    "Repo evidence records nearly 500 early laser cutting and 3D printing submissions",
    "owner reports the wider workflow has since handled 1200+ requests",
    "Google Forms and Google Workspace",
    "PROJECT MAP · FROM REQUEST DASHBOARD TO LEARNING PLATFORM",
    "A real DT request workflow",
    "Students needed help before upload",
    "Workshop feedback becomes pedagogy",
    "Learn",
    "Check",
    "Submit",
    "Revise",
    "Reflect",
    "WHAT IS LIVE, WHAT IS PROTECTED",
    "Public demo today",
    "Not enabled here",
    "School use gate",
    "AI does not grade, approve, reject, fabricate work, or replace teachers or technicians",
    "This page uses demo/sample data for the AIREA presentation. No real student information is shown.",
  ].forEach(text => assert.ok(appSrc.includes(text), `missing ${text}`));
});

test("overview completion: all live demo pathways are wired to actions", () => {
  assert.match(appSrc, /Student learning loop/);
  assert.match(appSrc, /Pre-submit check/);
  assert.match(appSrc, /Revision Clinic/);
  assert.match(appSrc, /Ask Coach/);
  assert.match(appSrc, /Teacher dashboard/);
  assert.match(appSrc, /Technician queue/);
  assert.match(appSrc, /Admin safeguards/);
  assert.match(appSrc, /onJumpTo\("student", \{ name: "home", jobId: null \}\)/);
  assert.match(appSrc, /onJumpTo\("teacher"\)/);
  assert.match(appSrc, /onJumpTo\("technician"\)/);
  assert.match(appSrc, /onJumpTo\("admin"\)/);
  assert.match(appSrc, /onOpenAsk\(OVERVIEW_ASK_PROMPT\)/);
});

export default tests;
