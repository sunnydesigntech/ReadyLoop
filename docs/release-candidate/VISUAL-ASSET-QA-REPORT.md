# ReadyLoop Visual Asset QA Report

Date/time: 2026-05-05 12:35 HKT

## Scope

Post-implementation QA for the visual asset replacement/readability pass and the reusable `ZoomableImage` enlargement behavior. This review used source files and synced Apps Script fragments only. No deployment was performed, no pilot state was changed, and no production behavior was enabled.

## Changed Files Reviewed

- `lib/primitives.jsx`
- `lib/tokens.css`
- `lib/App.jsx`
- `lib/StudentStudio.jsx`
- `lib/SubmissionForm.jsx`
- `lib/RoleViews.jsx`
- `lib/Admin.jsx`
- `tests/readyloop-image-asset-refinement.test.mjs`
- `appsscript/app_jsx.html`
- `appsscript/studentstudio_jsx.html`
- `appsscript/submissionform_jsx.html`
- `appsscript/roleviews_jsx.html`
- `appsscript/admin_jsx.html`
- `appsscript/primitives_jsx.html`
- `appsscript/tokens_css.html`
- `appsscript/student_assets_jsx.html`

## Browser Surfaces Checked

- Overview / public demo landing: zoomable hero checked; no Canva UI text detected.
- Student dashboard / Home: 3 zoomable visuals checked; hero opened and closed successfully.
- Study Studio: zoomable hero checked; visual kept full artwork with surrounding HTML instruction text.
- Pre-Submit Check: 5 zoomable visuals checked; issue/example visuals opened and closed successfully.
- Guided Submit: initial selection-free screen checked; no detail-heavy zoomable image is displayed on that initial state.
- Submissions/status: zoomable status timeline checked.
- Revision Clinic: 3 zoomable visuals checked.
- My Progress / Reflect: progress and reflection visuals checked.
- Ask Coach visual area: active-state smoke checked; no Canva UI text detected.
- Technician queue/detail: zoomable technician review visual checked.
- Teacher dashboard: zoomable teacher monitoring visual checked.
- Admin dashboard/preflight/handoff: zoomable admin safety visual checked.

## ZoomableImage Behavior Checklist

- Visible `View larger` affordance: PASS.
- Mouse/tap opens enlarged image: PASS.
- Enter opens enlarged image: PASS.
- Space opens enlarged image: PASS.
- Escape closes modal: PASS.
- Close button closes modal by click: PASS.
- Close button closes modal by keyboard: PASS.
- Backdrop click closes modal: PASS.
- Focus return path exists and was code-reviewed through `triggerRef` restoration: PASS.
- Modal has accessible dialog semantics and labelled title/caption: PASS.
- Image alt text remains available in the enlarged view: PASS.
- Enlarged image uses viewport-fitting and scroll-safe lightbox styles: PASS.
- No duplicated IDs found; `React.useId()` is used per instance: PASS.
- Concrete QA fix made: the lightbox is now rendered through a React portal so it is not trapped under card or app-bar stacking contexts.

## Asset-Origin Checklist

- Active Canva references: none found.
- Canva filenames/comments/alt text/metadata references: none found in active image source, generated fragments, or release-candidate docs checked by this task.
- New external image URLs: none introduced for active UI assets.
- Broken asset keys: none found.
- Manifest-backed dashboard entries: 52 entries, 0 missing optimized assets, 0 missing source assets, 0 duplicate keys.
- Display-fit SVG overrides: 41 entries.
- Unknown/blocked active assets: none found.

## Accessibility And Readability Findings

- Instructional visuals have meaningful alt text and captions available to the modal.
- Small-card images use contained/display-fit SVG variants where needed, reducing dependence on tiny embedded text.
- Critical student/staff instructions remain in HTML near the images rather than only inside image pixels.
- Browser QA confirmed enlarged images can be opened and closed without leaving the page locked.
- Mobile-ish readability is supported by responsive CSS constraints and viewport-fitting lightbox rules; laptop/desktop readability was checked in the local browser preview.

## Generated Apps Script Sync Status

- `npm run sync` was run after the source fix.
- `appsscript/primitives_jsx.html` includes the portal-backed lightbox markup.
- `appsscript/tokens_css.html` includes the lightbox and zoomable-image styles.
- `appsscript/student_assets_jsx.html` still resolves stable asset keys.
- No generated visual fragment contains a Canva reference.

## Tests And Checks

- `npm test`: PASS, `458 passed, 0 failed`.
- `npm run sync`: PASS; generated Apps Script fragments refreshed.
- `node scripts/readyloop-release-safety-scan.mjs docs/release-candidate`: PASS.
- `node scripts/readyloop-release-safety-scan.mjs`: FAIL on known dirty-main blockers outside this visual QA change (`appsscript/.clasp.json` and legacy README wording).
- `node scripts/readyloop-verify-release-candidate.mjs`: FAIL on known dirty-main blockers outside this visual QA change (root repo metadata, missing clean-candidate files, and local clasp file).
- Clean release-candidate `npm run sync`: PASS.
- Clean release-candidate `node scripts/readyloop-release-safety-scan.mjs`: PASS.
- Clean release-candidate `node scripts/readyloop-verify-release-candidate.mjs`: PASS.
- Clean release-candidate `npm test`: PASS, `458 passed, 0 failed`.

## Status

Deployment status: not deployed.

Public demo status: source/candidate visually refined; public demo safety boundary unchanged.

`SCHOOL_INTERNAL` status: disabled by default and not enabled on the public deployment.

Pilot status: Stage 1 Staff Pilot Start remains `NO-GO`.

UAT status: `NO-GO` until school-owned Stage 1 evidence passes.

Live student status: `NO-GO`.

Next required human action: human visual review and deployment approval decision for the public-demo visual cleanup; separate school IT/admin evidence is still required before any staff pilot can start.

Visual QA Decision: READY_FOR_HUMAN_REVIEW
