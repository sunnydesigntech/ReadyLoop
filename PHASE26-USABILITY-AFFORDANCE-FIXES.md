# Phase 26 Usability Affordance Fixes

Phase 26 addressed the practical usability findings from the manual readiness pass after Phase 25.

## Findings Addressed

- My Journey step cards looked actionable but did not change state or route anywhere.
- The CardQuest AI demo modal close control was too small and relied on a precise click.
- Quick check cards could show a disabled answer check without explaining what the student needed to do first.
- Long student pages kept the left navigation visible, but navigation discoverability still needed a safer long-page affordance.
- Technical terms were present in quizzes and issue guidance without a lightweight plain-language explanation pattern.
- Admin user and audit tables exposed full sample identities in demo/public contexts.

## Fixes

- My Journey steps are now real buttons with clear route mapping: Understand to Study Studio, Check to Pre-Submit Check, Submit to guided submission, Improve to Revision Clinic, and Master to My Progress.
- CardQuest AI demo now has a 44px close button with an accessible label, Escape-key close support, backdrop click close, focus landing inside the modal, and focus restoration after close.
- Quick checks now show "Choose an answer first.", keep the Check answer button disabled until a visible option is selected, and only reveal correct-answer styling after checking.
- Student sidebar now scrolls independently on long pages, and long student pages include a compact Back to top control after scrolling.
- A reusable `TermHint` pattern now provides plain-language definitions, why the term matters, and one self-check for core DT terms.
- Admin users and audit actors are masked in demo/public contexts with an explicit demo privacy label.

## Verification

Coverage was added in `tests/phase26-usability.test.mjs` for journey step routing, modal accessibility, quick check validation, CTA consistency, glossary coverage, navigation discoverability, and admin privacy masking.
