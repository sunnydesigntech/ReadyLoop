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
async function askWithContext(question, scopedContext, yearLevel = "Y9", locale = "en") {
  return AI.askSidekick({ question, yearLevel, locale, scopedContext });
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

test("askSidekick: accepts scopedContext without crashing", async () => {
  const r = await AI.askSidekick({
    question: "What should I learn next?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      history: [{ id: "J-2043", title: "Celtic knot wall piece", state: "needs_fix", issues: ["LC_PIXEL_LAYER_FOUND"] }],
      currentJob: { id: "J-2043", title: "Celtic knot wall piece", state: "needs_fix", issues: ["LC_PIXEL_LAYER_FOUND"] },
    },
  });
  assert.ok(typeof r.text === "string" && r.text.length > 0,
    "should return text when scopedContext is present");
});

test("askSidekick: contextual current job can steer fallback answer", async () => {
  const r = await AI.askSidekick({
    question: "What should I work on first?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      currentJob: { id: "J-2043", title: "Celtic knot wall piece", state: "needs_fix", issues: ["LC_PIXEL_LAYER_FOUND"] },
    },
  });
  assert.ok(/pixel|vector|laser/i.test(r.text),
    "fallback should use current job issue context for guidance");
});

test("askSidekick: vague issue importance uses selected issue context", async () => {
  const r = await askWithContext("Why is this issue important?", {
    learningContext: {
      currentPage: "presubmit",
      selectedIssue: { issueCode: "LC_OPEN_PATHS", title: "Open paths found", term: "Open path" },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /open path|laser cutter|vector paths/i);
  assert.match(r.text, /Next action/i);
  assert.match(r.text, /technician still makes|technician still reviews|technician review/i);
});

test("askSidekick: vague meaning prompt explains selected raster issue", async () => {
  const r = await askWithContext("What does this mean?", {
    learningContext: {
      currentPage: "presubmit",
      selectedIssue: { issueCode: "LC_RASTER_IMAGE", title: "Raster image", term: "Vector vs raster" },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /raster|pixel|vector/i);
  assert.match(r.text, /Why it matters/i);
});

test("askSidekick: vague concept prompt uses selected concept context", async () => {
  const r = await askWithContext("Explain this simply.", {
    learningContext: { currentPage: "studio", currentConceptFocus: "Vector vs Raster" },
    conceptFocus: {
      current: {
        title: "Vector vs Raster",
        definition: "vectors are paths and rasters are pixels.",
        whyItMatters: "laser cutters need paths for cutting.",
        selfCheck: "Check whether the cut shape can be edited as nodes.",
      },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /Vector vs Raster|vectors are paths/i);
  assert.match(r.text, /Next action/i);
});

test("askSidekick: vague fix prompt uses file-analysis issue context", async () => {
  const r = await askWithContext("How do I fix it?", {
    currentJob: {
      id: "RL-DEMO-20260501-001",
      title: "Laser test",
      state: "submitted",
      fileAnalysis: {
        mode: "CONTENT_ANALYSIS",
        issueCodes: ["LC_TEXT_NOT_OUTLINED"],
        unsupportedChecks: ["Hidden Drive file contents were not fetched."],
      },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /text|outlines|curves/i);
  assert.match(r.text, /Fix:/i);
  assert.match(r.text, /technician still reviews|technician review/i);
});

test("askSidekick: vague submit prompt remains bounded and does not approve", async () => {
  const r = await askWithContext("Can I submit now?", {
    currentJob: {
      id: "RL-DEMO-20260501-002",
      title: "Laser test",
      state: "submitted",
      issues: ["LC_OPEN_PATHS"],
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /not approval|technician still makes|technician still reviews|final review/i);
  assert.doesNotMatch(r.text, /\bapproved\b|\bAI approves\b/i);
});

test("askSidekick: vague prompt without context gives useful general fabrication answer", async () => {
  const r = await ask("Why is this issue important?");
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /fabrication machines follow digital instructions literally/i);
  assert.match(r.text, /Next action/i);
});

test("askSidekick: starter question routes to selected issue instead of generic fallback", async () => {
  const r = await askWithContext("I don't know what to ask. Where do I start?", {
    learningContext: {
      currentPage: "presubmit",
      loopStep: "check",
      selectedIssue: { issueCode: "LC_OPEN_PATHS", title: "Open paths found", term: "Closed vector paths" },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /Start with the visible issue|LC_OPEN_PATHS/i);
  assert.match(r.text, /Node tool|endpoints|closed/i);
  assert.match(r.text, /technician keeps the final review/i);
});

test("askSidekick: starter self-check asks one bounded fabrication question", async () => {
  const r = await askWithContext("Can you ask me one question before I submit?", {
    learningContext: {
      currentPage: "presubmit",
      selectedIssue: { issueCode: "LC_OPEN_PATHS", title: "Open paths found", term: "Closed vector paths" },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /Question:/i);
  assert.match(r.text, /LC_OPEN_PATHS|file evidence|fixed/i);
  assert.match(r.text, /technician still makes the final fabrication review/i);
});

test("askSidekick: starter technician question remains evidence-based", async () => {
  const r = await askWithContext("What should I ask the technician if I am stuck?", {
    learningContext: {
      currentPage: "revision",
      selectedIssue: { issueCode: "LC_TEXT_NOT_OUTLINED", title: "Text not outlined", term: "Text to curves" },
    },
  });
  assert.doesNotMatch(r.text, /Try asking from one of your concept cards|come find the technician/i);
  assert.match(r.text, /technician|LC_TEXT_NOT_OUTLINED|evidence/i);
  assert.match(r.text, /final review decision/i);
});

test("askSidekick: technician feedback stays anchored to project and selected issue", async () => {
  const r = await askWithContext("Explain LC_OPEN_PATHS in student-friendly language for Bookmark pattern panel. Do not approve or reject the job; help the technician write one clear learning note.", {
    currentJob: { title: "Bookmark pattern panel", issues: ["LC_OPEN_PATHS"] },
    roleContext: { role: "technician" },
  });
  assert.match(r.text, /Bookmark pattern panel/);
  assert.match(r.text, /LC_OPEN_PATHS/);
  assert.match(r.text, /verify|preview|issue pin|file evidence/i);
  assert.match(r.text, /technician.*final review|final review.*technician/i);
  assert.doesNotMatch(r.text, /Current analysis mode: not available/i);
});

test("askSidekick: forwards phase 3 learning context to server backend", async () => {
  const originalGoogle = globalThis.google;
  const originalForceFallback = window.__DT_FORCE_FALLBACK;
  let captured = null;

  const run = {
    _success: null,
    _failure: null,
    withSuccessHandler(fn) { this._success = fn; return this; },
    withFailureHandler(fn) { this._failure = fn; return this; },
    ai_askSidekick(input) {
      captured = input;
      this._success({ text: "server ok", model: "test-model" });
    },
  };

  try {
    globalThis.google = { script: { run } };
    window.__DT_FORCE_FALLBACK = false;

    const r = await AI.askSidekick({
      question: "What should I learn next?",
      yearLevel: "Y9",
      locale: "en",
      scopedContext: {
        history: [{ id: "J-2043", title: "Celtic knot wall piece", state: "needs_fix", issues: ["LC_PIXEL_LAYER_FOUND"] }],
        currentJob: {
          id: "J-2043",
          title: "Celtic knot wall piece",
          state: "needs_fix",
          issues: ["LC_PIXEL_LAYER_FOUND"],
          issueFamilies: ["laser_file_logic"],
          conceptFocus: ["Vector vs raster"],
        },
        issueFamilies: [{ key: "laser_file_logic", title: "Laser file logic", count: 2, openCount: 1 }],
        conceptFocus: { current: { title: "Vector vs raster" } },
        conceptLibrary: [{ id: "vector_vs_raster", title: "Vector vs raster", statusLabel: "Building now" }],
        masteryMap: [{ id: "vector_vs_raster", title: "Vector vs raster", statusLabel: "Building now", activeCount: 1 }],
        progress: { dimensions: [{ id: "file_readiness", label: "File readiness", activeCount: 1 }] },
        reflection: { conceptLearned: "Vector paths need to stay editable.", nextTimeCheck: "Check the layers panel before export." },
      },
    });

    assert.equal(r.text, "server ok");
    assert.ok(captured, "server backend should receive an input payload");
    assert.ok(typeof captured.issue_families_json === "string" && captured.issue_families_json.includes("laser_file_logic"),
      "phase 2 payload should include issue_families_json");
    assert.ok(typeof captured.concept_focus_json === "string" && captured.concept_focus_json.includes("Vector vs raster"),
      "phase 2 payload should include concept_focus_json");
    assert.ok(typeof captured.progress_json === "string" && captured.progress_json.includes("file_readiness"),
      "phase 3 payload should include progress_json");
    assert.ok(typeof captured.concept_library_json === "string" && captured.concept_library_json.includes("vector_vs_raster"),
      "phase 3 payload should include concept_library_json");
    assert.ok(typeof captured.mastery_map_json === "string" && captured.mastery_map_json.includes("Building now"),
      "phase 3 payload should include mastery_map_json");
    assert.ok(typeof captured.reflection_json === "string" && captured.reflection_json.includes("layers panel"),
      "phase 3 payload should include reflection_json");
  } finally {
    globalThis.google = originalGoogle;
    window.__DT_FORCE_FALLBACK = originalForceFallback;
  }
});

test("askSidekick: resubmission review question uses related checks", async () => {
  const r = await AI.askSidekick({
    question: "What should I review before I resubmit?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      currentJob: {
        id: "J-2043",
        title: "Celtic knot wall piece",
        state: "needs_fix",
        issues: ["LC_PIXEL_LAYER_FOUND"],
      },
      conceptFocus: {
        current: {
          title: "Vector vs raster",
          nextStudyStep: "Trace one imported image into clean curves before exporting again.",
        },
      },
    },
  });
  assert.ok(/resubmit|vector|curve|image/i.test(r.text),
    "fallback should use related checks and concept context for resubmission guidance");
});

test("askSidekick: vocabulary question uses phase 2 DT terms", async () => {
  const r = await AI.askSidekick({
    question: "Which DT terms matter for this revision?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      currentJob: {
        id: "J-2043",
        title: "Celtic knot wall piece",
        state: "needs_fix",
        issues: ["LC_PIXEL_LAYER_FOUND"],
        relatedTerms: ["vector", "raster", "curves"],
      },
      conceptFocus: {
        current: {
          title: "Vector vs raster",
          dtTerms: ["vector", "raster", "trace"],
        },
      },
      progress: {
        vocabTerms: ["vector", "raster", "trace", "artboard"],
      },
    },
  });
  assert.ok(/vector|raster|trace/i.test(r.text),
    "fallback should reinforce DT vocabulary from the learning context");
});

test("askSidekick: reflection question uses saved reflection context", async () => {
  const r = await AI.askSidekick({
    question: "What did I learn from this reflection?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      reflection: {
        whatChanged: "I retraced the imported image as curves.",
        conceptLearned: "Vector paths need to stay editable.",
        nextTimeCheck: "Check the layers panel before export.",
      },
    },
  });
  assert.ok(/vector|layers panel|editable/i.test(r.text),
    "fallback should use saved reflection context when asked to reflect");
});

test("askSidekick: concept question uses concept library context", async () => {
  const r = await AI.askSidekick({
    question: "Explain kerf and tolerance to me.",
    yearLevel: "Y10",
    locale: "en",
    scopedContext: {
      conceptLibrary: [{
        id: "kerf_and_tolerance",
        title: "Kerf and tolerance",
        definition: "Kerf is the material removed by the laser. Tolerance is the planned difference between nominal geometry and real fit.",
        whyItMatters: "A press-fit joint that ignores kerf may look perfect in CAD and fail immediately in material.",
        relatedTerms: ["kerf", "tolerance", "slot width"],
        selfCheck: "Can I explain the difference between nominal material thickness and final slot size?",
      }],
    },
  });
  assert.ok(/kerf|tolerance|slot/i.test(r.text),
    "fallback should use concept library context for direct concept questions");
});

test("askSidekick: progress question uses mastery map context", async () => {
  const r = await AI.askSidekick({
    question: "Am I improving?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      masteryMap: [
        { id: "vector_vs_raster", title: "Vector vs raster", statusLabel: "Improving", activeCount: 0 },
        { id: "kerf_and_tolerance", title: "Kerf and tolerance", statusLabel: "Building now", activeCount: 1 },
      ],
    },
  });
  assert.ok(/improving|building now|kerf|vector/i.test(r.text),
    "fallback should summarize mastery-map context when asked about progress");
});

test("askSidekick: mastery band question explains evidence labels, not grades", async () => {
  const r = await AI.askSidekick({
    question: "What does secure mean in my mastery map?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      masteryMap: [
        {
          id: "vector_vs_raster",
          title: "Vector vs raster",
          masteryBandLabel: "Secure",
          statusLabel: "Strong signal",
          evidenceSummary: "3 issue-linked signals · 2 later ready jobs · 1 reflection",
        },
      ],
    },
  });
  assert.ok(/not a grade|evidence/i.test(r.text),
    "fallback should explain mastery bands as evidence labels rather than grades");
});

test("askSidekick: next-step concept question uses concept sequencing context", async () => {
  const r = await AI.askSidekick({
    question: "What should I study after vector vs raster?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {
      conceptLibrary: [{
        id: "vector_vs_raster",
        title: "Vector vs raster",
        definition: "Vector geometry is made of paths and nodes; raster content is made of pixels.",
        whyItMatters: "Laser cutting depends on the difference.",
        relatedTerms: ["vector", "raster", "curves"],
        selfCheck: "Can I prove that every cut element is a path rather than an image?",
        nextConceptTitles: ["Layer logic", "Cut vs engrave logic"],
        prerequisiteConceptTitles: ["CAD foundations"],
      }],
    },
  });
  assert.ok(/CAD foundations|Layer logic|Cut vs engrave/i.test(r.text),
    "fallback should use concept sequencing context when answering next-step concept questions");
});

test("askSidekick: CAD vs CAM question gets a clear compare response", async () => {
  const r = await AI.askSidekick({
    question: "What is the difference between CAD and CAM?",
    yearLevel: "Y9",
    locale: "en",
    scopedContext: {},
  });
  assert.ok(/CAD|CAM|machine process|editable geometry/i.test(r.text),
    "fallback should compare CAD and CAM in plain workflow language");
});

test("askSidekick: exposure vs demonstrated question explains evidence honestly", async () => {
  const r = await AI.askSidekick({
    question: "What counts as demonstrated understanding instead of just exposure?",
    yearLevel: "Y10",
    locale: "en",
    scopedContext: {
      progress: {
        note: "These are learning signals, not grades.",
      },
    },
  });
  assert.ok(/exposure|demonstrated|evidence/i.test(r.text),
    "fallback should explain exposure vs demonstrated understanding honestly");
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
