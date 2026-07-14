# IB DT Alignment Audit

## Scope Note

This audit uses broad IB Design / Design Technology expectations that are common across MYP and DP thinking: understanding constraints, developing ideas, making and testing, evaluating outcomes, and communicating technical intent. Exact criterion codes should still be confirmed against Victoria Shanghai Academy's local unit plans.

## Overall Judgement

The current repo already aligns well with fabrication readiness, iteration, and technical communication. It aligns less well with investigation, reflection, and explicit curriculum mapping because those learning outcomes are mostly implied instead of surfaced directly in the UI.

## Strong Current Alignment

### Design constraints and manufacturing realism

The product strongly supports IB-style design learning around constraints:

- year-group size limits are explained as teaching choices
- machine and material choices are explicit
- issue codes encode real manufacturing problems
- revision is framed as part of the design process

This aligns especially well with DT expectations around designing for manufacture and responding to real production conditions.

### Iteration and improvement

The repo treats `needs_fix` as a coaching loop rather than a terminal failure. That is a strong fit for IB expectations around testing, refining, and improving outcomes.

### Communicating technical intent

The submission workflow requires correct file types, materials, screenshots, and naming conventions. This supports the DT habit of communicating design intent clearly enough for a real manufacturing process.

### Responsible technology use

The AI layer has explicit boundaries and audit logging. That supports a defensible story around ethical tool use and human oversight.

## Weak or Missing Alignment

### Investigation and prior learning activation

The current student home page does not yet foreground investigation questions such as:

- what do I need to understand before I build?
- what concept is most relevant to my next attempt?
- what prior mistakes should shape this version?

That weakens the “inquiry before making” side of IB DT.

### Explicit reflection

The system currently helps students revise, but it does not yet capture structured reflection about:

- what changed
- what was learned
- what trade-off was recognised
- how the next iteration should differ

### Visible curriculum mapping

The codebase claims learning outcomes in narrative form, but the product does not yet show a visible curriculum layer such as:

- concept tags tied to units
- year-specific DT capability ladders
- progress over recurring workshop concepts
- teacher-facing IB-aligned learning signals

## Recommended Alignment Model

### Strand 1: Understanding constraints

Current support:

- size caps
- machine-specific rules
- file-format constraints

Needed next:

- make these visible as concepts, not only blockers

### Strand 2: Developing a manufacturable idea

Current support:

- pathway choice
- material and machine matching
- issue-code feedback

Needed next:

- show students which concept they are actively strengthening through each revision

### Strand 3: Creating and refining the solution

Current support:

- revision checklist
- resubmission pathway
- technician annotations

Needed next:

- reflection prompt after revision or completion

### Strand 4: Evaluating outcome and process

Current support:

- limited implicit evaluation through status and completion

Needed next:

- prompt students to articulate what changed and why
- build a visible learning transcript over time

## Phase-Based Alignment Recommendations

### Phase 1

- move the student landing to concept-first framing
- make `learnLink` and issue concepts visible as learning units
- reframe status and revision as DT learning moments

### Phase 2

- add explicit curriculum / concept tags across issue codes and topic cards
- add teacher views for concept clusters and reteach opportunities

### Phase 3

- add lightweight reflection capture
- build reusable evidence exports for journals, portfolios, or conferencing

## Competition Value

For AIREA, the strongest IB-alignment claim is not that AI makes decisions faster. It is that GenAI helps students access technical feedback, understand constraints, and revise more deliberately, which is much closer to real DT learning.

## Summary Verdict

Current alignment is strongest in manufacturing literacy and iterative refinement.

Current alignment is weakest in explicit inquiry, reflection, and visible curriculum mapping.

The repo is therefore well-positioned for a learning-first IB DT story, but it still needs the UI to make that story visible rather than inferred.