#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PUBLIC_DEMO_URL = "https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec";
export const PUBLIC_DEMO_DEPLOYMENT_ID = "AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g";
export const PUBLIC_DEMO_SCRIPT_ID = "1klJEk_uepgEF7nqceMDnSNS0zFGSmKbXlWhQZm7olMq8UjvajevqZm0f";

const DEFAULT_IGNORES = new Set([
  ".git",
  "node_modules",
  ".DS_Store",
]);

const DEFAULT_IGNORED_FILES = new Set([
  "package-lock.json",
  "readyloop-release-safety-scan.mjs",
  "student_assets_jsx.html",
]);

const DEFAULT_IGNORED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
]);

function isInventoryGuidance(file) {
  return /(?:READYLOOP-CLEAN-RELEASE-INVENTORY|GITHUB-RELEASE-CLEANUP-PLAN)\.md$/i.test(file);
}

function allowInventoryGuidanceTerm(_match, file, text, index) {
  if (!isInventoryGuidance(file)) return false;
  const context = text.slice(Math.max(0, index - 140), index + 180).toLowerCase();
  return /legacy|exclude|do-not-publish|do not publish|review-before-publish|remove|rewrite/.test(context);
}

function isBoundedAiClaim(_match, _file, text, index) {
  const before = text.slice(Math.max(0, index - 45), index).toLowerCase();
  const after = text.slice(index, index + 100).toLowerCase();
  const negatedBefore = /\b(?:whether|does\s+not|do\s+not|cannot|can't|never|no|forbids?|avoid|without)\b(?:\W+\w+){0,5}\W*$/.test(before)
    || /\bnot\b(?:\W+\w+){0,2}\W*$/.test(before);
  const boundedAfter = /\b(?:is\s+not\s+allowed|is\s+forbidden|must\s+not|should\s+not|cannot|can't|does\s+not|do\s+not|never)\b/.test(after);
  return negatedBefore || boundedAfter;
}

function isDemoEmail(match) {
  const value = match.toLowerCase();
  return /^(anonymous@public|sample@|test@|demo@)/i.test(match) || value.endsWith("@demo.school") || value.endsWith("@sample.readyloop");
}

function isPlaceholderGoogleId(match) {
  const letterCount = (match.match(/[A-Za-z]/g) || []).length;
  return letterCount < 8 || /(?:ReadyLoop|Demo|Sample|Pilot|ReferenceOnly|Workbook|Uploads)/.test(match);
}

export const SCAN_RULES = [
  { id: "legacy_name_makeready", term: "MakeReady", severity: "high", regex: /MakeReady/g, action: "Remove legacy MakeReady naming from publishable ReadyLoop files.", allow: allowInventoryGuidanceTerm },
  { id: "legacy_name_cardquest", term: "CardQuest", severity: "high", regex: /CardQuest/g, action: "Remove legacy CardQuest naming from publishable ReadyLoop files.", allow: allowInventoryGuidanceTerm },
  { id: "wrong_curriculum_hkdse", term: "HKDSE", severity: "high", regex: /HKDSE/g, action: "Replace HKDSE references with IB Design Technology or remove the file.", allow: allowInventoryGuidanceTerm },
  { id: "wrong_curriculum_dse", term: "DSE", severity: "medium", regex: /\bDSE\b/g, action: "Check whether DSE is a legacy curriculum reference before publishing." },
  { id: "private_email", term: "email address", severity: "high", regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, action: "Remove, mask, or replace real emails with sample/demo addresses.", allow: isDemoEmail },
  { id: "personal_path", term: "/Users path", severity: "high", regex: /(?:^|[\s"'`(])\/Users\/[^\s"'`)]+/g, action: "Remove local filesystem paths before publishing.", allow: (m, file, text, index) => m.trim() === "/Users/..." || allowInventoryGuidanceTerm(m, file, text, index) },
  { id: "apps_script_deployment_id", term: "Apps Script deployment ID", severity: "medium", regex: /AKfycb[A-Za-z0-9_-]{20,}/g, action: "Confirm this deployment ID is intentionally public or move it to setup docs.", allow: (m) => m === PUBLIC_DEMO_DEPLOYMENT_ID },
  { id: "google_file_id", term: "Google file/folder/spreadsheet ID", severity: "medium", regex: /\b1[A-Za-z0-9_-]{25,}\b/g, action: "Confirm Google IDs are sample/public; remove production Sheet or Drive IDs.", allow: (m) => m === PUBLIC_DEMO_SCRIPT_ID || isPlaceholderGoogleId(m) },
  { id: "config_id_assignment", term: "script/spreadsheet/folder ID assignment", severity: "high", regex: /\b(?:scriptId|spreadsheetId|folderId)\b\s*[:=]\s*["'](?!YOUR_|SAMPLE_|DEMO_)[^"']{10,}["']/gi, action: "Move deployment-specific IDs to setup docs or script properties before publishing.", allow: isPlaceholderGoogleId },
  { id: "hardcoded_gmail_recipient", term: "Gmail recipient", severity: "high", regex: /\b(?:to|recipient|emailRecipient|TEST_EMAIL_RECIPIENT)\s*[:=]\s*["'][^"']+@[^"']+["']/gi, action: "Remove hard-coded recipients; use script properties or sample placeholders." },
  { id: "secret_key_assignment", term: "secret/token assignment", severity: "critical", regex: /\b(?:client_secret|refresh_token|access_token|private_key)\b\s*[:=]\s*["'][^"'\r\n]+["']/gi, action: "Remove OAuth tokens, client secrets, private keys, and access tokens from release files.", allow: (m) => /YOUR_|SAMPLE_|DEMO_|PLACEHOLDER/i.test(m) },
  { id: "private_key_marker", term: "private key marker", severity: "critical", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g, action: "Remove private key material from release files." },
  { id: "service_account_json", term: "service account JSON", severity: "critical", regex: /"type"\s*:\s*"service_account"/gi, action: "Remove service account JSON credentials from release files." },
  { id: "unsafe_ai_approves", term: "AI approves", severity: "critical", regex: /AI\s+approves/gi, action: "Rewrite as human approval with AI explanation support only.", allow: isBoundedAiClaim },
  { id: "unsafe_ai_rejects", term: "AI rejects", severity: "critical", regex: /AI\s+rejects/gi, action: "Rewrite as human rejection with AI explanation support only.", allow: isBoundedAiClaim },
  { id: "unsafe_ai_grades", term: "AI grades", severity: "critical", regex: /AI\s+grades/gi, action: "Rewrite as formative support; teachers grade if school policy requires grading.", allow: isBoundedAiClaim },
  { id: "unsafe_ai_schedules", term: "AI schedules", severity: "critical", regex: /AI\s+schedules/gi, action: "Rewrite as human-controlled scheduling/workflow state.", allow: isBoundedAiClaim },
  { id: "unsafe_ai_fabricates", term: "AI fabricates", severity: "critical", regex: /AI\s+fabricates/gi, action: "Rewrite as technician-controlled fabrication.", allow: isBoundedAiClaim },
  { id: "unsafe_ai_full_file_check", term: "AI fully checks files", severity: "critical", regex: /AI\s+fully\s+checks?\s+(?:uploaded\s+)?files?/gi, action: "State that AI cannot fully inspect hidden file contents unless explicit file analysis is implemented.", allow: isBoundedAiClaim },
  { id: "non_demo_marker", term: "production/live data marker", severity: "high", regex: /\b(?:REAL_STUDENT|PRODUCTION_STUDENT|LIVE_STUDENT|real student row|production row)\b/gi, action: "Remove non-demo data markers or isolate them from public release." },
];

function listFiles(target, files = []) {
  if (!existsSync(target)) return files;
  const st = statSync(target);
  const name = path.basename(target);
  if (DEFAULT_IGNORES.has(name)) return files;
  if (st.isDirectory()) {
    for (const child of readdirSync(target)) listFiles(path.join(target, child), files);
  } else if (st.isFile()) {
    if (/\.test\.mjs$/i.test(name)) return files;
    if (DEFAULT_IGNORED_FILES.has(name) || DEFAULT_IGNORED_EXTENSIONS.has(path.extname(name).toLowerCase())) return files;
    files.push(target);
  }
  return files;
}

function expandTargets(cwd, item) {
  if (!item.includes("*")) return [path.resolve(cwd, item)];
  const dir = path.resolve(cwd, path.dirname(item));
  const pattern = path.basename(item)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  const re = new RegExp(`^${pattern}$`);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => re.test(name)).map((name) => path.join(dir, name));
}

export function scanText(text, file = "<inline>", rules = SCAN_RULES) {
  const findings = [];
  for (const rule of rules) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(text))) {
      const value = match[0];
      if (rule.allow && rule.allow(value, file, text, match.index)) continue;
      findings.push({
        file,
        term: rule.term,
        match: value,
        severity: rule.severity,
        rule: rule.id,
        recommendedAction: rule.action,
      });
    }
  }
  return findings;
}

export function scanFiles(paths, options = {}) {
  const cwd = options.cwd || process.cwd();
  const candidates = (paths && paths.length ? paths : [cwd])
    .flatMap((item) => expandTargets(cwd, item))
    .flatMap((item) => listFiles(item));
  const findings = [];
  for (const file of candidates) {
    let text = "";
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    findings.push(...scanText(text, path.relative(cwd, file) || file));
  }
  return {
    ok: findings.length === 0,
    checkedFiles: candidates.length,
    findings,
  };
}

export function formatScanResult(result) {
  const lines = [result.ok ? "PASS ReadyLoop release safety scan" : "FAIL ReadyLoop release safety scan"];
  lines.push(`Checked files: ${result.checkedFiles}`);
  for (const f of result.findings) {
    lines.push(`${f.severity.toUpperCase()} ${f.file} :: ${f.term} :: ${f.match}`);
    lines.push(`  action: ${f.recommendedAction}`);
  }
  return lines.join("\n");
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isCli) {
  const args = process.argv.slice(2);
  const result = scanFiles(args.length ? args : ["lib", "appsscript", "prompts", "scripts", "tests", "READYLOOP-*.md", "README.md"]);
  console.log(formatScanResult(result));
  process.exit(result.ok ? 0 : 1);
}
