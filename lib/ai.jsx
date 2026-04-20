// Client-side AI layer.
//
// Typed functions only — no free-form chat from UI into a model.
// Every call is audit-logged and wears a violet AI tag in UI.
//
// Two backends:
//   - "server":   POSTs to AI.gs via google.script.run, which calls Anthropic
//   - "fallback": deterministic paraphraser using ISSUE_CODES.aiContext
//
// Fallback means: if no API key is configured, or we're offline, or this is
// demo mode, the UI still works — less eloquent, fully safe.

(function () {
  const IN_BROWSER = typeof window !== "undefined";

  const MODELS = {
    paraphrase: "claude-haiku-4-5-20251001",
    explain:    "claude-haiku-4-5-20251001",
    ask:        "claude-sonnet-4-6",
  };

  const PROMPT_VERSIONS = {
    paraphrase_issues: "1.0",
    explain_rule:      "1.0",
    ask_sidekick:      "1.0",
  };

  // Off-topic guardrail for the Ask sidekick
  const OFFTOPIC_RE = /(grade|mark\s+this|change\s+status|approve|reject|personal|address|phone|password)/i;

  async function paraphraseIssues(issueCodes, yearLevel, locale) {
    const L = locale || (window.i18n?.getLocale() || "en");
    const backend = pickBackend();
    const input = { issueCodes, yearLevel, locale: L };
    const result = backend === "server"
      ? await serverCall("paraphraseIssues", input)
      : fallbackParaphraseIssues(input);
    window.Audit?.logAiCall({
      promptId: "paraphrase_issues",
      promptVersion: PROMPT_VERSIONS.paraphrase_issues,
      model: result.model || MODELS.paraphrase,
      inputChars: JSON.stringify(input).length,
      outputChars: (result.text || "").length,
      locale: L,
    });
    return result;
  }

  async function explainRule(ruleId, yearLevel, locale) {
    const L = locale || (window.i18n?.getLocale() || "en");
    const backend = pickBackend();
    const input = { ruleId, yearLevel, locale: L };
    const result = backend === "server"
      ? await serverCall("explainRule", input)
      : fallbackExplainRule(input);
    window.Audit?.logAiCall({
      promptId: "explain_rule",
      promptVersion: PROMPT_VERSIONS.explain_rule,
      model: result.model || MODELS.explain,
      inputChars: JSON.stringify(input).length,
      outputChars: (result.text || "").length,
      locale: L,
    });
    return result;
  }

  async function askSidekick(question, scopedContext, locale) {
    const L = locale || (window.i18n?.getLocale() || "en");
    // Refusal surface
    if (OFFTOPIC_RE.test(question)) {
      const refused = {
        text: window.t ? window.t("ai.off_topic", null, L) : "Off-topic.",
        refused: true,
        refusalReason: "off_topic_or_restricted",
        model: null,
      };
      window.Audit?.logAiCall({
        promptId: "ask_sidekick",
        promptVersion: PROMPT_VERSIONS.ask_sidekick,
        model: null,
        inputChars: question.length,
        outputChars: refused.text.length,
        locale: L,
        refused: true,
        refusalReason: "off_topic_or_restricted",
      });
      return refused;
    }
    const backend = pickBackend();
    const input = { question, scopedContext, locale: L };
    const result = backend === "server"
      ? await serverCall("askSidekick", input)
      : fallbackAsk(input);
    window.Audit?.logAiCall({
      promptId: "ask_sidekick",
      promptVersion: PROMPT_VERSIONS.ask_sidekick,
      model: result.model || MODELS.ask,
      inputChars: question.length,
      outputChars: (result.text || "").length,
      locale: L,
    });
    return result;
  }

  // ── internals ──

  function pickBackend() {
    if (IN_BROWSER && typeof google !== "undefined" && google.script?.run && !window.__DT_FORCE_FALLBACK) return "server";
    return "fallback";
  }

  function serverCall(fnName, input) {
    return new Promise((resolve, reject) => {
      google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(err => resolve(fallbackFromServerFail(fnName, input, err)))
        ["ai_" + fnName](input);
    });
  }

  function fallbackFromServerFail(fnName, input, err) {
    console.warn(`[ai] server ${fnName} failed, using fallback`, err);
    if (fnName === "paraphraseIssues") return fallbackParaphraseIssues(input);
    if (fnName === "explainRule")      return fallbackExplainRule(input);
    if (fnName === "askSidekick")      return fallbackAsk(input);
    return { text: "", model: null };
  }

  function fallbackParaphraseIssues({ issueCodes, yearLevel, locale }) {
    const pieces = (issueCodes || []).map(code => {
      const entry = window.ISSUE_CODES?.[code];
      if (!entry) return null;
      return `${entry.title} — ${entry.aiContext}`;
    }).filter(Boolean);
    const intro = locale === "zh-Hant"
      ? `你的 ${yearLevel || ""} 提交有幾個地方需要處理：`
      : `Your ${yearLevel || ""} submission has a few things to sort out:`;
    return {
      text: pieces.length ? `${intro}\n\n${pieces.map((p, i) => `${i + 1}. ${p}`).join("\n\n")}` : "",
      model: "fallback_v1",
    };
  }

  function fallbackExplainRule({ ruleId, yearLevel, locale }) {
    const r = window.YEAR_RULES?.[yearLevel];
    if (!r) return { text: "", model: "fallback_v1" };
    if (locale === "zh-Hant") {
      return {
        text: `${yearLevel} 雷射切割上限 ${r.laser_max}，3D 列印上限 ${r.print_max}。接受的檔案：${r.files_ok.join("、")}。${r.note}`,
        model: "fallback_v1",
      };
    }
    return {
      text: `${yearLevel}: laser max ${r.laser_max}, 3D print max ${r.print_max}. Accepted file types: ${r.files_ok.join(", ")}. ${r.note}`,
      model: "fallback_v1",
    };
  }

  function fallbackAsk({ question, locale }) {
    const canned = locale === "zh-Hant"
      ? "（目前使用的是離線模式，回覆比較簡短。）請先試試提交頁面上的指示，或詢問你的老師。"
      : "(Offline mode — short answer.) Try the inline guidance on the submission page, or ask your teacher.";
    return { text: canned, model: "fallback_v1" };
  }

  // ── violet tag component ──
  const AIBadge = ({ label = "AI-generated", style = {}, tooltip }) => {
    const title = tooltip || "This text was drafted by AI and reviewed by a human before you saw it.";
    return (
      <span title={title} className="ai-tag" style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "2px 8px",
        borderRadius: 999,
        background: "var(--ai-bg)",
        border: "1px solid var(--ai-border)",
        ...style,
      }}>
        {label}
      </span>
    );
  };

  const AI = { paraphraseIssues, explainRule, askSidekick, MODELS, PROMPT_VERSIONS };
  if (IN_BROWSER) Object.assign(window, { AI, AIBadge });
})();
