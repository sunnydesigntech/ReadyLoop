import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const fileAnalysisSrc = readFileSync(path.join(root, "lib/fileAnalysis.jsx"), "utf8");
const submissionSrc = readFileSync(path.join(root, "lib/SubmissionForm.jsx"), "utf8");
const roleSrc = readFileSync(path.join(root, "lib/RoleViews.jsx"), "utf8");
const adminSrc = readFileSync(path.join(root, "lib/Admin.jsx"), "utf8");
const appSrc = readFileSync(path.join(root, "lib/App.jsx"), "utf8");
const aiSrc = readFileSync(path.join(root, "lib/ai.jsx"), "utf8");
const aiGsSrc = readFileSync(path.join(root, "appsscript/AI.gs"), "utf8");
const promptSrc = readFileSync(path.join(root, "prompts/ask-sidekick.md"), "utf8");

function loadApi() {
  const ctx = createContext({
    console,
    Date,
    Math,
    URL,
    Set,
    Object,
    Array,
    String,
    RegExp,
    globalThis: {},
  });
  ctx.globalThis = ctx;
  runInContext(fileAnalysisSrc, ctx);
  return ctx.ReadyLoopFileAnalysis;
}

export default {
  "metadata/reference: missing file reference produces blocker without content overclaim"() {
    const api = loadApi();
    const result = api.analyseSubmissionReference({
      machine: "laser_gcc_spirit",
      material: "3 mm ply",
      brief: "Press-fit test",
      dataMode: "PUBLIC_DEMO",
    });
    assert.equal(result.mode, "METADATA_OR_REFERENCE_CHECK");
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "GENERAL_FILE_REFERENCE_MISSING" && issue.severity === "BLOCKER"));
    assert.ok(result.unsupportedChecks.some(text => /no file contents were inspected/i.test(text)) || result.accessStatus === "MISSING_REFERENCE");
    assert.doesNotMatch(result.studentExplanation, /approved|certified/i);
  },

  "metadata/reference: Drive link parses ID and says content not inspected"() {
    const api = loadApi();
    const result = api.analyseSubmissionReference({
      file_reference: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456/view?usp=sharing",
      machine: "laser_gcc_spirit",
      material: "3 mm acrylic",
      brief: "Engraved panel",
      dataMode: "PUBLIC_DEMO",
    });
    assert.equal(result.rawMetadata.driveFileId, "1AbCdEfGhIjKlMnOpQrStUvWxYz123456");
    assert.ok(result.unsupportedChecks.some(text => /did not inspect hidden file contents/i.test(text)));
  },

  "metadata/reference: machine-extension mismatch is blocked"() {
    const api = loadApi();
    const result = api.analyseSubmissionReference({
      file_reference: "robot_bracket.stl",
      machine: "laser_gcc_spirit",
      material: "3 mm ply",
      brief: "Laser panel",
    });
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "GENERAL_MACHINE_EXTENSION_MISMATCH" && issue.severity === "BLOCKER"));
  },

  "metadata/reference: missing material, thickness, dimensions, and design intention are surfaced"() {
    const api = loadApi();
    const result = api.analyseSubmissionReference({
      file_reference: "test_panel.svg",
      machine: "laser_gcc_spirit",
    });
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "GENERAL_MATERIAL_MISSING"));
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "LC_MISSING_DIMENSIONS"));
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "GENERAL_DESIGN_INTENTION_MISSING"));
  },

  "SVG: raster image is detected as blocker"() {
    const api = loadApi();
    const result = api.analyseSvgContent(`<svg width="100mm" height="50mm" viewBox="0 0 100 50"><image href="photo.png" width="50" height="20"/></svg>`);
    assert.ok(result.detectedIssues.some(issue => issue.issueCode === "LC_RASTER_IMAGE" && issue.severity === "BLOCKER"));
  },

  "SVG: text tag, possible open path, duplicate path, stroke rule, and missing scale are detected"() {
    const api = loadApi();
    const result = api.analyseSvgContent(`<svg><text x="0" y="0">A</text><path d="M0 0 H10" stroke="#abc123"/><path d="M0 0 H10" stroke="#abc123"/><line x1="0" y1="0" x2="5" y2="5"/></svg>`);
    const codes = result.detectedIssues.map(issue => issue.issueCode);
    assert.ok(codes.includes("LC_TEXT_NOT_OUTLINED"));
    assert.ok(codes.includes("LC_OPEN_PATHS_POSSIBLE"));
    assert.ok(codes.includes("LC_DUPLICATE_LINES_POSSIBLE"));
    assert.ok(codes.includes("LC_LINE_COLOUR_RULE"));
    assert.ok(codes.includes("LC_MISSING_DIMENSIONS"));
    assert.ok(codes.includes("LC_SCALE_UNCLEAR"));
  },

  "SVG: clean sample has no blocker but still marks technician review required"() {
    const api = loadApi();
    const result = api.analyseSvgContent(`<svg xmlns="http://www.w3.org/2000/svg" width="120mm" height="80mm" viewBox="0 0 120 80"><path d="M10 10 H110 V70 H10 Z" stroke="#ff0000" fill="none"/></svg>`);
    assert.equal(result.detectedIssues.filter(issue => issue.severity === "BLOCKER").length, 0);
    assert.match(result.aiBoundaryMessage, /Technician review is still required/);
  },

  "STL: ASCII facet count and not-verified checks are honest"() {
    const api = loadApi();
    const result = api.analyseStlContent(`solid cube\nfacet normal 0 0 1\n outer loop\n vertex 0 0 0\n vertex 1 0 0\n vertex 0 1 0\n endloop\nendfacet\nendsolid cube`);
    assert.equal(result.rawMetadata.facetCount, 1);
    const codes = result.detectedIssues.map(issue => issue.issueCode);
    assert.ok(codes.includes("PR_LOW_TRIANGLE_COUNT_WARNING"));
    assert.ok(codes.includes("PR_MANIFOLD_NOT_VERIFIED"));
    assert.ok(codes.includes("PR_DIMENSIONS_NOT_VERIFIED"));
    assert.ok(codes.includes("PR_SUPPORT_ORIENTATION_REVIEW"));
    assert.ok(result.unsupportedChecks.some(text => /does not currently verify true manifold geometry/i.test(text)));
  },

  "integration: SubmissionForm attaches file analysis and safe SVG content UI"() {
    [
      "READYLOOP_SAMPLE_SVG_ANALYSIS",
      "analyseAvailableSubmissionFile",
      "fileAnalysis",
      "file_analysis_json",
      "Metadata/reference check",
      "Content analysis",
      "no Drive file is fetched",
    ].forEach(token => assert.ok(submissionSrc.includes(token), `missing SubmissionForm token: ${token}`));
  },

  "integration: receipt, technician, teacher, and admin expose bounded analysis"() {
    [
      "File analysis record",
      "File analysis summary",
      "Manual/unsupported checks",
      "File-analysis signal source",
    ].forEach(token => assert.ok(roleSrc.includes(token), `missing RoleViews token: ${token}`));
    [
      "File analysis capability",
      "no Drive content fetch in PUBLIC_DEMO",
      "technician remains final reviewer",
    ].forEach(token => assert.ok(adminSrc.includes(token), `missing Admin token: ${token}`));
  },

  "integration: AI context and prompts include file analysis boundaries"() {
    assert.ok(appSrc.includes("fileAnalysis"), "Ask Coach context should include fileAnalysis");
    assert.ok(aiSrc.includes("pre-authored-v10-file-analysis"), "frontend AI fallback should cover file-analysis prompts");
    assert.ok(aiGsSrc.includes("ReadyLoop now separates three levels"), "Apps Script AI fallback should cover file analysis");
    assert.ok(promptSrc.includes("metadata/reference checks"), "prompt should distinguish analysis levels");
    assert.ok(promptSrc.includes("Never turn analysis into approval"), "prompt should forbid approval overclaim");
  },

  "safety: public demo does not fetch private Drive contents or claim AI approval"() {
    const combined = [fileAnalysisSrc, submissionSrc, roleSrc, adminSrc, aiSrc, aiGsSrc, promptSrc].join("\n");
    assert.match(combined, /does not inspect hidden file contents|no Drive file is fetched|does not fetch private Drive contents/i);
    assert.doesNotMatch(combined, /\bAI approves\b|\bAI rejects\b|\bAI grades\b|\bAI schedules\b|\bAI fabricates\b/i);
  },
};
