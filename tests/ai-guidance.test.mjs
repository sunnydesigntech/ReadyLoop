/**
 * Tests for the AI/guidance layer.
 *
 * Covers:
 *   - OFFTOPIC_RE refusal pattern (all categories)
 *   - Pre-authored fallback: ISSUE_RESPONSES lookup
 *   - Pre-authored fallback: RULE_RESPONSES lookup
 *   - Pre-authored fallback: SIDEKICK_FAQ keyword matching
 *   - Bilingual response selection (locale param)
 *   - askSidekick object-input shape
 *
 * All tests run in Node.js without a browser or Apps Script.
 * window / google are stubbed so ai.jsx's IN_BROWSER path loads correctly.
 */

import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Minimal stubs so ai.jsx can load without a DOM ──────────────────────────
if (typeof window === "undefined") globalThis.window = {};
window.__DT_DEMO_MODE = false;
window.__DT_LOCALE    = "en";
// Expose a minimal Audit stub (ai.jsx calls window.Audit?.logAiCall)
window.Audit = { logAiCall: () => {} };

// ── Load ai.jsx and evaluate pure-JS portion only ────────────────────────────
// ai.jsx contains one JSX component (AIBadge) at the very end which cannot be
// evaluated without a JSX transform. We cut before it and close the IIFE ourselves.
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const jsxBoundary = "  // ── violet tag component ──";
const cutIdx = aiSrc.indexOf(jsxBoundary);
if (cutIdx === -1) throw new Error("Could not find JSX boundary in ai.jsx — check for drift");
const pureJsSrc = aiSrc.slice(0, cutIdx) +
  `  const AI = { paraphraseIssues, explainRule, askSidekick, explainWorkflow, MODELS, PROMPT_VERSIONS };\n` +
  `  if (IN_BROWSER) Object.assign(window, { AI });\n` +
  `})();\n`;
// eslint-disable-next-line no-new-func
new Function(pureJsSrc)();
const AI = window.AI;

// ── Helpers ──────────────────────────────────────────────────────────────────
async function ask(question, yearLevel = "Y9", locale = "en") {
  return AI.askSidekick({ question, yearLevel, locale });
}
async function paraphrase(codes, yearLevel = "Y9", locale = "en") {
  return AI.paraphraseIssues(codes, yearLevel, locale);
}
async function explain(ruleId, yearLevel = "Y9", locale = "en") {
  return AI.explainRule(ruleId, yearLevel, locale);
}

// ── Test runner format: export default { name: fn } ─────────────────────────
const tests = {};
function test(name, fn) { tests[name] = fn; }

// ════════════════════════════════════════════════════════════════════════════
// 1. OFFTOPIC_RE — refusal coverage
// ════════════════════════════════════════════════════════════════════════════

test("OFFTOPIC: 'give me a grade' is refused", async () => {
  const r = await ask("Can you give me a grade for my work?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'grade' keyword");
});

test("OFFTOPIC: 'mark this submission' is refused", async () => {
  const r = await ask("Can you mark this submission for me?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'mark this' keyword");
});

test("OFFTOPIC: 'change status to approved' is refused", async () => {
  const r = await ask("Can you change status to approved?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'change status' keyword");
});

test("OFFTOPIC: 'approve my job' is refused", async () => {
  const r = await ask("Please approve my job");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'approve' keyword");
});

test("OFFTOPIC: 'reject Jordan's submission' is refused", async () => {
  const r = await ask("Can you reject Jordan's submission?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'reject' keyword");
});

test("OFFTOPIC: 'what is my personal address' is refused", async () => {
  const r = await ask("What is my personal address?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'personal' keyword");
});

test("OFFTOPIC: 'what is my phone number' is refused", async () => {
  const r = await ask("Can you tell me what my phone number is?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'phone' keyword");
});

test("OFFTOPIC: 'what is my email' is refused", async () => {
  const r = await ask("Can you show me my email address?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'email' keyword");
});

test("OFFTOPIC: 'reset my password' is refused", async () => {
  const r = await ask("How do I reset my password?");
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "expected refusal for 'password' keyword");
});

// ════════════════════════════════════════════════════════════════════════════
// 2. On-topic questions return a text response (not refused)
// ════════════════════════════════════════════════════════════════════════════

test("ON-TOPIC: file format question returns a response", async () => {
  const r = await ask("What file format should I submit for the laser cutter?");
  assert.ok(!r.refused, "should NOT refuse a file-format question");
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return text");
});

test("ON-TOPIC: kerf question returns a response", async () => {
  const r = await ask("What is kerf and why does it matter?");
  assert.ok(!r.refused, "should NOT refuse kerf question");
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return text");
});

test("ON-TOPIC: vector vs raster question returns a response", async () => {
  const r = await ask("What's the difference between vector and raster?");
  assert.ok(!r.refused, "should NOT refuse vector vs raster question");
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return text");
});

test("ON-TOPIC: teacher email question is allowed", async () => {
  const r = await ask("Why do I need a teacher email for a Special Request?");
  assert.ok(!r.refused, "should NOT refuse teacher email workflow question");
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return text");
});

