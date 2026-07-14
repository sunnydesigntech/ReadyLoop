/**
 * Jobs.gs — Sheets I/O for the Jobs sheet.
 * Append-only for state changes? No — jobs are rows, updated in place.
 * State history lives in the Audit sheet.
 */

function rowToJob_(row) {
  var job = {};
  for (var i = 0; i < JOB_COLS.length; i++) job[JOB_COLS[i]] = row[i];
  job.issues = job.issues_json ? safeJson_(job.issues_json, []) : [];
  job.issuePins = job.issue_pins_json ? safeJson_(job.issue_pins_json, []) : [];
  job.studentReflection = job.student_reflection_json ? safeJson_(job.student_reflection_json, null) : null;
  job.fileAnalysis = job.file_analysis_json ? safeJson_(job.file_analysis_json, null) : null;
  delete job.issues_json;
  delete job.issue_pins_json;
  delete job.student_reflection_json;
  delete job.file_analysis_json;
  return job;
}

function colToA1_(n) {
  var s = '';
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function Jobs_attachOpsMeta_(job, rowIdx, sh, role) {
  if (role !== 'technician' && role !== 'admin') return job;

  var ss = sh.getParent();
  var sheetUrl = ss.getUrl() + '#gid=' + sh.getSheetId();
  var lastColA1 = colToA1_(JOB_COLS.length);
  var driveFolderId = getConfig_('READYLOOP_DRIVE_FOLDER_ID', getConfig_('DRIVE_FOLDER_ID', ''));

  return Object.assign({}, job, {
    row_number: rowIdx,
    sheet_name: sh.getName(),
    spreadsheet_url: ss.getUrl(),
    sheet_url: sheetUrl,
    sheet_row_url: sheetUrl + '&range=A' + rowIdx + ':' + lastColA1 + rowIdx,
    drive_root_url: driveFolderId ? ('https://drive.google.com/drive/folders/' + driveFolderId) : '',
  });
}

function jobToRow_(job) {
  return JOB_COLS.map(function (c) {
    if (c === 'issues_json') return JSON.stringify(job.issues || []);
    if (c === 'issue_pins_json') return JSON.stringify(job.issuePins || []);
    if (c === 'student_reflection_json') {
      return (job.studentReflection && typeof job.studentReflection === 'object')
        ? JSON.stringify(job.studentReflection)
        : '';
    }
    if (c === 'file_analysis_json') {
      return (job.fileAnalysis && typeof job.fileAnalysis === 'object')
        ? JSON.stringify(job.fileAnalysis)
        : (job.file_analysis_json || '');
    }
    return job[c] === undefined ? '' : job[c];
  });
}

function safeJson_(s, fallback) {
  try { return JSON.parse(s); } catch (e) { return fallback; }
}

function sanitizeStudentReflection_(reflection) {
  if (reflection === null || reflection === undefined) return null;
  if (typeof reflection !== 'object' || Array.isArray(reflection)) {
    throw new Error('student reflection must be an object');
  }

  var fields = ['whatChanged', 'conceptLearned', 'whyItMatters', 'nextTimeCheck', 'vocabularyNowUnderstand'];
  var safe = {};
  for (var i = 0; i < fields.length; i++) {
    var key = fields[i];
    var value = reflection[key];
    if (value === null || value === undefined) {
      safe[key] = '';
      continue;
    }
    if (typeof value !== 'string') throw new Error('student reflection field must be text: ' + key);
    if (value.length > 2000) throw new Error('student reflection field too long: ' + key);
    safe[key] = value;
  }
  return safe;
}

function ReadyLoop_extractDriveFileId_(value) {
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

function ReadyLoop_isDriveLink_(value) {
  return /^https:\/\/(drive|docs)\.google\.com\//i.test(String(value || '').trim());
}

function ReadyLoop_normalizeSubmissionPayload_(payload) {
  var next = Object.assign({}, payload || {});
  var evidence = next.file_url || next.file_reference || next.file_drive_id || '';
  var dimensionEvidence = next.dimension_reference || next.thumbnail_url || next.thumbnail_drive_id || '';

  if (!next.file_drive_id && ReadyLoop_isDriveLink_(evidence)) {
    next.file_drive_id = ReadyLoop_extractDriveFileId_(evidence);
  }
  if (!next.file_url && ReadyLoop_isDriveLink_(evidence)) {
    next.file_url = String(evidence).trim();
  }
  if (!next.thumbnail_drive_id && ReadyLoop_isDriveLink_(dimensionEvidence)) {
    next.thumbnail_drive_id = ReadyLoop_extractDriveFileId_(dimensionEvidence);
  }

  next.data_mode = (typeof ReadyLoop_mode_ === 'function' && ReadyLoop_mode_() === 'SCHOOL_INTERNAL') ? 'SCHOOL_INTERNAL' : 'DEMO_SHEET';
  next.notification_status = (typeof ReadyLoop_emailEnabled_ === 'function' && ReadyLoop_emailEnabled_()) ? 'pending_send' : 'preview_only';
  if (!next.fileAnalysis && next.file_analysis_json) next.fileAnalysis = safeJson_(next.file_analysis_json, null);
  if (next.fileAnalysis && typeof next.fileAnalysis === 'object') {
    next.fileAnalysis.dataMode = next.fileAnalysis.dataMode || next.data_mode;
    next.fileAnalysis.submissionId = next.fileAnalysis.submissionId || next.id || '';
  }
  return next;
}

/**
 * Return all jobs visible to the calling actor.
 * - student    → only their own submissions (matched by student_email)
 * - teacher    → only jobs from their class (looked up in Users sheet)
 * - technician → all jobs
 * - admin      → all jobs
 * - anonymous  → empty list
 *
 * @param  {string} actor  the caller's email from actorEmail_()
 * @return {Object[]}
 */
function Jobs_list(actor) {
  var role = Auth_resolveRole(actor);

  // Anonymous/public users see no live data.
  if (!actor || actor === 'anonymous@public') return [];

  var sh = getSheet_(SHEET_NAMES.JOBS);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, JOB_COLS.length).getValues();
  var all = values.map(function (row, idx) {
    return Jobs_attachOpsMeta_(rowToJob_(row), idx + 2, sh, role);
  });

  if (role === 'student') {
    // Students see only their own submissions.
    return all.filter(function (j) { return j.student_email === actor; });
  }

  if (role === 'teacher') {
    // Teachers see jobs from their own class (stored in Users sheet under 'class' column).
    var user = Auth_findUser_(actor);
    if (!user || !user.class) return [];
    var myClass = String(user.class);
    return all.filter(function (j) { return j.class === myClass; });
  }

  // Technicians and admins see everything.
  return all;
}

/**
 * Get a single job by ID, scoped to what the actor may see.
 * Returns null if the job does not exist or is not visible to the actor.
 *
 * @param  {string} id
 * @param  {string} actor
 * @return {Object|null}
 */
function Jobs_get(id, actor) {
  var list = Jobs_list(actor);
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function Jobs_create(payload, actor) {
  payload = ReadyLoop_normalizeSubmissionPayload_(payload || {});

  if (typeof ReadyLoop_mode_ === 'function' && ReadyLoop_mode_() !== 'SCHOOL_INTERNAL') {
    throw new Error('ReadyLoop production submission writes require SCHOOL_INTERNAL mode.');
  }

  // ── Auth guard ───────────────────────────────────────────────────────────
  if (!actor || actor === 'anonymous@public') {
    throw new Error('You must be signed in to submit a job.');
  }

  // ── Server-side required-field validation ────────────────────────────────
  // Never trust the client to enforce these; re-validate here so the sheet
  // can never receive a structurally invalid row.
  if (!payload || !String(payload.title || '').trim()) {
    throw new Error('Validation: title is required.');
  }
  if (!payload.machine) {
    throw new Error('Validation: machine is required.');
  }
  if (!String(payload.material || '').trim()) {
    throw new Error('Validation: material is required.');
  }
  if (!payload.file_drive_id) {
    throw new Error('Validation: a design file upload or approved Google Drive file link is required before submitting.');
  }
  if (payload.pathway === 'special' && !String(payload.teacher_email || '').trim()) {
    throw new Error('Validation: teacher_email is required for special-pathway requests.');
  }
  // Machine IDs that start with 'printer_' are 3D printers (see MACHINES in data.jsx)
  if (String(payload.machine).indexOf('printer_') === 0 && !payload.thumbnail_drive_id) {
    throw new Error('Validation: a dimension screenshot or approved Google Drive dimension evidence link is required for 3D print jobs.');
  }

  // ── Identity resolution ──────────────────────────────────────────────────
  // Never trust client-sent student_name / year / class.  Resolve from the
  // Users sheet so teacher filtering (class scoping) is always authoritative.
  var user = Auth_findUser_(actor);

  // Reject actors not provisioned in the Users sheet or marked inactive.
  // A blank-class job would silently break teacher filtering and audit trails.
  if (!user || String(user.active).toLowerCase() === 'false') {
    throw new Error(
      'Your account is not configured in the DT dashboard yet. Contact the workshop admin.'
    );
  }
  var resolvedName  = user.display_name || '';
  var resolvedYear  = user.year  || '';
  var resolvedClass = user['class'] || '';  // 'class' is a reserved word

  // Students must have year and class so teacher scoping works from day one.
  if (!resolvedYear || !resolvedClass) {
    throw new Error(
      'Your account is missing year or class information. Contact the workshop admin to complete your profile.'
    );
  }

  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var id = 'J-' + (sh.getLastRow() + 1000);
  var now = new Date().toISOString();
  var job = Object.assign(
    { id: id, state: 'submitted', issues: [], note: '', submitted_at: now, updated_at: now },
    payload,
    // These three fields always win — client values are silently discarded.
    { student_email: actor, student_name: resolvedName, year: resolvedYear, class: resolvedClass }
  );

  sh.appendRow(jobToRow_(job));
  Audit_append({ action: 'job_created', jobId: id, after: { state: 'submitted' }, meta: { title: job.title } }, actor);
  Mail_notifyStateChange(job, null, 'submitted');
  Mail_notifyTechnicians_(job);
  Mail_notifySpecialRequestSponsor_(job);
  return job;
}

function Jobs_findRow_(sh, id) {
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return -1;
}

function Jobs_updateState(id, to, reason, actor) {
  // Role gate: only technicians and admins may change state arbitrarily.
  // Students may only resubmit (needs_fix → submitted) and only for their own job.
  // Teachers have read-only access.
  var role = Auth_resolveRole(actor);
  if (actor === 'anonymous@public' || !actor) {
    throw new Error('Forbidden: must be signed in to update a job.');
  }
  if (role === 'teacher') {
    throw new Error('Forbidden: teachers cannot change job state.');
  }
  if (role === 'student') {
    if (to !== 'submitted') throw new Error('Forbidden: students may only resubmit (needs_fix → submitted).');
    // Verify the job belongs to this student.
    var ownJob = Jobs_get(id, actor);
    if (!ownJob) throw new Error('Forbidden: job not found or does not belong to you.');
    if (ownJob.state !== 'needs_fix') throw new Error('Forbidden: only needs_fix jobs can be resubmitted.');
  }

  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var row = sh.getRange(rowIdx, 1, 1, JOB_COLS.length).getValues()[0];
  var job = rowToJob_(row);
  var from = job.state;
  if (!canTransition_(from, to)) throw new Error('Invalid transition: ' + from + ' → ' + to);
  if (to === 'needs_fix') {
    if (!String(reason || '').trim()) {
      throw new Error('Validation: send-back requires a technician note.');
    }
    if (!job.issues || !job.issues.length) {
      throw new Error('Validation: send-back requires at least one issue code.');
    }
  }
  if (to === 'rejected' && !String(reason || '').trim()) {
    throw new Error('Validation: rejection requires a technician reason.');
  }
  job.state = to;
  job.updated_at = new Date().toISOString();
  if (!job.reviewer_email) job.reviewer_email = actor;
  sh.getRange(rowIdx, 1, 1, JOB_COLS.length).setValues([jobToRow_(job)]);
  Audit_append({ action: 'state_change', jobId: id, before: { state: from }, after: { state: to }, meta: { reason: reason || '' } }, actor);
  Mail_notifyStateChange(job, from, to);
  if (to === 'needs_fix' || to === 'rejected' || to === 'completed') {
    Mail_notifyTeachersForStage_(job, to);
  }
  // Notify teacher when student resubmits (needs_fix → submitted)
  if (from === 'needs_fix' && to === 'submitted') {
    Mail_notifyTeacherResubmission_(job);
    Mail_notifyTechnicians_(job, 'resubmission');
  }
  return job;
}

function Jobs_setIssues(id, issues, actor) {
  // Only technicians and admins may set issue codes on a job.
  Auth_requireRole_(actor, 'technician', 'admin');
  if (!Array.isArray(issues)) throw new Error('issues must be an array');
  // Validate each code: must be a non-empty string matching uppercase_underscore format
  issues.forEach(function(code) {
    if (typeof code !== 'string' || !/^[A-Z][A-Z0-9_]{2,49}$/.test(code)) {
      throw new Error('Invalid issue code: ' + JSON.stringify(code));
    }
  });
  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var col = JOB_COLS.indexOf('issues_json') + 1;
  sh.getRange(rowIdx, col).setValue(JSON.stringify(issues || []));
  Audit_append({ action: 'issues_set', jobId: id, actor: actor, meta: { issues: issues } }, actor);
  return Jobs_get(id, actor);
}

function Jobs_setNote(id, note, actor) {
  // Only technicians and admins may set reviewer notes on a job.
  Auth_requireRole_(actor, 'technician', 'admin');
  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var col = JOB_COLS.indexOf('note') + 1;
  sh.getRange(rowIdx, col).setValue(note || '');
  Audit_append({ action: 'note_set', jobId: id, meta: { chars: (note || '').length } }, actor);
  return Jobs_get(id, actor);
}

function Jobs_setIssuePins(id, issuePins, actor) {
  Auth_requireRole_(actor, 'technician', 'admin');
  if (!Array.isArray(issuePins)) throw new Error('issuePins must be an array');

  issuePins.forEach(function (pin) {
    var code = pin && pin.code;
    var x = pin && pin.x;
    var y = pin && pin.y;
    if (typeof code !== 'string' || !/^[A-Z][A-Z0-9_]{2,49}$/.test(code)) {
      throw new Error('Invalid issue pin code: ' + JSON.stringify(code));
    }
    if (typeof x !== 'number' || typeof y !== 'number' || !isFinite(x) || !isFinite(y) ||
        x < 0 || x > 1 || y < 0 || y > 1) {
      throw new Error('Invalid issue pin coordinates for ' + code);
    }
  });

  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var col = JOB_COLS.indexOf('issue_pins_json') + 1;
  sh.getRange(rowIdx, col).setValue(JSON.stringify(issuePins || []));
  Audit_append({ action: 'issue_pins_set', jobId: id, meta: { count: issuePins.length } }, actor);
  return Jobs_get(id, actor);
}

function Jobs_setStudentReflection(id, reflection, actor) {
  if (actor === 'anonymous@public' || !actor) {
    throw new Error('Forbidden: must be signed in to save a reflection.');
  }

  var role = Auth_resolveRole(actor);
  if (role === 'teacher') {
    throw new Error('Forbidden: teachers cannot edit student reflections.');
  }
  if (role !== 'student' && role !== 'technician' && role !== 'admin') {
    throw new Error('Forbidden: role cannot edit student reflections.');
  }

  var sh = getSheet_(SHEET_NAMES.JOBS);
  ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);

  var row = sh.getRange(rowIdx, 1, 1, JOB_COLS.length).getValues()[0];
  var job = rowToJob_(row);
  if (role === 'student' && job.student_email !== actor) {
    throw new Error('Forbidden: job not found or does not belong to you.');
  }

  var safeReflection = sanitizeStudentReflection_(reflection) || {};
  safeReflection.updated_at = new Date().toISOString();
  job.studentReflection = safeReflection;

  sh.getRange(rowIdx, 1, 1, JOB_COLS.length).setValues([jobToRow_(job)]);

  var filledFields = 0;
  var keys = Object.keys(safeReflection);
  for (var i = 0; i < keys.length; i++) {
    if (keys[i] === 'updated_at') continue;
    if (safeReflection[keys[i]]) filledFields += 1;
  }

  Audit_append({ action: 'student_reflection_set', jobId: id, meta: { fields: filledFields } }, actor);
  return Jobs_get(id, actor);
}

// ── ReadyLoop demo/test submission persistence ─────────────────────────────
// Public demo submissions must never fall through into the production Jobs
// sheet.  These helpers only write when an explicit demo/test sheet is
// configured; otherwise they return a safe receipt that the frontend can show
// without pretending a real Google Workspace write happened.

function ReadyLoop_demoSubmissionEnabled_() {
  return String(getConfig_('READYLOOP_DEMO_SUBMISSIONS_ENABLED', 'false')).toLowerCase() === 'true';
}

function ReadyLoop_demoSubmissionSheet_() {
  var sheetId = getConfig_('READYLOOP_DEMO_SHEET_ID', '');
  if (!sheetId) return null;
  var tabName = getConfig_('READYLOOP_DEMO_SUBMISSIONS_TAB', 'ReadyLoopDemoSubmissions');
  var ss = SpreadsheetApp.openById(sheetId);
  var sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
    sh.appendRow(READYLOOP_DEMO_SUBMISSION_COLS);
    sh.setFrozenRows(1);
  } else {
    ensureSheetHeaders_(sh, READYLOOP_DEMO_SUBMISSION_COLS);
  }
  return sh;
}

