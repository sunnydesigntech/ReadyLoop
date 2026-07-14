import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";

const iconSource = readFileSync(new URL("../lib/Icon.jsx", import.meta.url), "utf8");
const appsScriptIconSource = readFileSync(new URL("../appsscript/icon_jsx.html", import.meta.url), "utf8");
const libDir = new URL("../lib/", import.meta.url);
const jsxSources = readdirSync(libDir)
  .filter((name) => name.endsWith(".jsx"))
  .map((name) => readFileSync(new URL(name, libDir), "utf8"));

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("icon registry: every statically referenced icon is defined", () => {
  const defined = new Set([...iconSource.matchAll(/case\s+["']([^"']+)["']\s*:/g)].map((match) => match[1]));
  const used = new Set();
  for (const source of jsxSources) {
    for (const match of source.matchAll(/<Icon\b[^>]*\bname=["']([^"']+)["']/g)) used.add(match[1]);
    for (const match of source.matchAll(/\bicon(?:Right)?\s*:\s*["']([^"']+)["']/g)) used.add(match[1]);
  }
  const missing = [...used].filter((name) => !defined.has(name)).sort();
  assert.deepEqual(missing, []);
});

test("icon registry: source and Apps Script mirror expose the same icon set", () => {
  const names = (source) => [...source.matchAll(/case\s+["']([^"']+)["']\s*:/g)].map((match) => match[1]).sort();
  assert.deepEqual(names(appsScriptIconSource), names(iconSource));
});

export default tests;
