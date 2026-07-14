import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanText, PUBLIC_DEMO_URL, PUBLIC_DEMO_DEPLOYMENT_ID } from "../scripts/readyloop-release-safety-scan.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("release safety scanner: flags legacy names, personal paths, emails, IDs, and unsafe AI claims", () => {
  const findings = scanText([
    "MakeReady CardQuest HKDSE DSE",
    "Contact real.person@school.edu",
    "/Users/wcchun/private",
    "AKfycbabcdefghijklmnopqrstuvwxyzABCDE",
    'scriptId: "1RealAppsScriptProjectId123456789"',
    'client_secret: "not-for-release"',
    'refresh_token: "not-for-release"',
    '"type": "service_account"',
    "-----BEGIN PRIVATE KEY-----",
    "AI approves jobs and AI fully checks files",
  ].join("\n"), "sample.md");
  const rules = findings.map((f) => f.rule);
  [
    "legacy_name_makeready",
    "legacy_name_cardquest",
    "wrong_curriculum_hkdse",
    "wrong_curriculum_dse",
    "private_email",
    "personal_path",
    "apps_script_deployment_id",
    "config_id_assignment",
    "secret_key_assignment",
    "service_account_json",
    "private_key_marker",
    "unsafe_ai_approves",
    "unsafe_ai_full_file_check",
  ].forEach((rule) => assert.ok(rules.includes(rule), `missing ${rule}`));
});

test("release safety scanner: allowlists the known public demo URL and deployment ID", () => {
  const findings = scanText(`Public demo: ${PUBLIC_DEMO_URL}\nDeployment: ${PUBLIC_DEMO_DEPLOYMENT_ID}`, "release.md");
  assert.equal(findings.filter((f) => f.rule === "apps_script_deployment_id").length, 0);
});

test("release safety scanner: allows boundary wording and inventory guidance", () => {
  const boundary = scanText("Ask whether AI grades, then answer that humans keep grading and approval decisions.", "prompt.md");
  assert.equal(boundary.filter((f) => f.rule === "unsafe_ai_grades").length, 0);

  const inventory = scanText("## Legacy / Exclude Files\nMakeReady, CardQuest, and HKDSE files should be excluded or rewritten. Remove /Users/... paths.", "READYLOOP-CLEAN-RELEASE-INVENTORY.md");
  assert.equal(inventory.length, 0);
});

test("release safety scanner: allows demo placeholders while preserving real-data checks", () => {
  const safe = scanText("Use maya.iqbal@demo.school, pilot.student@sample.readyloop, and 1ReadyLoopPilotReferenceOnly in sample docs. Sheet/Users/Audit is a schema path, not a local path.", "demo.md");
  assert.equal(safe.length, 0);

  const risky = scanText("Use learner@actualschool.edu and /Users/wcchun/private and 1AbCdEfGhIjKlMnOpQrStUvWxYz1234567890", "release.md");
  const rules = risky.map((f) => f.rule);
  assert.ok(rules.includes("private_email"));
  assert.ok(rules.includes("personal_path"));
  assert.ok(rules.includes("google_file_id"));
});

test("release safety scanner: source contains output schema and recommended actions", () => {
  const src = read("scripts/readyloop-release-safety-scan.mjs");
  ["PASS", "FAIL", "matched file", "severity", "recommendedAction"].forEach((token) => {
    assert.ok(src.includes(token) || src.includes(token.replace("matched file", "file")), `missing scanner token ${token}`);
  });
});

test("release docs: inventory, GitHub plan, deployment checklist, and README draft exist", () => {
  [
    "READYLOOP-CLEAN-RELEASE-INVENTORY.md",
    "GITHUB-RELEASE-CLEANUP-PLAN.md",
    "READYLOOP-SCHOOL-OWNED-DEPLOYMENT-CHECKLIST.md",
    "READYLOOP-GITHUB-README-DRAFT.md",
  ].forEach((rel) => {
    assert.ok(existsSync(path.join(root, rel)), `missing ${rel}`);
    const text = read(rel);
    assert.match(text, /PUBLIC_DEMO/);
    assert.match(text, /SCHOOL_INTERNAL/);
  });
});

test("release AI coverage: client, server, and prompt cover safe publishing/setup questions", () => {
  const client = read("lib/ai.jsx").toLowerCase();
  const server = read("appsscript/AI.gs").toLowerCase();
  const prompt = read("prompts/ask-sidekick.md").toLowerCase();
  [
    "how do i publish this safely on github",
    "what files should not be published",
    "what should school it review",
    "how do i deploy this to a school-owned apps script",
    "what should be removed before public release",
    "what are the remaining blockers before real students use it",
    "why are we using sample users first",
    "why can’t this use real student data yet",
  ].forEach((needle) => {
    assert.ok(client.includes(needle), `client missing ${needle}`);
    assert.ok(server.includes(needle), `server missing ${needle}`);
  });
  assert.match(prompt, /github/i);
  assert.match(prompt, /school-owned/i);
});

export default tests;
