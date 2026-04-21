# AI-Guided Learning Framing

## Position

AI in this product should be framed as a bounded learning guide, not a co-teacher, assessor, or workflow authority.

## The Right Educational Claim

The platform does not use AI to decide what counts as good design. It uses AI to make expert workshop knowledge more legible to students.

That is the correct educational claim because the real pedagogical value comes from three things:

- structured human-authored issue codes
- honest explanation of rules and constraints
- contextual follow-up support at the moment a student is confused or stuck

## Allowed AI Roles

### 1. Explainer

AI can explain:

- what a rule means
- why a constraint exists
- what a technician's diagnosis is trying to say
- what a workflow state means for the student

### 2. Translator

AI can translate dry technical feedback into year-appropriate, student-friendly language.

### 3. Study companion

AI can answer bounded questions about:

- vector vs raster
- kerf and fit
- STL vs 3MF
- dimension screenshots
- revision expectations
- pathway choice

### 4. Pattern spotter

AI can support pattern-based nudges such as repeated misconceptions, as long as those nudges stay invitational and do not become judgement labels.

## Disallowed AI Roles

AI must never:

- approve or reject work
- change state
- grade learning
- schedule machine time
- send consequential communication without human review
- speak as if it is the technician or teacher
- answer outside the workshop / DT learning scope

## Current Implementation Audit

The current repo already has strong safeguards:

- versioned prompts
- audit logging of AI calls
- off-topic refusal logic
- rate limiting for Ask
- clear human-only boundary for review decisions

The main implementation weakness found during inspection is contextual honesty:

- the server prompt expects student history and current-job context
- the client Ask flow was not yet sending that context

That gap reduces the credibility of the “contextual sidekick” claim and should be fixed before leaning on that story publicly.

## Recommended Framing Language

Preferred language:

- `Ask learning guide`
- `AI-supported explanation`
- `plain-language coaching`
- `guided follow-up`
- `bounded study support`

Language to avoid:

- `AI tutor`
- `AI teacher`
- `AI reviewer`
- `AI marks your work`
- `AI tells you what to build`

## UX Rules For AI Surfaces

1. AI should always be visibly labelled.
2. AI should always state its scope.
3. AI should be attached to real student context when available.
4. AI should never hide the original human diagnosis when one exists.
5. AI should direct consequential uncertainty back to human staff.

## Product Framing For AIREA

The strongest GenAI competition framing is:

- students often fail because technical expectations are invisible
- AI lowers the interpretation barrier without lowering the standard
- the system becomes more equitable because hidden workshop knowledge becomes easier to access
- human expertise remains authoritative

## Phase Guidance

### Phase 1

- make Ask contextual
- rename Ask to a learning-focused surface
- surface AI as guidance, not utility chrome

### Phase 2

- add concept-linked recommended prompts
- add class-level pattern nudges for teachers

### Phase 3

- add reflection scaffolds and evidence summaries with strict human review boundaries

## Summary

The right AI story here is not intelligence replacing judgement. It is interpretation support expanding access to expert knowledge. That is both safer and more educationally defensible.