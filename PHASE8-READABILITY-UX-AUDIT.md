# Phase 8 — Readability UX Audit

## Baseline verified before edits

- Working tree was clean.
- HEAD was `354ee65b`.
- Full suite was `219 passed, 0 failed`.
- Public deployment and execution deployment were both at Apps Script version `75`.
- The product direction in code remains learning-first DT self-study, not admin-first workflow.

## 1. Which student pages are still too dense

### Student home

- Still the densest student surface overall.
- Too many major blocks appear with similar visual weight.
- The segmented `Start here / Study studio / My progress` control makes the student choose navigation mode before the page itself has established a natural learning order.
- Some sections are already improved, but the whole page still behaves more like three mini dashboards than one guided studio page.

### Submission form

- The pre-submit coach is directionally correct but still presents too much explanation at once in the right rail.
- The distinction between immediate checks and deeper explanation can still be clearer.

### Needs-fix view

- Stronger than before, but the two-column layout still competes with the intended reading order.
- Preview, timeline, reflection, and issue cards still feel too simultaneous.

## 2. Where too many blocks appear at once

### Student home

- Hero + snapshot + AI explainer + lane switcher all compete before the student reaches the first real learning task.
- In `study` and `progress` mode, several full-width card grids can stack with similar weight.
- Progress, mastery, evidence, and workflow can still appear too close together once the user enters progress mode.

### Needs-fix view

- Step cards + concept banner + preview + timeline + reflection + issue cards can all compete within one early viewport.

## 3. Where students still have to “figure out where to look”

### Student home

- The lane switcher asks the student to decide structure instead of the page showing structure.
- It is not yet obvious enough what is:
  - “do now”
  - “learn now”
  - “open only if needed”

### Needs-fix view

- Students still need to infer that the main working area is the issue-card stack, not the preview/timeline side.

## 4. Where copy is still too paragraph-heavy

### Student home

- Hero body copy
- learning snapshot intro
- section intros for start / study / progress
- some mastery and reflection cards

### Submission form

- right-rail explanation copy
- machine-limit explanation in `why` panel

### Needs-fix view

- header summary
- concept-learning banner
- reflection intro
- some issue detail blocks

## 5. Where point-form conversion is needed

- Student hero support copy should become:
  - one-line orientation
  - three short bullets
- submission coach panels should show:
  - top checks
  - short reasons
  - optional deeper explanation
- needs-fix summary should show:
  - what happened
  - what to fix first
  - what to save as learning
  - when to re-upload

## 6. Where scroll order should be redesigned

### Student home

Recommended order:

1. hero + start here
2. what to learn now
3. mistake to avoid next
4. progress summary
5. deeper study / exploration

### Needs-fix view

Recommended order:

1. what happened
2. what to fix first
3. issue cards
4. submitted-file reference and optional timeline
5. reflection
6. re-upload

## 7. What should be removed, collapsed, or progressively revealed

### Collapse or defer

- student lane switcher as the primary navigation device
- deeper concept explorer
- evidence ledger
- rich mastery detail
- technician diagnosis in issue cards
- revision timeline
- reflection prompt set until the student is ready

### Keep visible

- one start action
- one concept focus
- one mistake-prevention focus
- one compact progress signal
- one bounded-AI explanation

## Highest-value next fix

Turn the student home from a mode-switched surface into a true long-scroll learning page with a fixed reading order:

- start here
- learn now
- avoid this mistake
- check progress
- open deeper study only if needed

That change will remove the largest remaining source of cognitive load while making the system feel much more like a self-learning DT studio.
