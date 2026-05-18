# ReadyLoop GitHub PR Checklist

Release candidate path: `/tmp/readyloop-release-candidate`

## Required Before Pushing

- Do not push the current dirty `main`.
- Create a clean branch from updated `origin/main` or use a fresh clone.
- Copy only files approved by `READYLOOP-CLEAN-RELEASE-INVENTORY.md`.
- Keep `PUBLIC_DEMO` as the default mode.
- Keep `SCHOOL_INTERNAL` disabled unless a school-owned internal deployment is explicitly configured.
- Exclude real `.clasp.json`, `.clasprc*`, OAuth files, API keys, real Sheet IDs, real Drive folder IDs, Gmail recipients, and private student records.

## Candidate Verification

- Release candidate path exists: `/tmp/readyloop-release-candidate`.
- Release safety scan result: `PASS`.
- Candidate test result: `497 passed, 0 failed`.
- `npm run sync` works in the candidate.
- Real `.clasp.json` is excluded.
- Redacted clasp template exists: `appsscript/.clasp.example.json`.
- `READYLOOP-RELEASE-CANDIDATE-FILELIST.txt` exists in the candidate.
- `README.md` is generated from `READYLOOP-GITHUB-README-DRAFT.md`.

## Safety Checklist

- No real student data verified.
- No private emails verified.
- No production Sheet writes enabled by default.
- No real Drive upload enabled in `PUBLIC_DEMO`.
- No real Gmail send enabled in `PUBLIC_DEMO`.
- AI boundary verified: no grading, approval, rejection, scheduling, fabrication, hidden file inspection, or staff replacement.
- File-analysis boundary verified: metadata/reference checks are labelled honestly, SVG checks require safe content, STL checks are limited, and Drive links alone are not treated as inspected file contents.
- Ask Coach robustness verified: broad question-bank prompts produce direct, bounded, contextual answers and do not fall through to dead fallback.
- Public demo URL is intentionally documented and allowed.

## Human Review Required

- Review asset licensing.
- Review Apps Script config and deployment docs.
- Review school-owned deployment checklist.
- Review staff-pilot UAT and rollback instructions.
- Review scanner output in the clean branch.
- Review whether generated Apps Script fragments should be committed.

## Push Placeholder

Do not run this from the dirty workspace. Use these commands only in a fresh clone or clean branch after human review.

```bash
git clone https://github.com/sunnydesigntech/ReadyLoop.git readyloop-clean-release
cd readyloop-clean-release
git checkout -b codex/readyloop-clean-release

# Copy the reviewed candidate contents into this clean branch.
# Example only; inspect before running:
rsync -a --delete --exclude node_modules /tmp/readyloop-release-candidate/ ./

npm install
npm test
node scripts/readyloop-release-safety-scan.mjs .
node scripts/readyloop-verify-release-candidate.mjs .
npm run sync

# Review the diff before staging.
git status
git diff --stat
git diff

# Stage only reviewed files.
git add <reviewed files only>
git commit -m "Prepare ReadyLoop clean release candidate"
git push origin codex/readyloop-clean-release
```

Open a review PR after the clean branch is pushed.

Stop before commit/push if scanner, verifier, tests, sync, or human review fails.
## Whole-System Refinement Candidate Update - 2026-05-01

- Candidate source deployment reference: Apps Script `@171`.
- Required source/candidate test result before PR: `424 passed, 0 failed`.
- Required scanner/verifier result before PR: PASS.
- Include `READYLOOP-WHOLE-SYSTEM-REFINEMENT-AUDIT.md` in the review set.
- Confirm technician analysis helpers are note-drafting support only and do not automate send-back, approval, rejection, scheduling, production, or completion.

## Targeted Image Asset Candidate Update - 2026-05-01

- Candidate source deployment reference: Apps Script `@172`.
- Required source/candidate test result before PR: `429 passed, 0 failed`.
- Include `READYLOOP-IMAGE-ASSET-REFINEMENT-AUDIT.md`, `scripts/generate-readyloop-svg-assets.mjs`, and the targeted `assets/student/*.svg` batch in the review set.
- Confirm the release still excludes real `.clasp.json`, credentials, private data, real Sheet/Drive IDs, and unrelated local files.

## Visual-System Refinement Candidate Update - 2026-05-02

- Candidate source deployment reference: Apps Script `@173`.
- Required source/candidate test result before PR: `432 passed, 0 failed`.
- Include `READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md`, `READYLOOP-IMAGE-ASSET-REFINEMENT-AUDIT.md`, `scripts/generate-readyloop-svg-assets.mjs`, and the generated `assets/student/thumb-reflection-studio.svg` file in the review set.
- Confirm asset keys remain stable, informative visual alt text is preserved, and no external Drive/public image IDs are introduced.

## End-to-End Product QA Candidate Update - 2026-05-02

- Candidate source deployment reference: Apps Script `@174`.
- Required source/candidate test result before PR: `441 passed, 0 failed`.
- Include `READYLOOP-END-TO-END-PRODUCT-QA.md`, `tests/readyloop-end-to-end-product-qa.test.mjs`, and regenerated Apps Script fragments in the review set.
- Confirm file-analysis reliability wording, `Technician still reviews`, Ask Coach final prompts, public-demo safety, and no-hidden-file-inspection boundaries remain intact.

## AIREA Final Repo-Readiness Update - 2026-05-18

- Candidate source deployment reference: Apps Script `@190`.
- Required source/candidate test result before PR: `497 passed, 0 failed`.
- Include `docs/release-candidate/AIREA-FINAL-CODE-AND-REPO-READINESS-AUDIT.md` and `docs/release-candidate/AIREA-FINAL-DEMO-READINESS-CHECK.md` in the review set.
- Confirm README no longer shows stale `322 passed` validation or active live-provider setup wording.
- Confirm current public demo remains `PUBLIC_DEMO`, sample/session-only, deterministic/local Coach v2, and no live LLM/API/training/fine-tuning.
