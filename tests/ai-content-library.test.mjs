import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const aiSrc = readFileSync(path.join(__dirname, "../lib/ai.jsx"), "utf8");
const coachPrompt = readFileSync(path.join(__dirname, "../prompts/ask-sidekick.md"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("ai content library: structured concept/support/reflection libraries exist", () => {
  assert.match(aiSrc, /const CONCEPT_GUIDE_LIBRARY = \{/);
  assert.match(aiSrc, /const LEARNING_PATHWAY_GUIDES = \{/);
  assert.match(aiSrc, /const SUPPORT_GUIDE_LIBRARY = \{/);
  assert.match(aiSrc, /const REFLECTION_GUIDE_LIBRARY = \{/);
  assert.match(aiSrc, /const COMPETITION_GUIDE_LIBRARY = \{/);
  assert.match(aiSrc, /const QUESTION_BANK_LIBRARY = \[/);
});

test("ai content library: key DT concept topics are covered", () => {
  [
    "cad:",
    "cam:",
    "vector:",
    "raster:",
    "open_path:",
    "double_lines:",
    "line_colour:",
    "line_weight:",
    "text_to_curves:",
    "kerf:",
    "tolerance:",
    "material_thickness:",
    "fit:",
    "joints_assembly:",
    "stl:",
    "manifold:",
    "supports_orientation:",
    "infill:",
    "scale_dimensions:",
    "orthographic:",
    "isometric:",
    "exploded_view:",
    "technical_communication:",
    "prototype_iteration_testing:",
    "evaluation:",
    "fabrication_workflow:",
    "pre_submit:",
    "reflection:",
  ].forEach((token) => assert.match(aiSrc, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("ai content library: support and reflection banks cover key student questions", () => {
  [
    "file_type:",
    "laser_file_type:",
    "print_file_type:",
    "pdf_file:",
    "file_too_large:",
    "multiple_files:",
    "returned_file:",
    "line_colours:",
    "laser_not_cutting:",
    "stl_printable:",
    "print_failed:",
    "fix_first:",
    "resubmit_file:",
    "before_upload:",
    "explain_problem:",
    "stuck_first:",
    "what_learned:",
    "next_time:",
    "next_step:",
    "dt_term:",
    "judgement:",
  ].forEach((token) => assert.match(aiSrc, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("ai content library: competition and judge-facing questions are covered", () => {
  [
    "readyloop_project:",
    "how_ai_helps:",
    "ai_grading:",
    "teacher_replacement:",
    "ethical:",
    "scalable:",
    "data_used:",
    "stream_one:",
  ].forEach((token) => assert.match(aiSrc, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("ai content library: structured render helpers are present", () => {
  assert.match(aiSrc, /function _renderConceptGuide/);
  assert.match(aiSrc, /function _renderLearningPathwayGuide/);
  assert.match(aiSrc, /function _renderSupportGuide/);
  assert.match(aiSrc, /function _renderReflectionGuide/);
  assert.match(aiSrc, /function _renderCompetitionGuide/);
  assert.match(aiSrc, /function _renderQuestionGuide/);
  assert.match(aiSrc, /_matchGuideEntry\(q, CONCEPT_GUIDE_LIBRARY\)/);
  assert.match(aiSrc, /_matchGuideEntry\(q, LEARNING_PATHWAY_GUIDES\)/);
  assert.match(aiSrc, /_matchGuideEntry\(q, COMPETITION_GUIDE_LIBRARY\)/);
});

test("ai content library: learning pathway mini-lessons are covered", () => {
  [
    "dt_foundations:",
    "laser_cutting_basics:",
    "three_d_printing_basics:",
    "cad_cam_workflow:",
    "vector_vs_raster:",
    "kerf_tolerance_material:",
    "technical_drawing:",
    "file_returned:",
    "pre_submit_checking:",
    "revision_and_reflection:",
    "stream_one:",
    "ai_grading_boundary:",
    "Teach me the DT foundations I should know before a fabrication submission.",
    "Teach me the laser cutting basics before I submit.",
    "Teach me the 3D printing basics before I submit.",
    "Explain CAD vs CAM for DT fabrication.",
    "Teach me kerf, tolerance, and material thickness.",
    "Explain orthographic and isometric drawing for DT fabrication.",
    "Why was my file returned?",
    "How should I check my file before uploading?",
  ].forEach((token) => assert.match(aiSrc, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))));
});

test("ai content library: prompt spec reflects phase 32 learning pathway coverage guidance", () => {
  assert.match(coachPrompt, /version: "6\.0"/);
  assert.match(coachPrompt, /When you recognise a known DT concept, support question, or reflection prompt, answer as a short mini-lesson rather than a generic FAQ\./);
  assert.match(coachPrompt, /learning-pathway question such as DT foundations, laser cutting basics, 3D printing basics, CAD\/CAM workflow, technical drawing, pre-submit checking, or learning from mistakes/);
  assert.match(coachPrompt, /submission workflow, Drive links, design intention, demo storage, or what happens after submitting/);
  assert.match(coachPrompt, /AI supports learning and revision; humans keep final review, grading, approval, safety, and production decisions\./);
});

export default tests;
