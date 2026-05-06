# ReadyLoop Release Candidate Manifest

Generated: 2026-05-03 21:35:00 HKT

Release candidate path: `/tmp/readyloop-release-candidate`

## Source State

- Source Apps Script deployment: `@188`.
- Public demo URL: `https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec`.
- Source test baseline before final product hardening: `380 passed, 0 failed`.
- Current source test result after student-home landing cleanup: `456 passed, 0 failed`.
- GitHub status: not pushed, not committed, not staged from the mixed dirty tree.

## Release Mode Boundary

- Default release mode remains `PUBLIC_DEMO`.
- `PUBLIC_DEMO` is sample/session-only: no production Sheet writes, no real Drive upload, no real Gmail send, and no private student data exposure.
- `SCHOOL_INTERNAL` requires school-owned Apps Script, approved Sheet/Drive/Gmail/User/Audit config, privacy/retention review, and staff UAT before live student use.

## Copied File List

The candidate contains a generated file list. The complete list is stored at:

- `/tmp/readyloop-release-candidate/READYLOOP-RELEASE-CANDIDATE-FILELIST.txt`

Copied categories:

- `lib/`
- `appsscript/` source and generated fragments
- `tests/`
- `prompts/`
- selected `scripts/`
- `assets/`
- `package.json`
- `package-lock.json`
- selected ReadyLoop docs
- generated `README.md` from `READYLOOP-GITHUB-README-DRAFT.md`
- bounded file-analysis docs for metadata/reference, SVG, and STL checks
- Ask Coach robustness docs covering contextual fallback, issue knowledge maps, question-bank QA, answer rubric, and exact failure regression.
- whole-system refinement audit covering Student, file analysis, Technician, Teacher, Admin, Ask Coach context, UI, and blocked/config-gated items.
- targeted image asset refinement docs covering the replacement of broad stopgap workspace renders with page-specific ReadyLoop SVG assets.
- visual-system refinement audit covering asset key/accessibility mapping, student flow visuals, Technician/Teacher/Admin visual coherence, Ask Coach visual context, and responsive QA.
- end-to-end product QA covering Student, file analysis, Technician, Teacher, Admin, Ask Coach, visual, responsive, error/empty, release, and safety gates.
- Study Studio crash investigation covering the missing prop root cause, recovery fallback, and deployed @175 fix.
- user-generated ReadyLoop dashboard image mapping covering 52 supplied PNGs, optimized JPEG overrides, stable asset-key routing, and no mismatched image findings.
- overview hero fit correction preserving the full supplied `heroOverviewReadyLoop` dashboard artwork with `object-fit: contain` instead of crop-first cover.
- Student Home/Study Studio final image-fit correction: `heroHomeLearningStudio` now uses the restored original fabrication-workspace image, `2.png` is documented as an unused Student Home mismatch, Study Studio thumbnails use full-image containment, and SubmissionForm image lookup no longer overrides Student Studio image lookup.
- image exhibition fit correction: the Student Home fabrication hero and Studio Coach badge were recropped around their useful subject areas, and Study Studio "Up next for you" previews were enlarged with title-aware concept art.
- full image display-fit correction: text-free SVG overrides were generated for small-card, issue, operational, empty-state, and coach contexts; hero scenes now use full contain; the verified live deployment is Apps Script `@187`.
- student-home landing cleanup: public demo mode now opens the Student dashboard directly, while the Overview remains available from the role switcher; Student Home no longer leads with the returned `J-2043` next-action banner.

## Excluded File List

Excluded from the candidate:

- `.git/`
- `.claude/`
- `node_modules/` from the dirty repo
- `.clasprc*`
- real `appsscript/.clasp.json`
- local screenshots, recordings, downloads, and temporary files
- historical `PHASE*`, legacy renamed project docs, and unrelated final scratch docs
- CSV exports unless manually verified as sample-only
- any known real private data files

## Redacted Or Replaced Files

- `appsscript/.clasp.json` was not copied.
- `appsscript/.clasp.example.json` was created with `YOUR_SCHOOL_OWNED_SCRIPT_ID`.
- `README.md` was generated from the GitHub README draft for candidate review.

## Scanner Result

Command:

```bash
cd /tmp/readyloop-release-candidate
node scripts/readyloop-release-safety-scan.mjs /tmp/readyloop-release-candidate
```

Result:

- `PASS ReadyLoop release safety scan`
- Checked files: `188`

Scanner notes:

- Public demo URL and known public deployment ID are intentionally allowlisted.
- Demo placeholder emails and sample IDs are allowed.
- Scanner skips generated base64 asset blobs, package lock integrity hashes, and scanner test fixtures.

## Candidate Install/Test Result

Commands:

