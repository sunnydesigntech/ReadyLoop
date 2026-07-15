import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const studioSrc = read("lib/StudentStudio.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");
const appSrc = read("lib/App.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const adminSrc = read("lib/Admin.jsx");
const primitivesSrc = read("lib/primitives.jsx");
const tokensSrc = read("lib/tokens.css");
const dashboardSrc = read("Dashboard.html");
const generatorSrc = read("scripts/generate-readyloop-svg-assets.mjs");
const syncSrc = read("scripts/sync-to-appsscript.mjs");
const displayFitGeneratorSrc = read("scripts/generate-readyloop-display-fit-assets.mjs");
const dashboardManifest = JSON.parse(read("assets/images/readyloop-image-manifest.json"));

const targetedAssets = [
  "hero-home-learning-studio.svg",
  "hero-journey-progress.svg",
  "hero-study-studio.svg",
  "hero-pre-submit-check.svg",
  "hero-submissions-tracker.svg",
  "hero-revision-clinic.svg",
  "hero-concepts-browser.svg",
  "hero-progress-growth.svg",
  "hero-reflect-studio.svg",
  "hero-help-support.svg",
  "pathway-laser-cut-basics.svg",
  "pathway-3d-print-basics.svg",
  "pathway-technical-drawing.svg",
  "issue-open-path-preview.svg",
  "issue-bad-mesh-preview.svg",
  "thumb-laser-build-sample.svg",
  "thumb-3d-build-sample.svg",
  "thumb-fix-returned.svg",
  "thumb-next-move-laser.svg",
  "thumb-journey-quick-challenge.svg",
  "concept-joints-assembly.svg",
  "thumb-progress-evidence.svg",
  "thumb-help-quick-answer.svg",
  "thumb-reflection-studio.svg",
  "coach-robot-mini-badge.svg",
];

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("targeted ReadyLoop SVG asset batch exists and is source-controlled", () => {
  targetedAssets.forEach((file) => {
    const fullPath = path.join(root, "assets", "student", file);
    assert.ok(existsSync(fullPath), `missing ${file}`);
    const svg = read(path.join("assets", "student", file));
    assert.match(svg, /<svg xmlns=/, `${file} is not an SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${file} contains unsafe or legacy text`);
  });
});

test("student page heroes use page-specific ReadyLoop art instead of generic stopgaps", () => {
  [
    "heroHomeLearningStudio",
    "heroJourneyProgress",
    "heroStudyStudio",
    "heroPreSubmitCheck",
    "heroSubmissionsTracker",
    "heroRevisionClinic",
    "heroConceptsBrowser",
    "heroProgressGrowth",
    "heroReflectStudio",
    "heroHelpSupport",
  ].forEach((needle) => assert.ok(studioSrc.includes(needle), `StudentStudio missing ${needle}`));
});

test("student page title heroes use the updated owner-provided visual crops", () => {
  [
    "journey-page-title-visual.jpg",
    "submissions-page-title-visual.jpg",
    "concepts-page-title-visual.jpg",
    "reflect-page-title-visual.jpg",
  ].forEach((file) => {
    assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", file)), `missing ${file}`);
  });
  assert.match(studioSrc, /heroJourneyProgress:\s*"journeyPageTitleVisual"/);
  assert.match(studioSrc, /heroSubmissionsTracker:\s*"submissionsPageTitleVisual"/);
  assert.match(studioSrc, /heroConceptsBrowser:\s*"conceptsPageTitleVisual"/);
  assert.match(studioSrc, /heroReflectStudio:\s*"reflectPageTitleVisual"/);
  assert.match(studioSrc, /submissions:\s*\{\s*assetKey:\s*"heroSubmissionsTracker"/);
});

test("student support cards use task-specific pathway, issue, thumbnail, and concept visuals", () => {
  [
    "pathwayLaserCutBasics",
    "pathway3dPrintBasics",
    "pathwayTechnicalDrawing",
    "issueOpenPathPreview",
    "issueBadMeshPreview",
    "thumbLaserBuildSample",
    "thumb3dBuildSample",
    "thumbFixReturned",
    "thumbNextMoveLaser",
    "conceptJointsAssembly",
    "thumbReflectionStudio",
  ].forEach((needle) => assert.ok(studioSrc.includes(needle), `StudentStudio missing ${needle}`));
});

test("submit, overview, and teacher surfaces prefer targeted visuals when available", () => {
  assert.match(submissionSrc, /heroGuidedSubmit/);
  assert.match(submissionSrc, /submissionAssetSrc_/);
  assert.match(submissionSrc, /pathwayLaserCutBasics/);
  assert.match(submissionSrc, /pathway3dPrintBasics/);
  assert.match(appSrc, /heroHomeLearningStudio/);
  assert.match(appSrc, /heroStudyStudio/);
  assert.match(roleSrc, /heroConceptsBrowser/);
  assert.match(roleSrc, /heroSubmissionsTracker/);
});

test("asset generator is deterministic and emits the complete matching batch", () => {
  targetedAssets.forEach((file) => assert.ok(generatorSrc.includes(file), `generator missing ${file}`));
  assert.match(generatorSrc, /generated \$\{Object\.keys\(assets\)\.length\} ReadyLoop SVG assets/);
});

test("student asset usage has meaningful visual accessibility labels", () => {
  [
    "Laser cutting pathway visual",
    "3D printing pathway visual",
    "Technical drawing pathway visual",
    "Common fabrication mistake",
    "Reflection project",
  ].forEach((needle) => assert.ok(studioSrc.includes(needle), `StudentStudio missing accessibility label: ${needle}`));
});

test("generated local SVG assets do not depend on external public image ids", () => {
  assert.doesNotMatch(generatorSrc, /drive\.google\.com|googleusercontent|script\.google\.com|AKfyc/i);
  targetedAssets.forEach((file) => {
    const svg = read(path.join("assets", "student", file));
    assert.doesNotMatch(svg, /drive\.google\.com|googleusercontent|script\.google\.com|AKfyc/i, `${file} contains external public image id`);
  });
});

test("visual-system refinement audit records asset accessibility and responsive checks", () => {
  const audit = read("READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md");
  [
    "Asset key/accessibility table",
    "heroHomeLearningStudio",
    "thumbReflectionStudio",
    "decorative or informative",
    "generated fragments",
    "Responsive QA",
  ].forEach((needle) => assert.ok(audit.includes(needle), `visual audit missing ${needle}`));
});

test("new generated dashboard images are inventoried and optimized under stable keys", () => {
  assert.ok(dashboardManifest.entries.length >= 53);
  assert.ok(Array.isArray(dashboardManifest.unusedImages), "manifest should record unused/replaced images");
  assert.ok(dashboardManifest.unusedImages.some((entry) => entry.source === "2.png"), "2.png replacement mismatch should be documented");
  const keys = new Set(dashboardManifest.entries.map((entry) => entry.key));
  [
    "heroOverviewReadyLoop",
    "heroHomeLearningStudio",
    "pathwayLearnCheckSubmit",
    "heroStudyStudio",
    "lessonCadCamFoundations",
    "lessonVectorRaster",
    "lessonLineColourRules",
    "lessonToleranceKerf",
    "lesson3dPrintBasics",
    "heroPreSubmitCheck",
    "issueOpenPathPreview",
    "issueRasterImagePreview",
    "issueDuplicateLinesPreview",
    "issueScaleUnclearPreview",
    "analysisLevelsVisual",
    "analysisDetectedPossibleManual",
    "sampleSvgAnalysisVisual",
    "sampleStlAnalysisVisual",
    "heroGuidedSubmit",
    "driveReferenceOnlyVisual",
    "receiptDemoSafeVisual",
    "submissionsStatusTimeline",
    "heroRevisionClinic",
    "thumbFixReturned",
    "thumbReflectionStudio",
    "heroProgressLearningMap",
    "heroHelpSupport",
    "coachBadgeReadyLoop",
    "coachRobotWaveIcon",
    "coachContextVisual",
    "heroTeacherMonitoring",
    "teacherIssueTrendsVisual",
    "teacherReteachPlanVisual",
    "teacherReflectionEvidenceVisual",
    "heroTechnicianQueue",
    "technicianFileReviewVisual",
    "technicianHumanDecisionVisual",
    "technicianStatusHistoryVisual",
    "heroAdminSafety",
    "adminPreflightVisual",
    "adminAnalysisCapabilityVisual",
    "adminSchoolOwnedDeploymentVisual",
    "publicDemoSafetyVisual",
    "schoolInternalConfigVisual",
    "googleWorkspaceStackVisual",
    "releaseCandidateVisual",
    "emptyStateNoSubmissions",
    "emptyStateUnsupportedFile",
    "emptyStateAskCoachContext",
    "loadingAnalysisVisual",
  ].forEach((key) => assert.ok(keys.has(key), `dashboard manifest missing ${key}`));
  const homeEntry = dashboardManifest.entries.find((entry) => entry.key === "heroHomeLearningStudio");
  assert.equal(homeEntry.source, "student-home-original.png");
  assert.equal(homeEntry.optimized, "hero-home-learning-studio.jpg");
  dashboardManifest.entries.forEach((entry) => {
    assert.match(entry.status, /^SUITABLE/, `${entry.source} should be marked suitable`);
    assert.ok(existsSync(path.join(root, dashboardManifest.sourceDirectory, entry.source)), `missing source ${entry.source}`);
    assert.ok(existsSync(path.join(root, dashboardManifest.optimizedDirectory, entry.optimized)), `missing optimized ${entry.optimized}`);
  });
});

test("display-fit SVG overrides replace unreadable small-card screenshots with text-free diagrams", () => {
  assert.match(displayFitGeneratorSrc, /ReadyLoop display-fit SVG overrides/);
  assert.ok(Array.isArray(dashboardManifest.displayFitOverrides), "manifest should list display-fit overrides");
  [
    "lessonCadCamFoundations",
    "lessonVectorRaster",
    "lessonLineColourRules",
    "lessonToleranceKerf",
    "lesson3dPrintBasics",
    "issueOpenPathPreview",
    "issueRasterImagePreview",
    "issueDuplicateLinesPreview",
    "issueScaleUnclearPreview",
    "analysisDetectedPossibleManual",
    "sampleSvgAnalysisVisual",
    "sampleStlAnalysisVisual",
    "coachBadgeReadyLoop",
    "teacherIssueTrendsVisual",
    "technicianFileReviewVisual",
    "adminAnalysisCapabilityVisual",
  ].forEach((key) => {
    const entry = dashboardManifest.entries.find((item) => item.key === key);
    assert.ok(entry, `manifest missing ${key}`);
    assert.equal(entry.optimized.endsWith(".svg"), true, `${key} should use a text-free SVG override`);
    assert.equal(entry.status, "SUITABLE_TEXT_FREE_VARIANT", `${key} should be marked as a text-free display variant`);
    const svg = read(path.join(dashboardManifest.optimizedDirectory, entry.optimized));
    assert.match(svg, /<svg xmlns=/, `${entry.optimized} should be SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${entry.optimized} should not contain unreadable embedded text or sensitive markers`);
  });

  const dimensionProof = dashboardManifest.entries.find((item) => item.key === "issueMissingDimensionsPreview");
  assert.ok(dimensionProof, "manifest missing issueMissingDimensionsPreview");
  assert.equal(dimensionProof.optimized, "issue-missing-dimensions-preview.jpg");
  assert.equal(dimensionProof.status, "SUITABLE_GENERATED_CONTEXTUAL_3D_DIMENSION_PROOF");
  assert.ok(existsSync(path.join(dashboardManifest.optimizedDirectory, dimensionProof.optimized)));
  [
    ["issueTextNotOutlinedPreview", "issue-text-not-outlined-preview.jpg"],
    ["issueLineColourPreview", "issue-line-colour-preview.jpg"],
  ].forEach(([key, file]) => {
    const entry = dashboardManifest.entries.find((item) => item.key === key);
    assert.ok(entry, `manifest missing ${key}`);
    assert.equal(entry.optimized, file);
    assert.equal(entry.status, "SUITABLE_GENERATED_CONTEXTUAL_3D_CONCEPT");
    assert.ok(existsSync(path.join(dashboardManifest.optimizedDirectory, file)));
  });
});

test("Study Studio pathway thumbnails have generated text-free display-fit overrides", () => {
  [
    "pathway-learn-check-submit.svg",
    "pathway-laser-cut-basics.svg",
    "pathway-3d-print-basics.svg",
    "pathway-technical-drawing.svg",
    "lesson-cad-cam-foundations.svg",
    "lesson-3d-print-basics.svg",
    "thumb-fix-returned.svg",
  ].forEach((file) => {
    assert.ok(displayFitGeneratorSrc.includes(file), `display-fit generator missing ${file}`);
    const svgPath = path.join(root, "assets", "images", "readyloop-dashboard", file);
    assert.ok(existsSync(svgPath), `missing generated override ${file}`);
    const svg = read(path.join("assets", "images", "readyloop-dashboard", file));
    assert.match(svg, /<svg xmlns=/, `${file} should be SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${file} should stay text-free and sanitized`);
  });
});

test("Apps Script sync embeds optimized dashboard image overrides after SVG fallbacks", () => {
  assert.match(syncSrc, /dashboardAssetsDir/);
  assert.match(syncSrc, /assets\/images\/readyloop-dashboard/);
  assert.match(syncSrc, /SVGs remain the stable fallback/);
  assert.match(syncSrc, /dashboard image overrides/);
  assert.match(syncSrc, /readyloop-local-student-assets\.js/);
  assert.match(dashboardSrc, /readyloop-local-student-assets\.js/);
});

test("dashboard surfaces use stable image keys rather than numbered source paths", () => {
  const combined = [appSrc, studioSrc, submissionSrc, roleSrc, adminSrc].join("\n");
  [
    "heroOverviewReadyLoop",
    "heroStudyStudio",
    "heroGuidedSubmit",
    "lessonCadCamFoundations",
    "issueTextNotOutlinedPreview",
    "sampleSvgAnalysisVisual",
    "heroTeacherMonitoring",
    "teacherReteachPlanVisual",
    "heroTechnicianQueue",
    "heroAdminSafety",
    "coachContextVisual",
    "emptyStateAskCoachContext",
  ].forEach((key) => assert.ok(combined.includes(key), `dashboard source missing key ${key}`));
  assert.doesNotMatch(combined, /assets\/images\/[0-9]+\.png/);
});

test("role dashboard images use contained display-fit rules instead of crop-first screenshots", () => {
  assert.match(roleSrc, /<ZoomableImage[\s\S]*alt="Technician queue and fabrication review dashboard"[\s\S]*imageClassName="rl-image--card-close"/);
  assert.match(roleSrc, /imageStyle=\{\{ width: "100%", height: 190, objectFit: "contain"/);
  assert.match(roleSrc, /<ZoomableImage[\s\S]*src=\{heroSrc\}[\s\S]*imageClassName="rl-image--hero-contain"/);
  assert.match(roleSrc, /<ZoomableImage[\s\S]*src=\{reteachHeroSrc\}[\s\S]*imageClassName="rl-image--hero-contain"/);
  assert.match(tokensSrc, /\.dt-role-hero-image > \.rl-zoomable-image > \.rl-zoomable-image__trigger > img\s*\{[^}]*object-fit:\s*contain;/s);
});

test("Coach demo scenarios use the refined context-specific image set", () => {
  [
    "pathwayCadCamLogicV3",
    "lessonVectorRasterV2",
    "issueOpenPathTeachingV2",
    "conceptManifoldPrintabilityV2",
    "lessonKerfFitV2",
    "conceptOrthographicDimensioningV2",
  ].forEach((key) => assert.ok(roleSrc.includes(key) || studioSrc.includes(key), `missing refined Coach image key ${key}`));
});

test("submission learning images use contained display-fit rules for analysis concepts", () => {
  assert.match(submissionSrc, /imageClassName=\{mediaFit === "contain" \? "rl-image--card-close" : "rl-image--hero-cover"\}/);
  assert.match(submissionSrc, /objectFit:\s*mediaFit === "contain" \? "contain" : mediaFit/);
  assert.match(submissionSrc, /padding:\s*mediaFit === "contain" \? 8 : 0/);
});

test("overview hero image preserves the full generated dashboard artwork", () => {
  assert.match(tokensSrc, /\.dt-overview-hero-visual > \.rl-zoomable-image > \.rl-zoomable-image__trigger > img\s*\{[^}]*object-fit:\s*contain;/s);
  assert.match(tokensSrc, /\.dt-overview-hero-visual > \.rl-zoomable-image > \.rl-zoomable-image__trigger > img\s*\{[^}]*padding:\s*clamp/s);
});

test("Student Home and Study Studio images preserve full artwork and avoid stale hero aliases", () => {
  assert.doesNotMatch(studioSrc, /heroHomeLearningStudio:\s*"modernMakerWorkspaceWithCreativeTools"/);
  assert.doesNotMatch(studioSrc, /home:\s*\{\s*key:\s*"heroHomeLearningStudio"/);
  assert.match(studioSrc, /home:\s*\{\s*assetKey:\s*"heroHomeLearningStudio"/);
  assert.match(studioSrc, /studio:\s*\{\s*assetKey:\s*"heroStudyStudio"/);
  assert.match(studioSrc, /objectFit:\s*"contain"[\s\S]*boxSizing:\s*"border-box"/);
  assert.match(studioSrc, /className="rl-zoomable-image--absolute rl-zoomable-image--fill"[\s\S]*objectFit:\s*"contain"/);
  assert.match(studioSrc, /const PathwayArt[\s\S]*height:\s*174/);
  assert.match(studioSrc, /const ConceptMiniArt[\s\S]*height:\s*174/);
  assert.match(studioSrc, /const LessonPreviewArt[\s\S]*studentAssetKeyForConcept_\(title\)/);
  assert.match(studioSrc, /<LessonPreviewArt title=\{title\} \/>/);
  assert.match(studioSrc, /className="dt-studio-lesson-preview-art rl-image-frame rl-image--lesson-thumb"/);
  assert.match(studioSrc, /className="rl-image--card-close"/);
  assert.match(tokensSrc, /\.rl-image--hero-contain\s*\{/);
  assert.match(tokensSrc, /\.rl-image--lesson-thumb img/);
});

test("Pre-Submit Check issue visuals use clearer text-free diagrams and contained fitting", () => {
  [
    "analysis-detected-possible-manual.svg",
    "issue-open-path-preview.svg",
    "issue-raster-image-preview.svg",
    "issue-duplicate-lines-preview.svg",
    "issue-scale-unclear-preview.svg",
  ].forEach((file) => {
    assert.ok(displayFitGeneratorSrc.includes(file), `display-fit generator missing ${file}`);
    const svgPath = path.join(root, "assets", "images", "readyloop-dashboard", file);
    assert.ok(existsSync(svgPath), `missing generated Pre-Submit override ${file}`);
    const svg = read(path.join("assets", "images", "readyloop-dashboard", file));
    assert.match(svg, /<svg xmlns=/, `${file} should be SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${file} should stay text-free and sanitized`);
  });
  assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", "issue-missing-dimensions-preview.jpg")));
  assert.match(displayFitGeneratorSrc, /function preSubmitAnalysisMap\(\)/);
  assert.match(displayFitGeneratorSrc, /"analysis-detected-possible-manual\.svg": preSubmitAnalysisMap\(\)/);
  ["issue-text-not-outlined-preview.jpg", "issue-line-colour-preview.jpg"].forEach((file) => {
    assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", file)));
  });
  assert.match(studioSrc, /const PreviewCanvas[\s\S]*imageClassName="rl-image--card-close"[\s\S]*objectFit: "contain"[\s\S]*boxSizing: "border-box"/);
});

test("Guided Submit and status detail generated previews are text-free and fitted", () => {
  [
    "submit-step3-cam-prep.svg",
    "submit-step3-upload-check-laser.svg",
    "submit-step3-upload-check-print.svg",
    "status-job-preview-laser.svg",
    "status-job-preview-print.svg",
  ].forEach((file) => {
    assert.ok(displayFitGeneratorSrc.includes(file), `display-fit generator missing ${file}`);
    const svgPath = path.join(root, "assets", "images", "readyloop-dashboard", file);
    assert.ok(existsSync(svgPath), `missing generated submission/status preview ${file}`);
    const svg = read(path.join("assets", "images", "readyloop-dashboard", file));
    assert.match(svg, /<svg xmlns=/, `${file} should be SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${file} should stay text-free and sanitized`);
  });
  assert.match(displayFitGeneratorSrc, /function submitCamPrepVisual\(\)/);
  assert.match(displayFitGeneratorSrc, /function statusJobPreviewLaser\(\)/);
});

test("Revision Clinic and DT Concepts use issue- and concept-specific generated visuals", () => {
  [
    "concept-cad-foundations.svg",
    "concept-cam-foundations.svg",
    "concept-file-formats-exports.svg",
    "concept-machine-constraints.svg",
    "concept-orthographic-dimensioning.svg",
    "concept-technical-representation.svg",
    "concept-exploded-net-views.svg",
    "concept-isometric-visualisation.svg",
    "concept-material-thickness-tolerance.svg",
  ].forEach((file) => {
    assert.ok(displayFitGeneratorSrc.includes(file), `display-fit generator missing ${file}`);
    const svgPath = path.join(root, "assets", "images", "readyloop-dashboard", file);
    assert.ok(existsSync(svgPath), `missing generated concept/revision visual ${file}`);
    const svg = read(path.join("assets", "images", "readyloop-dashboard", file));
    assert.match(svg, /<svg xmlns=/, `${file} should be SVG`);
    assert.doesNotMatch(svg, /<text\b|MakeReady|CardQuest|HKDSE|DSE|@|scriptId|spreadsheetId|folderId/i, `${file} should stay text-free and sanitized`);
  });
  assert.ok(
    existsSync(path.join(root, "assets", "images", "readyloop-dashboard", "issue-support-orientation-preview.jpg")),
    "missing generated support/orientation concept visual",
  );
  assert.match(studioSrc, /<IssuePreviewCard title=\{`\$\{issue\.title\} preview`\}[\s\S]*<IssueStudyVisual issue=\{issue\} height=\{260\} \/>/);
  assert.doesNotMatch(studioSrc, /<IssuePreviewCard title="Preview \(problem areas highlighted\)"[\s\S]*<PreviewCanvas mode="laser" pins=\{issuePins\}/);
});

test("student coach card uses a text-free robot icon instead of the labeled AI Coach badge", () => {
  const iconPath = path.join(root, "assets", "images", "readyloop-dashboard", "coach-robot-wave-icon.jpg");
  assert.ok(existsSync(iconPath), "missing text-free coach robot icon");
  assert.match(studioSrc, /const robotSize = size \|\| \(compact \? 124 : 136\);/);
  assert.match(studioSrc, /<RobotMini compact mood="pointing" size=\{58\} \/>/);
  assert.match(studioSrc, /gridTemplateColumns:\s*simple \? "1fr" : "62px 1fr"/);
  assert.match(tokensSrc, /\.dt-studio-coach-robot\s*\{[^}]*min-height:\s*132px;/s);
  assert.match(studioSrc, /coachRobotWave:\s*"coachRobotWaveIcon"/);
  assert.match(studioSrc, /coachRobotPointing:\s*"coachRobotWaveIcon"/);
  assert.match(submissionSrc, /coachRobotWave:\s*"coachRobotWaveIcon"/);
  assert.doesNotMatch(studioSrc, /coachRobotWave:\s*"coachBadgeReadyLoop"/);
  assert.doesNotMatch(submissionSrc, /coachRobotWave:\s*"coachBadgeReadyLoop"/);
});

test("submission image resolver cannot override the Student Home resolver", () => {
  assert.doesNotMatch(submissionSrc, /function\s+studentAssetSrc_/);
  assert.match(submissionSrc, /function\s+submissionAssetSrc_/);
  assert.doesNotMatch(submissionSrc, /heroHomeLearningStudio:\s*"heroGuidedSubmit"/);
  assert.doesNotMatch(submissionSrc, /heroHomeLearningStudio:\s*"modernMakerWorkspaceWithCreativeTools"/);
});

test("Study Studio quick lessons route to more specific visual keys", () => {
  [
    /dt foundation\|design technology\|learn dt\|dt ideas\|foundation\|communicated\|sized\|prepared[\s\S]*pathwayDtFoundationsV2/,
    /revision\|self-check\|self check\|habit\|returned[\s\S]*conceptRevisionSelfCheckV2/,
    /laser\|cutting\|engrave\|engraving[\s\S]*pathwayLaserEssentialsV2/,
    /file format\|file formats\|export\|exports\|svg\|dxf\|pdf\|png\|jpg\|3mf\|stl[\s\S]*conceptFileFormatsExports/,
    /support\|orientation\|overhang\|slice[\s\S]*issueSupportOrientationPreview/,
    /wall thickness\|thin wall\|minimum wall[\s\S]*conceptWallThicknessV2/,
    /non\.manifold\|manifold\|printable geometry\|watertight\|mesh repair[\s\S]*conceptManifoldPrintabilityV2/,
    /3d\|print\|printer\|mesh\|wall[\s\S]*lesson3dPrintBasics/,
    /cut vs engrave\|cutting vs engraving\|engrave logic\|engraving logic[\s\S]*lessonLineColourRules/,
    /layer logic\|clean geometry\|layer[\s\S]*conceptLayerCleanGeometryV2/,
    /cad foundation\|editable design\|design space\|relationships[\s\S]*conceptCadFoundationsV2/,
    /cam foundation\|toolpath\|machine interprets\|machine-ready\|machine ready[\s\S]*conceptCamFoundationsV2/,
    /orthographic\|dimensioning\|front view\|plan view\|side view[\s\S]*conceptOrthographicDimensioning/,
    /exploded\|\\bnets\?\\b\|flat development\|assembly sequence[\s\S]*conceptExplodedNetViewsV2/,
    /isometric\|visual communication\|visualisation\|visualization\|form[\s\S]*conceptIsometricVisualisation/,
    /technical representation\|technical drawing\|drawing\|views\|annotation[\s\S]*conceptTechnicalRepresentation/,
    /material thickness\|tolerance\|dimension\|scale[\s\S]*conceptMaterialToleranceScaleV2/,
    /machine constraint\|workflow cap[\s\S]*conceptMachineConstraintsV2/,
    /queue planning\|workflow and queue\|production queue\|job queue\|queue[\s\S]*conceptWorkflowQueuePlanningV2/,
  ].forEach((pattern) => assert.match(studioSrc, pattern));
});

test("remaining Study Studio concepts use high-resolution topic-specific V2 artwork", () => {
  [
    "concept-file-formats-exports-v2.jpg",
    "concept-orthographic-dimensioning-v2.jpg",
    "concept-isometric-visualisation-v2.jpg",
    "concept-technical-representation-v2.jpg",
    "concept-material-tolerance-scale-v2.jpg",
    "concept-joints-assembly-v2.jpg",
  ].forEach((file) => {
    assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", file)), `missing refined concept artwork ${file}`);
  });
  [
    "conceptFileFormatsExportsV2",
    "conceptOrthographicDimensioningV2",
    "conceptIsometricVisualisationV2",
    "conceptTechnicalRepresentationV2",
    "conceptMaterialToleranceScaleV2",
    "conceptJointsAssemblyV2",
  ].forEach((key) => assert.ok(studioSrc.includes(key), `Study Studio missing refined asset key ${key}`));
});

test("Study Studio mistake cards choose artwork that matches each mistake", () => {
  assert.match(studioSrc, /function studentAssetKeyForMistake_/);
  assert.match(studioSrc, /vector\|raster\|pixel[\s\S]*lessonVectorRasterV2/);
  assert.match(studioSrc, /year\.group\|workflow cap\|queue cap\|size cap\|size limit[\s\S]*conceptMachineConstraintsV2/);
  assert.match(studioSrc, /kerf\|joint\|fit[\s\S]*lessonKerfFitV2/);
  assert.match(studioSrc, /<MistakeArt mistake=\{mistake\} \/>/);
  assert.match(studioSrc, /const MistakeArt = \(\{ mistake \}\) =>/);
  assert.doesNotMatch(studioSrc, /const MistakeArt = \(\) => \{\s*const src = studentAssetSrc_\("thumbFixReturned"\)/);
});

test("enlarged images use the available desktop and mobile viewport", () => {
  assert.match(tokensSrc, /\.rl-image-lightbox__panel\s*\{[^}]*width:\s*min\(1320px, 97vw\)[^}]*max-height:\s*96vh/s);
  assert.match(tokensSrc, /\.rl-image-lightbox__image\s*\{[^}]*max-height:\s*min\(82vh, 900px\)[^}]*object-fit:\s*contain/s);
  assert.match(tokensSrc, /@media \(max-width: 640px\)[\s\S]*\.rl-image-lightbox__image\s*\{[^}]*max-height:\s*78vh/s);
});

test("Study Studio thumbnails stay inside every lesson-card border", () => {
  assert.match(tokensSrc, /\.dt-studio-lesson-tile\s*\{[^}]*box-sizing:\s*border-box[^}]*overflow:\s*hidden/s);
  assert.match(tokensSrc, /\.dt-studio-thumb-frame\s*\{[^}]*width:\s*100%[^}]*max-width:\s*100%[^}]*min-width:\s*0[^}]*box-sizing:\s*border-box[^}]*overflow:\s*hidden/s);
  assert.match(tokensSrc, /\.dt-studio-thumb-image\s*\{[^}]*max-width:\s*100%\s*!important[^}]*box-sizing:\s*border-box\s*!important[^}]*object-fit:\s*contain\s*!important/s);
  assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", "concept-workflow-queue-planning-v2.jpg")));
});

