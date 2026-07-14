import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adminSrc = readFileSync(path.join(__dirname, "../lib/Admin.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("admin role UI completion: safeguards hero and tabs are present", () => {
  [
    "dt-admin-shell",
    "dt-admin-page-heading",
    "dt-admin-hero-card",
    "dt-admin-hero-grid",
    "dt-admin-hero-visual",
    "Authorized admin POV · governance & safeguards",
    "Google Workspace layer",
    "School IT & platform administration",
    "ReadyLoop system governance",
    "authorized school IT, digital-learning leadership, or an approved external administrator",
    "School IT / authorized external administrator",
    "Identity & access",
    "Admins manage access and policy; they do not grade students or approve fabrication",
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

test("admin role UI completion: Student-style governance workspace is responsive and coherent", () => {
  [
    "dt-admin-table-card",
    "dt-admin-machine-card",
    "dt-admin-safeguards-layout",
    "dt-admin-safeguards-lead",
    "dt-admin-safeguard-card",
    "Coach guidance",
    "Local deterministic Coach v2 routes",
  ].forEach(text => assert.ok(adminSrc.includes(text), `missing ${text}`));

  [
    ".dt-admin-tabs",
    "position: sticky",
    ".dt-admin-hero-checklist .dt-role-mission-point",
    ".dt-admin-table-card table",
    ".dt-admin-machine-card",
    ".dt-admin-safeguard-card",
  ].forEach(text => assert.ok(cssSrc.includes(text), `missing ${text}`));
});

export default tests;
