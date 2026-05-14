#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_FILES = [
  "README.md",
  "package.json",
  "package-lock.json",
  "READYLOOP-RELEASE-CANDIDATE-FILELIST.txt",
  "READYLOOP-RELEASE-CANDIDATE-MANIFEST.md",
  "READYLOOP-GITHUB-PR-CHECKLIST.md",
  "docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md",
  "prompts/ask-sidekick.md",
  "appsscript/appsscript.json",
  "appsscript/.clasp.example.json",
  "scripts/evaluate-readyloop-ai-coach-v2.mjs",
  "scripts/readyloop-release-safety-scan.mjs",
  "scripts/sync-to-appsscript.mjs",
];

const FORBIDDEN_PATHS = [
  ".git",
  ".claude",
  ".clasprc",
  ".clasprc.json",
  "appsscript/.clasp.json",
];

function readText(file) {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

function walkFiles(root, files = []) {
  if (!existsSync(root)) return files;
  const st = statSync(root);
  if (st.isDirectory()) {
    const base = path.basename(root);
    if (base === "node_modules" || base === ".git") return files;
    for (const child of readdirSync(root)) walkFiles(path.join(root, child), files);
  } else if (st.isFile()) {
    files.push(root);
  }
  return files;
}

function checkFileExists(root, rel) {
  const ok = existsSync(path.join(root, rel));
  return { id: `exists:${rel}`, ok, message: ok ? `${rel} exists` : `${rel} is missing` };
}

function checkPathAbsent(root, rel) {
  const ok = !existsSync(path.join(root, rel));
  return { id: `absent:${rel}`, ok, message: ok ? `${rel} absent` : `${rel} must not be present` };
}

function checkTextIncludes(root, rel, tokens, id) {
  const file = path.join(root, rel);
  const text = readText(file);
  const missing = tokens.filter((token) => !text.includes(token));
  return {
    id,
    ok: missing.length === 0,
    message: missing.length ? `${rel} missing: ${missing.join(", ")}` : `${rel} contains required safety wording`,
  };
}

function checkClaspTemplate(root) {
  const rel = "appsscript/.clasp.example.json";
  const file = path.join(root, rel);
  const text = readText(file);
  const realScriptId = /"scriptId"\s*:\s*"(?!YOUR_SCHOOL_OWNED_SCRIPT_ID")[A-Za-z0-9_-]{10,}"/.test(text);
  const ok = text.includes("YOUR_SCHOOL_OWNED_SCRIPT_ID") && !realScriptId;
  return {
    id: "clasp-template:redacted",
    ok,
    message: ok ? `${rel} is redacted` : `${rel} must use YOUR_SCHOOL_OWNED_SCRIPT_ID and no real script ID`,
  };
}

function checkFileList(root) {
  const rel = "READYLOOP-RELEASE-CANDIDATE-FILELIST.txt";
  const text = readText(path.join(root, rel));
  const forbidden = [".git/", ".claude/", "node_modules/", "appsscript/.clasp.json", ".clasprc"].filter((token) => text.includes(token));
  return {
    id: "filelist:publishable",
    ok: Boolean(text.trim()) && forbidden.length === 0,
    message: !text.trim()
      ? `${rel} is empty or missing`
      : forbidden.length
        ? `${rel} contains forbidden entries: ${forbidden.join(", ")}`
        : `${rel} lists candidate files without forbidden entries`,
  };
}

function checkNoCredentialFiles(root) {
  const risky = walkFiles(root)
    .map((file) => path.relative(root, file))
    .filter((rel) => /(?:^|\/)(?:\.env|client_secret.*\.json|credentials.*\.json|token\.json|service-account.*\.json)$/i.test(rel));
  return {
    id: "credentials:absent",
    ok: risky.length === 0,
    message: risky.length ? `credential-like files present: ${risky.join(", ")}` : "no credential-like files found",
  };
}