test("pathways, issue teaching, mistakes, and submission projects use distinct V2 artwork", () => {
  [
    "pathway-dt-foundations-v2.jpg", "pathway-cad-cam-logic-v2.jpg", "pathway-cad-cam-logic-v3.jpg",
    "pathway-laser-essentials-v2.jpg", "pathway-3d-print-essentials-v2.jpg",
    "issue-open-path-teaching-v2.jpg", "lesson-vector-raster-v2.jpg", "lesson-kerf-fit-v2.jpg",
    "project-nameplate-prototype-v2.jpg", "project-celtic-knot-v2.jpg",
    "project-gear-train-v2.jpg", "project-desk-organiser-v2.jpg",
  ].forEach((file) => assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", file)), `missing ${file}`));
  assert.match(studioSrc, /nameplate[\s\S]*projectNameplatePrototypeV2/);
  assert.match(studioSrc, /celtic\|knot[\s\S]*projectCelticKnotV2/);
  assert.match(studioSrc, /gear train\|gear[\s\S]*projectGearTrainV2/);
  assert.match(studioSrc, /rib test[\s\S]*projectDeskOrganiserRibTestV2/);
  assert.match(studioSrc, /desk organiser\|desk organizer[\s\S]*projectDeskOrganiserV2/);
  assert.match(studioSrc, /studentAssetKeyForMachine_\(machine, title\)/);
});

test("latest screenshot-specific image mismatches use project and issue artwork", () => {
  ["analysis-laser-issue-inspection-v2.jpg", "project-desk-organiser-rib-test-v2.jpg"].forEach((file) => {
    assert.ok(existsSync(path.join(root, "assets", "images", "readyloop-dashboard", file)), `missing ${file}`);
  });
  assert.match(studioSrc, /presubmitLaserAnalysis:\s*"analysisLaserIssueInspectionV2"/);
  assert.match(studioSrc, /raster\|pixel\|image\|lc_raster[\s\S]*lessonVectorRasterV2/);
  assert.match(studioSrc, /<ReflectionThumb job=\{job\} \/>/);
  assert.match(studioSrc, /const ReflectionThumb = \(\{ job \}\) =>/);
});

test("Study Studio pathway art uses pathway-specific image keys", () => {
  [
    /function studentAssetKeyForPathway_/,
    /laser\|cut\|engrave\|kerf[\s\S]*pathwayLaserEssentialsV2/,
    /3d\|print\|stl\|mesh\|support[\s\S]*pathway3dPrintEssentialsV2/,
    /cad\|cam[\s\S]*pathwayCadCamLogicV3/,
    /foundation\|communicated\|sized\|prepared\|technical\|drawing[\s\S]*pathwayDtFoundationsV2/,
    /<PathwayArt icon=\{pathway\.icon \|\| "book"\} pathway=\{pathway\} \/>/,
  ].forEach((pattern) => assert.match(studioSrc, pattern));
});

test("image mapping audit reports the Student Home mismatch and records remaining fallbacks", () => {
  const audit = read("READYLOOP-IMAGE-ASSET-MAPPING-AUDIT.md");
  [
    "52 requested target asset keys are mapped",
    "UNUSED_MISMATCH: 2.png for heroHomeLearningStudio only",
    "NO_NEW_IMAGE_MATCH: none for the 52 requested priority keys",
    "Optimized JPEG overrides",
    "heroOverviewReadyLoop",
    "student-home-original.png",
    "UNUSED_REPLACED_BY_ORIGINAL",
    "loadingAnalysisVisual",
  ].forEach((needle) => assert.ok(audit.includes(needle), `image mapping audit missing ${needle}`));
});

test("meaningful images can open an accessible enlargement modal", () => {
  assert.match(primitivesSrc, /const ZoomableImage/);
  assert.match(primitivesSrc, /buttonLabel = "View larger"/);
  assert.match(primitivesSrc, /role="dialog"/);
  assert.match(primitivesSrc, /aria-modal="true"/);
  assert.match(primitivesSrc, /event\.key === "Escape"/);
  assert.match(primitivesSrc, /const isActivationKey = \(event\) =>/);
  assert.match(primitivesSrc, /event\.key === "Space"/);
  assert.match(primitivesSrc, /event\.key === "Spacebar"/);
  assert.match(primitivesSrc, /const onTriggerKeyDown = \(event\) =>/);
  assert.match(primitivesSrc, /const onCloseKeyDown = \(event\) =>/);
  assert.match(primitivesSrc, /onClick=\{openImage\}/);
  assert.match(primitivesSrc, /onMouseDown=\{\(event\) => \{ event\.stopPropagation\(\); closeImage\(\); \}\}/);
  assert.match(primitivesSrc, /onClick=\{\(event\) => \{ event\.stopPropagation\(\); closeImage\(\); \}\}/);
  assert.match(primitivesSrc, /ReactDOM\.createPortal/);
  assert.match(primitivesSrc, /triggerRef\.current\?\.focus/);
  assert.match(primitivesSrc, /rl-image-lightbox__close/);
  assert.match(tokensSrc, /\.rl-image-lightbox/);
  [
    studioSrc,
    submissionSrc,
    roleSrc,
    adminSrc,
    appSrc,
  ].forEach((source) => assert.match(source, /<ZoomableImage[\s\S]*caption=/));
});

test("active ReadyLoop image UI has no Canva-generated or Canva-hosted asset references", () => {
  const activeImageSource = [
    appSrc,
    studioSrc,
    submissionSrc,
    roleSrc,
    adminSrc,
    primitivesSrc,
    syncSrc,
    generatorSrc,
    displayFitGeneratorSrc,
    JSON.stringify(dashboardManifest),
  ].join("\n");
  assert.doesNotMatch(activeImageSource, /\bCanva\b|canva\.com|canva-generated|Canva-generated|Canva export/);
});

export default tests;
