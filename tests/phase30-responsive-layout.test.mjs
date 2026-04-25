import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appBarSrc = readFileSync(path.join(__dirname, "../lib/AppBar.jsx"), "utf8");
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const primitivesSrc = readFileSync(path.join(__dirname, "../lib/primitives.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("phase 30: app bar uses controlled responsive shell instead of wrapped inline flex", () => {
  assert.match(appBarSrc, /className=\{`dt-appbar/);
  assert.match(appBarSrc, /dt-appbar-brand/);
  assert.match(appBarSrc, /dt-appbar-role-scroll/);
  assert.match(appBarSrc, /dt-appbar-actions/);
  assert.match(appBarSrc, /demoLabel = medium \? "Demo" : "Demo — sample data"/);
  assert.doesNotMatch(appBarSrc, /flexWrap:\s*"wrap"/);
  assert.match(cssSrc, /\.dt-appbar\s*\{[\s\S]*grid-template-columns:\s*minmax\(218px,\s*max-content\)\s*auto\s*minmax\(0,\s*1fr\)/);
  assert.match(cssSrc, /\.dt-appbar-role-scroll\s*\{[\s\S]*overflow-x:\s*auto/);
});

test("phase 30: role tabs can be forced into a non-wrapping responsive scroller", () => {
  assert.match(primitivesSrc, /wrap = true/);
  assert.match(primitivesSrc, /flexWrap: wrap \? "wrap" : "nowrap"/);
  assert.match(appBarSrc, /wrap=\{false\}/);
  assert.match(cssSrc, /\.dt-appbar-role-tabs\s*\{[\s\S]*width:\s*max-content/);
  assert.match(cssSrc, /@media \(max-width: 1360px\)[\s\S]*\.dt-appbar-role-tabs button[\s\S]*padding-left:\s*8px !important/);
});

test("phase 30: demo avatar uses readable sample initials instead of placeholder punctuation", () => {
  assert.match(appBarSrc, /: "MI"/);
  assert.doesNotMatch(appBarSrc, /: "\?\?"/);
});

test("phase 30: student shell uses responsive widths and tighter sticky sidebar offset", () => {
  assert.match(cssSrc, /\.dt-studio-shell\s*\{[\s\S]*max-width:\s*min\(1600px,\s*calc\(100vw - 12px\)\)/);
  assert.match(cssSrc, /\.dt-studio-shell\s*\{[\s\S]*grid-template-columns:\s*clamp\(170px,\s*13vw,\s*204px\)\s*minmax\(0,\s*1fr\)/);
  assert.match(cssSrc, /\.dt-studio-sidebar\s*\{[\s\S]*top:\s*64px/);
  assert.match(cssSrc, /\.dt-studio-page-grid\s*\{[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*clamp\(292px,\s*23vw,\s*340px\)/);
});

test("phase 30: Home hero uses clamp sizing to protect first-screen fit", () => {
  assert.match(studioSrc, /className="dt-studio-home-hero-card"/);
  assert.match(studioSrc, /fontSize:\s*"clamp\(28px,\s*2\.25vw,\s*34px\)"/);
  assert.match(studioSrc, /minHeight:\s*compact \? 142 : "clamp\(194px,\s*18vw,\s*232px\)"/);
  assert.match(cssSrc, /\.dt-studio-hero-grid\s*\{[\s\S]*grid-template-columns:\s*minmax\(300px,\s*1\.05fr\)\s*minmax\(300px,\s*0\.95fr\)/);
});

export default tests;
