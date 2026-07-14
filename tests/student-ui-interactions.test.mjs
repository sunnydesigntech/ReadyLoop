import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const studioSrc = readFileSync(path.join(__dirname, "../lib/StudentStudio.jsx"), "utf8");
const submissionSrc = readFileSync(path.join(__dirname, "../lib/SubmissionForm.jsx"), "utf8");
const studentHomeSrc = readFileSync(path.join(__dirname, "../lib/StudentHome.jsx"), "utf8");
const dataSrc = readFileSync(path.join(__dirname, "../lib/data.jsx"), "utf8");
const roleViewsSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");
const indexHtml = readFileSync(path.join(__dirname, "../appsscript/Index.html"), "utf8");
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const coachPrompt = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("student studio: ReadyLoopCoach demo loop remains wired into the shell", () => {
  assert.match(studioSrc, /ReadyLoopCoachDemoModal/);
  assert.match(studioSrc, /Try Demo/);
  assert.match(studioSrc, /Try coached retry/);
  assert.match(studioSrc, /Check answer/);
});

test("student studio: key secondary CTAs are meaningful and not dead labels", () => {
  assert.match(studioSrc, /onClick=\{\(\) => openSubmissionJob\(latestJob\)\}/);
  assert.match(studioSrc, /<ActivityRow key=\{job\.id\} job=\{job\} onClick=\{\(\) => onOpenJobFromActivity\(job\)\} \/>/);
  assert.match(studioSrc, /Next helpful move/);
  assert.match(studioSrc, /Continue/);
  assert.match(studioSrc, /Revisit these concepts/);
  assert.match(studioSrc, /Browse all concepts/);
  assert.match(studioSrc, /Draft a message/);
  assert.match(studioSrc, /Study common fixes|Study next concept/);
  assert.match(studioSrc, /Turn into next step/);
  assert.match(studioSrc, /Expand common questions/);
  assert.match(studioSrc, /Ask about a support issue/);
  assert.match(studioSrc, /Recent support examples/);
  assert.match(studioSrc, /<Button size="sm" variant="ghost" onClick=\{onClick\}>Revisit<\/Button>/);
});

test("student studio: question-list cards open real follow-up actions", () => {
  assert.match(studioSrc, /const QuestionList = \(\{ questions, onSelect \}\)/);
  assert.match(studioSrc, /const ActivityRow = \(\{ job, onClick \}\)/);
  assert.match(studioSrc, /const SupportTicketRow = \(\{ title, meta, time, onClick \}\)/);
  assert.match(studioSrc, /onSelect=\{\(question\) => onOpenAsk\(question\)\}/);
  assert.match(indexHtml, /<title>DT Learning Studio<\/title>/);
});

test("student studio: AI coach prompt system covers the full Phase 21 content set", () => {
  assert.match(studioSrc, /function coachPromptForConcept_/);
  assert.match(studioSrc, /function coachPromptForIssue_/);
  assert.match(studioSrc, /function coachPromptForPreSubmit_/);
  assert.match(studioSrc, /function coachPromptForSupportDraft_/);
  assert.match(studioSrc, /function coachPromptForReflection_/);
  assert.match(studioSrc, /function coachPromptForFaq_/);
  assert.match(studioSrc, /id: "double-lines"/);
  assert.match(studioSrc, /id: "kerf-fit"/);
  assert.match(studioSrc, /id: "material-thickness"/);
  assert.match(studioSrc, /id: "orthographic-vs-isometric"/);
  assert.match(studioSrc, /id: "pre-submit-matters"/);
  assert.match(studioSrc, /id: "reflection-matters"/);
});

