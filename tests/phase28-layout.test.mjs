import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const cssSrc = readFileSync(path.join(__dirname, "../lib/tokens.css"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("phase 28: Home action zone no longer relies on a fixed five-column grid", () => {
  assert.match(cssSrc, /\.dt-studio-action-grid\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(168px,\s*1fr\)\)/);
  assert.match(cssSrc, /@media \(max-width: 1540px\) and \(min-width: 1181px\)[\s\S]*\.dt-studio-action-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.doesNotMatch(cssSrc, /\.dt-studio-action-grid\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
});

test("phase 28: Home lower cards use dedicated responsive grids", () => {
  assert.match(cssSrc, /\.dt-studio-home-lower-grid\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(320px,\s*1fr\)\)/);
  assert.match(cssSrc, /\.dt-studio-home-stats-grid\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(106px,\s*1fr\)\)/);
  assert.match(studioSrc, /className="dt-studio-home-lower-grid"/);
  assert.match(studioSrc, /className="dt-studio-home-stats-grid"/);
});

test("phase 28: action tiles wrap badges and protect text from overflow", () => {
  assert.match(studioSrc, /gridTemplateRows:\s*"auto minmax\(0, 1fr\) auto"/);
  assert.match(studioSrc, /flexWrap:\s*"wrap"/);
  assert.match(studioSrc, /whiteSpace:\s*"normal"/);
  assert.match(studioSrc, /overflowWrap:\s*"anywhere"/);
  assert.match(studioSrc, /minWidth:\s*0/);
});

test("phase 28: sidebar is compact and avoids awkward internal scrollbars", () => {
  assert.match(cssSrc, /\.dt-studio-sidebar\s*\{[^}]*overflow:\s*visible/);
  assert.match(studioSrc, /padding: compact \? "9px 11px" : "10px 12px"/);
  assert.match(studioSrc, /Ask for one concept, one check, or one next move\./);
  assert.match(studioSrc, /<RobotMini compact \/>/);
  assert.match(cssSrc, /\.dt-studio-coach-robot\s*\{[^}]*overflow:\s*visible/);
  assert.match(cssSrc, /\.dt-studio-coach-robot\s*\{[^}]*min-height:\s*118px/);
  assert.doesNotMatch(studioSrc, /dt-studio-coach-robot" style=\{\{ maxHeight/);
  assert.doesNotMatch(cssSrc, /\.dt-studio-coach-robot\s*\{[^}]*max-height/);
});

test("phase 28: student route changes reset scroll in Apps Script iframe contexts", () => {
  assert.match(appSrc, /const scrollAppToTop_ = React\.useCallback/);
  assert.match(appSrc, /document\.scrollingElement\?\.scrollTo/);
  assert.match(appSrc, /window\.requestAnimationFrame\?\.\(scrollNow\)/);
  assert.match(appSrc, /const navigateStudent = React\.useCallback/);
  assert.match(appSrc, /onNavigate=\{navigateStudent\}/);
});

export default tests;