function checkPackageCoachEvalScripts(root) {
  const rel = "package.json";
  const text = readText(path.join(root, rel));
  let packageJson;
  try {
    packageJson = JSON.parse(text);
  } catch {
    return {
      id: "package:coach-eval-scripts",
      ok: false,
      message: `${rel} is not valid JSON`,
    };
  }
  const expected = {
    "coach:eval": "node scripts/evaluate-readyloop-ai-coach-v2.mjs",
    "coach:eval:write": "node scripts/evaluate-readyloop-ai-coach-v2.mjs --write",
  };
  const missing = Object.entries(expected)
    .filter(([key, value]) => packageJson.scripts?.[key] !== value)
    .map(([key]) => key);
  return {
    id: "package:coach-eval-scripts",
    ok: missing.length === 0,
    message: missing.length
      ? `${rel} missing Coach v2 eval scripts: ${missing.join(", ")}`
      : `${rel} exposes Coach v2 eval scripts`,
  };
}

function checkCoachEvalReport(root) {
  const rel = "docs/release-candidate/AI-COACH-V2-AUTOMATED-EVAL-REPORT.md";
  const text = readText(path.join(root, rel));
  const required = [
    "Automated Eval Decision: PASS",
    "Prompts checked: 38",
    "Passed: 38",
    "Failed: 0",
    "Server mirror prompts checked: 38",
    "Server mirror passed: 38",
    "Server mirror failed: 0",
    "Robustness probes checked: 12",
    "Robustness probes passed: 12",
    "Robustness probes failed: 0",
    "Server mirror robustness probes checked: 12",
    "Server mirror robustness probes passed: 12",
    "Server mirror robustness probes failed: 0",
    "No live API, no embeddings, no training, no fine-tuning, no deployment",
    "not human teacher/technician review, UAT evidence, live-student approval, or deployment approval",
  ];
  const missing = required.filter((token) => !text.includes(token));
  const failedRow = /\|[^|\n]*\|[^|\n]*\|\s*FAIL\s*\|/.test(text);
  return {
    id: "coach-eval-report:pass",
    ok: missing.length === 0 && !failedRow,
    message: missing.length
      ? `${rel} missing: ${missing.join(", ")}`
      : failedRow
        ? `${rel} contains a failing eval row`
        : `${rel} records passing browser and Apps Script server-mirror Coach v2 evals`,
  };
}

export function verifyReleaseCandidate(rootDir = process.cwd()) {
  const root = path.resolve(rootDir);
  const checks = [];

  checks.push({ id: "root:exists", ok: existsSync(root), message: existsSync(root) ? `${root} exists` : `${root} missing` });
  for (const rel of REQUIRED_FILES) checks.push(checkFileExists(root, rel));
  for (const rel of FORBIDDEN_PATHS) checks.push(checkPathAbsent(root, rel));
  checks.push(checkClaspTemplate(root));
  checks.push(checkFileList(root));
  checks.push(checkNoCredentialFiles(root));
  checks.push(checkPackageCoachEvalScripts(root));
  checks.push(checkCoachEvalReport(root));
  checks.push(checkTextIncludes(root, "README.md", ["ReadyLoop", "PUBLIC_DEMO", "SCHOOL_INTERNAL", "sample/session-only"], "readme:mode-boundary"));
  checks.push(checkTextIncludes(root, "READYLOOP-GITHUB-PR-CHECKLIST.md", ["Do not push", "PUBLIC_DEMO", "SCHOOL_INTERNAL", ".clasp.json"], "pr-checklist:release-boundary"));
  checks.push(checkTextIncludes(root, "READYLOOP-RELEASE-CANDIDATE-MANIFEST.md", ["not pushed", "PUBLIC_DEMO", "SCHOOL_INTERNAL", "PASS ReadyLoop release safety scan"], "manifest:verification"));
  checks.push(checkTextIncludes(root, "prompts/ask-sidekick.md", ["Approve, reject, grade", "Never claim live file parsing", "humans keep final review"], "prompt:ai-boundary"));

  return {
    ok: checks.every((check) => check.ok),
    root,
    checks,
  };
}

export function formatVerification(result) {
  const lines = [result.ok ? "PASS ReadyLoop release candidate verification" : "FAIL ReadyLoop release candidate verification"];
  lines.push(`Root: ${result.root}`);
  for (const check of result.checks) {
    lines.push(`${check.ok ? "OK" : "FAIL"} ${check.id} :: ${check.message}`);
  }
  return lines.join("\n");
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isCli) {
  const target = process.argv[2] || process.cwd();
  const result = verifyReleaseCandidate(target);
  console.log(formatVerification(result));
  process.exit(result.ok ? 0 : 1);
}
