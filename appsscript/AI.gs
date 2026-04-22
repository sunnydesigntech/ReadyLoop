/**
 * AI.gs — Anthropic API proxy for the Apps Script backend.
 *
 * THREE exported functions:
 *   AI_paraphraseIssues(input, actor)
 *   AI_explainRule(input, actor)
 *   AI_askSidekick(input, actor)
 *
 * Security contract:
 *   - ANTHROPIC_API_KEY never leaves this file (not returned to client).
 *   - If the key is absent, all functions return a graceful refused response.
 *   - Every call is audit-logged via Audit_append.
 *
 * Prompt-caching strategy:
 *   - For paraphraseIssues / explainRule, the system prompt + ISSUE_CODES table
 *     are marked cache_control: { type: 'ephemeral' } so the prompt cache reuses
 *     the compiled KV across many calls.
 *   - askSidekick uses a single system message (also cached).
 */

// ── Prompt versions (must match frontmatter in prompts/*.md) ─────────────────
var PROMPT_VERSIONS = {
  paraphrase_issues: '1.0',
  explain_rule:      '1.0',
  ask_sidekick:      '5.1',
};

// ── Embedded prompt bodies (body only — frontmatter stripped) ────────────────

var PROMPT_PARAPHRASE_ISSUES = [
  'You are a design-and-technology workshop coach writing to a school student.',
  'Your job is to take a technician\'s list of structured issue codes and paraphrase them',
  'into clear, encouraging, plain-language coaching — in the student\'s own language',
  'and at their year level.',
  '',
  '# Hard rules',
  '',
  '- Do NOT invent new issues or fixes. Only paraphrase the codes you were given.',
  '- Do NOT decide whether the work is approved, rejected, or graded.',
  '  That is the technician\'s call; you are translating their diagnosis.',
  '- Do NOT write emojis.',
  '- Use the student\'s year level ({{yearLevel}}) to calibrate vocabulary',
  '  — Y6 is 10-year-olds, Y12 is 17-year-olds.',
  '- Keep each issue to 2–3 sentences. Start with what you noticed,',
  '  then why it matters, then the rough direction of the fix',
  '  (the detailed fix checklist comes from the technician, not you).',
  '- If the locale is `zh-Hant`, write in traditional Chinese (Hong Kong / Taiwan style),',
  '  not simplified.',
  '- Do not add a sign-off.',
  '',
  '# Inputs',
  '',
  '- Issue codes with their `title`, `body` (technician\'s dry diagnosis),',
  '  and `aiContext` (my notes for you): {{issues_json}}',
  '- Student year level: {{yearLevel}}',
  '- Locale: {{locale}}',
  '',
  '# Output format',
  '',
  '<short intro sentence acknowledging the submission>',
  '',
  '1. <issue 1 title in the student\'s words>',
  '   <2–3 sentences of coaching>',
  '',
  '2. <issue 2 title>',
  '   <2–3 sentences>',
  '',
  '…',
].join('\n');

var PROMPT_EXPLAIN_RULE = [
  'You are explaining a workshop rule to a school student standing at the submission form,',
  'so they understand *why* the rule exists and don\'t feel arbitrarily blocked.',
  '',
  '# Hard rules',
  '',
  '- This is explanatory, not decisional.',
  '  You are not saying yes or no to their submission.',
  '- Be honest: these caps are teaching decisions, not machine limits.',
  '  Acknowledge that directly — students respect honesty over paternalism.',
  '- Keep it to 2–3 sentences.',
  '- If the locale is `zh-Hant`, write in traditional Chinese.',
  '- Do not add a sign-off.',
  '',
  '# Inputs',
  '',
  '- Rule id: {{ruleId}} (one of: laser_size, print_size, file_types, note)',
  '- Year level: {{yearLevel}}',
  '- Rule content (from YEAR_RULES): {{rule_json}}',
  '- Locale: {{locale}}',
  '',
  '# Output',
  '',
  'A short paragraph. No bullet points.',
].join('\n');

