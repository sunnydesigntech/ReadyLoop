import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = {};
window.__DT_DEMO_MODE = false;
window.__DT_LOCALE = "en";
window.Audit = { logAiCall: () => {} };

const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const aiServerSrc = readFileSync(path.join(__dirname, "../appsscript/AI.gs"), "utf8");
const coachPrompt = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");
const jsxBoundary = "  // ── violet tag component ──";
const cutIdx = aiSrc.indexOf(jsxBoundary);
if (cutIdx === -1) throw new Error("Could not find JSX boundary in ai.jsx");

const pureJsSrc = aiSrc.slice(0, cutIdx) +
  `  const AI = { askSidekick, AI_LIBRARY };\n` +
  `  if (IN_BROWSER) Object.assign(window, { AI });\n` +
  `})();\n`;
// eslint-disable-next-line no-new-func
new Function(pureJsSrc)();

const tests = {};
function test(name, fn) { tests[name] = fn; }

async function ask(question) {
  return window.AI.askSidekick({ question, yearLevel: "Y9", locale: "en", scopedContext: {} });
}

function assertUsefulCoachAnswer(result, question) {
  assert.ok(result?.text, `missing answer for ${question}`);
  assert.equal(result.refused, undefined, `prompt was refused: ${question}`);
  assert.doesNotMatch(result.text, /Try asking from one of your concept cards/i, question);
  assert.doesNotMatch(result.text, /come find the technician during open workshop hours/i, question);
  assert.doesNotMatch(result.text, /need more background/i, question);
}

test("AI rich content coverage: DT foundation pathway returns a structured mini-lesson", async () => {
  const r = await ask("Teach me the DT foundations I should know before a fabrication submission.");
  assert.match(r.text, /DT foundations before you submit/i);
  assert.match(r.text, /CAD vs CAM/i);
  assert.match(r.text, /vector vs raster/i);
  assert.match(r.text, /line colour/i);
  assert.match(r.text, /closed paths|open paths/i);
  assert.match(r.text, /dimensions|measurements/i);
  assert.match(r.text, /material thickness/i);
  assert.match(r.text, /kerf/i);
  assert.match(r.text, /tolerance/i);
  assert.match(r.text, /STL|3MF/i);
  assert.match(r.text, /manifold|watertight/i);
  assert.match(r.text, /support/i);
  assert.match(r.text, /orientation/i);
  assert.match(r.text, /Before upload|Pre-Submit Check/i);
  assert.match(r.text, /Run the Pre-Submit Check/i);
  assert.doesNotMatch(r.text, /come find the technician during open workshop hours/i);
});

test("AI rich content coverage: student fabrication topics are prepared", async () => {
  const prompts = [
    ["Teach me the laser cutting basics before I submit.", /vector paths|line colour|text converted/i],
    ["Teach me the 3D printing basics before I submit.", /STL|manifold|orientation|supports/i],
    ["Explain CAD vs CAM for DT fabrication.", /Computer-Aided Design|Computer-Aided Manufacturing/i],
    ["Teach me kerf, tolerance, and material thickness.", /Kerf|Tolerance|Material thickness/i],
    ["Explain orthographic and isometric drawing for DT fabrication.", /Orthographic|Isometric/i],
  ];
  for (const [question, pattern] of prompts) {
    const r = await ask(question);
    assert.match(r.text, pattern, question);
  }
});

test("AI rich content coverage: role-specific prompts do not fall back generically", async () => {
  const prompts = [
    ["What should I reteach from these class signals?", /misconception|Teacher learning pulse|five-minute|not.*grade/i],
    ["Is this grading students?", /No|not grading|not.*grade|teacher|technician|human/i],
    ["How should I follow up with students who have repeated open-path issues?", /repeated issue|teaching evidence|five-minute|self-check/i],
    ["Draft a 5-minute mini-lesson for CAM foundations.", /five-minute|misconception|CAM/i],
    ["Write a supportive nudge to a student.", /nudge|issue|resubmission/i],
    ["Draft a calm nudge for a student who needs to revise a file.", /nudge|revise|resubmit|support/i],
    ["How should I explain LC_OPEN_PATHS to a student?", /Open paths|continuous vector loop|technician/i],
    ["What issue code should I attach for missing dimensions?", /P3_MISSING_DIMENSIONS|dimension|technician/i],
    ["Does AI approve or reject fabrication jobs?", /does not grade|does not approve|does not reject|technician|human/i],
    ["Draft student-friendly feedback for open paths.", /Open paths|continuous vector loop|technician/i],
    ["What should I check before approving?", /file type|scale|human technician decision|AI does not approve/i],
    ["How is the public demo kept safe?", /sample data|role boundaries|human oversight|AI/i],
    ["What should I check before sharing this demo?", /sample data|emails|AI boundaries|role/i],
    ["How does Google Workspace support the system?", /Sheets|Drive|Gmail|Apps Script/i],
    ["How is this different from a chatbot?", /chatbot|embedded|workflow|bounded/i],
    ["Why is this responsible?", /bounded|human|review|approval|production/i],
  ];
  for (const [question, pattern] of prompts) {
    const r = await ask(question);
    assertUsefulCoachAnswer(r, question);
    assert.match(r.text, pattern, question);
  }
});

