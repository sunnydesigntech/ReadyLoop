import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const serverAiSrc = readFileSync(path.join(__dirname, "../appsscript/AI.gs"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("overview landing: hero and core competition framing are present", () => {
  assert.match(appSrc, /AIREA 2026 · STREAM 1 · USE OF GENAI TOOLS · VICTORIA SHANGHAI ACADEMY/);
  assert.match(appSrc, /ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication/);
  assert.match(appSrc, /準備好，先好交 · Learn · Check · Submit · Revise · Reflect/);
  assert.match(cssSrc, /\.dt-overview-loop-tagline/);
  assert.match(appSrc, /An AI-supported IB Design Technology self-study platform, using real workshop feedback as the teaching material/);
  assert.match(appSrc, /ReadyLoop \/ DT Learning Studio builds on a real school fabrication dashboard/);
  assert.match(appSrc, /more than 500 laser cutting and 3D printing submissions/);
  assert.match(appSrc, /Google Apps Script, Sheets, Drive, and Gmail/);
  assert.match(appSrc, /turning workshop feedback into living IB Design Technology teaching material/);
  assert.match(appSrc, /This page uses demo\/sample data for the AIREA presentation\. No real student information is shown\./);
});

test("overview landing: public demo mode starts on the student dashboard while Overview remains available", () => {
  assert.match(appSrc, /if \(readDemoMode\(\)\) return \{ \.\.\.TWEAKS, role: 'student' \}/);
  assert.match(appSrc, /Overview remains available from the role switcher/);
  assert.match(appSrc, /options=\{\[\["student","Student"\],\["teacher","Teacher"\],\["technician","Technician"\],\["admin","Admin"\],\["demo","Overview"\]\]\}/);
});

test("overview landing: all major preview sections exist", () => {
  [
    "HOW THE SYSTEM WORKS",
    "AI IN THIS SYSTEM",
    "WHAT MAKES THIS PROJECT DIFFERENT",
    "WHO USES IT",
    "LIVE DEMO PATHWAYS · WHAT JUDGES CAN CLICK",
  ].forEach((label) => assert.match(appSrc, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("overview landing: exact stats and workflow steps match the competition preview", () => {
  [
    "Original build",
    "Submissions supported",
    "Workspace tools",
    "Role views",
    "Learning loops",
    'value: "2 days"',
    'value: "500+"',
    'value: "3"',
    'value: "5"',
    'value: "186"',
    'title: "Learn"',
    'title: "Check"',
    'title: "Submit"',
    'title: "Revise"',
    'title: "Reflect"',
  ].forEach((text) => assert.ok(appSrc.includes(text), `missing ${text}`));
});

test("overview landing: demo pathway buttons route to existing app surfaces", () => {
  assert.match(appSrc, /onJumpTo\("student", \{ name: "home", jobId: null \}\)/);
  assert.match(appSrc, /onJumpTo\("student", \{ name: "presubmit", jobId: null \}\)/);
  assert.match(appSrc, /onJumpTo\("student", \{ name: "revision", jobId: "J-2043" \}\)/);
  assert.match(appSrc, /onOpenAsk\(OVERVIEW_ASK_PROMPT\)/);
  assert.match(appSrc, /onJumpTo\("teacher"\)/);
  assert.match(appSrc, /onJumpTo\("technician"\)/);
  assert.match(appSrc, /onJumpTo\("admin"\)/);
});

test("overview landing: old text-heavy overview structure is no longer dominant", () => {
  assert.doesNotMatch(appSrc, /Three ways to experience it/);
  assert.doesNotMatch(appSrc, /How v2 answers the Stream 1 brief/);
  assert.doesNotMatch(appSrc, /Where AI shows up \(and where it doesn't\)/);
});

test("overview landing: responsive layout classes exist for hero, stats, cards, and demo pathways", () => {
  [
    ".dt-overview-shell",
    ".dt-overview-hero",
    ".dt-overview-stats",
    ".dt-overview-main-grid",
    ".dt-overview-workflow-grid",
    ".dt-overview-ai-card",
    ".dt-overview-demo-grid",
    ".dt-overview-path-button",
    "@media (max-width: 1180px)",
    "@media (max-width: 900px)",
    "@media (max-width: 640px)",
  ].forEach((text) => assert.ok(cssSrc.includes(text), `missing ${text}`));
});

test("overview landing: Ask Coach overview prompt and known-answer routing cover judge questions", () => {
  assert.match(appSrc, /Explain how ReadyLoop uses IB Design Technology fabrication submissions as a GenAI-supported learning and revision loop/);
  assert.match(aiSrc, /turns fabrication submission/);
  assert.match(aiSrc, /based on the existing dt dashboard/);
  assert.match(serverAiSrc, /turns fabrication submission/);
  assert.match(serverAiSrc, /based on the existing dt dashboard/);
});

export default tests;
