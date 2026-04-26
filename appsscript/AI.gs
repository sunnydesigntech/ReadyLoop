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
  ask_sidekick:      '5.8',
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
  '- When the question is about submission or revision, tie the answer back to the workflow loop: understand -> check -> submit -> improve -> reflect.',
  '- Surface one likely student misunderstanding when it will help the student avoid repeating the same mistake.',
  '- Prefer one small next action over a long list, especially if the student sounds unsure.',
  '- When the student is preparing to upload, prefer this rhythm when it fits: what to check now, why it matters, one DT term, one next move.',
  '- When a judge or student asks what MakeReady, CardQuest AI, or DT Learning Studio is, how AI helps, whether AI grades, whether AI replaces teachers/technicians, or why this is Stream 1, answer directly: MakeReady: Learn Before You Submit is the project title; DT Learning Studio is the platform; AI supports learning and revision; humans keep final review, grading, approval, safety, and production decisions.',
  '- When asked about "MakeReady: Learn Before You Submit", explain it as the competition-facing name for the IB Design Technology learning layer that turns submission, checking, revision, and reflection into a low-pressure learning loop built on the existing school fabrication dashboard.',
  '- When the student asks a file-preparation question, answer the exact format or preparation issue first, then give one self-check and one bounded next action.',
  '- When the student asks a learning-pathway question such as DT foundations, laser cutting basics, 3D printing basics, CAD/CAM workflow, technical drawing, pre-submit checking, or learning from mistakes, answer as a short structured mini-lesson. For DT foundations before fabrication submission, explicitly cover CAD/CAM, vector/raster, line colour, open paths, dimensions, material thickness, kerf/tolerance, STL/manifold, support/orientation, and checking before upload. Do not redirect them back to concept cards or workshop hours unless the question is genuinely outside the DT learning pathway.',
  '- Never claim live file parsing, autonomous grading, autonomous assessment, hidden approval, or independent fabrication decisions. If asked, explain the boundary clearly.',
  '- Use phrases like "show me why", "what students often miss", or "check this now" when they make the answer easier to act on.',
  '- If the question compares two concepts, explain the difference plainly and connect it back to the workflow.',
  '- If the question asks about a mastery band, explain that it is an evidence label, not a score.',
  '- If the student asks for help before upload, include one thing to check and one DT term to learn when the context supports it.',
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

