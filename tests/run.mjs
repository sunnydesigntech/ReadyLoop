// Plain-Node smoke-test runner. No framework dependency.
// Usage: node tests/run.mjs

import { readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(here).filter(f => f.endsWith(".test.mjs"));

let passed = 0, failed = 0;
const failures = [];

for (const f of files) {
  const mod = await import(pathToFileURL(join(here, f)).href);
  const tests = mod.default || {};
  for (const [name, fn] of Object.entries(tests)) {
    try {
      await fn();
      passed++;
      console.log(`  ok   ${f} · ${name}`);
    } catch (err) {
      failed++;
      failures.push({ file: f, name, err });
      console.log(`  FAIL ${f} · ${name}`);
    }
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
for (const { file, name, err } of failures) {
  console.log(`\n— ${file} · ${name}`);
  console.log(err.stack || err.message);
}
process.exit(failed ? 1 : 0);
