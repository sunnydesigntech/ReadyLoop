import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("technician role UI completion: human-controlled hero and queue controls remain explicit", () => {
  [
    "dt-tech-shell",
    "dt-tech-detail-header",
    "dt-tech-review-boundary",
    "Technician POV",
    "Human-controlled fabrication review",
    "Approve, queue, return, or reject safely",
    "Attach issue codes students can learn from",
    "AI may explain terms, not approve production",
    "Open Jobs sheet",
    "Open uploads folder",
    "sorted newest first",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
});

test("technician role UI completion: queue/detail polish keeps the review workspace readable", () => {
  [
    "dt-tech-queue-row",
    "dt-tech-row-title",
    "dt-tech-progress-card",
    "dt-tech-preview-card",
    "dt-tech-side-stack",
    "dt-tech-raw-data-toggle",
    "dt-tech-filter",
    "dt-tech-list-heading",
    "Review queue",
    "Human review stays final",
    "Open sample storage fields",
  ].forEach(text => assert.ok(roleSrc.includes(text), `missing ${text}`));
});

test("technician role UI completion: each queued submission gets project-specific preview artwork", () => {
  assert.match(roleSrc, /const TechnicianSubmissionArtwork = \(\{ job \}\)/);
  [
    "coursework-chassis",
    "organiser-front",
    "bookmark-pattern",
    "diffuser-ring",
    "trophy-base",
    "animal-tag",
    "stackable-tray",
  ].forEach(kind => assert.ok(roleSrc.includes(`\"${kind}\"`), `missing ${kind} preview`));
  assert.match(roleSrc, /data-preview-kind=\{kind\}/);
  assert.match(roleSrc, /<TechnicianSubmissionArtwork job=\{job\} \/>/);
});

test("technician role UI completion: review actions are guarded and demo-visible", () => {
  assert.match(roleSrc, /Send back with issues/);
  assert.match(roleSrc, /Confirm — send back/);
  assert.match(roleSrc, /disabled=\{busy \|\| selectedCodes\.length === 0\}/);
  assert.match(roleSrc, /Confirm rejection/);
  assert.match(roleSrc, /disabled=\{busy \|\| !noteText\.trim\(\)\}/);
  assert.match(roleSrc, /Copy student-friendly note/);
  assert.match(roleSrc, /Open file reference/);
});

test("technician role UI completion: demo submissions expose file references without implying Drive upload", () => {
  assert.match(roleSrc, /isDemoSubmission/);
  assert.match(roleSrc, /job\.file_url \|\| job\.file_reference \|\| job\.file_name/);
  assert.match(roleSrc, /demo\/file reference/);
  assert.match(roleSrc, /no real Drive upload/);
  assert.match(roleSrc, /public demo does not upload real files or write production rows/);
  assert.match(roleSrc, /Public demo submissions store file references only/);
  assert.match(roleSrc, /job\.file_drive_id \|\| job\.file_reference \|\| job\.file_name/);
});

test("technician role UI completion: issue picker has AI explanation without making decisions", () => {
  assert.match(roleSrc, /AI explanation/);
  assert.match(roleSrc, /Draft student-friendly feedback for \$\{ic\.code\}/);
  assert.match(roleSrc, /without approving, rejecting, or grading the work/);
  assert.match(roleSrc, /Explain \$\{firstIssueCode\} in student-friendly language/);
});

export default tests;