function normalizeSidekickQuestion_(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function sidekickQuestionIncludes_(q, aliases) {
  return aliases.some(function (alias) { return q.indexOf(alias) !== -1; });
}

function learningPathwayAnswer_(title, body, keyConcepts, selfCheck, nextAction) {
  return title + '\n\n' + body + '\n\nKey concepts: ' + keyConcepts + '.\nSelf-check: ' + selfCheck + '\nNext action: ' + nextAction;
}

function knownSidekickAnswer_(question) {
  var q = normalizeSidekickQuestion_(question);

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
  if (sidekickQuestionIncludes_(q, ['how does makeready fit airea stream 1', 'makeready fit airea stream 1', 'stream 1', 'airea stream 1'])) {
    return learningPathwayAnswer_(
      'How MakeReady fits AIREA Stream 1',
      'MakeReady fits Stream 1 because it integrates GenAI into an existing educational workflow. It is not just a chatbot. It adds AI-supported explanation, revision, and reflection into a real DT submission platform.\nIt improves engagement, formative feedback, equity of support, practical learning, and teacher/technician efficiency.',
      'GenAI integration, existing workflow, formative feedback, human oversight',
      'Is the AI supporting learning rather than making final decisions?',
      'Use the Overview page to show the embedded workflow and responsible AI boundary.'
    );
  }
  if (sidekickQuestionIncludes_(q, ['is ai grading me', 'does ai grade', 'is the ai grading', 'ai grading'])) {
    return learningPathwayAnswer_(
      'AI is not grading you',
      'No. The AI coach does not grade you. It helps you understand concepts, check your thinking, and prepare better work. Teachers and technicians keep final judgement for learning, safety, review, approval, and production decisions.',
      'bounded coach, human judgement, formative feedback',
      'Am I using the coach for understanding rather than as a final decision-maker?',
      'Use the coach to understand one concept, then let the normal human review workflow continue.'
    );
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
  if (sidekickQuestionIncludes_(q, ['how should a technician explain returned fabrication files', 'technician explain returned files', 'explain this issue without approving or rejecting', 'what issue code should i attach', 'which issue code should i attach', 'send this back calmly', 'technician issue code'])) {
    return 'A technician note should name the machine-readable blocker, attach the closest issue code, and give one student-friendly next check. Keep the wording calm: explain the file issue without approving, rejecting, grading, or changing production status automatically. The technician keeps the final review and production decision.';
  }
  if (sidekickQuestionIncludes_(q, ['admin safeguards', 'role-based access', 'demo privacy', 'makeReady explain admin safeguards', 'school admin and competition judge', 'responsible ai safeguards'])) {
    return 'MakeReady should be explained as a demo-safe Google Workspace learning layer with role boundaries, auditability, and human oversight. Public screens use sample data, emails are masked where needed, and AI explains or coaches but does not grade, approve, reject, fabricate, or replace staff.';
  }

  if (sidekickQuestionIncludes_(q, ['is the ai making decisions', 'does ai make decisions', 'does the ai grade', 'does ai grade', 'is ai grading me', 'is ai grading', 'ai grading me', 'is the ai grading', 'is ai marking', 'is the ai marking', 'does ai approve production', 'does the ai approve production', 'does ai approve', 'does ai reject'])) {
    return 'No. The AI is not grading students or making fabrication decisions. It gives learning explanations and retry prompts so students understand the rule behind the work. Teachers and technicians keep final review, approval, rejection, grading, safety, and production decisions. This keeps the system as formative learning support, not automated assessment.';
  }
  if (sidekickQuestionIncludes_(q, ['what is cardquest ai', 'cardquest ai', 'what is makeready', 'what is make ready', 'makeready', 'make ready', 'learn before you submit', 'what is this system', 'what is dt learning studio', 'what is this project', 'turns fabrication submission', 'genai-supported learning and revision loop'])) {
    return 'MakeReady: Learn Before You Submit is a GenAI-supported IB Design Technology learning layer inside DT Learning Studio. It builds on the existing DT submission platform and turns short questions, pre-submit checks, returned issues, and reflections into guided learning moments. It does not approve, reject, grade, fabricate work, or replace teachers or technicians. The practical value is that students learn the concept behind a mistake before they submit or resubmit.';
  }
  if (sidekickQuestionIncludes_(q, ['how does the ai help', 'how is ai helping', 'what does the ai do', 'how does genai help'])) {
    return 'The AI helps by explaining misconceptions, linking issues to DT concepts, and suggesting one next check. It supports concept learning, revision prompts, support drafting, and reflection-to-next-step guidance. Humans still make all real workflow, approval, production, and grading decisions.';
  }
  if (sidekickQuestionIncludes_(q, ['is ai replacing teachers', 'does ai replace teachers', 'replace technicians', 'replacing technicians'])) {
    return 'No. The coach handles repeatable explanation and preparation support; teachers and technicians remain responsible for human judgement. It reduces repeated low-level clarification work without approving work, scheduling machines, or making final workshop decisions.';
  }
  if (sidekickQuestionIncludes_(q, ['how is this ethical', 'ethical ai', 'responsible ai', 'human oversight', 'what is human oversight'])) {
    return 'The system uses AI in a bounded way: explain, scaffold, draft, and suggest next learning steps. It works from visible workflow context such as issue codes, concept cards, progress signals, and reflections. Humans keep control of review, grading, approval, and production, which makes the integration practical and auditable.';
  }
  if (sidekickQuestionIncludes_(q, ['why stream 1', 'stream 1', 'not stream 2', 'airea stream 1', 'how does makeready fit airea stream 1', 'makeready fit airea', 'make ready fit airea'])) {
    return 'MakeReady fits AIREA Stream 1 because it embeds GenAI into a real educational workflow to improve learning and revision. The AI supports student understanding, confidence, and formative retry rather than acting as a standalone autonomous agent. The existing DT submission platform remains the school system of record.';
  }
  if (sidekickQuestionIncludes_(q, ['what happens when a student gets an answer wrong', 'student gets an answer wrong', 'wrong answer', 'misconception feedback', 'concept refresher', 'retry loop', 'why is this useful for dt learning', 'useful for dt learning', 'improve student learning'])) {
    return 'When a student gets an answer wrong, the system treats it as a learning moment, not a failure. The coach names the likely misconception, links it to one DT concept, shows a short refresher, then invites a retry. That matters in DT because file mistakes are usually concept mistakes: vector vs raster, kerf, line colour, manifold geometry, or support orientation.';
  }
  if (sidekickQuestionIncludes_(q, ['how is it different from a chatbot', 'different from chatbot', 'not a chatbot', 'standalone chatbot'])) {
    return 'It is different from a chatbot because the coach is embedded in real DT tasks: pre-submit checks, issue codes, concept cards, revision, and reflection. Students act on one visible workflow step rather than asking an open-ended bot to do everything. Humans keep workflow decisions, so AI stays as bounded learning support.';
  }
  if (sidekickQuestionIncludes_(q, ['what is the evidence of real use', 'evidence of real use', 'how many submissions', 'original dashboard support', 'nearly 500 submissions', 'more than 500 submissions', '500+ submissions', '500 submissions', 'existing dt dashboard', 'based on the existing dt dashboard', 'school dt dashboard', 'bit.ly/dtjobs', 'two days', 'google apps script'])) {
    return 'The original DT fabrication dashboard proved the workflow by supporting more than 500 laser cutting and 3D printing submissions within two months. It was first built quickly with Google Apps Script and Google Workspace tools, then MakeReady added a learning layer over that real workflow. It is not a disconnected chatbot demo.';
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
  if (sidekickQuestionIncludes_(q, ['what misconception should i reteach', 'which misconception should i reteach', 'what concept is causing most returns', 'which concept is causing most returns', 'what should i reteach first'])) {
    return 'Start with the misconception that blocks students from preparing files independently, not simply the newest submission. Check repeated issue families, open revision loops, and whether students can explain the DT term behind the fix. Use the Teacher learning pulse to pick one concept, then run a five-minute example that shows the wrong belief and the correct file logic.';
  }
  if (sidekickQuestionIncludes_(q, ['which students need help', 'support low confidence students', 'students who need help', 'how can i support low confidence students'])) {
    return 'Look for students with repeated revision loops, thin reflections, or no recent successful check after feedback. Treat the signal as a prompt for human support, not a grade. Nudge the student toward one small next action: open the concept card, retry the check, or bring one issue to a teacher conference.';
  }
  if (sidekickQuestionIncludes_(q, ['draft a 5-minute mini-lesson for cam foundations', 'plan mini-lesson', 'create mini lesson', '5-minute mini-lesson', 'mini lesson for cam'])) {
    return 'Use a simple five-minute structure: Engage for 1 minute with a flawed example, teach and model for 2 minutes by showing the machine/workflow rule, then check understanding for 2 minutes with one self-check question. For CAM foundations, target the misconception that a good-looking CAD file is automatically machine-ready. Keep it formative: the goal is better next-file judgement, not grading.';
  }
  if (sidekickQuestionIncludes_(q, ['write a supportive nudge', 'draft a calm teacher nudge', 'supportive nudge to a student', 'nudge a student'])) {
    return 'A useful teacher nudge names one issue, removes blame, and gives one next action. Example: "Your file is close. Please check CAM-01 first: can you explain which setting turns the drawing into machine instructions before you resubmit?" It should support revision, not sound like a grade or punishment.';
  }
  if (sidekickQuestionIncludes_(q, ['how should i interpret repeated issue codes', 'interpret repeated issue codes', 'repeated issue codes', 'use workshop feedback as ib dt teaching evidence'])) {
    return 'Repeated issue codes become IB DT teaching evidence when they reveal a shared misconception, not when they are treated as grades. Group them into CAD communication, CAM preparation, material logic, printability, or self-check habits, then run one targeted reteach and ask students to state one next file check.';
  }
  if (sidekickQuestionIncludes_(q, ['how can i use reflections without grading them', 'use reflections without grading', 'reflection evidence not grades', 'feedback wording for reflection', 'supportive feedback sentence', 'student reflection about kerf', 'student reflection about material fit'])) {
    return 'Use reflections as evidence of reasoning: can the student name the concept, explain the cause, and choose a next check? Do not score the reflection automatically. Give one supportive sentence and one next improvement step, while teacher judgement stays human.';
  }
  if (sidekickQuestionIncludes_(q, ['who makes final fabrication decisions', 'how should returned files be explained', 'how can issue tags help students learn', 'issue tags learning'])) {
    return 'AI does not approve, reject, schedule, or fabricate work. Final fabrication decisions stay with technicians and teachers. Issue tags help students because they connect a returned file to one fixable DT concept instead of a vague rejection. The coach can translate the issue into student-friendly language after the human decision is made.';
  }
  if (sidekickQuestionIncludes_(q, ['draft student-friendly feedback for open paths', 'draft student-friendly feedback for lc_open_paths', 'explain open paths without approving', 'open paths feedback'])) {
    return 'Open paths mean the laser may not see a complete shape to cut. A calm note could be: "Please close the path gap first, then re-export and check that the outline is one continuous vector loop." This explains the learning issue without approving, rejecting, or grading the work. The technician still makes the production decision.';
  }
  if (sidekickQuestionIncludes_(q, ['what issue code should i attach', 'which issue code should i attach', 'choose issue code', 'send this back calmly'])) {
    return 'Choose the issue code that names the machine-readable blocker most directly: laser path logic, text conversion, line colour, duplicate lines, material fit, mesh health, or support orientation. Add one short note with one next check. AI can help phrase the note, but the technician owns the review decision.';
  }
  if (sidekickQuestionIncludes_(q, ['what should i check before approving', 'before approving', 'technician approve check', 'check before approving'])) {
    return 'Before approving, check file type, scale, material, machine compatibility, issue tags, safety constraints, and required evidence. Confirm there is no unresolved blocking geometry issue. Approval remains a human technician decision; AI does not approve production.';
  }
  if (sidekickQuestionIncludes_(q, ['is personal data exposed', 'how does demo mode work', 'what permissions are needed', 'how does the system scale', 'operational risk remains'])) {
    return 'The public demo uses sample data and masks personal details where public context could expose identities. In production, role permissions, audit logs, Apps Script authorisation, and school account provisioning control access. Remaining rollout risks are data retention rules, staff access review, and governance around any stronger file-analysis features.';
  }
  if (sidekickQuestionIncludes_(q, ['how does google workspace support the system', 'google workspace support', 'sheets drive gmail apps script', 'why is this sustainable', 'how can this extend beyond ib dt'])) {
    return 'Google Workspace supports MakeReady with familiar school tools: Sheets for job data, Drive for files, Gmail for notifications, and Apps Script for the web app. That makes the system low-cost and sustainable. The same learning-loop pattern can extend beyond IB DT, as long as role access, privacy, and human oversight remain clear.';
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
 *          progress_json: string, reflection_json: string, locale: string }
 */
function AI_askSidekick(input, actor) {
  var promptId = 'ask_sidekick';
  var model    = 'claude-sonnet-4-6';
  var knownText = knownSidekickAnswer_(input && input.question);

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
