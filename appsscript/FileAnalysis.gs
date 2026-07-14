/**
 * FileAnalysis.gs — bounded file/reference analysis for ReadyLoop.
 *
 * PUBLIC_DEMO never fetches private Drive contents. Reference checks inspect
 * metadata only. Content analysis runs only on supplied safe text/sample data
 * or future SCHOOL_INTERNAL content after approved configuration.
 */

var READYLOOP_FILE_ANALYSER_VERSION = 'readyloop-file-analysis-v1';
var READYLOOP_FILE_ANALYSIS_BOUNDARY = 'Technician review is still required. ReadyLoop can detect or explain likely issues, but it does not approve, reject, grade, schedule, or fabricate.';
var READYLOOP_CONTENT_NOT_INSPECTED = 'ReadyLoop checked the reference metadata only. It did not inspect hidden file contents from a link.';

function ReadyLoop_fileAnalysisSafeText_(value, maxLen) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 500);
}

function ReadyLoop_fileAnalysisId_() {
  return 'RLA-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMddHHmmss') + '-' + Math.random().toString(36).slice(2, 7);
}

function ReadyLoop_fileAnalysisExtension_(payload) {
  var direct = String((payload && (payload.fileType || payload.file_type)) || '').replace(/^\./, '').toLowerCase();
  if (direct) return direct;
  var name = ReadyLoop_fileAnalysisFileName_(payload);
  var match = name.match(/\.([a-z0-9]+)(?:$|[?#])/i);
  return match ? String(match[1]).toLowerCase() : '';
}

function ReadyLoop_fileAnalysisFileName_(payload) {
  payload = payload || {};
  var ref = payload.fileName || payload.file_name || payload.file_reference || payload.fileReference || payload.file_url || payload.fileUrl || '';
  ref = String(ref || '').trim();
  if (!ref) return '';
  if (/^https?:\/\//i.test(ref)) {
    var parts = ref.split(/[/?#]/).filter(Boolean);
    var last = parts.length ? parts[parts.length - 1] : '';
    return (/^[A-Za-z0-9_-]{10,}$/.test(last)) ? '' : ReadyLoop_fileAnalysisSafeText_(decodeURIComponent(last), 180);
  }
  var chunks = ref.split(/[\\\/]/);
  return ReadyLoop_fileAnalysisSafeText_(chunks[chunks.length - 1], 180);
}

function ReadyLoop_fileAnalysisProcess_(payload) {
  payload = payload || {};
  var machine = String(payload.machine || payload.machineType || payload.process || '').toLowerCase();
  var label = String(payload.machineLabel || payload.machine_kind || payload.machineKind || '').toLowerCase();
  if (machine.indexOf('laser') >= 0 || label.indexOf('laser') >= 0) return 'LASER';
  if (machine.indexOf('printer') >= 0 || machine.indexOf('print') >= 0 || label.indexOf('printer') >= 0 || label.indexOf('print') >= 0) return 'THREE_D_PRINT';
  return 'UNKNOWN';
}

function ReadyLoop_fileAnalysisDriveId_(value) {
  var ref = String(value || '').trim();
  if (!ref) return '';
  var patterns = [
    /\/d\/([A-Za-z0-9_-]{10,})/,
    /[?&]id=([A-Za-z0-9_-]{10,})/,
    /\/folders\/([A-Za-z0-9_-]{10,})/,
    /^([A-Za-z0-9_-]{20,})$/,
  ];
  for (var i = 0; i < patterns.length; i++) {
    var match = ref.match(patterns[i]);
    if (match && match[1]) return match[1];
  }
  return '';
}

function ReadyLoop_fileAnalysisIsDriveLink_(value) {
  return /^https:\/\/(drive|docs)\.google\.com\//i.test(String(value || '').trim());
}

function ReadyLoop_fileAnalysisBase_(payload, mode) {
  payload = payload || {};
  var fileUrl = payload.fileUrl || payload.file_url || (ReadyLoop_fileAnalysisIsDriveLink_(payload.file_reference || payload.fileReference) ? (payload.file_reference || payload.fileReference) : '');
  return {
    analysisId: payload.analysisId || ReadyLoop_fileAnalysisId_(),
    submissionId: payload.submissionId || payload.id || '',
    mode: mode || 'CHECKLIST_GUIDANCE',
    fileName: ReadyLoop_fileAnalysisFileName_(payload),
    fileUrl: ReadyLoop_fileAnalysisSafeText_(fileUrl, 700),
    fileType: ReadyLoop_fileAnalysisExtension_(payload),
    process: ReadyLoop_fileAnalysisProcess_(payload),
    analysedAt: new Date().toISOString(),
    analyserVersion: READYLOOP_FILE_ANALYSER_VERSION,
    accessStatus: 'NO_CONTENT_FETCHED',
    supported: false,
    confidence: 'LOW',
    detectedIssues: [],
    warnings: [],
    unsupportedChecks: [],
    nextActions: [],
    studentExplanation: '',
    technicianSummary: '',
    aiBoundaryMessage: READYLOOP_FILE_ANALYSIS_BOUNDARY,
    rawMetadata: {},
    dataMode: payload.dataMode || payload.data_mode || 'PUBLIC_DEMO',
  };
}

function ReadyLoop_fileAnalysisAddIssue_(result, issue) {
  result.detectedIssues.push(Object.assign({
    severity: 'WARN',
    evidence: '',
    whyItMatters: '',
    suggestedFix: '',
    relatedConcept: 'file preparation',
    technicianReviewRequired: true,
  }, issue || {}));
}

function ReadyLoop_fileAnalysisAddUnique_(list, value) {
  var text = ReadyLoop_fileAnalysisSafeText_(value, 500);
  if (text && list.indexOf(text) < 0) list.push(text);
}

function ReadyLoop_analyseSubmissionReference(payload) {
  payload = payload || {};
  var result = ReadyLoop_fileAnalysisBase_(payload, 'METADATA_OR_REFERENCE_CHECK');
  var ref = String(payload.file_reference || payload.fileReference || payload.file_url || payload.fileUrl || payload.fileName || payload.file_name || '').trim();
  var material = ReadyLoop_fileAnalysisSafeText_(payload.material, 160);
  var thickness = ReadyLoop_fileAnalysisSafeText_(payload.materialThickness || payload.material_thickness, 120);
  var dimensions = ReadyLoop_fileAnalysisSafeText_(payload.dimensionsReference || payload.dimension_reference || payload.thumbnail_drive_id || payload.thumbnail_url, 300);
  var designIntention = ReadyLoop_fileAnalysisSafeText_(payload.designIntention || payload.design_intention || payload.brief, 700);
  var ext = result.fileType;
  var driveId = ReadyLoop_fileAnalysisDriveId_(ref || result.fileUrl);
  var laserExt = ['svg', 'dxf', 'pdf', 'af', 'afdesign'];
  var printExt = ['stl', 'obj', '3mf'];
  result.accessStatus = ref ? 'REFERENCE_ONLY' : 'MISSING_REFERENCE';
  result.supported = true;
  result.confidence = 'MEDIUM';
  result.rawMetadata = {
    referencePresent: !!ref,
    isDriveLink: ReadyLoop_fileAnalysisIsDriveLink_(ref || result.fileUrl),
    driveFileId: driveId || '',
    extension: ext || '',
    materialPresent: !!material,
    materialThicknessPresent: !!thickness,
    dimensionReferencePresent: !!dimensions,
    designIntentionPresent: !!designIntention,
  };

  if (!ref) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_FILE_REFERENCE_MISSING', severity: 'BLOCKER', evidence: 'No file reference, upload name, or Drive link was provided.', whyItMatters: 'A technician needs evidence of the actual file before checking fabrication readiness.', suggestedFix: 'Attach an approved Drive link, upload path, or clearly named demo file reference before submitting.', relatedConcept: 'submission evidence' });
  if (!payload.machine && !payload.machineType && result.process === 'UNKNOWN') ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_MACHINE_MISSING', severity: 'BLOCKER', evidence: 'No machine/process was selected.', whyItMatters: 'Laser and 3D print files have different readiness rules.', suggestedFix: 'Select laser cutting or 3D printing before checking the file.', relatedConcept: 'CAD/CAM workflow' });
  if (ref && !ext && !ReadyLoop_fileAnalysisIsDriveLink_(ref)) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_EXTENSION_UNCLEAR', severity: 'WARN', evidence: 'Reference does not show a clear file extension.', whyItMatters: 'Reviewers need to know whether the file type matches the process.', suggestedFix: 'Use a clear filename with .svg/.dxf/.pdf for laser or .stl/.3mf for 3D print.', relatedConcept: 'file type' });
  if (ext && result.process === 'LASER' && laserExt.indexOf(ext) < 0) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_MACHINE_EXTENSION_MISMATCH', severity: 'BLOCKER', evidence: '.' + ext + ' is not a laser-reference format in ReadyLoop current policy.', whyItMatters: 'Laser review expects vector/reference formats such as SVG, DXF, or PDF.', suggestedFix: 'Export a laser-ready vector/reference file and attach that instead.', relatedConcept: 'vector file preparation' });
  if (ext && result.process === 'THREE_D_PRINT' && printExt.indexOf(ext) < 0) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_MACHINE_EXTENSION_MISMATCH', severity: 'BLOCKER', evidence: '.' + ext + ' is not a 3D-print reference format in ReadyLoop current policy.', whyItMatters: '3D print review expects STL, OBJ, or 3MF.', suggestedFix: 'Export STL or 3MF and include dimension evidence.', relatedConcept: '3D print file preparation' });
  if (ReadyLoop_fileAnalysisIsDriveLink_(ref || result.fileUrl)) {
    ReadyLoop_fileAnalysisAddUnique_(result.warnings, driveId ? 'Google Drive-style link detected and file ID extracted.' : 'Google Drive-style link detected, but no file ID could be extracted.');
    ReadyLoop_fileAnalysisAddUnique_(result.unsupportedChecks, READYLOOP_CONTENT_NOT_INSPECTED);
  } else if (ref) {
    ReadyLoop_fileAnalysisAddUnique_(result.unsupportedChecks, 'Reference text or filename was checked, but no file contents were inspected.');
  }
  if (!material) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_MATERIAL_MISSING', severity: 'BLOCKER', evidence: 'Material field is empty.', whyItMatters: 'Material affects kerf, tolerance, safety, and machine settings.', suggestedFix: 'Add material and, for sheet material, thickness.', relatedConcept: 'material selection' });
  if (result.process === 'LASER' && !thickness && !/\b\d+(\.\d+)?\s*(mm|millimetre|millimeter)\b/i.test(material)) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_MISSING_DIMENSIONS', severity: 'WARN', evidence: 'No material thickness or laser scale reference was found in the metadata.', whyItMatters: 'Laser fits, slots, and kerf depend on material thickness and real scale.', suggestedFix: 'Add thickness, scale, or dimension evidence in the file note.', relatedConcept: 'material thickness and kerf' });
  if (result.process === 'THREE_D_PRINT' && !dimensions) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_DIMENSIONS_NOT_VERIFIED', severity: 'WARN', evidence: 'No dimension screenshot/reference was attached for the 3D print.', whyItMatters: 'STL files do not reliably communicate intended scale to every reviewer.', suggestedFix: 'Attach a dimension screenshot or reference view showing X/Y/Z size.', relatedConcept: 'scale proof' });
  if (!designIntention) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'GENERAL_DESIGN_INTENTION_MISSING', severity: 'BLOCKER', evidence: 'Design intention is empty.', whyItMatters: 'A reviewer needs purpose, fit, and context before deciding what to check.', suggestedFix: 'Write one or two sentences explaining purpose, process, and critical fit/detail.', relatedConcept: 'design communication' });

  result.studentExplanation = result.detectedIssues.length ? 'ReadyLoop checked the file reference and submission metadata. It found items to review before a technician checks the actual file.' : 'ReadyLoop checked the file reference and submission metadata. No blocker was found at this level, but the file contents were not inspected from the reference alone.';
  result.technicianSummary = result.detectedIssues.length + ' metadata/reference issue(s); ' + result.unsupportedChecks.length + ' unsupported/manual check(s). ' + READYLOOP_FILE_ANALYSIS_BOUNDARY;
  ReadyLoop_fileAnalysisAddUnique_(result.nextActions, result.detectedIssues.length ? 'Fix blocker fields before relying on technician review.' : 'If content analysis is available, run it next; otherwise submit for human review with clear evidence.');
  return result;
}

function ReadyLoop_analyseSvgContent(svgText, context) {
  context = context || {};
  var result = ReadyLoop_fileAnalysisBase_(Object.assign({}, context, { fileName: context.fileName || 'pasted-demo.svg', fileType: 'svg', process: 'LASER' }), 'CONTENT_ANALYSIS');
  var text = String(svgText || '');
  result.accessStatus = 'CONTENT_PROVIDED';
  result.supported = true;
  result.confidence = 'MEDIUM';
  if (!/<svg[\s>]/i.test(text)) {
    ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_SVG_UNREADABLE', severity: 'BLOCKER', evidence: 'The pasted text does not contain an <svg> root element.', whyItMatters: 'ReadyLoop can only run SVG heuristics on actual SVG text.', suggestedFix: 'Paste SVG markup or use reference checking instead.', relatedConcept: 'SVG file structure' });
    result.studentExplanation = 'ReadyLoop could not parse this as SVG content.';
    result.technicianSummary = 'SVG content analysis could not run because no SVG root was found.';
    return result;
  }
  var pathTags = text.match(/<path\b[^>]*>/gi) || [];
  var lineTags = text.match(/<line\b[^>]*>/gi) || [];
  var polylineTags = text.match(/<polyline\b[^>]*>/gi) || [];
  var imageTags = text.match(/<image\b[^>]*>/gi) || [];
  var textTags = text.match(/<text\b[^>]*>/gi) || [];
  var dValues = [];
  for (var i = 0; i < pathTags.length; i++) {
    var d = String(pathTags[i]).match(/\bd\s*=\s*["']([^"']*)["']/i);
    if (d && d[1]) dValues.push(d[1]);
  }
  var dupes = [];
  for (var j = 0; j < dValues.length; j++) if (dValues.indexOf(dValues[j]) !== j && dupes.indexOf(dValues[j]) < 0) dupes.push(dValues[j]);
  var openCount = lineTags.length + polylineTags.length;
  for (var k = 0; k < dValues.length; k++) if (!/[zZ]\s*$/.test(dValues[k])) openCount++;
  var svgOpen = (text.match(/<svg\b[^>]*>/i) || [''])[0];
  var hasViewBox = /\bviewBox\s*=/i.test(svgOpen);
  var hasWidth = /\bwidth\s*=/i.test(svgOpen);
  var hasHeight = /\bheight\s*=/i.test(svgOpen);
  var strokeMatches = text.match(/\bstroke\s*=\s*["']([^"']*)["']/gi) || [];
  result.rawMetadata = { svgLength: text.length, pathCount: pathTags.length, lineCount: lineTags.length, polylineCount: polylineTags.length, imageCount: imageTags.length, textCount: textTags.length, duplicatePathCount: dupes.length, possibleOpenPathCount: openCount, strokeCount: strokeMatches.length, hasWidth: hasWidth, hasHeight: hasHeight, hasViewBox: hasViewBox };
  if (imageTags.length) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_RASTER_IMAGE', severity: 'BLOCKER', evidence: imageTags.length + ' <image> element(s) detected.', whyItMatters: 'Embedded raster images are pixels; the laser cannot use them as clean cut paths.', suggestedFix: 'Remove or trace raster images into vector curves.', relatedConcept: 'vector vs raster' });
  if (textTags.length) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_TEXT_NOT_OUTLINED', severity: 'WARN', evidence: textTags.length + ' editable <text> element(s) detected.', whyItMatters: 'Fonts may substitute or fail unless converted to outlines/curves.', suggestedFix: 'Convert text to curves/outlines before export.', relatedConcept: 'text to curves' });
  if (openCount) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_OPEN_PATHS_POSSIBLE', severity: 'WARN', evidence: openCount + ' path/line/polyline element(s) look open by heuristic.', whyItMatters: 'Open paths may stop closed profiles from cutting as intended.', suggestedFix: 'Inspect endpoints and close paths where complete cut loops are needed.', relatedConcept: 'open paths' });
  if (dupes.length) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_DUPLICATE_LINES_POSSIBLE', severity: 'WARN', evidence: dupes.length + ' duplicate path definition(s) detected.', whyItMatters: 'Duplicate lines can make the laser cut the same edge twice.', suggestedFix: 'Remove duplicate paths.', relatedConcept: 'duplicate geometry' });
  if (!strokeMatches.length || strokeMatches.length > 3) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_LINE_COLOUR_RULE', severity: 'INFO', evidence: strokeMatches.length ? 'Multiple stroke declarations detected.' : 'No explicit stroke colours detected.', whyItMatters: 'Laser workflows often map line colours to cut, engrave, or ignore operations.', suggestedFix: 'Confirm the school colour map and set strokes intentionally.', relatedConcept: 'line colour logic' });
  if (!hasViewBox || (!hasWidth && !hasHeight)) {
    ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_MISSING_DIMENSIONS', severity: 'WARN', evidence: 'SVG width/height/viewBox metadata is incomplete.', whyItMatters: 'Missing dimensions make scale harder to verify.', suggestedFix: 'Set artboard size/viewBox and add dimension evidence.', relatedConcept: 'scale and dimensions' });
    ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'LC_SCALE_UNCLEAR', severity: 'WARN', evidence: 'SVG scale cannot be confidently verified from available metadata.', whyItMatters: 'The same SVG can import at different physical scales.', suggestedFix: 'Add a dimension reference or known-size test square.', relatedConcept: 'dimension proof' });
  }
  ReadyLoop_fileAnalysisAddUnique_(result.unsupportedChecks, 'This SVG analysis is heuristic. It cannot prove kerf, material safety, exact machine settings, or every open-path/overlap case.');
  result.studentExplanation = result.detectedIssues.length ? 'ReadyLoop analysed supplied SVG text and found likely file-preparation issues. Possible/open-path findings still need human review.' : 'ReadyLoop analysed supplied SVG text and found no obvious blocker in supported SVG checks.';
  result.technicianSummary = 'SVG content analysis found ' + result.detectedIssues.length + ' issue(s). ' + READYLOOP_FILE_ANALYSIS_BOUNDARY;
  ReadyLoop_fileAnalysisAddUnique_(result.nextActions, result.detectedIssues.length ? 'Fix the highest-severity SVG issue first, then re-export and ask a technician to review.' : 'Keep the file reference attached and submit for human technician review.');
  return result;
}

function ReadyLoop_analyseStlContent(stlTextOrBytes, context) {
  context = context || {};
  var text = typeof stlTextOrBytes === 'string' ? stlTextOrBytes : '';
  var result = ReadyLoop_fileAnalysisBase_(Object.assign({}, context, { fileName: context.fileName || 'pasted-demo.stl', fileType: 'stl', process: 'THREE_D_PRINT' }), 'CONTENT_ANALYSIS');
  result.accessStatus = text ? 'CONTENT_PROVIDED' : 'NO_STL_TEXT';
  result.supported = !!text;
  result.confidence = 'LOW';
  var facetCount = (text.match(/\bfacet\s+normal\b/gi) || []).length;
  result.rawMetadata = { asciiStlLikely: /^\s*solid\b/i.test(text) && /\bfacet\s+normal\b/i.test(text), facetCount: facetCount, byteLength: text.length };
  if (!text || !result.rawMetadata.asciiStlLikely) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_STL_UNSUPPORTED_OR_MISSING', severity: 'WARN', evidence: text ? 'The content does not look like ASCII STL.' : 'No ASCII STL text was available.', whyItMatters: 'ReadyLoop cannot verify STL geometry from a filename or unsupported binary content.', suggestedFix: 'Use a slicer or mesh viewer for geometry checks.', relatedConcept: 'STL format' });
  if (facetCount > 0 && facetCount < 12) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_LOW_TRIANGLE_COUNT_WARNING', severity: 'WARN', evidence: facetCount + ' facet(s) counted in ASCII STL.', whyItMatters: 'Very low triangle counts may mean incomplete or placeholder geometry.', suggestedFix: 'Open the model in a slicer and confirm the whole part appears.', relatedConcept: 'mesh resolution' });
  if (facetCount > 200000) ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_HIGH_TRIANGLE_COUNT_WARNING', severity: 'WARN', evidence: facetCount + ' facet(s) counted in ASCII STL.', whyItMatters: 'Very high triangle counts can slow slicing.', suggestedFix: 'Simplify the mesh only if detail is unnecessarily dense.', relatedConcept: 'mesh efficiency' });
  ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_MANIFOLD_NOT_VERIFIED', severity: 'INFO', evidence: 'Manifold/watertight geometry was not verified.', whyItMatters: 'This affects print success and requires slicer/human review.', suggestedFix: 'Use a slicer or mesh repair tool to check non-manifold edges.', relatedConcept: '3D print readiness' });
  ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_DIMENSIONS_NOT_VERIFIED', severity: 'INFO', evidence: 'Physical dimensions were not verified from STL content alone.', whyItMatters: 'Scale affects fit and print time.', suggestedFix: 'Attach dimension evidence or screenshot.', relatedConcept: 'scale proof' });
  ReadyLoop_fileAnalysisAddIssue_(result, { issueCode: 'PR_SUPPORT_ORIENTATION_REVIEW', severity: 'INFO', evidence: 'Support/orientation suitability was not verified.', whyItMatters: 'Orientation affects strength, supports, surface quality, and success.', suggestedFix: 'Review orientation, supports, and print time in a slicer.', relatedConcept: '3D print readiness' });
  ReadyLoop_fileAnalysisAddUnique_(result.unsupportedChecks, 'ReadyLoop does not currently verify true manifold geometry, wall thickness, dimensions, supports, orientation, or slicer settings.');
  result.studentExplanation = facetCount ? 'ReadyLoop counted ' + facetCount + ' ASCII STL facet(s), but it did not verify manifold geometry or dimensions.' : 'ReadyLoop could not run meaningful STL content checks beyond format/limitation warnings.';
  result.technicianSummary = 'STL metadata/content analysis is limited. Manual slicer review is required. ' + READYLOOP_FILE_ANALYSIS_BOUNDARY;
  ReadyLoop_fileAnalysisAddUnique_(result.nextActions, 'Open the model in the approved slicer/mesh viewer and check scale, manifold state, wall thickness, orientation, and supports.');
  return result;
}
