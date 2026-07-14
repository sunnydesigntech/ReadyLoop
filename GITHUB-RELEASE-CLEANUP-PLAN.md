# GitHub Release Cleanup Plan

Repository target: https://github.com/sunnydesigntech/ReadyLoop

Current status: local `main` is mixed dirty and ahead/behind origin, so this workspace should not be force-pushed or published as a mixed snapshot.

## Current Release Candidate

- Candidate path: `/tmp/readyloop-release-candidate`.
- Candidate manifest: `READYLOOP-RELEASE-CANDIDATE-MANIFEST.md`.
- Candidate checklist: `READYLOOP-GITHUB-PR-CHECKLIST.md`.
- Reviewer summary: `READYLOOP-RELEASE-REVIEWER-SUMMARY.md`.
- Diff summary: `READYLOOP-RELEASE-CANDIDATE-DIFF-SUMMARY.md`.
- Candidate scan result: `PASS ReadyLoop release safety scan`.
- Candidate verifier result: `PASS ReadyLoop release candidate verification`.
- Candidate test result: `443 passed, 0 failed`.
- The candidate is not pushed, committed, or staged. It is ready for human review only.
- The candidate includes the bounded file-analysis layer and must preserve its limits: no hidden Drive fetch, no full geometry approval, no AI approval/rejection, and technician review remains required.
- The candidate includes the Ask Coach question-bank/rubric pass and must preserve robust answers for vague student, staff, admin, and judge prompts without dead fallback.
- The candidate includes the Study Studio crash fix and must preserve explicit progress prop passing, corrupted session-progress recovery, and the user-safe Study Studio fallback.

## Recommended Release Pass

1. Do not push the current local `main`.
2. Create a clean branch from updated `origin/main`, or use a fresh clone.
3. Copy or cherry-pick only files approved by `READYLOOP-CLEAN-RELEASE-INVENTORY.md`.
4. Exclude temporary files, screenshots, browser archives, local caches, old phase docs, and unrelated historical work.
5. Run `node scripts/readyloop-release-safety-scan.mjs <candidate files>`.
6. Remove or separate deployment-specific config:
   - `.clasp.json`
   - `.clasprc*`
   - production Sheet IDs
   - production Drive folder IDs
   - private email recipients
7. Review for secrets before publishing:
   - API keys
   - OAuth tokens
   - private `.clasprc` files
   - real spreadsheet IDs if not intended for public release
   - real Drive folder IDs if not intended for public release
   - real student names, emails, phone numbers, submissions, screenshots, or file links
8. Keep public sample/demo data only.
9. Include `READYLOOP-GITHUB-README-DRAFT.md` or update `README.md` from it.
10. Run the full test suite before pushing.
11. Push the clean branch and open a review PR before merging or tagging.

## Human Review Checklist

- No real student names, emails, file links, screenshots, or records.
- No private Apps Script, Sheet, Drive, Gmail, OAuth, or API secrets.
- Public demo URL is intentionally documented and allowed.
- `PUBLIC_DEMO` remains the public default.
- `SCHOOL_INTERNAL` setup is documented as school-owned and approval-gated.
- AI boundary remains explicit: no grading, approval, rejection, scheduling, fabrication, hidden file inspection, or staff replacement.

## Public Positioning

- Product: ReadyLoop.
- Platform: DT Learning Studio.
- Subject: IB Design Technology.
- Slogan: 準備好，先好交.
- Loop: Learn · Check · Submit · Revise · Reflect.
- AI role: explanation, preparation, revision, reflection, and next-step guidance.
- Human role: teachers and technicians keep final decisions.
- Public demo: sample/demo data only.
## Whole-System Refinement Release Note - 2026-05-01

- Latest deployed source state: Apps Script `@172`.
- Latest source test result: `429 passed, 0 failed`.
- The clean candidate must include the whole-system refinement audit and the updated generated Apps Script fragments.

## Targeted Image Asset Release Note - 2026-05-01

- Latest deployed source state: Apps Script `@172`.
- Latest source test result: `429 passed, 0 failed`.
- The clean candidate must include the targeted local SVG assets, the deterministic generator script, the image asset refinement audit, and the updated generated Apps Script fragments.
- Do not add Canva-generated or external images to the clean release unless their source, licence, and publication rights have been explicitly reviewed.
- Do not push the dirty local `main`; copy only inventory-approved files into a clean branch or fresh clone, then rerun scanner, verifier, tests, and sync before opening a PR.

## Visual-System Refinement Release Note - 2026-05-02

- Latest deployed source state: Apps Script `@173`.
- Latest source test result: `432 passed, 0 failed`.
- The clean candidate must include `READYLOOP-VISUAL-SYSTEM-REFINEMENT-AUDIT.md`, the updated image asset audit, the deterministic SVG generator, the updated generated Apps Script fragments, and `assets/student/thumb-reflection-studio.svg`.
- Keep the current dirty `main` out of GitHub. Use the release candidate in a fresh clone or clean branch only after scanner, verifier, tests, sync, and human review pass.

## End-to-End Product QA Release Note - 2026-05-02

- Latest deployed source state: Apps Script `@174`.
- Latest source test result: `441 passed, 0 failed`.
- The clean candidate must include `READYLOOP-END-TO-END-PRODUCT-QA.md`, `tests/readyloop-end-to-end-product-qa.test.mjs`, the updated generated Apps Script fragments, and the strengthened file-analysis/Ask Coach boundary wording.
- Keep the current dirty `main` out of GitHub. The candidate is human-review-ready only after scanner, verifier, tests, sync, and manual review pass.
