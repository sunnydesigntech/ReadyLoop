import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const codeSrc = read("appsscript/Code.gs");
const configSrc = read("appsscript/Config.gs");
const jobsSrc = read("appsscript/Jobs.gs");
const auditSrc = read("appsscript/Audit.gs");
const apiSrc = read("lib/api.jsx");
const adminSrc = read("lib/Admin.jsx");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("school-internal preflight: Apps Script exposes strict pilot readiness status", () => {
  [
    "function ReadyLoop_preflightStatus_",
    "function getReadyLoopPreflightStatus",
    "activeMode",
    "submissionsSheet",
    "auditSheet",
    "DriveApp.getFolderById",
    "readyForStaffPilot",
    "dangerousConfigWarnings",
    "PUBLIC_DEMO_SAFE",
    "READY_FOR_STAFF_PILOT",
    "NOT_READY_FOR_STAFF_PILOT",
  ].forEach((token) => assert.ok(codeSrc.includes(token), `missing preflight token: ${token}`));
  assert.match(codeSrc, /currentUser[\s\S]*emailMasked/);
  assert.match(codeSrc, /publicDemoProtection[\s\S]*productionWritesBlocked/);
});

test("school-internal preflight: frontend API and Admin UI surface read-only status", () => {
  assert.match(apiSrc, /getReadyLoopPreflightStatus/);
  assert.match(apiSrc, /preflight:[\s\S]*PUBLIC_DEMO_SAFE/);
  assert.match(adminSrc, /School internal readiness/);
  assert.match(adminSrc, /Controlled staff-pilot preflight/);
  assert.match(adminSrc, /Ready for staff pilot/);
  assert.match(adminSrc, /Public users cannot toggle production mode/);
  assert.match(adminSrc, /Ask Coach about preflight/);
});

test("school-internal preflight: production writes require SCHOOL_INTERNAL and valid headers", () => {
  assert.match(codeSrc, /mode !== 'SCHOOL_INTERNAL'[\s\S]*ReadyLoop submissions only write to Sheets in SCHOOL_INTERNAL mode/);
  assert.match(codeSrc, /ReadyLoop status updates require SCHOOL_INTERNAL mode/);
  assert.match(jobsSrc, /ReadyLoop production submission writes require SCHOOL_INTERNAL mode/);
  assert.match(configSrc, /function ReadyLoop_requireSheetHeaders_/);
  assert.match(jobsSrc, /ReadyLoop_requireSheetHeaders_\(sh, JOB_COLS, 'submissions'\)/);
  assert.match(auditSrc, /ReadyLoop_requireSheetHeaders_\(sh, AUDIT_COLS, 'audit'\)/);
});

test("school-internal preflight: AI covers staff-pilot setup and missing config questions", () => {
  [
    "is this ready for school-internal use",
    "what should we test before students use it",
    "what should be in the uat checklist",
    "why is sheet missing",
    "why is drive reference-only",
    "are emails enabled",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `missing client AI alias: ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `missing server AI alias: ${needle}`);
  });
  assert.match(promptSrc, /school-internal readiness/);
  assert.match(promptSrc, /preflight/);
});

test("school-internal preflight: pilot documentation pack exists", () => {
  [
    "READYLOOP-SCHOOL-INTERNAL-PREFLIGHT.md",
    "READYLOOP-SCHOOL-INTERNAL-PILOT-PLAN.md",
    "READYLOOP-SHEET-SCHEMA.md",
    "READYLOOP-UAT-CHECKLIST.md",
  ].forEach((rel) => {
    const full = path.join(root, rel);
    assert.ok(existsSync(full), `missing doc: ${rel}`);
    const text = read(rel);
    assert.match(text, /PUBLIC_DEMO/);
    assert.match(text, /SCHOOL_INTERNAL/);
    assert.match(text, /UAT|staff pilot|preflight/i);
  });
});

export default tests;
