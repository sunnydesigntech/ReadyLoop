import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("responsive role layout: shared role shell supports laptop and narrow layouts", () => {
  [
    "grid-template-columns: minmax(176px, 220px) minmax(0, 1fr) minmax(300px, 360px)",
    "@media (max-width: 1180px)",
    "@media (max-width: 980px)",
    ".dt-role-right-rail",
    ".dt-role-right-rail .dt-role-table-row",
    ".dt-role-sidebar",
    ".dt-role-main",
  ].forEach(text => assert.ok(cssSrc.includes(text), `missing ${text}`));
});

test("responsive role layout: role cards avoid crushed columns", () => {
  assert.match(cssSrc, /\.dt-role-stat-grid[\s\S]*repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(cssSrc, /\.dt-role-cluster-grid[\s\S]*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(cssSrc, /\.dt-role-hero[\s\S]*minmax\(0, 1fr\)/);
  assert.match(cssSrc, /\.dt-teaching-studio-grid[\s\S]*minmax\(250px, 0\.85fr\)/);
});

export default tests;