```bash
cd /tmp/readyloop-release-candidate
npm install
node scripts/readyloop-verify-release-candidate.mjs /tmp/readyloop-release-candidate
npm test
npm run sync
```

Results:

- `npm install` completed. Node engine warnings were reported because local Node is `v18.14.0` while `@google/clasp` prefers Node `>=20`; install still completed.
- `node scripts/readyloop-verify-release-candidate.mjs /tmp/readyloop-release-candidate`: `PASS`.
- `npm test`: `456 passed, 0 failed`.
- `npm run sync`: completed and regenerated Apps Script fragments using bundled local assets.
- Final post-sync release safety scan: `PASS`.
- Final post-sync release verifier: `PASS`.
- Candidate `node_modules/` removed after verification.

## Remaining Human Review Items

- Confirm asset licensing for bundled sample/demo visuals.
- Confirm no school-owned Sheet, Drive, Gmail, OAuth, or Apps Script IDs are introduced before GitHub publication.
- Review `appsscript/Config.gs`, `Files.gs`, `Mail.gs`, `Code.gs`, and `Jobs.gs` before public release.
- Decide whether generated Apps Script fragments should be committed, or whether maintainers should regenerate with `npm run sync`.
- Run a fresh scan and tests in a clean branch before opening the PR.
- Review bounded file-analysis wording: metadata/reference checks are not content inspection, SVG checks are heuristic where applicable, STL manifold/dimensions remain unverified, and technicians remain final reviewers.
- Review Ask Coach contextual fallback and question-bank wording: vague prompts should answer from issue, concept, analysis, page, or general DT context without implying approval, grading, production action, or hidden file inspection.
- Review whole-system refinement wording: technician analysis helpers draft notes only; all send-back, approval, queue, rejection, production, and completion decisions remain human-controlled.
- Review targeted image assets: locally generated SVGs are deterministic, sample-safe, and context-specific, but human reviewers should still confirm visual fit and licensing policy before public repository publication.
- Review visual-system refinement: asset keys remain stable, reflection support now uses `thumbReflectionStudio`, and accessibility alt text is documented for informative visuals.
- Review end-to-end product QA: file-analysis reliability wording is explicit, student next-action assertions are protected, and technician-review boundaries are visible in submission/file-analysis surfaces.
- Review Study Studio crash fix: session progress props are passed into `StudyStudioPage`, corrupted public-demo progress is reset safely, and the recovery fallback does not expose debug details or private data.
- Review user-generated image mapping: 52 requested target keys are covered, optimized JPEG overrides are embedded for Apps Script, original PNGs remain source/review assets, and `2.png` is intentionally unused for Student Home because it does not match the requested original fabrication-workspace hero.
- Review overview hero fit correction: `heroOverviewReadyLoop` remains the selected supplied image, but the live layout now preserves the full dashboard artwork instead of cropping the top/side content.
- Review Student Home/Study Studio image fit correction: `heroHomeLearningStudio` uses the original Student Home image, Study Studio pathway and lesson cards use full-image containment, and title-aware routing avoids repeating unrelated CAD/CAM thumbnails.
- Review image exhibition fit correction: `hero-home-learning-studio.jpg` and `coach-badge-ready-loop.jpg` are tighter optimized crops of existing source images, Study Studio lesson previews are larger and title-aware, and stable asset keys remain unchanged.
- Review full image display-fit correction: `@187` is the verified live bundle after correcting the local Apps Script push root; small-card SVG variants should be reviewed for visual clarity and licensing before publication.
- Review student-home landing cleanup: `@188` is the verified live bundle for starting public demo visitors on the Student dashboard and suppressing the returned-issue banner on Student Home only.

## Publication Status

- Published from the clean release branch only.
- Dirty local `main` was not pushed.
- Dirty local `main` was not staged.
- GitHub source release target: `v0.1.0`.
- GitHub publication must continue to exclude real `.clasp.json`, credentials, private Google IDs, private student data, and production behavior.

## v0.1.0 GitHub Source Release - 2026-05-06

- Package metadata now records version `0.1.0`.
- `CHANGELOG.md` lists the public-demo source release changes.
- Current clean-candidate tests: `458 passed, 0 failed`.
- Clean release-candidate safety scan: `PASS`.
- Clean release-candidate verifier: `PASS`.
- Visual QA status: `READY_FOR_HUMAN_REVIEW`.
- Active Canva UI references: none found.
- `ZoomableImage` lightbox: mouse/tap, Enter, Space, Escape, close button, backdrop close, captions, alt text, focus-return path, and portal stacking behavior are covered.
- `PUBLIC_DEMO` remains safe and sample/session-only.
- `SCHOOL_INTERNAL` remains disabled/config-ready only.
- Stage 1 staff pilot remains `NO-GO` until school IT/admin returns completed setup evidence.