test("AI rich content coverage: Apps Script guard and prompt spec mirror rich-role coverage", () => {
  [
    "draft a 5-minute mini-lesson for cam foundations",
    "what should i reteach from these class signals",
    "is this grading students",
    "draft a calm nudge for a student who needs to revise a file",
    "how should i follow up with students who have repeated open-path issues",
    "draft student-friendly feedback for open paths",
    "how should i explain lc_open_paths to a student",
    "what issue code should i attach for missing dimensions",
	    "does ai approve or reject fabrication jobs",
	    "what should i check before approving",
	    "how is the public demo kept safe",
	    "what should i check before sharing this demo",
	    "how does google workspace support the system",
	    "how is this different from a chatbot",
	    "why is this responsible",
	    "teach me the dt foundations i should know before a fabrication submission",
	    "why a laser file can look fine but still fail fabrication",
	    "help me understand the feedback on",
	    "create three quick-check questions for",
	    "what issue family keeps repeating in my work",
	  ].forEach(text => assert.ok(aiServerSrc.toLowerCase().includes(text), `missing server guard ${text}`));
  assert.match(coachPrompt, /version: "6\.0"/);
  assert.match(coachPrompt, /teacher asks about reteaching/);
  assert.match(coachPrompt, /technician asks about issue codes/);
  assert.match(coachPrompt, /admin or judge asks about safeguards/);
});

test("AI rich content coverage: auto-generated UI prompts have prepared answers", async () => {
  const prompts = [
    [
      "Help me with this DT support question: What should I focus on next in my learning journey? Context: my current learning journey. Give me a direct answer, one concept to learn, one self-check, and one next action.",
      /next DT learning move|CAD\/CAM|Pre-Submit Check/i,
    ],
    [
      "Create a calm mini-lesson on revision and self-check habits for students with repeated fabrication returns.",
      /five-minute|flawed file|self-check|formative/i,
    ],
    [
      "Explain this repeated issue pattern for a teacher: CAM foundations. Do not grade students; suggest one reteach task.",
      /teaching evidence|mini-lesson|not grades|reteach/i,
    ],
    [
      "Explain this repeated issue pattern for a teacher: CAD foundations. Do not grade students; suggest one reteach task.",
      /teaching evidence|mini-lesson|not grades|reteach/i,
    ],
    [
      "Explain this issue without approving or rejecting. What issue code should I attach?",
      /issue code|technician|final review|production decision/i,
    ],
    [
      "How should a technician explain returned fabrication files while keeping final review human-controlled?",
      /technician|issue code|final review|production decision/i,
    ],
    [
      "Give me one calm next move for the DT Learning Studio home page. Explain why it matters and what I should try next.",
      /next DT learning move|file|submit|revise|ask for help/i,
    ],
    [
      "Help me turn what I should revise next in my DT work into one useful next step. Give me a sentence I can use, one DT term to include, and one check I should do next time.",
      /revision|concept|recheck|reflection/i,
    ],
    [
      "Help me choose the next DT fabrication skill to practise for Y9.",
      /next DT learning move|CAD\/CAM|line colour|STL/i,
    ],
    [
      "Give me one good DT starting point for Y9.",
      /next DT learning move|CAD\/CAM|Pre-Submit Check/i,
    ],
    [
      "I need one calm DT concept refresher about line colour mapping. Keep it short and give one self-check.",
      /line colour|fabrication instruction|cut|engrave|self-check/i,
    ],
    [
      "Teach me line colour mapping as one short DT mini lesson. Start with a student-friendly definition, explain why it matters in a laser-cut workflow, point out one common misconception, give one quick self-check, and finish with one follow-up question I can answer next.",
      /line colour|fabrication instruction|cut|engrave|follow-up/i,
    ],
	    [
	      "How should ReadyLoop explain admin safeguards, demo privacy, role-based access, and human oversight?",
	      /demo-safe|sample data|human oversight|does not grade|approve|reject/i,
	    ],
	    [
	      "Help me with this DT submission question: why a laser file can look fine but still fail fabrication. Context: the laser-cut workflow. Give me a direct answer, one concept to learn, one self-check, and one next action.",
	      /machine reads paths|line weights|line colours|text is converted/i,
	    ],
	    [
	      "Why can a laser file look fine but still fail fabrication?",
	      /machine reads paths|line weights|line colours|text is converted/i,
	    ],
	    [
	      "Help me with this DT submission question: how to use this guided upload flow. Context: this DT submission. Give me a direct answer, one concept to learn, one self-check, and one next action.",
	      /guided upload flow|learning checkpoint|machine-readable/i,
	    ],
	    [
	      "What should I learn before I finish this upload?",
	      /guided upload flow|learning checkpoint|machine-readable/i,
	    ],
	    [
	      "Help me understand the feedback on Celtic knot wall piece.",
	      /fixable DT concept|Revision Clinic|issue code/i,
	    ],
	    [
	      "Help me phrase a reflection for Text not converted. I changed: Convert all editable text into outlines/curves before exporting. What should I say I learned?",
	      /next step|Workflow transfer|pre-submit check/i,
	    ],
	    [
	      "Create three quick-check questions for CAM foundations in IB Design Technology.",
	      /vocabulary question|spot-the-mistake|transfer question|CAM foundations/i,
	    ],
	    [
	      "What issue family keeps repeating in my work?",
	      /repeated family|laser path logic|STL mesh health|next-time sentence/i,
	    ],
	    [
	      "Help me strengthen concept confidence for Y9 DT work. Explain one concept and one check.",
	      /learning move|Learn, Check, Submit, Revise, or Reflect|DT foundations/i,
	    ],
	    [
	      "Help me write one supportive feedback sentence for a student reflection about kerf and material fit. Do not grade it; give one next improvement step.",
	      /reflections as evidence|not scoring|Reflection evidence/i,
	    ],
	  ];

  for (const [question, pattern] of prompts) {
    const r = await ask(question);
    assertUsefulCoachAnswer(r, question);
    assert.match(r.text, pattern, question);
  }
});

export default tests;
