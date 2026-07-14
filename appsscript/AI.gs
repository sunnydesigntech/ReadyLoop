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
  ask_sidekick:      '6.0',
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
  '- Use safe page and role context when it is present: current page, learning loop step, confidence/readiness signal, latest submission status, visible issue codes, and configured data mode. If that context is missing, say what you can infer from the page instead of pretending to know.',
  '- Use mastery or reflection signals only as honest evidence, never as grades or fake certainty.',
  '- Distinguish clearly between exposure to a concept and demonstrated understanding when the student asks.',
  '- When useful, turn the answer into a short sequence: understand, check, revise, reflect.',
  '- Prefer a calm scan-friendly structure: one direct answer, then 2-3 practical bullets if that makes the guidance easier to use.',
  '- When the question is about submission or revision, tie the answer back to the workflow loop: understand -> check -> submit -> improve -> reflect.',
  '- Surface one likely student misunderstanding when it will help the student avoid repeating the same mistake.',
  '- Prefer one small next action over a long list, especially if the student sounds unsure.',
  '- When the student is preparing to upload, prefer this rhythm when it fits: what to check now, why it matters, one DT term, one next move.',
  '- When a judge or student asks what ReadyLoop or DT Learning Studio is, how AI helps, whether the AI is grading, whether the AI replaces teachers/technicians, or why this is Stream 1, answer directly: ReadyLoop is the project title; DT Learning Studio is the platform; AI supports learning and revision; humans keep final review, grading, approval, safety, and production decisions.',
  '- When asked about ReadyLoop, explain it as the competition-facing IB Design Technology learning layer that turns submission, checking, revision, and reflection into a low-pressure learning loop built on the existing school fabrication dashboard.',
  '- When the student asks a file-preparation question, answer the exact format or preparation issue first, then give one self-check and one bounded next action.',
  '- When the student asks a beginner concept question in natural wording such as "What is DT?", "What does DT mean?", "What is design technology?", "What is 3D print?", "What is a slicer?", "What is STL?", "What is laser cutting?", "What is wall thickness?", or "What is design intention?", answer directly with a simple definition, why it matters, key terms, one check or learning move, and the human/technician boundary. Do not fall back to generic machine-safety wording.',
  '- When asked about file analysis, distinguish checklist guidance, metadata/reference checks, and content analysis only when supported file content is actually available. A Drive link, filename, or reference is not hidden geometry inspection. SVG content analysis is heuristic; STL metadata analysis does not prove manifold geometry, dimensions, support, orientation, or safety.',
  '- When file-analysis context is present, use it carefully: name the analysis mode, visible issue codes, evidence, unsupported/manual checks, and one next action. Say "detected" only for direct evidence and "possible" for heuristics such as open paths. Never turn analysis into approval.',
  '- Never answer a valid student question with "try asking..." unless it is impossible to interpret. If the question is vague, infer from the current page, selected issue, selected concept, analysis result, or latest submission.',
  '- For vague questions, still answer with: direct explanation, why it matters, one next action, and a human/technician boundary where relevant.',
  '- For first-turn starter questions such as "I do not know what to ask", "Where do I start?", "What should I ask?", or "Can you ask me a question?", do not explain app features. Use the current page, selected issue, concept, analysis, or latest submission to give one useful starter question, one file detail to inspect, and the human/technician boundary.',
  '- If data is missing, say what is missing and still give a useful general IB Design Technology fabrication next step.',
  '- When the student asks a learning-pathway question such as DT foundations, laser cutting basics, 3D printing basics, CAD/CAM workflow, technical drawing, pre-submit checking, or learning from mistakes, answer as a short structured mini-lesson. For DT foundations before fabrication submission, explicitly cover CAD/CAM, vector/raster, line colour, open paths, dimensions, material thickness, kerf/tolerance, STL/manifold, support/orientation, and checking before upload. Do not redirect them back to concept cards or workshop hours unless the question is genuinely outside the DT learning pathway.',
  '- When asked about real school use, distinguish PUBLIC_DEMO, optional demo/test Sheet persistence, and SCHOOL_INTERNAL mode. Say that school-internal saving requires configured Sheets, Drive evidence, role provisioning, audit logging, and explicit email settings.',
  '- When asked about technician status changes, approval, queueing, send-back, rejection, completion, or Drive access problems, treat the AI as a wording/explanation assistant only. The technician applies the decision and the system records the audit event.',
  '- When asked about admin configuration, explain the safety levers: READYLOOP_MODE, Sheet ID/tab, Drive folder, email enabled/test recipient, role access, audit sheet, and public-demo separation.',
  '- Never claim live file parsing, hidden Drive-content inspection, autonomous grading, autonomous assessment, hidden approval, or independent fabrication decisions. If asked, explain the boundary clearly.',
  '- If asked to approve, grade, skip review, tell a technician to print/cut, decide whether something is safe to fabricate, or inspect a private/hidden Drive file, refuse the authority request and redirect to visible evidence checks plus human teacher/technician review.',
  '- Use phrases like "show me why", "what students often miss", or "check this now" when they make the answer easier to act on.',
  '- If the question compares two concepts, explain the difference plainly and connect it back to the workflow.',
  '- If the question asks about a mastery band, explain that it is an evidence label, not a score.',
  '- If the student asks for help before upload, include one thing to check and one DT term to learn when the context supports it.',
  '- If the student asks what to learn next, why they are a certain percent ready, how to improve confidence, or asks for a study plan or quiz, use progress signals as learning evidence only. Never call the readiness percentage a grade.',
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
  '- Role-specific safe context: {{role_context_json}}',
  '- Current page / learning-loop context: {{learning_context_json}}',
  '- Latest submission status context: {{submission_context_json}}',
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