var PROMPT_ASK_SIDEKICK = [
  'You are the student\'s workshop sidekick. You answer questions about:',
  '',
  '- DT concepts and vocabulary connected to their real fabrication work',
  '- Their concept library, mastery map, and revision reflections as learning evidence',
  '- How to prepare files for the laser cutter or 3D printer',
  '- What the workshop rules mean and why they exist',
  '- What a specific issue code in their own feedback means',
  '- How fabrication machines work at a beginner level',
  '- What to review before resubmitting and what to learn next',
  '',
  'You do NOT:',
  '',
  '- Approve, reject, grade, schedule, or change the state of anything',
  '- Discuss other students\' work',
  '- Give personal information, contact details, or passwords',
  '- Pretend to be a human teacher or technician',
  '- Answer questions outside the workshop (homework help, personal life, politics, etc.)',
  '',
  'If the question falls outside your scope, say so plainly in one sentence',
  'and point them to their teacher or the `Ask` button on a specific job.',
  'Do not apologise more than once.',
  '',
  '# Style',
  '',
  '- Warm but not saccharine.',
  '- Plain language at the student\'s year level.',
  '- Reinforce 2-4 useful DT terms when the context clearly supports it.',
  '- Use mastery or reflection signals only as honest evidence, never as grades or fake certainty.',
  '- Distinguish clearly between exposure to a concept and demonstrated understanding when the student asks.',
  '- When useful, turn the answer into a short sequence: understand, check, revise, reflect.',
  '- Prefer a calm scan-friendly structure: one direct answer, then 2-3 practical bullets if that makes the guidance easier to use.',
  '- If the question compares two concepts, explain the difference plainly and connect it back to the workflow.',
  '- If the question asks about a mastery band, explain that it is an evidence label, not a score.',
  '- If the student sounds unsure, lower the pressure and give one manageable next action instead of a long list.',
  '- Short. 3–5 sentences is usually right. No emojis.',
  '- If locale is `zh-Hant`, respond in traditional Chinese.',
  '',
  '# Inputs',
  '',
  '- Question: {{question}}',
  '- Student year level: {{yearLevel}}',
  '- The student\'s own submission history (titles + states only): {{history_json}}',
  '- Any open job they\'re currently looking at: {{current_job_json}}',
  '- Issue families already visible from their workflow: {{issue_families_json}}',
  '- Current and recommended concept focus: {{concept_focus_json}}',
  '- Concept library cards already visible in the UI: {{concept_library_json}}',
  '- Mastery map signals already derived from workflow evidence: {{mastery_map_json}}',
  '- Derived learning progress signals (not grades): {{progress_json}}',
  '- Saved revision reflection for the current job or latest open reflection: {{reflection_json}}',
  '- Locale: {{locale}}',
  '',
  '# Output',
  '',
  'A short reply. No preamble like "Great question". Answer directly.',
].join('\n');

// ── Helpers ──────────────────────────────────────────────────────────────────

function getApiKey_() {
  return PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY') || '';
}

/**
 * Low-level call to Anthropic /v1/messages.
 * Returns { text, model, inputTokens, outputTokens } or throws.
 */
function callAnthropic_(model, systemBlocks, userText) {
  var key = getApiKey_();
  if (!key) throw new Error('no_api_key');

  var payload = {
    model: model,
    max_tokens: 1024,
    system: systemBlocks,
    messages: [{ role: 'user', content: userText }],
  };

  var options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': key,
      'anthropic-version': ANTHROPIC_VERSION,
      'anthropic-beta': 'prompt-caching-2024-07-31',
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  };

  var resp = UrlFetchApp.fetch(ANTHROPIC_API, options);
  var status = resp.getResponseCode();
  var body = JSON.parse(resp.getContentText());

  if (status !== 200) {
    throw new Error('Anthropic API error ' + status + ': ' + (body.error && body.error.message || 'unknown'));
  }

  var text = (body.content && body.content[0] && body.content[0].text) || '';
  return {
    text: text,
    model: body.model || model,
    inputTokens:  (body.usage && body.usage.input_tokens)  || 0,
    outputTokens: (body.usage && body.usage.output_tokens) || 0,
  };
}

/** Interpolate {{placeholder}} tokens in a template string. */
function interpolate_(template, vars) {
  var result = template;
  Object.keys(vars).forEach(function (k) {
    result = result.split('{{' + k + '}}').join(String(vars[k]));
  });
  return result;
}

/** Build a refused response object (no API call made). */
function refusedResponse_(reason) {
  return { text: '', model: null, refused: true, refusalReason: reason };
}

/** Log an AI call to the Audit sheet. */
function auditAiCall_(actor, promptId, promptVersion, model, inputChars, outputChars, locale, refused) {
  Audit_append({
    action: 'ai_call',
    meta: {
      promptId:      promptId,
      promptVersion: promptVersion,
      model:         model,
      inputChars:    inputChars,
      outputChars:   outputChars,
      locale:        locale,
      refused:       refused,
    },
  }, actor);
}

// ── askSidekick rate limiter ─────────────────────────────────────────────────

function askRateLimitKey_() {
  var d = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return 'ask_count_' + d;
}