function ReadyLoop_demoSubmissionId_() {
  return 'RL-DEMO-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
}

function ReadyLoop_sanitizeDemoText_(value, maxLen) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 500);
}

function ReadyLoop_createDemoSubmission(payload, actor) {
  var now = new Date();
  var id = ReadyLoop_demoSubmissionId_();
  var safePayload = payload || {};
  var job = {
    id: id,
    timestamp: now.toISOString(),
    data_mode: 'DEMO',
    student_display: ReadyLoop_sanitizeDemoText_(safePayload.student_display || 'Demo student', 120),
    year: ReadyLoop_sanitizeDemoText_(safePayload.year || 'Y9', 20),
    'class': ReadyLoop_sanitizeDemoText_(safePayload['class'] || '9D-DT', 40),
    project_title: ReadyLoop_sanitizeDemoText_(safePayload.title || safePayload.project_title || '', 160),
    machine: ReadyLoop_sanitizeDemoText_(safePayload.machine || '', 80),
    material: ReadyLoop_sanitizeDemoText_(safePayload.material || '', 100),
    file_reference: ReadyLoop_sanitizeDemoText_(safePayload.file_reference || safePayload.file_url || safePayload.file_drive_id || '', 500),
    file_url: ReadyLoop_sanitizeDemoText_(safePayload.file_url || '', 500),
    design_intention: ReadyLoop_sanitizeDemoText_(safePayload.brief || safePayload.design_intention || '', 700),
    pre_submit_issue_codes: JSON.stringify(safePayload.pre_submit_issue_codes || safePayload.issues || []),
    ai_summary: ReadyLoop_sanitizeDemoText_(safePayload.ai_summary || '', 700),
    status: 'submitted',
    reviewer_notes: '',
    email_preview_status: 'Demo only — no real email sent',
    file_analysis_json: safePayload.fileAnalysis ? JSON.stringify(safePayload.fileAnalysis) : ReadyLoop_sanitizeDemoText_(safePayload.file_analysis_json || '', 4000)
  };

  if (!job.project_title) throw new Error('Validation: project title is required.');
  if (!job.machine) throw new Error('Validation: machine is required.');
  if (!job.material) throw new Error('Validation: material is required.');
  if (!job.design_intention) throw new Error('Validation: design intention is required.');
  if (!job.file_reference) throw new Error('Validation: file reference is required.');

  var stored = false;
  var reason = '';
  if (ReadyLoop_demoSubmissionEnabled_()) {
    var sh = ReadyLoop_demoSubmissionSheet_();
    if (sh) {
      sh.appendRow(READYLOOP_DEMO_SUBMISSION_COLS.map(function (col) {
        return job[col] === undefined ? '' : job[col];
      }));
      stored = true;
      try {
        Audit_append({ action: 'readyloop_demo_submission_created', jobId: id, meta: { data_mode: 'DEMO', stored: true } }, actor || 'system');
      } catch (auditErr) {
        // Demo/test Sheet persistence should not fail only because the main
        // production audit sheet is not configured in a sandbox.
      }
    } else {
      reason = 'READYLOOP_DEMO_SHEET_ID is not configured.';
    }
  } else {
    reason = 'READYLOOP_DEMO_SUBMISSIONS_ENABLED is not true; returned demo receipt only.';
  }

  return {
    id: id,
    state: 'submitted',
    status: 'submitted',
    demo: true,
    data_mode: 'DEMO',
    dataMode: 'DEMO',
    stored: stored,
    storage_reason: reason,
    email_preview_status: job.email_preview_status,
    sheet_tab: stored ? (getConfig_('READYLOOP_DEMO_SUBMISSIONS_TAB', 'ReadyLoopDemoSubmissions')) : null
  };
}
