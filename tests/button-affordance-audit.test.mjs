import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const adminSrc = readFileSync(path.join(__dirname, "../lib/Admin.jsx"), "utf8");
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("button affordance audit: teacher chevrons appear only inside actionable controls", () => {
  assert.match(roleSrc, /className="dt-role-opportunity-row" type="button" onClick/);
  assert.match(roleSrc, /className="dt-role-card-link" onClick/);
  assert.match(roleSrc, /className="dt-role-stat-card" onClick/);
  assert.match(roleSrc, /className="dt-role-table-row dt-role-table-row--button" onClick/);
});

test("button affordance audit: copy/export/send controls are not silent placeholders", () => {
  [
    "copyRoleText_",
    "copyAdminText_",
    "Demo only — this would post to the class learning feed.",
    "Export demo CSV",
    "Export audit summary",
    "Export safeguards summary",
    "Copy student-friendly note",
  ].forEach(text => assert.ok(`${roleSrc}\n${adminSrc}`.includes(text), `missing ${text}`));
});

test("button affordance audit: student quick checks keep selection validation", () => {
  assert.match(studioSrc, /Choose an answer first/);
  assert.match(studioSrc, /disabled=\{!canCheck\}/);
  assert.match(studioSrc, /Check answer/);
});

export default tests;
