import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const tokensSrc = read("lib/tokens.css");
const primitivesSrc = read("lib/primitives.jsx");
const adminSrc = read("lib/Admin.jsx");
const roleViewsSrc = read("lib/RoleViews.jsx");
const studioSrc = read("lib/StudentStudio.jsx");
const submissionSrc = read("lib/SubmissionForm.jsx");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("UI consistency: typography uses one loaded display family", () => {
  assert.match(tokensSrc, /--font-sans:\s*"Inter Tight"/);
  assert.match(tokensSrc, /--font-serif:\s*var\(--font-sans\)/);
  assert.doesNotMatch(primitivesSrc, /Fraunces/);
});

test("UI consistency: shared missing tokens are defined", () => {
  [
    "--ink-650:",
    "--radius-control:",
    "--radius-surface:",
    "--radius-image:",
    "--shadow-card:",
  ].forEach((token) => assert.ok(tokensSrc.includes(token), `missing ${token}`));
});

test("UI consistency: Button primitive always carries shared classes and radius token", () => {
  assert.match(primitivesSrc, /const buttonClassName = \[/);
  assert.match(primitivesSrc, /"dt-button"/);
  assert.match(primitivesSrc, /`dt-button--\$\{variant\}`/);
  assert.match(primitivesSrc, /`dt-button--\$\{size\}`/);
  assert.match(primitivesSrc, /className=\{buttonClassName\}/);
  assert.match(primitivesSrc, /borderRadius:\s*"var\(--radius-control\)"/);
  assert.match(tokensSrc, /\.dt-button\s*\{/);
  assert.match(tokensSrc, /\.dt-button:hover:not\(:disabled\)/);
});

test("UI consistency: meaningful image frames share fit and radius rules", () => {
  assert.match(tokensSrc, /\.rl-image-frame\s*\{[^}]*border-radius:\s*var\(--radius-image\)\s*!important;/s);
  assert.match(tokensSrc, /\.rl-image-frame > img,\s*\.rl-image-frame \.rl-zoomable-image__trigger img\s*\{[^}]*display:\s*block;/s);
  assert.match(tokensSrc, /\.rl-zoomable-image__trigger\s*\{[^}]*border-radius:\s*inherit;/s);
  assert.match(tokensSrc, /\.rl-zoomable-image__trigger img\s*\{[^}]*display:\s*block;/s);
});

test("UI consistency: Guided Submit hero uses the same zoomable image pattern", () => {
  assert.match(submissionSrc, /<ZoomableImage[\s\S]*src=\{heroAssetSrc\}/);
  assert.match(submissionSrc, /caption=\{`\$\{isPrinter \? "3D printing workspace preview" : "Laser cutting workspace preview"\}/);
  assert.match(submissionSrc, /className="rl-zoomable-image--absolute rl-zoomable-image--fill"/);
  assert.match(submissionSrc, /imageClassName="rl-image--hero-contain"/);
});

test("UI consistency: Guided Submit step 3 stays readable and uses purpose-specific preview art", () => {
  assert.match(tokensSrc, /\.dt-studio-submit-quiz-grid\s*\{[^}]*grid-template-columns:\s*minmax\(260px,\s*0\.82fr\)\s*minmax\(420px,\s*1\.38fr\);/s);
  assert.match(tokensSrc, /\.dt-guided-submit-learning-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(220px,\s*1fr\)\);/s);
  assert.match(submissionSrc, /className="dt-guided-submit-quiz-card"/);
  assert.match(submissionSrc, /className="dt-guided-submit-learning-grid"/);
  assert.match(submissionSrc, /submitCamPrepVisual/);
  assert.match(submissionSrc, /submitUploadCheckLaser/);
  assert.match(submissionSrc, /submitUploadCheckPrint/);
  assert.match(submissionSrc, /height: mediaFit === "contain" \? 168 : 128/);
});

test("UI consistency: submission status detail uses real fitted preview art, not a striped placeholder", () => {
  assert.match(roleViewsSrc, /statusJobPreviewPrint/);
  assert.match(roleViewsSrc, /statusJobPreviewLaser/);
  assert.match(roleViewsSrc, /className="dt-status-preview-grid"/);
  assert.match(roleViewsSrc, /className="rl-image-frame rl-image--status-preview"/);
  assert.match(roleViewsSrc, /imageClassName="rl-image--card-close"/);
  assert.match(roleViewsSrc, /objectFit: "contain"/);
  assert.doesNotMatch(roleViewsSrc, /<PlaceholderImage label=\{`\$\{job\.title\.toLowerCase\(\)\} preview`\} height=\{260\}/);
});

test("UI consistency: student page heroes share one title and image grid system", () => {
  assert.match(tokensSrc, /\.dt-page-hero-card\s*\{/);
  assert.match(tokensSrc, /\.dt-page-hero-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*minmax\(300px,\s*0\.88fr\);/s);
  assert.match(tokensSrc, /\.dt-page-hero-grid\s*\{[^}]*min-height:\s*clamp\(220px,\s*20vw,\s*315px\);/s);
  assert.match(tokensSrc, /\.dt-page-hero-title\s*\{[^}]*font-family:\s*var\(--font-sans\);/s);
  assert.match(tokensSrc, /\.dt-page-hero-title\s*\{[^}]*font-size:\s*clamp\(30px,\s*3\.1vw,\s*48px\);/s);
  assert.match(tokensSrc, /\.dt-page-hero-title\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(studioSrc, /className="dt-studio-home-hero-card dt-page-hero-card"/);
  assert.match(studioSrc, /className="dt-page-hero-grid"/);
  assert.match(studioSrc, /className="small-caps dt-page-hero-kicker"/);
  assert.match(studioSrc, /className="dt-page-hero-title"/);
  assert.match(studioSrc, /const heroMinHeight = "clamp\(210px, 20vw, 315px\)";/);
  assert.doesNotMatch(studioSrc, /minHeight:\s*compact \? 156 : 198/);
  assert.doesNotMatch(studioSrc, /fontSize:\s*compact \? 31 : 38/);
  assert.doesNotMatch(studioSrc, /letterSpacing:\s*-[0-9]/);
  assert.doesNotMatch(studioSrc, /minHeight:\s*compact \? 142/);
});

test("UI consistency: page and dashboard headings use the same sans display tone", () => {
  assert.doesNotMatch(adminSrc, /fontFamily:\s*"var\(--font-serif\)"/);
  assert.doesNotMatch(roleViewsSrc, /fontFamily:\s*"var\(--font-serif\)"/);
  assert.doesNotMatch(adminSrc, /letterSpacing:\s*-[0-9]/);
  assert.doesNotMatch(roleViewsSrc, /letterSpacing:\s*-[0-9]/);
  assert.match(tokensSrc, /\.dt-overview-headline\s*\{[^}]*font-family:\s*var\(--font-sans\);/s);
  assert.match(tokensSrc, /\.dt-overview-headline\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(tokensSrc, /\.dt-role-mission-title\s*\{[^}]*letter-spacing:\s*0;/s);
  assert.match(tokensSrc, /\.dt-role-card-title\s*\{[^}]*letter-spacing:\s*0;/s);
});

export default tests;
