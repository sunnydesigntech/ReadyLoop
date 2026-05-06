import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("teacher role UI completion: role-specific nav and hero match ReadyLoop teaching studio", () => {
  [
    "Home",
    "Class Pulse",
    "Teaching Studio",
    "Submission Signals",
    "Reteach Library",
    "Reflection Evidence",
    "Concepts",
    "Help",
    "Turn workshop feedback into IB DT teaching evidence.",
    "Review class pulse",
    "Plan mini-lesson",
    "AI reteach suggestions ready",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
});

test("teacher role UI completion: planner actions are functional demo-safe controls", () => {
  [
    "Use draft",
    "Edit lesson",
    "Preview slides",
    "Copy plan",
    "Send to class",
    "Save plan",
    "Demo only — this would post to the class learning feed.",
    "Plan saved in demo state.",
    "Editable mini-lesson draft",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
  assert.match(roleSrc, /setSlidePreviewOpen\(true\)/);
  assert.match(roleSrc, /setSavedPlans\(n => n \+ 1\)/);
  assert.match(roleSrc, /copyRoleText_\(currentPlanText, setNotice\)/);
});

test("teacher role UI completion: follow-up, evidence, and reteach library actions open real outcomes", () => {
  [
    "Draft a calm teacher nudge",
    "Open issue cluster",
    "Ask Coach",
    "Create reteach task",
    "Export demo CSV",
    "Create mini-lesson",
    "Affected Students (this week)",
    "Export list",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
  assert.match(roleSrc, /openRoleDemoNote_\(\{ title: `\$\{concept\.title\} issue cluster`/);
  assert.match(roleSrc, /askTeacherCoach\(concept\.askPrompt\)/);
});

test("teacher role UI completion: shared role shell styling exists", () => {
  [
    ".dt-role-shell",
    ".dt-role-sidebar",
    ".dt-role-nav-item",
    ".dt-role-hero",
    ".dt-teaching-studio-grid",
    ".dt-role-right-rail",
    ".dt-role-table-row--button",
  ].forEach(text => assert.ok(cssSrc.includes(text), `missing ${text}`));
});

export default tests;
