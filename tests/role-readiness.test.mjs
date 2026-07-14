import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const adminSrc = readFileSync(path.join(__dirname, "../lib/Admin.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("role readiness: non-student Ask panel does not inherit a student job context", () => {
  assert.match(appSrc, /const currentAskJob = role === "student"/);
  assert.match(appSrc, /askConversationKey/);
  assert.match(roleSrc, /conversationKey/);
  assert.match(appSrc, /role=\{role\}/);
  assert.match(roleSrc, /readyloop_ask_coach_thread_v2/);
  assert.match(roleSrc, /askPanelThreadStorageKey_\(normalizedRole\)/);
  assert.match(roleSrc, /conversationHistory/);
  assert.match(appSrc, /class misconception signals without treating them as grades/);
  assert.match(appSrc, /final review decision human-controlled/);
  assert.match(appSrc, /bounded AI support and human oversight/);
  assert.match(appSrc, /ReadyLoop turns IB Design Technology fabrication submission into a GenAI-supported learning and revision loop/);
});

test("role readiness: Ask Coach empty state uses role-aware prompts and placeholders", () => {
  assert.match(roleSrc, /ASK_PANEL_SUGGESTIONS_BY_ROLE/);
  assert.match(roleSrc, /Teach me the DT foundations I should know before a fabrication submission/);
  assert.match(roleSrc, /What should I reteach/);
  assert.match(roleSrc, /Draft a send-back note/);
  assert.match(roleSrc, /What is the next safe action/);
  assert.match(roleSrc, /How does this fit AIREA Stream 1/);
  assert.match(roleSrc, /Ask Coach about class signals or a reteach plan/);
  assert.match(roleSrc, /Ask Coach about issue wording or review checks/);
  assert.match(roleSrc, /Ask Coach about safeguards, demo data, or operations/);
  assert.match(roleSrc, /Ask Coach about ReadyLoop or responsible AI/);
  assert.match(roleSrc, /Ask Coach about this submission, DT concept, or revision step/);
  assert.match(roleSrc, /Ask Coach about DT concepts, file prep, or fabrication readiness/);
  assert.doesNotMatch(roleSrc, /placeholder="Ask Coach about your job/);
  assert.doesNotMatch(roleSrc, /Ask Coach about this job or issue/);
});

test("role readiness: switching roles resets the viewport to avoid mid-page blank-feeling states", () => {
  assert.match(appSrc, /window\.scrollTo\?\.\(\{ top: 0, left: 0, behavior: "auto" \}\)/);
});

test("role readiness: teacher roster rows do not show fake chevrons", () => {
  const studentRow = roleSrc.slice(
    roleSrc.indexOf("const StudentRow"),
    roleSrc.indexOf("// ============================================================\n// Teacher studio")
  );
  assert.ok(studentRow.includes("evidence"), "student row should show honest static evidence copy");
  assert.ok(!studentRow.includes("chevron-right"), "student row should not show a chevron unless the row opens something");
  assert.match(roleSrc, /window\.open\(`mailto:\$\{s\.email\}\?subject=\$\{subj\}&body=\$\{body\}`\)/);
});

test("role readiness: technician queue still wires human-controlled decisions", () => {
  assert.match(roleSrc, /Approve — ready for queue/);
  assert.match(roleSrc, /Send back with issues/);
  assert.match(roleSrc, /Confirm — send back/);
  assert.match(roleSrc, /Confirm rejection/);
  assert.match(roleSrc, /This is the technician decision point/);
});

test("role readiness: final role POV panels explain ReadyLoop responsibilities", () => {
  assert.match(roleSrc, /Teacher POV · ReadyLoop/);
  assert.match(roleSrc, /Turn workshop feedback into IB DT teaching evidence/);
  assert.match(roleSrc, /Technician POV/);
  assert.match(roleSrc, /Human-controlled fabrication review/);
  assert.match(adminSrc, /Authorized admin POV · governance & safeguards/);
  assert.match(adminSrc, /Google Workspace layer/);
  assert.match(adminSrc, /Teachers retain learning decisions; technicians retain fabrication approval and safety decisions/);
});

test("role readiness: admin user and audit surfaces handle unavailable live data honestly", () => {
  assert.match(adminSrc, /API\.listUsers\(\)[\s\S]*\.catch\(err =>/);
  assert.match(adminSrc, /User management is read-only in this demo surface/);
  assert.match(adminSrc, /API\.listAudit\(\)[\s\S]*\.catch\(err =>/);
  assert.match(adminSrc, /Audit is read-only here/);
});

test("role readiness: overview keeps judge demo paths and bounded-AI framing", () => {
  assert.match(appSrc, /LIVE DEMO PATHWAYS · WHAT JUDGES CAN CLICK/);
  assert.match(appSrc, /Student learning loop/);
  assert.match(appSrc, /Pre-submit check/);
  assert.match(appSrc, /Revision Clinic/);
  assert.match(appSrc, /Teacher dashboard/);
  assert.match(appSrc, /Technician queue/);
  assert.match(appSrc, /Admin safeguards/);
  assert.match(appSrc, /AI does not grade, approve, reject, fabricate work, or replace teachers or technicians/);
});

test("role readiness: mobile preview controls are labelled as non-interactive", () => {
  assert.match(roleSrc, /disabled aria-label="Continue preview only"/);
  assert.match(roleSrc, /Preview only/);
  assert.match(roleSrc, /cursor: "not-allowed"/);
});

export default tests;
