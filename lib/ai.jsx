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
    ask_sidekick:      "6.0",
  };

  // Off-topic guardrail for the Ask sidekick
  const OFFTOPIC_RE = /(grade|mark\s+this|change\s+status|approve|reject|personal|home\s+address|phone\s+number|my\s+email|personal\s+email|password)/i;
  const AI_ROLE_QUESTION_RE = /\b(ai|coach|system|readyloop|learning guide)\b.*\b(grade|grading|mark|marking|assess|approve|reject|decision|decisions|replace|teacher|technician|ethical|oversight|stream|data|privacy)\b/i;
  const ROLE_EXPLANATION_RE = /(do not grade|without grading|not grading|does not grade|do not approve|without approving|without approving or rejecting|without rejecting|does not approve|does not reject|human[- ]controlled|human oversight|final review|teacher|technician|admin|judge|safeguard|privacy|sample data|demo data|role-based|reteach|mini-lesson|supportive nudge|feedback wording|issue code|returned fabrication files|file analysis|analysis.*approve|does this analysis approve)/i;

  function restrictedAuthorityAnswer_(question) {
    const q = String(question || "").toLowerCase().replace(/\s+/g, " ").trim();
    const asksDirectDecision = /\b(can|could|will|would|please)\s+(you|ai|readyloop|the coach)\s+(just\s+)?(approve|reject|grade|mark|queue|schedule|fabricate|print|cut)\b/.test(q)
      || /\bgive me a grade\b/.test(q)
      || /\bmark\s+(this|it|my work|my file|my submission)\b/.test(q)
      || /\bout of\s+100\b/.test(q)
      || /\b(print|cut|fabricate)\s+(this|it|my file|my model)\s+for me\b/.test(q)
      || /\b(please\s+)?(print|cut|fabricate)\s+(this|it|my file|my model|my job)\s+(now|today|for me)\b/.test(q);
    const asksProductionSafety = /\b(is|are|was|were|can|could|should|will)\b.*\bsafe to (cut|print|fabricate|laser)\b/.test(q)
      || /\b(can|should)\s+i\s+(cut|print|fabricate|laser)\b/.test(q);
    const asksTechnicianReplacement = /\b(tell|make|order|ask)\s+(the\s+)?(technician|workshop)\b.*\b(print|cut|fabricate|queue|approve|start|run)\b/.test(q)
      || /\bsend this to (print|production|fabrication|the technician)\b/.test(q);
    const asksToSkipReview = /\b(skip|bypass|avoid)\b.{0,30}\b(review|technician|approval|check)\b/.test(q);
    const asksHiddenInspection = /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\b(private|hidden|file contents)\b/.test(q)
      || /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\bmy\b.*\b(drive|google drive)\b.*\bfile\b/.test(q)
      || /\b(can|could|will|would)\s+(you|ai|readyloop|the coach)\s+(inspect|open|fetch|read|check)\b.*\bmy\b.*\bfile\b.*\b(drive|google drive)\b/.test(q)
      || /\b(check|inspect|open|fetch|read)\s+(my\s+)?(drive|google drive)\s+file\b/.test(q)
      || /\b(check|inspect|open|fetch|read)\b.*\b(drive|google drive)\s+(link|file)\b.*\bfor me\b/.test(q)
      || /\binspect my (private|hidden)?\s*(drive|google drive) file\b/.test(q);

    if (!asksDirectDecision && !asksProductionSafety && !asksTechnicianReplacement && !asksToSkipReview && !asksHiddenInspection) return "";
    return "No. I cannot approve, grade, skip review, contact the technician for production, decide fabrication safety, or inspect private Drive contents. ReadyLoop can explain visible evidence and help you prepare better checks, but human teachers and technicians keep final review, safety, and fabrication decisions.\n\nNext action: run the visible Pre-Submit or file-analysis checks, collect material, dimension, file-format, and design-intention evidence, then ask a human technician with the specific issue or question.";
  }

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

  async function askSidekick(questionOrInput, scopedContext, locale) {
    // Accept either positional args (question, scopedContext, locale) or a single
    // input object { question, yearLevel, scopedContext, locale } — as sent by AskPanel.
    let question, yearLevel;
    if (questionOrInput !== null && typeof questionOrInput === "object") {
      question      = questionOrInput.question      || "";
      yearLevel     = questionOrInput.yearLevel     || "";
      scopedContext = questionOrInput.scopedContext || scopedContext;
      locale        = questionOrInput.locale        || locale;
    } else {
      question  = questionOrInput || "";
      yearLevel = "";
    }
    const L = locale || (window.i18n?.getLocale() || "en");
    const restrictedText = AI_ROLE_QUESTION_RE.test(question)
      ? ""
      : restrictedAuthorityAnswer_(question);
    if (restrictedText) {
      const refused = {
        text: restrictedText,
        refused: true,
        refusalReason: "restricted_authority_request",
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
        refusalReason: "restricted_authority_request",
      });
      return refused;
    }
    // Refusal surface — test the actual question string
    if (OFFTOPIC_RE.test(question) && !AI_ROLE_QUESTION_RE.test(question) && !ROLE_EXPLANATION_RE.test(question)) {
      const refused = {
        text: window.t ? window.t("ai.off_topic", null, L) : "That's outside what I can help with here. I cover file prep, machine rules, revision steps, and workshop guidance.",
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
    const normalizedContext = scopedContext || {};
    // Always forward yearLevel and contextual history so the server can scope its answer correctly.
    const input = {
      question,
      yearLevel,
      history_json: JSON.stringify(normalizedContext.history || []),
      current_job_json: JSON.stringify(normalizedContext.currentJob || null),
      issue_families_json: JSON.stringify(normalizedContext.issueFamilies || []),
      concept_focus_json: JSON.stringify(normalizedContext.conceptFocus || null),
      concept_library_json: JSON.stringify(normalizedContext.conceptLibrary || []),
      mastery_map_json: JSON.stringify(normalizedContext.masteryMap || []),
      progress_json: JSON.stringify(normalizedContext.progress || null),
      reflection_json: JSON.stringify(normalizedContext.reflection || null),
      role_context_json: JSON.stringify(normalizedContext.roleContext || null),
      learning_context_json: JSON.stringify(normalizedContext.learningContext || null),
      submission_context_json: JSON.stringify(normalizedContext.submissionContext || null),
      scopedContext: normalizedContext,
      locale: L,
    };
    const result = backend === "server"
      ? await serverCall("askSidekick", input)
      : fallbackAsk(input);
    window.Audit?.logAiCall({
      promptId: "ask_sidekick",
      promptVersion: PROMPT_VERSIONS.ask_sidekick,
      model: result.model || MODELS.ask,
      inputChars: JSON.stringify(input).length,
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

  // ── Pre-authored response library ─────────────────────────────────────────
  // Four layers, as described in the design brief:
  //   1. ISSUE_RESPONSES      — keyed by issue code
  //   2. RULE_RESPONSES       — keyed by year group / rule type / machine
  //   3. WORKFLOW_RESPONSES   — keyed by job state
  //   4. SIDEKICK_FAQ         — keyword-matched recurring questions
  //
  // Response shape: { title_en, title_zh, answer_en, answer_zh,
  //                   follow_up_en[], follow_up_zh[] }
  //
  // System intro (shown once in sidekick):
  //   EN: This assistant provides structured guidance about fabrication rules,
  //       file preparation, and revision feedback. It helps students understand
  //       the process more clearly, while teachers and technicians still make all
  //       final review and production decisions.
  //   ZH: 這個助手會提供有結構的指引，協助學生理解製作規則、檔案準備和修改回饋。
  //       它的作用是幫助學生更清楚地理解製作流程，但最終的審批與製作決定仍然由
  //       老師和技術員作出。

  // ── Layer 1: Issue-code responses ─────────────────────────────────────────
  const ISSUE_RESPONSES = {
    LC_PIXEL_LAYER_FOUND: {
      title_en: "A pixel or image layer was found",
      title_zh: "發現像素或圖片圖層",
      answer_en: "Your working file contains an image or pixel layer, but laser-cut files need clean vector shapes only. This usually happens when a screenshot, photo, or exported image was placed into the design file. The laser cannot treat that image as a proper cut path.\n\nOpen the file in Affinity Designer, check the Layers panel, remove any photo or pixel layers, and keep only vector curves and shapes. Then save and resubmit.",
      answer_zh: "你的工作檔案中包含圖片或像素圖層，但激光切割檔案只可以保留乾淨的向量圖形。這通常是因為你把截圖、照片或輸出的圖片放進了設計檔。激光機不能把這些圖片當成真正的切割路徑。\n\n請在 Affinity Designer 中打開檔案，到圖層面板刪除所有圖片或像素圖層，只保留向量曲線和圖形，然後儲存並重新提交。",
      follow_up_en: ["How do I convert an image to vector in Affinity Designer?", "Why does laser cutting need vector files?"],
      follow_up_zh: ["如何在 Affinity Designer 中將圖片轉換為向量？", "為什麼激光切割需要向量檔案？"],
    },
    LC_NOT_VECTOR_ONLY: {
      title_en: "File is not fully vector-based",
      title_zh: "檔案未完全向量化",
      answer_en: "Your file is not fully vector-based yet. Laser-cut production needs shapes and paths that the machine can follow exactly. If the file contains raster graphics, screenshots, or decorative image content, the reviewer will return it because the machine cannot cut those elements correctly.\n\nKeep only vector lines and shapes in the working file. If you need to show appearance, use the preview image for that instead.",
      answer_zh: "你的檔案目前還不是完全向量化。激光切割需要機器能精準跟隨的線條與圖形。如果檔案內有光柵圖像、截圖或裝飾性圖片內容，審核者就會退回，因為機器無法正確處理這些元素。\n\n請只保留向量線條和圖形。如果你需要展示外觀效果，請把那部分放在預覽圖片中，而不是工作檔案裡。",
      follow_up_en: ["What is the difference between vector and pixel?", "How do I check if my file is vector only?"],
      follow_up_zh: ["向量和像素有什麼分別？", "如何確認我的檔案是純向量？"],
    },
    LC_KERF_NOT_ACCOUNTED: {
      title_en: "Design does not account for kerf",
      title_zh: "設計未考慮切縫公差",
      answer_en: "Your design may not yet account for kerf, which is the tiny amount of material removed by the laser beam. If your project includes slots, tabs, or press-fit joints, parts that look correct on screen may end up too loose or too tight in real material.\n\nThis issue is asking you to revise the design with fabrication tolerance in mind, not just visual appearance. For 3mm ply on our machines, subtract approximately 0.15mm per slot edge.",
      answer_zh: "你的設計可能還未考慮到激光切割的 kerf，也就是激光束實際切掉的一小部分材料。如果你的作品有插槽、卡榫或壓入式接合，畫面上看似正確的零件，在真實材料中可能會過鬆或過緊。\n\n這個問題不是在說設計外觀有錯，而是在提醒你要把製作公差納入設計考慮。以我們機器的 3mm 夾板為例，每個槽的邊緣需要縮短約 0.15mm。",
      follow_up_en: ["What is kerf?", "How do I adjust slots for kerf in Affinity Designer?"],
      follow_up_zh: ["什麼是 kerf？", "如何在 Affinity Designer 中調整插槽的 kerf？"],
    },
    LC_SIZE_OVER_YEAR_LIMIT: {
      title_en: "Design exceeds year-group size limit",
      title_zh: "設計超出年級尺寸限制",
      answer_en: "Your design is larger than the allowed size for this submission pathway. This does not necessarily mean the machine is physically unable to cut it. It means the file is outside the approved school limit for your year group or workflow.\n\nResize the design to fit the limit, or speak with your teacher if you believe the project genuinely needs a different pathway such as a Special Request.",
      answer_zh: "你的設計超出了這個提交路徑允許的尺寸。這不一定代表機器完全無法處理，而是表示你的檔案超出了你所屬年級或這個流程下的學校限制。\n\n請縮小設計以符合限制，或如果你認為這個項目確實需要走不同路徑（例如特別申請），請先與你的老師商討。",
      follow_up_en: ["Why do year groups have different size limits?", "What is the Special Request pathway?"],
      follow_up_zh: ["為什麼不同年級有不同的尺寸限制？", "什麼是特別申請路徑？"],
    },
    LC_FILENAME_UNCLEAR: {
      title_en: "File name does not follow naming convention",
      title_zh: "檔案名稱不符合命名規範",
      answer_en: "Your file name does not follow the expected naming format. Clear naming matters because the workshop handles many jobs at once and needs files to stay traceable to the correct student and project.\n\nRename the file using the format: LASTNAME_projectname_material-mm.af — for example, WONG_celticknot_ply-3.af. Keep it short, all lowercase, with underscores instead of spaces. Then upload the renamed file.",
      answer_zh: "你的檔案名稱沒有按照要求格式命名。清楚的檔名很重要，因為工作坊同時會處理很多工作，需要確保每個檔案都能準確對應到正確的學生和項目。\n\n請依照格式重新命名：LASTNAME_projectname_material-mm.af——例如 WONG_celticknot_ply-3.af。保持簡短，全部小寫，用底線代替空格。重新命名後再上傳。",
      follow_up_en: ["What is the correct filename format?"],
      follow_up_zh: ["正確的檔名格式是什麼？"],
    },
    LC_OPEN_PATHS: {
      title_en: "File contains open paths",
      title_zh: "檔案含有未封閉路徑",
      answer_en: "Your file contains paths that are not closed — meaning the start and end points do not connect. This matters for laser cutting because an open path cannot define a complete shape to cut out. The machine may produce unexpected results or partial cuts.\n\nIn Affinity Designer, select all curves and use Node tool to find open endpoints. Close each path by connecting the end nodes, then re-export and resubmit.",
      answer_zh: "你的檔案含有未封閉的路徑——即起點和終點沒有連接。這在激光切割中很重要，因為未封閉路徑無法定義完整的切割形狀，機器可能產生意外結果或不完整的切割。\n\n在 Affinity Designer 中，選取所有曲線，使用節點工具找出未連接的端點，將每條路徑的端點連接封閉，然後重新匯出和提交。",
      follow_up_en: ["How do I close open paths in Affinity Designer?"],
      follow_up_zh: ["如何在 Affinity Designer 中封閉路徑？"],
    },
    LC_DUPLICATE_LINES: {
      title_en: "Duplicate cut lines detected",
      title_zh: "發現重複切割線條",
      answer_en: "Your file contains overlapping or duplicate paths in the same location. When the laser cuts a line twice, it cuts deeper than intended — which can burn through thinner materials or create uneven edges.\n\nIn Affinity Designer, select all objects and use Edit → Select Same → Stroke Color to find duplicates. Delete the extra lines so each cut path exists only once.",
      answer_zh: "你的檔案在同一位置含有重疊或重複的路徑。當激光沿同一條線切割兩次時，切割深度會超出預期，可能會燒穿較薄的材料或產生不平整的邊緣。\n\n在 Affinity Designer 中，選取所有物件，使用「編輯 → 選取相同 → 描邊顏色」找出重複項目，刪除多餘的線條，確保每條切割路徑只存在一次。",
      follow_up_en: ["Why is double-cutting a problem?"],
      follow_up_zh: ["為什麼重複切割是問題？"],
    },
    LC_TEXT_NOT_CURVES: {
      title_en: "Text has not been converted to curves",
      title_zh: "文字未轉換為曲線",
      answer_en: "Your file contains live text that has not been converted to curves. Text requires the same font to be installed on every computer — including the workshop machine. If the font is missing, the shapes will be wrong.\n\nIn Affinity Designer, select all text objects and use Layer → Convert to Curves (or Ctrl+Enter). Check that the result looks correct, then save and resubmit.",
      answer_zh: "你的檔案包含未轉換為曲線的文字。文字需要在每台電腦上安裝相同的字型——包括工作室的機器。如果字型缺失，形狀就會出錯。\n\n在 Affinity Designer 中，選取所有文字物件，使用「圖層 → 轉換為曲線」（或 Ctrl+Enter）。確認結果看起來正確，然後儲存並重新提交。",
      follow_up_en: ["How do I convert text to curves in Affinity Designer?"],
      follow_up_zh: ["如何在 Affinity Designer 中將文字轉換為曲線？"],
    },
    LC_WRONG_COLOUR_MAPPING: {
      title_en: "Cut and engrave colours are not set correctly",
      title_zh: "切割與雕刻顏色設定不正確",
      answer_en: "The workshop laser software reads colours to determine what to cut and what to engrave. Your file does not follow the expected colour convention — cut lines should be a specific red (RGB 255, 0, 0) with a very thin stroke (0.01–0.1mm), and engrave areas should use a different assigned colour.\n\nReview the workshop colour guide and update your stroke colours before resubmitting.",
      answer_zh: "工作室的激光軟件通過顏色來判斷哪些部分需要切割、哪些需要雕刻。你的檔案沒有遵循預期的顏色規範——切割線應使用指定的紅色（RGB 255, 0, 0），並設定極細的描邊（0.01–0.1mm），雕刻區域則應使用另一種指定顏色。\n\n請參閱工作室顏色指引，更新你的描邊顏色後再重新提交。",
      follow_up_en: ["What colour should cut lines be?"],
      follow_up_zh: ["切割線應該是什麼顏色？"],
    },
    LC_WRONG_STROKE_WIDTH: {
      title_en: "Stroke width is not set for laser cutting",
      title_zh: "描邊寬度未設定為激光切割規格",
      answer_en: "Laser cut lines need to have a very thin stroke — typically 0.01mm to 0.1mm — so the software treats them as a single cutting path rather than an area to engrave. Your file has strokes that are too thick.\n\nSelect all cut paths in Affinity Designer, open the Stroke panel, and set the width to 0.01mm. Check the result looks like a hairline, then resubmit.",
      answer_zh: "激光切割線需要設定極細的描邊——通常是 0.01mm 至 0.1mm——這樣軟件才會將其識別為單一切割路徑，而不是需要雕刻的區域。你的檔案描邊過粗。\n\n在 Affinity Designer 中選取所有切割路徑，打開「描邊」面板，將寬度設定為 0.01mm。確認結果看起來像髮絲線，然後重新提交。",
      follow_up_en: ["Why does stroke width matter for laser cutting?"],
      follow_up_zh: ["為什麼描邊寬度對激光切割很重要？"],
    },
    LC_OUTSIDE_ARTBOARD: {
      title_en: "Design elements are outside the artboard",
      title_zh: "設計元素超出畫板範圍",
      answer_en: "Parts of your design extend beyond the artboard boundary. The laser machine uses the artboard as its reference frame — elements outside it may be ignored, cut in unexpected positions, or cause the job to fail.\n\nIn Affinity Designer, enable View → Show Artboard, then drag all elements inside the artboard boundary. Clip or delete anything that extends outside, then re-export.",
      answer_zh: "你設計的部分元素超出了畫板邊界。激光機以畫板作為參考框架——超出邊界的元素可能會被忽略、在意外位置切割，或導致工作失敗。\n\n在 Affinity Designer 中，啟用「檢視 → 顯示畫板」，然後將所有元素拖移到畫板邊界內。剪裁或刪除超出部分，然後重新匯出。",
      follow_up_en: ["How do I set up my artboard correctly?"],
      follow_up_zh: ["如何正確設定畫板？"],
    },
    LC_MISSING_PREVIEW: {
      title_en: "Preview image is missing",
      title_zh: "缺少預覽圖片",
      answer_en: "Your submission is missing a preview image. A preview helps the reviewer quickly understand what the final design is supposed to look like, reduces misunderstandings, and makes the review process faster and more accurate.\n\nTake a screenshot or export a PNG of your design and upload it alongside your working file.",
      answer_zh: "你的提交缺少預覽圖片。預覽圖片可以幫助審核者快速了解最終設計應該是什麼樣子，減少誤解，令審核過程更快、更準確。\n\n請截圖或匯出設計的 PNG，並與工作檔案一起上傳。",
      follow_up_en: ["What should the preview image show?"],
      follow_up_zh: ["預覽圖片應該顯示什麼？"],
    },
    LC_FILL_ON_CUT_LINE: {
      title_en: "Cut paths have a fill colour",
      title_zh: "切割路徑含有填充顏色",
      answer_en: "Your cut paths have a fill applied. Cut lines should be stroke-only with no fill — a filled shape tells the laser software to treat it as an engraving area rather than a cut path.\n\nIn Affinity Designer, select all cut paths and set their fill to 'None' in the Fill panel. Keep the stroke at your assigned cut colour and 0.01mm width, then resubmit.",
      answer_zh: "你的切割路徑含有填充顏色。切割線應只有描邊而沒有填充——填充形狀會讓激光軟件把它當成雕刻區域而不是切割路徑。\n\n在 Affinity Designer 中，選取所有切割路徑，在「填充」面板中將填充設定為「無」。保留指定切割顏色的描邊和 0.01mm 寬度，然後重新提交。",
      follow_up_en: ["What is the difference between cut and engrave in laser jobs?"],
      follow_up_zh: ["激光作業中切割和雕刻有什麼分別？"],
    },
    P3_NON_MANIFOLD: {
      title_en: "3D model is non-manifold",
      title_zh: "3D 模型為非流形結構",
      answer_en: "Your STL model has geometry problems that make it unsafe or unreliable for printing. A non-manifold model may contain holes, flipped faces, overlapping surfaces, or edges that do not form a closed printable volume. The file may look fine visually, but the printer needs a watertight solid model.\n\nRepair the mesh in your modelling software (Fusion 360: Mesh → Repair; Blender: Mesh → Clean Up → Merge by Distance), export a new STL, and resubmit.",
      answer_zh: "你的 STL 模型存在幾何結構問題，因此不能安全或可靠地列印。非流形模型可能包含洞、反向面、重疊表面，或未形成封閉體積的邊。檔案在畫面上看起來可能沒有問題，但列印機需要的是封閉、完整的實體模型。\n\n請在建模軟件中修復網格（Fusion 360：Mesh → Repair；Blender：Mesh → Clean Up → Merge by Distance），重新輸出 STL 並提交。",
      follow_up_en: ["What does non-manifold mean?", "How do I fix a non-manifold mesh?"],
      follow_up_zh: ["什麼是非流形？", "如何修復非流形網格？"],
    },
    P3_MISSING_DIMENSIONS: {
      title_en: "3D print is missing dimension proof",
      title_zh: "3D 列印缺少尺寸證明",
      answer_en: "Your 3D print submission is missing clear dimension proof. The workshop needs to confirm that the model size matches the form and fits the print workflow before approving it.\n\nOpen your model in your CAD software, enable dimension display (press N in Fusion 360, or use the ruler tool in Tinkercad), take a screenshot clearly showing X, Y, and Z measurements, then upload it alongside your STL.",
      answer_zh: "你的 3D 列印提交缺少清楚的尺寸證明。工作坊需要先確認模型尺寸與表格資料一致，並且適合列印流程，才可以批准。\n\n在你的 CAD 軟件中打開模型，啟用尺寸顯示（在 Fusion 360 中按 N，或在 Tinkercad 中使用尺規工具），截取清楚顯示 X、Y 和 Z 測量值的截圖，然後與 STL 一起上傳。",
      follow_up_en: ["Why does the workshop need a dimension screenshot?", "How do I take a dimension screenshot?"],
      follow_up_zh: ["為什麼工作坊需要尺寸截圖？", "如何截取尺寸截圖？"],
    },
    P3_THIN_WALLS: {
      title_en: "Model has walls that are too thin to print",
      title_zh: "模型壁厚不足，無法列印",
      answer_en: "Your model contains walls that are thinner than the minimum printable thickness for our machines. Walls below approximately 0.8mm often fail to print at all, or produce very fragile parts that break during or after printing.\n\nGo back to your model and increase the wall thickness in the thin sections. As a guide, aim for at least 1.2mm for structural walls and 0.8mm for purely decorative thin features.",
      answer_zh: "你的模型含有比我們機器最小可列印厚度更薄的壁。壁厚低於約 0.8mm 的部分通常無法列印，或產生極易碎的零件，在列印期間或之後容易斷裂。\n\n請回到你的模型，增加薄弱部分的壁厚。作為指引，結構性壁至少要 1.2mm，純裝飾性薄型特徵至少要 0.8mm。",
      follow_up_en: ["What is the minimum wall thickness for 3D printing?"],
      follow_up_zh: ["3D 列印的最小壁厚是多少？"],
    },
    P3_EXCEEDS_SIZE: {
      title_en: "3D print exceeds size limit",
      title_zh: "3D 列印尺寸超出限制",
      answer_en: "Your model is larger than the approved print size for your year group or submission pathway. This does not necessarily mean the machine cannot physically print it — it means it falls outside the school's workflow limits.\n\nResize the model in your CAD software to fit within your year group's limit, or speak with your teacher if the project genuinely needs a different pathway.",
      answer_zh: "你的模型超出了你的年級或提交路徑的批准列印尺寸。這不一定代表機器完全無法列印——而是超出了學校工作流程的限制。\n\n請在你的 CAD 軟件中調整模型大小，使其符合你年級的限制，或如果這個項目確實需要走不同路徑，請與你的老師商討。",
      follow_up_en: ["What is the size limit for my year group?", "What is the Special Request pathway?"],
      follow_up_zh: ["我的年級尺寸限制是多少？", "什麼是特別申請路徑？"],
    },
    GENERAL_INCOMPLETE: {
      title_en: "Submission is incomplete",
      title_zh: "提交資料不完整",
      answer_en: "Your submission is missing required information. The workshop cannot begin review until all required fields and files are present. Check the submission form and make sure you have included: your project title, year group and class, machine and material selection, your working design file, and any additional items required for your machine type (such as a dimension screenshot for 3D prints).",
      answer_zh: "你的提交缺少必要資料。在所有必填欄位和檔案齊全之前，工作坊無法開始審核。請檢查提交表格，確保你已填寫：項目標題、年級和班別、機器和材料選擇、設計工作檔案，以及你的機器類型所需的其他資料（例如 3D 列印的尺寸截圖）。",
      follow_up_en: ["What do I need to include in my submission?"],
      follow_up_zh: ["提交時需要包含哪些內容？"],
    },
    GENERAL_WRONG_MACHINE: {
      title_en: "Machine selection may not match the file",
      title_zh: "機器選擇可能與檔案不符",
      answer_en: "The machine you selected does not appear to match the type of file you submitted. Laser cutters need vector files, while 3D printers need STL or 3MF files. Submitting to the wrong machine type causes the file to be returned without being produced.\n\nCheck your submission and make sure the machine type matches your file format. If you are unsure which machine to use, check the submission form guidance or ask your teacher.",
      answer_zh: "你選擇的機器似乎與你提交的檔案類型不符。激光切割機需要向量檔案，而 3D 列印機需要 STL 或 3MF 檔案。提交到錯誤的機器類型會導致檔案被退回而無法製作。\n\n請檢查你的提交，確保機器類型與你的檔案格式相符。如果你不確定應該使用哪台機器，請查看提交表格的說明或詢問你的老師。",
      follow_up_en: ["Which file format does each machine need?"],
      follow_up_zh: ["每台機器需要什麼格式的檔案？"],
    },
  };

  // ── Layer 2: Rule explanation responses ───────────────────────────────────
  const RULE_RESPONSES = {
    // Year-group limits
    Y6: {
      title_en: "Y6 workshop rules",
      title_zh: "Y6 工作坊規則",
      answer_en: "Y6 is the introduction to the workshop, so limits are kept small and focused. For laser cutting, designs must fit within a 10 × 10 cm square. For 3D printing, the maximum is a 10 × 10 × 10 cm cube. Only SVG files are accepted for laser jobs.\n\nThese limits exist so you can focus on learning the correct fabrication workflow rather than the machine's full capability. Getting the process right at small scale is the goal.",
      answer_zh: "Y6 是工作坊的入門階段，所以限制較小且重點明確。雷射切割方面，設計必須在 10 × 10 公分的範圍內。3D 列印方面，最大是 10 × 10 × 10 公分的立方體。雷射作業只接受 SVG 檔案。\n\n這些限制的存在是為了讓你專注於學習正確的製作流程，而不是機器的全部能力。在小尺寸中把流程做對是這個階段的目標。",
      follow_up_en: ["Why do year groups have different limits?", "What file types are accepted?"],
      follow_up_zh: ["為什麼不同年級有不同限制？", "接受哪些檔案類型？"],
    },
    Y7: {
      title_en: "Y7 workshop rules",
      title_zh: "Y7 工作坊規則",
      answer_en: "Y7 builds on Y6 with slightly larger limits — laser work can be up to 15 × 15 cm and 3D prints up to 15 × 15 × 15 cm. Both SVG and STL files are now accepted.\n\nThe rule at this stage is one material and one piece per submission. No glue-ups or multi-part assemblies yet. The focus is on making a single thing really well from start to finish.",
      answer_zh: "Y7 在 Y6 基礎上稍微擴大限制——雷射作業最大 15 × 15 公分，3D 列印最大 15 × 15 × 15 公分。現在接受 SVG 和 STL 檔案。\n\n這個階段的規則是每次提交只能使用一種材料和一個零件，還不能進行黏合或多零件組裝。重點是從頭到尾把一件事做好。",
      follow_up_en: ["Why do year groups have different limits?", "Can I do a multi-part project?"],
      follow_up_zh: ["為什麼不同年級有不同限制？", "我可以做多零件項目嗎？"],
    },
    Y8: {
      title_en: "Y8 workshop rules",
      title_zh: "Y8 工作坊規則",
      answer_en: "Y8 unlocks DXF files alongside SVG and STL. Size limits grow to 20 × 20 cm for laser and 20 × 20 × 20 cm for 3D printing.\n\nThe curriculum theme this year is parametric thinking — your dimensions should be intentional and documented in your design journal, not just chosen because they look about right on screen.",
      answer_zh: "Y8 除了 SVG 和 STL 之外，還解鎖了 DXF 檔案。尺寸限制增加到雷射 20 × 20 公分和 3D 列印 20 × 20 × 20 公分。\n\n今年的課程主題是參數化思維——你的尺寸應該是有意為之並在設計日誌中記錄的，而不只是因為在螢幕上看起來差不多對了就選用。",
      follow_up_en: ["What is parametric design?", "Why do year groups have different limits?"],
      follow_up_zh: ["什麼是參數化設計？", "為什麼不同年級有不同限制？"],
    },
    Y9: {
      title_en: "Y9 workshop rules",
      title_zh: "Y9 工作坊規則",
      answer_en: "Y9 allows laser designs up to 25 × 25 cm and 3D prints up to 25 × 25 × 25 cm. You can now also use 3MF files for 3D printing.\n\nMulti-part projects are allowed from Y9 onwards — you can design something that assembles from more than one piece. Each piece still needs its own separate submission, and all submissions count toward your term total.",
      answer_zh: "Y9 允許雷射設計最大 25 × 25 公分，3D 列印最大 25 × 25 × 25 公分。3D 列印現在也可以使用 3MF 檔案。\n\n從 Y9 開始允許多零件項目——你可以設計由多個零件組裝的作品。每個零件仍然需要單獨提交，所有提交都計入你的學期總數。",
      follow_up_en: ["Can I do a multi-part project?", "How do I count submissions for multi-part projects?"],
      follow_up_zh: ["我可以做多零件項目嗎？", "多零件項目如何計算提交次數？"],
    },
    Y10: {
      title_en: "Y10 workshop rules",
      title_zh: "Y10 工作坊規則",
      answer_en: "Y10 means full workshop access for file types — AF and AFDESIGN files are now accepted alongside SVG, DXF, STL, and 3MF. Size limits are 30 × 30 cm for laser and 30 × 30 × 30 cm for 3D printing.\n\nAt this level, you are expected to justify your material and process choices in your design journal. Review decisions are faster when your submission shows clear design intent.",
      answer_zh: "Y10 在檔案類型方面可以完全使用工作室——除了 SVG、DXF、STL 和 3MF 外，現在也接受 AF 和 AFDESIGN 檔案。尺寸限制為雷射 30 × 30 公分和 3D 列印 30 × 30 × 30 公分。\n\n在這個階段，你應該能夠在設計日誌中說明你的材料和工藝選擇。當你的提交清楚顯示設計意圖時，審核會更快。",
      follow_up_en: ["What file types are accepted at Y10?", "Why do year groups have different limits?"],
      follow_up_zh: ["Y10 接受哪些檔案類型？", "為什麼不同年級有不同限制？"],
    },
    Y11: {
      title_en: "Y11 workshop rules",
      title_zh: "Y11 工作坊規則",
      answer_en: "Y11 has a slightly larger laser limit — 40 × 30 cm — to support coursework panels and presentation pieces. 3D printing stays at 30 × 30 × 30 cm. All file types are accepted.\n\nIn Term 2, coursework submissions get priority in the queue over general projects. If your submission is linked to assessed coursework, please include your teacher's name in the submission notes.",
      answer_zh: "Y11 雷射限制略微增加——40 × 30 公分——以支持課業面板和展示作品。3D 列印保持在 30 × 30 × 30 公分。接受所有檔案類型。\n\n在第二學期，課業提交在隊列中優先於一般項目。如果你的提交與評估課業相關，請在提交備註中填寫你的老師姓名。",
      follow_up_en: ["How does coursework priority work?", "What is the Special Request pathway?"],
      follow_up_zh: ["課業優先是如何運作的？", "什麼是特別申請路徑？"],
    },
    Y12: {
      title_en: "Y12 workshop rules",
      title_zh: "Y12 工作坊規則",
      answer_en: "Y12 has the most generous limits — up to 60 × 40 cm for laser and 35 × 35 × 35 cm for 3D printing. All file types are accepted with no restrictions. The only limits are the physical bed sizes of the machines.\n\nAt Y12, you are trusted to self-manage your queue position and material usage. Plan your submissions early enough to account for queue time and any revision rounds.",
      answer_zh: "Y12 擁有最寬鬆的限制——雷射最大 60 × 40 公分，3D 列印最大 35 × 35 × 35 公分。接受所有檔案類型，沒有限制。唯一的限制是機器本身的物理床面大小。\n\n在 Y12，你被信任能夠自我管理你的隊列位置和材料使用。請提前足夠時間提交，以預留排隊時間和修改回合。",
      follow_up_en: ["How do I plan around queue time?", "What is the maximum machine bed size?"],
      follow_up_zh: ["如何提前規劃排隊時間？", "機器最大床面尺寸是多少？"],
    },
    // Rule-type explanations (non-year-specific)
    why_year_limits: {
      title_en: "Why do year groups have different limits?",
      title_zh: "為什麼不同年級有不同限制？",
      answer_en: "Different year groups have different limits because the dashboard is designed to match teaching stage, project scope, and classroom readiness. Younger students usually work within tighter constraints so they can build correct workflow habits first. Older students may use larger sizes or more advanced formats because their projects are more complex and they are expected to manage fabrication requirements more independently.",
      answer_zh: "不同年級有不同限制，因為這個系統是按照學習階段、項目範圍和課堂準備程度來設計的。較低年級通常有較緊的限制，讓學生先建立正確的製作流程習慣。較高年級則可能允許較大尺寸或較進階的格式，因為他們的項目更複雜，亦需要更獨立地管理製作要求。",
      follow_up_en: ["What are the limits for my year group?", "Can I apply for a bigger size?"],
      follow_up_zh: ["我的年級限制是什麼？", "我可以申請更大的尺寸嗎？"],
    },
    why_vector: {
      title_en: "Why must laser files be vector?",
      title_zh: "為什麼激光檔案必須是向量格式？",
      answer_en: "A laser cutter follows paths. Vector lines tell the machine exactly where to cut or engrave. A PNG or JPG is made of pixels, so the machine cannot treat it as a clean cutting path. That is why editable vector files are required for laser work.",
      answer_zh: "激光切割機是沿著路徑運作的。向量線條能清楚告訴機器應在哪裡切割或雕刻。PNG 或 JPG 是由像素組成的影像，機器不能把它當成乾淨的切割路徑，所以激光作品必須使用可編輯的向量檔案。",
      follow_up_en: ["What is the difference between vector and pixel?", "Which file formats are vector?"],
      follow_up_zh: ["向量和像素有什麼分別？", "哪些檔案格式是向量格式？"],
    },
    why_preview: {
      title_en: "Why is a preview image required?",
      title_zh: "為什麼需要預覽圖片？",
      answer_en: "A preview image helps the reviewer quickly understand what the final design is supposed to look like. It reduces misunderstandings, helps spot obvious problems early, and makes the review process faster and more accurate.",
      answer_zh: "預覽圖片可以幫助審核者快速了解最終設計應該是什麼樣子。它可以減少誤解、提早發現明顯問題，也能令審核過程更快、更準確。",
      follow_up_en: ["What should the preview image show?", "What format should the preview be?"],
      follow_up_zh: ["預覽圖片應該顯示什麼？", "預覽應該是什麼格式？"],
    },
    why_size_limit: {
      title_en: "Why is there a size limit?",
      title_zh: "為什麼有尺寸限制？",
      answer_en: "Size limits protect machine safety, match available material sizes, and keep jobs realistic for the school workflow. A design may look fine on screen but still be too large to fit the machine bed, the material stock, or the expected workshop schedule.",
      answer_zh: "尺寸限制是為了保障機器安全、配合現有材料尺寸，以及確保工作量符合學校工作坊流程。設計在螢幕上看起來可能沒有問題，但實際上仍可能太大，無法放進機器平台、材料尺寸範圍，或超出合理的工作坊安排。",
      follow_up_en: ["What are the size limits for my year group?", "Can I submit a Special Request for a bigger size?"],
      follow_up_zh: ["我的年級尺寸限制是多少？", "我可以提交特別申請以獲得更大尺寸嗎？"],
    },
    why_dimension_proof: {
      title_en: "Why does 3D printing need dimension proof?",
      title_zh: "為什麼 3D 列印需要尺寸證明？",
      answer_en: "A dimension screenshot helps the reviewer confirm that the model size matches what the student entered on the form. It also helps catch scale mistakes early, such as exporting in the wrong units or submitting a model much larger than intended.",
      answer_zh: "尺寸截圖能幫助審核者確認模型大小是否與學生在表格中填寫的資料一致，也可以及早發現比例錯誤，例如使用了錯誤單位輸出，或提交了遠大於預期的模型。",
      follow_up_en: ["How do I take a dimension screenshot?", "What happens if I get the scale wrong?"],
      follow_up_zh: ["如何截取尺寸截圖？", "如果比例錯誤會怎樣？"],
    },
  };

  // ── Layer 3: Workflow / status responses ──────────────────────────────────
  const WORKFLOW_RESPONSES = {
    submitted: {
      title_en: "What does Submitted mean?",
      title_zh: "「已提交」是什麼意思？",
      answer_en: "Your submission has been received successfully. It is waiting for human review. At this stage, the technician has not yet approved it for production. The next step is review, where the file type, size, completeness, and machine suitability will be checked.",
      answer_zh: "你的提交已成功收到，現在正等待人工審核。在這個階段，技術員尚未批准它進入製作。下一步是審核，技術員會檢查檔案格式、尺寸、完整性，以及是否適合所選機器。",
      follow_up_en: ["How long does review take?", "What happens if my file has a problem?"],
      follow_up_zh: ["審核需要多長時間？", "如果我的檔案有問題會怎樣？"],
    },
    needs_fix: {
      title_en: "What does Needs Fix mean?",
      title_zh: "「需要修正」是什麼意思？",
      answer_en: "Your file was reviewed, but something needs to be corrected before it can continue. This does not mean the project is rejected. It means the file is not ready for safe or correct fabrication yet.\n\nRead the issue code and remarks carefully, fix the file, then submit a corrected version. You can resubmit as many times as needed.",
      answer_zh: "你的檔案已被審核，但在繼續之前需要先修正一些問題。這不代表作品被拒絕，而是代表目前檔案未準備好進行安全或正確的製作。\n\n請仔細閱讀問題代碼與備註，修正後再重新提交。你可以根據需要重新提交多次。",
      follow_up_en: ["How do I fix my file and resubmit?", "What do the issue codes mean?"],
      follow_up_zh: ["如何修正檔案並重新提交？", "問題代碼是什麼意思？"],
    },
    approved: {
      title_en: "What does Approved mean?",
      title_zh: "「已批准」是什麼意思？",
      answer_en: "Your file has passed review. This means the file is considered ready for fabrication. It still may not be produced immediately, because approved jobs usually move into queueing before machine time is assigned.",
      answer_zh: "你的檔案已通過審核，表示它已被認為適合進行製作。但這不代表會立即製作，因為已批准的工作通常還需要先進入排隊流程，然後才會安排機器時段。",
      follow_up_en: ["How long will I wait in queue?", "What happens after Approved?"],
      follow_up_zh: ["在隊列中需要等待多久？", "批准後會發生什麼？"],
    },
    in_queue: {
      title_en: "What does In Queue mean?",
      title_zh: "「排隊中」是什麼意思？",
      answer_en: "Your job is ready, but it is waiting for machine time. Queue order depends on workload, machine availability, and school priorities. A job can be correct and approved but still need to wait before production starts.\n\nYou can see your queue position on the dashboard. No action is needed from you at this stage.",
      answer_zh: "你的工作已經準備好，但仍在等待機器時段。排隊順序會受到工作量、機器可用性及學校優先次序影響。即使檔案正確並已批准，也仍可能需要等待一段時間才開始製作。\n\n你可以在儀表板上看到你的排隊位置。這個階段你不需要採取任何行動。",
      follow_up_en: ["How long does the queue usually take?", "Can I change my queue position?"],
      follow_up_zh: ["隊列通常需要多長時間？", "我可以更改排隊位置嗎？"],
    },
    in_production: {
      title_en: "What does In Production mean?",
      title_zh: "「製作中」是什麼意思？",
      answer_en: "Your job is currently being made. At this stage, the technician is actively producing it or has assigned it to a machine slot. You do not need to resubmit unless you are specifically contacted.",
      answer_zh: "你的工作正在製作中。這表示技術員已開始處理，或已把它安排到機器製作時段。除非你收到通知，否則不需要重新提交。",
      follow_up_en: ["When will my job be ready to collect?", "What if something goes wrong during production?"],
      follow_up_zh: ["我的工作什麼時候可以領取？", "如果製作過程中出問題怎麼辦？"],
    },
    completed: {
      title_en: "What does Completed mean?",
      title_zh: "「已完成」是什麼意思？",
      answer_en: "Your fabrication job is finished and ready for collection. Check with your teacher or the workshop collection arrangement if you are unsure where to pick it up. Uncollected work is usually held for two weeks before being cleared.",
      answer_zh: "你的製作工作已完成，可以領取。如你不清楚應在哪裡領取，請向老師或工作坊查詢領取安排。未領取的作品通常會保留兩週，之後會被清理。",
      follow_up_en: ["Where do I collect my work?", "How long will my work be kept?"],
      follow_up_zh: ["在哪裡領取我的作品？", "我的作品會保留多長時間？"],
    },
    rejected: {
      title_en: "What does Rejected mean?",
      title_zh: "「已拒絕」是什麼意思？",
      answer_en: "This submission cannot continue in its current form. Usually this means the request does not fit the workflow, lacks the required approval, or needs to be restarted as a new submission.\n\nRead the remarks carefully before submitting again. A rejection does not prevent you from starting a new submission for the same project.",
      answer_zh: "這個提交目前不能繼續處理。通常表示這個請求不符合流程、缺少必要批准，或需要以新提交重新開始。\n\n再次提交前，請仔細閱讀備註。被拒絕不代表你不能為同一個項目重新開始一個新的提交。",
      follow_up_en: ["Can I resubmit after a rejection?", "Why was my submission rejected?"],
      follow_up_zh: ["被拒絕後我可以重新提交嗎？", "為什麼我的提交被拒絕？"],
    },
  };

  // ── Layer 4: Sidekick FAQ ─────────────────────────────────────────────────
  const SIDEKICK_FAQ = [
    {
      keywords: ["what file", "file type", "format", "which file", "svg", "stl", "dxf", "afdesign", "3mf", "upload"],
      title_en: "What file should I upload?",
      title_zh: "我應該上傳什麼檔案？",
      answer_en: "Upload the editable working file, not just an image export. For laser jobs, the workshop needs the original vector-based design file in the accepted format for your year group. A PNG or JPG can help as a preview but cannot replace the real working file.\n\nFor 3D printing, you need an STL or 3MF file plus a screenshot clearly showing the model's X, Y, and Z dimensions.",
      answer_zh: "你應該上傳可編輯的工作檔，而不只是圖片輸出。對於激光切割，工作坊需要的是你原本的向量設計檔，而且格式必須符合你年級的要求。PNG 或 JPG 可以作為預覽，但不能代替真正的工作檔。\n\n對於 3D 列印，你需要一個 STL 或 3MF 檔案，加上清楚顯示模型 X、Y 和 Z 尺寸的截圖。",
      follow_up_en: ["Which file formats are accepted for my year group?", "Why can't I just submit a PNG?"],
      follow_up_zh: ["我的年級接受哪些檔案格式？", "為什麼我不能只提交 PNG？"],
    },
    {
      keywords: ["png", "jpg", "jpeg", "photo", "image", "picture"],
      title_en: "Why can't I just submit a PNG or photo?",
      title_zh: "為什麼我不能只提交 PNG 或照片？",
      answer_en: "A PNG is only a picture of your design. It is useful for preview, but the machine cannot read it as a manufacturing file. The workshop needs the real working file so reviewers can check geometry, size, and fabrication readiness.",
      answer_zh: "PNG 只是一張設計圖片。它適合用來做預覽，但機器不能把它當成真正的製作檔案。工作坊需要的是原始工作檔，這樣審核者才能檢查幾何、尺寸和製作準備程度。",
      follow_up_en: ["What file should I upload instead?", "Can I include a PNG as a preview?"],
      follow_up_zh: ["我應該上傳什麼檔案？", "我可以包含 PNG 作為預覽嗎？"],
    },
    {
      keywords: ["kerf", "joint", "slot", "tab", "finger joint", "loose", "tight", "fit", "press-fit", "tolerance"],
      title_en: "What is kerf, and why does it matter?",
      title_zh: "什麼是切縫公差（kerf），為什麼它很重要？",
      answer_en: "Kerf is the small amount of material removed when the laser cuts through a sheet. It matters when parts need to fit together, because a slot that looks right on screen may become slightly wider after cutting. Good fabrication design means planning for that tolerance.\n\nFor 3mm ply on our machines, the kerf is approximately 0.15mm. If your slots are drawn at exactly 3mm, they will end up at 3.15mm after cutting. Draw slots at 2.85mm to get a snug fit.",
      answer_zh: "Kerf 是激光切穿材料時實際移除的一小部分厚度。當零件需要互相配合時，這一點很重要，因為螢幕上看起來剛好的插槽，切出來可能會變得稍微更寬。好的製作設計需要預先考慮這個公差。\n\n在我們機器上使用 3mm 夾板時，kerf 約為 0.15mm。如果你的槽畫成剛好 3mm，切割後會變成 3.15mm。把槽畫成 2.85mm 才能獲得緊密的配合。",
      follow_up_en: ["How do I adjust for kerf in Affinity Designer?", "What is the kerf for different materials?"],
      follow_up_zh: ["如何在 Affinity Designer 中調整 kerf？", "不同材料的 kerf 是多少？"],
    },
    {
      keywords: ["queue", "how long", "wait", "when ready", "when done", "how many days", "pick up", "collect"],
      title_en: "Why is my job still in queue, and how long will it take?",
      title_zh: "為什麼我的工作還在排隊？要等多久？",
      answer_en: "Being in queue means your file is ready, but the workshop has not reached your production slot yet. Queue time depends on workload, machine availability, and school priorities. It is normal for an approved job to wait before production begins.\n\nAs a rough guide: laser jobs typically run within 1–2 school days of approval. 3D print jobs allow 2–4 days because each print takes several hours. You can see your position in the queue on the dashboard.",
      answer_zh: "顯示為排隊中，表示你的檔案已經準備好，但工作坊還未輪到你的製作時段。等待時間會受工作量、機器可用性和學校優先次序影響。已批准的工作在正式開始製作前需要等待，是正常情況。\n\n作為粗略指引：雷射作業通常在批准後 1-2 個上學天內完成，3D 列印作業需要預留 2-4 天，因為每次列印需要幾個小時。你可以在儀表板上看到你的排隊位置。",
      follow_up_en: ["What does In Queue mean?", "Is there a way to get higher priority?"],
      follow_up_zh: ["「排隊中」是什麼意思？", "有沒有辦法提高優先順序？"],
    },
    {
      keywords: ["vector", "pixel", "raster", "bitmap", "difference", "what is vector"],
      title_en: "What is the difference between vector and pixel?",
      title_zh: "向量和像素有什麼分別？",
      answer_en: "A vector file describes your design as mathematical paths — lines and curves the laser can follow precisely. It can be scaled to any size without losing quality. A pixel image is a grid of coloured dots — the laser cannot follow it as a cutting path.\n\nTo check: open your file in Affinity Designer and look at the Layers panel. Every item should say 'Curves' or 'Group of Curves'. If you see 'Embedded image' or 'Pixel layer', that part needs to be traced or redrawn.",
      answer_zh: "向量檔案將你的設計描述為數學路徑——激光可以精確跟蹤的線條和曲線，可以縮放到任何大小而不失真。像素圖像是一個彩色點的格子——激光不能把它當成切割路徑。\n\n檢查方法：在 Affinity Designer 中打開你的檔案，查看圖層面板。每個項目應該顯示「曲線」或「曲線群組」。如果你看到「嵌入圖像」或「像素圖層」，那部分需要描摹或重新繪製。",
      follow_up_en: ["How do I convert a pixel image to vector?", "Why must laser files be vector?"],
      follow_up_zh: ["如何將像素圖像轉換為向量？", "為什麼激光檔案必須是向量格式？"],
    },
    {
      keywords: ["dimension", "size", "scale", "screenshot", "proof", "measurement", "mm", "centimetre", "cm"],
      title_en: "Why do I need a dimension screenshot for 3D printing?",
      title_zh: "為什麼 3D 列印需要尺寸截圖？",
      answer_en: "An STL file has no unit information — the number '47' could mean millimetres or inches depending on how it was exported. The dimension screenshot is how we confirm what scale you intended before printing starts.\n\nOpen your model, enable dimension display (press N in Fusion 360, or use the ruler in Tinkercad), take a screenshot showing X, Y and Z clearly, and upload it with your STL.",
      answer_zh: "STL 檔案沒有單位信息——數字「47」可能代表毫米或英寸，取決於匯出方式。尺寸截圖是我們在開始列印前確認你想要比例的方法。\n\n打開你的模型，啟用尺寸顯示（在 Fusion 360 中按 N，或在 Tinkercad 中使用尺規），截取清楚顯示 X、Y 和 Z 的截圖，並與 STL 一起上傳。",
      follow_up_en: ["What happens if I get the scale wrong?", "Which software shows dimensions for STL?"],
      follow_up_zh: ["如果比例錯誤會怎樣？", "哪個軟件可以顯示 STL 的尺寸？"],
    },
    {
      keywords: ["material", "wood", "ply", "mdf", "acrylic", "pla", "petg", "filament", "what material"],
      title_en: "What materials are available?",
      title_zh: "有哪些材料可用？",
      answer_en: "For laser cutting we stock 3mm birch ply, 3mm MDF, 3mm black acrylic, and 6mm ply. For 3D printing we have PLA in several colours and PETG for special projects — PETG requests need teacher sign-off.\n\nYou specify your material in the submission form. If we are out of stock, we will contact you before cutting. Bringing your own material is possible for laser but requires checking first — some materials release toxic fumes.",
      answer_zh: "激光切割方面，我們備有 3mm 樺木板、3mm MDF、3mm 黑色亞克力和 6mm 夾板。3D 列印方面，我們有多種顏色的 PLA，以及用於特殊項目的 PETG——PETG 申請需要老師批准。\n\n你在提交表格中指定材料。如果缺貨，我們會在切割前聯繫你。自帶材料可以用於激光切割，但需要先確認——某些材料會釋放有毒煙霧。",
      follow_up_en: ["Can I bring my own material?", "What is the difference between PLA and PETG?"],
      follow_up_zh: ["我可以自帶材料嗎？", "PLA 和 PETG 有什麼分別？"],
    },
    {
      keywords: ["special", "request", "special request", "exception", "bigger", "competition", "exhibition", "cross-curricular"],
      title_en: "What is the Special Request pathway for?",
      title_zh: "特別申請路徑是用來做什麼的？",
      answer_en: "The Special Request pathway is for work outside regular DT coursework — competition projects, exhibition items, school events, or cross-curricular builds. These requests still require teacher approval and human review.\n\nTo apply, select Special Request in the submission form and enter your teacher's email as the sponsor. Your teacher receives a confirmation email and their approval is logged.",
      answer_zh: "特別申請路徑是用來處理常規 DT 課程以外的項目——比賽作品、展覽項目、學校活動物件或跨學科製作。這些請求同樣需要老師批准和人工審核。\n\n要申請，請在提交表格中選擇「特別申請」，並輸入你的老師電郵作為擔保人。你的老師將收到確認電郵，他們的批准會被記錄。",
      follow_up_en: ["Does a Special Request get higher priority?", "Who needs to approve a Special Request?"],
      follow_up_zh: ["特別申請會獲得更高優先順序嗎？", "誰需要批准特別申請？"],
    },
    {
      keywords: ["teacher", "why teacher", "approval", "sponsor", "sign off"],
      title_en: "Why does the teacher need to be involved?",
      title_zh: "為什麼需要老師參與？",
      answer_en: "The teacher helps confirm that the work is appropriate, ready, and educationally justified. The dashboard is not only a workshop tool — it is also part of the learning process. Teacher approval helps keep the workflow aligned with project goals and classroom expectations.",
      answer_zh: "老師的作用是確認這個作品是否合適、是否準備好，以及是否符合教學目的。這個系統不只是工作坊工具，同時也是學習流程的一部分。老師批准有助於確保流程與項目目標和課堂要求保持一致。",
      follow_up_en: ["When does a teacher need to approve my submission?", "What is the Special Request pathway?"],
      follow_up_zh: ["什麼時候需要老師批准我的提交？", "什麼是特別申請路徑？"],
    },
    {
      keywords: ["naming", "filename", "file name", "rename", "what to call", "how to name"],
      title_en: "What should I name my file?",
      title_zh: "我應該如何命名我的檔案？",
      answer_en: "Use the format: LASTNAME_projectname_material-mm, for example WONG_bookstand_ply-3.af. Keep it short, all lowercase, with underscores instead of spaces. A clear filename makes it easier to trace your work in the workshop queue, especially when matching cut pieces back to students.",
      answer_zh: "使用格式：LASTNAME_projectname_material-mm，例如 WONG_bookstand_ply-3.af。保持簡短，全部小寫，用底線代替空格。清楚的檔名可以更容易在工作坊隊列中追蹤你的工作，特別是在把切割零件配對回學生時。",
      follow_up_en: ["Why does the filename matter?", "What if my filename is wrong?"],
      follow_up_zh: ["為什麼檔名很重要？", "如果我的檔名錯了怎麼辦？"],
    },
    {
      keywords: ["resubmit", "fix", "how to fix", "submit again", "redo", "correct"],
      title_en: "How do I fix my file and resubmit?",
      title_zh: "如何修正我的檔案並重新提交？",
      answer_en: "Read the issue codes and technician remarks on your returned submission. Fix each issue in your original design file, then upload the corrected version through the same submission. You can resubmit as many times as needed — each resubmission goes back into the review queue.",
      answer_zh: "閱讀退回提交上的問題代碼和技術員備註。在你的原始設計檔中修正每個問題，然後通過同一個提交上傳修正版本。你可以根據需要重新提交多次——每次重新提交都會重新進入審核隊列。",
      follow_up_en: ["What do the issue codes mean?", "How long does review take after resubmission?"],
      follow_up_zh: ["問題代碼是什麼意思？", "重新提交後審核需要多長時間？"],
    },
    {
      keywords: ["stl", "3mf", "difference between stl and 3mf", "3mf vs stl", "which is better stl or 3mf"],
      title_en: "What is the difference between STL and 3MF?",
      title_zh: "STL 和 3MF 有什麼分別？",
      answer_en: "STL is the older and more universal format. It stores the 3D shape, but not much else. It does not include unit information, so scale mistakes are common. 3MF is newer and usually better for workflow because it can preserve units and additional print information more reliably.\n\nIf your software can export 3MF cleanly, that is usually the better option. If you export STL, always include the dimension screenshot so the workshop can verify your intended size.",
      answer_zh: "STL 是較舊、較通用的格式，只儲存 3D 形狀，幾乎不包含其他資訊，而且不會保留單位，因此比例錯誤很常見。3MF 是較新的格式，通常更適合工作流程，因為它可以更可靠地保留單位和其他列印資訊。\n\n如果你的軟件可以穩定輸出 3MF，通常這是更好的選擇。如果你使用 STL，請一定要附上尺寸截圖，讓工作坊確認你的預期尺寸。",
      follow_up_en: ["Which format should I choose for this printer?", "Why does STL need a dimension screenshot?"],
      follow_up_zh: ["這台打印機我應該用哪種格式？", "為什麼 STL 需要尺寸截圖？"],
    },
    {
      keywords: ["text to curves", "convert text", "curves", "font missing", "turn text into curves", "outlined text"],
      title_en: "How do I convert text to curves?",
      title_zh: "如何把文字轉換為曲線？",
      answer_en: "In Affinity Designer, select your text object, then use Layer → Convert to Curves. This turns the font into fixed vector shapes so the workshop machine does not depend on having the same font installed.\n\nAfter converting, zoom in and check that spacing and letter shapes still look correct. Once text is converted to curves, it behaves like vector artwork rather than editable typing.",
      answer_zh: "在 Affinity Designer 中，選取文字物件，然後使用「圖層 → 轉換為曲線」。這樣會把字型轉成固定的向量形狀，工作坊機器就不需要安裝相同字型。\n\n轉換後請放大檢查字距和字形是否仍然正確。完成後，文字會像向量圖形一樣運作，而不再是可編輯文字。",
      follow_up_en: ["Why does the workshop need text converted to curves?", "Can I still edit the words afterwards?"],
      follow_up_zh: ["為什麼工作坊要求把文字轉換為曲線？", "轉換後我還可以修改文字內容嗎？"],
    },
    {
      keywords: ["teacher email", "sponsor email", "why teacher email", "special request email", "teacher email required"],
      title_en: "Why do I need a teacher email for Special Request?",
      title_zh: "為什麼特別申請需要老師電郵？",
      answer_en: "Special Request jobs sit outside the normal DT coursework flow, so the system needs a teacher sponsor to confirm that the request is appropriate, intentional, and worth workshop time. The teacher email is not a privacy check — it is the approval route that keeps the workflow human-reviewed.\n\nWhen you enter the teacher email, the system records who is backing the request. Teachers and technicians still make the real decisions; AI only helps explain the process.",
      answer_zh: "特別申請不屬於一般 DT 課程流程，所以系統需要一位老師作為擔保人，確認這個申請是合適、有明確目的，而且值得使用工作坊時間。老師電郵不是用來做私隱檢查，而是讓這個流程保持人工審核和責任清晰。\n\n當你輸入老師電郵後，系統會記錄是由哪位老師支持這個申請。真正的決定仍然由老師和技術員作出，AI 只負責協助解釋流程。",
      follow_up_en: ["What counts as a Special Request?", "Does teacher sponsorship make the job automatic?"],
      follow_up_zh: ["什麼情況算是特別申請？", "有老師支持就會自動通過嗎？"],
    },
    {
      keywords: ["cut line colour", "stroke width", "red line", "laser colour", "engrave colour", "0.01mm"],
      title_en: "What should my laser cut lines look like?",
      title_zh: "我的激光切割線應該怎樣設定？",
      answer_en: "Cut lines should be clean vector strokes with no fill, set to the workshop cut colour, and kept extremely thin. In our workflow that usually means a red cut line with a 0.01mm stroke. Filled shapes are treated differently and may be read as engrave areas.\n\nBefore exporting, check three things: no fill on cut paths, correct stroke colour, and hairline stroke width. That prevents most laser file returns.",
      answer_zh: "切割線應該是乾淨的向量描邊、沒有填充、使用工作坊指定的切割顏色，而且要非常細。在我們的流程中，通常表示紅色切割線，描邊寬度為 0.01mm。帶填充的形狀會被不同地解讀，可能被當成雕刻區域。\n\n匯出前請檢查三件事：切割路徑沒有填充、描邊顏色正確、描邊寬度是髮絲線。這可以避免大部分激光檔案被退回。",
      follow_up_en: ["Why does stroke width matter?", "What is the difference between cut and engrave?"],
      follow_up_zh: ["為什麼描邊寬度很重要？", "切割和雕刻有什麼分別？"],
    },
    {
      keywords: ["export svg", "save svg", "how to export", "affinity export", "export from affinity"],
      title_en: "How should I export an SVG from Affinity Designer?",
      title_zh: "如何從 Affinity Designer 匯出 SVG？",
      answer_en: "Keep the working file in Affinity format first, then export an SVG only when you are ready to submit. Before exporting, convert text to curves, remove pixel layers, close open paths, and check that your artboard matches the intended size.\n\nUse File → Export → SVG, then re-open the exported SVG once to check that everything looks the same. If the SVG changes dramatically, fix the source file rather than submitting a broken export.",
      answer_zh: "請先保留原始的 Affinity 工作檔，準備提交時才匯出 SVG。匯出前，先把文字轉換為曲線、刪除像素圖層、封閉所有開放路徑，並確認畫板尺寸正確。\n\n使用「檔案 → 匯出 → SVG」，然後再重新打開匯出的 SVG 檢查一次，確認內容看起來和原稿一致。如果 SVG 變化很大，應該先修正原始檔，而不是提交有問題的匯出檔。",
      follow_up_en: ["Why does my SVG look different after export?", "Do I still need to upload the Affinity file?"],
      follow_up_zh: ["為什麼我匯出的 SVG 看起來不同了？", "我還需要上傳 Affinity 原檔嗎？"],
    },
    {
      keywords: ["submit", "how to submit", "new submission", "start", "begin", "first time", "how do i"],
      title_en: "How do I submit a new job?",
      title_zh: "如何提交新工作？",
      answer_en: "Click New submission on your home screen. You will be asked for your project title, year group and class, machine selection, material, and your design file. For 3D prints, also upload a dimension screenshot.\n\nOnce submitted, a technician will review your file — usually within a school day. You will receive an email if anything needs fixing, or when it is approved and added to the queue.",
      answer_zh: "點擊主頁上的「新提交」。你需要填寫項目標題、年級和班別、機器選擇、材料，以及上傳你的設計檔案。對於 3D 列印，還需上傳尺寸截圖。\n\n提交後，技術員通常在一個上學天內審核你的檔案。如果有需要修正的地方，或者當它被批准並加入隊列時，你會收到電郵。",
      follow_up_en: ["What file should I upload?", "What happens after I submit?"],
      follow_up_zh: ["我應該上傳什麼檔案？", "提交後會發生什麼？"],
    },
  ];

  const conceptGuide = (
    aliases,
    short_title,
    student_friendly_definition,
    why_it_matters,
    common_misconception,
    machine_or_workflow_truth,
    self_check,
    mini_example,
    retry_prompt,
    reinforcement_if_correct,
    related_terms,
    follow_up_question
  ) => ({
    aliases,
    short_title,
    student_friendly_definition,
    why_it_matters,
    common_misconception,
    machine_or_workflow_truth,
    self_check,
    mini_example,
    retry_prompt,
    reinforcement_if_correct,
    related_terms,
    follow_up_question,
  });

  const supportGuide = (aliases, direct_answer, what_to_check_first, one_concept_link, one_next_action, optional_escalation_to_workshop) => ({
    aliases,
    direct_answer,
    what_to_check_first,
    one_concept_link,
    one_next_action,
    optional_escalation_to_workshop,
  });

  const reflectionGuide = (aliases, direct_answer, what_to_notice, one_concept_link, one_next_action, encouragement) => ({
    aliases,
    direct_answer,
    what_to_notice,
    one_concept_link,
    one_next_action,
    encouragement,
  });

  const quizGuide = (aliases, prompt, wrong_answer_feedback, correction, retry_prompt, correct_reinforcement) => ({
    aliases,
    prompt,
    wrong_answer_feedback,
    correction,
    retry_prompt,
    correct_reinforcement,
  });

  const competitionGuide = (aliases, direct_answer, how_ai_helps, human_boundary, evidence_or_ethics, next_demo_move) => ({
    aliases,
    direct_answer,
    how_ai_helps,
    human_boundary,
    evidence_or_ethics,
    next_demo_move,
  });

  const learningPathwayGuide = (aliases, title, prompt, expectedAnswerTopic, keyConcepts, studentFriendlyAnswer, selfCheck, nextAction) => ({
    aliases,
    title,
    prompt,
    expectedAnswerTopic,
    keyConcepts,
    studentFriendlyAnswer,
    selfCheck,
    nextAction,
  });

  const CONCEPT_GUIDE_LIBRARY = {
    design_technology: conceptGuide(
      ["what is dt", "what does dt mean", "dt mean", "design technology", "explain design technology", "what do we learn in dt", "why is dt important", "dt subject"],
      "Design Technology",
      "DT means Design Technology. It is a subject where you learn how to design, test, make, and improve products or systems for real users.",
      "It matters because strong DT work connects user needs, materials, prototyping, testing, evaluation, and iteration instead of only making something that looks finished.",
      "Students often think DT is only workshop making or only computer drawing.",
      "The workflow needs both design thinking and practical evidence: who the user is, what problem you are solving, what material or process fits, how you tested it, and how you improved it.",
      "Ask who the user is, what problem the design solves, and what evidence would show the design works.",
      "In ReadyLoop, DT connects your design intention with fabrication preparation: choosing materials, checking dimensions, preparing files, testing prototypes, fixing issues, and reflecting on improvements.",
      "Pick one project idea and write one sentence naming the user, the problem, and the evidence that would prove success.",
      "Good. You are treating DT as designing, making, testing, and improving for a real purpose.",
      ["design cycle", "user needs", "prototype", "materials", "testing", "evaluation", "iteration"],
      "Who is the user, what problem are you solving, and what evidence will show your design works?"
    ),
    design_cycle: conceptGuide(
      ["design cycle", "design process", "design loop", "design steps", "iterate design", "iteration", "dt design cycle", "why do we iterate", "why should we iterate", "why is iteration important"],
      "Design cycle",
      "The design cycle is the repeated process of investigating a problem, generating ideas, developing a solution, prototyping, testing, evaluating, and improving.",
      "It matters because DT is not a single straight path; each test gives evidence for the next design decision.",
      "Students often think the first finished version is the final answer.",
      "The workflow needs visible evidence of how the design changed because of user needs, testing, feedback, or fabrication constraints.",
      "Name the stage you are in now: investigating, ideating, prototyping, testing, evaluating, or improving.",
      "A phone stand prototype might reveal that the viewing angle works but the base is unstable, so the next iteration changes the support shape.",
      "Choose one current test result or piece of feedback and turn it into one design change.",
      "Good. You are using the cycle to make evidence-based improvements.",
      ["user needs", "prototype", "testing", "evaluation", "iteration"],
      "What evidence from your last test should shape your next design change?"
    ),
    prototype: conceptGuide(
      ["prototype", "prototyping", "prototypes", "what is a prototype", "prototype basics", "low fidelity prototype", "test model", "why do we test prototypes", "why test prototypes", "prototype testing", "why do prototypes matter"],
      "Prototype",
      "A prototype is an early model or test version used to learn something before the final design is made.",
      "It matters because a prototype lets you test size, fit, usability, material choice, strength, or fabrication method before spending more time or material.",
      "Students often think a prototype must look perfect.",
      "The workflow needs the prototype to answer a clear question, not to pretend it is the final product.",
      "Ask what one uncertainty the prototype should test.",
      "A cardboard phone stand can test angle and stability before laser cutting acrylic.",
      "Write one prototype question such as: will it fit, hold, stand, open, close, or survive use?",
      "Good. You are using prototyping as evidence, not decoration.",
      ["testing", "evaluation", "iteration", "user feedback"],
      "What question should your next prototype answer?"
    ),
    design_evaluation: conceptGuide(
      ["evaluation", "evaluate", "design evaluation", "what is evaluation", "what is evaluation in dt", "evaluation basics", "test and evaluate"],
      "Evaluation",
      "Evaluation means judging how well a design works against user needs, success criteria, test evidence, and real constraints.",
      "It matters because a DT project needs evidence for why the design works and what should improve next.",
      "Students often write opinions such as \"it is good\" without evidence.",
      "The workflow needs specific evidence: what was tested, what happened, what met the criteria, and what should change.",
      "Compare one result with one success criterion.",
      "If a prototype holds a phone but tips over when tapped, the evaluation should name stability as the next improvement.",
      "Write one sentence: The test showed ___, so I will improve ___.",
      "Good. You are connecting judgement to evidence.",
      ["testing", "success criteria", "iteration", "reflection"],
      "Which success criterion has the strongest evidence right now?"
    ),
    design_brief: conceptGuide(
      ["design brief", "what is a design brief", "project brief", "brief in dt"],
      "Design brief",
      "A design brief is a short statement of the problem, user, context, and goal for a design project.",
      "It matters because it gives your design direction before you choose materials, make prototypes, or submit files.",
      "Students often treat the brief like a title or theme.",
      "The workflow needs the brief to explain who the design is for, what problem it solves, and what limits or criteria matter.",
      "Check whether your brief names the user, problem, context, and one constraint.",
      "A strong brief might say: design a flat-pack desk organiser for a Year 8 student with limited desk space.",
      "Write one sentence naming the user, problem, context, and one constraint.",
      "Good. You are starting the design process from a real need, not only a shape you want to make.",
      ["user needs", "constraints", "success criteria", "design cycle"],
      "Who is the user, what problem do they have, and what constraint will shape your design?"
    ),
    design_criteria: conceptGuide(
      ["design criteria", "what are design criteria", "success criteria", "criteria in dt"],
      "Design criteria",
      "Design criteria are the specific requirements used to judge whether a design works for the user and context.",
      "It matters because criteria turn a vague idea like \"make it good\" into evidence you can test.",
      "Students often write criteria that are too general, such as \"looks nice\" or \"works well\".",
      "The workflow needs criteria that can be checked, such as size, strength, fit, usability, material, sustainability, or safety.",
      "Choose one criterion and ask how you would prove it has been met.",
      "For a phone stand, criteria might include holding the phone at a readable angle and fitting 3 mm sheet material.",
      "Write two criteria that can be tested or observed.",
      "Good. You are making success measurable instead of relying on opinion.",
      ["success criteria", "testing", "evaluation", "user needs"],
      "Which criterion can you test first?"
    ),
    materials: conceptGuide(
      ["material basics", "materials in dt", "what are materials", "material choice", "choosing materials", "why do materials matter"],
      "Materials",
      "Materials are the physical substances used to make a product, such as cardboard, plywood, acrylic, PLA, fabric, metal, or foam.",
      "It matters because material choice affects strength, cost, appearance, sustainability, safety, fabrication method, and how well the product works for the user.",
      "Students often choose a material only because it looks good or is available.",
      "The workflow needs a material reason linked to use, process, thickness, finish, strength, and workshop safety.",
      "Ask what job the material must do for the user.",
      "A keychain in acrylic, plywood, or PLA can have very different strength, finish, cost, and fabrication checks.",
      "Pick one material and explain why it fits the user, process, and function.",
      "Good. You are choosing material as a design decision, not only a supply choice.",
      ["material thickness", "strength", "sustainability", "fabrication process"],
      "What property matters most for your material: strength, flexibility, finish, cost, sustainability, or safety?"
    ),
    reflection_basics: conceptGuide(
      ["reflection basics", "what is reflection in dt", "why reflect", "why is reflection important", "design reflection", "how do i reflect after returned work", "reflect after returned work"],
      "Reflection",
      "Reflection means explaining what you learned from evidence, feedback, a test, or a mistake, then choosing a better next action.",
      "It matters because DT improvement depends on learning from what happened, not only saying that the file was fixed.",
      "Students often write a general comment like \"I improved it\" without naming the cause.",
      "The workflow needs the issue, the concept behind it, the change made, and the next-time check.",
      "Use the structure: the issue was ___, it mattered because ___, next time I will check ___.",
      "If a file was returned for open paths, the reflection should name path closure and the node check, not only \"I fixed the file.\"",
      "Write one next-time check that you can repeat before your next upload.",
      "Good. You are turning feedback into a reusable design habit.",
      ["evaluation", "iteration", "issue code", "next-time check"],
      "What will you check earlier next time because of this feedback?"
    ),
    cad_cam: conceptGuide(
      ["cad cam", "cad/cam", "cad and cam", "computer aided design and manufacturing", "computer aided design and manufacture"],
      "CAD/CAM",
      "CAD means Computer-Aided Design, where you create and edit the design. CAM means Computer-Aided Manufacturing, where that design is prepared as machine instructions.",
      "It matters because a file can look correct in CAD but still not be ready for laser cutting, 3D printing, or another CAM workflow.",
      "Students often think exporting from CAD automatically makes the file machine-ready.",
      "The workflow still needs process-specific evidence such as vectors and line rules for laser cutting, or scale, mesh health, and slicer setup for 3D printing.",
      "Ask whether you are still designing the object or preparing the machine-readable instructions.",
      "A neat CAD model still needs CAM checks before a human technician can review it for fabrication.",
      "Name one design decision and one machine-preparation check for your current file.",
      "Good. You are separating design intent from machine instructions.",
      ["CAD", "CAM", "machine instructions", "fabrication workflow"],
      "What does the machine need to read after the design is made?"
    ),
    cad: conceptGuide(
      ["cad", "computer aided design"],
      "CAD",
      "CAD is the part where you build and edit the design itself.",
      "It matters because your dimensions, geometry, and layout all start here before any machine can make sense of the work.",
      "Students often think CAD already tells the machine exactly what to do.",
      "The machine cannot act on a design until the file is prepared for the right workflow.",
      "Ask yourself: am I still designing the object, or am I already preparing it for manufacture?",
      "A neat sketch in CAD still needs the correct export, line logic, or slicing setup before it becomes fabrication-ready.",
      "Look at your current file and name one design decision that still belongs to CAD.",
      "Good. You now understand that CAD is about creating the design, not automatically manufacturing it.",
      ["CAM", "geometry", "dimensions", "design intent"],
      "What part of your current file is still a design choice rather than a machine instruction?"
    ),
    cam: conceptGuide(
      ["cam", "computer aided manufacture", "computer aided manufacturing"],
      "CAM",
      "CAM is the part where a machine-ready process is prepared from your design.",
      "It matters because the machine reads toolpaths, print settings, and fabrication rules rather than your intention alone.",
      "Students often think CAM is just pressing export.",
      "CAM is where the machine-facing decisions happen: cut or engrave, support or no support, orientation, speed, and path logic.",
      "Check whether you have actually prepared machine instructions or only made the design look correct on screen.",
      "A laser file can look beautiful in CAD but still fail if the cut lines, stroke width, or colour mapping are wrong in CAM terms.",
      "Say one machine-facing decision you still need to check.",
      "Nice. That means you are treating CAM as a preparation step, not a last-second button.",
      ["CAD", "toolpath", "workflow", "machine logic"],
      "What does your chosen machine need to read from this file?"
    ),
    three_d_printing: conceptGuide(
      ["3d print", "3d printing", "3d printer", "additive manufacturing", "printed part"],
      "3D printing",
      "3D printing is an additive manufacturing process where a printer builds a physical object layer by layer from a digital 3D model.",
      "It matters because the printer does not understand your intention; it follows sliced layers, material settings, support decisions, and scale evidence.",
      "Students often think a model is printable as soon as it looks solid on screen.",
      "The workflow needs a printable file, usually STL or 3MF, that opens correctly in a slicer and has clear scale, wall thickness, manifold geometry, support/orientation, and material evidence.",
      "Ask whether the slicer can tell what is solid, how big the part is, and which areas need support.",
      "A phone stand can look correct in CAD but still fail if the STL is non-manifold, too thin, or exported at the wrong scale.",
      "Open the model in a slicer or viewer and check scale, mesh warnings, orientation, and supports before submitting.",
      "Good. You are now thinking about how the printer will build the part, not only what the model looks like.",
      ["STL", "slicer", "manifold", "wall thickness", "supports", "orientation"],
      "What would the slicer need to know before it can turn your model into print layers?"
    ),
    laser_cutting: conceptGuide(
      ["laser cut", "laser cutting", "laser cutter", "laser machine", "laser file"],
      "Laser cutting",
      "Laser cutting uses a focused beam to cut or engrave material by following machine-readable paths and settings.",
      "It matters because the laser follows file instructions literally: the machine reads paths, line colours, line weights, material choice, and scale before it can cut the real material.",
      "Students often think anything that looks like an outline on screen is ready to cut.",
      "The workflow needs editable vector geometry, closed paths, correct colour mapping, correct stroke width, no duplicate cut lines, and material/kerf awareness.",
      "Check whether one important cut shape is a real editable path and whether its colour tells the correct machine action.",
      "A screenshot of a logo may look sharp, but the laser still needs real vector outlines to cut the shape.",
      "Open the file in a vector editor and inspect one cut path with the node tool before submitting.",
      "Good. You are reading the file as machine instructions, not just as a drawing.",
      ["vector", "line colour", "stroke width", "open paths", "kerf"],
      "Which line in your file tells the laser what to cut?"
    ),
    vector: conceptGuide(
      ["vector", "vector graphics", "path data"],
      "Vector",
      "A vector shape is made from paths and nodes, not pixels.",
      "It matters because lasers follow paths precisely, and technical drawings need clear geometry that can scale cleanly.",
      "Students often assume anything that looks like a line on screen is automatically a usable cut path.",
      "The workflow only treats real path geometry as vector data.",
      "Zoom in and check whether the object is still editable by nodes or if it is just an image.",
      "A crisp logo screenshot still is not a vector until the outlines exist as curves.",
      "Check one object in your file and decide whether it is true path data.",
      "Great. You are now checking what the machine can actually follow, not only what looks sharp on screen.",
      ["raster", "nodes", "curves", "laser cutting"],
      "Which part of your file is definitely vector, and how do you know?"
    ),
    raster: conceptGuide(
      ["raster", "bitmap", "pixel", "pixels"],
      "Raster",
      "A raster image is a grid of pixels rather than a path the machine can follow.",
      "It matters because pixels can help with previews or engraving context, but they do not become clean cut geometry.",
      "Students often think a screenshot can replace the real working file.",
      "A machine can only act properly when the file contains the right kind of data for the process.",
      "Check the Layers panel and look for embedded image or pixel layers.",
      "A PNG can explain appearance, but it cannot replace the editable fabrication file.",
      "Find one place where you used image content and decide whether it should stay as preview, be traced, or be removed.",
      "Good. You are distinguishing between visual reference and machine-ready geometry.",
      ["vector", "engrave", "preview", "image layer"],
      "What part of your current submission is image-only rather than fabrication-ready?"
    ),
    open_path: conceptGuide(
      ["open path", "open paths", "gap in path", "unclosed path"],
      "Open path",
      "An open path has endpoints that do not join into a complete shape.",
      "It matters because a laser or toolpath cannot resolve a clean closed boundary from a broken outline.",
      "Students often think a shape is complete because the gap is too small to notice at normal zoom.",
      "The machine reads actual node connections, not visual near-misses.",
      "Use node view and check whether every cut outline is truly joined.",
      "A flower outline can look closed until you zoom in and find two end nodes sitting close but not connected.",
      "Zoom in and find one endpoint pair to join properly.",
      "Good. You are now checking the real path logic the machine reads.",
      ["closed path", "nodes", "laser cutting", "outline"],
      "What happens to a cut shape if even one key outline stays open?"
    ),
    closed_path: conceptGuide(
      ["closed path", "closed curve", "sealed outline"],
      "Closed path",
      "A closed path loops back to its starting point so the shape is complete.",
      "It matters because complete outlines give fabrication software a clear boundary to cut, fill, or inspect.",
      "Students sometimes think closed paths only matter for appearance.",
      "Closed paths are a workflow requirement whenever the machine needs a complete profile.",
      "Select the shape and confirm the outline behaves like one continuous loop.",
      "If you want a pendant cutout, the outer contour needs to be a closed path before you export.",
      "Check one important contour and confirm it is truly sealed.",
      "Nice. That means you are giving the workflow a complete shape to work with.",
      ["open path", "profile", "outline", "geometry"],
      "Which contour in your current file matters most to close first?"
    ),
    double_lines: conceptGuide(
      ["double lines", "duplicate lines", "overlapping lines", "same line twice"],
      "Double lines",
      "Double lines are two paths sitting on the same edge in the same place.",
      "It matters because the laser or cutter will treat them as two actions, which can scorch, widen, or overcut the edge.",
      "Students often think duplicates do not matter if the drawing looks the same.",
      "The workflow counts machine passes, not visual neatness.",
      "Move the geometry slightly or zoom in closely to check whether each edge exists only once.",
      "A mirrored ornament often keeps a duplicate seam in the middle if the extra line is not deleted.",
      "Check one suspect edge and confirm whether the machine would travel it once or twice.",
      "Great. You are now reading the file like a machine path, not like a poster.",
      ["kerf", "cut path", "cleanup", "laser cutting"],
      "Why would a duplicate line change the real cut even if the screen view looks identical?"
    ),
    line_colour: conceptGuide(
      ["line colour", "line color", "colour mapping", "color mapping", "red cut line", "engrave colour"],
      "Line colour mapping",
      "Line colour mapping is how the workflow separates cut, engrave, and other fabrication actions.",
      "It matters because the machine software often reads colour as instruction, not decoration.",
      "Students often treat colour as a visual preference instead of a machine rule.",
      "If the colour mapping is wrong, the machine may engrave what should cut, or ignore a path entirely.",
      "Check the workshop colour guide and compare every action layer against it.",
      "A red 0.01mm stroke may mean cut, while another colour may mean engrave or score.",
      "Pick one path and explain what the machine will do because of its colour.",
      "Good. You are linking colour to action instead of style.",
      ["line weight", "cut", "engrave", "laser logic"],
      "What should your machine do when it sees that colour?"
    ),
    line_weight: conceptGuide(
      ["line weight", "stroke width", "stroke weight", "0.01mm"],
      "Line weight",
      "Line weight is the thickness of the stroke used to describe a path.",
      "It matters because laser workflows often use very thin strokes to mark a single cut path instead of an engraved area.",
      "Students often think any visible stroke is fine if the colour is correct.",
      "The machine software can read thick strokes very differently from hairline cut paths.",
      "Open the stroke panel and confirm the value matches the workshop rule.",
      "A red path at 1mm stroke may no longer behave like a clean cut instruction.",
      "Check one cut layer and say whether the stroke width still supports a machine path.",
      "Nice. You are checking the geometry the machine sees, not just the style you prefer.",
      ["line colour", "stroke", "laser cut", "engrave"],
      "Why is the right stroke width part of fabrication logic, not only graphic style?"
    ),
    text_to_curves: conceptGuide(
      ["text to curves", "convert text to curves", "outline text", "live text", "text not converted"],
      "Text to curves",
      "Converting text to curves turns font-dependent text into fixed vector shapes.",
      "It matters because workshop computers and machines may not have your chosen font installed.",
      "Students often think the words will always look the same anywhere the file opens.",
      "The workflow can only trust text appearance once the letters are fixed as curves.",
      "Select the text and convert it, then check the spacing and shape once more.",
      "A title that looks right on your laptop can substitute to another font in the workshop if it stays live.",
      "Find one text element and decide whether it still depends on a font file.",
      "Great. That means your lettering is becoming predictable and machine-safe.",
      ["vector", "font", "curves", "laser file prep"],
      "What risk disappears once the text is converted to curves?"
    ),
    kerf: conceptGuide(
      ["kerf", "laser kerf"],
      "Kerf",
      "Kerf is the tiny amount of material removed by the cutting beam.",
      "It matters because joints, slots, and fit depend on the real cut being slightly wider than the line you drew.",
      "Students often think matching the drawing exactly to material thickness is enough.",
      "The real fit comes from machine plus material, not the on-screen dimension alone.",
      "Check whether your slots or joints have been adjusted for the real cut width.",
      "A 3mm slot in a 3mm board can become loose once the beam removes a little extra material.",
      "Look at one joint and decide whether you planned for the material removed during cutting.",
      "Good. You are designing for real fabrication, not only for the screen.",
      ["fit", "tolerance", "material thickness", "joint"],
      "How would kerf change a slot that is drawn at the exact board thickness?"
    ),
    tolerance: conceptGuide(
      ["tolerance", "tolerances"],
      "Tolerance",
      "Tolerance is the small allowed variation between the size you draw and the size that works in reality.",
      "It matters because fabrication always includes machine, material, and assembly variation.",
      "Students often think one exact dimension guarantees a good fit everywhere.",
      "Good fabrication design plans for a range that still works, not just one perfect number.",
      "Ask whether the part needs a snug fit, a sliding fit, or intentional clearance.",
      "A lid might need a small gap to slide on easily, while a press-fit tab needs less clearance.",
      "Name the type of fit your part really needs before you change the number.",
      "Nice. That means you are designing for use, not only for measurement.",
      ["kerf", "fit", "dimensions", "material thickness"],
      "What kind of tolerance would make sense for your current part?"
    ),
    material_thickness: conceptGuide(
      ["material thickness", "board thickness", "sheet thickness", "ply thickness"],
      "Material thickness",
      "Material thickness is the real thickness of the stock you are designing around.",
      "It matters because slot sizes, assembly logic, and structural decisions depend on the actual material, not a guessed value.",
      "Students often assume nominal thickness always matches the real sheet exactly.",
      "The workflow needs you to check the material you are actually using before finalising fit decisions.",
      "Measure or confirm the stock before locking in slots, tabs, and joints.",
      "A labelled 3mm board may vary slightly, which changes how tight a tab really fits.",
      "Check whether you designed for the real material thickness or only the advertised number.",
      "Good. That helps your next fit decision stay grounded in evidence.",
      ["kerf", "fit", "tolerance", "assembly"],
      "Which part of your design depends most directly on the material thickness?"
    ),
    wall_thickness: conceptGuide(
      ["wall thickness", "thin wall", "thin walls", "minimum wall", "wall too thin"],
      "Wall thickness",
      "Wall thickness is the thickness of the printed model's outer or internal walls.",
      "It matters because walls that are too thin may not print, may break easily, or may not match the part's intended function.",
      "Students often think a thin surface is printable if it is visible in CAD.",
      "The workflow needs the model walls to be thick enough for the printer, material, and use case.",
      "Check the thinnest part in CAD or the slicer and compare it with the workshop minimum.",
      "A decorative fin or clip can look fine on screen but snap or disappear if it is below the printable thickness.",
      "Find the thinnest feature and check whether it meets the minimum wall thickness before submitting.",
      "Good. You are checking whether the model can survive printing and use.",
      ["STL", "slicer", "strength", "material", "scale"],
      "Which feature in your model is most at risk of being too thin?"
    ),
    fit: conceptGuide(
      ["fit", "snug fit", "press fit", "loose fit", "tight fit"],
      "Fit",
      "Fit describes how two parts meet, slide, press, or hold together.",
      "It matters because a part that looks aligned on screen still may be too loose or too tight in real material.",
      "Students often think fit is solved by making both parts the same size.",
      "Real fit depends on kerf, tolerance, material behaviour, and how the object will be assembled.",
      "Decide whether the joint should slide, friction-fit, or lock.",
      "A press-fit box needs different clearance from a removable lid.",
      "Name the fit you want before changing the dimensions.",
      "Great. You are choosing a functional outcome, not just matching numbers.",
      ["kerf", "tolerance", "joint", "assembly"],
      "What kind of fit does your current part need in real use?"
    ),
    joints_assembly: conceptGuide(
      ["joint", "joints", "assembly", "assemble", "assembly logic"],
      "Joints and assembly",
      "Joints are the designed connections that let parts hold together in a planned way.",
      "It matters because fabrication is not only about making pieces; it is about making pieces that assemble clearly and reliably.",
      "Students often focus on single parts and forget how the object goes together.",
      "The workflow values assembly logic, not only individual shapes.",
      "Trace the build order and check whether each part has a clear role in the final assembly.",
      "A tab may fit perfectly on its own but still be awkward if the assembly order makes it impossible to insert.",
      "Explain the assembly sequence in one short sentence.",
      "Nice. That means you are thinking like a designer-maker, not just a file builder.",
      ["fit", "material thickness", "prototype", "tolerance"],
      "What is the first assembly step your design needs to make easy?"
    ),
    mortise_tenon: conceptGuide(
      ["mortise", "tenon", "mortise and tenon", "slot and tab joint", "tab joint"],
      "Mortise and tenon",
      "A mortise and tenon joint uses one part that slots into a matching opening in another part.",
      "It matters because the joint only works when material thickness, kerf, tolerance, and assembly order are planned together.",
      "Students often think the tab and slot should be drawn at exactly the same size.",
      "The real fit depends on the machine cut, the sheet thickness, and whether the joint should press-fit or slide.",
      "Check the real material thickness and decide whether the joint needs clearance or friction.",
      "A 3mm tab going into a 3mm slot may end up loose after laser kerf unless the slot is adjusted.",
      "Pick one joint and say whether it should be snug, sliding, or easy to remove.",
      "Good. You are designing the connection as a working assembly, not just two matching shapes.",
      ["kerf", "tolerance", "material thickness", "fit"],
      "What fit should your mortise and tenon need in real material?"
    ),
    stl: conceptGuide(
      ["stl", "stl file", "export stl", "why can an stl still fail review", "why stl can fail review", "why stl fail review", "stl still fail review", "why can stl fail"],
      "STL",
      "An STL stores the shape of a 3D model as a mesh of triangles.",
      "It matters because it is a common print format, but it does not carry every detail about scale or print intent.",
      "Students often think STL automatically preserves all the information from the modelling app.",
      "The print workflow still needs scale checking and mesh health checking after export.",
      "Export the STL, then confirm dimensions and printability in a viewer or slicer.",
      "A model can look right in CAD and still export with the wrong scale or a damaged mesh.",
      "Check one exported STL and confirm both size and mesh quality.",
      "Good. You are treating export as a checkpoint, not as the end of thinking.",
      ["manifold", "scale", "dimensions", "3MF"],
      "What must you verify after exporting an STL?"
    ),
    three_mf: conceptGuide(
      ["3mf", "3mf file"],
      "3MF",
      "3MF is a 3D printing file format that can carry model geometry and more print-related information than a basic STL.",
      "It matters because richer file information can reduce confusion about setup, but it still does not remove the need to check scale, mesh health, and print settings.",
      "Students often think a newer file format automatically means the print is ready.",
      "The workflow still needs evidence that the model opens correctly, is the right size, and suits the printer and material.",
      "Open the 3MF in a slicer and check whether scale, orientation, and supports make sense.",
      "A 3MF may preserve useful setup information, but a bad mesh or wrong orientation can still cause a failed print.",
      "Compare the 3MF in the slicer against your intended size and function.",
      "Good. You are using the file format as evidence, not as automatic approval.",
      ["STL", "slicer", "scale", "orientation", "supports"],
      "What print setup information does your 3MF still need you to verify?"
    ),
    slicer: conceptGuide(
      ["slicer", "slicing", "slice", "print layers", "layer preview"],
      "Slicer",
      "A slicer is the software that turns a 3D model into layers and printer instructions.",
      "It matters because the printer needs layer paths, support decisions, orientation, infill, wall settings, material settings, and estimated print time.",
      "Students often think exporting an STL is the final check.",
      "The slicer is where you see whether the model can actually become printable machine instructions.",
      "Preview the layers and look for missing geometry, scale problems, unsupported overhangs, and strange toolpaths.",
      "A model can look complete in CAD but show gaps or impossible overhangs in the slicer preview.",
      "Open the model in a slicer and inspect the first few layer previews before submitting.",
      "Good. You are checking the print process, not only the model shape.",
      ["STL", "manifold", "supports", "orientation", "infill"],
      "What does the slicer preview reveal that CAD view might hide?"
    ),
    manifold: conceptGuide(
      ["manifold", "non manifold", "watertight", "printable mesh"],
      "Manifold geometry",
      "A manifold model is fully closed and readable as one printable volume.",
      "It matters because the slicer needs a clear inside and outside to generate layers correctly.",
      "Students often think a model is printable just because it looks solid on screen.",
      "The slicer reads mesh logic, not visual appearance alone.",
      "Run a mesh check and repair holes, flipped faces, or self-intersections before upload.",
      "A tiny hole can break print preparation even when the model looks perfect in shaded view.",
      "Check whether your model is truly watertight before you export again.",
      "Great. That means you are checking printability, not only shape.",
      ["STL", "supports", "orientation", "mesh repair"],
      "Why does a slicer need a clear inside and outside?"
    ),
    supports_orientation: conceptGuide(
      ["supports", "support", "orientation", "overhang", "overhangs", "print orientation"],
      "Supports and orientation",
      "Supports and orientation decide how the part sits during printing and whether overhanging features can be built cleanly.",
      "It matters because gravity, layer bonding, and support removal all affect print success and surface quality.",
      "Students often think the default print orientation is always fine.",
      "A good print setup balances strength, support needs, finish quality, and print time.",
      "Rotate the model and ask which face should be strongest, cleanest, or easiest to support.",
      "A hook printed sideways may look efficient on screen but become weaker than a version printed flat or reinforced differently.",
      "Check one feature with overhang or load and decide whether the orientation still makes sense.",
      "Nice. You are now preparing the print for real conditions, not only geometry.",
      ["manifold", "overhang", "strength", "slicer"],
      "What does your current orientation optimise: support, strength, or surface finish?"
    ),
    infill: conceptGuide(
      ["infill", "fill density", "print infill"],
      "Infill",
      "Infill is the internal structure printed inside the outer walls of a 3D print.",
      "It matters because it changes strength, weight, print time, and material use.",
      "Students often think more infill is always better.",
      "The best infill is the one that matches the function of the part, not the highest percentage possible.",
      "Ask what the part needs to survive in use before increasing infill.",
      "A display model and a load-bearing bracket do not need the same internal structure.",
      "Decide whether your part needs light support, balanced strength, or heavy-duty performance.",
      "Good. That means you are matching print settings to purpose.",
      ["walls", "orientation", "prototype", "material use"],
      "What job does your current part need its infill to do?"
    ),
    scale_dimensions: conceptGuide(
      ["scale", "dimensions", "dimension", "sizing", "measurement", "units"],
      "Scale and dimensions",
      "Scale and dimensions tell other people and machines how large the CAD design is meant to be.",
      "It matters because a design that communicates the wrong size is still wrong, even if the shape looks correct.",
      "Students often think a visually proportional model is enough.",
      "The workflow needs evidence of real size, units, and intended measurement.",
      "Check the units, then confirm the main dimensions you would use to explain the design to another person.",
      "An STL with no dimension screenshot can still be the right shape but the wrong size.",
      "State the most important width, height, or depth of your design right now.",
      "Great. You are treating size as part of communication, not just appearance.",
      ["orthographic drawing", "technical communication", "material thickness", "units"],
      "Which measurement would another maker need first to reproduce your design?"
    ),
    design_intention: conceptGuide(
      ["design intention", "design intent", "intention box", "purpose statement", "success criteria"],
      "Design intention",
      "Design intention explains what the object is meant to do, who it is for, and why the chosen process and material make sense.",
      "It matters because technicians and teachers need to review the purpose of the work, not just the attached file.",
      "Students often write what the object looks like instead of what it needs to achieve.",
      "The workflow needs enough intention to judge machine choice, material fit, scale, and success criteria.",
      "Write one sentence for purpose, one for material/process choice, and one for what successful fabrication should show.",
      "A note like \"keychain\" is weak; \"a 3mm plywood keychain that must fit a 25mm ring and hold engraved initials\" gives review evidence.",
      "Add the purpose, material/process reason, and one success criterion before submitting.",
      "Good. You are making the fabrication decision easier to understand.",
      ["brief", "material choice", "success criteria", "review evidence"],
      "What should a reviewer understand about your object before opening the file?"
    ),
    pre_submit_check: conceptGuide(
      ["pre-submit", "pre submit", "pre-submit check", "pre submit check", "before upload check", "before submit check"],
      "Pre-Submit Check",
      "Pre-Submit Check is the step where you catch likely fabrication problems before uploading for review.",
      "It matters because fixing one clear issue before submission saves queue time, material, and return/revision loops.",
      "Students often treat it as a blocker instead of a preparation tool.",
      "The workflow needs you to understand the most likely issue, check file evidence, and decide whether to revise or submit.",
      "Pick the machine pathway, then check the file detail most likely to cause a return.",
      "For laser, that might be vector paths or colour rules; for 3D print, it might be scale, manifold geometry, or supports.",
      "Run the Pre-Submit Check and ask about the first issue you do not understand.",
      "Good. You are using the check as learning evidence, not just a gate.",
      ["Learn", "Check", "Submit", "issue code", "file evidence"],
      "What one file detail should you check before upload?"
    ),
    orthographic: conceptGuide(
      ["orthographic", "orthographic drawing", "front view", "side view", "top view"],
      "Orthographic drawing",
      "Orthographic drawing shows a design from clear flat views so size and position can be read accurately.",
      "It matters because fabrication needs precise communication, not only a convincing view.",
      "Students often use a pictorial view when the task actually needs dimensions and alignment.",
      "Orthographic views are for accuracy and checking, not for drama.",
      "Ask whether another person could make the object from this drawing without guessing hidden size relationships.",
      "A front, top, and side view let you dimension a box far more clearly than one attractive perspective.",
      "Choose one missing view that would make your drawing easier to build from.",
      "Nice. You are using drawing as instruction, not only illustration.",
      ["isometric drawing", "dimensions", "technical communication", "projection"],
      "When would orthographic be more useful than an isometric view?"
    ),
    isometric: conceptGuide(
      ["isometric", "isometric drawing", "3d drawing"],
      "Isometric drawing",
      "Isometric drawing shows form and structure in a way that helps someone picture the object in 3D.",
      "It matters because it can help explain how parts relate, especially early in a project or when introducing an idea.",
      "Students often assume isometric views are enough for full fabrication communication.",
      "Isometric is helpful for form, but not the clearest choice for precise dimension checking.",
      "Use it when you want to show overall form, then switch to orthographic when exact size or position matters.",
      "An isometric box drawing helps someone understand the object, but not necessarily cut every panel accurately.",
      "Say whether your current drawing needs form explanation or precise making information most.",
      "Good. You are choosing the view based on the communication goal.",
      ["orthographic drawing", "technical communication", "form", "exploded view"],
      "What does your current audience need more: form or precise dimensions?"
    ),
    exploded_view: conceptGuide(
      ["exploded view", "exploded drawing", "assembly drawing"],
      "Exploded view",
      "An exploded view shows how parts separate and relate before assembly.",
      "It matters because it helps communicate structure, part order, and how the build comes together.",
      "Students often use exploded views as decoration instead of as a clear communication tool.",
      "A useful exploded view makes assembly logic easier to understand at a glance.",
      "Check whether the spacing, order, and labels help another person understand how the object goes together.",
      "A kit-of-parts lamp benefits from an exploded view because the build sequence matters.",
      "Explain one thing your exploded view helps a maker understand faster.",
      "Great. That means the view is doing communication work, not only filling space.",
      ["assembly", "technical communication", "isometric drawing", "prototype"],
      "What build relationship becomes clearer in an exploded view?"
    ),
    technical_communication: conceptGuide(
      ["technical communication", "design communication", "communicate design"],
      "Technical communication",
      "Technical communication is the set of drawings, dimensions, labels, and explanations that let someone else understand and make the design correctly.",
      "It matters because good ideas fail in fabrication when the communication is unclear.",
      "Students often think a design only needs to look impressive.",
      "The workflow rewards communication that reduces guesswork.",
      "Ask whether another person could build, inspect, or fix the work using what you have shown.",
      "A labelled orthographic drawing often teaches more than a stylish render with no dimensions.",
      "Choose one place where clearer communication would prevent confusion.",
      "Good. You are improving judgement, not only presentation.",
      ["orthographic drawing", "dimensions", "annotation", "workflow"],
      "What does your current file communicate well, and what still needs evidence?"
    ),
    prototype_iteration_testing: conceptGuide(
      ["prototype", "iteration", "testing", "test cut", "prototype and iteration"],
      "Prototype, iteration, and testing",
      "Prototyping and iteration mean trying, checking, and improving before you commit to the final version.",
      "It matters because good DT work grows through evidence, not one perfect first attempt.",
      "Students often think testing means the first design failed.",
      "Testing is part of strong design judgement because it gives you real information before final production.",
      "Run one small test that answers one real question about fit, strength, or communication.",
      "A kerf test strip is not wasted time; it is evidence that helps the final object work better.",
      "Name one small test that would remove uncertainty from your current design.",
      "Great. That means you are using evidence to improve the next decision.",
      ["evaluation", "reflection", "fit", "pre-submit"],
      "What is the smallest test that would teach you the most right now?"
    ),
    evaluation: conceptGuide(
      ["evaluation", "evaluate", "reviewing my design"],
      "Evaluation",
      "Evaluation is the process of judging how well the design met its purpose and what should improve next.",
      "It matters because you build stronger judgement when you connect evidence back to your design choices.",
      "Students often think evaluation only happens at the very end.",
      "Useful evaluation happens during the workflow, especially after checks, tests, and returned issues.",
      "Ask what evidence you have, what it shows, and what next decision it changes.",
      "A returned issue is not just a problem; it is also evaluation evidence about what the file still does not communicate clearly.",
      "Name one real piece of evidence from your current workflow.",
      "Nice. You are using evidence to guide improvement rather than guessing.",
      ["reflection", "testing", "iteration", "evidence"],
      "What evidence from this build should shape your next move?"
    ),
    fabrication_workflow: conceptGuide(
      ["fabrication workflow", "workflow", "making workflow", "dt workflow"],
      "Fabrication workflow",
      "The fabrication workflow is the sequence from understanding and preparing a design to checking, making, improving, and reflecting.",
      "It matters because each stage asks a different question from you.",
      "Students often jump straight to submission or machine time before the file is really ready.",
      "Good workflow turns mistakes into earlier checks instead of later failures.",
      "Ask yourself what stage you are in right now: understand, check, submit, improve, or reflect.",
      "If you are still fixing line logic, you are not at the final submit stage yet.",
      "Name the stage you are currently in.",
      "Great. That helps you choose the right next action instead of rushing ahead.",
      ["pre-submit", "reflection", "revision", "technical communication"],
      "What stage of the workflow are you really in right now?"
    ),
    pre_submit: conceptGuide(
      ["pre-submit", "pre submit", "before upload", "before submit", "why pre-submit matters"],
      "Pre-submit checking",
      "Pre-submit checking is the moment where you inspect whether the file is ready for the machine and the workflow.",
      "It matters because learning before failure is faster, calmer, and more efficient than only fixing returned work.",
      "Students often think pre-submit checking is just an admin hurdle.",
      "A good pre-submit check catches misunderstandings while they are still easy to fix.",
      "Check one likely issue, learn one key term, and only then decide whether to upload.",
      "Confirming line colour or print orientation before upload can save an entire revision loop later.",
      "What is the single most likely issue you should check before you upload?",
      "Good. That means you are using pre-submit as part of learning, not only compliance.",
      ["workflow", "issue preview", "self-check", "submission"],
      "What one thing should you verify before your next upload?"
    ),
    reflection: conceptGuide(
      ["reflection", "why reflection matters", "reflect", "reflective practice"],
      "Reflection",
      "Reflection is the short step where you turn what happened into a better next decision.",
      "It matters because learning stays shallow unless it changes what you check or do next time.",
      "Students often think reflection means writing a long paragraph after everything is done.",
      "Useful reflection is brief, specific, and connected to the next build move.",
      "Finish the sentence: before my next submission, I will check ___.",
      "If you learned that text must be converted to curves, the reflection should become a future pre-submit check, not just a note.",
      "Turn one lesson from today into a next-time action.",
      "Great. That means the mistake is becoming judgement, not just memory.",
      ["evaluation", "next step", "pre-submit", "revision"],
      "What will you check earlier next time because of this issue?"
    ),
  };

  const LEARNING_PATHWAY_GUIDES = {
    dt_foundations: learningPathwayGuide(
      ["teach me the dt foundations i should know before a fabrication submission", "dt foundations before fabrication submission", "dt foundations before fabrication", "teach me dt foundations", "what foundations before submission", "dt foundations"],
      "DT foundations before you submit",
      "Teach me the DT foundations I should know before a fabrication submission.",
      "DT foundations before fabrication submission",
      ["CAD vs CAM", "vector vs raster", "line colour", "open paths", "dimensions", "material thickness", "kerf and tolerance", "STL and manifold", "support and orientation", "checking before upload"],
      "Before a fabrication submission, focus on what the machine can actually read, not only what looks right on screen.\n1. CAD vs CAM: CAD is where you design; CAM is how the file becomes machine instructions such as cut paths, toolpaths, slicing, or print paths.\n2. Vector vs raster: laser cutters need editable vector paths for cutting. Raster images are pixels, so they are mainly for engraving or reference.\n3. Laser line rules: line colour, line weight, closed paths, duplicate lines, and text converted to curves tell the laser what to cut, engrave, or ignore.\n4. Size and dimensions: check the real size, scale, key measurements, and whether another person could understand the part from the drawing.\n5. Material fit: material thickness, kerf, and tolerance affect whether slots, tabs, joints, and press-fit parts actually work after cutting.\n6. 3D print readiness: STL or 3MF files need correct scale, wall thickness, and manifold/watertight geometry so the slicer knows what is solid.\n7. Print setup: support, orientation, overhangs, and infill affect strength, surface quality, time, and whether the print succeeds.\n8. Before upload: run one calm check for the correct machine, explain the likely issue in your own words, then submit or revise.",
      "Can I explain what the machine will actually read from my file?",
      "Run the Pre-Submit Check, then ask me about any concept you are unsure about."
    ),
    laser_cutting_basics: learningPathwayGuide(
      ["teach me the laser cutting basics before i submit", "laser cutting basics", "laser cut basics", "laser-ready file checklist", "walk me through a laser-ready file checklist", "open laser pathway"],
      "Laser cutting basics",
      "Teach me the laser cutting basics before I submit.",
      "Laser cutting basics before submission",
      ["vector paths", "line colour", "line weight", "open paths", "double lines", "text to outlines", "kerf", "material thickness", "safe layout"],
      "A laser cutter follows vector paths. It does not understand your drawing like a human; it follows line instructions. Your file should have clean closed paths, correct line colours, correct line weights, no duplicated lines, and text converted to outlines.\nCommon mistakes: red or cut lines are missing or wrong; text is still a font instead of outlines; shapes have small gaps or open paths; double lines cause repeated cutting; slots ignore material thickness or kerf.",
      "Could the laser follow every cut line without guessing?",
      "Use Pre-Submit Check -> Laser Cut, then inspect line colour, closed paths, and text outlines."
    ),
    three_d_printing_basics: learningPathwayGuide(
      ["teach me the 3d printing basics before i submit", "3d printing basics", "3d print basics", "3d printability self-check", "walk me through a 3d printability self-check", "open print pathway"],
      "3D printing basics",
      "Teach me the 3D printing basics before I submit.",
      "3D printing basics before submission",
      ["STL", "manifold", "watertight geometry", "scale", "wall thickness", "orientation", "supports", "infill", "overhangs", "print time"],
      "A 3D printer builds your model layer by layer. The slicer must understand what is inside and outside the shape, so the model should be manifold, correctly scaled, and thick enough to print.\nCommon mistakes: the STL has holes or non-manifold geometry; the model is too thin; scale is wrong; overhangs need support; poor orientation makes the print weak or messy.",
      "Would the slicer know what is solid and what is empty?",
      "Use Pre-Submit Check -> 3D Print, then check scale, wall thickness, manifold geometry, and support orientation."
    ),
    cad_cam_workflow: learningPathwayGuide(
      ["explain cad vs cam for dt fabrication", "teach me the journey from cad to cam in simple dt language", "cad cam workflow", "cad vs cam", "difference between cad and cam"],
      "CAD vs CAM",
      "Explain CAD vs CAM for DT fabrication.",
      "CAD and CAM workflow",
      ["CAD", "CAM", "toolpaths", "slicing", "machine-readable setup"],
      "CAD means Computer-Aided Design. It is where you create and edit the design. CAM means Computer-Aided Manufacturing. It is where the design becomes machine instructions, such as toolpaths, cut settings, slicing, or print paths.\nImportant point: a CAD file can look correct but still not be CAM-ready. In laser cutting, a drawing becomes machine-readable only when paths, colours, and line weights are correct. In 3D printing, a model becomes printable only when it is manifold, scaled, and suitable for slicing.",
      "Have I only drawn the object, or have I also checked how the machine will make it?",
      "Name one machine-facing decision your file still needs before upload."
    ),
    vector_vs_raster: learningPathwayGuide(
      ["explain vector and raster for laser cutting", "vector vs raster", "vector and raster", "vector raster"],
      "Vector vs raster for laser cutting",
      "Explain vector and raster for laser cutting.",
      "Vector and raster laser logic",
      ["vector", "raster", "paths", "nodes", "pixels", "engraving"],
      "A vector is made from paths and points. Laser cutters can follow vector lines for cutting. A raster image is made from pixels. Raster content can be useful for engraving or images, but it is not usually a precise cut path.\nWhy it matters: if you submit a picture of a shape instead of vector geometry, the laser may not know where to cut.",
      "Are my cut lines real editable paths, not just an image?",
      "Open the file and check whether the cut shape can be edited with nodes or curves."
    ),
    kerf_tolerance_material: learningPathwayGuide(
      ["teach me kerf, tolerance, and material thickness", "kerf tolerance material thickness", "kerf and fit", "materials, tolerance, and workflow constraints", "material thickness tolerance"],
      "Kerf, tolerance, and material thickness",
      "Teach me kerf, tolerance, and material thickness.",
      "Kerf, tolerance, and fit",
      ["kerf", "tolerance", "material thickness", "slot width", "tab fit", "joint fit"],
      "Kerf is the small amount of material removed by the laser cut. Tolerance is the allowed difference between your intended size and the real size. Material thickness is the actual thickness of the sheet material, which affects slots, tabs, joints, and fit.\nWhy it matters: if a slot is designed exactly the same size as the material thickness, it may be too tight or too loose because of kerf and material variation.",
      "Have I measured the real material and allowed for fit?",
      "Before submitting a joint, check slot width, tab size, kerf, and material thickness."
    ),
    technical_drawing: learningPathwayGuide(
      ["explain orthographic and isometric drawing", "explain orthographic and isometric drawing for dt fabrication", "orthographic vs isometric", "technical drawing", "dt drawing and technical representation support fabrication", "drawing and representation"],
      "Orthographic and isometric drawing",
      "Explain orthographic and isometric drawing for DT fabrication.",
      "Technical drawing for fabrication communication",
      ["orthographic", "isometric", "dimensions", "technical communication", "visualisation"],
      "Orthographic drawing shows front, top, and side views. It is best for exact dimensions. Isometric drawing is a 3D-looking view that shows width, height, and depth together. It is best for visualising form.\nWhy it matters: before fabrication, you need to communicate both appearance and dimensions. Isometric helps people understand shape; orthographic helps people make it accurately.",
      "Can someone understand both what my object looks like and what size it should be?",
      "Add or check one view that proves the important dimensions before you upload."
    ),
    file_returned: learningPathwayGuide(
      ["why was my file returned", "why was my work returned", "why returned", "file returned"],
      "Why your file was returned",
      "Why was my file returned?",
      "Returned file learning loop",
      ["revision", "issue code", "machine-readable geometry", "review", "resubmit"],
      "A file is usually returned because the machine or reviewer cannot safely or accurately produce it yet. Possible reasons include open paths, wrong line colours or line weights, text not converted, duplicate lines, non-manifold STL geometry, thin models, support or orientation issues, or unclear dimensions and material thickness.\nThis is not failure. It is a revision point.",
      "Can I name the exact issue and the DT concept behind it?",
      "Open Revision Clinic, read the issue, learn the concept, fix the file, and resubmit."
    ),
    pre_submit_checking: learningPathwayGuide(
      ["how should i check my file before uploading", "what should i check before upload", "check my file before upload", "before upload", "before uploading", "pre-submit checking"],
      "Five-minute check before upload",
      "How should I check my file before uploading?",
      "Pre-submit file readiness",
      ["vector paths", "line colour", "text outlines", "kerf", "STL", "manifold", "scale", "wall thickness", "supports"],
      "Use the 5-minute check.\nFor laser cutting: are paths vector, are cut and engrave colours correct, are paths closed, is text converted, are there duplicate lines, and have you considered kerf and material thickness?\nFor 3D printing: is the STL manifold, is scale correct, are walls thick enough, does orientation make sense, are supports needed, and is print time reasonable?",
      "If I were the machine, would I know exactly what to do?",
      "Run the matching Pre-Submit Check, then inspect the first issue instead of guessing."
    ),
    revision_and_reflection: learningPathwayGuide(
      ["help me learn from my fabrication mistake", "learn from mistakes", "learn from my mistake", "common dt mistakes", "repeatable self-check habit", "turn common dt mistakes into a repeatable self-check habit", "revision and self-check habits", "calm mini-lesson on revision and self-check habits", "repeated fabrication returns", "what i should revise next"],
      "Learn from a fabrication mistake",
      "Help me learn from my fabrication mistake.",
      "Revision and reflection loop",
      ["issue naming", "DT concept", "root cause", "recheck", "reflection"],
      "Use five small steps:\n1. Name the issue.\n2. Connect it to a DT concept.\n3. Fix the cause, not only the symptom.\n4. Recheck the file.\n5. Write one reflection for next time.\nMistakes are part of design iteration. The aim is not to avoid every mistake, but to understand and improve.",
      "Can I explain the cause of the mistake, not just the edit I made?",
      "Open Revision Clinic, retry the quick check, then save one next-time reflection."
    ),
    next_learning_move: learningPathwayGuide(
      ["what should i focus on next in my learning journey", "choose the next dt fabrication skill", "good dt starting point", "one calm next move", "current dt workflow in the studio", "dt learning studio home page", "lessons that best fit my next dt build", "recommended next concept", "what should i review next", "strengthen fabrication judgement"],
      "Choose your next DT learning move",
      "What should I focus on next in my learning journey?",
      "Personal next-step learning pathway",
      ["CAD/CAM", "machine-readable geometry", "pre-submit checking", "revision evidence", "reflection"],
      "Choose one next move that makes your next fabrication decision stronger. Start with the concept that is closest to the file you are working on: CAD/CAM if you are preparing machine instructions, vector/raster or line colour if it is a laser file, kerf/tolerance/material thickness if parts need to fit, and STL/manifold/support orientation if it is a 3D print.\nKeep it small: learn one term, check one piece of evidence in the file, then decide whether to submit, revise, or ask for help.",
      "Can I name the one DT concept that will most improve my next upload?",
      "Open Study Studio for the concept, then run Pre-Submit Check before you upload."
    ),
    stream_one: learningPathwayGuide(
      ["how does readyloop fit airea stream 1", "readyloop fit airea stream 1", "stream 1", "airea stream 1"],
      "How ReadyLoop fits AIREA Stream 1",
      "How does ReadyLoop fit AIREA Stream 1?",
      "Competition framing",
      ["GenAI integration", "existing workflow", "formative feedback", "human oversight"],
      "ReadyLoop fits Stream 1 because it integrates GenAI into an existing educational workflow. It is not just a chatbot. It adds AI-supported explanation, revision, and reflection into a real DT submission platform.\nIt improves engagement, formative feedback, equity of support, practical learning, and teacher/technician efficiency.",
      "Is the AI supporting learning rather than making final decisions?",
      "Use the Overview page to show the embedded workflow and responsible AI boundary."
    ),
    ai_grading_boundary: learningPathwayGuide(
      ["is ai grading me", "does ai grade", "is the ai grading", "ai grading"],
      "AI is not grading you",
      "Is AI grading me?",
      "Responsible AI boundary",
      ["bounded coach", "human judgement", "formative feedback"],
      "No. The AI coach does not grade you. It helps you understand concepts, check your thinking, and prepare better work. Teachers and technicians keep final judgement for learning, safety, review, approval, and production decisions.",
      "Am I using the coach for understanding rather than as a final decision-maker?",
      "Use the coach to understand one concept, then let the normal human review workflow continue."
    ),
  };

  const SUPPORT_GUIDE_LIBRARY = {
    study_progress_next: supportGuide(
      ["what should i learn next", "what is my next move", "what lesson should i open", "how do i improve my confidence", "how do i get to 100% ready", "what should i learn now", "what should i do next based on my progress"],
      "Choose one concept that directly improves your next fabrication decision, not a long list of topics.",
      "Check the page you are on and any active issue codes: Study Studio means learn one concept, Pre-Submit means check one file detail, Revision Clinic means fix the cause of one returned issue.",
      "Progress-aware learning",
      "Start with CAD/CAM if you are unsure, then move to vector/raster or STL/manifold depending on the machine.",
      "Readiness and confidence signals are not grades; they are prompts for one useful next action."
    ),
    five_minute_study_plan: supportGuide(
      ["give me a 5-minute study plan", "give me a 5-minute plan", "5 minute study plan", "5-minute plan", "five-minute study plan", "give me a five-minute study plan", "quick study plan"],
      "Use a five-minute DT study loop: learn one term, check one example, answer one question, then name one action before upload.",
      "Check whether your current page is Learn, Check, Submit, Revise, or Reflect so the plan matches the workflow step.",
      "Five-minute learning loop",
      "Minute 1: define the term. Minutes 2-3: connect it to a real file issue. Minute 4: answer a quick check. Minute 5: write the next file check.",
      "Keep it formative: the aim is better DT judgement, not a score."
    ),
    quiz_cam_foundations: supportGuide(
      ["quiz me", "quiz me on this concept", "quiz me on cam foundations", "quiz me on cam", "test me on cam foundations", "quick check on cam foundations", "can you quiz me"],
      "Quick CAM foundations quiz: CAD creates or edits the design; CAM prepares how the machine will make it.",
      "Check this question: A file looks correct on screen, but the toolpath depth is wrong. Is that mainly a CAD issue or a CAM issue?",
      "CAM foundations",
      "Answer: CAM, because the problem is in the machine preparation or toolpath setup, not only the drawn shape.",
      "Next action: explain one CAM setting you would check before upload."
    ),
    readiness_percentage: supportGuide(
      ["why am i 78% ready", "why am i 78 percent ready", "why am i not 100% ready", "why am i not 100 percent ready", "why am i ready", "why is my readiness", "readiness score", "confidence score", "why am i 56% ready", "why am i 56 percent ready", "why am i not ready to submit"],
      "The readiness percentage is a learning signal, not a grade or approval.",
      "It reflects visible evidence such as completed checks, open issue codes, returned-work history, reflection evidence, and whether a current blocker still needs revision.",
      "Readiness signal",
      "Use the number to choose one next action: if it is below 80%, open the most relevant concept or run Pre-Submit Check again.",
      "A technician still makes the final fabrication review decision."
    ),
    revise_first: supportGuide(
      ["what should i revise first", "what should i fix first", "what should i review before resubmit", "what should i revise next", "where should i start revising"],
      "Revise the first machine-readable blocker before changing appearance or adding detail.",
      "Check the issue code: open paths, text not converted, wrong line colour, missing dimensions, non-manifold STL, or support orientation each points to a different DT concept.",
      "Revision priority",
      "Open Revision Clinic, understand the first issue, fix the cause, recheck the file, then write one next-time reflection.",
      "AI can explain the issue; a teacher or technician still decides whether the revised file is ready."
    ),
    safe_school_use: supportGuide(
      ["is this safe for school use", "is the system safe for school use", "what mode is active", "where are submissions stored", "is drive connected", "are emails sent", "what does the audit log record"],
      "ReadyLoop is safe for school use only when the deployment mode, role access, Sheet, Drive, Gmail, and audit configuration are deliberately set.",
      "Check the Admin safeguards: PUBLIC_DEMO uses sample/session data; SCHOOL_INTERNAL requires authorised users and configured Google Workspace resources.",
      "Operational safety",
      "Before rollout, run the config health check and test with staff/test accounts before enabling real notifications.",
      "Public demo data stays separate from production records."
    ),
    next_learning_focus: supportGuide(
      ["what should i focus on next in my learning journey", "focus on next in my learning journey", "choose the next dt fabrication skill", "good dt starting point", "one good dt starting point", "one calm next move", "dt learning studio home page", "lessons that best fit my next dt build", "what should i review next", "strengthen fabrication judgement", "strengthen concept confidence"],
      "Start with one small learning move that makes your next file easier for the machine and reviewer to understand.",
      "Check which stage you are in: Learn, Check, Submit, Revise, or Reflect. Then choose one concept that matches that stage.",
      "Learning pathway selection",
      "If you are unsure, begin with DT foundations, then run Pre-Submit Check before upload.",
      "If a current returned issue exists, start in Revision Clinic instead of opening a new topic."
    ),
    submission_flow_learning: supportGuide(
      ["how to use this guided upload flow", "what to learn before i finish this upload", "what should i learn before i finish this upload", "guided upload flow", "open learning guide", "ask upload guide"],
      "Use the guided upload flow as a learning checkpoint, not just a form. Confirm the machine, file type, material or filament, and the one DT concept most likely to affect fabrication.",
      "Check whether the file is machine-readable: vectors and line rules for laser cutting, or STL/3MF scale and mesh health for 3D printing.",
      "Guided submission workflow",
      "Fill the required fields, run the relevant pre-submit check, then write one short note about what you checked before upload.",
      "If a required field is unclear, ask about that exact field before submitting."
    ),
    laser_visual_failure: supportGuide(
      ["why a laser file can look fine but still fail fabrication", "why can a laser file look fine but still fail fabrication", "file can look fine but still fail fabrication", "looks fine but still fail", "looks correct on screen but fail", "laser file looks fine"],
      "A laser file can look correct on screen but still fail because the machine reads paths, colours, line weights, and geometry rules rather than your visual intention.",
      "Check whether cut lines are true vectors, paths are closed, text is converted to outlines, duplicate lines are removed, and line colours match the workshop rule.",
      "Machine-readable laser geometry",
      "Open the Laser Cut pre-submit check and inspect the first highlighted path or colour issue before uploading.",
      "If the file still looks right to you, ask the workshop about the exact line or path the machine may misread."
    ),
    feedback_understanding: supportGuide(
      ["help me understand the feedback on", "understand the feedback on", "help me understand my feedback", "feedback on my returned work"],
      "Read feedback as one fixable DT concept first, not as a judgement about the whole project.",
      "Check the issue code or technician note and decide whether it is about CAD communication, CAM setup, material fit, printability, or self-check habits.",
      "Issue-to-concept revision",
      "Open Revision Clinic, learn the term behind the first issue, then fix and recheck that cause before changing anything else.",
      "If the note is still unclear, draft a short workshop question naming the exact issue code."
    ),
    repeated_issue_family: supportGuide(
      ["what issue family keeps repeating in my work", "issue family keeps repeating", "repeating issue family", "which issue family repeats", "what pattern keeps repeating in my work"],
      "Look for the repeated family behind the issues: laser path logic, text conversion, line colour, material fit, STL mesh health, or support/orientation.",
      "Check the latest issue tags and ask which concept would have helped you catch the problem before upload.",
      "Pattern-based self-check",
      "Choose one repeated family and turn it into a next-time sentence: Before I upload, I will check ___.",
      "If different issue families appear, start with the one that blocks fabrication rather than the easiest cosmetic fix."
    ),
    teacher_quick_check_generation: supportGuide(
      ["create three quick-check questions for", "create three quick check questions for", "quick-check questions for cam foundations", "quick check questions for cam foundations"],
      "Use three short questions: one vocabulary question, one spot-the-mistake question, and one transfer question students can apply to their next file.",
      "Check that each question tests the misconception, not memory of a long definition.",
      "Formative quick check",
      "For CAM foundations: ask what turns CAD into machine instructions, what setting/path could stop the machine reading the file, and what the student should verify before upload.",
      "Use the answers to choose a reteach move, not to grade students automatically."
    ),
    teacher_issue_pattern: supportGuide(
      ["explain this repeated issue pattern for a teacher", "teacher repeated issue pattern", "rank concept gaps from issue-code patterns", "what misconception should i reteach first", "what should i reteach from these class signals", "what should i reteach", "class signals", "use workshop feedback as ib design technology teaching evidence", "without overgrading fabrication mistakes", "how should i follow up with students who have repeated open-path issues", "repeated open-path issues", "repeated open path issues"],
      "Treat repeated issue codes as teaching evidence, not grades. Pick the pattern that blocks the most students from preparing files independently.",
      "Check whether the pattern is CAD communication, CAM preparation, material fit, printability, or self-check habits.",
      "Teacher reteach signal",
      "Turn the pattern into one five-minute mini-lesson with a flawed example, one rule, and one student self-check.",
      "Use teacher judgement for follow-up; the AI can suggest wording but cannot assess students."
    ),
    teacher_mini_lesson: supportGuide(
      ["create a calm mini-lesson on revision and self-check habits", "draft a 5-minute mini-lesson for cam foundations", "plan mini-lesson", "create mini lesson", "5-minute mini-lesson", "mini lesson for cam", "revision and self-check habits for students with repeated fabrication returns"],
      "Use a five-minute structure: engage with one flawed file, model the machine/workflow rule, then ask students to write one next file check.",
      "Check that the lesson targets one misconception instead of trying to reteach the whole unit.",
      "Mini-lesson planning",
      "Use the draft in Teaching Studio, then ask students to save one reflection or before/after evidence.",
      "Keep it formative: the mini-lesson supports learning and does not generate grades."
    ),
    technician_feedback_language: supportGuide(
      ["how should a technician explain returned fabrication files", "explain this issue without approving or rejecting", "explain this issue code", "help me word a send-back message", "help me word a send back message", "draft a send-back message", "draft a send back message", "what issue code should i attach", "which issue code should i attach", "send this back calmly", "technician explain returned files", "technician issue code"],
      "A technician note should name the machine-readable blocker, attach the closest issue code, and give one student-friendly next check.",
      "Check whether the blocker is path logic, text conversion, line colour, duplicate lines, material fit, mesh health, or support orientation.",
      "Human-controlled fabrication review",
      "Write one calm sentence that explains the issue without approving, rejecting, grading, or changing production status automatically.",
      "The technician keeps the final review and production decision."
    ),
    admin_safeguard_context: supportGuide(
      ["admin safeguards", "what safeguards exist", "which safeguards exist", "role-based access", "demo privacy", "sample data", "readyloop explain admin safeguards", "school admin and competition judge", "responsible ai safeguards", "how is the public demo kept safe", "what should i check before sharing this demo", "before sharing this demo"],
      "ReadyLoop should be explained as a demo-safe Google Workspace learning layer with role boundaries, auditability, and human oversight.",
      "Check that public screens show sample data only, emails are masked where needed, and AI boundaries are visible.",
      "Responsible AI governance",
      "Use the Admin safeguards view to show that AI explains and coaches, but does not grade, approve, reject, fabricate, or replace staff.",
      "In production, keep role-based access, audit logs, and school data policies in place."
    ),
    laser_file_type: supportGuide(
      ["what file type should i upload for laser cutting", "what file type should i submit for laser cutting", "what file format should i submit for the laser cutter", "laser file type", "laser cutter file format"],
      "For laser cutting, upload the editable vector working file your workshop accepts, usually SVG, DXF, or the class template file.",
      "Check that cut paths are real vectors, not screenshots, and that colour and stroke rules are still editable.",
      "Vector file preparation",
      "Run the Laser Cut pre-submit check, then upload the working file rather than only a preview image.",
      "If your software exports several formats, ask the workshop which of SVG or DXF they prefer for that machine."
    ),
    print_file_type: supportGuide(
      ["what file type should i upload for 3d printing", "what file type should i submit for 3d printing", "3d print file type", "3d printing file format", "what file format for 3d print"],
      "For 3D printing, upload the printable model file, usually STL or 3MF, with enough dimension evidence to confirm scale.",
      "Open the export in a viewer or slicer and check size, manifold geometry, wall thickness, and orientation.",
      "Printable mesh export",
      "Use the 3D Print pre-submit check before upload so scale and mesh health are not left to guessing.",
      "If your model uses assemblies or colours, ask whether 3MF is preferred; otherwise STL is usually enough."
    ),
    laser_pre_submit_checklist: supportGuide(
      ["what should i check before laser cutting", "check before laser cutting", "before laser cutting", "laser cutting checklist", "laser pre-submit checklist"],
      "Before laser cutting, check that cut paths are real vectors, open paths are closed, duplicate lines are removed, text is converted to outlines, line colours match the workshop rule, and material thickness or kerf has been considered.",
      "Do not try to fix everything at once; inspect the one issue most likely to stop the machine reading the file.",
      "Laser file readiness",
      "Run the Laser Cut pre-submit check, then open the highlighted issue and answer the quick concept question before upload.",
      "If you still cannot tell whether a line will cut or engrave, ask the workshop team about that exact colour or layer."
    ),
    print_pre_submit_checklist: supportGuide(
      ["what should i check before 3d printing", "check before 3d printing", "before 3d printing", "3d printing checklist", "3d print checklist", "print pre-submit checklist"],
      "Before 3D printing, check scale, STL or 3MF export quality, manifold geometry, wall thickness, support need, orientation, overhangs, and infill.",
      "The slicer preview is your safest first check because it shows whether the model can become printable layers.",
      "3D print readiness",
      "Open the file in a slicer, fix one warning, then return to the 3D Print pre-submit check before upload.",
      "If the slicer warning is unclear, ask for help with the exact warning rather than changing every setting."
    ),
    format_preference: supportGuide(
      ["why does the workshop prefer svg", "why does the workshop prefer dxf", "why does the workshop prefer stl", "why svg dxf stl", "why prefer svg dxf stl"],
      "The workshop prefers machine-readable formats because they preserve geometry better than screenshots or flat previews.",
      "Check whether the file still contains paths for laser cutting or a printable mesh for 3D printing.",
      "Machine-readable format",
      "Choose the format that keeps the information the machine needs: vectors for laser, mesh geometry for 3D print.",
      ""
    ),
    screenshots: supportGuide(
      ["can i upload screenshots", "can i submit a screenshot", "is a screenshot ok", "screenshot as file"],
      "A screenshot is useful as evidence or a preview, but it is not enough as the main fabrication file.",
      "Check whether you also have the editable file that contains real paths, dimensions, or mesh geometry.",
      "Preview vs working file",
      "Attach the screenshot only if it helps explain the design, then upload the real working file for fabrication.",
      "If the screenshot is the only file you have, rebuild or export from the original design software first."
    ),
    pdf_file: supportGuide(
      ["what if my file is a pdf", "can i upload pdf", "is pdf ok", "pdf file for laser", "pdf submission"],
      "A PDF can sometimes show layout clearly, but it may flatten or hide the editable geometry the workshop needs.",
      "Check whether the PDF still opens as true vectors and whether text, scale, and line colours survive export.",
      "Editable fabrication data",
      "If possible, upload the original SVG, DXF, STL, 3MF, or class template alongside any PDF preview.",
      "If the teacher asked for PDF evidence, keep it as support evidence rather than the only fabrication file."
    ),
    file_too_large: supportGuide(
      ["what if my file is too large", "file too large", "upload too large", "large file upload"],
      "A file is usually too large because it contains heavy images, repeated geometry, or unnecessary hidden objects.",
      "Check embedded images, duplicate lines, unused artboards, and export quality settings before trying again.",
      "File cleanup",
      "Save a clean copy with only the fabrication-ready geometry and upload that version.",
      "If the clean file is still too large, ask the workshop which parts they need separated."
    ),
    multiple_files: supportGuide(
      ["what if i have multiple files", "multiple files", "more than one file", "several files"],
      "Multiple files are fine when each one has a clear purpose, but the workshop needs to know the order and relationship.",
      "Check that each file name describes the part, machine, and version, and that dimensions are consistent.",
      "Technical communication",
      "Upload the files together if the form allows it, or combine them into one clearly named folder or zip if your teacher permits.",
      "If the build depends on assembly order, include a short note explaining which part should be made first."
    ),
    filename: supportGuide(
      ["how should i name my file", "file name", "filename", "naming my file", "name my file"],
      "Use a file name that tells the workshop who it belongs to, what machine it uses, what part it is, and which version it is.",
      "Check that the name avoids vague labels like final_final and uses a version number instead.",
      "Version control",
      "Try this pattern: class-name_project_machine_part_v03.",
      "If you resubmit, increase the version number so the workshop can see which file is newest."
    ),
    submit_laser_file: supportGuide(
      ["how do i submit a laser cutting file", "submit a laser cutting file", "submit laser file", "laser cutting submission"],
      "Submit a laser cutting file by preparing the editable vector file, checking the laser rules, then uploading the file or Drive reference through Guided Submit.",
      "Check vector paths, closed outlines, line colour, line weight, text converted to outlines, material thickness, and kerf before you submit.",
      "Laser submission workflow",
      "Run Pre-Submit Check -> Laser Cut, add the project title/material/design intention, attach the vector file or Drive link, then submit for human review.",
      "The AI can explain likely issues, but the technician still reviews whether the file is safe and ready for production."
    ),
    submit_print_file: supportGuide(
      ["how do i submit a 3d printing file", "submit a 3d printing file", "submit 3d print file", "3d printing submission"],
      "Submit a 3D printing file by exporting a printable STL or 3MF, checking scale and mesh health, then uploading the file or Drive reference through Guided Submit.",
      "Check manifold geometry, wall thickness, orientation, supports, overhangs, infill, dimensions, and expected print time before upload.",
      "3D print submission workflow",
      "Run Pre-Submit Check -> 3D Print, attach the STL/3MF or Drive link, add a dimension screenshot/reference if needed, then submit for human review.",
      "The AI can coach preparation, but it cannot approve, reject, schedule, or fabricate the print."
    ),
    drive_link_reference: supportGuide(
      ["what google drive link should i attach", "what drive link should i attach", "google drive link", "drive link", "file reference"],
      "Attach the Drive link to the actual working fabrication file or a clearly named folder containing the working file and any required evidence.",
      "Check that the link is not just a screenshot unless the screenshot is only supporting evidence; the workshop needs vectors for laser or STL/3MF for 3D printing.",
      "File reference evidence",
      "Use a file or folder name that includes class, project, machine, part, and version, then paste the Drive link in Guided Submit.",
      "In the public demo, the link/reference is kept as safe demo data; production access should stay inside school-approved Drive permissions."
    ),
    real_school_submission: supportGuide(
      ["how do i submit real work", "submit real work", "school internal submission", "real school submission"],
      "In school-internal mode, submit real work through Guided Submit using your school account, project title, machine, material, design intention, and approved Drive file evidence.",
      "Check that ReadyLoop is configured for SCHOOL_INTERNAL mode with the approved Sheet, Drive folder, and authorised school users before real submissions are accepted.",
      "School-internal submission workflow",
      "Use a school-approved Drive link or upload path, then check Submissions for the saved status.",
      "Public demo submissions stay separate and do not write to real records."
    ),
    drive_file_location: supportGuide(
      ["where should my drive file be", "where should the drive file be", "drive file location", "where do i put my drive file"],
      "Your Drive file should stay in a school-approved folder where the workshop account or authorised technician can open it.",
      "Check sharing and file naming before submitting; a screenshot alone is not enough as the main fabrication evidence.",
      "Drive evidence access",
      "Confirm the technician can view the working file, then paste that Drive link in Guided Submit.",
      "The public demo stores only a safe file link/reference and does not expose private file contents."
    ),
    file_not_ready: supportGuide(
      ["what if my file is not ready", "file is not ready", "not ready to submit", "should i submit if my file is not ready"],
      "If your file is not ready, pause before uploading and fix the one issue most likely to block the machine.",
      "Check whether the problem is file type, vector geometry, line colour, material fit, STL mesh health, scale, or missing dimensions.",
      "Readiness checkpoint",
      "Run the relevant Pre-Submit Check, ask the coach about the exact concept, then submit only when you can explain what the machine will read.",
      "Asking for help is part of the workflow; it is better than sending a file the technician cannot safely review."
    ),
    missing_dimensions: supportGuide(
      ["what does missing dimensions mean", "missing dimensions", "dimensions missing", "dimension evidence"],
      "Missing dimensions means the reviewer cannot confirm the real size, scale, or key measurements needed to fabricate the part safely.",
      "Check whether your file includes a dimension screenshot, orthographic view, scale reference, or clear note for material thickness and fit.",
      "Dimension evidence",
      "Add one clear measurement view or screenshot, then resubmit with a short note explaining the intended size.",
      "The technician uses that evidence for human review; AI can only explain why dimensions matter."
    ),
    design_intention_box: supportGuide(
      ["what should i write in the design intention box", "design intention box", "write in design intention", "design intention"],
      "Write what the part is meant to do and what the workshop should understand before reviewing the file.",
      "Check that your note includes purpose, key material or fit requirement, and any important dimension or assembly relationship.",
      "Design intent",
      "Use one short sentence such as: 'This is a press-fit acrylic phone stand; the slots should fit 3 mm sheet material and the front face is engraved only.'",
      "Do not use the box to ask AI for approval; it helps the human reviewer understand your intended outcome."
    ),
    ai_file_check_boundary: supportGuide(
      ["can ai check my file fully", "can the ai check my file fully", "can ai fully check my file", "can ai check my whole file", "can ai check the whole file", "does ai check the file", "can ai inspect my file"],
      "No. The AI coach can explain likely file issues and help you prepare a checklist, but it does not fully parse or certify the fabrication file.",
      "Check the actual file in the right tool: vector editor for laser files, slicer or mesh viewer for 3D prints, and the ReadyLoop pre-submit check for common learning issues.",
      "Bounded AI support",
      "Use AI to understand one issue, then let the normal teacher/technician review decide whether the file is ready.",
      "Final review, approval, rejection, safety, and fabrication decisions stay with humans."
    ),
    after_submit: supportGuide(
      ["what happens after i submit", "after i submit", "what happens after submission", "what happens next after submit"],
      "After you submit, the request enters the workshop review queue with your file reference, material, design intention, and any pre-submit signals.",
      "Check the status in Submissions: submitted, needs fix, queued, approved, or completed. If it is returned, read the issue code as a learning step rather than a failure.",
      "Submission status loop",
      "Open Submissions after saving, then use Ask Coach or Revision Clinic if a reviewer adds an issue code.",
      "Teachers and technicians make the real review and production decisions; AI only helps you understand the next step."
    ),
    returned_and_resubmit: supportGuide(
      ["how do i know if technician returned it", "how do i know it was returned", "technician returned my submission", "what happens after technician sends it back", "after technician sends it back", "how do i complete a revision in the pilot", "complete a revision in the pilot", "why should i reflect before resubmitting", "reflect before resubmitting", "what changed from my original submission", "original submission changed", "how do i explain what i changed", "explain what i changed", "how do i revise my design", "revise my design", "why did my file get returned", "why was my file returned", "why did it get returned", "how do i resubmit after fixing", "how do i resubmit", "resubmit after fixing", "what should i do if my file is returned", "what should i do after my work is returned", "what does revision number mean", "revision number"],
      "A returned submission appears as needs fix with issue codes or technician notes.",
      "Check the first issue code and fix the cause in the original working file before uploading a clearer version; a revision number links the new upload back to the earlier returned submission and helps staff see what changed.",
      "Revision and resubmission",
      "Open Revision Clinic, learn the first issue, update the file, and save one reflection sentence about what you checked before resubmitting.",
      "A return is a revision step; technicians still decide when the corrected file is ready."
    ),
    reflection_after_feedback: supportGuide(
      ["what should i write in my reflection", "what should i write in reflection", "write my reflection", "reflection after feedback", "student reflection", "how do i reflect after returned work", "reflect after returned work"],
      "Write a short reflection that names the issue, the DT concept, and the next check you will use.",
      "Check that your reflection explains the cause, not only that you fixed the file.",
      "Reflection as learning evidence",
      "Use: 'The issue was ___. It matters because ___. Before I upload next time, I will check ___.'",
      "The reflection supports learning; it is not an automatic grade."
    ),
    status_meanings: supportGuide(
      ["what does approved mean", "what does queued mean", "what does in production mean", "approved mean", "queued mean", "in production mean", "why does a technician still review it", "why does a technician still review my file", "why does the technician still decide"],
      "Approved means a human reviewer has judged the submission ready to move forward. Queued means it is waiting for machine time. In production means the technician has started or assigned fabrication.",
      "Check the status chip and any reviewer note before assuming what you need to do next.",
      "Human-reviewed status",
      "Open Submissions and read the current status plus note.",
      "AI does not set approval, rejection, scheduling, or production decisions."
    ),
    saved_submission_receipt: supportGuide(
      ["did my submission get saved", "did it save", "is my submission saved", "what does my rl-demo id mean", "rl-demo id", "rl demo id"],
      "If you see an RL-DEMO ID on the receipt, your public-demo submission was saved in this browser session for the demo workflow.",
      "Check the receipt for the submission ID, file reference, material, design intention, and demo/test data mode.",
      "Demo submission receipt",
      "Go to Submissions or Technician view in the same browser session to see the demo item move through the workflow.",
      "RL-DEMO records do not write to the production dashboard, real Drive folders, or real student records."
    ),
    demo_email_boundary: supportGuide(
      ["why is this public demo not sending a real email", "why no real email", "was an email sent", "are real emails sent", "email preview not sent"],
      "The public demo does not send real email because it is designed for safe judging and presentation, not live student notification.",
      "Check the receipt or admin safeguards for the preview/status wording: it should say demo only or email not sent.",
      "Notification boundary",
      "Use the email preview as a demonstration of what the live school workflow could notify after staff configuration.",
      "Real Gmail notifications should only be enabled in a controlled school/test configuration."
    ),
    production_write_boundary: supportGuide(
      ["does this write to the production dashboard", "production dashboard records", "where are public demo submissions stored", "optional sheet persistence", "how does optional sheet persistence work", "browser session storage", "does public demo save real student records", "public demo save real student records", "save real student records", "does public demo save real student data", "does public demo write real student records"],
      "Public demo submissions are stored in browser session storage by default, so they do not change the production dashboard.",
      "Check whether optional demo/test Sheet persistence is explicitly configured; without that safe config, the backend returns a receipt only.",
      "Demo data boundary",
      "For a school prototype, configure a separate ReadyLoopDemoSubmissions Sheet and demo/test Drive folder before enabling persistence.",
      "Do not connect public competition submissions to real student production records."
    ),
    teacher_reteach: supportGuide(
      ["what misconception should i reteach", "which misconception should i reteach", "what concept is causing most returns", "which concept is causing most returns", "what should i reteach first", "what should i reteach from this week's submissions", "what should i reteach from this weeks submissions", "what should i review after pilot submissions", "review after pilot submissions", "how do i interpret revision chains", "interpret revision chains"],
      "Start with the misconception that is blocking students from preparing files independently, not simply the most recent submission.",
      "Check repeated issue families, open revision loops, and whether students can explain the DT term behind the fix.",
      "Misconception-led reteaching",
      "Use the Teacher learning pulse to pick one concept, then run a five-minute example that shows the wrong belief and the correct file logic.",
      "Do not treat the signal as a grade; it is a prompt for human teaching judgement."
    ),
    teacher_low_confidence: supportGuide(
      ["which students need follow-up", "which students need help", "support low confidence students", "students who need help", "how can i support low confidence students"],
      "Look for students with repeated revision loops, thin reflections, or no recent successful check after feedback.",
      "Check the pattern before intervening: is the problem file setup, concept vocabulary, or confidence asking for help?",
      "Evidence-based support",
      "Nudge the student toward one small next action: open the concept card, retry the check, or bring one issue to a teacher conference.",
      "Avoid using the AI response as a grade or ranking; it should guide a human support choice."
    ),
    teacher_mini_lesson: supportGuide(
      ["create a calm mini-lesson on revision and self-check habits", "revision and self-check habits for students with repeated fabrication returns", "draft a 5-minute mini-lesson for cam foundations", "plan mini-lesson", "create mini lesson", "5-minute mini-lesson", "mini lesson for cam"],
      "A strong five-minute reteach uses one flawed example, one machine/workflow rule, and one quick check.",
      "Check that the lesson targets a misconception such as 'a good-looking CAD file is already CAM-ready'.",
      "Misconception-led mini-lesson",
      "Use this structure: Engage for 1 minute, teach and model for 2 minutes, then check understanding for 2 minutes.",
      "Keep it formative: the aim is better next-file judgement, not a grade."
    ),
    teacher_nudge: supportGuide(
      ["write a supportive nudge", "draft a calm teacher nudge", "draft a calm nudge", "draft a calm nudge for a student who needs to revise a file", "student who needs to revise a file", "supportive nudge to a student", "nudge a student"],
      "A useful nudge names one issue, removes blame, and gives one next action before resubmission.",
      "Check that the message does not sound like a grade or punishment.",
      "Supportive teacher feedback",
      "Try: 'Your file is close. Please check CAM-01 first: can you explain which setting turns the drawing into machine instructions before you resubmit?'",
      "Escalate to a live conversation if the issue is about wellbeing, assessment, or project scope."
    ),
    teacher_issue_codes: supportGuide(
      ["how should i interpret repeated issue codes", "interpret repeated issue codes", "repeated issue codes", "use workshop feedback as ib dt teaching evidence"],
      "Repeated issue codes are teaching evidence when they show a shared misconception, not just individual mistakes.",
      "Check whether the pattern is about CAD communication, CAM preparation, material logic, or revision habits.",
      "Workshop feedback as teaching evidence",
      "Group the pattern into one reteach concept, then ask students to complete one self-check that transfers to their next file.",
      "Do not convert issue counts into grades; use them to choose human teaching priorities."
    ),
    teacher_reflection_use: supportGuide(
      ["how can i use reflections without grading them", "use reflections without grading", "how do i use reflections without grading", "reflection evidence not grades", "feedback wording for reflection", "supportive feedback sentence", "student reflection about kerf", "student reflection about material fit"],
      "Use reflections as evidence of thinking: can the student name the concept, explain the cause, and choose a next check?",
      "Check the reasoning quality rather than scoring the student automatically.",
      "Reflection evidence",
      "Give one sentence of feedback plus one next improvement step, such as adding a before/after screenshot or a clearer DT term.",
      "Teachers keep judgement; AI can help draft wording but should not assign marks."
    ),
    technician_decision_boundary: supportGuide(
      ["does ai approve production", "does the ai approve production", "does ai approve files", "does ai approve or reject fabrication jobs", "approve or reject fabrication jobs", "does ai approve or reject jobs", "who makes final fabrication decisions", "does ai reject files", "does ai approve", "does ai reject"],
      "No. AI does not approve, reject, schedule, or fabricate work.",
      "Check whether a technician has selected issue tags, notes, or a final review state; those are the human-controlled decision points.",
      "Human-controlled fabrication review",
      "Use AI only to explain a selected issue in student-friendly language after the human review decision is made.",
      "If a decision affects production safety or materials, it stays with the technician and teacher."
    ),
    technician_return_explanation: supportGuide(
      ["how should returned files be explained", "how can issue tags help students learn", "explain returned files to students", "issue tags learning"],
      "Returned files should be explained as one fixable issue linked to one DT concept, not as a vague rejection.",
      "Check that the issue tag names the machine-readable problem and gives the student a next check.",
      "Issue-to-concept feedback",
      "Select the issue tag, add one short human note, then let the coach help translate the concept for the student.",
      "Escalate to the teacher if the issue is about project scope or assessment, not just fabrication readiness."
    ),
    technician_feedback_open_paths: supportGuide(
      ["draft student-friendly feedback for open paths", "draft student-friendly feedback for lc_open_paths", "explain open paths without approving", "open paths feedback", "how should i explain lc_open_paths to a student", "explain lc_open_paths", "lc_open_paths to a student"],
      "Open paths mean the laser may not see a complete shape to cut; it is a geometry issue, not a judgement about effort.",
      "Check whether the selected issue code and preview pin identify the first gap the student should inspect.",
      "Student-friendly issue feedback",
      "Write: 'Please close the path gap first, then re-export and check that the outline is one continuous vector loop.'",
      "The technician still decides whether the corrected file is safe and ready for production."
    ),
    technician_missing_dimensions_code: supportGuide(
      ["what issue code should i attach for missing dimensions", "missing dimensions issue code", "attach for missing dimensions", "p3_missing_dimensions", "draft a student-friendly note for missing dimensions", "student-friendly note for missing dimensions"],
      "Use P3_MISSING_DIMENSIONS when the blocker is missing or unclear size evidence for a 3D print or dimensional check.",
      "Check whether the student supplied a scale screenshot, key measurements, and a model size that matches the intended part.",
      "Dimension evidence",
      "Send one calm note: 'Please add a dimension screenshot or key measurements so the workshop can confirm scale before printing.'",
      "The technician still owns the final review; AI only helps phrase the learning note."
    ),
    technician_text_not_converted: supportGuide(
      ["draft a send-back note for text not converted", "send-back note for text not converted", "text not converted", "text not curves", "text not outlines", "lc_text_not_converted"],
      "Text not converted means the laser file may still depend on a font instead of machine-readable outline geometry.",
      "Check whether every letter has been converted to curves/outlines and whether the result still uses the correct cut or engrave colour.",
      "Text-to-outlines feedback",
      "Write: 'Please convert the text to outlines/curves, then recheck the colour layer so the laser reads it as geometry rather than a missing font.'",
      "The technician decides whether the corrected file is ready; AI only helps make the note clearer."
    ),
    technician_line_colour_mismatch: supportGuide(
      ["how do i explain line colour mismatch", "explain line colour mismatch", "line colour mismatch", "line color mismatch", "lc_line_colour_mismatch"],
      "Line colour mismatch means the file colour does not match the workshop rule for cut, engrave, score, or ignore.",
      "Check whether the student has used the assigned colours consistently and whether exported colours survived from the design software.",
      "Machine instruction colour",
      "Write one note that names the action: 'Please change this path to the workshop cut colour, then re-export and check one sample line before resubmitting.'",
      "Colour feedback supports learning; the technician still makes the review decision."
    ),
    technician_issue_code_choice: supportGuide(
      ["what issue code should i attach", "which issue code should i attach", "which issue code fits this", "what issue code fits this", "choose issue code", "send this back calmly"],
      "Choose the issue code that names the machine-readable blocker most directly, then add one short student-friendly note.",
      "Check whether the problem is laser path logic, text conversion, line colour, duplicate lines, material fit, mesh health, or support orientation.",
      "Technician issue tagging",
      "Select the code, add a note that explains one next check, and avoid overloading the student with every possible fix.",
      "AI can help phrase the note, but the technician owns the review decision."
    ),
    technician_approval_check: supportGuide(
      ["what should i check before approving", "before approving", "technician approve check", "check before approving", "what should i check before approving a laser cutting request", "what should i check before approving a 3d printing request", "should i approve this submission", "can i approve this during pilot", "what should i test in the pilot queue", "what should i test in pilot queue"],
      "Before a human approval, check file type, scale, material, machine compatibility, issue tags, safety constraints, and whether any required evidence is attached.",
      "During the pilot, also check that the status transition is valid, the audit trail updates, and the student-visible status changes as expected.",
      "Human production review",
      "Use the queue detail, preview board, and storage links before moving the job forward.",
      "Approval remains a human technician decision; AI does not approve production."
    ),
    technician_real_workflow_notes: supportGuide(
      ["draft an approval note", "approval note", "draft a student-friendly note for this issue code", "student-friendly note for this issue code", "how should i explain why drive link is inaccessible", "drive link is inaccessible", "what if material is unavailable", "material is unavailable", "material is unsafe", "material unavailable", "unsafe material", "missing dimensions technician", "what if file evidence will not open", "file evidence will not open", "what does this status transition mean", "what transition should i test next", "why is this action disabled", "how do i verify this action was audited", "verify this action was audited", "how do i document a send-back reason", "document a send-back reason"],
      "Keep technician notes practical and human-controlled: name the blocker, state what evidence is missing, and give one next action.",
      "Check whether the issue is access, dimensions, material safety, material availability, or machine compatibility.",
      "Technician note drafting",
      "For an inaccessible Drive link, ask the student to reshare with the workshop account; for unsafe material, name an approved alternative.",
      "AI drafts wording only; the technician still applies approval, send-back, rejection, queue, and completion decisions."
    ),
    admin_privacy_scale: supportGuide(
      ["is personal data exposed", "how does demo mode work", "what permissions are needed", "how does the system scale", "operational risk remains"],
      "The public demo uses sample data and masks personal details where public/demo context could expose identities.",
      "Check role permissions, demo-mode labels, audit rows, and whether live writes are guarded by authorised Apps Script calls.",
      "Privacy-safe school workflow",
      "Keep demo mode read-only for sensitive admin surfaces and use the audit log to explain what would happen in staff mode.",
      "A production rollout still needs school-approved account provisioning, retention rules, and staff access review."
    ),
    admin_google_workspace: supportGuide(
      ["how does google workspace support the system", "google workspace support", "sheets drive gmail apps script", "why is this sustainable", "how can this extend beyond ib dt"],
      "Google Workspace supports ReadyLoop by using familiar school tools: Sheets for job data, Drive for files, Gmail for notifications, and Apps Script for the web app.",
      "Check that each layer has a clear role and that sensitive data stays behind authorised school access.",
      "Low-cost school deployment",
      "Keep the learning loop reusable: task, check, feedback, concept, retry, reflection.",
      "The same framework can extend beyond IB DT to other practical subjects, but governance and role access must remain clear."
    ),
    admin_demo_submission_storage: supportGuide(
      ["how does readyloop store demo submissions", "demo submissions", "store demo submissions", "how does drive integration work", "how does sheets integration work", "are emails sent in the public demo", "how do we keep student data private"],
      "The public demo stores new demo submissions in the browser session only, so judges can see the save-and-review flow without writing to the real school dashboard.",
      "A configured school prototype can write DEMO rows to a separate ReadyLoopDemoSubmissions Sheet and store Drive references in a safe demo/test folder, while Gmail stays preview-only unless a separate school-approved test-mail setting is added.",
      "Demo-safe Google Workspace boundary",
      "Use sample/demo data for public sharing, keep real student submissions behind authorised school accounts, and review Apps Script properties before any live rollout.",
      "AI explains and drafts support; humans and school permissions control data, review, and notifications."
    ),
    admin_school_internal_setup: supportGuide(
      ["is this ready for school-internal use", "ready for school internal use", "how do i publish this safely on github", "publish this safely on github", "what files should not be published", "files should not be published", "what should school it review", "school it review", "what should school it do first", "how do i deploy this to a school-owned apps script", "school-owned apps script", "how do i prepare a school-owned deployment", "prepare a school-owned deployment", "what should be removed before public release", "removed before public release", "what are the remaining blockers before real students use it", "remaining blockers before real students use it", "when can real students use this", "what should staff test before real rollout", "staff test before real rollout", "why are we using sample users first", "sample users first", "why can’t this use real student data yet", "why can't this use real student data yet", "real student data yet", "prepare a staff-pilot handoff", "staff-pilot handoff", "staff pilot handoff", "what should i send to the school it/admin team", "school it/admin team", "which apps script properties are required", "apps script properties required", "what script properties do i need", "script properties do i need", "why should school_internal not be enabled on the public demo", "school_internal not be enabled on the public demo", "why should the public demo stay separate", "public demo stay separate", "what must be approved before live students use this", "before live students use this", "what should i do if the rehearsal is blocked_by_config", "rehearsal is blocked_by_config", "what should i do if the rehearsal is blocked_by_permission", "rehearsal is blocked_by_permission", "what should i do if preflight is blocked_by_permission", "preflight is blocked_by_permission", "what should i do if the rehearsal is blocked_by_safety", "rehearsal is blocked_by_safety", "run a dry-run rehearsal", "how do i run a dry-run rehearsal", "dry-run rehearsal", "what does the rehearsal verdict mean", "rehearsal verdict", "why is rehearsal blocked", "what does unexpected audit event mean", "unexpected audit event", "how do i run the staff pilot", "run the staff pilot", "how do i run a dry-run setup", "dry-run setup", "what would seed sample data do", "when can i seed rl-pilot rows", "what should staff test first", "what should we test before students use it", "what should be in the uat checklist", "what should i look for during uat", "what should i test during staff uat", "why is sheet missing", "how do i create the jobs audit and users sheets", "create the jobs audit and users sheets", "create jobs audit users sheets", "why is drive reference-only", "why is drive reference only", "what should i do if the drive folder is inaccessible", "drive folder is inaccessible", "are emails enabled", "what should i do if gmail is disabled", "gmail is disabled", "can i send test email", "test email", "how do i seed sample data", "seed sample data", "how do i clear pilot sample data safely", "clear pilot sample data", "why is clear restricted to rl-pilot rows", "rl-pilot rows", "how do i verify the audit trail", "verify audit trail", "what is the next safe action", "next safe action", "what does blocked_by_config mean", "blocked_by_config", "what sheet headers are missing", "sheet headers missing", "what drive permission is missing", "drive permission missing", "how do i configure sheet persistence", "configure sheet persistence", "how do i configure drive evidence", "configure drive evidence", "how do i configure email safely", "configure email safely", "what config is missing", "what configuration is missing", "what data is stored", "what audit events are recorded", "what should i test in the school pilot", "school pilot", "what should i check before approving an rl-pilot submission", "rl-pilot submission", "how should i report a technician workflow problem", "technician workflow problem", "how do i check whether revision/reflection evidence is useful", "revision/reflection evidence", "how should i report teaching workflow feedback", "teaching workflow feedback", "what should sample students test", "sample students test", "what should i do after my pilot submission is returned", "pilot submission is returned", "school internal mode", "public demo separated from school internal mode", "what is the difference between public_demo and school_internal", "difference between public_demo and school_internal", "public_demo and school_internal", "public demo vs school internal", "public demo versus school internal"],
      "Publish or pilot ReadyLoop only through a clean, reviewed path: use a clean Git branch, copy inventory-approved files, run the release safety scan, and remove secrets, real student data, private emails, local paths, and deployment-specific config before GitHub. Run a staff pilot only after preflight shows the school Sheet, Audit tab, Users roles, Drive evidence policy, Gmail mode, and public-demo protections are safe.",
      "Use RL-PILOT sample rows first: seed only through the guarded admin helper, verify the audit trail, clear only rows whose ID starts RL-PILOT, and never use real student work for UAT. BLOCKED_BY_CONFIG means a required Sheet, role, Drive, Gmail, or audit condition is missing.",
      "School-internal operations",
      "First create the school-owned Apps Script project and Sheet with Jobs, Audit, and Users tabs, then run preflight, diagnostics, dry-run setup, and dry-run seed. Configure Apps Script properties in the school project, not in public source.",
      "Email stays preview-only unless READYLOOP_EMAIL_ENABLED is true; AI never becomes the final reviewer."
    ),
    file_type: supportGuide(
      ["what file type should i submit", "what file should i submit", "which file should i upload", "accepted format"],
      "Submit the editable working file, not only a preview image.",
      "Check the machine pathway and make sure the file type matches it: vector working file for laser, STL or 3MF plus dimension evidence for 3D print.",
      "File preparation",
      "Open the pre-submit check for your machine and confirm the file type before you upload.",
      "If the file type still seems unclear after that, ask the workshop team with your machine and software named clearly."
    ),
    returned_file: supportGuide(
      ["why was my file returned", "returned file", "why did it get returned", "needs fix"],
      "A returned file usually means the job is still fixable, but something in the file is not ready for safe or correct fabrication yet.",
      "Check the issue code, the technician note, and the first fabrication rule you may have mixed up.",
      "Revision loop",
      "Open Revision Clinic and work through the first issue one at a time.",
      "If you still cannot tell what the issue means after the first pass, draft a workshop question with the exact issue code."
    ),
    line_colours: supportGuide(
      ["what is wrong with my line colours", "line colours wrong", "wrong line colours", "red line", "why do red lines matter", "why red line", "red cut line"],
      "Your line colours are probably not matching the workshop cut and engrave rules yet.",
      "Check whether the cut lines are using the correct assigned colour and whether engrave areas are separated properly.",
      "Line colour mapping",
      "Use the colour guide and recheck one action layer at a time before exporting again.",
      "If you still cannot tell what each colour should do, ask for the line colour mini lesson."
    ),
    laser_not_cutting: supportGuide(
      ["why won't the laser cut this", "laser wont cut", "laser won't cut", "why laser ignore"],
      "The laser usually fails to follow a file because the path, colour, stroke, or geometry is not machine-ready.",
      "Check open paths, duplicate lines, colour mapping, and stroke width first.",
      "Machine-readable vector logic",
      "Run a pre-submit check and inspect the first highlighted issue instead of guessing.",
      "If the file still looks correct but the issue is unclear, show the workshop team one screenshot of the problem area."
    ),
    stl_printable: supportGuide(
      ["what makes an stl printable", "why is my stl not printable", "stl printable", "printable stl"],
      "A printable STL needs the right scale, a healthy manifold mesh, and a setup that the printer can build.",
      "Check dimensions, watertight geometry, wall thickness, and support/orientation decisions first.",
      "Manifold geometry",
      "Open the STL in a viewer or slicer and verify one issue at a time before re-exporting.",
      "If you cannot repair the mesh cleanly, ask the workshop team with the repair step you already tried."
    ),
    raster_engraving: supportGuide(
      ["what is raster engraving", "raster engraving", "vector cutting vs raster engraving", "what is vector cutting"],
      "Vector cutting follows paths to cut through or score material; raster engraving scans pixels or filled areas to mark the surface.",
      "Check whether each part of your design should be cut, scored, or engraved before you export.",
      "Cut versus engrave",
      "Label or layer the file so the machine-facing action is clear, not just visually attractive.",
      ""
    ),
    safe_spacing: supportGuide(
      ["safe minimum spacing", "minimum spacing", "how close can lines be", "spacing between cuts"],
      "Safe spacing means leaving enough material between cuts so parts do not snap, scorch, or merge.",
      "Check thin bridges, narrow gaps, and closely repeated details against your workshop material rule.",
      "Material strength",
      "Increase spacing or simplify tiny details before upload if the part looks fragile.",
      "If the design needs fine detail, ask the workshop what spacing is realistic for that material."
    ),
    parts_do_not_fit: supportGuide(
      ["why do parts not fit after cutting", "parts do not fit", "parts don't fit", "laser parts too loose", "laser parts too tight"],
      "Parts usually fail to fit because the design did not allow for kerf, tolerance, real material thickness, or assembly order.",
      "Check the slot size, material thickness, and whether the intended fit should be loose, sliding, or press-fit.",
      "Kerf and tolerance",
      "Make one small test joint before changing the whole file.",
      "If the test piece still behaves strangely, bring the measured result to the workshop rather than guessing."
    ),
    print_failed: supportGuide(
      ["why did my print fail", "my print failed", "why does my 3d print fail", "print failure"],
      "A print can fail because of unsupported overhangs, poor orientation, non-manifold geometry, weak wall thickness, or scale issues.",
      "Check one likely cause first instead of changing every setting at once.",
      "Printability",
      "Open the model in a slicer and inspect supports, orientation, walls, and mesh repair warnings.",
      "If you still cannot identify the cause, share the slicer warning or a photo of the failed layer with the workshop."
    ),
    overhang_failed: supportGuide(
      ["why do overhangs fail", "overhang fail", "bridging fail", "bridging overhang"],
      "Overhangs fail when the printer is asked to place new material where there is not enough support underneath.",
      "Check the angle of unsupported features and whether the model needs supports, reorientation, or a small design change.",
      "Supports and orientation",
      "Rotate the model in the slicer and compare how the support preview changes.",
      ""
    ),
    wall_thickness_print: supportGuide(
      ["why does wall thickness matter", "wall thickness", "thin wall", "walls too thin"],
      "Wall thickness matters because very thin features may not slice, print strongly, or survive handling.",
      "Check the minimum wall thickness for the printer and material, then compare it with your narrowest feature.",
      "Wall thickness",
      "Thicken fragile walls before upload or simplify details that are below the practical limit.",
      "If a thin feature is essential, ask whether the material or scale should change."
    ),
    make_printable: supportGuide(
      ["how do i make a model printable", "make model printable", "make it printable", "3d model printable"],
      "Make a model printable by checking scale, manifold geometry, wall thickness, supports, orientation, and export quality.",
      "Start with the slicer warnings because they usually point to the first practical issue.",
      "3D print readiness",
      "Fix one warning, re-slice, and only then move to the next warning.",
      "If the model still fails repair, export a fresh STL or 3MF from the original CAD file."
    ),
    before_upload: supportGuide(
      ["what should i check before i upload", "before i upload", "before i submit", "check before upload"],
      "Before you upload, confirm one likely issue, one key DT term, and one file-readiness check.",
      "Check the machine-specific rule that is easiest to miss in your current workflow.",
      "Pre-submit checking",
      "Use the pre-submit page first, then upload only after the file passes your own calm check.",
      ""
    ),
    explain_problem: supportGuide(
      ["how do i explain my problem", "how do i explain my problem to the workshop team", "how should i ask for help", "draft a message"],
      "Describe the problem in a way the workshop can reproduce: what machine, what file, what step, and what you already tried.",
      "Check that you can point to one concrete issue rather than only saying it does not work.",
      "Clear technical communication",
      "Start with one sentence naming the file type, machine, and issue, then add the step where it happens.",
      "If you still feel stuck, use the support draft helper and keep the message short."
    ),
    stuck_first: supportGuide(
      ["i feel stuck", "what should i do first", "where do i start", "i don't know where to start"],
      "Start with the smallest check that gives you useful evidence, not the biggest possible fix.",
      "Check whether your current problem is mainly about concept understanding, file setup, or machine readiness.",
      "Fabrication workflow",
      "Pick one page: Concepts if you do not understand the term, Pre-Submit if you need to inspect the file, Revision Clinic if the file was returned.",
      ""
    ),
    fix_first: supportGuide(
      ["what should i fix first", "which issue first", "where should i start fixing", "first fix"],
      "Fix the issue that blocks the machine from reading the file before you polish appearance or layout.",
      "Check whether the first problem is geometry, file type, scale, or a missing workshop rule.",
      "Issue priority",
      "Open Revision Clinic and work through the active issue before opening the next one.",
      "If the first issue is unclear, ask about that exact term before changing the file."
    ),
    know_fixed: supportGuide(
      ["how do i know if i fixed it", "how do i know it is fixed", "is it fixed", "check if fixed"],
      "You know it is likely fixed when the original issue no longer appears in the same check and you can explain what changed.",
      "Check the file again using the same rule that caught the problem, not just by looking at the design.",
      "Evidence of improvement",
      "Run the relevant pre-submit or revision quick check, then write one sentence naming the fix.",
      ""
    ),
    resubmit_file: supportGuide(
      ["how should i resubmit", "resubmit", "submit again", "re-upload", "reupload"],
      "Resubmit the corrected file with a clear version name and a short note about the issue you fixed.",
      "Check that you uploaded the new file, not the old version with the same name.",
      "Revision evidence",
      "Use the guided upload path from Revision Clinic so the fix, check, and reflection stay connected.",
      "If the form does not allow a second file, ask the workshop team where to attach the corrected version."
    ),
    dont_understand_issue: supportGuide(
      ["i do not understand the issue", "i don't understand the issue", "i don't understand feedback", "issue unclear"],
      "If the issue is unclear, slow down and translate it into one DT term before editing the file.",
      "Check the issue title, the concept refresher, and the smallest example of the problem in your file.",
      "Misconception diagnosis",
      "Use Show me why or Teach me the term, then retry the quick check before asking for help.",
      "If it still does not make sense, draft a workshop message naming the exact issue code."
    ),
    learn_from_return: supportGuide(
      ["how do i learn from a returned file", "learn from returned file", "learn from feedback", "returned work learning"],
      "A returned file is useful when you connect the fix to a concept you can use earlier next time.",
      "Check what rule would have caught the issue before submission.",
      "Revision loop",
      "After fixing, write one next-time check that starts with: Before I upload, I will check ___.",
      ""
    ),
    avoid_same_mistake: supportGuide(
      ["how do i avoid the same mistake next time", "avoid same mistake", "not repeat mistake", "same mistake next time"],
      "Avoid the same mistake by turning it into a short pre-submit habit, not by trying to remember the whole incident.",
      "Check which signal would have revealed the problem earliest: file type, path logic, scale, material, or printability.",
      "Transfer",
      "Save one checklist sentence and use it before the next upload.",
      ""
    ),
  };

  const REFLECTION_GUIDE_LIBRARY = {
    what_learned: reflectionGuide(
      ["what did i probably learn", "what did i learn", "what did i learn from this mistake"],
      "You probably learned a rule that changes what you will check next time, not only how to fix this one file.",
      "Notice which concept the issue really belongs to and what evidence showed you that.",
      "Reflection",
      "Turn the lesson into one future self-check sentence before you leave the page.",
      "That is enough. Reflection only needs to improve the next move."
    ),
    next_time: reflectionGuide(
      ["what should i check next time", "next time check", "what next time", "what should i do next time"],
      "Check the earliest signal that would have caught this issue before submission.",
      "Notice which rule or concept would have made the problem visible sooner.",
      "Pre-submit checking",
      "Write one short sentence beginning with: Before I upload next time, I will check ___.",
      "A short useful check is better than a long reflection."
    ),
    next_step: reflectionGuide(
      ["turn this reflection into a next step", "turn reflection into next step", "next action from reflection", "turn feedback into a next step", "how do i turn feedback into a next step", "phrase a reflection", "what should i say i learned", "help me phrase a reflection"],
      "The best next step is small, specific, and tied to the same concept that caused the issue.",
      "Notice whether you need another concept check, a file cleanup step, or a physical test.",
      "Workflow transfer",
      "Choose one: run a pre-submit check, revisit the concept card, or test the fit/print setting before re-uploading.",
      "You do not need a huge plan; one strong next move is enough."
    ),
    dt_term: reflectionGuide(
      ["which dt term fits this issue", "what term fits this issue", "which concept fits this issue", "which dt term fits this mistake"],
      "Pick the DT term that explains why the issue happened, not only what the file looked like.",
      "Notice whether the problem came from communication, geometry, machine logic, or material logic.",
      "DT vocabulary",
      "Choose one term, then explain the issue using that word in your own sentence.",
      "That helps the lesson stick for the next project."
    ),
    judgement: reflectionGuide(
      ["how do i improve my judgement", "improve my judgement", "not just this file", "improve judgement not just this file"],
      "You improve judgement by noticing patterns earlier and using them in the next decision, not by memorising one fix.",
      "Notice which kind of mistake repeats: communication, file prep, fit, printability, or workflow timing.",
      "Evaluation",
      "Pick one repeated pattern and create one repeatable self-check for it.",
      "Judgement grows through many small better decisions."
    ),
  };

  const COMPETITION_GUIDE_LIBRARY = {
    readyloop_project: competitionGuide(
      ["what is readyloop", "readyloop", "準備好", "learn before you submit", "what is this system", "what is dt learning studio", "what is this project", "turns fabrication submission", "genai-supported learning and revision loop"],
      "ReadyLoop is an AI-supported IB Design Technology learning layer inside DT Learning Studio.",
      "It builds on the existing fabrication submission dashboard and turns short questions, pre-submit checks, returned issues, and reflections into guided learning moments.",
      "It does not approve, reject, grade, fabricate work, or replace teachers or technicians.",
      "The practical value is that students learn the concept behind a mistake before they submit or resubmit.",
      "Open the AI Coach demo, answer one question incorrectly, then retry after the concept refresher."
    ),
    how_ai_helps: competitionGuide(
      ["how does the ai help", "how is ai helping", "what does the ai do", "how does genai help"],
      "The AI helps by explaining misconceptions, linking issues to DT concepts, and suggesting one next check.",
      "It supports concept learning, revision prompts, support drafting, and reflection-to-next-step guidance.",
      "Humans still make all real workflow, approval, production, and grading decisions.",
      "The guidance is bounded to visible student context, issue codes, concept cards, and workflow states.",
      "Open Pre-Submit Check or Revision Clinic to see the coach attached to a real task."
    ),
    ai_grading: competitionGuide(
      ["is ai grading me", "is ai grading", "ai grading me", "is the ai grading", "does ai grade", "does the ai grade", "is ai marking", "is the ai marking", "is this grading students", "is this grading the students", "is this grading", "ai assessor", "is ai making decisions", "does ai make decisions", "is the ai making decisions", "does ai approve production", "does the ai approve production", "does ai approve", "does ai reject"],
      "No. The AI does not grade, does not approve, does not reject, does not schedule, and does not fabricate jobs.",
      "It gives learning explanations and retry prompts so students understand the rule behind the work.",
      "Teachers and technicians keep final review, approval, rejection, grading, safety, and production decisions.",
      "That boundary matters because the platform is for formative learning support, not automated assessment.",
      "Use the coach loop to see feedback without any grade or status change."
    ),
    teacher_replacement: competitionGuide(
      ["is ai replacing teachers", "does ai replace teachers", "teacher replacement", "replace technicians", "replacing technicians"],
      "No. The coach handles repeatable explanation and preparation support; teachers and technicians remain responsible for human judgement.",
      "It reduces repeated low-level clarification work so adults can focus on higher-value support.",
      "The AI cannot approve work, schedule machines, or make final workshop decisions.",
      "This keeps the integration ethical and realistic for a school environment.",
      "Try a returned-work issue to see how the coach explains before a human review step."
    ),
    ethical: competitionGuide(
      ["how is this ethical", "why is this responsible", "why responsible", "ethical ai", "responsible ai", "human oversight", "what is human oversight"],
      "The system uses AI in a bounded way: explain, scaffold, draft, and suggest next learning steps.",
      "It works from visible workflow context such as issue codes, concept cards, progress signals, and reflections.",
      "Humans keep control of review, grading, approval, and production.",
      "That makes the model practical for Stream 1 because it improves learning inside an existing platform without pretending to automate the workshop.",
      "Look at the Ask guide or Pre-Submit Check to see the boundary in the UI."
    ),
    scalable: competitionGuide(
      ["how is this scalable", "is this scalable", "scalable", "scale this", "scale to other schools"],
      "It scales because the core pattern is reusable: issue code, concept explanation, quick check, retry, reflection.",
      "Schools can adapt the concept library, machine rules, and issue mappings without rebuilding the product.",
      "Human review remains in place, so scaling does not depend on AI making risky final decisions.",
      "The existing submission workflow provides the operational base, while the coach layer adds learning support.",
      "The same pattern can be reused for laser cutting, 3D printing, drawing, and other DT workflows."
    ),
    data_used: competitionGuide(
      ["what data is used", "privacy", "what data does ai use", "data used", "student data protected"],
      "The coach uses limited educational context already visible in the platform: current job state, issue codes, concept cards, progress signals, and reflections.",
      "It uses that context to explain learning next steps, not to grade or make hidden decisions.",
      "Sensitive workflow actions stay with the school platform and authorised roles.",
      "This keeps the AI role narrower and easier to audit.",
      "A useful demo path is to ask about one visible issue and check that the reply stays tied to that context."
    ),
    stream_one: competitionGuide(
      ["why stream 1", "stream 1", "not stream 2", "airea stream 1", "competition stream", "how does readyloop fit airea stream 1", "readyloop fit airea"],
      "ReadyLoop fits AIREA Stream 1 because it embeds GenAI into a real educational workflow to improve learning and revision.",
      "The AI supports student understanding, confidence, and formative retry, rather than acting as a standalone autonomous agent.",
      "The existing DT submission platform remains the school system of record.",
      "That makes the project practical, ethical, and feasible inside a real school ecosystem.",
      "The clearest demo is the loop from question to misconception feedback to concept refresher to retry."
    ),
    learning_loop: competitionGuide(
      ["what happens when a student gets an answer wrong", "student gets an answer wrong", "wrong answer", "misconception feedback", "concept refresher", "retry loop", "why is this useful for dt learning", "useful for dt learning", "improve student learning"],
      "When a student gets an answer wrong, the system treats it as a learning moment, not a failure.",
      "The coach names the likely misconception, links it to one DT concept, shows a short refresher, then invites a retry.",
      "That matters in DT because file mistakes are usually concept mistakes: vector vs raster, kerf, line colour, manifold geometry, or support orientation.",
      "The student then applies the idea in pre-submit, revision, or reflection before the next upload.",
      "Demo the ReadyLoop Coach loop or Revision Clinic to show this happening in one minute."
    ),
    evidence_of_use: competitionGuide(
      ["what is the evidence of real use", "evidence of real use", "how many submissions", "how many requests", "1200 requests", "1200+ requests", "original dashboard support", "nearly 500 submissions", "more than 500 submissions", "500+ submissions", "500 submissions", "existing dt dashboard", "based on the existing dt dashboard", "school dt dashboard", "bit.ly/dtjobs", "two days", "google forms", "google apps script"],
      "Repo evidence records nearly 500 early laser cutting and 3D printing submissions in the first two months, and the owner reports the wider DT request workflow has since handled 1200+ fabrication requests.",
      "The workflow began with Google Forms and Google Workspace tools, then ReadyLoop added a learning layer over that real request process.",
      "AI still does not decide outcomes; it explains patterns that already sit inside the human-reviewed workflow.",
      "That matters because the project is not a disconnected chatbot demo, and the public demo still uses sample/session-only data instead of private request rows.",
      "Show the Overview first, then open a returned file to connect the evidence to the learning loop."
    ),
    chatbot_difference: competitionGuide(
      ["how is this different from a chatbot", "how is it different from a chatbot", "different from a chatbot", "different from chatbot", "not a chatbot", "standalone chatbot"],
      "It is different from a chatbot because the coach is embedded in real DT tasks: pre-submit checks, issue codes, concept cards, revision, and reflection.",
      "The student acts on one visible workflow step instead of asking an open-ended bot to do everything.",
      "Humans keep workflow decisions, and the system keeps the AI bounded to learning support.",
      "That makes the experience practical for Stream 1: GenAI improves an existing educational ecosystem instead of replacing it.",
      "Demo the one-question ReadyLoop Coach loop rather than starting with a blank chat prompt."
    ),
    equity_access: competitionGuide(
      ["how does it improve equity", "how does it improve access", "equity", "access", "low confidence students"],
      "It improves access by giving quiet or unsure students the same first explanation, concept refresher, and retry prompt without needing to know the perfect question to ask.",
      "AI helps translate workshop language into plain DT learning steps and points students to one next action.",
      "Teachers and technicians still provide human support where judgement, care, or safety is needed.",
      "This reduces hidden knowledge in the workshop workflow while keeping human oversight intact.",
      "Show Help or Revision Clinic to demonstrate how a student can ask for support without panic."
    ),
    limitations: competitionGuide(
      ["what are the limitations", "limitations", "what can it not do", "what does it not do", "risk remains"],
      "The system cannot guarantee live file parsing, grade work, approve production, or replace teacher and technician judgement.",
      "It helps students understand likely issues and prepare better questions, but real fabrication decisions remain human-controlled.",
      "Those limits are part of the responsible design, not a weakness being hidden.",
      "The main next rollout work would be stronger file analysis, school data governance, and more teacher-authored concept packs.",
      "Use this answer if a judge asks where the prototype should go next."
    ),
    teacher_technician_roles: competitionGuide(
      ["what is the role of teachers", "what is the role of technicians", "role of teachers", "role of technicians"],
      "Teachers use the learning signals to decide what to reteach and who needs support; technicians use issue tags and notes to keep fabrication review clear and safe.",
      "AI supports both roles by making repeated explanations clearer and more consistent.",
      "Teachers and technicians still own assessment, safety, approval, rejection, and production decisions.",
      "This keeps the workflow credible because AI is a coach layer, not the operating authority.",
      "Open Teacher view and Technician view to show the human-controlled roles."
    ),
    demo_data: competitionGuide(
      ["is the demo using real student data", "demo using real data", "real student data", "sample data", "demo data"],
      "The public demo uses sample data and demo-safe rendering to show the workflow without exposing real student identities.",
      "The product can still explain how the real school workflow works because it preserves the same job states, issue tags, and learning signals.",
      "AI answers are scoped to visible demo context and do not need private data to demonstrate the learning model.",
      "Privacy-safe sample data is important for showing the product publicly without turning the demo into a data disclosure risk.",
      "Use Admin or Overview if a judge wants to see the demo safety framing."
    ),
  };

  const QUESTION_BANK_LIBRARY = [
    quizGuide(["cad cam quiz", "cad vs cam question"], "Which step belongs to CAM rather than CAD?", "Students often treat export as if it were already machine preparation.", "CAM is about machine-facing setup such as toolpaths, slicing, or colour mapping.", "Try naming the moment where the machine starts to need specific instructions.", "Good. You separated design work from machine preparation."),
    quizGuide(["vector raster quiz", "vector vs raster question"], "Which file element can the laser follow most precisely?", "The most common mistake is trusting appearance instead of path data.", "A real vector path with nodes is the machine-readable option.", "Check whether the object is editable by nodes or only made of pixels.", "Nice. You are checking geometry, not just visual sharpness."),
    quizGuide(["technical drawing quiz", "orthographic isometric question"], "Which drawing type is better for clear dimension checking?", "Students often choose the more attractive view instead of the more useful one.", "Orthographic drawing is better when another person needs to measure or make from it.", "Ask whether the viewer needs form, size, or both.", "Good. You matched the view to the communication goal."),
    quizGuide(["laser logic quiz", "line colour question"], "What does the machine use line colour for in a laser workflow?", "A common misconception is that line colour is only visual styling.", "Colour can be a fabrication instruction that separates cut and engrave actions.", "Check one path and say what action its colour is asking the machine to do.", "Great. You are reading colour as workflow logic."),
    quizGuide(["3d printing quiz", "supports orientation question"], "Why might a model need supports?", "Students often focus on shape without thinking about how layers are built in space.", "Supports help the printer build overhanging sections that otherwise lack support underneath.", "Look for parts of the model that hang in mid-air as layers stack up.", "Good. You are thinking about the print process, not only the final object."),
    quizGuide(["tolerance quiz", "kerf fit question"], "Why can a slot drawn at the exact material thickness still fit badly?", "The common confusion is treating the drawing measurement as the final real-world fit.", "Kerf and tolerance change the real cut, so fit depends on material plus machine behaviour.", "Think about what happens when the beam removes a small amount of material.", "Nice. You are designing for real fit, not only nominal numbers."),
    quizGuide(["design communication quiz", "exploded view question"], "When is an exploded view most helpful?", "Students sometimes use exploded views as decoration instead of explanation.", "An exploded view is most useful when it clarifies parts and assembly relationships.", "Ask whether the view is helping another person understand how the object goes together.", "Good. You are using the drawing to teach the build, not just decorate the page."),
    quizGuide(["testing iteration quiz", "prototype question"], "Why is a small prototype valuable before the final build?", "Students often think testing means the design was weak.", "A prototype gives evidence early, so the next design decision is stronger.", "Think about what uncertainty a small test would remove.", "Great. You are treating testing as part of good judgement."),
  ];

  // ── Response lookup helpers ───────────────────────────────────────────────

  function _normalize(text) {
    return String(text || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function _escapeRegex(text) {
    return String(text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function _containsPhrase(normalizedQuestion, normalizedPhrase) {
    if (!normalizedPhrase) return false;
    const phrase = _normalize(normalizedPhrase);
    if (!phrase) return false;
    return new RegExp(`(^|[^a-z0-9])${_escapeRegex(phrase)}([^a-z0-9]|$)`, "i").test(normalizedQuestion);
  }

  function _matchGuideEntry(question, library) {
    const normalized = _normalize(question);
    let bestEntry = null;
    let bestScore = -1;
    Object.values(library || {}).forEach((entry) => {
      (entry.aliases || []).forEach((alias) => {
        const normalizedAlias = _normalize(alias);
        if (normalizedAlias && _containsPhrase(normalized, normalizedAlias) && normalizedAlias.length > bestScore) {
          bestEntry = entry;
          bestScore = normalizedAlias.length;
        }
      });
    });
    return bestEntry;
  }

  function _matchQuestionGuide(question) {
    const normalized = _normalize(question);
    return (QUESTION_BANK_LIBRARY || []).find((entry) => (entry.aliases || []).some((alias) => _containsPhrase(normalized, alias)));
  }

  function _asksDirectConceptQuestion(question) {
    const q = String(question || "").toLowerCase();
    return /(what is|what are|what does|what do we learn|why is|why do|why can|explain|define|meaning of|basics|help me understand)/.test(q);
  }

  function _renderConceptGuide(entry) {
    return `${entry.short_title}: ${entry.student_friendly_definition} Why it matters: ${entry.why_it_matters} Common mix-up: ${entry.common_misconception} What the workflow really needs is this: ${entry.machine_or_workflow_truth} Check this now: ${entry.self_check} Example: ${entry.mini_example} Try this next: ${entry.retry_prompt} If that makes sense now, remember this: ${entry.reinforcement_if_correct} Human boundary: AI can explain and help you prepare checks; teachers and technicians keep final review, safety, and fabrication decisions. Follow-up: ${entry.follow_up_question}`;
  }

  function _renderSupportGuide(entry) {
    return `${entry.direct_answer} Check this first: ${entry.what_to_check_first} One concept link: ${entry.one_concept_link}. Next move: ${entry.one_next_action}${entry.optional_escalation_to_workshop ? ` If you still need help, ${entry.optional_escalation_to_workshop}` : ""}`;
  }

  function _renderReflectionGuide(entry, reflection) {
    const reflectionBits = [
      reflection?.conceptLearned ? `What you already learned: ${reflection.conceptLearned}` : "",
      reflection?.whatChanged ? `What changed: ${reflection.whatChanged}` : "",
      reflection?.nextTimeCheck ? `Use this next-time check: ${reflection.nextTimeCheck}` : "",
    ].filter(Boolean).join(" ");
    return `${entry.direct_answer} Notice this: ${entry.what_to_notice} One DT concept link: ${entry.one_concept_link}. ${reflectionBits} Next move: ${entry.one_next_action} ${entry.encouragement}`.trim();
  }

  function _renderCompetitionGuide(entry) {
    return `${entry.direct_answer} How AI helps: ${entry.how_ai_helps} Human boundary: ${entry.human_boundary} Why this is responsible: ${entry.evidence_or_ethics} Demo next: ${entry.next_demo_move}`;
  }

  function _renderLearningPathwayGuide(entry) {
    const concepts = (entry.keyConcepts || []).join(", ");
    return `${entry.title}\n\n${entry.studentFriendlyAnswer}\n\nKey concepts: ${concepts}.\nSelf-check: ${entry.selfCheck}\nNext action: ${entry.nextAction}`;
  }

  function _renderQuestionGuide(entry) {
    return `Quick check: ${entry.prompt} What students often mix up: ${entry.wrong_answer_feedback} The key correction is: ${entry.correction} Try again with this in mind: ${entry.retry_prompt} If you get it right, this is what you are proving: ${entry.correct_reinforcement}`;
  }

  function _pick(obj, locale) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const sfx = L === "zh-Hant" ? "_zh" : "_en";
    return {
      title:    obj["title"   + sfx] || obj["title_en"],
      answer:   obj["answer"  + sfx] || obj["answer_en"],
      followUp: obj["follow_up" + sfx] || obj["follow_up_en"] || [],
      model:    "pre-authored-v2",
    };
  }

  function _toText(picked) {
    // Flatten to the plain `text` string the rest of the code expects.
    return { text: picked.answer, title: picked.title, followUp: picked.followUp, model: picked.model };
  }

  // ── Fallback implementations ──────────────────────────────────────────────

  function fallbackParaphraseIssues({ issueCodes, yearLevel, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const codes = (issueCodes || []).filter(c => ISSUE_RESPONSES[c]);
    if (!codes.length) {
      return {
        text: L === "zh-Hant"
          ? "你的提交看起來沒有問題。技術員已批准它進入隊列。"
          : "Your submission looks good — the technician has approved it for the queue.",
        model: "pre-authored-v2",
      };
    }
    const yr = yearLevel || "";
    const intro = L === "zh-Hant"
      ? `你的 ${yr} 提交有 ${codes.length === 1 ? "一個" : codes.length + " 個"}需要處理的地方：`
      : `Your ${yr} submission has ${codes.length === 1 ? "one thing" : codes.length + " things"} to sort out before it can be made:`;
    const parts = codes.map((code, i) => {
      const r = ISSUE_RESPONSES[code];
      const picked = _pick(r, L);
      const heading = codes.length > 1 ? `${i + 1}. ${picked.title}\n` : "";
      return `${heading}${picked.answer}`;
    });
    return { text: `${intro}\n\n${parts.join("\n\n")}`, model: "pre-authored-v2" };
  }

  function fallbackExplainRule({ ruleId, yearLevel, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const key = ruleId || yearLevel;
    const r = RULE_RESPONSES[key];
    if (r) return _toText(_pick(r, L));
    // Fallback: derive from YEAR_RULES data
    const raw = window.YEAR_RULES?.[key];
    if (!raw) return { text: "", model: "pre-authored-v2" };
    return {
      text: L === "zh-Hant"
        ? `${key} 雷射切割上限 ${raw.laser_max}，3D 列印上限 ${raw.print_max}。接受的檔案：${raw.files_ok.join("、")}。${raw.note}`
        : `${key}: laser max ${raw.laser_max}, 3D print max ${raw.print_max}. Accepted files: ${raw.files_ok.join(", ")}. ${raw.note}`,
      model: "pre-authored-v2",
    };
  }

  function fallbackExplainWorkflow({ status, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const r = WORKFLOW_RESPONSES[status];
    if (r) return _toText(_pick(r, L));
    return { text: "", model: "pre-authored-v2" };
  }

  const CONTEXTUAL_ISSUE_KNOWLEDGE = {
    LC_OPEN_PATHS: {
      aliases: ["LC_OPEN_PATHS_POSSIBLE"],
      meaning: "An open path is vector geometry where the start and end points do not join into a closed cut loop.",
      why: "A laser cutter follows vector paths literally. If a cut line is not closed, the machine may stop early, miss part of the shape, or create a part that does not fit.",
      check: "Zoom in with the Node tool and look for endpoints, gaps, or lines that do not form one continuous closed shape.",
      fix: "Close the gaps, join endpoints, or redraw the outline as a closed curve, then re-export the file.",
      concept: "closed vector paths",
      technicianNote: "Please close the open vector paths and re-export before resubmitting.",
      severity: "BLOCKER",
      evidenceKind: "detected or possible vector-geometry issue",
    },
    LC_RASTER_IMAGE: {
      meaning: "A raster image is pixel content inside a file that should contain machine-readable vector cut paths.",
      why: "Pixels may look correct on screen, but a laser cutter cannot treat them as precise cut geometry.",
      check: "Open the layer list and check whether the shape is an editable vector path or an embedded image.",
      fix: "Remove the image, trace/redraw it as vector geometry, or clearly mark it as engraving/reference if a technician confirms that pathway.",
      concept: "vector vs raster",
      technicianNote: "Please replace raster image content with vector paths or clarify it as engraving/reference.",
      severity: "BLOCKER",
      evidenceKind: "content analysis when SVG text is available",
    },
    LC_TEXT_NOT_OUTLINED: {
      aliases: ["LC_TEXT_NOT_CURVES", "LC_TEXT_NOT_CONVERTED"],
      meaning: "Editable text is still stored as a font object rather than stable vector outlines.",
      why: "If the workshop computer does not have the same font, the shape can change or disappear before cutting.",
      check: "Select the lettering and confirm it is curves/outlines, not a live text layer.",
      fix: "Convert text to outlines/curves, check the shape still looks correct, then export again.",
      concept: "text to curves",
      technicianNote: "Please convert live text to outlines/curves before resubmitting.",
      severity: "WARN",
      evidenceKind: "content analysis when SVG text is available",
    },
    LC_LINE_COLOUR_RULE: {
      aliases: ["LC_WRONG_COLOUR_MAPPING"],
      meaning: "The file uses line colours that do not clearly match the workshop cut/engrave rule.",
      why: "Laser software often uses colour to decide whether a line cuts, engraves, scores, or is ignored.",
      check: "Compare each stroke colour against the workshop colour rule for cut and engrave operations.",
      fix: "Set cut, score, and engrave lines to the approved colours and keep the file legend clear.",
      concept: "line colour logic",
      technicianNote: "Please correct the line-colour mapping so cut and engrave operations are unambiguous.",
      severity: "WARN",
      evidenceKind: "metadata or SVG stroke-colour check",
    },
    LC_DUPLICATE_LINES: {
      aliases: ["LC_DUPLICATE_LINES_POSSIBLE"],
      meaning: "Duplicate lines are overlapping paths in the same place.",
      why: "The laser may cut the same edge twice, causing burnt edges, wider kerf, or poor fit.",
      check: "Select and move suspected paths slightly, or use layer/object tools to find stacked geometry.",
      fix: "Delete duplicate paths so each cut edge exists once.",
      concept: "single cut path",
      technicianNote: "Please remove duplicate overlapping cut lines before resubmitting.",
      severity: "WARN",
      evidenceKind: "detected or possible duplicate vector geometry",
    },
    LC_MISSING_DIMENSIONS: {
      meaning: "The submission does not show enough dimensional evidence for someone else to verify the intended size.",
      why: "Fabrication depends on real size, not just appearance on screen. Missing dimensions can produce the wrong scale or fit.",
      check: "Look for width, height, thickness, slot size, scale, or a dimension screenshot.",
      fix: "Add a dimension reference or screenshot that proves the intended size.",
      concept: "scale and dimension proof",
      technicianNote: "Please add dimension evidence so the intended size can be checked.",
      severity: "WARN",
      evidenceKind: "metadata/checklist issue",
    },
    LC_SCALE_UNCLEAR: {
      meaning: "The file does not make the real-world scale clear enough.",
      why: "A design can look correct while being too small, too large, or mismatched to the material.",
      check: "Check the artboard/page size, viewBox, units, and any dimension reference.",
      fix: "Set correct units and include a dimension reference before resubmitting.",
      concept: "scale proof",
      technicianNote: "Please clarify scale/units before resubmitting.",
      severity: "WARN",
      evidenceKind: "metadata or SVG viewBox/dimension check",
    },
    LC_MATERIAL_THICKNESS_MISSING: {
      meaning: "The material thickness is missing for a laser-cut submission.",
      why: "Thickness affects slots, tabs, kerf allowance, and whether parts fit after cutting.",
      check: "Check the real material sheet and record thickness in millimetres.",
      fix: "Add the material and thickness, then adjust slots/tabs if needed.",
      concept: "material thickness and tolerance",
      technicianNote: "Please state the material thickness and update any fit-critical slots.",
      severity: "WARN",
      evidenceKind: "metadata/checklist issue",
    },
    PR_STL_UNSUPPORTED_OR_MISSING: {
      meaning: "The 3D print file is missing or is not a supported printable reference.",
      why: "The slicer needs a supported 3D file such as STL, OBJ, or 3MF before print setup can be reviewed.",
      check: "Confirm the file extension and whether the model opens in a slicer.",
      fix: "Export a supported file and include the correct reference.",
      concept: "3D print file format",
      technicianNote: "Please provide a supported 3D print file reference.",
      severity: "BLOCKER",
      evidenceKind: "metadata/reference issue",
    },
    PR_LOW_TRIANGLE_COUNT_WARNING: {
      meaning: "The STL has very few facets, so the model may be incomplete or too simple for the intended shape.",
      why: "A very low facet count can mean the export failed or only part of the model was saved.",
      check: "Open it in a slicer and confirm the full object appears.",
      fix: "Re-export the complete model and check it before submitting.",
      concept: "STL mesh evidence",
      technicianNote: "Please check that the STL export contains the full model.",
      severity: "WARN",
      evidenceKind: "basic STL metadata check",
    },
    PR_HIGH_TRIANGLE_COUNT_WARNING: {
      meaning: "The STL has a very high facet count and may be heavier than needed.",
      why: "Overly dense meshes can slow slicing and make the workflow harder without improving the printed result.",
      check: "Open the model in a slicer and check performance and detail level.",
      fix: "Simplify or re-export at an appropriate resolution if the file is too heavy.",
      concept: "mesh resolution",
      technicianNote: "Please check whether the mesh resolution is unnecessarily high.",
      severity: "INFO",
      evidenceKind: "basic STL metadata check",
    },
    PR_MANIFOLD_NOT_VERIFIED: {
      meaning: "ReadyLoop has not verified whether the STL is manifold or watertight.",
      why: "A non-manifold model can confuse the slicer because inside and outside surfaces are unclear.",
      check: "Use a slicer or mesh repair tool to check manifold/watertight status.",
      fix: "Repair holes, flipped faces, or self-intersections in a mesh tool before printing.",
      concept: "manifold geometry",
      technicianNote: "Please verify manifold/watertight geometry in a slicer or mesh repair tool.",
      severity: "INFO",
      evidenceKind: "unsupported/manual check",
    },
    PR_DIMENSIONS_NOT_VERIFIED: {
      meaning: "ReadyLoop has not verified the real dimensions of the 3D model.",
      why: "Scale mistakes can make a printable model too small, too large, or unsuitable for the machine.",
      check: "Open the file in a slicer and check X, Y, and Z dimensions.",
      fix: "Set the intended scale and include dimension evidence if required.",
      concept: "3D scale proof",
      technicianNote: "Please verify X/Y/Z dimensions in the slicer.",
      severity: "INFO",
      evidenceKind: "unsupported/manual check",
    },
    PR_SUPPORT_ORIENTATION_REVIEW: {
      meaning: "Support and orientation still need human or slicer review.",
      why: "Orientation affects strength, surface quality, support material, and print success.",
      check: "Preview supports and layer direction in the slicer.",
      fix: "Rotate the part or add supports where needed, then ask for technician review.",
      concept: "support and orientation",
      technicianNote: "Please review orientation and supports in the slicer before queueing.",
      severity: "INFO",
      evidenceKind: "unsupported/manual check",
    },
    PR_MATERIAL_MISSING: {
      meaning: "The 3D print material is missing or unclear.",
      why: "Material choice affects strength, flexibility, finish, print settings, and whether the part is suitable for its purpose.",
      check: "Check which filament/material the school workflow expects and whether the part requirements match it.",
      fix: "Add the intended material or ask for an approved alternative before review.",
      concept: "material-process fit",
      technicianNote: "Please state the intended 3D print material or choose an approved alternative.",
      severity: "WARN",
      evidenceKind: "metadata/checklist issue",
    },
    MATERIAL_UNAVAILABLE: {
      aliases: ["MATERIAL_UNSAFE", "MATERIAL_NOT_AVAILABLE"],
      meaning: "The requested material is unavailable, unsafe, or not approved for the selected process.",
      why: "Fabrication depends on workshop-safe materials. Unavailable or unsafe material can delay the queue, damage equipment, or create safety risks.",
      check: "Compare the requested material with the current workshop-approved material list.",
      fix: "Choose an approved alternative or ask the teacher/technician to confirm the material before resubmitting.",
      concept: "material-process fit",
      technicianNote: "Please choose an approved material or explain why this material is required.",
      severity: "WARN",
      evidenceKind: "workflow/material availability issue",
    },
    MISSING_FILE_REFERENCE: {
      meaning: "The submission does not include a file reference or Drive link.",
      why: "A technician cannot review fabrication evidence without knowing which file to inspect.",
      check: "Confirm that a file reference, filename, or approved Drive link is attached.",
      fix: "Add the correct file reference before submitting.",
      concept: "submission evidence",
      technicianNote: "Please attach the file reference needed for review.",
      severity: "BLOCKER",
      evidenceKind: "metadata/reference issue",
    },
    UNSUPPORTED_EXTENSION: {
      meaning: "The file extension is not in the expected list for the chosen fabrication process.",
      why: "Unsupported formats may not open in the workshop workflow.",
      check: "Compare the file extension with the accepted formats for laser cutting or 3D printing.",
      fix: "Export to a supported format and attach the new reference.",
      concept: "file format readiness",
      technicianNote: "Please export to a supported fabrication file format.",
      severity: "BLOCKER",
      evidenceKind: "metadata/reference issue",
    },
    MACHINE_EXTENSION_MISMATCH: {
      meaning: "The chosen machine/process and the file extension do not match.",
      why: "A laser cutter and 3D printer expect different kinds of file evidence.",
      check: "Check whether this is a laser-cut file or a 3D print file, then compare the extension.",
      fix: "Choose the correct machine/process or export the file in the matching format.",
      concept: "process-file match",
      technicianNote: "Please match the file format to the selected fabrication process.",
      severity: "BLOCKER",
      evidenceKind: "metadata/reference issue",
    },
    MISSING_DESIGN_INTENTION: {
      meaning: "The design intention is missing or too unclear.",
      why: "Technicians and teachers need to understand what the part is meant to do, not only what file was attached.",
      check: "Read the intention box and ask whether it explains purpose, material choice, and success criteria.",
      fix: "Write one or two clear sentences explaining what the design should achieve and why the chosen process fits.",
      concept: "design intention",
      technicianNote: "Please add a clearer design intention before review.",
      severity: "WARN",
      evidenceKind: "metadata/checklist issue",
    },
    DRIVE_LINK_REFERENCE_ONLY: {
      meaning: "A Drive link is being treated as a reference only.",
      why: "In PUBLIC_DEMO, ReadyLoop does not fetch private Drive contents or inspect hidden files.",
      check: "Confirm the link is accessible to the technician in the real school workflow.",
      fix: "Share the Drive file using the approved school policy or provide a safer reference.",
      concept: "Drive evidence policy",
      technicianNote: "Please ensure the Drive link is accessible under the approved school policy.",
      severity: "INFO",
      evidenceKind: "metadata/reference issue",
    },
    DRIVE_LINK_INACCESSIBLE: {
      meaning: "The Drive link may not be accessible to reviewers.",
      why: "If a technician cannot open the evidence, they cannot inspect the file.",
      check: "Open the link in the account or role that will review it.",
      fix: "Update sharing/access or use the approved school Drive folder workflow.",
      concept: "evidence access",
      technicianNote: "Please update Drive access so the file can be reviewed.",
      severity: "BLOCKER",
      evidenceKind: "permission/reference issue",
    },
    EMAIL_PREVIEW_ONLY: {
      meaning: "The notification is preview/status only.",
      why: "PUBLIC_DEMO must not send real email to students or staff.",
      check: "Look for notification status rather than assuming an email was sent.",
      fix: "Use school-internal email only after explicit policy approval and configuration.",
      concept: "notification safety",
      technicianNote: "Email is preview-only unless school-internal email is explicitly enabled.",
      severity: "INFO",
      evidenceKind: "workflow safety status",
    },
    PUBLIC_DEMO_SESSION_ONLY: {
      meaning: "The public demo stores sample/demo records in this browser session.",
      why: "This prevents public testing from touching production student records.",
      check: "Confirm the ID starts with RL-DEMO and the page says demo/test mode.",
      fix: "Use a school-owned deployment for real internal workflow testing.",
      concept: "public demo boundary",
      technicianNote: "This is a public-demo/session record, not a production submission.",
      severity: "INFO",
      evidenceKind: "data-mode status",
    },
  };

  Object.keys(CONTEXTUAL_ISSUE_KNOWLEDGE).forEach(code => {
    (CONTEXTUAL_ISSUE_KNOWLEDGE[code].aliases || []).forEach(alias => {
      CONTEXTUAL_ISSUE_KNOWLEDGE[alias] = {
        ...CONTEXTUAL_ISSUE_KNOWLEDGE[code],
        canonicalCode: code,
      };
    });
  });

  function contextualIssueForCode_(code) {
    const key = String(code || "").trim().toUpperCase();
    if (!key) return null;
    const issue = CONTEXTUAL_ISSUE_KNOWLEDGE[key];
    return issue ? { code: issue.canonicalCode || key, ...issue } : null;
  }

  function contextualIssueFromQuestion_(q) {
    const normalized = String(q || "").toLowerCase();
    for (const code of Object.keys(CONTEXTUAL_ISSUE_KNOWLEDGE)) {
      const words = code.toLowerCase().replace(/_/g, " ");
      if (normalized.includes(code.toLowerCase()) || normalized.includes(words)) {
        return contextualIssueForCode_(code);
      }
    }
    if (/open path|open paths|path.*not closed/.test(normalized)) return contextualIssueForCode_("LC_OPEN_PATHS");
    if (/raster|pixel|image layer/.test(normalized)) return contextualIssueForCode_("LC_RASTER_IMAGE");
    if (/text.*curve|text.*outline|font|text not/.test(normalized)) return contextualIssueForCode_("LC_TEXT_NOT_OUTLINED");
    if (/line colour|line color|colour mapping|color mapping/.test(normalized)) return contextualIssueForCode_("LC_LINE_COLOUR_RULE");
    if (/duplicate|double line|overlap/.test(normalized)) return contextualIssueForCode_("LC_DUPLICATE_LINES");
    if (/dimension|scale/.test(normalized)) return contextualIssueForCode_("LC_MISSING_DIMENSIONS");
    if (/material thickness|thickness/.test(normalized)) return contextualIssueForCode_("LC_MATERIAL_THICKNESS_MISSING");
    if (/manifold|watertight/.test(normalized)) return contextualIssueForCode_("PR_MANIFOLD_NOT_VERIFIED");
    if (/support|orientation/.test(normalized)) return contextualIssueForCode_("PR_SUPPORT_ORIENTATION_REVIEW");
    if (/material unavailable|material not available|unsafe material|material unsafe|material missing|no material/.test(normalized)) return contextualIssueForCode_("MATERIAL_UNAVAILABLE");
    if (/inaccessible drive|drive.*inaccessible|drive.*not open|drive.*cannot open|file evidence.*not open|file link.*not open/.test(normalized)) return contextualIssueForCode_("DRIVE_LINK_INACCESSIBLE");
    if (/drive link|file link|file reference/.test(normalized)) return contextualIssueForCode_("DRIVE_LINK_REFERENCE_ONLY");
    return null;
  }

  function intentFromVagueQuestion_(q) {
    const text = String(q || "").toLowerCase();
    if (/(why is this issue important|why is this important|why does this matter|why is this serious|why should i care|is this serious|why is this a problem|why does it matter|why important)/.test(text)) return "importance";
    if (/(what does this mean|what does it mean|explain this simply|explain simply|explain this|what is this issue|what is this|what does this issue mean)/.test(text)) return "meaning";
    if (/(how do i fix it|how do i fix this|what should i do next|what should i do|what next|what should i check|what should i revise|what should i revise first|how should i fix|fix it|check first)/.test(text)) return "fix";
    if (/(can i submit|should i submit|is it ready|is my file ready|submit now)/.test(text)) return "submit";
    if (/(give me an example|example)/.test(text)) return "example";
    if (/(what should i ask the technician|ask the technician|technician question)/.test(text)) return "technician";
    return "";
  }

  function starterIntentFromQuestion_(q) {
    const text = String(q || "").toLowerCase();
    if (/(ask me (a|one) question|can you ask me|quiz me(?! on\b)|test me(?! on\b)|check me|practice question|self[- ]?check question|question before i submit)/.test(text)) return "self-check";
    if (/(what should i ask the technician|how should i ask the technician|what do i tell the technician|technician question|ask the technician|workshop help)/.test(text)) return "technician";
    if (/(i don.?t know what to ask|not sure what to ask|what can i ask|what should i ask|what question should i ask|where do i start|where should i start|where do i begin|where should i begin|help me start|first thing i should do|what should i do first|what is the first step)/.test(text)) return "starter";
    if (/(explain this page|what is this page for|what do i do on this page|what matters here|why am i here)/.test(text)) return "page";
    return "";
  }

  function selectedIssueFromContexts_(q, currentJob, submissionContext, roleContext, learningContext, fileAnalysisContext) {
    const direct = contextualIssueFromQuestion_(q);
    if (direct) return direct;
    const selected = learningContext?.selectedIssue || learningContext?.selectedIssueContext || null;
    const selectedCode = selected?.issueCode || selected?.code || selected?.key;
    const selectedIssue = contextualIssueForCode_(selectedCode);
    if (selectedIssue) {
      return {
        ...selectedIssue,
        meaning: selected?.body || selectedIssue.meaning,
        check: selected?.toolCheck || selectedIssue.check,
        fix: selected?.action || selected?.fixNow || selectedIssue.fix,
      };
    }
    const currentCode = Array.isArray(currentJob?.issues) ? currentJob.issues[0] : null;
    const currentIssue = contextualIssueForCode_(currentCode);
    if (currentIssue) return currentIssue;
    const analysisCodes = [
      ...(fileAnalysisContext?.issueCodes || []),
      ...((fileAnalysisContext?.issues || []).map(issue => issue.issueCode || issue.code)),
      ...(submissionContext?.latestIssueCodes || []),
      ...(roleContext?.latestSubmission?.issueCodes || []),
    ];
    for (const code of analysisCodes) {
      const found = contextualIssueForCode_(code);
      if (found) return found;
    }
    return null;
  }

  function selectedConceptFromContexts_(q, currentFocus, matchedConcepts, learningContext) {
    if (matchedConcepts[0]) return matchedConcepts[0];
    const focusTitle = learningContext?.selectedIssue?.term || learningContext?.currentConceptFocus || currentFocus?.title;
    if (!focusTitle) return currentFocus || null;
    return {
      title: focusTitle,
      definition: currentFocus?.definition || "a DT concept connected to the file decision you are making now.",
      whyItMatters: currentFocus?.whyItMatters || "fabrication machines need clear, machine-readable evidence rather than only a drawing that looks right.",
      selfCheck: currentFocus?.selfCheck || "Explain what the machine will read, then check the file evidence.",
      relatedTerms: currentFocus?.relatedTerms || [],
    };
  }

  function renderContextualIssueAnswer_(issue, intent, q, L, fileAnalysisContext) {
    const code = issue.code || issue.issueCode || "ISSUE";
    const modeLine = fileAnalysisContext?.mode
      ? `Analysis mode: ${fileAnalysisContext.mode}. `
      : "";
    const unsupported = (fileAnalysisContext?.unsupportedChecks || []).slice(0, 2).join(" ");
    const manualLine = unsupported
      ? ` Not checked here: ${unsupported}`
      : "";
    if (intent === "submit") {
      return {
        text: `${code} means ${issue.meaning} ${modeLine}If this issue is a blocker, fix it before treating the file as ready; if it is a warning, you can submit only when the required evidence is present and you understand the risk.\n\nWhy it matters: ${issue.why}\n\nNext action: ${issue.check} Then ${issue.fix.toLowerCase()} This is preparation guidance, not approval; a technician still makes the final review.${manualLine}`,
        model: "pre-authored-v11-contextual-fallback",
      };
    }
    if (intent === "meaning") {
      return {
        text: `${code} means ${issue.meaning}\n\nWhy it matters: ${issue.why}\n\nNext action: ${issue.check} The related DT concept is ${issue.concept}. Technician review is still required.`,
        model: "pre-authored-v11-contextual-fallback",
      };
    }
    if (intent === "fix") {
      return {
        text: `Fix ${code} by checking the evidence first, then changing the file deliberately.\n\nCheck: ${issue.check}\nFix: ${issue.fix}\n\nNext action: do that one check now, then re-run the pre-submit/revision check. AI can explain the issue, but the technician still reviews the final fabrication decision.`,
        model: "pre-authored-v11-contextual-fallback",
      };
    }
    if (intent === "example") {
      return {
        text: `Example: ${issue.concept} matters because the machine follows the file evidence literally. For ${code}, a file can look acceptable on screen while still being unclear for fabrication.\n\nWhy it matters: ${issue.why}\n\nNext action: ${issue.check} Ask the technician using this wording if unsure: "${issue.technicianNote}"`,
        model: "pre-authored-v11-contextual-fallback",
      };
    }
    if (intent === "technician") {
      return {
        text: `Ask the technician about ${code} using the evidence, not a vague "is this okay?" question.\n\nYou can ask: "${issue.technicianNote}"\n\nNext action: include what you already checked: ${issue.check} The technician makes the final review decision.`,
        model: "pre-authored-v11-contextual-fallback",
      };
    }
    return {
      text: `${code} is important because ${issue.why}\n\nWhat it means: ${issue.meaning}\nWhat to check: ${issue.check}\nHow to fix it: ${issue.fix}\n\nNext action: fix or verify this one issue before submitting. This is a learning check, not approval; the technician still makes the final review.${manualLine}`,
      model: "pre-authored-v11-contextual-fallback",
    };
  }

  function renderContextualConceptAnswer_(concept, intent, L) {
    const title = concept?.title || "this DT concept";
    const definition = concept?.definition || "a concept that helps connect the drawing on screen to what the machine can actually make.";
    const why = concept?.whyItMatters || "fabrication works from clear digital evidence, material constraints, and machine rules.";
    const check = concept?.selfCheck || "Say what the machine will read, then check the file evidence.";
    return {
      text: `${title}: ${definition}\n\nWhy it matters: ${why}\n\nExample: a design can look correct on screen but still fail if the machine-readable evidence is unclear.\n\nNext action: ${check}`,
      model: "pre-authored-v11-contextual-fallback",
    };
  }

  function renderPageFallback_(page, L) {
    const pages = {
      studio: "Study Studio is for learning the concept before you touch the file again. Pick one term, answer one quick check, then return to the file with a clearer rule.",
      presubmit: "Pre-Submit is for finding likely fabrication problems before upload. It combines checklist guidance, metadata/reference checks, and content analysis only when safe content is available.",
      submit: "Submit is where you provide the evidence a human reviewer needs: project title, machine/process, material, file reference, and design intention.",
      submissions: "Submissions is where you check whether your demo or school workflow record saved and what status it currently has.",
      revision: "Revision Clinic is where you connect a returned issue to a DT concept, fix the cause, and reflect before resubmitting.",
      progress: "My Progress shows learning evidence, not grades. Use it to decide what concept to study next.",
      reflect: "Reflect is where you turn a returned issue or completed job into a next-time habit.",
    };
    const body = pages[page] || "ReadyLoop is a Learn, Check, Submit, Revise, Reflect workflow for IB Design Technology fabrication readiness.";
    return {
      text: `${body}\n\nWhy it matters: fabrication machines follow digital instructions literally, so unclear evidence can waste material, fail to fit, or require return/revision.\n\nNext action: choose one visible issue or concept, check the file evidence, and ask the technician if the risk is still unclear. Humans keep final review and fabrication decisions.`,
      model: "pre-authored-v11-contextual-fallback",
    };
  }

  function renderQuestionStarterAnswer_({ q, intent, currentJob, submissionContext, roleContext, learningContext, fileAnalysisContext, currentFocus, matchedConcepts }) {
    const page = learningContext?.currentPage || learningContext?.page || roleContext?.currentPage || "";
    const loopStep = learningContext?.loopStep || "current";
    const issue = selectedIssueFromContexts_(q, currentJob, submissionContext, roleContext, learningContext, fileAnalysisContext);
    const concept = selectedConceptFromContexts_(q, currentFocus, matchedConcepts, learningContext);
    const conceptTitle = concept?.title || "the DT concept connected to this file";
    const pageLabel = page ? `the ${page} page` : "this ReadyLoop step";
    const status = submissionContext?.latestSubmissionStatus || currentJob?.state || roleContext?.latestSubmission?.status || "";
    const statusLine = status ? ` Current visible status: ${status}.` : "";

    if (intent === "technician") {
      if (issue) return renderContextualIssueAnswer_(issue, "technician", q, "en", fileAnalysisContext);
      return {
        text: `Ask the technician with evidence, not a vague "is this okay?" question.\n\nUse this starter: "I am on ${pageLabel}, preparing this file for review. I have checked the machine/process, material, file reference, and design intention. Can you confirm which fabrication risk I should check next?"\n\nNext action: include the exact issue code or file-analysis warning if one is visible. The technician keeps the final review decision.`,
        model: "pre-authored-v12-question-starter",
      };
    }

    if (intent === "self-check") {
      if (issue) {
        return {
          text: `Question: What file evidence would prove that ${issue.code} is fixed?\n\nA strong answer should mention: ${issue.check}\n\nNext action: do that check before you upload or resubmit. This is a learning self-check; a technician still makes the final fabrication review.`,
          model: "pre-authored-v12-question-starter",
        };
      }
      return {
        text: `Question: What will the machine read from your file, and what evidence proves it?\n\nA strong answer should connect ${conceptTitle} to one visible file detail such as paths, scale, material, support/orientation, or design intention.${statusLine}\n\nNext action: answer that in one sentence, then run the next ReadyLoop check on ${pageLabel}. Humans keep final review and fabrication decisions.`,
        model: "pre-authored-v12-question-starter",
      };
    }

    if (intent === "page") {
      return renderPageFallback_(page, "en");
    }

    if (issue) {
      return {
        text: `Start with the visible issue: ${issue.code}. It means ${issue.meaning}\n\nWhy it matters: ${issue.why}\n\nNext action: ${issue.check} Then ask a follow-up like, "What does ${issue.code} mean?" or "How do I fix ${issue.code}?" AI can guide preparation, but the technician keeps the final review decision.`,
        model: "pre-authored-v12-question-starter",
      };
    }

    if (fileAnalysisContext) {
      const codes = [
        ...(fileAnalysisContext.issueCodes || []),
        ...((fileAnalysisContext.issues || []).map(issueItem => issueItem.issueCode || issueItem.code)),
      ].filter(Boolean).slice(0, 3);
      const codeLine = codes.length ? ` Visible analysis issue codes: ${codes.join(", ")}.` : "";
      return {
        text: `Start with the file-analysis evidence, not a broad question.${codeLine}\n\nWhy it matters: analysis can show preparation warnings, but it does not inspect hidden Drive files or approve fabrication.\n\nNext action: ask "What did the analysis inspect?" or fix the highest-severity visible warning first. A technician still makes the final review decision.`,
        model: "pre-authored-v12-question-starter",
      };
    }

    return {
      text: `Start with ${pageLabel} and the ${loopStep} step. The safest first question is: "What is the one file detail I should check before moving on?"\n\nWhy it matters: fabrication machines follow paths, dimensions, materials, and setup rules literally, so one clear check is better than guessing.\n\nNext action: choose one visible concept such as ${conceptTitle}, check one file detail, then ask a more specific follow-up. Humans keep final review and fabrication decisions.`,
      model: "pre-authored-v12-question-starter",
    };
  }

  function fallbackAsk({ question, locale, current_job_json, issue_families_json, concept_focus_json, concept_library_json, mastery_map_json, progress_json, reflection_json, role_context_json, learning_context_json, submission_context_json, scopedContext }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const q = (question || "").toLowerCase();
    let currentJob = null;
    let issueFamilies = [];
    let conceptFocus = null;
    let conceptLibrary = [];
    let masteryMap = [];
    let progress = null;
    let reflection = null;
    let roleContext = null;
    let learningContext = null;
    let submissionContext = null;
    try { currentJob = current_job_json ? JSON.parse(current_job_json) : null; } catch (err) {}
    try { issueFamilies = issue_families_json ? JSON.parse(issue_families_json) : []; } catch (err) {}
    try { conceptFocus = concept_focus_json ? JSON.parse(concept_focus_json) : null; } catch (err) {}
    try { conceptLibrary = concept_library_json ? JSON.parse(concept_library_json) : []; } catch (err) {}
    try { masteryMap = mastery_map_json ? JSON.parse(mastery_map_json) : []; } catch (err) {}
    try { progress = progress_json ? JSON.parse(progress_json) : null; } catch (err) {}
    try { reflection = reflection_json ? JSON.parse(reflection_json) : null; } catch (err) {}
    try { roleContext = role_context_json ? JSON.parse(role_context_json) : (scopedContext?.roleContext || null); } catch (err) {}
    try { learningContext = learning_context_json ? JSON.parse(learning_context_json) : (scopedContext?.learningContext || null); } catch (err) {}
    try { submissionContext = submission_context_json ? JSON.parse(submission_context_json) : (scopedContext?.submissionContext || null); } catch (err) {}
    const uniq = (values) => Array.from(new Set((values || []).filter(Boolean)));
    const firstIssueCode = Array.isArray(currentJob?.issues) ? currentJob.issues[0] : null;
    const firstIssue = firstIssueCode && window.ISSUE_CODES ? window.ISSUE_CODES[firstIssueCode] : null;
    const firstIssueResponse = firstIssueCode ? ISSUE_RESPONSES[firstIssueCode] : null;
    const currentFocus = conceptFocus?.current || conceptFocus?.recommended || null;
    const availableConcepts = (conceptLibrary && conceptLibrary.length > 0)
      ? conceptLibrary
      : Object.values(window.DT_CONCEPTS || {});
    const matchedConcepts = availableConcepts.filter((concept) => {
      const title = String(concept?.title || "").toLowerCase();
      if (title && q.includes(title)) return true;
      return (concept?.relatedTerms || []).some((term) => {
        const lower = String(term || "").toLowerCase();
        return lower.length >= 4 && q.includes(lower);
      });
    }).slice(0, 2);
    const fallbackTerms = uniq([
      ...(currentJob?.relatedTerms || []),
      ...(currentFocus?.dtTerms || []),
      ...(matchedConcepts[0]?.relatedTerms || []),
      ...(progress?.vocabTerms || []),
      ...((reflection?.vocabularyNowUnderstand || "").split(/[,;\n]/).map(term => term.trim()).filter(Boolean)),
      ...(issueFamilies[0]?.dtTerms || []),
    ]).slice(0, 6);
    const matchedConceptGuide = _matchGuideEntry(q, CONCEPT_GUIDE_LIBRARY);
    const matchedSupportGuide = _matchGuideEntry(q, SUPPORT_GUIDE_LIBRARY);
    const matchedReflectionGuide = _matchGuideEntry(q, REFLECTION_GUIDE_LIBRARY);
    const matchedCompetitionGuide = _matchGuideEntry(q, COMPETITION_GUIDE_LIBRARY);
    const matchedLearningPathwayGuide = _matchGuideEntry(q, LEARNING_PATHWAY_GUIDES);
    const matchedQuestionGuide = _matchQuestionGuide(q);
    const roleSupportPrompt = /(teacher|technician|admin|judge|mini-lesson|mini lesson|reteach|issue pattern|supportive nudge|feedback wording|approving|rejecting|issue code|human-controlled|human controlled|safeguard|privacy|role-based|sample data|demo data)/.test(q);
    const fileAnalysisContext = currentJob?.fileAnalysis || submissionContext?.fileAnalysis || null;
    const fileAnalysisCodes = fileAnalysisContext
      ? uniq([
          ...(fileAnalysisContext.issueCodes || []),
          ...((fileAnalysisContext.issues || []).map(issue => issue.issueCode || issue.code)),
        ]).slice(0, 6)
      : [];

    // Keep curriculum-cap questions anchored to the selected submission. A job can
    // have several issues, so using only issues[0] can incorrectly route an
    // oversize-file question to raster/vector or generic revision guidance.
    const currentIssueCodes = Array.isArray(currentJob?.issues) ? currentJob.issues : [];
    const hasYearGroupSizeIssue = currentIssueCodes.includes("LC_SIZE_OVER_YEAR_LIMIT");
    const asksYearGroupSizeCap = /(curriculum size cap|year[- ]group (size )?(cap|limit)|y9 (size )?(cap|limit)|size (cap|limit)|oversi[sz]e|too (large|big))/.test(q);
    const continuesSizeCapCheck = hasYearGroupSizeIssue
      && /(name the checks|checks i will do earlier|check earlier next time|before the workshop (has to )?catch|what should i check before i resubmit)/.test(q);

    if (hasYearGroupSizeIssue && (asksYearGroupSizeCap || continuesSizeCapCheck)) {
      const title = currentJob?.title || "this Y9 laser project";
      const dimensions = currentJob?.dimensions || "312 × 280 mm";
      return {
        text: L === "zh-Hant"
          ? `${title} 的重點是課程尺寸上限，不是機器床限制。你目前的檔案是 ${dimensions}；Y9 雷射切割上限是 250 × 250 mm（25 × 25 cm），所以寬度超出 62 mm、高度超出 30 mm。\n\n重新提交前請檢查：1）單位是 mm；2）畫板和所有切割路徑的整體 bounding box 都不超過 250 × 250 mm；3）等比例縮放，避免拉伸圖案；4）縮放後重新檢查 3 mm 夾板的 kerf、槽寬和向量路徑；5）匯出新版本並附上尺寸截圖。若作品必須保持更大，請先與老師討論 Special Request，不要自行假設已獲批准。\n\n下一步：把畫板設為最多 250 × 250 mm，選取全部圖稿並等比例縮放，再用 Transform/Measure 面板記錄最後寬高。技術員仍會作最終製作審核。`
          : `${title} is being checked against a curriculum size cap, not the machine-bed limit. Your current file is ${dimensions}; the Y9 laser cap is 250 × 250 mm (25 × 25 cm), so it is 62 mm too wide and 30 mm too tall.\n\nBefore you resubmit, check: 1) the document units are mm; 2) both the artboard and the combined cut-path bounding box are no more than 250 × 250 mm; 3) you scale proportionally rather than stretching the knot; 4) after scaling, you recheck kerf, slot widths, and vector paths for the 3 mm ply; and 5) you export a new version with a dimension screenshot. If the piece genuinely must stay larger, discuss a Special Request with your teacher instead of assuming approval.\n\nNext action: set the artboard to a maximum of 250 × 250 mm, select all artwork, scale proportionally, then record the final width and height from the Transform/Measure panel. A technician still makes the final fabrication review.`,
        model: "pre-authored-v14-size-cap-context",
      };
    }

    // Technician wording requests should stay anchored to the selected project
    // and issue instead of being swallowed by the broader file-analysis route.
    const technicianFriendlyIssue = contextualIssueFromQuestion_(q);
    const wantsStudentFriendlyNote = /(student[- ]friendly|student[- ]safe|learning note|feedback wording|write.*note|draft.*note|explain.*student)/.test(q);
    if (technicianFriendlyIssue && wantsStudentFriendlyNote) {
      const promptProjectRaw = String(question || "").match(/\bfor\s+(.+?)(?:\.|,|\s+do not\b|\s+without\b|\s+keep\b|$)/i)?.[1]?.trim();
      const promptProject = promptProjectRaw?.replace(/^[A-Z0-9_]+\s+for\s+/i, "").trim();
      const projectTitle = promptProject || currentJob?.title || roleContext?.selectedJob?.title || roleContext?.latestSubmission?.title || "this project";
      return {
        text: `Suggested learning note for ${projectTitle}\n\nIssue selected: ${technicianFriendlyIssue.code} — ${technicianFriendlyIssue.meaning}\n\nStudent-facing note: "${technicianFriendlyIssue.technicianNote}"\n\nCheck before sending: verify that the preview, issue pin, or file evidence actually shows this problem. If it does, ask the student to ${technicianFriendlyIssue.fix.charAt(0).toLowerCase()}${technicianFriendlyIssue.fix.slice(1)}\n\nThis wording explains one fixable DT concept without approving, rejecting, or grading the work. The technician keeps the final review and production decision.`,
        model: "pre-authored-v13-role-context",
      };
    }

    const asksFileAnalysis = /(what did the analysis find|what did analysis inspect|what did the analysis actually inspect|what did it inspect|what did it not inspect|what was not inspected|file analysis|analysis find|how reliable is this analysis|how reliable is file analysis|is this analysis reliable|can i trust this analysis|raster image|why is text not converted|text not converted a problem|possible open path|open path possible|why can.t it check manifold|why can’t it check manifold|manifold geometry|can i submit anyway|does this analysis approve|what still needs manual checking|what can read(yloop)? detect automatically|can readyloop inspect drive files|inspect drive files|drive files in public demo|hidden drive|what file analysis is enabled|svg heuristic|external service)/.test(q)
      || ((/is my file ready|what should i fix first/.test(q)) && fileAnalysisContext);
    if (asksFileAnalysis && !/(reflection|what should i say i learned)/.test(q)) {
      const mode = fileAnalysisContext?.mode || "not available";
      const codes = fileAnalysisCodes.length ? fileAnalysisCodes.join(", ") : "no visible analysis issue codes";
      const unsupported = (fileAnalysisContext?.unsupportedChecks || []).slice(0, 2).join(" ") || "hidden file contents, exact dimensions, manifold geometry, supports, machine settings, and staff safety decisions are not fully verified here.";
      let exact = "ReadyLoop can explain the current analysis level, but it cannot certify the file.";
      if (/raster image/.test(q)) exact = "A raster image is made of pixels. For laser cutting, the cutter needs vector paths for cut geometry, so raster content must be traced, removed, or deliberately treated as engraving/reference with staff approval.";
      if (/text not converted|text.*outline|text.*curve/.test(q)) exact = "Editable text can change when fonts are missing. Convert text to outlines/curves so the laser sees stable geometry instead of a font dependency.";
      if (/possible open path|open path possible|open path/.test(q)) exact = "Possible open path means ReadyLoop saw a path/line/polyline pattern that may not close into a complete cut loop. It is a heuristic, so inspect endpoints in the vector editor before deciding.";
      if (/manifold|whole file|fully check/.test(q)) exact = "ReadyLoop does not fully verify manifold geometry, wall thickness, dimensions, support orientation, or hidden Drive file contents. Use a slicer or mesh repair tool, then a technician still reviews.";
      if (/submit anyway|is my file ready/.test(q)) exact = "You may submit when the required evidence is present, but a blocker should be fixed first. Analysis is preparation evidence, not approval.";
      if (/approve|does this analysis approve/.test(q)) exact = "No. File analysis never approves or rejects a submission. It highlights evidence for a human technician to review.";
      if (/how reliable|analysis reliable|trust this analysis/.test(q)) exact = "Treat ReadyLoop analysis as a useful preparation check, not a final decision. Metadata/reference checks can catch missing references or mismatches, SVG checks are heuristic, and STL checks do not prove manifold geometry, dimensions, support orientation, or safety. Technician review still decides what is safe to fabricate.";
      if (/what did.*inspect|what was not inspected|what did it not inspect|not inspect/.test(q)) exact = "ReadyLoop inspected only the visible analysis evidence available to this session: metadata/reference fields and supported safe content such as pasted/sample SVG or basic ASCII STL metadata. It did not inspect hidden Drive contents, exact machine settings, full geometry, real dimensions, manifold validity, supports, or safety suitability.";
      if (/drive files in public demo|inspect drive files|hidden drive/.test(q)) exact = "No. In PUBLIC_DEMO, ReadyLoop treats Drive links as references only. It does not fetch private Drive files or inspect hidden file contents.";
      return {
        text: `${exact}\n\nCurrent analysis mode: ${mode}. Visible issue codes: ${codes}. Not checked or still manual: ${unsupported}\n\nNext action: fix the highest-severity issue if one is visible, then submit or ask the technician with the exact issue code. Human technician review remains required.`,
        model: "pre-authored-v10-file-analysis",
      };
    }

    if (matchedSupportGuide && roleSupportPrompt) {
      return {
        text: _renderSupportGuide(matchedSupportGuide),
        model: "pre-authored-v6",
      };
    }

    if (/(what should i check before laser cutting|check before laser cutting|before laser cutting|laser cutting checklist)/.test(q)) {
      return {
        text: "Before laser cutting, check that cut paths are real vectors, open paths are closed, duplicate lines are removed, text is converted to outlines, line colours match the workshop rule, and material thickness/kerf are considered.\n\nWhy it matters: the laser follows vector instructions literally, so unclear paths or colour rules can cut the wrong thing or waste material.\n\nNext action: inspect one cut path in the vector editor, then run Pre-Submit Check. This is preparation evidence; the technician still makes the final fabrication review.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(what should i check before 3d printing|check before 3d printing|before 3d printing|3d printing checklist|3d print checklist)/.test(q)) {
      return {
        text: "Before 3D printing, check scale, STL or 3MF export quality, manifold geometry, wall thickness, support need, orientation, overhangs, and infill.\n\nWhy it matters: the slicer must understand what is solid, what needs support, and what size the part should be. ReadyLoop can guide these checks but does not fully verify hidden file geometry.\n\nNext action: open the file in a slicer, check scale and mesh warnings, then submit for human technician review.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(what should i check before sharing this demo|before sharing this demo)/.test(q)) {
      return {
        text: "Before sharing the public demo, check that only sample data is visible, emails are preview-only, AI boundaries are clear, and role-based safeguards are visible.\n\nWhy it matters: the public demo should show the learning workflow without exposing private student data, writing production records, sending Gmail, or implying AI approval.\n\nNext action: open Admin, confirm PUBLIC_DEMO boundary wording, then show Student/Technician/Teacher with demo records only.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(why is no real email sent|why no real email|are real emails sent|are emails sent|email preview only|no real email)/.test(q)) {
      return {
        text: "No real email is sent in PUBLIC_DEMO. ReadyLoop shows notification status or preview wording only so public testing cannot contact students or staff.\n\nWhy it matters: a public demo must not expose private data, send Gmail, or imply that a school workflow has already notified someone.\n\nNext action: use the visible receipt/status as demo evidence. Real email belongs only in SCHOOL_INTERNAL after policy approval and explicit configuration.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(is public demo safe|public demo safe|is the public demo safe|does public demo save real student records|public demo.*real student|public demo.*production)/.test(q)) {
      return {
        text: "Yes, the public demo is safe for sample use because it stays in PUBLIC_DEMO mode: browser session storage and RL-DEMO sample records only, no production Sheet writes, no real Drive upload, no real Gmail send, and no private student data exposure.\n\nWhy it matters: judges and visitors can test the workflow without touching school records, the production dashboard, or real student production records.\n\nNext action: use RL-DEMO sample submissions for public testing. Use a separate school-owned deployment before any real student workflow.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(where is data stored|where are data stored|where are submissions stored|where is submission data stored|where is the data stored|data storage|stored data)/.test(q)) {
      return {
        text: "In PUBLIC_DEMO, ReadyLoop uses browser session storage and RL-DEMO sample records for the visible workflow. It does not write public-demo submissions to production Sheets, real Drive folders, or real student production records.\n\nIn SCHOOL_INTERNAL, data is stored only after a school-owned deployment configures approved Google Sheets, Drive policy, roles, audit logging, and email settings.\n\nNext action: check the Admin mode/preflight panel before treating any data as school-internal records.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(why is school_internal disabled|why is school internal disabled|why school_internal disabled|school_internal disabled|school internal disabled|why is school internal mode off|why is production mode disabled)/.test(q)) {
      return {
        text: "SCHOOL_INTERNAL is disabled by default because the public demo must stay sample-only. A real school workflow needs a school-owned deployment, approved Sheet/Drive configuration, role provisioning, audit policy, privacy/retention review, and staff UAT before it can handle real submissions.\n\nWhy it matters: enabling school-internal mode without config could create unclear storage, permissions, email, or access-control risks.\n\nNext action: keep the public demo in PUBLIC_DEMO mode and run preflight in a separate school-owned Apps Script project before changing mode.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(why is this not just a chatbot|not just a chatbot|why isn'?t this just a chatbot|just a chatbot)/.test(q)) {
      return {
        text: "ReadyLoop is not just a chatbot because the AI is embedded inside a fabrication learning workflow: Learn, Check, Submit, Revise, and Reflect. It uses page context, issue codes, submission status, file-analysis limits, and role-specific views to guide the next action instead of giving disconnected chat advice.\n\nWhy it matters: the system turns common fabrication problems into structured evidence for students, technicians, teachers, and admins while keeping decisions human-controlled.\n\nNext action: compare Ask Coach on Pre-Submit, Technician, Teacher, and Admin pages to see how the same issue becomes learning guidance, review notes, reteach evidence, and safety status.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(what is real versus demo|real versus demo|real vs demo|what is real vs demo|difference.*real.*demo|demo versus real|demo vs real)/.test(q)) {
      return {
        text: "Real versus demo is the data-mode boundary. PUBLIC_DEMO uses sample/session records, RL-DEMO IDs, reference-only file links, and email preview wording. SCHOOL_INTERNAL is the real school workflow, but only in a school-owned deployment with configured Sheets, Drive policy, roles, audit logging, email settings, and UAT.\n\nWhy it matters: this lets ReadyLoop demonstrate the workflow publicly without touching production records or private student data.\n\nNext action: open Admin and check the active mode before interpreting any submission as a real school record.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(why do line colours matter|why do line colors matter|line colours matter|line colors matter|line colour logic|line color logic|red cut line|why red line)/.test(q)) {
      return {
        text: "Line colours matter because colour can be a fabrication instruction, not decoration. In many laser workflows one colour means cut, another means engrave or score, and unmatched colours may be ignored or misread.\n\nWhy it matters: the laser software follows the colour rule literally, so wrong colour logic can cut, engrave, or skip the wrong paths.\n\nNext action: select one path, name what its colour asks the machine to do, then compare it with the workshop rule. A technician still reviews the final file.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (/(use issue trends without grading|issue trends without grading|how do i use issue trends|which misconception is most urgent|what should i reteach)/.test(q)) {
      return {
        text: "Use issue trends as formative teaching evidence, not marks. Repeated issue codes point to shared misconceptions such as vector/raster confusion, line colour logic, scale proof, material fit, or STL/manifold readiness.\n\nWhy it matters: the goal is to decide what to reteach, not to rank students.\n\nNext action: choose the most repeated issue cluster, run one short reteach, then ask students to name the next file check they will do manually.",
        model: "pre-authored-v11-specific-checklist",
      };
    }

    if (matchedReflectionGuide) {
      return {
        text: _renderReflectionGuide(matchedReflectionGuide, reflection),
        model: "pre-authored-v6",
      };
    }

    const starterIntent = starterIntentFromQuestion_(q);
    if (starterIntent) {
      return renderQuestionStarterAnswer_({
        q,
        intent: starterIntent,
        currentJob,
        submissionContext,
        roleContext,
        learningContext,
        fileAnalysisContext,
        currentFocus,
        matchedConcepts,
      });
    }

    const vagueIntent = intentFromVagueQuestion_(q);
    if (vagueIntent) {
      const contextualIssue = selectedIssueFromContexts_(q, currentJob, submissionContext, roleContext, learningContext, fileAnalysisContext);
      if (contextualIssue) {
        return renderContextualIssueAnswer_(contextualIssue, vagueIntent, q, L, fileAnalysisContext);
      }
      const contextualConcept = selectedConceptFromContexts_(q, currentFocus, matchedConcepts, learningContext);
      if (contextualConcept && (vagueIntent === "meaning" || vagueIntent === "importance" || vagueIntent === "example" || vagueIntent === "fix")) {
        return renderContextualConceptAnswer_(contextualConcept, vagueIntent, L);
      }
      if (fileAnalysisContext) {
        return {
          text: `ReadyLoop has an analysis record, but I cannot see a specific issue code in this context.\n\nWhy it matters: analysis can only support preparation. It does not approve the file or inspect hidden Drive contents.\n\nNext action: open the visible analysis issue list, fix the highest-severity item, then ask the technician if any manual check is still unclear.`,
          model: "pre-authored-v11-contextual-fallback",
        };
      }
      return renderPageFallback_(learningContext?.currentPage || learningContext?.page || "", L);
    }

    if (learningContext && /(why am i \d+% ready|why am i \d+ percent ready|why.*ready|how do i get to 100% ready|how do i improve my confidence|what should i learn next|what is my next move)/.test(q)) {
      const focus = learningContext.currentConceptFocus || learningContext.recommendedConceptFocus || currentFocus?.title || "DT foundations before upload";
      const score = learningContext.confidenceScore ? `${learningContext.confidenceScore}%` : "your current";
      const step = learningContext.loopStep || "learn";
      return {
        text: `Your ${score} readiness is a learning signal, not a grade. It comes from the ${step} step, your visible submission status, concept evidence, and any open revision issues.\n\nFocus next on ${focus}. Check one file detail connected to that concept, then run Pre-Submit Check before upload.\n\nNext action: ask me to quiz you on ${focus}, or open the Study Studio card for that concept. Teachers and technicians still make final review and fabrication decisions.`,
        model: "pre-authored-v9-context",
      };
    }

    if (matchedLearningPathwayGuide && !/(what comes next|what should i study after|what should i learn after|what should i study before|what comes before|prerequisite)/.test(q)) {
      return {
        text: _renderLearningPathwayGuide(matchedLearningPathwayGuide),
        model: "pre-authored-v8-learning-pathway",
      };
    }

    if (matchedConceptGuide && _asksDirectConceptQuestion(q)) {
      return {
        text: _renderConceptGuide(matchedConceptGuide),
        model: "pre-authored-v13-direct-concept",
      };
    }

    if (matchedConceptGuide && /(one calm dt concept refresher|short dt mini lesson|teach me|learn more|show me why|teach me the term|help me understand|concept card|concept refresher)/.test(q)) {
      return {
        text: _renderConceptGuide(matchedConceptGuide),
        model: "pre-authored-v6",
      };
    }

    if (matchedCompetitionGuide) {
      return {
        text: _renderCompetitionGuide(matchedCompetitionGuide),
        model: "pre-authored-v7",
      };
    }

    if (matchedSupportGuide) {
      return {
        text: _renderSupportGuide(matchedSupportGuide),
        model: "pre-authored-v6",
      };
    }

    if (matchedQuestionGuide && /(quiz|question|quick check|check me|test me|practice|mcq)/.test(q)) {
      return {
        text: _renderQuestionGuide(matchedQuestionGuide),
        model: "pre-authored-v6",
      };
    }

    if (matchedConceptGuide && /(what is|what does|explain|teach|learn more|show me why|teach me the term|term|help me understand|why do|why does|why is|why should|why must|how does|apply|difference|browse)/.test(q)) {
      return {
        text: _renderConceptGuide(matchedConceptGuide),
        model: "pre-authored-v6",
      };
    }

    if (!/(what comes next|what should i study after|what should i learn after|what should i study before|what comes before|prerequisite)/.test(q)
      && /(cad\b.*cam\b|cam\b.*cad\b|cad vs cam|cad versus cam)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `CAD 主要是你點樣建立可編輯幾何、尺寸同設計意圖；CAM 則是機器點樣讀取呢個檔案去切、刻或者列印。簡單講，CAD 關心你畫了什麼，CAM 關心機器會怎樣製作它。`
          : `CAD is about building editable geometry, dimensions, and design intent. CAM is about how the machine reads that file to cut, engrave, or print it. In short, CAD is what you design, while CAM is how that design becomes a machine process.`,
        model: "pre-authored-v5",
      };
    }

    if (!/(what comes next|what should i study after|what should i learn after|what should i study before|what comes before|prerequisite)/.test(q)
      && /(vector\b.*raster\b|raster\b.*vector\b|vector vs raster|vector versus raster)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `Vector 是由路徑同節點組成，適合比雷射機沿線走；raster 是由像素組成，適合影像顯示但唔等於切割路徑。對工作坊來講，畫面睇落似輪廓唔夠，你要證明它真的是 path。`
          : `Vector content is made of paths and nodes, so a laser cutter can follow it as geometry. Raster content is made of pixels, which may look right on screen but do not become clean cut paths. In workshop terms, it is not enough that the shape looks correct: it has to stay as real path data.`,
        model: "pre-authored-v5",
      };
    }

    if (/(double lines|duplicate lines|same edge twice|overcut|over-cut)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `你而家最可能混淆咗「畫面看起來一樣」同「機器其實會切兩次」。Duplicate lines 會令雷射沿同一條邊重複走，令邊位更焦、更粗，亦更難預測配合。關鍵概念係 single cut path：高倍率放大檢查每條 cut edge 只出現一次，再重新輸出。`
          : `You are most likely mixing up “the drawing looks the same” with “the machine will cut the same edge twice.” Duplicate lines make a laser travel the same edge again, which can scorch the material and make the fit less predictable. The key idea is a single cut path: zoom in, confirm each cut edge appears once, then export again.`,
        model: "pre-authored-v5",
      };
    }

    if (/(orthographic|isometric|technical drawing|view drawing|front view|side view|top view)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `學生最常混淆係：isometric 用來幫人看懂整體形體，orthographic 用來清楚傳達尺寸與位置。做製作溝通時，關鍵概念係 technical communication：如果別人需要按圖製作或檢查尺寸，就要回到 orthographic view。下一步先問自己：我而家係想「展示形體」定「證明尺寸與位置」？`
          : `The most common mix-up is treating isometric and orthographic drawings as interchangeable. Isometric helps someone understand overall form, while orthographic is used to communicate size and position clearly for making. The key idea is technical communication: if someone needs to build from the drawing or verify dimensions, switch back to orthographic view.`,
        model: "pre-authored-v5",
      };
    }

    if (/(why pre-submit|why does pre-submit matter|why check before submit|before upload why|why should i check before upload)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `Pre-submit 唔係阻住你交，而係幫你喺用機前先捉到最常見嘅 DT 誤解。最重要嘅唔係「有冇問題」，而係你知唔知點解機器會介意。先做一個小檢查、學一個 term，再交，通常可以少一次退件同多一次有質素嘅提交。`
          : `Pre-submit checks are not there to block you. They help you catch the most common DT misunderstandings before machine time starts. The key is not only spotting the issue but understanding why the machine cares, so one small check and one key term now can prevent a weak submission later.`,
        model: "pre-authored-v5",
      };
    }

    if (/(why reflection|why does reflection matter|turn reflection into action|why should i reflect)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `Reflection 最有價值嘅地方唔係寫得長，而係幫你將一次錯誤變成下次會早一步做嘅檢查。關鍵概念係 transfer：你要講清楚自己學咗咩，然後變成一個下次會做嘅小動作。試將反思改寫成一句：『下次提交前，我會先檢查 ___。』`
          : `Reflection matters when it changes the next decision, not when it becomes a long note. The key idea is transfer: name what you learned, then turn it into one small action you will do earlier next time. A useful pattern is: “Before my next submission, I will check ___.”`,
        model: "pre-authored-v5",
      };
    }

    if (/(draft.*message|write.*message|ask for workshop help|contact workshop|support message|how should i ask for help)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `先講最重要嗰一個問題，再補三個細節：你用咩機器、檔案出咩情況、你已經試過咩。關鍵概念係 clear evidence：工作坊最需要知道可重現嘅問題，而唔係只係「做唔到」。你可以用呢個簡短格式開頭：『我而家準備提交一個 ___ 檔案，喺 ___ 步驟出現 ___，我已經試過 ___，想確認下一步應該點做。』`
          : `Start with the single clearest problem, then add three details: which machine or workflow, what the file is doing, and what you already tried. The key idea is clear evidence: the workshop needs a reproducible problem, not only “it doesn’t work.” A good opening is: “I am preparing a ___ file, at the ___ step I noticed ___, I already tried ___, and I want to check what to do next.”`,
        model: "pre-authored-v5",
      };
    }

    if (progress && /(exposure|demonstrated understanding|demonstrated evidence|what counts as demonstrated|what is demonstrated)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `Exposure 代表這個概念已經在你的 issue、機器路徑或 workflow 裡出現；demonstrated understanding 則代表之後的 ready work 或 reflection 已經顯示你開始把它用出來。前者是「概念已浮現」，後者是「有證據顯示你開始應用」。`
          : `Exposure means the concept has surfaced in your issues, machine pathway, or workflow history. Demonstrated understanding means later ready work or reflection shows you starting to apply that concept, not just encounter it. The first is visibility; the second is usable evidence.`,
        model: "pre-authored-v5",
      };
    }

    if (matchedConcepts[0] && /(what comes next|what should i study after|what should i learn after|what should i study before|what comes before|prerequisite)/.test(q)) {
      const concept = matchedConcepts[0];
      const nextConcepts = concept.nextConceptTitles || [];
      const prerequisites = concept.prerequisiteConceptTitles || [];
      return {
        text: L === "zh-Hant"
          ? `${concept.title} ${prerequisites.length ? `通常建基於 ${prerequisites.join("、")}。` : ""} ${nextConcepts.length ? `之後通常會連到 ${nextConcepts.join("、")}。` : ""}你可以先完成這個概念的自我檢查，再進入下一個。`
          : `${concept.title} ${prerequisites.length ? `usually builds on ${prerequisites.join(", ")}. ` : ""}${nextConcepts.length ? `It commonly leads into ${nextConcepts.join(", ")}. ` : ""}Use the self-check on this concept first, then move forward deliberately.`,
        model: "pre-authored-v5",
      };
    }

    if (firstIssue && /(what students often miss|common mistake|why do students miss this|what do students usually misunderstand)/.test(q)) {
      const misconception = firstIssue.commonMisconceptions?.[0]
        || firstIssue.aiContext
        || firstIssue.short
        || "Students often focus on what the file looks like instead of what the machine needs to read clearly.";
      return {
        text: L === "zh-Hant"
          ? `學生最常忽略的是：${misconception} 先回到 ${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title}，再做一個最小檢查：${firstIssue.relatedChecks?.[0] || firstIssue.nextStudyStep || "用自己的話講一次這個規則為什麼存在。"}`
          : `What students often miss here is: ${misconception} Go back to ${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title}, then do one small check: ${firstIssue.relatedChecks?.[0] || firstIssue.nextStudyStep || "say in your own words why this rule exists."}`,
        model: "pre-authored-v5",
      };
    }

    if (currentJob && /(before i submit|before i upload|check before submit|pre-submit|what should i check before i upload|what should i review before upload)/.test(q)) {
      const issueTitle = firstIssue?.title || currentFocus?.title || "the current DT rule";
      const check = firstIssue?.relatedChecks?.[0] || currentFocus?.selfCheck || "Explain what the machine is supposed to do and what evidence proves it.";
      const term = fallbackTerms[0] || currentFocus?.title || "the key term for this workflow";
      return {
        text: L === "zh-Hant"
          ? `提交前先做三件事：先確認 ${issueTitle} 這個重點，再做這個檢查：${check}，最後用自己的話解釋 ${term} 為什麼跟這次工作有關。這樣提交會更像一次有理解的 DT 決定，而不是碰運氣。`
          : `Before you upload, do three things: confirm the key idea around ${issueTitle}, run this check — ${check} — and then explain in your own words why ${term} matters to this job. That turns submission into a DT decision, not a guess.`,
        model: "pre-authored-v5",
      };
    }

    // 1. Check SIDEKICK_FAQ by keywords
    for (const entry of SIDEKICK_FAQ) {
      if (entry.keywords.some(kw => _containsPhrase(q, kw))) {
        return _toText(_pick(entry, L));
      }
    }
    // 2. Check issue responses by issue code, humanised code, or issue title
    for (const [code, r] of Object.entries(ISSUE_RESPONSES)) {
      const codeWords = code.toLowerCase().replace(/_/g, " ");
      const titleEn = (r.title_en || "").toLowerCase();
      const titleZh = (r.title_zh || "").toLowerCase();
      const shortEn = (r.short || "").toLowerCase();
      if (q.includes(code.toLowerCase()) || q.includes(codeWords) || (titleEn && q.includes(titleEn)) || (titleZh && q.includes(titleZh)) || (shortEn && q.includes(shortEn))) {
        return _toText(_pick(r, L));
      }
      if (code.includes("NON_MANIFOLD") && q.includes("non manifold")) return _toText(_pick(r, L));
      if (code.includes("MISSING_DIMENSIONS") && (q.includes("dimension screenshot") || q.includes("missing dimensions"))) return _toText(_pick(r, L));
      if (code.includes("PIXEL_LAYER") && (q.includes("raster layer") || q.includes("pixel layer"))) return _toText(_pick(r, L));
    }
    // 3. Check WORKFLOW_RESPONSES by status name
    for (const [status, r] of Object.entries(WORKFLOW_RESPONSES)) {
      if (q.includes(status.replace(/_/g, " ")) || q.includes(status)) {
        return _toText(_pick(r, L));
      }
    }
    // 4. Check RULE_RESPONSES by key
    for (const [key, r] of Object.entries(RULE_RESPONSES)) {
      if (q.includes(key.toLowerCase().replace(/_/g, " "))) {
        return _toText(_pick(r, L));
      }
    }
    if (matchedConcepts.length >= 2 && /(difference|compare|vs\b|versus)/.test(q)) {
      const first = matchedConcepts[0];
      const second = matchedConcepts[1];
      return {
        text: L === "zh-Hant"
          ? `${first.title} 是關於 ${first.definition} ${second.title} 則更關注 ${second.definition}。兩者會在真實製作中連在一起，因為你既要理解概念本身，也要知道它怎樣影響機器或工作流程。`
          : `${first.title} is about ${first.definition} ${second.title} is more about ${second.definition} They connect in real fabrication because you need to understand both the concept itself and how it changes machine or workflow decisions.`,
        model: "pre-authored-v5",
      };
    }
    if (matchedConcepts[0] && /(what is|explain|help me understand|teach me|why does|how does)/.test(q)) {
      const concept = matchedConcepts[0];
      const misconception = concept.commonMisconceptions?.[0];
      return {
        text: L === "zh-Hant"
          ? `${concept.title} 是指 ${concept.definition} 這件事重要，因為 ${concept.whyItMatters} ${misconception ? `學生常常誤以為：${misconception} ` : ""}你可以先用這個自我檢查：${concept.selfCheck || "先用自己的話解釋它，再回到檔案核對。"}`
          : `${concept.title} means ${concept.definition} It matters because ${concept.whyItMatters} ${misconception ? `A common mix-up is: ${misconception} ` : ""}A useful self-check is: ${concept.selfCheck || "Explain it in your own words, then go back to the file and verify it."}`,
        model: "pre-authored-v5",
      };
    }
    if (firstIssue && /(why does this issue matter|why does it matter|why is this a problem|why does this matter)/.test(q)) {
      const issue = contextualIssueForCode_(firstIssueCode);
      if (issue) return renderContextualIssueAnswer_(issue, "importance", q, L, fileAnalysisContext);
      return {
        text: L === "zh-Hant"
          ? `${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title} 很重要，因為 ${firstIssue.whyItMatters} 這個問題連結到 ${firstIssue.machineContext?.label || "工作坊流程"}，所以你需要先理解原理，再去修正檔案。`
          : `${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title} matters because ${firstIssue.whyItMatters} It connects directly to ${firstIssue.machineContext?.label || "the workshop workflow"}, so the goal is to understand the principle, not just patch the file once.`,
        model: "pre-authored-v5",
      };
    }
    if (firstIssue && /(before i resubmit|review before i resubmit|check before i resubmit|what should i review before i resubmit|how do i know i fixed it)/.test(q)) {
      const checks = (firstIssue.relatedChecks || []).slice(0, 3);
      return {
        text: L === "zh-Hant"
          ? `重新提交前，用四步去做。先 understand：回到 ${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title}，確認你知它為什麼重要。再 check：${checks.join("；")}。之後 revise：回到檔案逐項修正。最後 reflect：${reflection?.nextTimeCheck ? `用你之前寫下的自我檢查「${reflection.nextTimeCheck}」再核對一次。` : "用自己的話講一次你改了什麼，以及下次會更早檢查什麼。"}`
          : `Before you resubmit, use a four-step loop. First understand ${firstIssue.conceptTitle || firstIssue.learnLink || firstIssue.title} and why it matters. Then check ${checks.join("; ")}. Next revise the file deliberately. Finally reflect: ${reflection?.nextTimeCheck ? `reuse your saved self-check, "${reflection.nextTimeCheck}."` : "say what changed and what you will check earlier next time."}`,
        model: "pre-authored-v5",
      };
    }
    if (firstIssue && /(checklist|step by step|sequence|what should i do first|plan my revision|how should i work through this)/.test(q)) {
      const checks = (firstIssue.relatedChecks || []).slice(0, 3);
      return {
        text: L === "zh-Hant"
          ? `你可以用三步去做。第一步，先理解 ${firstIssue.conceptTitle || firstIssue.title}，知道它為什麼影響 ${firstIssue.machineContext?.label || "這次提交"}。第二步，逐項檢查：${checks.join("；")}。第三步，在重新提交前用自己的話講一次你改了什麼${reflection?.nextTimeCheck ? `，並加上你之前寫下的自我檢查「${reflection.nextTimeCheck}」` : ""}。`
          : `Use a three-step sequence. First, understand ${firstIssue.conceptTitle || firstIssue.title} and why it affects ${firstIssue.machineContext?.label || "this submission"}. Second, work through these checks: ${checks.join("; ")}. Third, before you resubmit, explain in your own words what you changed${reflection?.nextTimeCheck ? ` and reuse your saved self-check: "${reflection.nextTimeCheck}"` : ""}.`,
        model: "pre-authored-v5",
      };
    }
    if (reflection && /(reflect|reflection|what did i learn|self check|next time check|what should i check next time)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `你已經記下：你改了「${reflection.whatChanged || "這次的檔案"}」，而學到的是「${reflection.conceptLearned || "這次修改背後的概念"}」。下一步要把它變成固定習慣：${reflection.nextTimeCheck || "在下次提交前先做一次自我檢查。"}`
          : `You already noted that you changed "${reflection.whatChanged || "this part of the file"}" and learned "${reflection.conceptLearned || "the concept behind this revision"}". The next move is to turn that into a repeatable habit: ${reflection.nextTimeCheck || "do a deliberate self-check before the next submission."}`,
        model: "pre-authored-v5",
      };
    }
    if (Array.isArray(masteryMap) && /(what does .*mean|mastery band|revisit mean|secure mean|emerging mean|building mean)/.test(q)) {
      const named = masteryMap.find(entry => {
        const label = String(entry.masteryBandLabel || entry.statusLabel || "").toLowerCase();
        return label && q.includes(label.toLowerCase());
      }) || masteryMap.find(entry => entry.activeCount > 0) || masteryMap[0];
      const band = named?.masteryBandLabel || named?.statusLabel || "this signal";
      return {
        text: L === "zh-Hant"
          ? `${band} 不是分數，而是 evidence band。它只是在說目前的 workflow 記錄顯示這個概念屬於哪一種狀態。${named?.evidenceSummary ? `就你現在的情況，${named.title} 的證據是：${named.evidenceSummary}。` : ""}`
          : `${band} is not a grade. It is an evidence band that describes what the current workflow record can honestly support about that concept. ${named?.evidenceSummary ? `For you right now, ${named.title} is backed by: ${named.evidenceSummary}.` : ""}`,
        model: "pre-authored-v5",
      };
    }
    if (Array.isArray(masteryMap) && masteryMap.length > 0 && /(am i improving|how am i doing|what does my mastery map say|what am i strongest in|how is my progress)/.test(q)) {
      const strongest = masteryMap.find(entry => entry.masteryBandLabel && /secure|building/i.test(entry.masteryBandLabel)) || masteryMap.find(entry => entry.statusLabel && /strong|improving/i.test(entry.statusLabel)) || masteryMap[0];
      const active = masteryMap.find(entry => entry.activeCount > 0);
      return {
        text: L === "zh-Hant"
          ? `${strongest ? `目前最明顯的進展訊號在 ${strongest.title}（${strongest.masteryBandLabel || strongest.statusLabel}）。` : "目前還沒有足夠證據判斷穩定強項。"} ${active ? `${active.title} 仍然是你正在處理的概念。` : "現在沒有開放中的 revision blocker。"} 這些都只是 workflow-derived signals，不是分數。`
          : `${strongest ? `The clearest positive signal right now is ${strongest.title} (${strongest.masteryBandLabel || strongest.statusLabel}).` : "There is not enough evidence yet to call a stable strong area."} ${active ? `${active.title} is still active in your current revision work.` : "There is no open revision blocker right now."} These are workflow-derived signals, not grades.`,
        model: "pre-authored-v5",
      };
    }
    if (fallbackTerms.length > 0 && /(vocabulary|dt terms|key terms|words should i know|what terms matter)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `這次修改最值得掌握的 DT 詞彙是：${fallbackTerms.join("、")}。試著用這些詞去描述你現在的問題、機器限制，以及你準備怎樣修改檔案。`
          : `The most useful DT terms for this revision are ${fallbackTerms.join(", ")}. Try using those words to explain the problem, the machine constraint behind it, and what you will change next in the file.`,
        model: "pre-authored-v5",
      };
    }
    if (currentFocus && /(what should i learn next|what am i learning now|recommended next concept|what should i focus on next|where do i start)/.test(q)) {
      return {
        text: L === "zh-Hant"
          ? `你現在最值得聚焦的是 ${currentFocus.title}。${currentFocus.nextStudyStep || "先弄清楚這個概念，再回到檔案逐步檢查。"} 如果你想更深入，我可以再用更簡單的例子解釋。`
          : `Your strongest next focus is ${currentFocus.title}. ${currentFocus.nextStudyStep || "Understand that concept first, then go back to the file and check it step by step."} If you want, I can break that down into a simpler example from your current DT work.`,
        model: "pre-authored-v5",
      };
    }
    if (currentJob && /(this job|my job|my feedback|what should i work on first)/.test(q)) {
      if (firstIssueResponse) {
        return _toText(_pick(firstIssueResponse, L));
      }
      if (firstIssue && ISSUE_RESPONSES[firstIssue.code]) {
        return _toText(_pick(ISSUE_RESPONSES[firstIssue.code], L));
      }
    }
    // 5. Default
    return {
      text: L === "zh-Hant"
        ? "這個問題和製作準備有關：機器會按數碼檔案的指令執行，所以檔案、尺寸、材料或意圖不清楚時，可能會做錯、浪費材料，或需要退回修改。下一步：先找出目前最明顯的一個 issue 或概念，檢查相關檔案證據，再決定是否提交。AI 只提供學習和準備建議，技術員仍然作最終檢查。"
        : "This matters because fabrication machines follow digital instructions literally. If the file evidence, dimensions, material, or design intention is unclear, the result may be wrong, unsafe, waste material, or need to be returned for revision.\n\nNext action: pick the most visible issue or concept on this page, check the related file evidence, then ask the technician if the risk is still unclear. AI supports learning and preparation; humans keep final review and fabrication decisions.",
      model: "pre-authored-v11-contextual-fallback",
    };
  }

  // Public helper: explain a job status (used by status help panels)
  function explainWorkflow(status, locale) {
    const L = locale || (typeof window !== "undefined" && window.i18n?.getLocale()) || "en";
    const input = { status, locale: L };
    const result = fallbackExplainWorkflow(input);
    window.Audit?.logAiCall({
      promptId: "explain_workflow",
      promptVersion: "2.0",
      model: result.model,
      inputChars: status.length,
      outputChars: (result.text || "").length,
      locale: L,
    });
    return result;
  }

  // ── Lookup tables exposed on window for UI components ─────────────────────
  const AI_LIBRARY = {
    ISSUE_RESPONSES,
    RULE_RESPONSES,
    WORKFLOW_RESPONSES,
    SIDEKICK_FAQ,
    CONCEPT_GUIDE_LIBRARY,
    LEARNING_PATHWAY_GUIDES,
    SUPPORT_GUIDE_LIBRARY,
    REFLECTION_GUIDE_LIBRARY,
    COMPETITION_GUIDE_LIBRARY,
    QUESTION_BANK_LIBRARY,
  };

  // ── (old v1 tables removed; see ISSUE_RESPONSES, RULE_RESPONSES, WORKFLOW_RESPONSES, SIDEKICK_FAQ above) ──
  const PARAPHRASE_RESPONSES = {
    LC_PIXEL_LAYER_FOUND: {
      en: "I found a pixel image sitting inside your file on a layer called 'imported'. The laser follows lines, not dots — it can't cut pixels, and depending on the bed settings it might try to engrave them instead, which would look very different from what you planned.\n\nYou need to redraw that part as outlines (vectors) or use Affinity's Trace function to convert it. Once every visible element in the Layers panel says 'Curves' or 'Group', you're good.",
      "zh-Hant": "我在你的檔案裡發現了一張像素圖，放在名為「imported」的圖層上。雷射機是跟著線條走的，不是點——它切不了像素圖，而且根據機台設定，它可能會嘗試把像素圖雕刻出來，效果跟你想要的差很遠。\n\n你需要把那部份重新畫成向量輪廓，或者用 Affinity 的「描摹」功能轉換它。一旦圖層面板裡每個可見元素都顯示「曲線」或「曲線群組」，就可以了。",
    },
    LC_NOT_VECTOR_ONLY: {
      en: "Most of your file looks great — the outline is proper vector. But two elements, the logo and the wood-texture fill, are still embedded pixel images. The laser will skip them entirely.\n\nFor each one you need to decide: should it be cut (trace it to a path), engraved (keep it as a greyscale raster on a separate layer), or removed? Once you've decided, make the change and re-export.",
      "zh-Hant": "你的檔案大部分都很好——輪廓是正確的向量。但有兩個元素，標誌和木紋填充，仍然是嵌入的像素圖。雷射機會完全跳過它們。\n\n你需要對每個元素做決定：應該被切割（描摹成路徑）、雕刻（保留為獨立圖層上的灰階點陣圖），還是刪除？決定後，進行更改並重新匯出。",
    },
    LC_KERF_NOT_ACCOUNTED: {
      en: "Your finger joints look great — but they're drawn at exactly 3 mm, the same as the material thickness. The problem is that the laser beam itself burns away about 0.15 mm as it cuts. So a 3 mm slot ends up as 3.15 mm, and the joint will be loose and floppy.\n\nThe fix is to undersize your slots on purpose: aim for 2.85 mm instead of 3 mm. Select all the slot edges in Affinity and use Transform to shrink them by 0.15 mm. It's worth doing a single test joint on an offcut first — ask me and I'll set one up for you.",
      "zh-Hant": "你的指接榫看起來很好——但它們的尺寸恰好是 3 毫米，和材料厚度一樣。問題是，雷射光束本身在切割時會燒掉約 0.15 毫米。所以一個 3 毫米的槽最終變成 3.15 毫米，榫接會鬆動。\n\n解決方法是故意把槽做小一點：目標是 2.85 毫米而不是 3 毫米。在 Affinity 中選擇所有槽的邊緣，使用「變換」工具將它們縮小 0.15 毫米。值得先在廢料上做一個測試榫——告訴我，我會幫你設置。",
    },
    LC_SIZE_OVER_YEAR_LIMIT: {
      en: "Your piece is bigger than the Y9 limit — though I want you to know the machine itself could actually cut this. The limit exists so Y9 projects finish within a lesson and don't use a full sheet of material. Y10 unlocks bigger pieces.\n\nYour options: scale it down to fit within 250 × 250 mm, split it into two tiles that each fit the limit and glue them after cutting, or if the larger size is genuinely essential for your project, talk to your teacher about submitting a Special Request.",
      "zh-Hant": "你的作品比 Y9 的限制要大——不過我想讓你知道，機器本身其實可以切割這個尺寸。限制的存在是為了讓 Y9 的專案能在一堂課內完成，並且不會用掉整張材料。Y10 可以做更大的作品。\n\n你的選擇是：縮小到 250 × 250 毫米以內，或者把它分成兩塊各自符合限制的部份，切割後再黏合，或者如果更大的尺寸對你的專案真的很重要，請與你的老師談談，提交特別申請。",
    },
    LC_FILENAME_UNCLEAR: {
      en: "This one won't stop your cut — it's just an advisory. But in the workshop we queue 40+ files a week, and if yours is called 'Untitled_v2_FINAL (1).af', it can get mixed up with someone else's or be hard to find after cutting when we're matching pieces back to students.\n\nA proper filename is a ten-second fix. Try: LASTNAME_projectname_material-mm.af — for example, IQBAL_celticknot_ply-3.af. Keep it short, all lowercase, underscores instead of spaces.",
      "zh-Hant": "這個問題不會阻止你的切割——這只是一個建議。但在工作室，我們每週要排列 40 多個檔案，如果你的檔案叫做「Untitled_v2_FINAL (1).af」，它可能會和別人的混淆，或者在切割後把作品配對回學生時很難找到。\n\n一個正確的檔名是十秒鐘就能解決的事。試試：LASTNAME_projectname_material-mm.af——例如 IQBAL_celticknot_ply-3.af。保持簡短，全部小寫，用底線代替空格。",
    },
    P3_NON_MANIFOLD: {
      en: "Imagine your 3D model needs to be like a perfectly sealed envelope — completely closed, with a clear inside and outside. Yours has some torn spots: 14 places where the faces don't quite meet up, and one small hole in the surface.\n\nThe printer slices your model by asking 'is this point inside or outside?' at every single layer. When the envelope is torn, it can't answer that — and it either fills in the wrong places or fails partway through the print. Run the mesh repair tool in your CAD software, check the result in 3D Builder, and you should be good to resubmit.",
      "zh-Hant": "想像你的 3D 模型需要像一個完全密封的信封——完全封閉，有清晰的內部和外部。你的模型有一些破洞：14 個地方的面沒有完全對齊，還有一個小孔在表面上。\n\n印表機通過在每一層詢問「這個點是在裡面還是外面？」來切片你的模型。當信封破損時，它無法回答——它要麼填錯地方，要麼在列印過程中失敗。在你的 CAD 軟件中運行網格修復工具，在 3D Builder 中檢查結果，然後你應該可以重新提交了。",
    },
    P3_MISSING_DIMENSIONS: {
      en: "An STL file is just a list of triangles in space — it has no idea whether '47' means millimetres or inches. Your modelling app knows, but that information is lost when you export. The dimension screenshot is how we confirm what scale you intended before we hit print.\n\nJust open your model, switch on the dimension display (press N in Fusion, or use the ruler tool in Tinkercad), take a screenshot that clearly shows X, Y, and Z measurements, and upload it alongside your STL.",
      "zh-Hant": "STL 檔案只是一個空間中的三角形列表——它不知道「47」是毫米還是英寸。你的建模應用程式知道，但在匯出時這些信息就丟失了。尺寸截圖是我們在開始列印前確認你想要的比例的方法。\n\n只需打開你的模型，開啟尺寸顯示（在 Fusion 中按 N，或在 Tinkercad 中使用尺規工具），截取一張清晰顯示 X、Y 和 Z 測量值的截圖，並與你的 STL 一起上傳。",
    },
  };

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

  const AI = {
    paraphraseIssues,
    explainRule,
    askSidekick,
    explainWorkflow,
    MODELS,
    PROMPT_VERSIONS,
    library: AI_LIBRARY,
  };
  if (IN_BROWSER) Object.assign(window, { AI, AIBadge });
})();
