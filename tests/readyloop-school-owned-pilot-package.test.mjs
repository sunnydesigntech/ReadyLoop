import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("school-owned pilot package docs: package, dry-run checklist, and smoke plan exist", () => {
  [
    "READYLOOP-SCHOOL-OWNED-PILOT-PACKAGE.md",
    "READYLOOP-SCHOOL-OWNED-DRY-RUN-CHECKLIST.md",
    "READYLOOP-SCHOOL-PILOT-SMOKE-TESTS.md",
  ].forEach((rel) => assert.ok(existsSync(path.join(root, rel)), `missing ${rel}`));

  const pkg = read("READYLOOP-SCHOOL-OWNED-PILOT-PACKAGE.md");
  assert.match(pkg, /school-owned Apps Script project/i);
  assert.match(pkg, /Jobs[\s\S]*Audit[\s\S]*Users/);
  assert.match(pkg, /READYLOOP_EMAIL_ENABLED=false/);
  assert.match(pkg, /RL-PILOT-\*/);
  assert.match(pkg, /Do not enable `SCHOOL_INTERNAL` on the public demo deployment/);
});

test("school-owned dry-run checklist: exact safe sequence and stop conditions are documented", () => {
  const checklist = read("READYLOOP-SCHOOL-OWNED-DRY-RUN-CHECKLIST.md");
  [
    "getReadyLoopPreflightStatus()",
    "runReadyLoopStaffPilotRehearsal({ dryRun: true, includeSeed: true, includeDriveCheck: true, includeAuditCheck: true })",
    "BLOCKED_BY_CONFIG",
    "BLOCKED_BY_PERMISSION",
    "BLOCKED_BY_SAFETY",
    "FAILED_REHEARSAL",
    "clearReadyLoopPilotSampleData({ dryRun: true })",
  ].forEach((needle) => assert.ok(checklist.includes(needle), `missing ${needle}`));
  assert.match(checklist, /Clear only the listed `RL-PILOT-\*` rows/);
  assert.match(checklist, /Keep `READYLOOP_EMAIL_ENABLED=false`/);
});

test("school pilot smoke tests: student, technician, teacher, and admin UAT paths are covered", () => {
  const smoke = read("READYLOOP-SCHOOL-PILOT-SMOKE-TESTS.md");
  ["Student Smoke Tests", "Technician Smoke Tests", "Teacher Smoke Tests", "Admin Smoke Tests"].forEach((section) => {
    assert.match(smoke, new RegExp(section), `missing ${section}`);
  });
  assert.match(smoke, /submit one `RL-PILOT-\*` laser request/i);
  assert.match(smoke, /send back with issue code plus student-facing note/i);
  assert.match(smoke, /issue trends are formative evidence, not grades/i);
  assert.match(smoke, /Clear only listed `RL-PILOT-\*` rows/i);
});

test("school-owned pilot guidance: Admin copy makes deployment and UAT boundaries explicit", () => {
  const admin = read("lib/Admin.jsx");
  assert.match(admin, /SCHOOL_INTERNAL belongs in a school-owned deployment/);
  assert.match(admin, /real IDs stored in Script Properties, not source files/);
  assert.match(admin, /Run dry-run before seed/);
  assert.match(admin, /use sample users only/);
  assert.match(admin, /keep Gmail preview-only until policy approval/);
  assert.match(admin, /clear only RL-PILOT rows/);
});

test("school-owned pilot guidance: AI client and server cover exact school-pilot prompts", () => {
  const client = read("lib/ai.jsx").toLowerCase();
  const server = read("appsscript/AI.gs").toLowerCase();
  [
    "how do i prepare a school-owned deployment",
    "what should school it do first",
    "what script properties do i need",
    "how do i create the jobs audit and users sheets",
    "when can i seed rl-pilot rows",
    "when can real students use this",
    "why should the public demo stay separate",
    "what should i do if preflight is blocked_by_permission",
    "what should i do if the drive folder is inaccessible",
    "what should i do if gmail is disabled",
    "what should sample students test",
  ].forEach((needle) => {
    assert.ok(client.includes(needle), `client missing ${needle}`);
    assert.ok(server.includes(needle), `server missing ${needle}`);
  });

  assert.match(read("prompts/ask-sidekick.md"), /prepare a school-owned pilot/i);
});

test("school-owned pilot gates: final and real-system audits classify the next rollout gate", () => {
  const finalAudit = read("READYLOOP-FINAL-PRODUCT-HARDENING-AUDIT.md");
  const hardeningAudit = read("READYLOOP-REAL-SYSTEM-HARDENING-AUDIT.md");
  [finalAudit, hardeningAudit].forEach((text) => {
    assert.match(text, /Next Gate: School-Owned Pilot/);
    assert.match(text, /Public demo[\s\S]*READY/);
    assert.match(text, /Clean release candidate[\s\S]*READY_FOR_HUMAN_REVIEW/);
    assert.match(text, /School-owned deployment[\s\S]*CONFIG_READY/);
    assert.match(text, /Staff pilot with sample users[\s\S]*BLOCKED_BY_CONFIG/);
    assert.match(text, /Live student rollout[\s\S]*BLOCKED_BY_POLICY/);
  });
});

test("school-owned pilot safety: public demo and AI boundaries remain protected", () => {
  const combined = [
    read("READYLOOP-SCHOOL-OWNED-PILOT-PACKAGE.md"),
    read("READYLOOP-SCHOOL-OWNED-DRY-RUN-CHECKLIST.md"),
    read("READYLOOP-SCHOOL-PILOT-SMOKE-TESTS.md"),
    read("lib/Admin.jsx"),
    read("lib/ai.jsx"),
    read("appsscript/AI.gs"),
  ].join("\n");
  assert.match(combined, /PUBLIC_DEMO/);
  assert.match(combined, /sample users/i);
  assert.match(combined, /no real student|real student data/i);
  assert.doesNotMatch(combined, /AI approves jobs/i);
  assert.doesNotMatch(combined, /AI grades students/i);
  assert.doesNotMatch(combined, /AI fully checks uploaded files/i);
});

export default tests;
