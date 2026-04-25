# AI Feature Architecture — DT Fabrication Dashboard

**Decision:** Deterministic pre-authored library (Tier 1) + optional live Anthropic API (Tier 2)

---

## 1. Design Principles

The AI in this system is a **structured guidance tool**, not a free-form chat assistant. It:

- Has a **fixed input/output contract** — only three named functions are ever called
- Uses a **pre-authored response library** as the primary source of truth
- Escalates to a **live LLM only when the API key is configured and the question is on-topic**
- **Never touches job state, grades, or decisions** — those belong to humans only
- **Audit-logs every call** with prompt ID, version, model, char counts, and locale

---

## 2. The Four Response Layers

### Layer 1 — ISSUE\_RESPONSES (keyed by issue code)
- 20 entries covering all laser cutter and 3D printer issue codes
- Each entry: `title_en`, `title_zh`, `answer_en`, `answer_zh`, `follow_up_en[]`, `follow_up_zh[]`
- Used by: `paraphraseIssues()` when `HAS_GSR = false`

### Layer 2 — RULE\_RESPONSES (keyed by year group or rule type)
- 12 entries covering Y9/Y10/Y11 year-level rules, why\_vector, kerf, file prep
- Used by: `explainRule()` when `HAS_GSR = false`

### Layer 3 — WORKFLOW\_RESPONSES (keyed by job state)
- 7 entries covering draft, submitted, in\_review, needs\_fix, in\_production, completed, rejected
- Used by: `askSidekick()` when question matches job state context

### Layer 4 — SIDEKICK\_FAQ (keyword-matched)
- 11 entries for recurring questions (kerf, dxf, stl, material choice, etc.)
- Used by: `askSidekick()` fallback path — keyword match before "I don't know" response

---

## 3. Backend Selection Logic

```
pickBackend():
  if IN_BROWSER
    AND typeof google !== "undefined"
    AND google.script?.run exists
    AND NOT window.__DT_FORCE_FALLBACK:
    → "server"  (calls AI.gs → Anthropic API)
  else:
    → "fallback"  (uses pre-authored library)
```

The fallback path is not a degraded experience — it is the **primary path for most students**. The pre-authored library was written specifically for this curriculum and provides better-targeted guidance than a generic LLM response.

---

## 4. The Three Public Functions

| Function | Input | On-topic check | Server model | Fallback layer |
|---|---|---|---|---|
| `askSidekick(input)` | `{ question, yearLevel, scopedContext, locale }` | OFFTOPIC\_RE regex | `claude-sonnet-4-6` | SIDEKICK\_FAQ keyword match |
| `paraphraseIssues(codes, year, locale)` | Array of issue code strings | None (trusted input) | `claude-haiku-4-5` | ISSUE\_RESPONSES lookup |
| `explainRule(ruleId, year, locale)` | Rule ID string | None (trusted input) | `claude-haiku-4-5` | RULE\_RESPONSES lookup |

---

## 5. Off-Topic Guardrail

`OFFTOPIC_RE` blocks `askSidekick` from answering:

```
/(grade|mark\s+this|change\s+status|approve|reject|personal|address|phone|email|password)/i
```

This fires **before** any backend call. The response includes `{ refused: true, refusalReason: "off_topic_or_restricted" }` and is audit-logged. The refusal message is bilingual.

**Why these categories?**
- `grade / mark this / change status / approve / reject` → attempts to use the AI to bypass human review
- `personal / address / phone / email / password` → personal data or credentials fishing

---

## 6. Privacy Design

- The AI is **never shown job IDs, student names, or email addresses** directly
- `scopedContext` passed to `askSidekick` contains only: machine type, year level, issue codes (no PII)
- Anthropic API calls contain no identifying information about the student
- All calls are audit-logged locally in the Google Sheet (not sent to Anthropic)

---

## 7. Honest Framing in UI

Every AI-generated response is displayed with an `AIBadge` ("AI-generated") label. The system introduction shown in the AskPanel reads:

> *This assistant provides structured guidance about fabrication rules, file preparation, and revision feedback. It helps students understand the process more clearly, while teachers and technicians still make all final review and production decisions.*

The AI explicitly does **not** tell students whether their job will be approved. It explains rules, not outcomes.

---

## 8. Test Coverage

All 27 AI-layer tests are in `tests/ai-guidance.test.mjs`. They use Node.js `vm.runInContext` was not needed — the IIFE's pure-JS portion is evaluated directly via `new Function` after the JSX component boundary is stripped at load time.

Tests cover: OFFTOPIC\_RE (9 cases including "email" regression), on-topic pass-through (3), object-input shape (3), paraphraseIssues fallback (4), explainRule fallback (2), bilingual selection (3), response shape contract (3).
