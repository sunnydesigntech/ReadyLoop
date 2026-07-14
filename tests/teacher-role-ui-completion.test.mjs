import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");
const primitivesSrc = readFileSync(path.join(__dirname, "../lib/primitives.jsx"), "utf8");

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
    "focus the next teaching move before workshop time",
    "Demo workflow active",
    "Sample build sessions",
    "Review class pulse",
    "Plan mini-lesson",
    "Local Coach v2 · no live LLM",
    "Teacher judgement stays final",
    "heroTeacherStudioV3",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
});

test("teacher role UI completion: Teaching Studio prioritizes the new presentation artwork", () => {
  assert.match(roleSrc, /const reteachHeroSrc = roleAssetSrc_\("heroTeacherStudioV3"/);
});

test("teacher role UI completion: public demo copy avoids unverified impact and live-operation claims", () => {
  [
    ["save", "machine time"].join(" "),
    ["Live", "build sessions"].join(" "),
  ].forEach(text => assert.ok(!roleSrc.includes(text), `unsafe or overclaiming copy still present: ${text}`));
});

test("teacher role UI completion: feature guide and local Coach v2 boundaries are explicit", () => {
  [
    "What teachers can do here",
    "Class Pulse",
    "Submission Signals",
    "Reteach Library",
    "Reflection Evidence",
    "How AI Coach works in this demo",
    "Local guidance, not a live chatbot model",
    "Uses local deterministic DT concept routes and public-demo sample context only.",
    "Pattern matched locally, not sent to an external model.",
    "Does not call a live LLM, grade students, approve files, or replace teacher judgement.",
    "No grading or approval",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
});

test("teacher role UI completion: planner actions are functional demo-safe controls", () => {
  [
    "Build mini-lesson",
    "Review student signals",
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
  assert.match(roleSrc, /dt-role-hero dt-role-hero--compact[\s\S]*?dt-role-hero-actions/);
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
  assert.match(roleSrc, /setClusterConcept\(concept\)/);
  assert.match(roleSrc, /dt-teacher-cluster-modal/);
  assert.match(roleSrc, /Turn a repeated return into one calm teaching move\./);
  assert.match(roleSrc, /askTeacherCoach\(concept\.askPrompt\)/);
  assert.match(primitivesSrc, /window\.open\("", "_blank", "width=760,height=640"\)/);
  assert.match(primitivesSrc, /popup\.opener = null/);
  assert.doesNotMatch(primitivesSrc, /window\.open\("", "_blank", "noopener/);
});

test("teacher role UI completion: shared role shell styling exists", () => {
  [
    ".dt-role-shell",
    ".dt-role-sidebar",
    ".dt-role-nav-item",
    ".dt-role-hero",
    ".dt-teaching-studio-grid",
    ".dt-teacher-explainer-grid",
    ".dt-role-coach-image",
    ".dt-role-coach-card--teacher",
    ".dt-role-coach-mode",
    ".dt-role-right-rail",
    ".dt-role-table-row--button",
  ].forEach(text => assert.ok(cssSrc.includes(text), `missing ${text}`));
});

test("teacher role UI completion: follow-up actions fit and Coach uses current artwork", () => {
  assert.match(roleSrc, /roleAssetSrc_\("coachRobotWaveIcon", "coachRobotWave", "coachRobotMiniBadge"\)/);
  assert.match(roleSrc, /roleAssetSrc_\("teacherReflectionEvidenceV2", "teacherReflectionEvidenceVisual"/);
  assert.match(roleSrc, /roleAssetSrc_\("teacherConceptsMapV2", "heroConceptsBrowser"/);
  assert.ok(existsSync(path.join(root, "assets/images/readyloop-dashboard/teacher-reflection-evidence-v2.jpg")));
  assert.ok(existsSync(path.join(root, "assets/images/readyloop-dashboard/teacher-concepts-map-v2.jpg")));
  assert.match(roleSrc, /roleAssetSrc_\("teacherSubmissionSignalsV4", "teacherIssueTrendsVisual", "heroTeacherMonitoring", "heroSubmissionsTracker"\)/);
  assert.match(roleSrc, /alt="ReadyLoop Coach offering bounded teaching guidance"/);
  assert.match(roleSrc, /className="dt-role-table-row dt-teacher-followup-row"/);
  assert.match(roleSrc, /className="dt-teacher-followup-action"/);
  assert.match(cssSrc, /\.dt-teacher-followup-row\s*\{[^}]*grid-template-columns:\s*minmax\(104px,\s*0\.75fr\)\s*minmax\(118px,\s*1fr\)\s*minmax\(0,\s*0\.9fr\)\s*auto;/s);
  assert.match(cssSrc, /\.dt-teacher-followup-table\s*\{[^}]*overflow:\s*hidden;/s);
  assert.match(cssSrc, /\.dt-role-coach-card--teacher\s*\{[^}]*border-top:\s*5px solid var\(--accent\);/s);
});

export default tests;
