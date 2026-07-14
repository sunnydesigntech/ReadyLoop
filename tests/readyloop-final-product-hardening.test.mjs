import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const studentSrc = read("lib/StudentStudio.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const cssSrc = read("lib/tokens.css");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");
const promptSrc = read("prompts/ask-sidekick.md");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("final product hardening: audit doc classifies product surfaces and blockers", () => {
  const rel = "READYLOOP-FINAL-PRODUCT-HARDENING-AUDIT.md";
  assert.ok(existsSync(path.join(root, rel)), "missing final product hardening audit");
  const text = read(rel);
  ["READY", "NEEDS_SMALL_FIX", "NEEDS_IMPLEMENTATION", "CONFIG_BLOCKED", "INTENTIONALLY_NOT_AUTOMATED"].forEach((status) => {
    assert.match(text, new RegExp(status), `missing ${status}`);
  });
  ["Student", "Technician", "Teacher", "Admin", "AI Agent", "Remaining Blockers"].forEach((section) => {
    assert.match(text, new RegExp(section), `missing section ${section}`);
  });
  assert.match(text, /PUBLIC_DEMO/);
  assert.match(text, /SCHOOL_INTERNAL/);
});

test("final product hardening: student pages have a persistent next-action banner", () => {
  assert.match(studentSrc, /function studentNextActionForPage_/);
  assert.match(studentSrc, /const StudentNextActionBanner/);
  assert.match(studentSrc, /aria-label="Student next action"/);
  assert.match(studentSrc, /what is missing, and one next move|what should I do next based on my progress/i);
  assert.match(studentSrc, /Session progress:/);
  assert.match(studentSrc, /Why am I not ready to submit/);
  assert.match(cssSrc, /\.dt-studio-next-action\s*\{/);
  assert.match(cssSrc, /\.dt-studio-next-action--warn/);
  assert.match(cssSrc, /grid-template-columns:\s*minmax\(0,\s*1fr\) auto/);
  assert.match(cssSrc, /@media[\s\S]*\.dt-studio-next-action[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
});

test("final product hardening: student home does not lead with the returned J-2043 issue banner", () => {
  assert.match(studentSrc, /if \(openRevision && page !== "home"\)/);
  assert.match(studentSrc, /Close the returned issue in \$\{openRevision\.id\}/);
  assert.match(studentSrc, /page === "studio" \|\| page === "concepts" \|\| page === "home" \|\| page === "journey"/);
});

test("final product hardening: status view avoids fake public-demo email and telemetry claims", () => {
  assert.match(roleSrc, /statusExplanation/);
  assert.match(roleSrc, /No production Sheet, private Drive folder, or real email has changed/);
  assert.match(roleSrc, /No real machine slot or email notification is created/);
  assert.match(roleSrc, /without running a real machine or reading machine telemetry/);
  assert.doesNotMatch(roleSrc, /we'll email when it starts/i);
  assert.doesNotMatch(roleSrc, /Progress is coming off the machine telemetry/i);
});

test("final product hardening: AI exact final-product prompts are covered client and server side", () => {
  [
    "what should i do next based on my progress",
    "why am i not ready to submit",
    "can ai check my whole file",
    "why does a technician still review it",
    "why is this action disabled",
    "what should school it review",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `client missing ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `server missing ${needle}`);
  });
  assert.match(promptSrc, /what to do next/);
  assert.match(promptSrc, /progress data is absent/);
});

test("final product hardening: protected safety boundaries remain explicit", () => {
  const combined = [studentSrc, roleSrc, aiSrc, aiServerSrc, promptSrc].join("\n");
  assert.match(combined, /public demo/i);
  assert.match(combined, /human/i);
  assert.doesNotMatch(combined, /AI approves jobs/i);
  assert.doesNotMatch(combined, /AI rejects jobs/i);
  assert.doesNotMatch(combined, /AI grades students/i);
  assert.doesNotMatch(combined, /AI fully checks uploaded files/i);
});

export default tests;
