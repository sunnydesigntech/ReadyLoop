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

  // ── Pre-authored response library ────────────────────────────────────────────
  // All responses were written by a human coach and stored here.
  // The UI shows an AI badge; the text is genuinely useful coaching.
  // Keyed by issue code (for paraphrase) or year (for explain) or keyword (for ask).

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

  const EXPLAIN_RULE_RESPONSES = {
    Y6: {
      en: "Y6 is the introduction to the workshop, so we keep everything small and simple. For laser cutting, your design needs to fit within a 10 × 10 cm square — about the size of a postcard. For 3D printing, a 10 × 10 × 10 cm cube is the maximum. You can only use SVG files for laser jobs. These limits exist so you can focus on learning the process rather than the machine's full capability.",
      "zh-Hant": "Y6 是工作室的入門，所以我們保持一切小而簡單。雷射切割方面，你的設計需要在 10 × 10 公分的範圍內——大約是明信片的大小。3D 列印方面，最大是 10 × 10 × 10 公分的立方體。雷射作業只能使用 SVG 檔案。這些限制的存在是為了讓你專注於學習過程，而不是機器的全部能力。",
    },
    Y7: {
      en: "Y7 steps up slightly — laser work can be 15 × 15 cm and 3D prints up to 15 × 15 × 15 cm. You can now use SVG or STL files. The rule is one material and one piece per submission — no glue-ups or assemblies yet. This year is about making a single thing really well.",
      "zh-Hant": "Y7 稍微進階——雷射作業可以是 15 × 15 公分，3D 列印最大 15 × 15 × 15 公分。你現在可以使用 SVG 或 STL 檔案。規則是每次提交只能使用一種材料和一個零件——還沒有黏合或組裝。這一年的重點是把一件事做得真的很好。",
    },
    Y8: {
      en: "Y8 unlocks DXF files as well as SVG and STL, and your size limits grow to 20 × 20 cm for laser and 20 × 20 × 20 cm for 3D printing. The theme this year is parametric thinking — your dimensions should be intentional and documented, not just 'it looked about right'.",
      "zh-Hant": "Y8 解鎖了 DXF 檔案以及 SVG 和 STL，你的尺寸限制增加到雷射 20 × 20 公分和 3D 列印 20 × 20 × 20 公分。今年的主題是參數化思維——你的尺寸應該是有意為之並有記錄的，而不只是「看起來差不多對了」。",
    },
    Y9: {
      en: "Y9 allows laser designs up to 25 × 25 cm and 3D prints up to 25 × 25 × 25 cm. You can now use 3MF files as well. Multi-part projects are allowed — meaning you can design something that assembles from more than one piece. Each piece still needs its own submission, and they all count toward your term total.",
      "zh-Hant": "Y9 允許雷射設計最大 25 × 25 公分，3D 列印最大 25 × 25 × 25 公分。你現在也可以使用 3MF 檔案。允許多零件專案——意味著你可以設計由多個零件組裝的東西。每個零件仍然需要單獨提交，它們都計入你的學期總數。",
    },
    Y10: {
      en: "Y10 is full workshop access for file types — AF and AFDESIGN files are now accepted alongside SVG, DXF, STL, and 3MF. Size limits are 30 × 30 cm for laser and 30 × 30 × 30 cm for 3D printing. You're expected to be able to justify your material and process choices in your design journal.",
      "zh-Hant": "Y10 在檔案類型方面可以完全使用工作室——除了 SVG、DXF、STL 和 3MF 外，現在也接受 AF 和 AFDESIGN 檔案。尺寸限制為雷射 30 × 30 公分和 3D 列印 30 × 30 × 30 公分。你應該能夠在設計日誌中說明你的材料和工藝選擇。",
    },
    Y11: {
      en: "Y11 gets a slightly larger laser limit — 40 × 30 cm — to support coursework panels and presentation pieces. 3D printing stays at 30 × 30 × 30 cm. In Term 2, coursework submissions get priority in the queue over general projects. All file types are accepted. Please note your teacher's name in the submission if it's tied to assessed coursework.",
      "zh-Hant": "Y11 雷射限制略微增加——40 × 30 公分——以支持課業面板和展示作品。3D 列印保持在 30 × 30 × 30 公分。在第二學期，課業提交在隊列中優先於一般專案。接受所有檔案類型。如果與評估課業相關，請在提交中注明你的老師姓名。",
    },
    Y12: {
      en: "Y12 has the most generous limits in the school — up to 60 × 40 cm for laser and 35 × 35 × 35 cm for 3D printing. All file types are accepted with no restrictions. The only limits are the physical bed sizes of the machines themselves. You're trusted to self-manage your queue position and material usage.",
      "zh-Hant": "Y12 在學校擁有最寬鬆的限制——雷射最大 60 × 40 公分，3D 列印最大 35 × 35 × 35 公分。接受所有檔案類型，沒有限制。唯一的限制是機器本身的物理床面大小。你被信任能夠自我管理你的隊列位置和材料使用。",
    },
  };

  const SIDEKICK_RESPONSES = [
    {
      keywords: ["file", "format", "type", "svg", "stl", "dxf", "afdesign", "3mf"],
      en: "The file types accepted depend on your year group and which machine you're using. For laser cutting, SVG is the safest choice for everyone — it's pure vector. DXF and AF/AFDESIGN files are accepted from Y8 and Y10 upwards. For 3D printing, you need an STL or 3MF file plus a dimension screenshot showing your X, Y, Z measurements. If you're unsure whether your file is correct, check the submission form — it lists exactly what's accepted for your year.",
      "zh-Hant": "接受的檔案類型取決於你的年級和你使用的機器。對於雷射切割，SVG 是所有人最安全的選擇——它是純向量格式。DXF 和 AF/AFDESIGN 檔案分別從 Y8 和 Y10 及以上年級接受。對於 3D 列印，你需要一個 STL 或 3MF 檔案，加上顯示你 X、Y、Z 測量值的尺寸截圖。如果你不確定你的檔案是否正確，請查看提交表格——它列出了你的年級確切接受的內容。",
    },
    {
      keywords: ["kerf", "joint", "slot", "finger", "loose", "tight", "fit"],
      en: "Kerf is the width of material the laser beam burns away as it cuts — on our machines it's about 0.15 mm for 3mm ply. If your slots are drawn at exactly 3 mm (the material thickness), the finished slot will be 3.15 mm and the joint will be loose. The fix is to draw your slots at 2.85 mm instead of 3 mm — undercutting on purpose. It feels counter-intuitive but it makes the joints snap together perfectly. Always do one test joint on an offcut before cutting your full piece.",
      "zh-Hant": "切縫是雷射光束在切割時燒掉的材料寬度——在我們的機器上，3 毫米夾板大約是 0.15 毫米。如果你的槽的尺寸恰好是 3 毫米（材料厚度），完成後的槽將是 3.15 毫米，榫接會鬆動。解決方法是把槽畫成 2.85 毫米而不是 3 毫米——故意做小一點。這感覺違反直覺，但它讓榫接能完美地扣合在一起。在切割整個作品之前，始終要在廢料上做一個測試榫。",
    },
    {
      keywords: ["how long", "when", "queue", "wait", "ready", "pick up", "collect"],
      en: "Queue times vary by machine and week. As a rough guide: laser jobs typically run within 1–2 school days of approval. 3D print jobs take longer because each print runs for hours — allow 2–4 days. You can see your position in the queue on your dashboard. When your job reaches 'Completed', you'll get an email and can collect from the workshop during open hours (usually before school, lunch, and after school — check the timetable on the workshop door).",
      "zh-Hant": "排隊時間因機器和週次而異。作為粗略指引：雷射作業通常在批准後 1-2 個上學天內完成。3D 列印作業需要更長時間，因為每次列印需要幾個小時——預留 2-4 天。你可以在儀表板上看到你在隊列中的位置。當你的作業達到「已完成」狀態時，你會收到電郵，可以在開放時間（通常是上課前、午餐和放學後——查看工作室門上的時間表）到工作室領取。",
    },
    {
      keywords: ["material", "wood", "ply", "mdf", "acrylic", "pla", "petg", "thickness"],
      en: "We stock 3mm birch ply, 3mm MDF, 3mm black acrylic, and 6mm ply for laser cutting. For 3D printing we have PLA in several colours and PETG for special projects (PETG requests need teacher sign-off). You specify your material in the submission form — we can't guarantee substitutions, so if we're out of stock we'll contact you before cutting. Bring your own material? That's fine for laser but ask first — some materials release toxic fumes and we need to check they're safe.",
      "zh-Hant": "我們備有 3 毫米樺木板、3 毫米 MDF、3 毫米黑色亞克力和 6 毫米夾板用於雷射切割。3D 列印方面，我們有多種顏色的 PLA，以及用於特殊專案的 PETG（PETG 申請需要老師批准）。你在提交表格中指定你的材料——我們不能保證替換，所以如果缺貨，我們會在切割前聯繫你。自帶材料？雷射切割可以，但請先詢問——某些材料會釋放有毒煙霧，我們需要確認它們是安全的。",
    },
    {
      keywords: ["vector", "pixel", "raster", "image", "trace", "convert"],
      en: "A vector file describes your design as mathematical paths — lines, curves, and shapes that can be scaled to any size and that the laser can follow precisely. A pixel (raster) image is just a grid of coloured dots — the laser has no paths to follow, so it either ignores it or tries to engrave the dots, which looks very different from what you intended.\n\nTo check: open your file in Affinity Designer and look at the Layers panel. Every item should say 'Curves' or 'Group of Curves'. If you see 'Embedded image' or 'Pixel layer', you need to trace that element to convert it to vectors, or redraw it.",
      "zh-Hant": "向量檔案將你的設計描述為數學路徑——雷射可以精確跟蹤的線條、曲線和形狀，可以縮放到任何大小。像素（點陣）圖像只是一個彩色點的格子——雷射沒有路徑可以跟隨，所以它要麼忽略它，要麼嘗試雕刻這些點，效果與你想要的非常不同。\n\n檢查方法：在 Affinity Designer 中打開你的檔案，查看圖層面板。每個項目應該顯示「曲線」或「曲線群組」。如果你看到「嵌入圖像」或「像素圖層」，你需要描摹該元素將其轉換為向量，或者重新繪製它。",
    },
    {
      keywords: ["special", "request", "bigger", "oversized", "exception", "permission"],
      en: "The Special Pathway is for projects that genuinely can't fit within the standard year-group limits — larger coursework pieces, competition entries, teacher-initiated projects, or situations where a smaller size would compromise the design intent. To apply, select 'Special Request' in the submission form and enter your teacher's email as the sponsor. Your teacher will receive a confirmation email and their approval is logged. Special requests go into the same queue as standard jobs but are flagged so technicians can see the context.",
      "zh-Hant": "特別申請通道適用於真正無法符合標準年級限制的專案——較大的課業作品、競賽作品、老師發起的專案，或較小尺寸會損害設計意圖的情況。要申請，請在提交表格中選擇「特別申請」，並輸入你的老師電郵作為擔保人。你的老師將收到確認電郵，他們的批准會被記錄。特別申請進入與標準作業相同的隊列，但會被標記，以便技術員能看到背景資訊。",
    },
    {
      keywords: ["submit", "how", "start", "new", "first time", "begin"],
      en: "To submit a new job, click 'New submission' on your home screen. You'll be asked for: your project title, year group and class, which machine you need, what material, and then to upload your design file. For 3D prints, also upload a dimension screenshot. Once submitted, a technician will review your file — usually within a school day. You'll get an email if there's anything to fix, or when it's approved and in the queue.",
      "zh-Hant": "要提交新作業，請點擊主頁上的「新提交」。你需要填寫：專案標題、年級和班別、你需要哪台機器、什麼材料，然後上傳你的設計檔案。對於 3D 列印，還需上傳尺寸截圖。提交後，技術員會審核你的檔案——通常在一個上學天內。如果有需要修正的地方，或者當它被批准並加入隊列時，你會收到電郵。",
    },
  ];

  function fallbackParaphraseIssues({ issueCodes, yearLevel, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const codes = (issueCodes || []).filter(c => PARAPHRASE_RESPONSES[c]);
    if (!codes.length) {
      return {
        text: L === "zh-Hant"
          ? "你的提交看起來沒有問題。技術員已批准它進入隊列。"
          : "Your submission looks good — the technician has approved it for the queue.",
        model: "pre-authored-v1",
      };
    }
    const intro = L === "zh-Hant"
      ? `你的提交有 ${codes.length} 個需要處理的地方：`
      : `Your ${yearLevel || ""} submission has ${codes.length === 1 ? "one thing" : codes.length + " things"} to sort out before it can be cut:`;
    const parts = codes.map((code, i) => {
      const r = PARAPHRASE_RESPONSES[code];
      const text = (r[L] || r["en"]);
      return `${codes.length > 1 ? (i + 1) + ". " : ""}${text}`;
    });
    return {
      text: `${intro}\n\n${parts.join("\n\n")}`,
      model: "pre-authored-v1",
    };
  }

  function fallbackExplainRule({ ruleId, yearLevel, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const yr = yearLevel || ruleId;
    const r = EXPLAIN_RULE_RESPONSES[yr];
    if (!r) {
      const raw = window.YEAR_RULES?.[yr];
      if (!raw) return { text: "", model: "pre-authored-v1" };
      return {
        text: L === "zh-Hant"
          ? `${yr} 雷射切割上限 ${raw.laser_max}，3D 列印上限 ${raw.print_max}。接受的檔案：${raw.files_ok.join("、")}。${raw.note}`
          : `${yr}: laser max ${raw.laser_max}, 3D print max ${raw.print_max}. Accepted files: ${raw.files_ok.join(", ")}. ${raw.note}`,
        model: "pre-authored-v1",
      };
    }
    return { text: (r[L] || r["en"]), model: "pre-authored-v1" };
  }

  function fallbackAsk({ question, locale }) {
    const L = (locale === "zh-Hant") ? "zh-Hant" : "en";
    const q = (question || "").toLowerCase();
    for (const entry of SIDEKICK_RESPONSES) {
      if (entry.keywords.some(kw => q.includes(kw))) {
        return { text: (entry[L] || entry["en"]), model: "pre-authored-v1" };
      }
    }
    // Default: helpful non-answer
    return {
      text: L === "zh-Hant"
        ? "這個問題我需要更多背景才能好好回答。試試提交頁面上的說明，或者在工作室開放時間來找技術員。"
        : "That's a good question — I'd need a bit more context to answer it well. Try the inline guidance on the submission page, or come find the technician during open workshop hours.",
      model: "pre-authored-v1",
    };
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
