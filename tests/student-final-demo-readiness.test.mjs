import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(__dirname, "..", rel), "utf8");
const appSrc = read("lib/App.jsx");
const studioSrc = read("lib/StudentStudio.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const needsFixSrc = read("lib/NeedsFixView.jsx");
const roleViewsSrc = read("lib/RoleViews.jsx");
const cssSrc = read("lib/tokens.css");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("student final demo: every learning-loop route remains available", () => {
  ["home", "journey", "studio", "presubmit", "submissions", "revision", "concepts", "progress", "reflect", "help"]
    .forEach(route => assert.ok(appSrc.includes(`"${route}"`), `missing ${route}`));
  ["Learn", "Check", "Submit", "Revise", "Reflect"]
    .forEach(label => assert.ok(studioSrc.includes(label), `missing ${label}`));
});

test("student final demo: connected surfaces share the Student visual system", () => {
  assert.match(submissionSrc, /className="dt-guided-submit-shell"/);
  assert.match(submissionSrc, /className="dt-guided-submit-hero"/);
  assert.match(needsFixSrc, /className="dt-needsfix-shell"/);
  assert.match(roleViewsSrc, /className="dt-status-shell"/);
  [
    ".dt-guided-submit-shell",
    ".dt-needsfix-shell",
    ".dt-status-shell",
    ".dt-guided-submit-hero",
  ].forEach(selector => assert.ok(cssSrc.includes(selector), `missing ${selector}`));
});

test("student final demo: progress language is motivating without inventing evidence", () => {
  assert.doesNotMatch(studioSrc, /Completed 2 lessons/);
  assert.doesNotMatch(studioSrc, /label="Day streak"/);
  assert.doesNotMatch(studioSrc, /label="Current confidence"/);
  assert.match(studioSrc, /readiness signal/);
  assert.match(studioSrc, /Based on visible demo evidence/);
  assert.match(studioSrc, /Open one short concept lesson to start building evidence/);
});

test("student final demo: presentation-critical actions remain real controls", () => {
  [
    "Continue learning",
    "Check before upload",
    "Run pre-submit check",
    "Submit with guidance",
    "Fix returned work",
    "Quick revision challenge",
    "Ask Coach",
    "Back to studio",
    "Ask upload guide",
  ].forEach(label => assert.ok(`${studioSrc}\n${submissionSrc}`.includes(label), `missing ${label}`));
});

export default tests;