test("student studio: targeted ReadyLoop art is wired into page heroes and support visuals", () => {
  assert.match(studioSrc, /const STUDENT_PAGE_SCENE_ASSETS = \{/);
  assert.match(studioSrc, /heroHomeLearningStudio/);
  assert.match(studioSrc, /heroJourneyProgress/);
  assert.match(studioSrc, /heroStudyStudio/);
  assert.match(studioSrc, /heroPreSubmitCheck/);
  assert.match(studioSrc, /heroSubmissionsTracker/);
  assert.match(studioSrc, /heroRevisionClinic/);
  assert.match(studioSrc, /heroConceptsBrowser/);
  assert.match(studioSrc, /heroProgressGrowth/);
  assert.match(studioSrc, /heroReflectStudio/);
  assert.match(studioSrc, /heroHelpSupport/);
  assert.match(studioSrc, /thumbFixReturned/);
  assert.match(studioSrc, /pathwayLaserCutBasics/);
  assert.match(studioSrc, /pathway3dPrintBasics/);
  assert.match(studioSrc, /pathwayTechnicalDrawing/);
  assert.match(studioSrc, /Revisit these concepts/);
});

test("student studio: phase 22 targeted concept and issue visuals are wired into learning contexts", () => {
  assert.match(studioSrc, /conceptKerfFit/);
  assert.match(studioSrc, /conceptOrthographicVsIsometric/);
  assert.match(studioSrc, /conceptMaterialThicknessTolerance/);
  assert.match(studioSrc, /issueDoubleLinesPreview/);
  assert.match(studioSrc, /issueTextNotConvertedPreview/);
  assert.match(studioSrc, /issueLineColourMismatchPreview/);
  assert.match(studioSrc, /issueSupportOrientationPreview/);
  assert.match(studioSrc, /thumbRevisionLaser/);
  assert.match(studioSrc, /thumbReflectionStudio/);
  assert.match(studioSrc, /coachRobotPointing/);
  assert.match(studioSrc, /function studentAssetKeyForIssue_/);
  assert.match(studioSrc, /<IssueStudyVisual issue=\{selectedIssue\} height=\{132\} \/>/);
  assert.match(studioSrc, /<IssueStudyVisual issue=\{issue\} height=\{138\} \/>/);
});

test("submission flow: stopgap hero art is selected by workflow context", () => {
  assert.match(submissionSrc, /heroGuidedSubmit/);
  assert.match(submissionSrc, /submissionAssetSrc_/);
  assert.match(submissionSrc, /pathway3dPrintBasics/);
  assert.match(submissionSrc, /pathwayLaserCutBasics/);
});

test("student studio: sidekick prompt and fallback stay aligned to phase 21", () => {
  assert.match(aiSrc, /ask_sidekick:\s+"6\.0"/);
  assert.match(aiSrc, /double lines\|duplicate lines/);
  assert.match(aiSrc, /why pre-submit\|why does pre-submit matter/);
  assert.match(aiSrc, /why reflection\|why does reflection matter/);
  assert.match(aiSrc, /draft\.\*message\|write\.\*message\|ask for workshop help/);
  assert.match(aiSrc, /CONCEPT_GUIDE_LIBRARY/);
  assert.match(aiSrc, /SUPPORT_GUIDE_LIBRARY/);
  assert.match(aiSrc, /REFLECTION_GUIDE_LIBRARY/);
  assert.match(aiSrc, /COMPETITION_GUIDE_LIBRARY/);
  assert.match(aiSrc, /QUESTION_BANK_LIBRARY/);
  assert.match(coachPrompt, /version: "6\.0"/);
  assert.match(coachPrompt, /When it fits, shape the answer in this order:/);
});

test("student learning pathways: buttons use specific Ask Coach prompts, not generic fallback", () => {
  [
    "Teach me the DT foundations I should know before a fabrication submission.",
    "Teach me the laser cutting basics before I submit.",
    "Teach me the 3D printing basics before I submit.",
    "Explain CAD vs CAM for DT fabrication.",
    "Teach me kerf, tolerance, and material thickness.",
    "Explain orthographic and isometric drawing for DT fabrication.",
    "Help me learn from my fabrication mistake.",
  ].forEach((prompt) => assert.match(dataSrc, new RegExp(prompt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
  assert.doesNotMatch(dataSrc, /Walk me through a laser-ready file checklist/);
  assert.doesNotMatch(dataSrc, /Walk me through a 3D printability self-check/);
  assert.match(studioSrc, /onSelect=\{\(\) => onOpenAsk\(pathway\.askPrompt/);
  assert.match(studentHomeSrc, /onOpenAsk\(pathway\.askPrompt\)/);
});

test("ask coach panel: seeded learning-pathway prompts auto-answer and preserve readable line breaks", () => {
  assert.match(roleViewsSrc, /autoSentSeedRef/);
  assert.match(roleViewsSrc, /send\(seedQuestion\)/);
  assert.match(roleViewsSrc, /whiteSpace: "pre-wrap"/);
});

test("student studio: learn more and faq affordances open real learning follow-up", () => {
  assert.match(studioSrc, /<FaqRow[\s\S]*onAsk=\{\(\) => onOpenAsk\(faq\.askPrompt \|\| coachPromptForFaq_\(faq\.question\)\)\}/);
  assert.match(studioSrc, /Ask Coach/);
  assert.match(studioSrc, /const openConceptDetail_ = React\.useCallback/);
  assert.match(studioSrc, /scrollIntoView\?\.\(\{ behavior: "smooth", block: "start" \}\)/);
  assert.match(studioSrc, /aria-label=\{`\$\{active \? "View Details" : "Learn Details"\}: \$\{concept\.title\}`\}/);
  assert.match(studioSrc, /View Details/);
  assert.match(studioSrc, /Learn Details/);
  assert.match(studioSrc, /Start guide/);
  assert.match(studioSrc, /Learn about \{issue\.learnLink \|\| issue\.title\}/);
  assert.match(studioSrc, /coachPromptForConceptLesson_\(issue\.learnLink \|\| issue\.title/);
});

export default tests;
