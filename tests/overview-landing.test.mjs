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
  assert.match(appSrc, /AIREA 2026 · STREAM 1 · TOPIC 6 · EFFECTIVE INTEGRATION OF GENAI TOOLS/);
  assert.match(appSrc, /ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication/);
  assert.match(appSrc, /準備好，先好交 · Learn · Check · Submit · Revise · Reflect/);
  assert.match(cssSrc, /\.dt-overview-loop-tagline/);
  assert.match(appSrc, /Meet ReadyLoop: learn, check, submit, revise, and reflect before fabrication/);
  assert.match(appSrc, /ReadyLoop \/ DT Learning Studio grew from a real Google Forms and Google Workspace DT fabrication request workflow/);
  assert.match(appSrc, /Repo evidence records nearly 500 early laser cutting and 3D printing submissions/);
  assert.match(appSrc, /owner reports the wider workflow has since handled 1200\+ requests/);
  assert.match(appSrc, /adds the missing learning layer before submission/);
  assert.match(appSrc, /This page uses demo\/sample data for the AIREA presentation\. No real student information is shown\./);
});

test("overview landing: public demo mode starts on the student dashboard while Overview remains available", () => {
  assert.match(appSrc, /if \(readDemoMode\(\)\) return \{ \.\.\.TWEAKS, role: 'student' \}/);
  assert.match(appSrc, /Overview remains available from the role switcher/);
  assert.match(appSrc, /options=\{\[\["student","Student"\],\["teacher","Teacher"\],\["technician","Technician"\],\["admin","Admin"\],\["demo","Overview"\]\]\}/);
});

test("overview landing: all major preview sections exist", () => {
  [
    "READYLOOP AT A GLANCE · EXPLORE EVERY MAJOR FEATURE",
    "HOW THE SYSTEM WORKS",
    "AI IN THIS SYSTEM",
    "WHAT MAKES THIS PROJECT DIFFERENT",
    "WHO USES IT",
    "PROJECT MAP · FROM REQUEST DASHBOARD TO LEARNING PLATFORM",
    "WHAT IS LIVE, WHAT IS PROTECTED",
    "AIREA JUDGING EVIDENCE SNAPSHOT",
    "LIVE DEMO PATHWAYS · WHAT JUDGES CAN CLICK",
  ].forEach((label) => assert.match(appSrc, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("overview landing: Student-style visual story and primary actions are complete", () => {
  [
    "Start student demo",
    "See the connected loop",
    "Ask ReadyLoop Coach",
    "ONE CONNECTED READYLOOP",
    "From a student question to safer making—and back to learning.",
    "Understand the idea before the machine",
    "Keep workshop decisions human-controlled",
    "Return feedback as learning evidence",
    "heroStudyStudio",
    "heroTechnicianReviewV3",
    "heroTeacherStudioV3",
  ].forEach((text) => assert.ok(appSrc.includes(text), `missing ${text}`));

  [
    ".dt-overview-hero-actions",
    ".dt-overview-section-heading",
    ".dt-overview-story-grid",
    ".dt-overview-story-item",
    ".dt-overview-story-visual",
    ".dt-overview-story-copy",
  ].forEach((text) => assert.ok(cssSrc.includes(text), `missing ${text}`));

  assert.match(appSrc, /scrollIntoView\(\{ behavior: "smooth", block: "start" \}\)/);
  assert.match(appSrc, /<ZoomableImage/);
});

test("overview landing: feature summary links the complete product experience", () => {
  [
    "Study Studio",
    "Pre-Submit Check",
    "Guided Submission",
    "Revision Clinic",
    "ReadyLoop Coach",
    "Teacher Studio",
    "Technician Workspace",
    "System Governance",
    "dt-overview-feature-grid",
    "dt-overview-feature-item",
  ].forEach((text) => {
    const haystack = text.startsWith("dt-") ? cssSrc : appSrc;
    assert.ok(haystack.includes(text), `missing ${text}`);
  });
  assert.match(appSrc, /onJumpTo\("student", \{ name: "studio", jobId: null \}\)/);
  assert.match(appSrc, /onJumpTo\("admin"\)/);
});

test("overview landing: project map explains the complete ReadyLoop system", () => {
  [
    "A real DT request workflow",
    "Students needed help before upload",
    "Workshop feedback becomes pedagogy",
    "The first version used Google Forms, Apps Script, Sheets, Drive, and Gmail",
    "The recurring problem was not only queue management.",
    "ReadyLoop turns common workshop issues into Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect",
    ".dt-overview-project-map-grid",
    ".dt-overview-project-map-item",
  ].forEach((text) => {
    const haystack = text.startsWith(".") ? cssSrc : appSrc;
    assert.ok(haystack.includes(text), `missing ${text}`);
  });
});

test("overview landing: protected demo boundaries are explicit in the overview", () => {
  [
    "Public demo today",
    "Not enabled here",
    "School use gate",
    "No live student data, no real Gmail sending, no private Drive fetch, no production Sheet writes, no live LLM calls",
    "SCHOOL_INTERNAL remains disabled until a school-owned Apps Script project",
    ".dt-overview-boundary-card",
    ".dt-overview-boundary-item",
  ].forEach((text) => {
    const haystack = text.startsWith(".") ? cssSrc : appSrc;
    assert.ok(haystack.includes(text), `missing ${text}`);
  });
});

test("overview landing: AIREA evidence snapshot makes criteria and safety boundaries visible", () => {
  [
    "Problem relevance",
    "Feasible platform",
    "Responsible GenAI",
    "Learning outcome path",
    "Sustainable scale",
    "Topic 6 fit",
    "does not grade, approve, inspect hidden files, or replace staff",
    "school-owned setup evidence, staff UAT, privacy review, and sign-off",
    ".dt-overview-airea-grid",
    ".dt-overview-airea-item",
  ].forEach((text) => {
    const haystack = text.startsWith(".") ? cssSrc : appSrc;
    assert.ok(haystack.includes(text), `missing ${text}`);
  });
});

test("overview landing: exact stats and workflow steps match the competition preview", () => {
  [
    "Original build",
    "Early submissions",
    "Owner-reported requests",
    "Role views",
    "Learning loops",
    'value: "2 days"',
    'value: "500+"',
    'value: "1200+"',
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
    ".dt-overview-project-map-grid",
    ".dt-overview-workflow-grid",
    ".dt-overview-ai-card",
    ".dt-overview-boundary-card",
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
  assert.match(aiSrc, /owner reports the wider DT request workflow has since handled 1200\+ fabrication requests/);
  assert.match(serverAiSrc, /turns fabrication submission/);
  assert.match(serverAiSrc, /based on the existing dt dashboard/);
  assert.match(serverAiSrc, /owner reports the wider DT request workflow has since handled 1200\+ fabrication requests/);
});

export default tests;