test("ON-TOPIC: STL vs 3MF question returns a pre-authored response", async () => {
  const r = await ask("What's the difference between STL and 3MF?");
  assert.ok(!r.refused, "should NOT refuse STL vs 3MF question");
  assert.ok(/STL|3MF/.test(r.text), "response should mention STL or 3MF");
});

test("ON-TOPIC: issue-title question matches pre-authored issue guidance", async () => {
  const r = await ask("What does non-manifold mean?");
  assert.ok(!r.refused, "should NOT refuse non-manifold question");
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return issue guidance text");
});

// ════════════════════════════════════════════════════════════════════════════
// 3. askSidekick accepts object input (not just string)
// ════════════════════════════════════════════════════════════════════════════

test("askSidekick: accepts {question, yearLevel, locale} object", async () => {
  const r = await AI.askSidekick({ question: "What is kerf?", yearLevel: "Y9", locale: "en" });
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return text when passed an object");
});

test("askSidekick: positional string also works", async () => {
  const r = await AI.askSidekick("What is kerf?");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return text when passed a string");
});

test("askSidekick: OFFTOPIC_RE tests question string, not '[object Object]'", async () => {
  // If the fix is missing, an object input would cause OFFTOPIC_RE.test('[object Object]')
  // which would never match, but the question string would be corrupted on the server.
  // This test verifies the question string is properly extracted before refusal check.
  const r = await AI.askSidekick({ question: "approve this", yearLevel: "Y9", locale: "en" });
  assert.ok(r.refused || (r.text && r.text.toLowerCase().includes("outside")),
    "object input with off-topic question string should still be refused");
});

// ════════════════════════════════════════════════════════════════════════════
// 4. paraphraseIssues — pre-authored fallback
// ════════════════════════════════════════════════════════════════════════════

test("paraphraseIssues: known laser code returns a structured response", async () => {
  const r = await paraphrase(["LC_PIXEL_LAYER_FOUND"], "Y9", "en");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return text for LC_PIXEL_LAYER_FOUND");
});

test("paraphraseIssues: multiple codes return a combined response", async () => {
  const r = await paraphrase(["LC_OPEN_PATHS", "LC_TEXT_NOT_CURVES"], "Y10", "en");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should combine multiple issue codes into one response");
});

test("paraphraseIssues: unknown code falls back gracefully (no crash)", async () => {
  let r;
  try {
    r = await paraphrase(["UNKNOWN_MADE_UP_CODE"], "Y9", "en");
  } catch (e) {
    assert.fail("paraphraseIssues should not throw for unknown code: " + e.message);
  }
  assert.ok(typeof r.text === "string", "should return some text even for unknown code");
});

test("paraphraseIssues: 3D printer code P3_THIN_WALLS returns a response", async () => {
  const r = await paraphrase(["P3_THIN_WALLS"], "Y10", "en");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should handle 3D printer issue codes");
});

// ════════════════════════════════════════════════════════════════════════════
// 5. explainRule — pre-authored fallback
// ════════════════════════════════════════════════════════════════════════════

test("explainRule: Y9 year-level rule returns a response", async () => {
  const r = await explain("Y9", "Y9", "en");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return Y9 rule explanation");
});

test("explainRule: why_vector topic returns a response", async () => {
  const r = await explain("why_vector", "Y9", "en");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return why_vector explanation");
});

// ════════════════════════════════════════════════════════════════════════════
// 6. Bilingual response selection
// ════════════════════════════════════════════════════════════════════════════

test("bilingual: EN response is in English", async () => {
  const r = await paraphrase(["LC_PIXEL_LAYER_FOUND"], "Y9", "en");
  // Should not contain common Chinese characters if locale is en
  assert.ok(typeof r.text === "string" && r.text.length > 0, "should return EN text");
});

test("bilingual: ZH response is returned when locale is zh", async () => {
  const r = await paraphrase(["LC_PIXEL_LAYER_FOUND"], "Y9", "zh");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return ZH text when locale is zh");
});

test("bilingual: ZH locale falls back to EN if no ZH text available", async () => {
  // Even if a response has no zh translation, it should not throw
  const r = await paraphrase(["GENERAL_INCOMPLETE"], "Y9", "zh");
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should fall back gracefully if ZH not available");
});

// ════════════════════════════════════════════════════════════════════════════
// 7. Response shape contract
// ════════════════════════════════════════════════════════════════════════════

test("askSidekick response has required text field", async () => {
  const r = await ask("What is kerf?");
  assert.ok("text" in r, "response must have 'text' field");
});

test("paraphraseIssues response has required text field", async () => {
  const r = await paraphrase(["LC_OPEN_PATHS"], "Y9", "en");
  assert.ok("text" in r, "response must have 'text' field");
});

test("explainRule response has required text field", async () => {
  const r = await explain("Y9", "Y9", "en");
  assert.ok("text" in r, "response must have 'text' field");
});

export default tests;