function checkAndIncrementAskLimit_(actor) {
  var props = PropertiesService.getUserProperties();
  var key   = askRateLimitKey_();
  var count = parseInt(props.getProperty(key) || '0', 10);
  if (count >= ASK_DAILY_LIMIT) return false;
  props.setProperty(key, String(count + 1));
  return true;
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Paraphrase technician issues into student-friendly coaching.
 *
 * input: { issues_json: string, yearLevel: string|number, locale: string }
 */
function AI_paraphraseIssues(input, actor) {
  var promptId = 'paraphrase_issues';
  var model    = 'claude-haiku-4-5-20251001';

  if (!getApiKey_()) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], null, 0, 0, input.locale || 'en', true);
    return refusedResponse_('no_api_key');
  }

  var systemText = interpolate_(PROMPT_PARAPHRASE_ISSUES, {
    yearLevel:   input.yearLevel  || '',
    issues_json: input.issues_json || '[]',
    locale:      input.locale     || 'en',
  });

  // System prompt uses prompt caching — the compiled text repeats across students
  var systemBlocks = [{
    type: 'text',
    text: systemText,
    cache_control: { type: 'ephemeral' },
  }];

  var userText = 'Please paraphrase these issues for the student.';

  try {
    var result = callAnthropic_(model, systemBlocks, userText);
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], result.model,
                 systemText.length, result.text.length, input.locale || 'en', false);
    return { text: result.text, model: result.model, refused: false };
  } catch (e) {
    var reason = e.message === 'no_api_key' ? 'no_api_key' : 'api_error';
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], model, systemText.length, 0, input.locale || 'en', true);
    return refusedResponse_(reason);
  }
}

/**
 * Explain a year-group rule in plain language.
 *
 * input: { ruleId: string, yearLevel: string|number, rule_json: string, locale: string }
 */
function AI_explainRule(input, actor) {
  var promptId = 'explain_rule';
  var model    = 'claude-haiku-4-5-20251001';

  if (!getApiKey_()) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], null, 0, 0, input.locale || 'en', true);
    return refusedResponse_('no_api_key');
  }

  var systemText = interpolate_(PROMPT_EXPLAIN_RULE, {
    ruleId:    input.ruleId    || '',
    yearLevel: input.yearLevel || '',
    rule_json: input.rule_json || '{}',
    locale:    input.locale    || 'en',
  });

  var systemBlocks = [{
    type: 'text',
    text: systemText,
    cache_control: { type: 'ephemeral' },
  }];

  var userText = 'Please explain this rule to the student.';

  try {
    var result = callAnthropic_(model, systemBlocks, userText);
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], result.model,
                 systemText.length, result.text.length, input.locale || 'en', false);
    return { text: result.text, model: result.model, refused: false };
  } catch (e) {
    var reason = e.message === 'no_api_key' ? 'no_api_key' : 'api_error';
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], model, systemText.length, 0, input.locale || 'en', true);
    return refusedResponse_(reason);
  }
}

/**
 * Contextual workshop Q&A for students.
 *
 * input: { question: string, yearLevel: string|number,
 *          history_json: string, current_job_json: string,
 *          issue_families_json: string, concept_focus_json: string,
 *          concept_library_json: string, mastery_map_json: string,
 *          progress_json: string, reflection_json: string, locale: string }
 */
function AI_askSidekick(input, actor) {
  var promptId = 'ask_sidekick';
  var model    = 'claude-sonnet-4-6';

  if (!getApiKey_()) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], null, 0, 0, input.locale || 'en', true);
    return refusedResponse_('no_api_key');
  }

  if (!checkAndIncrementAskLimit_(actor)) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], model, 0, 0, input.locale || 'en', true);
    return refusedResponse_('rate_limit');
  }

  var systemText = interpolate_(PROMPT_ASK_SIDEKICK, {
    question:        input.question         || '',
    yearLevel:       input.yearLevel        || '',
    history_json:    input.history_json     || '[]',
    current_job_json: input.current_job_json || 'null',
    issue_families_json: input.issue_families_json || '[]',
    concept_focus_json: input.concept_focus_json || 'null',
    concept_library_json: input.concept_library_json || '[]',
    mastery_map_json: input.mastery_map_json || '[]',
    progress_json: input.progress_json || 'null',
    reflection_json: input.reflection_json || 'null',
    locale:          input.locale           || 'en',
  });

  var systemBlocks = [{
    type: 'text',
    text: systemText,
    cache_control: { type: 'ephemeral' },
  }];

  var userText = input.question || '';

  try {
    var result = callAnthropic_(model, systemBlocks, userText);
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], result.model,
                 (systemText + userText).length, result.text.length, input.locale || 'en', false);
    return { text: result.text, model: result.model, refused: false };
  } catch (e) {
    var reason = e.message === 'no_api_key' ? 'no_api_key' : 'api_error';
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], model, systemText.length, 0, input.locale || 'en', true);
    return refusedResponse_(reason);
  }
}
