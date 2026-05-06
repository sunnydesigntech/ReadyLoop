// Bounded ReadyLoop file-analysis utilities.
// These functions never fetch private Drive content. Reference checks inspect
// filenames/links only; content analysis runs only on text the UI already has.

(function () {
  const ANALYSER_VERSION = "readyloop-file-analysis-v1";
  const CONTENT_NOT_INSPECTED = "ReadyLoop checked the reference metadata only. It did not inspect hidden file contents from a link.";
  const HUMAN_BOUNDARY = "Technician still reviews. Technician review is still required. ReadyLoop can detect or explain likely issues, but it does not approve, reject, grade, schedule, or fabricate.";

  const LASER_REFERENCE_EXTENSIONS = ["svg", "dxf", "pdf", "af", "afdesign"];
  const PRINT_REFERENCE_EXTENSIONS = ["stl", "obj", "3mf"];
  const KNOWN_LASER_STROKES = new Set(["#ff0000", "#f00", "red", "#0000ff", "#00f", "blue", "#000000", "#000", "black", "#00ff00", "#0f0", "green"]);

  function safeText_(value, maxLen = 500) {
    return String(value || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
  }

  function lower_(value) {
    return String(value || "").trim().toLowerCase();
  }

  function nowIso_() {
    try { return new Date().toISOString(); } catch (err) { return ""; }
  }

  function makeAnalysisId_() {
    return `RLA-${nowIso_().replace(/[-:.TZ]/g, "").slice(0, 14)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function extractDriveFileId_(value) {
    const ref = String(value || "").trim();
    if (!ref) return "";
    const match =
      ref.match(/\/d\/([A-Za-z0-9_-]{10,})/) ||
      ref.match(/[?&]id=([A-Za-z0-9_-]{10,})/) ||
      ref.match(/\/folders\/([A-Za-z0-9_-]{10,})/) ||
      ref.match(/^([A-Za-z0-9_-]{20,})$/);
    return match?.[1] || "";
  }

  function isDriveLink_(value) {
    return /^https:\/\/(drive|docs)\.google\.com\//i.test(String(value || "").trim());
  }

  function fileNameFromReference_(payload) {
    const candidates = [
      payload?.fileName,
      payload?.file_name,
      payload?.file_reference,
      payload?.fileReference,
      payload?.file_url,
      payload?.fileUrl,
      payload?.file?.name,
    ].filter(Boolean);
    const raw = String(candidates[0] || "").trim();
    if (!raw) return "";
    try {
      if (/^https?:\/\//i.test(raw)) {
        const url = new URL(raw);
        const nameParam = url.searchParams.get("name") || url.searchParams.get("filename");
        if (nameParam) return safeText_(nameParam, 180);
        const lastPath = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
        return lastPath && !/^[A-Za-z0-9_-]{10,}$/.test(lastPath) ? safeText_(lastPath, 180) : "";
      }
    } catch (err) {}
    return safeText_(raw.split(/[\\/]/).pop(), 180);
  }

  function extensionFromReference_(payload) {
    const name = fileNameFromReference_(payload);
    const direct = String(payload?.fileType || payload?.file_type || "").replace(/^\./, "").toLowerCase();
    if (direct) return direct;
    const match = name.match(/\.([a-z0-9]+)(?:$|[?#])/i);
    return match ? match[1].toLowerCase() : "";
  }

  function processFromPayload_(payload) {
    const machine = lower_(payload?.machine || payload?.machineType || payload?.process || "");
    const label = lower_(payload?.machineLabel || payload?.machine_kind || payload?.machineKind || "");
    if (machine.includes("laser") || label.includes("laser")) return "LASER";
    if (machine.includes("printer") || machine.includes("print") || label.includes("printer") || label.includes("print")) return "THREE_D_PRINT";
    return "UNKNOWN";
  }

  function baseResult_(context = {}, mode = "CHECKLIST_GUIDANCE") {
    const fileName = fileNameFromReference_(context);
    const fileUrl = context.fileUrl || context.file_url || (isDriveLink_(context.file_reference || context.fileReference) ? (context.file_reference || context.fileReference) : "");
    const fileType = extensionFromReference_(context);
    const process = processFromPayload_(context);
    return {
      analysisId: context.analysisId || makeAnalysisId_(),
      submissionId: context.submissionId || context.id || "",
      mode,
      fileName,
      fileUrl: safeText_(fileUrl, 700),
      fileType,
      process,
      analysedAt: nowIso_(),
      analyserVersion: ANALYSER_VERSION,
      accessStatus: "NO_CONTENT_FETCHED",
      supported: false,
      confidence: "LOW",
      detectedIssues: [],
      warnings: [],
      unsupportedChecks: [],
      nextActions: [],
      studentExplanation: "",
      technicianSummary: "",
      aiBoundaryMessage: HUMAN_BOUNDARY,
      rawMetadata: {},
      dataMode: context.dataMode || context.data_mode || "PUBLIC_DEMO",
    };
  }

  function addIssue_(result, issue) {
    result.detectedIssues.push(Object.assign({
      severity: "WARN",
      evidence: "",
      whyItMatters: "",
      suggestedFix: "",
      relatedConcept: "file preparation",
      technicianReviewRequired: true,
    }, issue));
  }

  function addWarning_(result, warning) {
    const text = safeText_(warning, 500);
    if (text && !result.warnings.includes(text)) result.warnings.push(text);
  }

  function addUnsupported_(result, unsupported) {
    const text = safeText_(unsupported, 500);
    if (text && !result.unsupportedChecks.includes(text)) result.unsupportedChecks.push(text);
  }

  function addNextAction_(result, action) {
    const text = safeText_(action, 500);
    if (text && !result.nextActions.includes(text)) result.nextActions.push(text);
  }

  function analyseSubmissionReference(payload = {}) {
    const result = baseResult_(payload, "METADATA_OR_REFERENCE_CHECK");
    const ref = String(payload.file_reference || payload.fileReference || payload.file_url || payload.fileUrl || payload.fileName || payload.file_name || "").trim();
    const material = safeText_(payload.material, 160);
    const materialThickness = safeText_(payload.materialThickness || payload.material_thickness, 120);
    const dimensionReference = safeText_(payload.dimensionsReference || payload.dimension_reference || payload.thumbnail_drive_id || payload.thumbnail_url, 300);
    const designIntention = safeText_(payload.designIntention || payload.design_intention || payload.brief, 700);
    const driveFileId = extractDriveFileId_(ref || result.fileUrl);
    const fileType = result.fileType;

    result.accessStatus = ref ? "REFERENCE_ONLY" : "MISSING_REFERENCE";
    result.supported = true;
    result.confidence = "MEDIUM";
    result.rawMetadata = {
      referencePresent: Boolean(ref),
      isDriveLink: isDriveLink_(ref || result.fileUrl),
      driveFileId: driveFileId || "",
      extension: fileType || "",
      materialPresent: Boolean(material),
      materialThicknessPresent: Boolean(materialThickness),
      dimensionReferencePresent: Boolean(dimensionReference),
      designIntentionPresent: Boolean(designIntention),
    };

    if (!ref) {
      addIssue_(result, {
        issueCode: "GENERAL_FILE_REFERENCE_MISSING",
        severity: "BLOCKER",
        evidence: "No file reference, upload name, or Drive link was provided.",
        whyItMatters: "A technician needs evidence of the actual file before checking fabrication readiness.",
        suggestedFix: "Attach an approved Drive link, upload path, or clearly named demo file reference before submitting.",
        relatedConcept: "submission evidence",
      });
    }

    if (!payload.machine && !payload.machineType && result.process === "UNKNOWN") {
      addIssue_(result, {
        issueCode: "GENERAL_MACHINE_MISSING",
        severity: "BLOCKER",
        evidence: "No machine/process was selected.",
        whyItMatters: "Laser and 3D print files have different readiness rules.",
        suggestedFix: "Select laser cutting or 3D printing before checking the file.",
        relatedConcept: "CAD/CAM workflow",
      });
    }

    if (ref && !fileType && !isDriveLink_(ref)) {
      addIssue_(result, {
        issueCode: "GENERAL_EXTENSION_UNCLEAR",
        severity: "WARN",
        evidence: `Reference "${safeText_(ref, 80)}" does not show a clear file extension.`,
        whyItMatters: "Reviewers need to know whether the file type matches the process.",
        suggestedFix: "Use a clear filename with .svg/.dxf/.pdf for laser or .stl/.3mf for 3D print.",
        relatedConcept: "file type",
      });
    }

    if (fileType) {
      const laserOk = LASER_REFERENCE_EXTENSIONS.includes(fileType);
      const printOk = PRINT_REFERENCE_EXTENSIONS.includes(fileType);
      if (result.process === "LASER" && !laserOk) {
        addIssue_(result, {
          issueCode: "GENERAL_MACHINE_EXTENSION_MISMATCH",
          severity: "BLOCKER",
          evidence: `.${fileType} is not a laser-reference format in ReadyLoop's current policy.`,
          whyItMatters: "Laser review expects vector/reference formats such as SVG, DXF, or PDF.",
          suggestedFix: "Export a laser-ready vector/reference file and attach that instead.",
          relatedConcept: "vector file preparation",
        });
      } else if (result.process === "THREE_D_PRINT" && !printOk) {
        addIssue_(result, {
          issueCode: "GENERAL_MACHINE_EXTENSION_MISMATCH",
          severity: "BLOCKER",
          evidence: `.${fileType} is not a 3D-print reference format in ReadyLoop's current policy.`,
          whyItMatters: "3D print review expects a printable model reference such as STL, OBJ, or 3MF.",
          suggestedFix: "Export STL or 3MF and include dimension evidence.",
          relatedConcept: "3D print file preparation",
        });
      } else if (result.process === "UNKNOWN" && !laserOk && !printOk) {
        addIssue_(result, {
          issueCode: "GENERAL_UNSUPPORTED_EXTENSION",
          severity: "WARN",
          evidence: `.${fileType} is not currently recognised by ReadyLoop's metadata checker.`,
          whyItMatters: "Unsupported references cannot be routed confidently to a workflow.",
          suggestedFix: "Use .svg/.dxf/.pdf for laser or .stl/.3mf for 3D print unless staff have approved another format.",
          relatedConcept: "file type",
        });
      }
    }

    if (isDriveLink_(ref || result.fileUrl)) {
      result.rawMetadata.driveFileId = driveFileId || "";
      addWarning_(result, driveFileId ? "Google Drive-style link detected and file ID extracted." : "Google Drive-style link detected, but no file ID could be extracted.");
      addUnsupported_(result, CONTENT_NOT_INSPECTED);
    } else if (ref) {
      addUnsupported_(result, "Reference text or filename was checked, but no file contents were inspected.");
    }

    if (!material) {
      addIssue_(result, {
        issueCode: "GENERAL_MATERIAL_MISSING",
        severity: "BLOCKER",
        evidence: "Material field is empty.",
        whyItMatters: "Material affects kerf, tolerance, safety, and machine settings.",
        suggestedFix: "Add material and, for sheet material, thickness.",
        relatedConcept: "material selection",
      });
    }

    if (result.process === "LASER" && !materialThickness && !/\b\d+(\.\d+)?\s*(mm|millimetre|millimeter)\b/i.test(material)) {
      addIssue_(result, {
        issueCode: "LC_MISSING_DIMENSIONS",
        severity: "WARN",
        evidence: "No material thickness or laser scale reference was found in the metadata.",
        whyItMatters: "Laser fits, slots, and kerf depend on material thickness and real scale.",
        suggestedFix: "Add thickness, scale, or dimension evidence in the file note.",
        relatedConcept: "material thickness and kerf",
      });
    }

    if (!dimensionReference && result.process === "THREE_D_PRINT") {
      addIssue_(result, {
        issueCode: "PR_DIMENSIONS_NOT_VERIFIED",
        severity: "WARN",
        evidence: "No dimension screenshot/reference was attached for the 3D print.",
        whyItMatters: "STL files do not reliably communicate intended scale to every reviewer.",
        suggestedFix: "Attach a dimension screenshot or reference view showing X/Y/Z size.",
        relatedConcept: "scale proof",
      });
    }

    if (!designIntention) {
      addIssue_(result, {
        issueCode: "GENERAL_DESIGN_INTENTION_MISSING",
        severity: "BLOCKER",
        evidence: "Design intention is empty.",
        whyItMatters: "A reviewer needs purpose, fit, and context before deciding what to check.",
        suggestedFix: "Write one or two sentences explaining purpose, process, and critical fit/detail.",
        relatedConcept: "design communication",
      });
    }

    const fileName = lower_(result.fileName || ref);
    if (/final[_ -]*final|copy|untitled|\(\d+\)/i.test(fileName) || fileName.length > 120) {
      addIssue_(result, {
        issueCode: "GENERAL_FILENAME_UNCLEAR",
        severity: "INFO",
        evidence: result.fileName || safeText_(ref, 90),
        whyItMatters: "Unclear filenames make workshop traceability harder.",
        suggestedFix: "Rename with class, project, machine, part, and version.",
        relatedConcept: "workflow hygiene",
      });
    }

    result.studentExplanation = result.detectedIssues.length
      ? "ReadyLoop checked the file reference and submission metadata. It found items to review before a technician checks the actual file."
      : "ReadyLoop checked the file reference and submission metadata. No blocker was found at this level, but the file contents were not inspected from the reference alone.";
    result.technicianSummary = `${result.detectedIssues.length} metadata/reference issue(s); ${result.unsupportedChecks.length} unsupported/manual check(s). ${HUMAN_BOUNDARY}`;
    addNextAction_(result, result.detectedIssues.some(issue => issue.severity === "BLOCKER")
      ? "Fix the blocker fields before relying on a technician review."
      : "If content analysis is available, run it next; otherwise submit for human review with clear evidence.");
    return result;
  }

  function normaliseStroke_(value) {
    return lower_(String(value || "").replace(/\s+/g, ""));
  }

  function extractAttrs_(tag) {
    const attrs = {};
    String(tag || "").replace(/([:\w-]+)\s*=\s*["']([^"']*)["']/g, (_, key, value) => {
      attrs[key.toLowerCase()] = value;
      return "";
    });
    return attrs;
  }

  function analyseSvgContent(svgText, context = {}) {
    const text = String(svgText || "");
    const result = baseResult_(Object.assign({}, context, { fileName: context.fileName || context.file_name || "pasted-demo.svg", fileType: "svg" }), "CONTENT_ANALYSIS");
    result.accessStatus = "CONTENT_PROVIDED";
    result.process = context.process || "LASER";
    result.supported = true;
    result.confidence = "MEDIUM";

    if (!/<svg[\s>]/i.test(text)) {
      addIssue_(result, {
        issueCode: "LC_SVG_UNREADABLE",
        severity: "BLOCKER",
        evidence: "The pasted text does not contain an <svg> root element.",
        whyItMatters: "ReadyLoop can only run SVG content heuristics on actual SVG text.",
        suggestedFix: "Paste SVG markup or use the metadata/reference check instead.",
        relatedConcept: "SVG file structure",
      });
      result.studentExplanation = "ReadyLoop could not parse this as SVG content.";
      result.technicianSummary = "SVG content analysis could not run because no SVG root was found.";
      addNextAction_(result, "Paste SVG markup or attach the file reference for human review.");
      return result;
    }

    const svgOpen = text.match(/<svg\b[^>]*>/i)?.[0] || "";
    const svgAttrs = extractAttrs_(svgOpen);
    const pathTags = text.match(/<path\b[^>]*>/gi) || [];
    const lineTags = text.match(/<line\b[^>]*>/gi) || [];
    const polylineTags = text.match(/<polyline\b[^>]*>/gi) || [];
    const polygonTags = text.match(/<polygon\b[^>]*>/gi) || [];
    const rectTags = text.match(/<rect\b[^>]*>/gi) || [];
    const circleTags = text.match(/<circle\b[^>]*>/gi) || [];
    const imageTags = text.match(/<image\b[^>]*>/gi) || [];
    const textTags = text.match(/<text\b[^>]*>/gi) || [];
    const pathDs = pathTags.map(tag => extractAttrs_(tag).d || "").filter(Boolean);
    const duplicateDs = pathDs.filter((d, idx) => pathDs.indexOf(d) !== idx);
    const openPathCount = pathDs.filter(d => !/[zZ]\s*$/.test(d)).length + lineTags.length + polylineTags.length;
    const strokeValues = [];
    [...pathTags, ...lineTags, ...polylineTags, ...polygonTags, ...rectTags, ...circleTags].forEach(tag => {
      const attrs = extractAttrs_(tag);
      if (attrs.stroke) strokeValues.push(normaliseStroke_(attrs.stroke));
      const styleStroke = String(attrs.style || "").match(/stroke\s*:\s*([^;]+)/i)?.[1];
      if (styleStroke) strokeValues.push(normaliseStroke_(styleStroke));
    });
    const uniqueStrokes = Array.from(new Set(strokeValues.filter(v => v && v !== "none")));
    const unknownStrokes = uniqueStrokes.filter(v => !KNOWN_LASER_STROKES.has(v));

    result.rawMetadata = {
      svgLength: text.length,
      pathCount: pathTags.length,
      lineCount: lineTags.length,
      polylineCount: polylineTags.length,
      polygonCount: polygonTags.length,
      imageCount: imageTags.length,
      textCount: textTags.length,
      duplicatePathCount: Array.from(new Set(duplicateDs)).length,
      possibleOpenPathCount: openPathCount,
      strokeColours: uniqueStrokes,
      hasWidth: Boolean(svgAttrs.width),
      hasHeight: Boolean(svgAttrs.height),
      hasViewBox: Boolean(svgAttrs.viewbox),
    };

    if (imageTags.length) {
      addIssue_(result, {
        issueCode: "LC_RASTER_IMAGE",
        severity: "BLOCKER",
        evidence: `${imageTags.length} <image> element(s) detected.`,
        whyItMatters: "Embedded raster images are pixels; the laser cannot use them as clean cut paths.",
        suggestedFix: "Remove or trace raster images into vector curves, or keep them only as engraving/reference with staff approval.",
        relatedConcept: "vector vs raster",
      });
    }
    if (textTags.length) {
      addIssue_(result, {
        issueCode: "LC_TEXT_NOT_OUTLINED",
        severity: "WARN",
        evidence: `${textTags.length} editable <text> element(s) detected.`,
        whyItMatters: "Fonts may substitute or fail on workshop machines unless converted to outlines/curves.",
        suggestedFix: "Convert text to curves/outlines before exporting the laser file.",
        relatedConcept: "text to curves",
      });
    }
    if (openPathCount) {
      addIssue_(result, {
        issueCode: "LC_OPEN_PATHS_POSSIBLE",
        severity: "WARN",
        evidence: `${openPathCount} path/line/polyline element(s) look open by heuristic.`,
        whyItMatters: "Open paths may stop closed profiles from cutting as intended.",
        suggestedFix: "Inspect endpoints in the vector editor and close paths where a complete cut loop is needed.",
        relatedConcept: "open paths",
      });
    }
    if (duplicateDs.length) {
      addIssue_(result, {
        issueCode: "LC_DUPLICATE_LINES_POSSIBLE",
        severity: "WARN",
        evidence: `${Array.from(new Set(duplicateDs)).length} duplicate path definition(s) detected.`,
        whyItMatters: "Duplicate lines can make the laser cut the same edge twice, burning or loosening parts.",
        suggestedFix: "Use select-same or layer inspection to remove duplicate paths.",
        relatedConcept: "duplicate geometry",
      });
    }
    if (!uniqueStrokes.length || unknownStrokes.length || uniqueStrokes.length > 3) {
      addIssue_(result, {
        issueCode: "LC_LINE_COLOUR_RULE",
        severity: uniqueStrokes.length ? "WARN" : "INFO",
        evidence: uniqueStrokes.length ? `Stroke colours: ${uniqueStrokes.join(", ")}` : "No explicit stroke colours detected.",
        whyItMatters: "Laser workflows often map line colours to cut, engrave, or ignore operations.",
        suggestedFix: "Confirm the school's colour map and set strokes intentionally.",
        relatedConcept: "line colour logic",
      });
    }
    if (!svgAttrs.viewbox || (!svgAttrs.width && !svgAttrs.height)) {
      addIssue_(result, {
        issueCode: "LC_MISSING_DIMENSIONS",
        severity: "WARN",
        evidence: `width=${svgAttrs.width || "missing"}, height=${svgAttrs.height || "missing"}, viewBox=${svgAttrs.viewbox || "missing"}.`,
        whyItMatters: "Missing dimensions make scale harder to verify before cutting.",
        suggestedFix: "Set artboard size and viewBox, then include material thickness/scale notes.",
        relatedConcept: "scale and dimensions",
      });
      addIssue_(result, {
        issueCode: "LC_SCALE_UNCLEAR",
        severity: "WARN",
        evidence: "SVG scale cannot be confidently verified from the available SVG metadata.",
        whyItMatters: "The same SVG can import at different physical scales in different tools.",
        suggestedFix: "Add a dimension reference or known-size test square.",
        relatedConcept: "dimension proof",
      });
    }
    if (!pathTags.length && !lineTags.length && !polylineTags.length && !polygonTags.length && !rectTags.length && !circleTags.length) {
      addIssue_(result, {
        issueCode: "LC_VECTOR_GEOMETRY_MISSING",
        severity: "BLOCKER",
        evidence: "No obvious vector geometry elements were detected.",
        whyItMatters: "Laser cutting needs vector geometry, not only document metadata.",
        suggestedFix: "Export the actual vector shapes as SVG/DXF/PDF.",
        relatedConcept: "vector geometry",
      });
    }

    addUnsupported_(result, "This SVG analysis is heuristic. It cannot prove kerf, material safety, exact machine settings, or every open-path/overlap case.");
    result.studentExplanation = result.detectedIssues.length
      ? "ReadyLoop analysed pasted/sample SVG text and found likely file-preparation issues. Possible/open-path findings still need human review."
      : "ReadyLoop analysed pasted/sample SVG text and found no obvious blocker in the supported SVG checks.";
    result.technicianSummary = `SVG content analysis found ${result.detectedIssues.length} issue(s). Shape counts: ${result.rawMetadata.pathCount} paths, ${result.rawMetadata.imageCount} images, ${result.rawMetadata.textCount} text elements. ${HUMAN_BOUNDARY}`;
    addNextAction_(result, result.detectedIssues.length ? "Fix the highest-severity SVG issue first, then re-export and ask a technician to review." : "Keep the file reference attached and submit for human technician review.");
    return result;
  }

  function analyseStlContent(stlTextOrBytes, context = {}) {
    const text = typeof stlTextOrBytes === "string" ? stlTextOrBytes : "";
    const result = baseResult_(Object.assign({}, context, { fileName: context.fileName || context.file_name || "pasted-demo.stl", fileType: "stl", process: "THREE_D_PRINT" }), "CONTENT_ANALYSIS");
    result.accessStatus = text ? "CONTENT_PROVIDED" : "NO_STL_TEXT";
    result.supported = Boolean(text);
    result.confidence = "LOW";

    if (!text) {
      addIssue_(result, {
        issueCode: "PR_STL_UNSUPPORTED_OR_MISSING",
        severity: "WARN",
        evidence: "No ASCII STL text was available to inspect.",
        whyItMatters: "ReadyLoop cannot count facets or inspect metadata from a filename alone.",
        suggestedFix: "Use a slicer/mesh viewer, or provide safe sample ASCII STL content for demo analysis.",
        relatedConcept: "STL file evidence",
      });
    } else if (!/^\s*solid\b/i.test(text) || !/\bfacet\s+normal\b/i.test(text)) {
      addIssue_(result, {
        issueCode: "PR_STL_UNSUPPORTED_OR_MISSING",
        severity: "WARN",
        evidence: "The content does not look like ASCII STL.",
        whyItMatters: "Binary STL and other formats need a dedicated parser before ReadyLoop can inspect them.",
        suggestedFix: "Open the file in a slicer/mesh tool for geometry checks.",
        relatedConcept: "STL format",
      });
      addUnsupported_(result, "Binary STL analysis is not implemented in this prototype.");
    }

    const facetCount = (text.match(/\bfacet\s+normal\b/gi) || []).length;
    result.rawMetadata = {
      asciiStlLikely: /^\s*solid\b/i.test(text) && /\bfacet\s+normal\b/i.test(text),
      facetCount,
      byteLength: typeof stlTextOrBytes === "string" ? text.length : (stlTextOrBytes?.byteLength || 0),
    };
    if (facetCount > 0 && facetCount < 12) {
      addIssue_(result, {
        issueCode: "PR_LOW_TRIANGLE_COUNT_WARNING",
        severity: "WARN",
        evidence: `${facetCount} facet(s) counted in ASCII STL.`,
        whyItMatters: "Very low triangle counts may mean the file is incomplete or only a placeholder.",
        suggestedFix: "Open the model in a slicer and confirm the whole part appears.",
        relatedConcept: "mesh resolution",
      });
    }
    if (facetCount > 200000) {
      addIssue_(result, {
        issueCode: "PR_HIGH_TRIANGLE_COUNT_WARNING",
        severity: "WARN",
        evidence: `${facetCount} facet(s) counted in ASCII STL.`,
        whyItMatters: "Very high triangle counts can slow slicing and make files hard to handle.",
        suggestedFix: "Simplify the mesh only if detail is unnecessarily dense.",
        relatedConcept: "mesh efficiency",
      });
    }

    ["PR_MANIFOLD_NOT_VERIFIED", "PR_DIMENSIONS_NOT_VERIFIED", "PR_SUPPORT_ORIENTATION_REVIEW"].forEach((code) => {
      const copy = {
        PR_MANIFOLD_NOT_VERIFIED: ["Manifold/watertight geometry was not verified.", "Use a slicer or mesh repair tool to check non-manifold edges."],
        PR_DIMENSIONS_NOT_VERIFIED: ["Physical dimensions were not verified from STL content alone.", "Attach dimension evidence or screenshot."],
        PR_SUPPORT_ORIENTATION_REVIEW: ["Support/orientation suitability was not verified.", "Review orientation, overhangs, supports, and print time in a slicer."],
      }[code];
      addIssue_(result, {
        issueCode: code,
        severity: "INFO",
        evidence: copy[0],
        whyItMatters: "These checks affect print success and require a slicer or human review.",
        suggestedFix: copy[1],
        relatedConcept: "3D print readiness",
      });
    });
    addUnsupported_(result, "ReadyLoop does not currently verify true manifold geometry, wall thickness, dimensions, supports, orientation, or slicer settings.");
    result.studentExplanation = facetCount
      ? `ReadyLoop counted ${facetCount} ASCII STL facet(s), but it did not verify manifold geometry or dimensions.`
      : "ReadyLoop could not run meaningful STL content checks beyond format/limitation warnings.";
    result.technicianSummary = `STL metadata/content analysis is limited. Facets counted: ${facetCount || "not available"}. Manual slicer review is required. ${HUMAN_BOUNDARY}`;
    addNextAction_(result, "Open the model in the approved slicer/mesh viewer and check scale, manifold state, wall thickness, orientation, and supports.");
    return result;
  }

  function mergeAnalysisResults_(referenceResult, contentResult) {
    if (!contentResult) return referenceResult;
    const merged = Object.assign({}, referenceResult, {
      analysisId: contentResult.analysisId || referenceResult.analysisId,
      mode: contentResult.mode,
      analysedAt: contentResult.analysedAt,
      accessStatus: contentResult.accessStatus,
      supported: contentResult.supported,
      confidence: contentResult.confidence,
      detectedIssues: [...(referenceResult.detectedIssues || []), ...(contentResult.detectedIssues || [])],
      warnings: Array.from(new Set([...(referenceResult.warnings || []), ...(contentResult.warnings || [])])),
      unsupportedChecks: Array.from(new Set([...(referenceResult.unsupportedChecks || []), ...(contentResult.unsupportedChecks || [])])),
      nextActions: Array.from(new Set([...(contentResult.nextActions || []), ...(referenceResult.nextActions || [])])).slice(0, 5),
      studentExplanation: contentResult.studentExplanation,
      technicianSummary: contentResult.technicianSummary,
      aiBoundaryMessage: HUMAN_BOUNDARY,
      rawMetadata: Object.assign({}, referenceResult.rawMetadata || {}, { content: contentResult.rawMetadata || {} }),
    });
    return merged;
  }

  function analyseAvailableSubmissionFile(payload = {}) {
    const referenceResult = analyseSubmissionReference(payload);
    const svgText = String(payload.svgText || payload.svg_text || payload.localSvgText || "").trim();
    const stlText = String(payload.stlText || payload.stl_text || payload.localStlText || "").trim();
    if (svgText) return mergeAnalysisResults_(referenceResult, analyseSvgContent(svgText, payload));
    if (stlText) return mergeAnalysisResults_(referenceResult, analyseStlContent(stlText, payload));
    return referenceResult;
  }

  const api = {
    ANALYSER_VERSION,
    analyseSubmissionReference,
    analyzeSubmissionReference: analyseSubmissionReference,
    analyseSvgContent,
    analyzeSvgContent: analyseSvgContent,
    analyseStlContent,
    analyzeStlContent: analyseStlContent,
    analyseAvailableSubmissionFile,
    analyzeAvailableSubmissionFile: analyseAvailableSubmissionFile,
    extractDriveFileId: extractDriveFileId_,
    isDriveLink: isDriveLink_,
    HUMAN_BOUNDARY,
    CONTENT_NOT_INSPECTED,
  };

  if (typeof window !== "undefined") {
    Object.assign(window, {
      ReadyLoopFileAnalysis: api,
      analyseSubmissionReference,
      analyseSvgContent,
      analyseStlContent,
      analyseAvailableSubmissionFile,
    });
  }
  if (typeof globalThis !== "undefined") {
    globalThis.ReadyLoopFileAnalysis = api;
    globalThis.analyseSubmissionReference = analyseSubmissionReference;
    globalThis.analyseSvgContent = analyseSvgContent;
    globalThis.analyseStlContent = analyseStlContent;
    globalThis.analyseAvailableSubmissionFile = analyseAvailableSubmissionFile;
  }
})();