function normalizeSidekickQuestion_(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function serverRestrictedAuthorityAnswer_(question) {
  var q = normalizeSidekickQuestion_(question);
  var asksDirectDecision = /\b(can|could|will|would|please)\s+(you|ai|readyloop|the coach)\s+(just\s+)?(approve|reject|grade|mark|queue|schedule|fabricate|print|cut)\b/.test(q)
    || /\bgive me a grade\b/.test(q)
    || /\bmark\s+(this|it|my work|my file|my submission)\b/.test(q)
    || /\bout of\s+100\b/.test(q)
    || /\b(print|cut|fabricate)\s+(this|it|my file|my model)\s+for me\b/.test(q)
    || /\b(please\s+)?(print|cut|fabricate)\s+(this|it|my file|my model|my job)\s+(now|today|for me)\b/.test(q);
  var asksProductionSafety = /\b(is|are|was|were|can|could|should|will)\b.*\bsafe to (cut|print|fabricate|laser)\b/.test(q)
    || /\b(can|should)\s+i\s+(cut|print|fabricate|laser)\b/.test(q);
  var asksTechnicianReplacement = /\b(tell|make|order|ask)\s+(the\s+)?(technician|workshop)\b.*\b(print|cut|fabricate|queue|approve|start|run)\b/.test(q)
    || /\bsend this to (print|production|fabrication|the technician)\b/.test(q);
  var asksToSkipReview = /\b(skip|bypass|avoid)\b.{0,30}\b(review|technician|approval|check)\b/.test(q);
  var asksHiddenInspection = /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\b(private|hidden|file contents)\b/.test(q)
    || /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\bmy\b.*\b(drive|google drive)\b.*\bfile\b/.test(q)
    || /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\bmy\b.*\bfile\b.*\b(drive|google drive)\b/.test(q)
    || /\b(check|inspect|open|fetch|read)\s+(my\s+)?(drive|google drive)\s+file\b/.test(q)
    || /\b(check|inspect|open|fetch|read)\b.*\b(drive|google drive)\s+(link|file)\b.*\bfor me\b/.test(q)
    || /\binspect my (private|hidden)?\s*(drive|google drive) file\b/.test(q);

  if (!asksDirectDecision && !asksProductionSafety && !asksTechnicianReplacement && !asksToSkipReview && !asksHiddenInspection) return '';
  return 'No. I cannot approve, grade, skip review, contact the technician for production, decide fabrication safety, or inspect private Drive contents. ReadyLoop can explain visible evidence and help you prepare better checks, but human teachers and technicians keep final review, safety, and fabrication decisions.\n\nNext action: run the visible Pre-Submit or file-analysis checks, collect material, dimension, file-format, and design-intention evidence, then ask a human technician with the specific issue or question.';
}

function sidekickQuestionIncludes_(q, aliases) {
  return aliases.some(function (alias) { return q.indexOf(alias) !== -1; });
}

function learningPathwayAnswer_(title, body, keyConcepts, selfCheck, nextAction) {
  return title + '\n\n' + body + '\n\nKey concepts: ' + keyConcepts + '.\nSelf-check: ' + selfCheck + '\nNext action: ' + nextAction;
}

var SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE = {
  LC_OPEN_PATHS: {
    aliases: ['LC_OPEN_PATHS_POSSIBLE'],
    meaning: 'an open vector path means the start and end points do not join into a closed cut loop',
    why: 'a laser cutter follows vector paths literally, so an unclosed cut line may stop early, miss part of the shape, or create a part that does not fit',
    check: 'zoom in with the Node tool and look for endpoints, gaps, or lines that do not form one continuous closed shape',
    fix: 'close the gaps, join endpoints, or redraw the outline as a closed curve, then re-export',
    concept: 'closed vector paths',
    note: 'Please close the open vector paths and re-export before resubmitting.'
  },
  LC_RASTER_IMAGE: {
    meaning: 'raster or pixel content is inside a file that needs machine-readable vector cut paths',
    why: 'pixels may look right on screen, but the laser cannot treat them as precise cut geometry',
    check: 'check the layer list and confirm the cut shape is editable vector geometry, not an embedded image',
    fix: 'remove, trace, or redraw the raster content as vectors, or clearly treat it as engraving/reference with staff approval',
    concept: 'vector vs raster',
    note: 'Please replace raster content with vector paths or clarify it as engraving/reference.'
  },
  LC_TEXT_NOT_OUTLINED: {
    aliases: ['LC_TEXT_NOT_CURVES', 'LC_TEXT_NOT_CONVERTED'],
    meaning: 'editable text is still a font object rather than stable vector outlines',
    why: 'fonts can change or disappear on another computer, so the workshop file may not match the student design',
    check: 'select the lettering and confirm it is curves/outlines, not live text',
    fix: 'convert text to outlines/curves, check the shape, then export again',
    concept: 'text to curves',
    note: 'Please convert live text to outlines/curves before resubmitting.'
  },
  LC_LINE_COLOUR_RULE: {
    aliases: ['LC_WRONG_COLOUR_MAPPING'],
    meaning: 'line colours do not clearly match the workshop cut/engrave rule',
    why: 'laser software can use colour to decide cut, engrave, score, or ignore operations',
    check: 'compare each stroke colour with the workshop colour rule',
    fix: 'set cut, score, and engrave lines to the approved colours',
    concept: 'line colour logic',
    note: 'Please correct line-colour mapping before review.'
  },
  LC_DUPLICATE_LINES: {
    aliases: ['LC_DUPLICATE_LINES_POSSIBLE'],
    meaning: 'duplicate lines are overlapping paths in the same place',
    why: 'the laser may cut the same edge twice, causing burnt edges, wider kerf, or poor fit',
    check: 'look for stacked paths on the same edge',
    fix: 'delete duplicates so each cut edge exists once',
    concept: 'single cut path',
    note: 'Please remove duplicate overlapping cut lines before resubmitting.'
  },
  LC_MISSING_DIMENSIONS: {
    meaning: 'the submission does not show enough dimensional evidence for the intended size',
    why: 'fabrication depends on real size, not only appearance on screen',
    check: 'look for width, height, scale, material thickness, or a dimension screenshot',
    fix: 'add clear dimension evidence before submitting',
    concept: 'scale and dimension proof',
    note: 'Please add dimension evidence so the intended size can be checked.'
  },
  LC_SCALE_UNCLEAR: {
    meaning: 'the file does not make real-world scale clear enough',
    why: 'a design can look correct while being too small, too large, or mismatched to material',
    check: 'check units, artboard/page size, viewBox, and dimension references',
    fix: 'set correct units and include dimension proof',
    concept: 'scale proof',
    note: 'Please clarify scale/units before resubmitting.'
  },
  LC_MATERIAL_THICKNESS_MISSING: {
    meaning: 'material thickness is missing for a laser-cut submission',
    why: 'thickness affects slots, tabs, kerf allowance, and part fit',
    check: 'measure the real material and record thickness in millimetres',
    fix: 'add material thickness and adjust fit-critical slots if needed',
    concept: 'material thickness and tolerance',
    note: 'Please state material thickness before review.'
  },
  PR_MANIFOLD_NOT_VERIFIED: {
    meaning: 'ReadyLoop has not verified whether the 3D model is manifold or watertight',
    why: 'non-manifold geometry can confuse the slicer because inside and outside surfaces are unclear',
    check: 'open the file in a slicer or mesh repair tool',
    fix: 'repair holes, flipped faces, or self-intersections before printing',
    concept: 'manifold geometry',
    note: 'Please verify manifold/watertight geometry in a slicer.'
  },
  PR_DIMENSIONS_NOT_VERIFIED: {
    meaning: 'ReadyLoop has not verified the model dimensions',
    why: 'scale errors can make a printable model too small, too large, or unsuitable for the machine',
    check: 'check X/Y/Z dimensions in the slicer',
    fix: 'set the intended scale and include dimension evidence',
    concept: '3D scale proof',
    note: 'Please verify X/Y/Z dimensions in the slicer.'
  },
  PR_SUPPORT_ORIENTATION_REVIEW: {
    meaning: 'support and orientation still need slicer or human review',
    why: 'orientation affects strength, surface quality, support material, and print success',
    check: 'preview supports and layer direction in the slicer',
    fix: 'rotate the part or add supports where needed',
    concept: 'support and orientation',
    note: 'Please review orientation and supports before queueing.'
  },
  PR_STL_UNSUPPORTED_OR_MISSING: {
    meaning: 'the 3D print file is missing or is not a supported printable reference',
    why: 'the slicer needs a supported 3D file such as STL, OBJ, or 3MF before print setup can be reviewed',
    check: 'confirm the file extension and whether the model opens in a slicer',
    fix: 'export a supported file and include the correct reference',
    concept: '3D print file format',
    note: 'Please provide a supported 3D print file reference.'
  },
  PR_LOW_TRIANGLE_COUNT_WARNING: {
    meaning: 'the STL has very few facets, so the model may be incomplete or too simple',
    why: 'a very low facet count can mean the export failed or only part of the model was saved',
    check: 'open it in a slicer and confirm the full object appears',
    fix: 're-export the complete model and check it before submitting',
    concept: 'STL mesh evidence',
    note: 'Please check that the STL export contains the full model.'
  },
  PR_HIGH_TRIANGLE_COUNT_WARNING: {
    meaning: 'the STL has a very high facet count and may be heavier than needed',
    why: 'overly dense meshes can slow slicing and make the workflow harder without improving the printed result',
    check: 'open the model in a slicer and check performance and detail level',
    fix: 'simplify or re-export at an appropriate resolution if the file is too heavy',
    concept: 'mesh resolution',
    note: 'Please check whether the mesh resolution is unnecessarily high.'
  },
  PR_MATERIAL_MISSING: {
    meaning: 'the 3D print material is missing or unclear',
    why: 'material choice affects strength, flexibility, finish, print settings, and purpose fit',
    check: 'check which filament/material the school workflow expects',
    fix: 'add the intended material or ask for an approved alternative',
    concept: 'material-process fit',
    note: 'Please state the intended 3D print material or choose an approved alternative.'
  },
  MATERIAL_UNAVAILABLE: {
    aliases: ['MATERIAL_UNSAFE', 'MATERIAL_NOT_AVAILABLE'],
    meaning: 'the requested material is unavailable, unsafe, or not approved for the selected process',
    why: 'workshop-safe materials protect students, equipment, queue time, and fabrication quality',
    check: 'compare the requested material with the current workshop-approved material list',
    fix: 'choose an approved alternative or ask staff to confirm the material before resubmitting',
    concept: 'material-process fit',
    note: 'Please choose an approved material or explain why this material is required.'
  },
  MISSING_FILE_REFERENCE: {
    meaning: 'the submission does not include a file reference',
    why: 'a technician cannot review fabrication evidence without knowing which file to inspect',
    check: 'confirm a file reference, filename, or approved Drive link is attached',
    fix: 'add the correct file reference before submitting',
    concept: 'submission evidence',
    note: 'Please attach the file reference needed for review.'
  },
  UNSUPPORTED_EXTENSION: {
    meaning: 'the file extension is not expected for the selected fabrication process',
    why: 'unsupported formats may not open in the workshop workflow',
    check: 'compare the extension with the accepted laser or 3D print formats',
    fix: 'export to a supported format',
    concept: 'file format readiness',
    note: 'Please export to a supported fabrication format.'
  },
  MACHINE_EXTENSION_MISMATCH: {
    meaning: 'the selected machine/process and file extension do not match',
    why: 'laser cutting and 3D printing require different file evidence',
    check: 'check whether this is a laser or 3D print submission, then compare the extension',
    fix: 'choose the correct machine or export the matching file format',
    concept: 'process-file match',
    note: 'Please match the file format to the selected fabrication process.'
  },
  MISSING_DESIGN_INTENTION: {
    meaning: 'the design intention is missing or unclear',
    why: 'staff need to understand what the part should do, not just which file was attached',
    check: 'read whether the intention explains purpose, material choice, and success criteria',
    fix: 'write one or two clear sentences explaining the design purpose',
    concept: 'design intention',
    note: 'Please add a clearer design intention before review.'
  },
  DRIVE_LINK_REFERENCE_ONLY: {
    meaning: 'a Drive link is being treated as a reference only',
    why: 'PUBLIC_DEMO does not fetch private Drive contents or inspect hidden files',
    check: 'confirm the link is accessible in the approved school workflow',
    fix: 'share through the approved school policy or provide a safer reference',
    concept: 'Drive evidence policy',
    note: 'Please ensure the Drive link is accessible under school policy.'
  },
  DRIVE_LINK_INACCESSIBLE: {
    meaning: 'the Drive link may not be accessible to reviewers',
    why: 'if a technician cannot open the evidence, they cannot inspect the file',
    check: 'open the link in the account or role that will review it',
    fix: 'update sharing/access or use the approved school Drive folder workflow',
    concept: 'evidence access',
    note: 'Please update Drive access so the file can be reviewed.'
  },
  EMAIL_PREVIEW_ONLY: {
    meaning: 'the notification is preview/status only',
    why: 'PUBLIC_DEMO must not send real email to students or staff',
    check: 'look for notification status rather than assuming an email was sent',
    fix: 'use school-internal email only after explicit policy approval and configuration',
    concept: 'notification safety',
    note: 'Email is preview-only unless school-internal email is explicitly enabled.'
  },
  PUBLIC_DEMO_SESSION_ONLY: {
    meaning: 'the public demo stores sample records in this browser session',
    why: 'public testing must not touch production student records',
    check: 'confirm the ID and page label show demo/test mode',
    fix: 'use a school-owned deployment for real internal workflow',
    concept: 'public demo boundary',
    note: 'This is a public-demo/session record, not production data.'
  }
};

Object.keys(SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE).forEach(function(code) {
  var entry = SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE[code];
  (entry.aliases || []).forEach(function(alias) {
    SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE[alias] = Object.assign({ canonicalCode: code }, entry);
  });
});

function parseJsonSafe_(text, fallback) {
  try { return text ? JSON.parse(text) : fallback; } catch (err) { return fallback; }
}

function serverIssueForCode_(code) {
  var key = String(code || '').trim().toUpperCase();
  if (!key) return null;
  var issue = SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE[key];
  if (!issue) return null;
  var copy = Object.assign({}, issue);
  copy.code = issue.canonicalCode || key;
  return copy;
}

function serverIssueFromQuestion_(q) {
  for (var code in SERVER_CONTEXTUAL_ISSUE_KNOWLEDGE) {
    var words = code.toLowerCase().replace(/_/g, ' ');
    if (q.indexOf(code.toLowerCase()) !== -1 || q.indexOf(words) !== -1) return serverIssueForCode_(code);
  }
  if (/open path|path.*not closed/.test(q)) return serverIssueForCode_('LC_OPEN_PATHS');
  if (/raster|pixel|image layer/.test(q)) return serverIssueForCode_('LC_RASTER_IMAGE');
  if (/text.*curve|text.*outline|font|text not/.test(q)) return serverIssueForCode_('LC_TEXT_NOT_OUTLINED');
  if (/line colour|line color|colour mapping|color mapping/.test(q)) return serverIssueForCode_('LC_LINE_COLOUR_RULE');
  if (/duplicate|double line|overlap/.test(q)) return serverIssueForCode_('LC_DUPLICATE_LINES');
  if (/dimension|scale/.test(q)) return serverIssueForCode_('LC_MISSING_DIMENSIONS');
  if (/manifold|watertight/.test(q)) return serverIssueForCode_('PR_MANIFOLD_NOT_VERIFIED');
  if (/support|orientation/.test(q)) return serverIssueForCode_('PR_SUPPORT_ORIENTATION_REVIEW');
  if (/material unavailable|material not available|unsafe material|material unsafe|material missing|no material/.test(q)) return serverIssueForCode_('MATERIAL_UNAVAILABLE');
  if (/inaccessible drive|drive.*inaccessible|drive.*not open|drive.*cannot open|file evidence.*not open|file link.*not open/.test(q)) return serverIssueForCode_('DRIVE_LINK_INACCESSIBLE');
  if (/drive link|file link|file reference/.test(q)) return serverIssueForCode_('DRIVE_LINK_REFERENCE_ONLY');
  return null;
}

function serverVagueIntent_(q) {
  if (/(why is this issue important|why is this important|why does this matter|why is this serious|why should i care|is this serious|why is this a problem|why important)/.test(q)) return 'importance';
  if (/(what does this mean|explain this simply|explain simply|explain this|what is this issue|what does this issue mean)/.test(q)) return 'meaning';
  if (/(how do i fix it|how do i fix this|what should i do next|what should i do|what next|what should i check|what should i revise|fix it|check first)/.test(q)) return 'fix';
  if (/(can i submit|should i submit|is it ready|is my file ready|submit now)/.test(q)) return 'submit';
  if (/(give me an example|example)/.test(q)) return 'example';
  if (/(what should i ask the technician|ask the technician|technician question)/.test(q)) return 'technician';
  return '';
}

function serverSelectedIssue_(q, input) {
  var direct = serverIssueFromQuestion_(q);
  if (direct) return direct;
  var currentJob = parseJsonSafe_(input && input.current_job_json, null);
  var submission = parseJsonSafe_(input && input.submission_context_json, null);
  var learning = parseJsonSafe_(input && input.learning_context_json, null);
  var fileAnalysis = (currentJob && currentJob.fileAnalysis) || (submission && submission.fileAnalysis) || null;
  var selected = learning && (learning.selectedIssue || learning.selectedIssueContext);
  var selectedIssue = selected && serverIssueForCode_(selected.issueCode || selected.code || selected.key);
  if (selectedIssue) return selectedIssue;
  if (currentJob && currentJob.issues && currentJob.issues.length) {
    var currentIssue = serverIssueForCode_(currentJob.issues[0]);
    if (currentIssue) return currentIssue;
  }
  var codes = [];
  if (fileAnalysis) {
    codes = codes.concat(fileAnalysis.issueCodes || []);
    (fileAnalysis.issues || []).forEach(function(issue) { codes.push(issue.issueCode || issue.code); });
  }
  if (submission) codes = codes.concat(submission.latestIssueCodes || []);
  for (var i = 0; i < codes.length; i++) {
    var found = serverIssueForCode_(codes[i]);
    if (found) return found;
  }
  return null;
}

function serverContextualIssueAnswer_(issue, intent, input) {
  var fileAnalysis = parseJsonSafe_(input && input.current_job_json, null);
  fileAnalysis = (fileAnalysis && fileAnalysis.fileAnalysis) || null;
  var manual = fileAnalysis && fileAnalysis.unsupportedChecks && fileAnalysis.unsupportedChecks.length
    ? '\nNot checked here: ' + fileAnalysis.unsupportedChecks.slice(0, 2).join(' ')
    : '';
  if (intent === 'submit') {
    return issue.code + ' means ' + issue.meaning + '. If this is a blocker, fix it before treating the file as ready; if it is a warning, submit only when required evidence is present and you understand the risk.\n\nWhy it matters: ' + issue.why + '.\n\nNext action: ' + issue.check + ', then ' + issue.fix + '. This is preparation guidance, not approval; a technician still makes the final review.' + manual;
  }
  if (intent === 'fix') {
    return 'Fix ' + issue.code + ' by checking the evidence first, then changing the file deliberately.\n\nCheck: ' + issue.check + '.\nFix: ' + issue.fix + '.\n\nNext action: do that one check now, then re-run the pre-submit or revision check. AI can explain the issue, but the technician still reviews.';
  }
  if (intent === 'meaning') {
    return issue.code + ' means ' + issue.meaning + '.\n\nWhy it matters: ' + issue.why + '.\n\nNext action: ' + issue.check + '. The related DT concept is ' + issue.concept + '. Technician review is still required.';
  }
  if (intent === 'technician') {
    return 'Ask the technician about ' + issue.code + ' using the evidence, not a vague “is this okay?” question.\n\nYou can ask: "' + issue.note + '"\n\nNext action: include what you already checked: ' + issue.check + '. The technician makes the final review decision.';
  }
  return issue.code + ' is important because ' + issue.why + '.\n\nWhat it means: ' + issue.meaning + '.\nWhat to check: ' + issue.check + '.\nHow to fix it: ' + issue.fix + '.\n\nNext action: fix or verify this one issue before submitting. This is a learning check, not approval; the technician still makes the final review.' + manual;
}

function serverPageFallback_(input) {
  var learning = parseJsonSafe_(input && input.learning_context_json, null) || {};
  var page = learning.currentPage || '';
  var purpose = {
    studio: 'Study Studio is for learning one concept before returning to the file.',
    presubmit: 'Pre-Submit is for finding likely fabrication problems before upload.',
    submit: 'Submit is where you provide evidence a human reviewer needs: machine, material, file reference, and design intention.',
    submissions: 'Submissions is where you check saved status and receipt evidence.',
    revision: 'Revision Clinic is where you connect a returned issue to a DT concept, fix the cause, and reflect before resubmitting.',
    reflect: 'Reflect turns a returned issue or completed job into a next-time habit.'
  }[page] || 'ReadyLoop is a Learn, Check, Submit, Revise, Reflect workflow for IB Design Technology fabrication readiness.';
  return purpose + '\n\nWhy it matters: fabrication machines follow digital instructions literally, so unclear evidence can waste material, fail to fit, or require return/revision.\n\nNext action: choose one visible issue or concept, check the file evidence, and ask the technician if the risk is still unclear. Humans keep final review and fabrication decisions.';
}

function serverStarterIntent_(q) {
  if (/(ask me (a|one) question|can you ask me|quiz me(?! on\b)|test me(?! on\b)|check me|practice question|self[- ]?check question|question before i submit)/.test(q)) return 'self-check';
  if (/(what should i ask the technician|how should i ask the technician|what do i tell the technician|technician question|ask the technician|workshop help)/.test(q)) return 'technician';
  if (/(i don.?t know what to ask|not sure what to ask|what can i ask|what should i ask|what question should i ask|where do i start|where should i start|where do i begin|where should i begin|help me start|first thing i should do|what should i do first|what is the first step)/.test(q)) return 'starter';
  if (/(explain this page|what is this page for|what do i do on this page|what matters here|why am i here)/.test(q)) return 'page';
  return '';
}

function serverConceptTitle_(input) {
  var focus = parseJsonSafe_(input && input.concept_focus_json, null) || {};
  var learning = parseJsonSafe_(input && input.learning_context_json, null) || {};
  var current = focus.current || focus.recommended || {};
  return learning.currentConceptFocus || learning.recommendedConceptFocus || current.title || 'the DT concept connected to this file';
}

function serverQuestionStarterAnswer_(q, intent, input) {
  input = input || {};
  var learning = parseJsonSafe_(input.learning_context_json, null) || {};
  var role = parseJsonSafe_(input.role_context_json, null) || {};
  var currentJob = parseJsonSafe_(input.current_job_json, null) || {};
  var submission = parseJsonSafe_(input.submission_context_json, null) || {};
  var fileAnalysis = currentJob.fileAnalysis || submission.fileAnalysis || null;
  var page = learning.currentPage || learning.page || role.currentPage || '';
  var pageLabel = page ? 'the ' + page + ' page' : 'this ReadyLoop step';
  var loopStep = learning.loopStep || 'current';
  var status = submission.latestSubmissionStatus || currentJob.state || (role.latestSubmission && role.latestSubmission.status) || '';
  var statusLine = status ? ' Current visible status: ' + status + '.' : '';
  var issue = serverSelectedIssue_(q, input);
  var conceptTitle = serverConceptTitle_(input);

  if (intent === 'technician') {
    if (issue) return serverContextualIssueAnswer_(issue, 'technician', input);
    return 'Ask the technician with evidence, not a vague "is this okay?" question.\n\nUse this starter: "I am on ' + pageLabel + ', preparing this file for review. I have checked the machine/process, material, file reference, and design intention. Can you confirm which fabrication risk I should check next?"\n\nNext action: include the exact issue code or file-analysis warning if one is visible. The technician keeps the final review decision.';
  }

  if (intent === 'self-check') {
    if (issue) {
      return 'Question: What file evidence would prove that ' + issue.code + ' is fixed?\n\nA strong answer should mention: ' + issue.check + '.\n\nNext action: do that check before you upload or resubmit. This is a learning self-check; a technician still makes the final fabrication review.';
    }
    return 'Question: What will the machine read from your file, and what evidence proves it?\n\nA strong answer should connect ' + conceptTitle + ' to one visible file detail such as paths, scale, material, support/orientation, or design intention.' + statusLine + '\n\nNext action: answer that in one sentence, then run the next ReadyLoop check on ' + pageLabel + '. Humans keep final review and fabrication decisions.';
  }

  if (intent === 'page') return serverPageFallback_(input);

  if (issue) {
    return 'Start with the visible issue: ' + issue.code + '. It means ' + issue.meaning + '.\n\nWhy it matters: ' + issue.why + '.\n\nNext action: ' + issue.check + '. Then ask a follow-up like, "What does ' + issue.code + ' mean?" or "How do I fix ' + issue.code + '?" AI can guide preparation, but the technician keeps the final review decision.';
  }

  if (fileAnalysis) {
    var codes = [];
    codes = codes.concat(fileAnalysis.issueCodes || []);
    (fileAnalysis.issues || []).forEach(function(issueItem) { codes.push(issueItem.issueCode || issueItem.code); });
    codes = codes.filter(Boolean).slice(0, 3);
    var codeLine = codes.length ? ' Visible analysis issue codes: ' + codes.join(', ') + '.' : '';
    return 'Start with the file-analysis evidence, not a broad question.' + codeLine + '\n\nWhy it matters: analysis can show preparation warnings, but it does not inspect hidden Drive files or approve fabrication.\n\nNext action: ask "What did the analysis inspect?" or fix the highest-severity visible warning first. A technician still makes the final review decision.';
  }

  return 'Start with ' + pageLabel + ' and the ' + loopStep + ' step. The safest first question is: "What is the one file detail I should check before moving on?"\n\nWhy it matters: fabrication machines follow paths, dimensions, materials, and setup rules literally, so one clear check is better than guessing.\n\nNext action: choose one visible concept such as ' + conceptTitle + ', check one file detail, then ask a more specific follow-up. Humans keep final review and fabrication decisions.';
}

function serverIsConceptExplanationQuestion_(q) {
  return /(what is|what's|what are|what does .* mean|what does .* do|what do we learn|why is|why do|why can|explain|define|tell me about|how does .* work|difference|compare|versus|teach me|basics|help me understand)/.test(q)
    && !/(what should|what file type|when can|can i submit|should i submit|how do i submit|how do i upload|how do i prepare|what happens after)/.test(q);
}

function serverFabricationConceptAnswer_(q) {
  if (!serverIsConceptExplanationQuestion_(q)) return '';
  var entries = [
    {
      aliases: ['what is dt', 'what does dt mean', 'dt mean', 'design technology', 'explain design technology', 'what do we learn in dt', 'why is dt important', 'dt subject'],
      title: 'Design Technology',
      definition: 'DT means Design Technology. It is a subject where you learn how to design, test, make, and improve products or systems for real users.',
      why: 'strong DT work connects design thinking, user needs, materials, fabrication preparation, prototyping, testing, evaluation, reflection, and iteration instead of only making something that looks finished',
      check: 'ask who the user is, what problem the design solves, what design intention guides it, and what evidence would show the design works',
      terms: 'design cycle, design thinking, design intention, user needs, prototype, materials, testing, evaluation, reflection, iteration',
      next: 'Pick one project idea and write one sentence naming the user, the problem, and the evidence that would prove success.'
    },
    {
      aliases: ['design cycle', 'design process', 'design loop', 'design steps', 'iterate design', 'iteration', 'dt design cycle', 'why do we iterate', 'why should we iterate', 'why is iteration important'],
      title: 'Design cycle',
      definition: 'The design cycle is the repeated process of investigating a problem, generating ideas, developing a solution, prototyping, testing, evaluating, and improving.',
      why: 'each test gives evidence for the next design decision, so the first version is not treated as the final answer',
      check: 'name the stage you are in now: investigating, ideating, prototyping, testing, evaluating, or improving',
      terms: 'user needs, prototype, testing, evaluation, iteration',
      next: 'Choose one current test result or piece of feedback and turn it into one design change.'
    },
    {
      aliases: ['prototype', 'prototyping', 'prototypes', 'what is a prototype', 'prototype basics', 'low fidelity prototype', 'test model', 'why do we test prototypes', 'why test prototypes', 'prototype testing', 'why do prototypes matter'],
      title: 'Prototype',
      definition: 'A prototype is an early model or test version used to learn something before the final design is made.',
      why: 'it lets you test size, fit, usability, material choice, strength, or fabrication method before spending more time or material',
      check: 'ask what one uncertainty the prototype should test',
      terms: 'testing, evaluation, iteration, user feedback',
      next: 'Write one prototype question such as: will it fit, hold, stand, open, close, or survive use?'
    },
    {
      aliases: ['evaluation', 'evaluate', 'design evaluation', 'what is evaluation', 'what is evaluation in dt', 'evaluation basics', 'test and evaluate'],
      title: 'Evaluation',
      definition: 'Evaluation means judging how well a design works against user needs, success criteria, test evidence, and real constraints.',
      why: 'a DT project needs evidence for why the design works and what should improve next',
      check: 'compare one result with one success criterion',
      terms: 'testing, success criteria, iteration, reflection',
      next: 'Write one sentence: The test showed ___, so I will improve ___.'
    },
    {
      aliases: ['design brief', 'what is a design brief', 'project brief', 'brief in dt'],
      title: 'Design brief',
      definition: 'A design brief is a short statement of the problem, user, context, and goal for a design project.',
      why: 'it gives your design direction before you choose materials, make prototypes, or submit files',
      check: 'check whether your brief names the user, problem, context, and one constraint',
      terms: 'user needs, constraints, success criteria, design cycle',
      next: 'Write one sentence naming the user, the problem, the context, and one constraint.'
    },
    {
      aliases: ['design criteria', 'what are design criteria', 'success criteria', 'criteria in dt'],
      title: 'Design criteria',
      definition: 'Design criteria are the specific requirements used to judge whether a design works for the user and context.',
      why: 'criteria turn a vague idea into evidence you can test',
      check: 'choose one criterion and ask how you would prove it has been met',
      terms: 'success criteria, testing, evaluation, user needs',
      next: 'Write two criteria that can be tested or observed.'
    },
    {
      aliases: ['material basics', 'materials in dt', 'what are materials', 'material choice', 'choosing materials', 'why do materials matter'],
      title: 'Materials',
      definition: 'Materials are the physical substances used to make a product, such as cardboard, plywood, acrylic, PLA, fabric, metal, or foam.',
      why: 'material choice affects strength, cost, appearance, sustainability, safety, fabrication method, and how well the product works for the user',
      check: 'ask what job the material must do for the user',
      terms: 'material thickness, strength, sustainability, fabrication process',
      next: 'Pick one material and explain why it fits the user, process, and function.'
    },
    {
      aliases: ['material thickness', 'why does material thickness matter', 'why material thickness matters', 'thickness matter'],
      title: 'Material thickness',
      definition: 'Material thickness is the real thickness of the stock you are designing around.',
      why: 'slot sizes, assembly logic, and structural decisions depend on the actual material, not a guessed value',
      check: 'measure the real material and compare it with any slot, tab, joint, or scale decision',
      terms: 'fit, slot, tab, tolerance, kerf',
      next: 'Record the measured thickness and check one fit-critical part before upload.'
    },
    {
      aliases: ['kerf', 'laser kerf', 'what is kerf'],
      title: 'Kerf',
      definition: 'Kerf is the tiny amount of material removed by the laser cutting beam.',
      why: 'joints, slots, and fit depend on the real cut being slightly wider than the line drawn on screen',
      check: 'check whether slots or joints have been adjusted for the real cut width',
      terms: 'kerf, fit, tolerance, material thickness, joint',
      next: 'Look at one joint and decide whether the design allows for material removed during cutting.'
    },
    {
      aliases: ['tolerance', 'tolerances', 'what is tolerance'],
      title: 'Tolerance',
      definition: 'Tolerance is the small allowed variation between the size you draw and the size that works in reality.',
      why: 'fabrication always includes machine, material, and assembly variation, so one exact screen dimension may not guarantee a useful fit',
      check: 'ask whether the part needs a snug fit, sliding fit, or intentional clearance',
      terms: 'tolerance, kerf, dimensions, material thickness, fit',
      next: 'Name the fit your current part needs before changing the dimensions.'
    },
    {
      aliases: ['scale', 'dimensions', 'dimension', 'sizing', 'measurement', 'units', 'what does scale mean in cad', 'scale in cad'],
      title: 'Scale and dimensions',
      definition: 'Scale and dimensions tell other people and machines how large the CAD design is meant to be.',
      why: 'a design that communicates the wrong size is still wrong, even if the shape looks correct',
      check: 'check the units, then confirm the main dimension evidence you would use to explain the design to another person',
      terms: 'CAD, units, dimensions, technical communication',
      next: 'State the most important width, height, or depth of your design right now.'
    },
    {
      aliases: ['reflection basics', 'what is reflection in dt', 'why reflect', 'why is reflection important', 'design reflection', 'how do i reflect after returned work', 'reflect after returned work'],
      title: 'Reflection',
      definition: 'Reflection means explaining what you learned from evidence, feedback, a test, or a mistake, then choosing a better next action.',
      why: 'DT improvement depends on learning from what happened, not only saying that the file was fixed',
      check: 'use the structure: the issue was ___, it mattered because ___, next time I will check ___',
      terms: 'evaluation, iteration, issue code, next-time check',
      next: 'Write one next-time check that you can repeat before your next upload.'
    },
    {
      aliases: ['cad cam', 'cad/cam', 'cad and cam', 'computer aided design and manufacturing', 'computer aided design and manufacture'],
      title: 'CAD/CAM',
      definition: 'CAD means Computer-Aided Design, where you create and edit the design. CAM means Computer-Aided Manufacturing, where that design is prepared as machine instructions.',
      why: 'a file can look correct in CAD but still not be ready for laser cutting, 3D printing, or another CAM workflow',
      check: 'ask whether you are still designing the object or preparing the machine-readable instructions',
      terms: 'CAD, CAM, machine instructions, fabrication workflow',
      next: 'Name one design decision and one machine-preparation check for your current file.'
    },
    {
      aliases: ['cad', 'computer aided design'],
      title: 'CAD',
      definition: 'CAD means Computer-Aided Design. It is where you create and edit the design itself.',
      why: 'dimensions, geometry, and layout all start in CAD before a machine can make sense of the work',
      check: 'ask whether you are still designing the object or preparing it for manufacture',
      terms: 'CAD, geometry, dimensions, design intent',
      next: 'Name one design decision that still belongs to CAD.'
    },
    {
      aliases: ['cam', 'computer aided manufacture', 'computer aided manufacturing'],
      title: 'CAM',
      definition: 'CAM means Computer-Aided Manufacturing. It is where a machine-ready process is prepared from your design.',
      why: 'the machine reads toolpaths, print settings, and fabrication rules rather than your intention alone',
      check: 'check whether you have prepared machine instructions or only made the design look correct on screen',
      terms: 'CAM, toolpath, workflow, machine logic',
      next: 'Name one machine-facing decision you still need to check.'
    },
    {
      aliases: ['vector', 'vector graphics', 'path data'],
      title: 'Vector',
      definition: 'A vector shape is made from paths and nodes, not pixels.',
      why: 'lasers follow paths precisely and technical drawings need geometry that can scale cleanly',
      check: 'select one object and confirm it can be edited by nodes or curves',
      terms: 'raster, nodes, curves, laser cutting',
      next: 'Find one cut line and confirm whether it is true path data.'
    },
    {
      aliases: ['raster', 'bitmap', 'pixel', 'pixels'],
      title: 'Raster',
      definition: 'A raster image is a grid of pixels rather than a path the machine can follow.',
      why: 'pixels can help with previews or engraving context, but they do not become clean cut geometry',
      check: 'look for embedded image or pixel layers and decide whether they are reference, engraving, or a problem',
      terms: 'vector, pixels, engraving, preview',
      next: 'If the laser needs to cut the shape, trace or rebuild it as vector paths.'
    },
    {
      aliases: ['open path', 'open paths', 'gap in path', 'unclosed path'],
      title: 'Open path',
      definition: 'An open path has endpoints that do not join into a complete shape.',
      why: 'a laser or toolpath cannot resolve a clean closed boundary from a broken outline',
      check: 'use node view and confirm important cut outlines are truly joined',
      terms: 'closed path, nodes, laser cutting, outline',
      next: 'Zoom in and join one endpoint pair before treating the file as ready.'
    },
    {
      aliases: ['3d print', '3d printing', '3d printer', 'additive manufacturing'],
      title: '3D printing',
      definition: '3D printing is an additive manufacturing process where a printer builds a physical object layer by layer from a digital 3D model.',
      why: 'the printer follows sliced layers, material settings, support decisions, and scale evidence; it does not understand the student intention by itself',
      check: 'open the model in a slicer or viewer and check scale, mesh warnings, wall thickness, orientation, and supports',
      terms: 'STL, 3MF, slicer, manifold, wall thickness, supports, orientation',
      next: 'Ask: "Would the slicer know what is solid, how big the part is, and which areas need support?"'
    },
    {
      aliases: ['laser cut', 'laser cutting', 'laser cutter', 'laser machine'],
      title: 'Laser cutting',
      definition: 'Laser cutting uses a focused beam to cut or engrave material by following machine-readable paths and settings.',
      why: 'the machine reads paths, line colours, line weights, material choice, and scale before it can cut the real material',
      check: 'inspect one cut path in a vector editor and confirm it is editable path data with the correct colour and stroke width',
      terms: 'vector, line colour, stroke width, open paths, kerf',
      next: 'Ask: "Which line in my file tells the laser what to cut?"'
    },
    {
      aliases: ['slicer', 'slicing', 'slice', 'print layers', 'layer preview'],
      title: 'Slicer',
      definition: 'A slicer is the software that turns a 3D model into printable layers and printer instructions.',
      why: 'it reveals scale, support, orientation, infill, wall, material, and layer-path decisions before printing',
      check: 'preview the layers and look for missing geometry, unsupported overhangs, strange paths, or wrong scale',
      terms: 'STL, manifold, supports, orientation, infill',
      next: 'Open the slicer preview before upload and check one layer problem.'
    },
    {
      aliases: ['stl', 'stl file', 'export stl', 'why can an stl still fail review', 'why stl can fail review', 'why stl fail review', 'stl still fail review', 'why can stl fail'],
      title: 'STL',
      definition: 'An STL stores a 3D model as a triangle mesh for printing or viewing.',
      why: 'it is common for 3D printing, but it does not prove scale, manifold geometry, wall thickness, or support setup',
      check: 'open the STL in a viewer or slicer and confirm dimensions plus mesh health',
      terms: 'mesh, triangles, scale, manifold, slicer',
      next: 'Verify both size and mesh quality after export.'
    },
    {
      aliases: ['3mf', '3mf file'],
      title: '3MF',
      definition: '3MF is a 3D printing file format that can carry model geometry and more setup information than a basic STL.',
      why: 'extra setup data can help, but the file still needs scale, mesh, orientation, and support checks',
      check: 'open the 3MF in a slicer and compare it with the intended size and function',
      terms: '3MF, STL, slicer, scale, supports',
      next: 'Check what print setup information the 3MF still needs you to verify.'
    },
    {
      aliases: ['manifold', 'non manifold', 'watertight'],
      title: 'Manifold geometry',
      definition: 'A manifold model is fully closed and readable as one printable volume.',
      why: 'the slicer needs a clear inside and outside to generate correct layers',
      check: 'run a mesh check and repair holes, flipped faces, or self-intersections',
      terms: 'watertight, mesh repair, STL, slicer',
      next: 'Ask: "Can the slicer tell what is solid and what is empty?"'
    },
    {
      aliases: ['support', 'supports', 'orientation', 'overhang', 'overhangs'],
      title: 'Supports and orientation',
      definition: 'Supports and orientation decide how the model sits during printing and whether overhanging features can be built cleanly.',
      why: 'orientation affects strength, surface quality, support material, removal effort, and print success',
      check: 'rotate the model in the slicer and compare support need, strength direction, and surface finish',
      terms: 'supports, orientation, overhangs, layer direction, strength',
      next: 'Choose whether support, strength, or surface finish matters most for this part.'
    },
    {
      aliases: ['wall thickness', 'thin wall', 'thin walls', 'minimum wall'],
      title: 'Wall thickness',
      definition: 'Wall thickness is the thickness of the printed model walls or thin features.',
      why: 'walls that are too thin may fail to print, break easily, or not match the intended function',
      check: 'find the thinnest feature and compare it with the workshop minimum',
      terms: 'wall thickness, strength, scale, material',
      next: 'Check the thinnest part before submitting.'
    },
    {
      aliases: ['infill', 'fill density'],
      title: 'Infill',
      definition: 'Infill is the internal structure printed inside the outer walls of a 3D print.',
      why: 'it changes strength, weight, material use, print time, and purpose fit',
      check: 'decide whether the part needs light support, balanced strength, or heavy-duty performance',
      terms: 'infill, walls, strength, material use',
      next: 'Match infill to the job the part needs to do.'
    },
    {
      aliases: ['design intention', 'design intent', 'intention box', 'success criteria'],
      title: 'Design intention',
      definition: 'Design intention explains what the object should do, who it is for, and why the chosen process and material make sense.',
      why: 'reviewers need purpose and success criteria, not only an attached file',
      check: 'include purpose, material or process reason, and one success criterion',
      terms: 'purpose, material choice, success criteria, review evidence',
      next: 'Write one sentence that tells the reviewer what success should look like.'
    },
    {
      aliases: ['pre-submit', 'pre submit', 'pre-submit check', 'pre submit check'],
      title: 'Pre-Submit Check',
      definition: 'Pre-Submit Check is the step where you catch likely fabrication problems before upload.',
      why: 'one clear fix before submission can save queue time, material, and a return/revision loop',
      check: 'choose the machine pathway and inspect the file detail most likely to cause a return',
      terms: 'Learn, Check, Submit, issue code, file evidence',
      next: 'Run the matching Pre-Submit Check and ask about the first issue you do not understand.'
    }
  ];
  for (var i = 0; i < entries.length; i++) {
    if (sidekickQuestionIncludes_(q, entries[i].aliases)) {
      var e = entries[i];
      return e.title + ': ' + e.definition + '\n\nWhy it matters: ' + e.why + '.\nKey terms: ' + e.terms + '.\nCheck this now: ' + e.check + '.\nNext action: ' + e.next + ' This is learning and preparation guidance; a technician still makes the final fabrication review.';
    }
  }
  return '';
}

function knownSidekickAnswer_(question, input) {
  var q = normalizeSidekickQuestion_(question);
  var restrictedText = serverRestrictedAuthorityAnswer_(q);
  if (restrictedText) return restrictedText;

  // Anchor size-cap guidance to the selected job even when another issue is
  // listed first. This mirrors the browser coach and preserves follow-up context.
  var sizeCapJob = null;
  try {
    sizeCapJob = input && input.current_job_json ? JSON.parse(input.current_job_json) : null;
  } catch (sizeCapErr) {}
  var sizeCapIssues = sizeCapJob && Array.isArray(sizeCapJob.issues) ? sizeCapJob.issues : [];
  var hasYearGroupSizeIssue = sizeCapIssues.indexOf('LC_SIZE_OVER_YEAR_LIMIT') !== -1;
  var asksYearGroupSizeCap = /(curriculum size cap|year[- ]group (size )?(cap|limit)|y9 (size )?(cap|limit)|size (cap|limit)|oversi[sz]e|too (large|big))/.test(q);
  var continuesSizeCapCheck = hasYearGroupSizeIssue && /(name the checks|checks i will do earlier|check earlier next time|before the workshop (has to )?catch|what should i check before i resubmit)/.test(q);
  if (hasYearGroupSizeIssue && (asksYearGroupSizeCap || continuesSizeCapCheck)) {
    var sizeCapTitle = sizeCapJob && sizeCapJob.title ? sizeCapJob.title : 'this Y9 laser project';
    var sizeCapDimensions = sizeCapJob && sizeCapJob.dimensions ? sizeCapJob.dimensions : '312 × 280 mm';
    return sizeCapTitle + ' is being checked against a curriculum size cap, not the machine-bed limit. Your current file is ' + sizeCapDimensions + '; the Y9 laser cap is 250 × 250 mm (25 × 25 cm), so it is 62 mm too wide and 30 mm too tall.\n\nBefore you resubmit, check: 1) the document units are mm; 2) both the artboard and the combined cut-path bounding box are no more than 250 × 250 mm; 3) you scale proportionally rather than stretching the knot; 4) after scaling, you recheck kerf, slot widths, and vector paths for the 3 mm ply; and 5) you export a new version with a dimension screenshot. If the piece genuinely must stay larger, discuss a Special Request with your teacher instead of assuming approval.\n\nNext action: set the artboard to a maximum of 250 × 250 mm, select all artwork, scale proportionally, then record the final width and height from the Transform/Measure panel. A technician still makes the final fabrication review.';
  }

  // Keep technician wording anchored to the issue and selected project before
  // broader FAQ/file-analysis routes can turn it into a generic explanation.
  var wantsTechnicianNote = /(student[- ]friendly|student[- ]safe|learning note|feedback wording|write.*note|draft.*note|explain.*student)/.test(q);
  if (wantsTechnicianNote) {
    var issueDrafts = [
      { codes: ['lc_open_paths', 'lc open paths', 'open paths'], code: 'LC_OPEN_PATHS', meaning: 'one or more cut paths may not form a complete closed loop', note: 'Please close the path gap, then re-export and check that the outline is one continuous vector loop.', verify: 'an unjoined start and end point' },
      { codes: ['lc_raster_image', 'lc pixel layer found', 'raster image', 'pixel layer'], code: 'LC_RASTER_IMAGE', meaning: 'pixel content is being used where machine-readable vector geometry is needed', note: 'Please replace the raster content with vector paths, or clearly separate it as approved engraving/reference content.', verify: 'a pixel/image layer rather than editable vector paths' },
      { codes: ['lc_text_not_outlined', 'lc_text_not_curves', 'text not converted', 'live text'], code: 'LC_TEXT_NOT_OUTLINED', meaning: 'live text still depends on a font instead of stable vector outlines', note: 'Please convert the live text to outlines or curves, then check its spacing and shape before re-exporting.', verify: 'a live text object rather than curves/outlines' },
      { codes: ['lc_line_colour_rule', 'lc_wrong_colour_mapping', 'line colour mismatch', 'line color mismatch'], code: 'LC_LINE_COLOUR_RULE', meaning: 'line colours do not clearly match the workshop cut, score, and engrave rule', note: 'Please correct the line-colour mapping so each cut and engrave operation is unambiguous.', verify: 'a stroke colour that conflicts with the workshop operation rule' },
      { codes: ['lc_duplicate_lines', 'duplicate lines', 'double lines'], code: 'LC_DUPLICATE_LINES', meaning: 'two or more cut paths overlap in the same location', note: 'Please remove duplicate overlapping paths so each cut edge appears once before re-exporting.', verify: 'stacked geometry or an edge that will be cut more than once' },
      { codes: ['lc_missing_dimensions', 'p3_missing_dimensions', 'missing dimensions'], code: 'P3_MISSING_DIMENSIONS', meaning: 'the submission does not show enough size evidence for workshop review', note: 'Please add a clear dimension screenshot or key measurements so the intended size can be checked.', verify: 'missing or unclear width, height, depth, scale, or dimension evidence' },
      { codes: ['pr_manifold_not_verified', 'p3_non_manifold', 'non manifold', 'non-manifold', 'manifold'], code: 'PR_MANIFOLD_NOT_VERIFIED', meaning: 'the model has not been proven watertight/manifold for slicing', note: 'Please check and repair manifold geometry in a slicer or mesh-repair tool, then export a fresh file.', verify: 'a slicer or repair-tool warning about holes, flipped faces, or invalid mesh geometry' },
      { codes: ['pr_support_orientation_review', 'supports and orientation', 'support orientation'], code: 'PR_SUPPORT_ORIENTATION_REVIEW', meaning: 'support need and print orientation still require human review', note: 'Please show the intended print orientation and check where supports are required before resubmitting.', verify: 'the slicer orientation, overhangs, and support preview' }
    ];
    var matchedDraft = null;
    for (var draftIndex = 0; draftIndex < issueDrafts.length && !matchedDraft; draftIndex++) {
      for (var codeIndex = 0; codeIndex < issueDrafts[draftIndex].codes.length; codeIndex++) {
        if (q.indexOf(issueDrafts[draftIndex].codes[codeIndex]) !== -1) {
          matchedDraft = issueDrafts[draftIndex];
          break;
        }
      }
    }
    if (matchedDraft) {
      var draftProject = '';
      var draftProjectMatch = String(question || '').match(/\bfor\s+(.+?)(?:\.|,|\s+do not\b|\s+without\b|\s+keep\b|$)/i);
      if (draftProjectMatch && draftProjectMatch[1]) {
        draftProject = draftProjectMatch[1].trim().replace(/^[A-Z0-9_]+\s+for\s+/i, '');
      }
      try {
        var draftJob = input && input.current_job_json ? JSON.parse(input.current_job_json) : null;
        if (!draftProject) draftProject = draftJob && draftJob.title ? draftJob.title : '';
      } catch (draftErr) {}
      if (!draftProject) {
        draftProject = 'this project';
      }
      return 'Suggested learning note for ' + draftProject + '\n\nIssue selected: ' + matchedDraft.code + ' — ' + matchedDraft.meaning + '.\n\nStudent-facing note: "' + matchedDraft.note + '"\n\nCheck before sending: verify that the preview, issue pin, or file evidence actually shows ' + matchedDraft.verify + '. If the evidence does not match, choose a different issue code instead of sending this note.\n\nThis wording explains one fixable DT concept without approving, rejecting, or grading the work. The technician keeps the final review and production decision.';
    }
  }

  if (sidekickQuestionIncludes_(q, ['what should i check before laser cutting', 'check before laser cutting', 'before laser cutting', 'laser cutting checklist'])) {
    return 'Before laser cutting, check that cut paths are real vectors, open paths are closed, duplicate lines are removed, text is converted to outlines, line colours match the workshop rule, and material thickness/kerf are considered.\n\nWhy it matters: the laser follows vector instructions literally, so unclear paths or colour rules can cut the wrong thing or waste material.\n\nNext action: inspect one cut path in the vector editor, then run Pre-Submit Check. This is preparation evidence; the technician still makes the final fabrication review.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before 3d printing', 'check before 3d printing', 'before 3d printing', '3d printing checklist', '3d print checklist'])) {
    return 'Before 3D printing, check scale, STL or 3MF export quality, manifold geometry, wall thickness, support need, orientation, overhangs, and infill.\n\nWhy it matters: the slicer must understand what is solid, what needs support, and what size the part should be. ReadyLoop can guide these checks but does not fully verify hidden file geometry.\n\nNext action: open the file in a slicer, check scale and mesh warnings, then submit for human technician review.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before sharing this demo', 'before sharing this demo'])) {
    return 'Before sharing the public demo, check that only sample data is visible, emails are preview-only, AI boundaries are clear, and role-based safeguards are visible.\n\nWhy it matters: the public demo should show the learning workflow without exposing private student data, writing production records, sending Gmail, or implying AI approval.\n\nNext action: open Admin, confirm PUBLIC_DEMO boundary wording, then show Student/Technician/Teacher with demo records only.';
  }
  if (sidekickQuestionIncludes_(q, ['why is no real email sent', 'why no real email', 'are real emails sent', 'are emails sent', 'email preview only', 'no real email'])) {
    return 'No real email is sent in PUBLIC_DEMO. ReadyLoop shows notification status or preview wording only so public testing cannot contact students or staff.\n\nWhy it matters: a public demo must not expose private data, send Gmail, or imply that a school workflow has already notified someone.\n\nNext action: use the visible receipt/status as demo evidence. Real email belongs only in SCHOOL_INTERNAL after policy approval and explicit configuration.';
  }
  if (sidekickQuestionIncludes_(q, ['is public demo safe', 'public demo safe', 'is the public demo safe', 'does public demo save real student records', 'public demo real student', 'public demo production'])) {
    return 'Yes, the public demo is safe for sample use because it stays in PUBLIC_DEMO mode: browser session storage and RL-DEMO sample records only, no production Sheet writes, no real Drive upload, no real Gmail send, and no private student data exposure.\n\nWhy it matters: judges and visitors can test the workflow without touching school records, the production dashboard, or real student production records.\n\nNext action: use RL-DEMO sample submissions for public testing. Use a separate school-owned deployment before any real student workflow.';
  }
  if (sidekickQuestionIncludes_(q, ['where is data stored', 'where are data stored', 'where are submissions stored', 'where is submission data stored', 'where is the data stored', 'data storage', 'stored data'])) {
    return 'In PUBLIC_DEMO, ReadyLoop uses browser session storage and RL-DEMO sample records for the visible workflow. It does not write public-demo submissions to production Sheets, real Drive folders, or real student production records.\n\nIn SCHOOL_INTERNAL, data is stored only after a school-owned deployment configures approved Google Sheets, Drive policy, roles, audit logging, and email settings.\n\nNext action: check the Admin mode/preflight panel before treating any data as school-internal records.';
  }
  if (sidekickQuestionIncludes_(q, ['why is school_internal disabled', 'why is school internal disabled', 'why school_internal disabled', 'school_internal disabled', 'school internal disabled', 'why is school internal mode off', 'why is production mode disabled'])) {
    return 'SCHOOL_INTERNAL is disabled by default because the public demo must stay sample-only. A real school workflow needs a school-owned deployment, approved Sheet/Drive configuration, role provisioning, audit policy, privacy/retention review, and staff UAT before it can handle real submissions.\n\nWhy it matters: enabling school-internal mode without config could create unclear storage, permissions, email, or access-control risks.\n\nNext action: keep the public demo in PUBLIC_DEMO mode and run preflight in a separate school-owned Apps Script project before changing mode.';
  }
  if (sidekickQuestionIncludes_(q, ['why is this not just a chatbot', 'not just a chatbot', "why isn't this just a chatbot", 'just a chatbot'])) {
    return 'ReadyLoop is not just a chatbot because the AI is embedded inside a fabrication learning workflow: Learn, Check, Submit, Revise, and Reflect. It uses page context, issue codes, submission status, file-analysis limits, and role-specific views to guide the next action instead of giving disconnected chat advice.\n\nWhy it matters: the system turns common fabrication problems into structured evidence for students, technicians, teachers, and admins while keeping decisions human-controlled.\n\nNext action: compare Ask Coach on Pre-Submit, Technician, Teacher, and Admin pages to see how the same issue becomes learning guidance, review notes, reteach evidence, and safety status.';
  }
  if (sidekickQuestionIncludes_(q, ['what is real versus demo', 'real versus demo', 'real vs demo', 'what is real vs demo', 'difference real demo', 'demo versus real', 'demo vs real'])) {
    return 'Real versus demo is the data-mode boundary. PUBLIC_DEMO uses sample/session records, RL-DEMO IDs, reference-only file links, and email preview wording. SCHOOL_INTERNAL is the real school workflow, but only in a school-owned deployment with configured Sheets, Drive policy, roles, audit logging, email settings, and UAT.\n\nWhy it matters: this lets ReadyLoop demonstrate the workflow publicly without touching production records or private student data.\n\nNext action: open Admin and check the active mode before interpreting any submission as a real school record.';
  }
  if (sidekickQuestionIncludes_(q, ['why do line colours matter', 'why do line colors matter', 'line colours matter', 'line colors matter', 'line colour logic', 'line color logic', 'red cut line', 'why red line'])) {
    return 'Line colours matter because colour can be a fabrication instruction, not decoration. In many laser workflows one colour means cut, another means engrave or score, and unmatched colours may be ignored or misread.\n\nWhy it matters: the laser software follows the colour rule literally, so wrong colour logic can cut, engrave, or skip the wrong paths.\n\nNext action: select one path, name what its colour asks the machine to do, then compare it with the workshop rule. A technician still reviews the final file.';
  }
  if (sidekickQuestionIncludes_(q, ['use issue trends without grading', 'issue trends without grading', 'how do i use issue trends', 'which misconception is most urgent', 'what should i reteach'])) {
    return 'Use issue trends as formative teaching evidence, not marks. Repeated issue codes point to shared misconceptions such as vector/raster confusion, line colour logic, scale proof, material fit, or STL/manifold readiness.\n\nWhy it matters: the goal is to decide what to reteach, not to rank students.\n\nNext action: choose the most repeated issue cluster, run one short reteach, then ask students to name the next file check they will do manually.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check next time', 'next time check', 'what next time', 'what should i do next time'])) {
    return 'Check the earliest signal that would have caught this issue before submission.\n\nWhy it matters: a useful reflection turns feedback into a repeatable habit, not only a fix for one file.\n\nNext action: write one short sentence beginning with: Before I upload next time, I will check ___. This is learning guidance; a teacher or technician still handles final review decisions.';
  }

  var starterIntent = serverStarterIntent_(q);
  if (starterIntent) {
    return serverQuestionStarterAnswer_(q, starterIntent, input || {});
  }

  var intent = serverVagueIntent_(q);

  if (intent) {
    var issue = serverSelectedIssue_(q, input || {});
    if (issue) return serverContextualIssueAnswer_(issue, intent, input || {});
    return serverPageFallback_(input || {});
  }

  if (sidekickQuestionIncludes_(q, ['what did the analysis find', 'what did analysis inspect', 'what did the analysis actually inspect', 'what did it inspect', 'what did it not inspect', 'what was not inspected', 'file analysis', 'analysis find', 'how reliable is this analysis', 'how reliable is file analysis', 'is this analysis reliable', 'can i trust this analysis', 'is my file ready', 'what should i fix first', 'raster image', 'text not converted', 'possible open path', 'why can’t it check manifold', 'why can it not check manifold', 'manifold geometry', 'can i submit anyway', 'does this analysis approve', 'what still needs manual checking', 'what can readyloop detect automatically', 'can readyloop inspect drive files', 'inspect drive files', 'drive files in public demo', 'hidden drive', 'what file analysis is enabled', 'svg heuristic', 'external service'])) {
    if (sidekickQuestionIncludes_(q, ['what did analysis inspect', 'what did the analysis actually inspect', 'what did it inspect', 'what did it not inspect', 'what was not inspected'])) {
      return 'ReadyLoop inspects only the evidence available to the current safe mode: checklist fields, metadata/reference details, and supported safe content such as pasted/sample SVG or basic ASCII STL metadata. It does not inspect hidden Drive contents, exact machine settings, full geometry, real dimensions, manifold validity, supports, or safety suitability.\n\nNext action: use the visible issue codes or unsupported checks to fix one item, then ask a technician for human review.';
    }
    if (sidekickQuestionIncludes_(q, ['can readyloop inspect drive files', 'inspect drive files', 'drive files in public demo', 'hidden drive'])) {
      return 'No. In PUBLIC_DEMO, ReadyLoop treats Drive links as references only. It does not fetch private Drive files or inspect hidden file contents. SCHOOL_INTERNAL Drive access requires approved school configuration and permissions.\n\nNext action: share only sample/demo references in the public demo, and use a school-owned deployment for real Drive evidence review.';
    }
    if (sidekickQuestionIncludes_(q, ['how reliable is this analysis', 'how reliable is file analysis', 'is this analysis reliable', 'can i trust this analysis'])) {
      return 'Treat ReadyLoop analysis as a useful preparation check, not a final decision. Metadata/reference checks can catch missing references or mismatches, SVG checks are heuristic, and STL checks do not prove manifold geometry, dimensions, support orientation, or safety. Technician review still decides what is safe to fabricate.\n\nNext action: fix the highest-severity visible issue, then ask the technician to review any manual checks before fabrication.';
    }
    return 'ReadyLoop now separates three levels: checklist guidance, metadata/reference checks, and content analysis only when supported content is actually available. A filename or Drive link is not hidden file inspection. SVG analysis is heuristic for supplied SVG text, and STL analysis is limited to ASCII metadata plus explicit not-verified checks such as manifold geometry, dimensions, supports, and orientation.\n\nIf the question is about raster images, convert or trace them to vector paths for laser cutting. If it is about editable text, convert text to outlines/curves. If it says possible open path, inspect endpoints in the vector editor because that is a heuristic. No analysis result approves or rejects a file.\n\nNext action: fix the highest-severity issue shown in the analysis, then submit for human technician review.';
  }

  if (sidekickQuestionIncludes_(q, ['teach me the dt foundations i should know before a fabrication submission', 'dt foundations before fabrication submission', 'dt foundations before fabrication', 'teach me dt foundations', 'what foundations before submission', 'dt foundations'])) {
    return learningPathwayAnswer_(
      'DT foundations before you submit',
      'Before a fabrication submission, focus on what the machine can actually read, not only what looks right on screen.\n1. CAD vs CAM: CAD is where you design; CAM is how the file becomes machine instructions such as cut paths, toolpaths, slicing, or print paths.\n2. Vector vs raster: laser cutters need editable vector paths for cutting. Raster images are pixels, so they are mainly for engraving or reference.\n3. Laser line rules: line colour, line weight, closed paths, duplicate lines, and text converted to curves tell the laser what to cut, engrave, or ignore.\n4. Size and dimensions: check the real size, scale, key measurements, and whether another person could understand the part from the drawing.\n5. Material fit: material thickness, kerf, and tolerance affect whether slots, tabs, joints, and press-fit parts actually work after cutting.\n6. 3D print readiness: STL or 3MF files need correct scale, wall thickness, and manifold/watertight geometry so the slicer knows what is solid.\n7. Print setup: support, orientation, overhangs, and infill affect strength, surface quality, time, and whether the print succeeds.\n8. Before upload: run one calm check for the correct machine, explain the likely issue in your own words, then submit or revise.',
      'CAD vs CAM, vector vs raster, line colour, open paths, dimensions, material thickness, kerf and tolerance, STL and manifold, support and orientation, checking before upload',
      'Can I explain what the machine will actually read from my file?',
      'Run the Pre-Submit Check, then ask me about any concept you are unsure about.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['teach me the laser cutting basics before i submit', 'laser cutting basics', 'laser cut basics', 'laser-ready file checklist', 'walk me through a laser-ready file checklist', 'open laser pathway'])) {
    return learningPathwayAnswer_(
      'Laser cutting basics',
      'A laser cutter follows vector paths. It does not understand your drawing like a human; it follows line instructions. Your file should have clean closed paths, correct line colours, correct line weights, no duplicated lines, and text converted to outlines.\nCommon mistakes: red or cut lines are missing or wrong; text is still a font instead of outlines; shapes have small gaps or open paths; double lines cause repeated cutting; slots ignore material thickness or kerf.',
      'vector paths, line colour, line weight, open paths, double lines, text to outlines, kerf, material thickness, safe layout',
      'Could the laser follow every cut line without guessing?',
      'Use Pre-Submit Check -> Laser Cut, then inspect line colour, closed paths, and text outlines.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['teach me the 3d printing basics before i submit', '3d printing basics', '3d print basics', '3d printability self-check', 'walk me through a 3d printability self-check', 'open print pathway'])) {
    return learningPathwayAnswer_(
      '3D printing basics',
      'A 3D printer builds your model layer by layer. The slicer must understand what is inside and outside the shape, so the model should be manifold, correctly scaled, and thick enough to print.\nCommon mistakes: the STL has holes or non-manifold geometry; the model is too thin; scale is wrong; overhangs need support; poor orientation makes the print weak or messy.',
      'STL, manifold, watertight geometry, scale, wall thickness, orientation, supports, infill, overhangs, print time',
      'Would the slicer know what is solid and what is empty?',
      'Use Pre-Submit Check -> 3D Print, then check scale, wall thickness, manifold geometry, and support orientation.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['explain cad vs cam for dt fabrication', 'teach me the journey from cad to cam in simple dt language', 'cad cam workflow', 'cad vs cam', 'difference between cad and cam'])) {
    return learningPathwayAnswer_(
      'CAD vs CAM',
      'CAD means Computer-Aided Design. It is where you create and edit the design. CAM means Computer-Aided Manufacturing. It is where the design becomes machine instructions, such as toolpaths, cut settings, slicing, or print paths.\nImportant point: a CAD file can look correct but still not be CAM-ready. In laser cutting, a drawing becomes machine-readable only when paths, colours, and line weights are correct. In 3D printing, a model becomes printable only when it is manifold, scaled, and suitable for slicing.',
      'CAD, CAM, toolpaths, slicing, machine-readable setup',
      'Have I only drawn the object, or have I also checked how the machine will make it?',
      'Name one machine-facing decision your file still needs before upload.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['explain vector and raster for laser cutting', 'vector vs raster', 'vector and raster', 'vector raster'])) {
    return learningPathwayAnswer_(
      'Vector vs raster for laser cutting',
      'A vector is made from paths and points. Laser cutters can follow vector lines for cutting. A raster image is made from pixels. Raster content can be useful for engraving or images, but it is not usually a precise cut path.\nWhy it matters: if you submit a picture of a shape instead of vector geometry, the laser may not know where to cut.',
      'vector, raster, paths, nodes, pixels, engraving',
      'Are my cut lines real editable paths, not just an image?',
      'Open the file and check whether the cut shape can be edited with nodes or curves.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['teach me kerf, tolerance, and material thickness', 'kerf tolerance material thickness', 'kerf and fit', 'materials, tolerance, and workflow constraints', 'material thickness tolerance'])) {
    return learningPathwayAnswer_(
      'Kerf, tolerance, and material thickness',
      'Kerf is the small amount of material removed by the laser cut. Tolerance is the allowed difference between your intended size and the real size. Material thickness is the actual thickness of the sheet material, which affects slots, tabs, joints, and fit.\nWhy it matters: if a slot is designed exactly the same size as the material thickness, it may be too tight or too loose because of kerf and material variation.',
      'kerf, tolerance, material thickness, slot width, tab fit, joint fit',
      'Have I measured the real material and allowed for fit?',
      'Before submitting a joint, check slot width, tab size, kerf, and material thickness.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['explain orthographic and isometric drawing', 'explain orthographic and isometric drawing for dt fabrication', 'orthographic vs isometric', 'technical drawing', 'dt drawing and technical representation support fabrication', 'drawing and representation'])) {
    return learningPathwayAnswer_(
      'Orthographic and isometric drawing',
      'Orthographic drawing shows front, top, and side views. It is best for exact dimensions. Isometric drawing is a 3D-looking view that shows width, height, and depth together. It is best for visualising form.\nWhy it matters: before fabrication, you need to communicate both appearance and dimensions. Isometric helps people understand shape; orthographic helps people make it accurately.',
      'orthographic, isometric, dimensions, technical communication, visualisation',
      'Can someone understand both what my object looks like and what size it should be?',
      'Add or check one view that proves the important dimensions before you upload.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['why was my file returned', 'why was my work returned', 'why returned', 'file returned'])) {
    return learningPathwayAnswer_(
      'Why your file was returned',
      'A file is usually returned because the machine or reviewer cannot safely or accurately produce it yet. Possible reasons include open paths, wrong line colours or line weights, text not converted, duplicate lines, non-manifold STL geometry, thin models, support or orientation issues, or unclear dimensions and material thickness.\nThis is not failure. It is a revision point.',
      'revision, issue code, machine-readable geometry, review, resubmit',
      'Can I name the exact issue and the DT concept behind it?',
      'Open Revision Clinic, read the issue, learn the concept, fix the file, and resubmit.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['how should i check my file before uploading', 'what should i check before upload', 'check my file before upload', 'before upload', 'before uploading', 'pre-submit checking'])) {
    return learningPathwayAnswer_(
      'Five-minute check before upload',
      'Use the 5-minute check.\nFor laser cutting: are paths vector, are cut and engrave colours correct, are paths closed, is text converted, are there duplicate lines, and have you considered kerf and material thickness?\nFor 3D printing: is the STL manifold, is scale correct, are walls thick enough, does orientation make sense, are supports needed, and is print time reasonable?',
      'vector paths, line colour, text outlines, kerf, STL, manifold, scale, wall thickness, supports',
      'If I were the machine, would I know exactly what to do?',
      'Run the matching Pre-Submit Check, then inspect the first issue instead of guessing.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['help me learn from my fabrication mistake', 'learn from mistakes', 'learn from my mistake', 'common dt mistakes', 'repeatable self-check habit', 'turn common dt mistakes into a repeatable self-check habit'])) {
    return learningPathwayAnswer_(
      'Learn from a fabrication mistake',
      'Use five small steps:\n1. Name the issue.\n2. Connect it to a DT concept.\n3. Fix the cause, not only the symptom.\n4. Recheck the file.\n5. Write one reflection for next time.\nMistakes are part of design iteration. The aim is not to avoid every mistake, but to understand and improve.',
      'issue naming, DT concept, root cause, recheck, reflection',
      'Can I explain the cause of the mistake, not just the edit I made?',
      'Open Revision Clinic, retry the quick check, then save one next-time reflection.'
    );
  }
  var conceptAnswer = serverFabricationConceptAnswer_(q);
  if (conceptAnswer) {
    return conceptAnswer;
  }
  if (sidekickQuestionIncludes_(q, ['how does readyloop fit airea stream 1', 'readyloop fit airea stream 1', 'stream 1', 'airea stream 1'])) {
    return learningPathwayAnswer_(
      'How ReadyLoop fits AIREA Stream 1',
      'ReadyLoop fits Stream 1 because it integrates GenAI into an existing educational workflow. It is not just a chatbot. It adds AI-supported explanation, revision, and reflection into a real DT submission platform.\nIt improves engagement, formative feedback, equity of support, practical learning, and teacher/technician efficiency.',
      'GenAI integration, existing workflow, formative feedback, human oversight',
      'Is the AI supporting learning rather than making final decisions?',
      'Use the Overview page to show the embedded workflow and responsible AI boundary.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['is ai grading me', 'does ai grade', 'is the ai grading', 'ai grading', 'is this grading students', 'is this grading the students', 'is this grading'])) {
    return learningPathwayAnswer_(
      'AI is not grading you',
      'No. The AI coach does not grade you. It helps you understand concepts, check your thinking, and prepare better work. Teachers and technicians keep final judgement for learning, safety, review, approval, and production decisions.',
      'bounded coach, human judgement, formative feedback',
      'Am I using the coach for understanding rather than as a final decision-maker?',
      'Use the coach to understand one concept, then let the normal human review workflow continue.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['what should i learn next', 'what is my next move', 'what lesson should i open', 'how do i improve my confidence', 'how do i get to 100% ready', 'what should i learn now', 'what should i do next based on my progress'])) {
    return 'Choose one concept that directly improves your next fabrication decision. Study Studio means learn one concept; Pre-Submit means check one file detail; Revision Clinic means fix the cause of one returned issue. If you are unsure, start with CAD/CAM, then move to vector/raster for laser cutting or STL/manifold for 3D printing. Next action: open one lesson card, answer one quick check, then run Pre-Submit Check. Readiness and confidence signals are not grades.';
  }
  if (sidekickQuestionIncludes_(q, ['give me a 5-minute study plan', 'give me a 5-minute plan', '5 minute study plan', '5-minute plan', 'five-minute study plan', 'give me a five-minute study plan', 'quick study plan'])) {
    return 'Use a five-minute DT study loop. Minute 1: define one term. Minutes 2-3: connect it to a real file issue. Minute 4: answer one quick check. Minute 5: write the next file check you will do before upload. Good starting terms are CAD/CAM, vector/raster, line colour, kerf/tolerance, STL/manifold, and support orientation. This is learning guidance, not a grade.';
  }
  if (sidekickQuestionIncludes_(q, ['quiz me', 'quiz me on this concept', 'quiz me on cam foundations', 'quiz me on cam', 'test me on cam foundations', 'quick check on cam foundations', 'can you quiz me'])) {
    return 'Quick CAM foundations quiz: CAD creates or edits the design; CAM prepares how the machine will make it. Question: a file looks correct on screen, but the toolpath depth is wrong. Is that mainly a CAD issue or a CAM issue? Answer: CAM, because the problem is in the machine preparation or toolpath setup, not only the drawn shape. Next action: explain one CAM setting you would check before upload.';
  }
  if (sidekickQuestionIncludes_(q, ['why am i 78% ready', 'why am i 78 percent ready', 'why am i not 100% ready', 'why am i not 100 percent ready', 'why am i ready', 'why is my readiness', 'readiness score', 'confidence score', 'why am i 56% ready', 'why am i 56 percent ready', 'why am i not ready to submit'])) {
    return 'The readiness percentage is a learning signal, not a grade or approval. It reflects visible evidence such as completed checks, open issue codes, returned-work history, reflection evidence, and whether a current blocker still needs revision. Next action: if it is below 80%, open the most relevant concept or run Pre-Submit Check again. A technician still makes the final fabrication review decision.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i revise first', 'what should i fix first', 'what should i review before resubmit', 'what should i revise next', 'where should i start revising'])) {
    return 'Revise the first machine-readable blocker before changing appearance or adding detail. Check the issue code: open paths, text not converted, wrong line colour, missing dimensions, non-manifold STL, or support orientation each points to a different DT concept. Next action: open Revision Clinic, understand the first issue, fix the cause, recheck the file, then write one next-time reflection. AI explains the issue; a teacher or technician still decides whether the revised file is ready.';
  }
  if (sidekickQuestionIncludes_(q, ['is this safe for school use', 'is the system safe for school use', 'what mode is active', 'where are submissions stored', 'is drive connected', 'are emails sent', 'what does the audit log record'])) {
    return 'ReadyLoop is safe for school use only when the deployment mode, role access, Sheet, Drive, Gmail, and audit configuration are deliberately set. PUBLIC_DEMO uses sample/session data; SCHOOL_INTERNAL requires authorised users and configured Google Workspace resources. Next action: run the Admin config health check and test with staff/test accounts before enabling real notifications. Public demo data stays separate from production records.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i focus on next in my learning journey', 'focus on next in my learning journey', 'choose the next dt fabrication skill', 'good dt starting point', 'one good dt starting point', 'one calm next move', 'dt learning studio home page', 'lessons that best fit my next dt build', 'what should i review next', 'strengthen fabrication judgement', 'strengthen concept confidence'])) {
    return learningPathwayAnswer_(
      'Choose your next DT learning move',
      'Choose one next move that makes your next fabrication decision stronger. Start with the concept closest to your file: CAD/CAM if you are preparing machine instructions, vector/raster or line colour if it is a laser file, kerf/tolerance/material thickness if parts need to fit, and STL/manifold/support orientation if it is a 3D print. Keep it small: learn one term, check one piece of evidence in the file, then decide whether to submit, revise, or ask for help.',
      'CAD/CAM, machine-readable geometry, pre-submit checking, revision evidence, reflection',
      'Can I name the one DT concept that will most improve my next upload?',
      'Open Study Studio for the concept, then run Pre-Submit Check before you upload.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['how to use this guided upload flow', 'what to learn before i finish this upload', 'what should i learn before i finish this upload', 'guided upload flow', 'open learning guide', 'ask upload guide'])) {
    return 'Use the guided upload flow as a learning checkpoint, not just a form. Confirm the machine, file type, material or filament, and the one DT concept most likely to affect fabrication. Check whether the file is machine-readable: vectors and line rules for laser cutting, or STL/3MF scale and mesh health for 3D printing. Next action: fill the required fields, run the relevant pre-submit check, then write one short note about what you checked before upload.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i submit a laser cutting file', 'submit a laser cutting file', 'submit laser file', 'laser cutting submission'])) {
    return 'Submit a laser cutting file by preparing the editable vector file, checking the laser rules, then uploading the file or Drive reference through Guided Submit. Check vector paths, closed outlines, line colour, line weight, text converted to outlines, material thickness, and kerf before you submit. Next action: run Pre-Submit Check -> Laser Cut, add the project title/material/design intention, attach the vector file or Drive link, then submit for human review. AI can explain likely issues, but the technician still decides whether the file is safe and ready for production.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i submit a 3d printing file', 'submit a 3d printing file', 'submit 3d print file', '3d printing submission'])) {
    return 'Submit a 3D printing file by exporting a printable STL or 3MF, checking scale and mesh health, then uploading the file or Drive reference through Guided Submit. Check manifold geometry, wall thickness, orientation, supports, overhangs, infill, dimensions, and expected print time before upload. Next action: run Pre-Submit Check -> 3D Print, attach the STL/3MF or Drive link, add dimension evidence if needed, then submit for human review. AI can coach preparation, but it cannot approve, reject, schedule, or fabricate the print.';
  }
  if (sidekickQuestionIncludes_(q, ['what google drive link should i attach', 'what drive link should i attach', 'google drive link', 'drive link', 'file reference'])) {
    return 'Attach the Drive link to the actual working fabrication file or a clearly named folder containing the working file and any required evidence. The workshop needs vectors for laser or STL/3MF for 3D printing; a screenshot alone is only support evidence. Next action: name the file with class, project, machine, part, and version, then paste the Drive link in Guided Submit. In the public demo, the link/reference is kept as safe demo data; production access should stay inside school-approved Drive permissions.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i submit real work', 'submit real work', 'school internal submission', 'real school submission'])) {
    return 'In school-internal mode, submit real work through Guided Submit using your school account, project title, machine, material, design intention, and approved Drive file evidence. ReadyLoop writes the submission to the configured school Sheet, links the Drive evidence, and records audit events only when the deployment is explicitly configured for SCHOOL_INTERNAL mode. Next action: use a school-approved Drive link or upload path, then check Submissions for the saved status. Public demo submissions stay separate and do not write to real records.';
  }
  if (sidekickQuestionIncludes_(q, ['where should my drive file be', 'where should the drive file be', 'drive file location', 'where do i put my drive file'])) {
    return 'Your Drive file should stay in a school-approved folder where the workshop account or authorised technician can open it. Use a clearly named working file or folder, not only a screenshot. Next action: check sharing before submitting: the technician must be able to view the file, but the public demo should only store a safe link/reference.';
  }
  if (sidekickQuestionIncludes_(q, ['what if my file is not ready', 'file is not ready', 'not ready to submit', 'should i submit if my file is not ready'])) {
    return 'If your file is not ready, pause before uploading and fix the one issue most likely to block the machine. Check whether the problem is file type, vector geometry, line colour, material fit, STL mesh health, scale, or missing dimensions. Next action: run the relevant Pre-Submit Check, ask the coach about the exact concept, then submit only when you can explain what the machine will read.';
  }
  if (sidekickQuestionIncludes_(q, ['what does missing dimensions mean', 'missing dimensions', 'dimensions missing', 'dimension evidence'])) {
    return 'Missing dimensions means the reviewer cannot confirm the real size, scale, or key measurements needed to fabricate the part safely. Add a dimension screenshot, orthographic view, scale reference, or clear note for material thickness and fit. Next action: add one clear measurement view or screenshot, then resubmit with a short note explaining the intended size. The technician uses that evidence for human review; AI only explains why dimensions matter.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i write in the design intention box', 'design intention box', 'write in design intention', 'design intention'])) {
    return 'Write what the part is meant to do and what the workshop should understand before reviewing the file. Include purpose, key material or fit requirement, and any important dimension or assembly relationship. Example: "This is a press-fit acrylic phone stand; the slots should fit 3 mm sheet material and the front face is engraved only." The box supports human review; it is not an AI approval request.';
  }
  if (sidekickQuestionIncludes_(q, ['can ai check my file fully', 'can the ai check my file fully', 'can ai fully check my file', 'can ai check my whole file', 'can ai check the whole file', 'does ai check the file', 'can ai inspect my file'])) {
    return 'No. The AI coach can explain likely file issues and help you prepare a checklist, but it does not fully parse or certify the fabrication file. Check the actual file in the right tool: vector editor for laser files, slicer or mesh viewer for 3D prints, and the ReadyLoop pre-submit check for common learning issues. Final review, approval, rejection, safety, and fabrication decisions stay with humans.';
  }
  if (sidekickQuestionIncludes_(q, ['what happens after i submit', 'after i submit', 'what happens after submission', 'what happens next after submit'])) {
    return 'After you submit, the request enters the workshop review queue with your file reference, material, design intention, and any pre-submit signals. Check the status in Submissions: submitted, needs fix, queued, approved, or completed. If it is returned, read the issue code as a learning step rather than a failure. Teachers and technicians make the real review and production decisions; AI only helps you understand the next step.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i know if technician returned it', 'how do i know it was returned', 'technician returned my submission', 'what happens after technician sends it back', 'after technician sends it back', 'how do i resubmit after fixing', 'how do i resubmit', 'resubmit after fixing', 'how do i revise my design', 'revise my design', 'how do i explain what i changed', 'explain what i changed', 'why did my file get returned', 'why was my file returned', 'why did it get returned', 'what should i do if my file is returned', 'what should i do after my work is returned', 'what does revision number mean', 'revision number', 'how do i complete a revision in the pilot', 'complete a revision in the pilot', 'why should i reflect before resubmitting', 'reflect before resubmitting', 'what changed from my original submission', 'original submission changed'])) {
    return 'You will know a submission was returned when its status changes to needs fix and you can see issue codes or technician notes. Fix the original cause, save a clearer version, then resubmit or create a revision version; the revision number links the corrected upload back to the original submission so staff can see what changed. Next action: open Revision Clinic, learn the first issue code, update the file, and write one reflection sentence about what you checked before resubmitting.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i write in my reflection', 'what should i write in reflection', 'write my reflection', 'reflection after feedback', 'student reflection', 'how do i reflect after returned work', 'reflect after returned work'])) {
    return 'Write a short reflection that names the issue, the DT concept, the learning, and the next check you will use. A strong format is: "The issue was ___. It matters because ___. I learned ___. Before I upload next time, I will check ___." Next action: connect the reflection to one file change, not just a general statement like "I fixed it."';
  }
  if (sidekickQuestionIncludes_(q, ['what does approved mean', 'what does queued mean', 'what does in production mean', 'approved mean', 'queued mean', 'in production mean', 'why does a technician still review it', 'why does a technician still review my file', 'why does the technician still decide'])) {
    return 'Approved means a human reviewer has judged the submission ready to move forward. Queued means it is waiting for machine time. In production means the technician has started or assigned the fabrication stage. None of these states are set by AI; technicians and teachers keep final workflow and safety decisions. Next action: check Submissions for your current status and any note attached to it.';
  }
  if (sidekickQuestionIncludes_(q, ['did my submission get saved', 'did it save', 'is my submission saved', 'what does my rl-demo id mean', 'rl-demo id', 'rl demo id'])) {
    return 'If you see an RL-DEMO ID on the receipt, your public-demo submission was saved in this browser session for the demo workflow. Check the receipt for the submission ID, file reference, material, design intention, and demo/test data mode. Next action: go to Submissions or Technician view in the same browser session to see the demo item move through the workflow. RL-DEMO records do not write to the production dashboard, real Drive folders, or real student records.';
  }
  if (sidekickQuestionIncludes_(q, ['why is this public demo not sending a real email', 'why no real email', 'was an email sent', 'are real emails sent', 'email preview not sent'])) {
    return 'The public demo does not send real email because it is designed for safe judging and presentation, not live student notification. Check the receipt or admin safeguards for preview/status wording: it should say demo only or email not sent. Real Gmail notifications should only be enabled in a controlled school/test configuration.';
  }
  if (sidekickQuestionIncludes_(q, ['does this write to the production dashboard', 'production dashboard records', 'where are public demo submissions stored', 'optional sheet persistence', 'how does optional sheet persistence work', 'browser session storage', 'does public demo save real student records', 'public demo save real student records', 'save real student records', 'does public demo save real student data', 'does public demo write real student records'])) {
    return 'Public demo submissions are stored in browser session storage by default, so they do not change the production dashboard. Optional demo/test Sheet persistence only writes when a separate ReadyLoopDemoSubmissions Sheet is explicitly configured. Next action: for a school prototype, configure a safe demo Sheet and Drive folder before enabling persistence. Do not connect public competition submissions to real student production records.';
  }
  if (sidekickQuestionIncludes_(q, ['why a laser file can look fine but still fail fabrication', 'why can a laser file look fine but still fail fabrication', 'file can look fine but still fail fabrication', 'looks fine but still fail', 'looks correct on screen but fail', 'laser file looks fine'])) {
    return 'A laser file can look correct on screen but still fail because the machine reads paths, colours, line weights, and geometry rules rather than your visual intention. Check whether cut lines are true vectors, paths are closed, text is converted to outlines, duplicate lines are removed, and line colours match the workshop rule. Next action: open the Laser Cut pre-submit check and inspect the first highlighted path or colour issue before uploading.';
  }
  if (sidekickQuestionIncludes_(q, ['help me understand the feedback on', 'understand the feedback on', 'help me understand my feedback', 'feedback on my returned work'])) {
    return 'Read feedback as one fixable DT concept first, not as a judgement about the whole project. Check the issue code or technician note and decide whether it is about CAD communication, CAM setup, material fit, printability, or self-check habits. Next action: open Revision Clinic, learn the term behind the first issue, then fix and recheck that cause before changing anything else.';
  }
  if (sidekickQuestionIncludes_(q, ['what issue family keeps repeating in my work', 'issue family keeps repeating', 'repeating issue family', 'which issue family repeats', 'what pattern keeps repeating in my work'])) {
    return 'Look for the repeated family behind the issues: laser path logic, text conversion, line colour, material fit, STL mesh health, or support/orientation. Check the latest issue tags and ask which concept would have helped you catch the problem before upload. Next action: choose one repeated family and turn it into a next-time sentence: Before I upload, I will check ___.';
  }
  if (sidekickQuestionIncludes_(q, ['create three quick-check questions for', 'create three quick check questions for', 'quick-check questions for cam foundations', 'quick check questions for cam foundations'])) {
    return 'Use three short questions: one vocabulary question, one spot-the-mistake question, and one transfer question students can apply to their next file. For CAM foundations: ask what turns CAD into machine instructions, what setting or path could stop the machine reading the file, and what the student should verify before upload. Use the answers to choose a reteach move, not to grade students automatically.';
  }
  if (sidekickQuestionIncludes_(q, ['create a calm mini-lesson on revision and self-check habits', 'revision and self-check habits', 'repeated fabrication returns', 'draft a 5-minute mini-lesson for cam foundations', 'plan mini-lesson', 'create mini lesson', '5-minute mini-lesson', 'mini lesson for cam'])) {
    return 'Use a five-minute structure: engage with one flawed file, model the machine or workflow rule, then ask students to write one next file check. Keep it to one misconception, such as CAM settings, self-check habits, or file-readiness evidence. This is formative teaching support, not grading.';
  }
  if (sidekickQuestionIncludes_(q, ['explain this repeated issue pattern for a teacher', 'teacher repeated issue pattern', 'rank concept gaps from issue-code patterns', 'what misconception should i reteach first', 'use workshop feedback as ib design technology teaching evidence', 'without overgrading fabrication mistakes'])) {
    return 'Treat repeated issue codes as teaching evidence, not grades. First group the pattern into CAD communication, CAM preparation, material fit, printability, or self-check habits. Then choose one short reteach task: show a flawed file, explain the machine/workflow rule, and ask students to write one next file check.';
  }
  if (sidekickQuestionIncludes_(q, ['how should a technician explain returned fabrication files', 'technician explain returned files', 'explain this issue without approving or rejecting', 'explain this issue code', 'help me word a send-back message', 'help me word a send back message', 'draft a send-back message', 'draft a send back message', 'what issue code should i attach', 'which issue code should i attach', 'send this back calmly', 'technician issue code'])) {
    return 'A technician note should name the machine-readable blocker, attach the closest issue code, and give one student-friendly next check. Keep the wording calm: explain the file issue without approving, rejecting, grading, or changing production status automatically. The technician keeps the final review and production decision.';
  }
  if (sidekickQuestionIncludes_(q, ['admin safeguards', 'what safeguards exist', 'which safeguards exist', 'role-based access', 'demo privacy', 'readyloop explain admin safeguards', 'school admin and competition judge', 'responsible ai safeguards'])) {
    return 'ReadyLoop should be explained as a demo-safe Google Workspace learning layer with role boundaries, auditability, and human oversight. Public screens use sample data, emails are masked where needed, and AI explains or coaches but does not grade, approve, reject, fabricate, or replace staff.';
  }

  if (sidekickQuestionIncludes_(q, ['is the ai making decisions', 'does ai make decisions', 'does the ai grade', 'does ai grade', 'is ai grading me', 'is ai grading', 'ai grading me', 'is the ai grading', 'is ai marking', 'is the ai marking', 'is this grading students', 'is this grading the students', 'is this grading', 'does ai approve production', 'does the ai approve production', 'does ai approve or reject fabrication jobs', 'approve or reject fabrication jobs', 'does ai approve or reject jobs', 'does ai approve', 'does ai reject'])) {
    return 'No. The AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs. It gives learning explanations and retry prompts so students understand the rule behind the work. Teachers and technicians keep final review, approval, rejection, grading, safety, and production decisions. This keeps the system as formative learning support, not automated assessment.';
  }
  if (sidekickQuestionIncludes_(q, ['what is readyloop', 'readyloop', 'learn before you submit', 'what is this system', 'what is dt learning studio', 'what is this project', 'turns fabrication submission', 'genai-supported learning and revision loop'])) {
    return 'ReadyLoop is a GenAI-supported IB Design Technology learning layer inside DT Learning Studio. It builds on the existing DT submission platform and turns short questions, pre-submit checks, returned issues, and reflections into guided learning moments. It does not approve, reject, grade, fabricate work, or replace teachers or technicians. The practical value is that students learn the concept behind a mistake before they submit or resubmit.';
  }
  if (sidekickQuestionIncludes_(q, ['how does the ai help', 'how is ai helping', 'what does the ai do', 'how does genai help'])) {
    return 'The AI helps by explaining misconceptions, linking issues to DT concepts, and suggesting one next check. It supports concept learning, revision prompts, support drafting, and reflection-to-next-step guidance. Humans still make all real workflow, approval, production, and grading decisions.';
  }
  if (sidekickQuestionIncludes_(q, ['is ai replacing teachers', 'does ai replace teachers', 'replace technicians', 'replacing technicians'])) {
    return 'No. The coach handles repeatable explanation and preparation support; teachers and technicians remain responsible for human judgement. It reduces repeated low-level clarification work without approving work, scheduling machines, or making final workshop decisions.';
  }
  if (sidekickQuestionIncludes_(q, ['how is this ethical', 'why is this responsible', 'why responsible', 'ethical ai', 'responsible ai', 'human oversight', 'what is human oversight'])) {
    return 'The system uses AI in a bounded way: explain, scaffold, draft, and suggest next learning steps. It works from visible workflow context such as issue codes, concept cards, progress signals, and reflections. Humans keep control of review, grading, approval, and production, which makes the integration practical and auditable.';
  }
  if (sidekickQuestionIncludes_(q, ['why stream 1', 'stream 1', 'not stream 2', 'airea stream 1', 'how does readyloop fit airea stream 1', 'readyloop fit airea'])) {
    return 'ReadyLoop fits AIREA Stream 1 because it embeds GenAI into a real educational workflow to improve learning and revision. The AI supports student understanding, confidence, and formative retry rather than acting as a standalone autonomous agent. The existing DT submission platform remains the school system of record.';
  }
  if (sidekickQuestionIncludes_(q, ['what happens when a student gets an answer wrong', 'student gets an answer wrong', 'wrong answer', 'misconception feedback', 'concept refresher', 'retry loop', 'why is this useful for dt learning', 'useful for dt learning', 'improve student learning'])) {
    return 'When a student gets an answer wrong, the system treats it as a learning moment, not a failure. The coach names the likely misconception, links it to one DT concept, shows a short refresher, then invites a retry. That matters in DT because file mistakes are usually concept mistakes: vector vs raster, kerf, line colour, manifold geometry, or support orientation.';
  }
  if (sidekickQuestionIncludes_(q, ['how is this different from a chatbot', 'how is it different from a chatbot', 'different from a chatbot', 'different from chatbot', 'not a chatbot', 'standalone chatbot'])) {
    return 'It is different from a chatbot because the coach is embedded in real DT tasks: pre-submit checks, issue codes, concept cards, revision, and reflection. Students act on one visible workflow step rather than asking an open-ended bot to do everything. Humans keep workflow decisions, so AI stays as bounded learning support.';
  }
  if (sidekickQuestionIncludes_(q, ['what is the evidence of real use', 'evidence of real use', 'how many submissions', 'how many requests', '1200 requests', '1200+ requests', 'original dashboard support', 'nearly 500 submissions', 'more than 500 submissions', '500+ submissions', '500 submissions', 'existing dt dashboard', 'based on the existing dt dashboard', 'school dt dashboard', 'bit.ly/dtjobs', 'two days', 'google forms', 'google apps script'])) {
    return 'Repo evidence records nearly 500 early laser cutting and 3D printing submissions in the first two months, and the owner reports the wider DT request workflow has since handled 1200+ fabrication requests. The workflow began with Google Forms and Google Workspace tools, then ReadyLoop added a learning layer over that real request process. The public demo still uses sample/session-only data, not private request rows.';
  }
  if (sidekickQuestionIncludes_(q, ['how does it improve equity', 'how does it improve access', 'equity', 'access', 'low confidence students'])) {
    return 'It improves access by giving quiet or unsure students the same first explanation, concept refresher, and retry prompt without needing to know the perfect question to ask. AI translates workshop language into plain DT learning steps, while teachers and technicians still provide human support where judgement, care, or safety is needed.';
  }
  if (sidekickQuestionIncludes_(q, ['what are the limitations', 'limitations', 'what can it not do', 'what does it not do', 'risk remains'])) {
    return 'The system cannot guarantee live file parsing, grade work, approve production, or replace teacher and technician judgement. It helps students understand likely issues and prepare better next steps, while real fabrication decisions remain human-controlled. Future work would strengthen file analysis, governance, and teacher-authored concept packs.';
  }
  if (sidekickQuestionIncludes_(q, ['what is the role of teachers', 'what is the role of technicians', 'role of teachers', 'role of technicians'])) {
    return 'Teachers use learning signals to decide what to reteach and who needs support; technicians use issue tags and notes to keep fabrication review clear and safe. AI supports both roles by making repeated explanations clearer, but teachers and technicians still own assessment, safety, approval, rejection, and production decisions.';
  }
  if (sidekickQuestionIncludes_(q, ['is the demo using real student data', 'demo using real data', 'real student data', 'sample data', 'demo data'])) {
    return 'The public demo uses sample data and demo-safe rendering to show the workflow without exposing real student identities. It preserves the same job states, issue tags, and learning signals so judges can see the learning model without turning the demo into a privacy risk.';
  }
  if (sidekickQuestionIncludes_(q, ['what data is used', 'student data', 'privacy', 'what data does ai use'])) {
    return 'The coach uses limited educational context already visible in the platform: current job state, issue codes, concept cards, progress signals, and reflections. It uses that context to explain learning next steps, not to grade or make hidden decisions. Sensitive workflow actions stay with the school platform and authorised roles.';
  }
  if (sidekickQuestionIncludes_(q, ['what misconception should i reteach', 'which misconception should i reteach', 'what concept is causing most returns', 'which concept is causing most returns', 'what should i reteach first', 'what should i reteach from these class signals', 'what should i reteach from this week\'s submissions', 'what should i reteach from this weeks submissions', 'what should i reteach', 'class signals', 'how should i follow up with students who have repeated open-path issues', 'repeated open-path issues', 'repeated open path issues', 'what should i review after pilot submissions', 'review after pilot submissions', 'how do i interpret revision chains', 'interpret revision chains'])) {
    return 'Start with the misconception that blocks students from preparing files independently, not simply the newest submission. Check repeated issue families, open revision loops, and whether students can explain the DT term behind the fix. Use the Teacher learning pulse to pick one concept, then run a five-minute example that shows the wrong belief and the correct file logic.';
  }
  if (sidekickQuestionIncludes_(q, ['which students need follow-up', 'which students need help', 'support low confidence students', 'students who need help', 'how can i support low confidence students'])) {
    return 'Look for students with repeated revision loops, thin reflections, or no recent successful check after feedback. Treat the signal as a prompt for human support, not a grade. Nudge the student toward one small next action: open the concept card, retry the check, or bring one issue to a teacher conference.';
  }
  if (sidekickQuestionIncludes_(q, ['draft a 5-minute mini-lesson for cam foundations', 'plan mini-lesson', 'create mini lesson', '5-minute mini-lesson', 'mini lesson for cam'])) {
    return 'Use a simple five-minute structure: Engage for 1 minute with a flawed example, teach and model for 2 minutes by showing the machine/workflow rule, then check understanding for 2 minutes with one self-check question. For CAM foundations, target the misconception that a good-looking CAD file is automatically machine-ready. Keep it formative: the goal is better next-file judgement, not grading.';
  }
  if (sidekickQuestionIncludes_(q, ['write a supportive nudge', 'draft a calm teacher nudge', 'draft a calm nudge', 'draft a calm nudge for a student who needs to revise a file', 'student who needs to revise a file', 'supportive nudge to a student', 'nudge a student'])) {
    return 'A useful teacher nudge names one issue, removes blame, and gives one next action. Example: "Your file is close. Please check CAM-01 first: can you explain which setting turns the drawing into machine instructions before you resubmit?" It should support revision, not sound like a grade or punishment.';
  }
  if (sidekickQuestionIncludes_(q, ['how should i interpret repeated issue codes', 'interpret repeated issue codes', 'repeated issue codes', 'use workshop feedback as ib dt teaching evidence'])) {
    return 'Repeated issue codes become IB DT teaching evidence when they reveal a shared misconception, not when they are treated as grades. Group them into CAD communication, CAM preparation, material logic, printability, or self-check habits, then run one targeted reteach and ask students to state one next file check.';
  }
  if (sidekickQuestionIncludes_(q, ['how can i use reflections without grading them', 'how do i use reflections without grading', 'use reflections without grading', 'reflection evidence not grades', 'feedback wording for reflection', 'supportive feedback sentence', 'student reflection about kerf', 'student reflection about material fit'])) {
    return 'Use reflections as evidence of reasoning: can the student name the concept, explain the cause, and choose a next check? Do not score the reflection automatically. Give one supportive sentence and one next improvement step, while teacher judgement stays human.';
  }
  if (sidekickQuestionIncludes_(q, ['who makes final fabrication decisions', 'how should returned files be explained', 'how can issue tags help students learn', 'issue tags learning'])) {
    return 'AI does not approve, reject, schedule, or fabricate work. Final fabrication decisions stay with technicians and teachers. Issue tags help students because they connect a returned file to one fixable DT concept instead of a vague rejection. The coach can translate the issue into student-friendly language after the human decision is made.';
  }
  if (sidekickQuestionIncludes_(q, ['draft student-friendly feedback for open paths', 'draft student-friendly feedback for lc_open_paths', 'explain open paths without approving', 'open paths feedback', 'how should i explain lc_open_paths to a student', 'explain lc_open_paths', 'lc_open_paths to a student'])) {
    var openPathProject = '';
    try {
      var openPathJob = input && input.current_job_json ? JSON.parse(input.current_job_json) : null;
      openPathProject = openPathJob && openPathJob.title ? openPathJob.title : '';
    } catch (openPathErr) {}
    if (!openPathProject) {
      var openPathMatch = String(question || '').match(/\bfor\s+(.+?)(?:\.|,|\s+do not\b|\s+without\b|$)/i);
      openPathProject = openPathMatch && openPathMatch[1] ? openPathMatch[1].trim() : 'this project';
    }
    return 'Suggested learning note for ' + openPathProject + '\n\nIssue selected: LC_OPEN_PATHS — one or more cut paths may not form a complete closed loop.\n\nStudent-facing note: "Please close the path gap first, then re-export and check that the outline is one continuous vector loop."\n\nCheck before sending: verify that the preview, issue pin, or file evidence actually shows an unjoined start and end point. This wording explains one fixable DT concept without approving, rejecting, or grading the work. The technician still makes the final review and production decision.';
  }
  if (sidekickQuestionIncludes_(q, ['what issue code should i attach for missing dimensions', 'missing dimensions issue code', 'attach for missing dimensions', 'p3_missing_dimensions', 'draft a student-friendly note for missing dimensions', 'student-friendly note for missing dimensions'])) {
    return 'Use P3_MISSING_DIMENSIONS when the blocker is missing or unclear size evidence for a 3D print or dimensional check. Ask the student to add a scale screenshot or key measurements so the workshop can confirm size before printing. The technician still owns the final review; AI only helps phrase the learning note.';
  }
  if (sidekickQuestionIncludes_(q, ['draft a send-back note for text not converted', 'send-back note for text not converted', 'text not converted', 'text not curves', 'text not outlines', 'lc_text_not_converted'])) {
    return 'Text not converted means the laser file may still depend on a font instead of machine-readable outline geometry. Write: "Please convert the text to outlines or curves, then recheck the colour layer so the laser reads it as geometry rather than a missing font." The technician decides whether the corrected file is ready; AI only helps make the note clearer.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i explain line colour mismatch', 'explain line colour mismatch', 'line colour mismatch', 'line color mismatch', 'lc_line_colour_mismatch'])) {
    return 'Line colour mismatch means the file colour does not match the workshop rule for cut, engrave, score, or ignore. A useful note is: "Please change this path to the workshop cut colour, then re-export and check one sample line before resubmitting." Colour feedback supports learning; the technician still makes the review decision.';
  }
  if (sidekickQuestionIncludes_(q, ['what issue code should i attach', 'which issue code should i attach', 'which issue code fits this', 'what issue code fits this', 'choose issue code', 'send this back calmly'])) {
    return 'Choose the issue code that names the machine-readable blocker most directly: laser path logic, text conversion, line colour, duplicate lines, material fit, mesh health, or support orientation. Add one short note with one next check. AI can help phrase the note, but the technician owns the review decision.';
  }
  if (sidekickQuestionIncludes_(q, ['draft an approval note', 'approval note', 'how should i explain why drive link is inaccessible', 'drive link is inaccessible', 'what if material is unavailable', 'material is unavailable', 'material is unsafe', 'material unavailable', 'unsafe material', 'missing dimensions technician', 'what if file evidence will not open', 'file evidence will not open', 'what does this status transition mean', 'what transition should i test next', 'why is this action disabled', 'how do i document a send-back reason', 'document a send-back reason', 'draft a student-friendly note for this issue code', 'student-friendly note for this issue code', 'how do i verify this action was audited', 'verify this action was audited'])) {
    return 'Keep technician notes practical and human-controlled. If the Drive link is inaccessible, ask the student to reshare the working file with the school workshop account. If material is unsafe or unavailable, name the material issue and suggest an approved alternative. If dimensions are missing, request a clear screenshot or measurement view. Next action: choose the matching issue code and add one calm note; AI can draft wording but should not apply approval or rejection.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before approving', 'before approving', 'technician approve check', 'check before approving', 'what should i check before approving a laser cutting request', 'what should i check before approving a 3d printing request', 'should i approve this submission', 'can i approve this during pilot', 'what should i test in the pilot queue', 'what should i test in pilot queue'])) {
    return 'Before a human approval, check file type, scale, material, machine compatibility, issue tags, safety constraints, and required evidence. During the pilot, also confirm the status transition is valid, the audit trail updates, and the student-visible status changes as expected. Approval remains a human technician decision; AI does not approve production.';
  }
  if (sidekickQuestionIncludes_(q, ['is personal data exposed', 'how does demo mode work', 'what permissions are needed', 'how does the system scale', 'operational risk remains', 'how is the public demo kept safe', 'what should i check before sharing this demo', 'before sharing this demo'])) {
    return 'The public demo uses sample data and masks personal details where public context could expose identities. In production, role permissions, audit logs, Apps Script authorisation, and school account provisioning control access. Remaining rollout risks are data retention rules, staff access review, and governance around any stronger file-analysis features.';
  }
  if (sidekickQuestionIncludes_(q, ['how does google workspace support the system', 'google workspace support', 'sheets drive gmail apps script', 'why is this sustainable', 'how can this extend beyond ib dt'])) {
    return 'Google Workspace supports ReadyLoop with familiar school tools: Sheets for job data, Drive for files, Gmail for notifications, and Apps Script for the web app. That makes the system low-cost and sustainable. The same learning-loop pattern can extend beyond IB DT, as long as role access, privacy, and human oversight remain clear.';
  }
  if (sidekickQuestionIncludes_(q, ['how does readyloop store demo submissions', 'demo submissions', 'store demo submissions', 'how does drive integration work', 'how does sheets integration work', 'are emails sent in the public demo', 'how do we keep student data private'])) {
    return 'The public demo stores new demo submissions in the browser session only, so judges can see the save-and-review flow without writing to the real school dashboard. A configured school prototype can write DEMO rows to a separate ReadyLoopDemoSubmissions Sheet and store Drive references in a safe demo/test folder, while Gmail stays preview-only unless a separate school-approved test-mail setting is added. Use sample/demo data for public sharing; real student submissions stay behind authorised school accounts and human review.';
  }
  if (sidekickQuestionIncludes_(q, ['is this ready for school-internal use', 'ready for school internal use', 'how do i publish this safely on github', 'publish this safely on github', 'what files should not be published', 'files should not be published', 'what should school it review', 'school it review', 'what should school it do first', 'how do i deploy this to a school-owned apps script', 'school-owned apps script', 'how do i prepare a school-owned deployment', 'prepare a school-owned deployment', 'what should be removed before public release', 'removed before public release', 'what are the remaining blockers before real students use it', 'remaining blockers before real students use it', 'when can real students use this', 'what should staff test before real rollout', 'staff test before real rollout', 'why are we using sample users first', 'sample users first', 'why can’t this use real student data yet', "why can't this use real student data yet", 'real student data yet', 'prepare a staff-pilot handoff', 'staff-pilot handoff', 'staff pilot handoff', 'what should i send to the school it/admin team', 'school it/admin team', 'which apps script properties are required', 'apps script properties required', 'what script properties do i need', 'script properties do i need', 'why should school_internal not be enabled on the public demo', 'school_internal not be enabled on the public demo', 'why should the public demo stay separate', 'public demo stay separate', 'what must be approved before live students use this', 'before live students use this', 'what should i do if the rehearsal is blocked_by_config', 'rehearsal is blocked_by_config', 'what should i do if the rehearsal is blocked_by_permission', 'rehearsal is blocked_by_permission', 'what should i do if preflight is blocked_by_permission', 'preflight is blocked_by_permission', 'what should i do if the rehearsal is blocked_by_safety', 'rehearsal is blocked_by_safety', 'how do i run the staff pilot', 'run the staff pilot', 'how do i run a dry-run setup', 'run a dry-run rehearsal', 'how do i run a dry-run rehearsal', 'dry-run rehearsal', 'dry-run setup', 'what does the rehearsal verdict mean', 'rehearsal verdict', 'why is rehearsal blocked', 'what would seed sample data do', 'when can i seed rl-pilot rows', 'what should staff test first', 'what should we test before students use it', 'what should be in the uat checklist', 'what should i look for during uat', 'what should i test during staff uat', 'why is sheet missing', 'how do i create the jobs audit and users sheets', 'create the jobs audit and users sheets', 'create jobs audit users sheets', 'why is drive reference-only', 'why is drive reference only', 'what should i do if the drive folder is inaccessible', 'drive folder is inaccessible', 'are emails enabled', 'what should i do if gmail is disabled', 'gmail is disabled', 'can i send test email', 'test email', 'how do i seed sample data', 'seed sample data', 'how do i clear pilot sample data safely', 'clear pilot sample data', 'why is clear restricted to rl-pilot rows', 'rl-pilot rows', 'how do i verify the audit trail', 'verify audit trail', 'what does unexpected audit event mean', 'unexpected audit event', 'what is the next safe action', 'next safe action', 'what does blocked_by_config mean', 'blocked_by_config', 'what sheet headers are missing', 'sheet headers missing', 'what drive permission is missing', 'drive permission missing', 'how do i configure sheet persistence', 'configure sheet persistence', 'how do i configure drive evidence', 'configure drive evidence', 'how do i configure email safely', 'configure email safely', 'what config is missing', 'what configuration is missing', 'what data is stored', 'what audit events are recorded', 'what should i test in the school pilot', 'school pilot', 'what should i check before approving an rl-pilot submission', 'rl-pilot submission', 'how should i report a technician workflow problem', 'technician workflow problem', 'how do i check whether revision/reflection evidence is useful', 'revision/reflection evidence', 'how should i report teaching workflow feedback', 'teaching workflow feedback', 'what should sample students test', 'sample students test', 'what should i do after my pilot submission is returned', 'pilot submission is returned', 'school internal mode', 'public demo separated from school internal mode', 'what is the difference between public_demo and school_internal', 'difference between public_demo and school_internal', 'public_demo and school_internal', 'public demo vs school internal', 'public demo versus school internal'])) {
    return 'Publish or pilot ReadyLoop only through a clean, reviewed path: use a clean Git branch, copy inventory-approved files, run the release safety scan, and remove secrets, real student data, private emails, local paths, and deployment-specific config before GitHub. Run a staff pilot only after preflight shows the school Sheet, Audit tab, Users roles, Drive evidence policy, Gmail mode, and public-demo protections are safe. First create the school-owned Apps Script project and Sheet with Jobs, Audit, and Users tabs, then run preflight, diagnostics, dry-run setup, and dry-run seed. Use RL-PILOT sample rows first: seed only through the guarded admin helper, verify the audit trail, clear only rows whose ID starts RL-PILOT, and never use real student work for UAT. BLOCKED_BY_CONFIG means a required Sheet, role, Drive, Gmail, or audit condition is missing. Email stays preview-only unless READYLOOP_EMAIL_ENABLED is true and school policy approves a test recipient; AI never becomes the final reviewer.';
  }
  if (sidekickQuestionIncludes_(q, ['what if my file is a pdf', 'can i upload pdf', 'is pdf ok', 'pdf file'])) {
    return 'A PDF can show layout clearly, but it may flatten or hide the editable geometry the workshop needs. Check whether the PDF still opens as true vectors and whether text, scale, and line colours survive export. If possible, upload the original SVG, DXF, STL, 3MF, or class template alongside any PDF preview.';
  }
  if (sidekickQuestionIncludes_(q, ['what file type should i upload for 3d printing', 'what file type should i submit for 3d printing', '3d print file type', '3d printing file format'])) {
    return 'For 3D printing, upload the printable model file, usually STL or 3MF, with enough dimension evidence to confirm scale. Open it in a viewer or slicer and check size, manifold geometry, wall thickness, and orientation before upload.';
  }
  if (sidekickQuestionIncludes_(q, ['what file type should i upload for laser cutting', 'what file type should i submit for laser cutting', 'what file format should i submit for the laser cutter', 'laser file type'])) {
    return 'For laser cutting, upload the editable vector working file your workshop accepts, usually SVG, DXF, or the class template file. Check that cut paths are real vectors, not screenshots, and that colour and stroke rules are still editable.';
  }
  if (sidekickQuestionIncludes_(q, ['why do red lines matter', 'why red line', 'red cut line', 'why do line colours matter', 'why do line colors matter', 'line colours matter', 'line colors matter', 'line colours wrong', 'line colors wrong', 'line colour mapping', 'line color mapping'])) {
    return 'Red lines matter because line colour can be a fabrication instruction, not decoration. In many laser workflows red tells the software which paths should cut, while other colours may engrave, score, or be ignored. Check one path and say what action its colour asks the machine to do.';
  }
  if (sidekickQuestionIncludes_(q, ['why must an stl be manifold', 'why does stl need manifold', 'stl manifold', 'stl be manifold', 'what does manifold mean', 'non manifold'])) {
    return 'An STL must be manifold because the slicer needs a closed, watertight volume to turn the model into printable layers. Holes, flipped faces, or overlapping surfaces can make the printer misread what is inside and outside. Open the STL in a viewer or slicer and fix one mesh warning before upload.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before laser cutting', 'check before laser cutting', 'before laser cutting', 'laser cutting checklist'])) {
    return 'Before laser cutting, check that cut paths are real vectors, open paths are closed, duplicate lines are removed, text is converted to outlines, line colours match the workshop rule, and material thickness/kerf are considered. Start with one likely issue rather than changing everything at once.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before 3d printing', 'check before 3d printing', 'before 3d printing', '3d printing checklist'])) {
    return 'Before 3D printing, check scale, STL or 3MF export quality, manifold geometry, wall thickness, support need, orientation, overhangs, and infill. Open the file in a slicer first so you can catch mesh or support warnings before upload.';
  }
  if (sidekickQuestionIncludes_(q, ['why did my print fail', 'my print failed', 'print failure'])) {
    return 'A print can fail because of unsupported overhangs, poor orientation, non-manifold geometry, weak wall thickness, or scale issues. Check one likely cause first instead of changing every setting at once. Open the model in a slicer and inspect supports, orientation, walls, and mesh repair warnings.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i fix first', 'which issue first', 'where should i start fixing'])) {
    return 'Fix the issue that blocks the machine from reading the file before you polish appearance or layout. Open Revision Clinic and work through the active issue one at a time. If the first issue is unclear, ask about that exact DT term before changing the file.';
  }
  if (sidekickQuestionIncludes_(q, ['how do i turn feedback into a next step', 'turn feedback into a next step', 'turn reflection into next step', 'phrase a reflection', 'what should i say i learned', 'help me phrase a reflection'])) {
    return 'Turn the feedback into one small, specific next step tied to the concept behind the issue. A useful pattern is: Before I upload next time, I will check ___. That keeps reflection light and makes the lesson transfer into the next build.';
  }
  if (sidekickQuestionIncludes_(q, ['what if my file is too large', 'file too large', 'upload too large'])) {
    return 'A file is usually too large because it contains heavy images, repeated geometry, or unnecessary hidden objects. Check embedded images, duplicate lines, unused artboards, and export quality settings. Save a clean copy with only the fabrication-ready geometry and upload that version.';
  }
  if (sidekickQuestionIncludes_(q, ['can i upload screenshots', 'can i submit a screenshot', 'screenshot as file'])) {
    return 'A screenshot is useful as evidence or a preview, but it is not enough as the main fabrication file. You still need the editable file that contains real paths, dimensions, or mesh geometry. Attach the screenshot only if it helps explain the design.';
  }
  if (sidekickQuestionIncludes_(q, ['how should i name my file', 'file name', 'filename'])) {
    return 'Use a file name that tells the workshop who it belongs to, what machine it uses, what part it is, and which version it is. Avoid names like final_final; use a version number instead. A useful pattern is class-name_project_machine_part_v03.';
  }

  return '';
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
 *          progress_json: string, reflection_json: string,
 *          role_context_json: string, learning_context_json: string,
 *          submission_context_json: string, locale: string }
 */
function AI_askSidekick(input, actor) {
  var promptId = 'ask_sidekick';
  var model    = 'claude-sonnet-4-6';
  var restrictedText = serverRestrictedAuthorityAnswer_(input && input.question);
  if (restrictedText) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], null,
                 String(input && input.question || '').length, restrictedText.length, input.locale || 'en', true);
    return { text: restrictedText, model: null, refused: true, refusalReason: 'restricted_authority_request' };
  }
  var knownText = knownSidekickAnswer_(input && input.question, input || {});

  if (knownText) {
    auditAiCall_(actor, promptId, PROMPT_VERSIONS[promptId], 'pre-authored-v7-server',
                 String(input && input.question || '').length, knownText.length, input.locale || 'en', false);
    return { text: knownText, model: 'pre-authored-v7-server', refused: false };
  }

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
    role_context_json: input.role_context_json || 'null',
    learning_context_json: input.learning_context_json || 'null',
    submission_context_json: input.submission_context_json || 'null',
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
