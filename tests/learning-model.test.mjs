import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (typeof window === "undefined") globalThis.window = {};

const dataSrc = readFileSync(path.join(__dirname, "../lib/data.jsx"), "utf8");
// eslint-disable-next-line no-new-func
new Function(dataSrc)();

const {
  ISSUE_CODES,
  DEMO_JOBS,
  LEARNING_DIMENSIONS,
  deriveStudentLearningProfile,
  deriveClassLearningSignals,
  derivePreSubmissionCoach_,
} = window;

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("issue catalog: phase 2 learning metadata is attached to issue codes", () => {
  const issue = ISSUE_CODES.LC_PIXEL_LAYER_FOUND;
  assert.equal(issue.conceptFamily, "laser_file_logic");
  assert.equal(issue.conceptTitle, "Vector vs raster");
  assert.equal(issue.submissionImpact, "blocking");
  assert.ok(Array.isArray(issue.dtTerms) && issue.dtTerms.includes("vector"));
  assert.ok(Array.isArray(issue.relatedChecks) && issue.relatedChecks.length > 0);
  assert.ok(Array.isArray(issue.progressDimensions) && issue.progressDimensions.length > 0);
});

test("deriveStudentLearningProfile: empty input stays safe and returns all dimensions", () => {
  const profile = deriveStudentLearningProfile([], "Y9");
  assert.equal(profile.jobsCount, 0);
  assert.equal(profile.dimensions.length, Object.keys(LEARNING_DIMENSIONS).length);
  assert.equal(profile.currentFocus, null);
  assert.ok(typeof profile.progressNote === "string" && profile.progressNote.length > 0);
});

test("deriveStudentLearningProfile: real student history surfaces current focus and active dimensions", () => {
  const mayaJobs = DEMO_JOBS.filter(job => job.student === "Maya Iqbal");
  const profile = deriveStudentLearningProfile(mayaJobs, "Y9");
  assert.ok(profile.currentFocus, "expected a current focus for Maya's open revision");
  assert.equal(profile.currentFocus.title, "Vector vs raster");
  assert.ok(profile.recommendedFocus, "expected a recommended focus");
  assert.ok(Array.isArray(profile.conceptExplorer) && profile.conceptExplorer.length > 0,
    "expected concept explorer groups for the student learning view");
  assert.ok(Array.isArray(profile.studyPathways) && profile.studyPathways.length > 0,
    "expected study pathways for the student study mode");
  assert.ok(Array.isArray(profile.commonMistakes) && profile.commonMistakes.length > 0,
    "expected a common-mistake gallery for the student study mode");
  assert.ok(Array.isArray(profile.onboardingMissions) && profile.onboardingMissions.length > 0,
    "expected low-pressure onboarding missions for the student study mode");
  assert.ok(Array.isArray(profile.evidenceLedger) && profile.evidenceLedger.length > 0,
    "expected evidence ledger entries for the student learning view");
  assert.ok(profile.masteryMap.some(concept => concept.evidenceStageLabel),
    "expected evidence-stage labels on mastery-map concepts");
  assert.ok(profile.evidenceLedger.some(entry => /Demonstrated concepts|Reflection quality/.test(entry.label)),
    "expected phase 5 evidence-ledger entries for demonstration and reflection quality");
  const fileReadiness = profile.dimensions.find(dimension => dimension.id === "file_readiness");
  assert.ok(fileReadiness && fileReadiness.activeCount > 0,
    "file readiness should have an active signal for Maya's open laser revision");
  assert.ok(profile.masteryMap.some(concept => concept.masteryBandLabel),
    "expected mastery-band labels on mastery-map concepts");
  assert.ok(profile.studyPathways.some(pathway =>
    typeof pathway.entryQuestion === "string" &&
    pathway.entryQuestion.length > 0 &&
    Array.isArray(pathway.whatYouWillLearn) &&
    pathway.whatYouWillLearn.length > 0
  ), "expected study pathways to expose entry questions and learning outcomes");
  assert.ok(profile.commonMistakes.some(item =>
    typeof item.whatStudentsOftenDo === "string" &&
    item.whatStudentsOftenDo.length > 0 &&
    Array.isArray(item.howToCheckNextTime) &&
    item.howToCheckNextTime.length > 0
  ), "expected common mistake cards to expose richer teaching structure");
});

test("deriveClassLearningSignals: class-level concept patterns are derived from current jobs", () => {
  const classJobs = DEMO_JOBS.filter(job => job.class === "9D-DT");
  const signals = deriveClassLearningSignals(classJobs);
  assert.ok(Array.isArray(signals.topFamilies) && signals.topFamilies.length > 0,
    "expected top concept families for 9D-DT");
  assert.equal(signals.topFamilies[0].title, "Laser file logic");
  assert.ok(signals.improvingStudents.some(student => student.name === "Maya Iqbal"),
    "expected Maya to show as applying feedback across later ready jobs");
  assert.ok(Array.isArray(signals.instructionalPriorities) && signals.instructionalPriorities.length > 0,
    "expected instructional priorities derived from class patterns");
  assert.ok(signals.reflectionSignals && typeof signals.reflectionSignals.developed === "number",
    "expected reflection engagement counters in class learning signals");
  assert.ok(typeof signals.reflectionSignals.meaningful === "number" && typeof signals.reflectionSignals.generic === "number",
    "expected reflection quality counters in class learning signals");
  assert.ok(signals.instructionalPriorities.some(priority => priority.evidenceStageLabel),
    "expected instructional priorities to expose whether they are exposure-led or reflection-backed");
  assert.ok(typeof signals.progressNote === "string" && signals.progressNote.length > 0);
});

test("derivePreSubmissionCoach_: laser submissions get vector and kerf checks", () => {
  const coach = derivePreSubmissionCoach_("Y9", "laser_gcc_spirit", "dt");
  assert.ok(/Learn before you submit/.test(coach.headline), "expected a study-first headline");
  assert.ok(coach.checks.some(check => /vector/i.test(check.title) || /vector/i.test(check.body)),
    "expected laser coaching to include vector logic");
  assert.ok(coach.checks.some(check => /kerf|artboard|stroke/i.test(`${check.title} ${check.body}`)),
    "expected laser coaching to include file setup or kerf checking");
  assert.ok(Array.isArray(coach.commonMistakes), "expected common mistakes list");
  assert.ok(coach.checks.some(check =>
    Array.isArray(check.quickChecks) &&
    check.quickChecks.length > 0 &&
    Array.isArray(check.terms) &&
    check.terms.length > 0
  ), "expected structured self-check bullets and DT terms for the coach");
});

test("derivePreSubmissionCoach_: print submissions get printability and scale checks", () => {
  const coach = derivePreSubmissionCoach_("Y10", "printer_k2", "dt");
  assert.ok(coach.checks.some(check => /printability|manifold|thin walls/i.test(`${check.title} ${check.body}`)),
    "expected print coaching to include printability checks");
  assert.ok(coach.checks.some(check => /scale|dimension|X, Y, and Z|X\/Y\/Z/i.test(`${check.title} ${check.body}`)),
    "expected print coaching to include scale proof checks");
});

export default tests;
