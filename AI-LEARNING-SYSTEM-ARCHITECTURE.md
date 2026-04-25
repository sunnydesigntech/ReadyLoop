# AI Learning System Architecture

## Purpose

AI in this repo is used to improve understanding, not to automate educational judgement.

## Architecture Layers

### 1. Deterministic knowledge layer

Source:

- `ISSUE_CODES` in `lib/data.jsx`
- rule data in `YEAR_RULES`
- workflow response library in `lib/ai.jsx`
- prompt files in `prompts/`

This layer is the core educational substance. It is structured, inspectable, and safe.

### 2. Client AI layer

Source:

- `lib/ai.jsx`

Responsibilities:

- accept typed AI requests only
- apply off-topic refusal guard
- choose between server and fallback implementations
- log AI calls through the audit layer

### 3. Server AI layer

Source:

- `appsscript/AI.gs`

Responsibilities:

- keep API keys server-side
- enforce rate limits for Ask
- interpolate prompts
- call Anthropic when configured
- return refused responses when AI is unavailable
- append audit records

### 4. Prompt layer

Source:

- `prompts/ask-sidekick.md`
- `prompts/explain-rule.md`
- `prompts/paraphrase-issues.md`

Responsibilities:

- define scope
- enforce educational tone
- prohibit grading, approval, rejection, and out-of-scope answers

## Deterministic vs Generated

### Deterministic

- issue fix checklists
- issue-code structure
- rule data
- fallback FAQ and workflow responses
- role gating and audit logic

### Generated when live AI is available

- paraphrase of issues
- rule explanation phrasing
- Ask responses

### Contextual but still bounded

- Ask receives year level
- Ask now receives `history_json`
- Ask now receives `current_job_json`
- the context shapes explanation, but not state or authority

## Privacy and Responsibility Boundaries

- AI does not decide job outcomes
- AI does not access other students' work
- AI remains role-bounded through server-side auth and job scoping
- AI calls are audited
- fallback remains available if live AI is unavailable

## Educational Appropriateness

This architecture is appropriate for education because it:

- preserves human authority
- reduces hallucination risk through structured content
- improves equity by translating hidden expert knowledge
- remains useful even without live LLM access
- keeps the strongest educational content in deterministic, maintainable data structures

## Remaining Architecture Gaps

- no dedicated concept-library model yet
- no explicit learning-progress storage yet
- no teacher-facing AI-generated learning summaries yet

## Architecture Verdict

The AI system is now strong enough to defend as a practical, ethical educational support layer. Its value comes from bounded interpretation and contextual guidance, not from autonomous judgement.