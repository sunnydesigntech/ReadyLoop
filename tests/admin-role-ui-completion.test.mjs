import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adminSrc = readFileSync(path.join(__dirname, "../lib/Admin.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("admin role UI completion: safeguards hero and tabs are present", () => {
  [
    "dt-admin-shell",
    "dt-admin-page-heading",
    "dt-admin-hero-card",
    "dt-admin-hero-grid",
    "dt-admin-hero-visual",
    "Admin POV · ReadyLoop safeguards",
    "Google Workspace layer over a real DT workflow",
    "Keep demo safety, storage, audit, roles, and AI limits visible before any school-owned rollout.",
    "Check system health",
    "View audit log",
    "AI safeguards",
    "Bounded AI, human-led workflow",
  ].forEach(text => assert.ok(adminSrc.includes(text), `missing ${text}`));
});

test("admin role UI completion: demo privacy and masking remain default-safe", () => {
  assert.match(adminSrc, /maskAdminEmailForDemo_/);
  assert.match(adminSrc, /maskAdminNameForDemo_/);
  assert.match(adminSrc, /Demo privacy: emails are masked/);
  assert.match(adminSrc, /maskAdminMessageForDisplay_\(loadError\)/);
  assert.match(adminSrc, /maskAdminMessageForDisplay_\(loadError\)/);
});

test("admin role UI completion: admin buttons produce bounded demo outcomes", () => {
  [
    "Open spreadsheet",
    "Open Jobs sheet",
    "Open uploads folder",
    "Open Audit sheet",
    "Copy privacy statement",
    "Export audit summary",
    "Export safeguards summary",
    "Ask Coach",
  ].forEach(text => assert.ok(adminSrc.includes(text), `missing ${text}`));
  assert.match(adminSrc, /copyAdminText_/);
  assert.match(adminSrc, /openAdminReference/);
});

test("admin role UI completion: visual polish keeps images readable and cards consistent", () => {
  assert.match(adminSrc, /imageClassName="rl-image--hero-contain"/);
  assert.match(adminSrc, /objectFit:\s*"contain"/);
  assert.match(adminSrc, /dt-admin-stat-card/);
  assert.match(adminSrc, /dt-admin-section-title/);
});

export default tests;
