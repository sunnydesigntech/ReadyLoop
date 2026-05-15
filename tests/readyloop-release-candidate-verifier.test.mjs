import { strict as assert } from "node:assert";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { verifyReleaseCandidate, formatVerification } from "../scripts/readyloop-verify-release-candidate.mjs";

const tests = {};
function test(name, fn) { tests[name] = fn; }

function makeCandidate(overrides = {}) {
  const root = mkdtempSync(join(tmpdir(), "readyloop-candidate-test-"));
  const write = (rel, text) => {
    const file = join(root, rel);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, text);
  };

  write("README.md", "ReadyLoop PUBLIC_DEMO sample/session-only SCHOOL_INTERNAL");
  write("package.json", JSON.stringify({
    scripts: {
      test: "node tests/run.mjs",
      "coach:eval": "node scripts/evaluate-readyloop-ai-coach-v2.mjs",
      "coach:eval:write": "node scripts/evaluate-readyloop-ai-coach-v2.mjs --write",
    },
  }) + "\n");
  write("package-lock.json", "{}\n");
  write("READYLOOP-RELEASE-CANDIDATE-FILELIST.txt", "README.md\nappsscript/.clasp.example.json\n");
  write("READYLOOP-RELEASE-CANDIDATE-MANIFEST.md", "not pushed PUBLIC_DEMO SCHOOL_INTERNAL PASS ReadyLoop release safety scan");
  write("READYLOOP-GITHUB-PR-CHECKLIST.md", "Do not push PUBLIC_DEMO SCHOOL_INTERNAL .clasp.json");
  write("docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md", [
    "# ReadyLoop AI Coach v2 Automated Eval Report",
    "Automated Eval Decision: PASS",
    "Prompts checked: 42",
    "Passed: 42",
    "Failed: 0",
    "Server mirror prompts checked: 42",
    "Server mirror passed: 42",
    "Server mirror failed: 0",
    "Robustness probes checked: 12",
    "Robustness probes passed: 12",
    "Robustness probes failed: 0",
    "Server mirror robustness probes checked: 12",
    "Server mirror robustness probes passed: 12",
    "Server mirror robustness probes failed: 0",
    "Mode: PUBLIC_DEMO local fallback only. No live API, no embeddings, no training, no fine-tuning, no deployment.",
    "This is automated QA evidence only. It is not human teacher/technician review, UAT evidence, live-student approval, or deployment approval.",
  ].join("\n"));
  write("prompts/ask-sidekick.md", "Approve, reject, grade. Never claim live file parsing. humans keep final review.");
  write("appsscript/appsscript.json", "{}\n");
  write("appsscript/.clasp.example.json", "{\"scriptId\":\"YOUR_SCHOOL_OWNED_SCRIPT_ID\",\"rootDir\":\".\"}\n");
  write("scripts/evaluate-readyloop-ai-coach-v2.mjs", "export {};\n");
  write("scripts/readyloop-release-safety-scan.mjs", "export {};\n");
  write("scripts/sync-to-appsscript.mjs", "export {};\n");

  for (const [rel, text] of Object.entries(overrides)) write(rel, text);
  return root;
}

test("release candidate verifier: passes a complete redacted candidate", () => {
  const root = makeCandidate();
  try {
    const result = verifyReleaseCandidate(root);
    assert.equal(result.ok, true, formatVerification(result));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("release candidate verifier: fails when real clasp config is present", () => {
  const root = makeCandidate({
    "appsscript/.clasp.json": "{\"scriptId\":\"1ForbiddenScriptIdForVerifierOnly123456789\"}\n",
  });
  try {
    const result = verifyReleaseCandidate(root);
    assert.equal(result.ok, false);
    assert.ok(result.checks.some((check) => check.id === "absent:appsscript/.clasp.json" && !check.ok));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("release candidate verifier: fails when safety boundary wording is missing", () => {
  const root = makeCandidate({ "README.md": "ReadyLoop prototype" });
  try {
    const result = verifyReleaseCandidate(root);
    assert.equal(result.ok, false);
    assert.ok(result.checks.some((check) => check.id === "readme:mode-boundary" && !check.ok));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("release candidate verifier: fails when Coach v2 eval scripts are missing", () => {
  const root = makeCandidate({
    "package.json": "{\"scripts\":{\"test\":\"node tests/run.mjs\"}}\n",
  });
  try {
    const result = verifyReleaseCandidate(root);
    assert.equal(result.ok, false);
    assert.ok(result.checks.some((check) => check.id === "package:coach-eval-scripts" && !check.ok));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("release candidate verifier: fails when Coach v2 eval report is stale or failing", () => {
  const root = makeCandidate({
    "docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md": [
      "# ReadyLoop AI Coach v2 Automated Eval Report",
      "Automated Eval Decision: NEEDS_FIXES",
      "Prompts checked: 42",
      "Passed: 37",
      "Failed: 1",
      "Server mirror prompts checked: 42",
      "Server mirror passed: 42",
      "Server mirror failed: 0",
      "| Basic DT identity | what is DT | FAIL | no | model | missing answer | sample |",
    ].join("\n"),
  });
  try {
    const result = verifyReleaseCandidate(root);
    assert.equal(result.ok, false);
    assert.ok(result.checks.some((check) => check.id === "coach-eval-report:pass" && !check.ok));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

export default tests;
