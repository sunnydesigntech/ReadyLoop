import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const appBarSrc = readFileSync(path.join(__dirname, "../lib/AppBar.jsx"), "utf8");
const submissionSrc = readFileSync(path.join(__dirname, "../lib/SubmissionForm.jsx"), "utf8");
const adminSrc = readFileSync(path.join(__dirname, "../lib/Admin.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("phase 26: My Journey steps are real actions, not fake clickable cards", () => {
  assert.match(studioSrc, /const LargeJourneyStepper = \(\{ steps, onStepSelect \}\)/);
  assert.match(studioSrc, /onStepSelect=\{\(step\) => onNavigate\(step\.page, step\.jobId \|\| null\)\}/);
  assert.match(studioSrc, /title: "Understand"[\s\S]*page: "studio"/);
  assert.match(studioSrc, /title: "Check"[\s\S]*page: "presubmit"/);
  assert.match(studioSrc, /title: "Submit"[\s\S]*page: "submit"/);
  assert.match(studioSrc, /title: "Improve"[\s\S]*page: "revision"/);
  assert.match(studioSrc, /title: "Master"[\s\S]*page: "progress"/);
  assert.match(studioSrc, /aria-label=\{`\$\{step\.action \|\| "Open"\} \$\{step\.title\}`\}/);
});

test("phase 26: ReadyLoopCoach modal has accessible close, escape, and backdrop close", () => {
  assert.match(studioSrc, /aria-label="Close ReadyLoop Coach demo"/);
  assert.match(studioSrc, /role="dialog"/);
  assert.match(studioSrc, /aria-modal="true"/);
  assert.match(studioSrc, /event\.key === "Escape"/);
  assert.match(studioSrc, /event\.target === event\.currentTarget/);
  assert.match(studioSrc, /panelRef\.current\?\.focus/);
});

test("phase 26: quick checks require a selected answer and show helper text", () => {
  assert.match(studioSrc, /const canCheck = selected != null/);
  assert.match(studioSrc, /Choose an answer first\./);
  assert.match(studioSrc, /disabled=\{!canCheck\}/);
  assert.match(studioSrc, /aria-pressed=\{active\}/);
  assert.match(studioSrc, /const correct = submitted && index === correctIndex/);
});

test("phase 26: student CTA vocabulary is consistent for coach and demo actions", () => {
  assert.doesNotMatch(studioSrc, /Ask learning guide|Ask me anything|Ask a quick question|Demo the AI coach|Open coach walkthrough|Open now|Start guided upload|Submit a file|Continue check/);
  assert.doesNotMatch(appBarSrc, /Ask learning guide/);
  assert.doesNotMatch(submissionSrc, /Demo the AI coach/);
  assert.match(studioSrc, /Ask Coach/);
  assert.match(studioSrc, /Try Demo/);
  assert.match(studioSrc, /Submit with guidance/);
  assert.match(appBarSrc, /Ask Coach/);
});

test("phase 26: glossary hints cover key student-facing DT terms", () => {
  assert.match(studioSrc, /const TERM_HINTS = \{/);
  [
    "cad",
    "cam",
    "vector",
    "raster",
    "kerf",
    "tolerance",
    "material_thickness",
    "manifold",
    "stl",
    "support",
    "orientation",
    "orthographic",
    "isometric",
    "infill",
    "line_colour",
    "double_lines",
    "open_path",
    "text_to_curves",
  ].forEach((term) => assert.match(studioSrc, new RegExp(`${term}: \\{`)));
  assert.match(studioSrc, /const TermHint = \(\{ term, onOpenAsk \}\)/);
  assert.match(studioSrc, /What this means:/);
});

test("phase 26: student nav remains discoverable on long pages", () => {
  assert.match(cssSrc, /\.dt-studio-sidebar[\s\S]*top: 64px/);
  assert.match(cssSrc, /\.dt-studio-sidebar[\s\S]*overflow: visible/);
  assert.doesNotMatch(cssSrc, /\.dt-studio-sidebar[\s\S]*max-height: calc\(100vh - 96px\)/);
  assert.doesNotMatch(cssSrc, /\.dt-studio-sidebar[\s\S]*overflow-y: auto/);
  assert.match(studioSrc, /const BackToTopButton = \(\{ hidden = false \}\) =>/);
  assert.match(studioSrc, /aria-label="Back to top"/);
});

test("phase 29: floating top control hides behind AI and demo overlays", () => {
  assert.match(appSrc, /askCoachOpen=\{askOpen\}/);
  assert.match(studioSrc, /askCoachOpen = false/);
  assert.match(studioSrc, /<BackToTopButton hidden=\{askCoachOpen \|\| readyLoopDemo\.open\} \/>/);
  assert.match(studioSrc, /if \(hidden \|\| !visible\) return null/);
});

test("phase 26: admin demo privacy masks PII in public/sample mode", () => {
  assert.match(adminSrc, /const adminDemoPrivacyMode_/);
  assert.match(adminSrc, /const maskAdminEmailForDemo_/);
  assert.match(adminSrc, /const maskAdminNameForDemo_/);
  assert.match(adminSrc, /const maskAdminMessageForDisplay_/);
  assert.match(adminSrc, /Demo privacy: emails are masked in this public\/sample view\./);
  assert.match(adminSrc, /displayEmail = privacyMode \? maskAdminEmailForDemo_\(u\.email\) : u\.email/);
  assert.match(adminSrc, /displayActor = privacyMode \? maskAdminEmailForDemo_\(actor\) : actor/);
  assert.match(adminSrc, /maskAdminMessageForDisplay_\(loadError\)/);
  assert.doesNotMatch(adminSrc, /\{loadError\}/);
});

export default tests;
