/**
 * DT Learning Studio — Apps Script entrypoint.
 *
 * doGet       → serves Index.html (the whole SPA)
 * include()   → <?!= include('name') ?> templating helper
 * actorEmail_ → resolves the current user for audit + role lookup
 *
 * Client ↔ server functions exposed via google.script.run
 * live in the *.gs files: Jobs / Files / Mail / Audit / AI / Auth.
 * Version note: final product hardening keeps PUBLIC_DEMO safe by default.
 */

function doGet(e) {
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.actor = actorEmail_();
  var propDemoMode = String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true';
  var readyLoopMode = ReadyLoop_mode_();
  // Anonymous visitors (no Google login) are automatically treated as competition demo viewers
  // so the role switcher is always visible and no provisioning is required.
  tpl.demoMode = propDemoMode || readyLoopMode === 'PUBLIC_DEMO' || tpl.actor === 'anonymous@public';
  tpl.readyLoopMode = tpl.demoMode ? 'PUBLIC_DEMO' : readyLoopMode;
  // In demo mode skip the sheet entirely — use technician so all UI panels are visible.
  tpl.role = tpl.demoMode ? 'technician' : Auth_resolveRole(tpl.actor);
  return tpl.evaluate()
    .setTitle('DT Learning Studio')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function actorEmail_() {
  try {
    var u = Session.getActiveUser().getEmail();
    if (u) return u;
  } catch (err) {}
  // IMPORTANT: Do NOT fall back to Session.getEffectiveUser().
  // In a web app deployed "execute as: me", getEffectiveUser() returns the script
  // OWNER — not the visiting user. This would grant owner-level identity (and
  // therefore admin role) to every anonymous public visitor.
  // Return a fixed anonymous sentinel instead.
  return 'anonymous@public';
}

/** True when DEMO_MODE script property is set to 'true'. */
function isDemoMode_() {
  return String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true' || ReadyLoop_mode_() === 'PUBLIC_DEMO';
}

function getConfig_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return (v === null || v === undefined || v === '') ? fallback : v;
}

function ReadyLoop_mode_() {
  var mode = String(getConfig_('READYLOOP_MODE', '')).toUpperCase();
  if (mode === 'PUBLIC_DEMO' || mode === 'DEMO_SHEET' || mode === 'SCHOOL_INTERNAL') return mode;
  return String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true' ? 'PUBLIC_DEMO' : 'SCHOOL_INTERNAL';
}

function ReadyLoop_emailEnabled_() {
  return ReadyLoop_mode_() === 'SCHOOL_INTERNAL' &&
    String(getConfig_('READYLOOP_EMAIL_ENABLED', 'false')).toLowerCase() === 'true';
}

function ReadyLoop_configHealth_(actor) {
  var mode = ReadyLoop_mode_();
  var anon = !actor || actor === 'anonymous@public';
  var sheetId = getConfig_('READYLOOP_SHEET_ID', getConfig_('SHEET_ID_JOBS', ''));
  var driveFolderId = getConfig_('READYLOOP_DRIVE_FOLDER_ID', getConfig_('DRIVE_FOLDER_ID', ''));
  var emailEnabled = ReadyLoop_emailEnabled_();
  var demoSheetEnabled = String(getConfig_('READYLOOP_DEMO_SUBMISSIONS_ENABLED', 'false')).toLowerCase() === 'true';
  var demoSheetId = getConfig_('READYLOOP_DEMO_SHEET_ID', '');
  var health = {
    mode: anon ? 'PUBLIC_DEMO' : mode,
    publicDemo: anon || mode === 'PUBLIC_DEMO',
    schoolInternal: !anon && mode === 'SCHOOL_INTERNAL',
    sheet: {
      configured: !!sheetId,
      property: sheetId ? 'configured' : 'missing',
      sheetName: getConfig_('READYLOOP_SUBMISSIONS_SHEET_NAME', SHEET_NAMES.JOBS),
      auditSheetName: getConfig_('READYLOOP_AUDIT_SHEET_NAME', SHEET_NAMES.AUDIT),
    },
    drive: {
      configured: !!driveFolderId,
      mode: driveFolderId ? 'MANAGED_DRIVE_FOLDER' : 'REFERENCE_ONLY',
    },
    email: {
      enabled: emailEnabled,
      mode: emailEnabled ? 'SEND_ENABLED' : 'PREVIEW_ONLY',
      testRecipient: getConfig_('READYLOOP_TEST_EMAIL_RECIPIENT', ''),
    },
    demoSheet: {
      enabled: demoSheetEnabled,
      configured: !!demoSheetId,
      tab: getConfig_('READYLOOP_DEMO_SUBMISSIONS_TAB', 'ReadyLoopDemoSubmissions'),
    },
    boundaries: {
      publicDemoWritesProduction: false,
      publicDemoSendsEmail: false,
      aiMakesFinalDecisions: false,
    },
  };
  health.ready = health.publicDemo || (health.schoolInternal && health.sheet.configured && health.drive.configured);
  return health;
}

function ReadyLoop_maskEmail_(email) {
  var value = String(email || '');
  if (!value || value === 'anonymous@public') return 'anonymous@public';
  var parts = value.split('@');
  if (parts.length !== 2) return 'masked-user';
  var local = parts[0];
  return local.slice(0, 1) + '•••••@' + parts[1];
}

function ReadyLoop_status_(ok, missingLabel, permissionLabel) {
  if (ok === true) return 'Ready';
  if (ok === 'permission') return permissionLabel || 'Permission issue';
  if (ok === 'preview') return 'Preview only';
  if (ok === 'disabled') return 'Disabled';
  if (ok === 'uat') return 'Needs UAT';
  return missingLabel || 'Missing config';
}

function ReadyLoop_sheetPreflight_(ss, name, expectedCols) {
  var out = {
    name: name,
    status: 'Missing config',
    exists: false,
    expectedHeadersPresent: false,
    missingHeaders: [],
    extraHeaders: [],
    duplicateHeaders: [],
    headerRowBlank: false,
    rowCount: 0,
    error: '',
  };
  if (!ss) return out;
  try {
    var sh = ss.getSheetByName(name);
    if (!sh) return out;
    var lastCol = sh.getLastColumn();
    var headers = lastCol > 0
      ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
      : [];
    var cleaned = headers.map(function (h) { return String(h || '').trim(); });
    var nonBlankHeaders = cleaned.filter(function (h) { return !!h; });
    var missing = expectedCols.filter(function (col) { return headers.indexOf(col) < 0; });
    var extras = nonBlankHeaders.filter(function (col) { return expectedCols.indexOf(col) < 0; });
    var seen = {};
    var duplicates = [];
    cleaned.forEach(function (col) {
      if (!col) return;
      seen[col] = (seen[col] || 0) + 1;
      if (seen[col] === 2) duplicates.push(col);
    });
    out.exists = true;
    out.expectedHeadersPresent = missing.length === 0;
    out.missingHeaders = missing;
    out.extraHeaders = extras;
    out.duplicateHeaders = duplicates;
    out.headerRowBlank = nonBlankHeaders.length === 0;
    out.rowCount = Math.max(sh.getLastRow() - 1, 0);
    out.status = (missing.length === 0 && duplicates.length === 0 && nonBlankHeaders.length > 0)
      ? 'Ready'
      : 'Missing config';
  } catch (err) {
    out.status = 'Permission issue';
    out.error = String(err);
  }
  return out;
}

function ReadyLoop_rolePreflight_(ss, actor) {
  var out = {
    status: 'Missing config',
    provisioningStatus: 'MISSING_USERS_SHEET',
    admins: 0,
    teachers: 0,
    technicians: 0,
    students: 0,
    activeRows: 0,
    inactiveRows: 0,
    studentsWithoutYear: 0,
    studentsWithoutClass: 0,
    activeFlagRespected: true,
    currentUserRoleResolved: false,
    currentUserRole: '',
    duplicateRoleRows: [],
    duplicateUserEmails: [],
    missingRoles: [],
    error: '',
  };
  if (!ss) return out;
  try {
    var sh = ss.getSheetByName(SHEET_NAMES.USERS);
    if (!sh) return out;
    var lastRow = sh.getLastRow();
    var userHeaders = ReadyLoop_sheetPreflight_(ss, SHEET_NAMES.USERS, USER_COLS);
    if (userHeaders.status !== 'Ready') {
      out.status = userHeaders.status;
      out.provisioningStatus = userHeaders.status === 'Permission issue' ? 'PERMISSION_UNKNOWN' : 'MISSING_USERS_SHEET';
      out.missingHeaders = userHeaders.missingHeaders || [];
      out.duplicateHeaders = userHeaders.duplicateHeaders || [];
      return out;
    }
    if (lastRow < 2) return out;
    var rows = sh.getRange(2, 1, lastRow - 1, USER_COLS.length).getValues();
    var seenEmails = {};
    rows.forEach(function (row) {
      var u = {};
      USER_COLS.forEach(function (col, idx) { u[col] = row[idx]; });
      var active = String(u.active).toLowerCase() !== 'false';
      if (!active) {
        out.inactiveRows += 1;
        return;
      }
      out.activeRows += 1;
      var emailKey = String(u.email || '').trim().toLowerCase();
      if (emailKey) {
        seenEmails[emailKey] = (seenEmails[emailKey] || 0) + 1;
        if (seenEmails[emailKey] === 2) out.duplicateUserEmails.push(ReadyLoop_maskEmail_(emailKey));
      }
      if (u.role === 'admin') out.admins += 1;
      if (u.role === 'teacher') out.teachers += 1;
      if (u.role === 'technician') out.technicians += 1;
      if (u.role === 'student') {
        out.students += 1;
        if (!u.year || !String(u.year).trim()) out.studentsWithoutYear += 1;
        if (!u['class'] || !String(u['class']).trim()) out.studentsWithoutClass += 1;
      }
    });
    if (actor && actor !== 'anonymous@public') {
      var user = Auth_findUser_(actor);
      out.currentUserRoleResolved = !!user && String(user.active).toLowerCase() !== 'false';
      out.currentUserRole = out.currentUserRoleResolved ? (user.role || '') : '';
    }
    if (!out.admins) out.missingRoles.push('admin');
    if (!out.teachers) out.missingRoles.push('teacher');
    if (!out.technicians) out.missingRoles.push('technician');
    if (!out.students) out.missingRoles.push('student');
    out.duplicateRoleRows = out.duplicateUserEmails.slice();
    out.status = out.missingRoles.length === 0 && out.duplicateUserEmails.length === 0 ? 'Ready' : 'Missing config';
    out.provisioningStatus = out.missingRoles.length === 0
      ? (out.duplicateUserEmails.length ? 'MISSING_ROLE' : 'READY')
      : 'MISSING_ROLE';
  } catch (err) {
    out.status = 'Permission issue';
    out.provisioningStatus = 'PERMISSION_UNKNOWN';
    out.error = String(err);
  }
  return out;
}

function ReadyLoop_drivePreflight_(publicDemo, driveFolderId) {
  var out = {
    configured: !!driveFolderId,
    mode: driveFolderId ? 'MANAGED_DRIVE_FOLDER' : 'REFERENCE_ONLY',
    reachable: false,
    canCreateFiles: 'not_tested',
    publicDemoUploadBlocked: !!publicDemo,
    linkParserAvailable: true,
    status: driveFolderId ? 'Missing config' : 'Preview only',
    error: '',
  };
  if (!driveFolderId) return out;
  if (publicDemo) {
    out.status = 'Preview only';
    return out;
  }
  try {
    var folder = DriveApp.getFolderById(driveFolderId);
    out.reachable = true;
    out.folderName = folder.getName ? folder.getName() : '';
    out.canCreateFiles = 'not_tested';
    out.status = 'Ready';
  } catch (err) {
    out.status = 'Permission issue';
    out.error = String(err);
  }
  return out;
}

function ReadyLoop_preflightStatus_(actor) {
  var mode = ReadyLoop_mode_();
  var actorValue = actor || 'anonymous@public';
  var publicDemo = actorValue === 'anonymous@public' || mode === 'PUBLIC_DEMO' || isDemoMode_();
  var sheetId = getConfig_('READYLOOP_SHEET_ID', getConfig_('SHEET_ID_JOBS', ''));
  var driveFolderId = getConfig_('READYLOOP_DRIVE_FOLDER_ID', getConfig_('DRIVE_FOLDER_ID', ''));
  var emailEnabled = ReadyLoop_emailEnabled_();
  var testRecipient = getConfig_('READYLOOP_TEST_EMAIL_RECIPIENT', '');
  var warnings = [];
  var dangerous = [];
  var ss = null;
  var sheetOpenError = '';

  if (sheetId && !publicDemo) {
    try {
      ss = SpreadsheetApp.openById(sheetId);
    } catch (err) {
      sheetOpenError = String(err);
      warnings.push('Cannot open configured Sheet. Check ID and Apps Script permissions.');
    }
  }

  var submissionsSheetName = ReadyLoop_sheetName_(SHEET_NAMES.JOBS);
  var auditSheetName = ReadyLoop_sheetName_(SHEET_NAMES.AUDIT);
  var submissions = publicDemo
    ? { name: submissionsSheetName, status: 'Preview only', exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: 0, error: '' }
    : ReadyLoop_sheetPreflight_(ss, submissionsSheetName, JOB_COLS);
  var audit = publicDemo
    ? { name: auditSheetName, status: 'Preview only', exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: 0, error: '' }
    : ReadyLoop_sheetPreflight_(ss, auditSheetName, AUDIT_COLS);
  var users = publicDemo
    ? { name: SHEET_NAMES.USERS, status: 'Preview only', exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: 0, error: '' }
    : ReadyLoop_sheetPreflight_(ss, SHEET_NAMES.USERS, USER_COLS);
  var roles = publicDemo
    ? { status: 'Preview only', provisioningStatus: 'PUBLIC_DEMO_MASKED', admins: 0, teachers: 0, technicians: 0, students: 0, studentsWithoutYear: 0, studentsWithoutClass: 0, error: '' }
    : ReadyLoop_rolePreflight_(ss, actorValue);
  var drive = ReadyLoop_drivePreflight_(publicDemo, driveFolderId);

  if (!sheetId && !publicDemo) warnings.push('READYLOOP_SHEET_ID or SHEET_ID_JOBS is missing.');
  if (!driveFolderId && !publicDemo) warnings.push('READYLOOP_DRIVE_FOLDER_ID or DRIVE_FOLDER_ID is missing; Drive evidence will be reference-only.');
  if (mode === 'SCHOOL_INTERNAL' && String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true') {
    dangerous.push('DEMO_MODE=true while READYLOOP_MODE=SCHOOL_INTERNAL. Disable demo mode before staff pilot.');
  }
  if (publicDemo && emailEnabled) dangerous.push('Email enabled while public demo is active. This should never happen.');
  if (emailEnabled && !testRecipient) warnings.push('READYLOOP_EMAIL_ENABLED=true without READYLOOP_TEST_EMAIL_RECIPIENT; verify email policy before staff pilot.');
  if (roles.status !== 'Ready' && !publicDemo) warnings.push('Role provisioning is incomplete for staff pilot.');
  if (submissions.status !== 'Ready' && !publicDemo) warnings.push('Submissions sheet is not ready.');
  if (audit.status !== 'Ready' && !publicDemo) warnings.push('Audit sheet is not ready.');
  if (users.status !== 'Ready' && !publicDemo) warnings.push('Users sheet is not ready.');
  if (drive.status !== 'Ready' && !publicDemo) warnings.push('Drive evidence folder is not fully ready.');

  var readyForStaffPilot = !publicDemo &&
    mode === 'SCHOOL_INTERNAL' &&
    submissions.status === 'Ready' &&
    audit.status === 'Ready' &&
    users.status === 'Ready' &&
    drive.status === 'Ready' &&
    roles.status === 'Ready' &&
    dangerous.length === 0;

  return {
    timestamp: new Date().toISOString(),
    activeMode: publicDemo ? 'PUBLIC_DEMO' : mode,
    requestedMode: mode,
    currentUser: {
      emailMasked: ReadyLoop_maskEmail_(actorValue),
      domain: actorValue.indexOf('@') >= 0 ? actorValue.split('@')[1] : '',
      role: actorValue === 'anonymous@public' ? 'public' : Auth_resolveRole(actorValue),
    },
    sheet: {
      idConfigured: !!sheetId,
      status: sheetId ? (sheetOpenError ? 'Permission issue' : (publicDemo ? 'Preview only' : 'Ready')) : 'Missing config',
      submissionsSheet: submissions,
      auditSheet: audit,
      usersSheet: users,
      error: sheetOpenError,
    },
    drive: drive,
    gmail: {
      mode: emailEnabled ? 'SEND_ENABLED' : 'PREVIEW_ONLY',
      status: emailEnabled ? 'Ready' : 'Preview only',
      emailEnabled: emailEnabled,
      testRecipientConfigured: !!testRecipient,
      publicDemoSendBlocked: publicDemo,
    },
    roles: roles,
    appsScript: {
      permissionErrors: [sheetOpenError, submissions.error, audit.error, users.error, roles.error, drive.error].filter(Boolean),
    },
    publicDemoProtection: {
      enabled: publicDemo,
      productionWritesBlocked: true,
      driveUploadBlocked: publicDemo,
      realEmailBlocked: publicDemo || !emailEnabled,
      privateDataMasked: true,
    },
    uatChecklist: [
      { item: 'Approved school Sheet configured', status: sheetId && submissions.status === 'Ready' ? 'Ready' : (publicDemo ? 'Preview only' : 'Missing config') },
      { item: 'Audit sheet configured', status: audit.status },
      { item: 'Approved Drive evidence folder reachable', status: drive.status },
      { item: 'Admin, teacher, technician, and student roles provisioned', status: roles.status },
      { item: 'Email policy reviewed', status: emailEnabled ? (testRecipient ? 'Needs UAT' : 'Needs UAT') : 'Preview only' },
      { item: 'Staff UAT completed', status: 'Needs UAT' },
      { item: 'Data-retention and access review completed', status: 'Needs UAT' },
    ],
    dangerousConfigWarnings: dangerous,
    warnings: warnings,
    readyForStaffPilot: readyForStaffPilot,
    verdict: readyForStaffPilot ? 'READY_FOR_STAFF_PILOT' : (publicDemo ? 'PUBLIC_DEMO_SAFE' : 'NOT_READY_FOR_STAFF_PILOT'),
  };
}

// ── Exposed to client via google.script.run ──
// Thin shims that delegate to the domain-specific .gs files.
// Every one is allow-listed; anything not in this file cannot be called.

// ── Job read shims — role-scoped on the server ──────────────────────────────
function listJobs()  { return Jobs_list(actorEmail_()); }
function getJob(id)  { return Jobs_get(id, actorEmail_()); }

// ── Job write shims — blocked in demo mode + role-gated inside Jobs.gs ──────
function createJob(payload) {
  var mode = ReadyLoop_mode_();
  if (isDemoMode_()) return { id: 'J-DEMO', state: 'submitted', demo: true };
  if (mode === 'DEMO_SHEET') return ReadyLoop_createDemoSubmission(payload, actorEmail_());
  if (mode !== 'SCHOOL_INTERNAL') throw new Error('ReadyLoop submissions only write to Sheets in SCHOOL_INTERNAL mode.');
  return Jobs_create(payload, actorEmail_());
}
function createSubmission(payload) {
  return createJob(payload);
}
function createReadyLoopDemoSubmission(payload) {
  return ReadyLoop_createDemoSubmission(payload, actorEmail_());
}
function getSubmissions(filters) {
  return listJobs();
}
function getSubmissionById(id) {
  return getJob(id);
}
function updateJobState(id, to, reason) {
  if (isDemoMode_()) {
    if (to === 'needs_fix') {
      throw new Error('Validation: demo send-back must use updateSubmissionStatus with issue codes and a technician note.');
    }
    if (to === 'rejected' && !String(reason || '').trim()) {
      throw new Error('Validation: rejection requires a technician reason.');
    }
    return { id: id, state: to, demo: true };
  }
  if (ReadyLoop_mode_() !== 'SCHOOL_INTERNAL') {
    throw new Error('ReadyLoop status updates require SCHOOL_INTERNAL mode.');
  }
  return Jobs_updateState(id, to, reason, actorEmail_());
}
function updateSubmissionStatus(id, status, notes, issueCodes) {
  var actor = actorEmail_();
  if (isDemoMode_()) {
    if (status === 'needs_fix') {
      if (!issueCodes || !issueCodes.length) throw new Error('Validation: send-back requires at least one issue code.');
      if (!String(notes || '').trim()) throw new Error('Validation: send-back requires a technician note.');
    }
    if (status === 'rejected' && !String(notes || '').trim()) {
      throw new Error('Validation: rejection requires a technician reason.');
    }
    return { id: id, state: status, demo: true };
  }
  if (ReadyLoop_mode_() !== 'SCHOOL_INTERNAL') {
    throw new Error('ReadyLoop status updates require SCHOOL_INTERNAL mode.');
  }
  if (issueCodes && issueCodes.length) Jobs_setIssues(id, issueCodes, actor);
  if (notes) Jobs_setNote(id, notes, actor);
  return Jobs_updateState(id, status, notes || '', actor);
}
function setIssues(id, issues) {
  if (isDemoMode_()) return { id: id, issues: issues, demo: true };
  return Jobs_setIssues(id, issues, actorEmail_());
}
function setNote(id, note) {
  if (isDemoMode_()) return { id: id, note: note, demo: true };
  return Jobs_setNote(id, note, actorEmail_());
}
function setIssuePins(id, issuePins) {
  if (isDemoMode_()) return { id: id, issuePins: issuePins, demo: true };
  return Jobs_setIssuePins(id, issuePins, actorEmail_());
}
function setStudentReflection(id, reflection) {
  if (isDemoMode_()) return { id: id, studentReflection: reflection, demo: true };
  return Jobs_setStudentReflection(id, reflection, actorEmail_());
}
function uploadFile(base64, name) {
  if (isDemoMode_()) return { driveId: 'demo-id', name: name, demo: true };
  return Files_upload(base64, name, actorEmail_());
}

// ── Audit shims ──────────────────────────────────────────────────────────────
function listAudit() { return Audit_read(200, actorEmail_()); }
function appendAudit(record) {
  // Accept client-side AI call logs, but only from authenticated users.
  // Silently drop writes from anonymous/public sessions.
  var actor = actorEmail_();
  if (actor === 'anonymous@public') return null;
  return Audit_append(record, actor);
}
function appendAuditEvent(record) { return appendAudit(record); }
function getSystemConfigHealth() { return ReadyLoop_configHealth_(actorEmail_()); }
function getReadyLoopPreflightStatus() { return ReadyLoop_preflightStatus_(actorEmail_()); }

// ── ReadyLoop staff-pilot setup diagnostics ───────────────────────────────
// These functions are intentionally guarded. PUBLIC_DEMO can run read-only
// diagnostics, but cannot seed, clear, or touch production/staff records.

function ReadyLoop_pilotBaseResult_(action, actor) {
  var preflight = ReadyLoop_preflightStatus_(actor || actorEmail_());
  return {
    ok: false,
    action: action,
    dryRun: false,
    mode: preflight.activeMode || 'PUBLIC_DEMO',
    wouldWrite: [],
    wouldCreate: [],
    wouldDelete: [],
    wouldUpdate: [],
    actions: [],
    warnings: [],
    errors: [],
    nextSteps: [],
    preflight: preflight,
  };
}

function ReadyLoop_pilotOptions_(options) {
  options = options || {};
  return {
    dryRun: options === true || options.dryRun === true,
    sampleOnlyOverride: options.sampleOnlyOverride === true,
  };
}

function ReadyLoop_rehearsalOptions_(options) {
  options = options || {};
  return {
    dryRun: options.dryRun !== false,
    mode: options.mode || '',
    includeSeed: options.includeSeed !== false,
    includeClear: options.includeClear === true,
    includeDriveCheck: options.includeDriveCheck !== false,
    includeAuditCheck: options.includeAuditCheck !== false,
  };
}

function ReadyLoop_markDryRun_(result, options) {
  result.dryRun = !!(options && options.dryRun);
  if (result.dryRun) {
    result.actions.push('Dry-run only: no Sheet rows, Drive files, Gmail messages, or Audit rows were changed.');
  }
  return result;
}

function ReadyLoop_pilotSampleId_() {
  return 'RL-PILOT-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss');
}

function ReadyLoop_canWritePilotSamples_(preflight) {
  return preflight &&
    preflight.activeMode === 'SCHOOL_INTERNAL' &&
    preflight.readyForStaffPilot === true &&
    (!preflight.dangerousConfigWarnings || preflight.dangerousConfigWarnings.length === 0);
}

function ReadyLoop_demoSheetReady_() {
  return ReadyLoop_mode_() === 'DEMO_SHEET' &&
    ReadyLoop_demoSubmissionEnabled_() &&
    !!getConfig_('READYLOOP_DEMO_SHEET_ID', '');
}

function ReadyLoop_countPilotSamples_(sh, idCol) {
  if (!sh) return 0;
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return 0;
  var values = sh.getRange(2, idCol || 1, lastRow - 1, 1).getValues();
  var count = 0;
  values.forEach(function (row) {
    if (/^RL-PILOT-/.test(String(row[0] || ''))) count += 1;
  });
  return count;
}

function ReadyLoop_findPilotRowIds_(sh, idCol) {
  if (!sh) return [];
  var ids = [];
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return ids;
  for (var row = 2; row <= lastRow; row++) {
    var id = String(sh.getRange(row, idCol || 1).getValue() || '');
    if (/^RL-PILOT-/.test(id)) ids.push(id);
  }
  return ids;
}

function ReadyLoop_clearPilotRows_(sh, idCol) {
  var ids = ReadyLoop_findPilotRowIds_(sh, idCol);
  var removed = 0;
  var lastRow = sh.getLastRow();
  for (var row = lastRow; row >= 2; row--) {
    var id = String(sh.getRange(row, idCol || 1).getValue() || '');
    if (/^RL-PILOT-/.test(id)) {
      sh.deleteRow(row);
      removed += 1;
    }
  }
  return { removed: removed, ids: ids };
}

function ReadyLoop_samplePilotJob_(id, state) {
  var now = new Date().toISOString();
  return {
    id: id,
    student_email: 'pilot.student@sample.readyloop',
    student_name: 'Pilot Sample Student',
    year: 'Y9',
    'class': '9D-DT',
    title: '[PILOT SAMPLE] Laser-cut tolerance card',
    pathway: 'dt',
    machine: 'laser_epilog',
    material: '3 mm plywood',
    file_drive_id: 'pilot-drive-reference-only',
    thumbnail_drive_id: '',
    submitted_at: now,
    state: state || 'submitted',
    reviewer_email: '',
    issues: state === 'needs_fix' ? ['LC_OPEN_PATHS'] : [],
    note: state === 'needs_fix' ? 'Pilot sample: close the open outline path, then resubmit with one reflection note.' : '',
    queue_pos: '',
    progress: '',
    due_back: '',
    updated_at: now,
    brief: 'Sample pilot submission for staff UAT. This row must not contain real student work.',
    teacher_email: '',
    file_url: 'https://drive.google.com/file/d/pilot-drive-reference-only/view',
    issuePins: [],
    studentReflection: null,
  };
}

function getReadyLoopPilotDiagnostics() {
  var actor = actorEmail_();
  var result = ReadyLoop_pilotBaseResult_('diagnostics', actor);
  var preflight = result.preflight;
  var sampleCount = 0;
  var demoSheetReady = ReadyLoop_demoSheetReady_();

  if (demoSheetReady) {
    try {
      sampleCount = ReadyLoop_countPilotSamples_(ReadyLoop_demoSubmissionSheet_(), 1);
    } catch (err) {
      result.warnings.push('Demo/test sample sheet could not be inspected: ' + String(err));
    }
  } else if (ReadyLoop_canWritePilotSamples_(preflight)) {
    try {
      var sh = getSheet_(SHEET_NAMES.JOBS);
      ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
      sampleCount = ReadyLoop_countPilotSamples_(sh, 1);
    } catch (err2) {
      result.warnings.push('School-internal sample rows could not be inspected: ' + String(err2));
    }
  }

  result.ok = true;
  result.actions.push('Read preflight status');
  result.actions.push('Checked pilot sample-data marker RL-PILOT-*');
  result.sampleData = {
    marker: 'RL-PILOT-*',
    count: sampleCount,
    status: preflight.activeMode === 'PUBLIC_DEMO'
      ? 'PUBLIC_DEMO_SESSION_ONLY'
      : (sampleCount > 0 ? 'SAMPLE_DATA_PRESENT' : 'NO_SAMPLE_DATA_FOUND'),
    canSeed: demoSheetReady || ReadyLoop_canWritePilotSamples_(preflight),
    canClear: demoSheetReady || ReadyLoop_canWritePilotSamples_(preflight),
  };
  result.schemaDiagnostics = {
    submissions: preflight.sheet && preflight.sheet.submissionsSheet,
    audit: preflight.sheet && preflight.sheet.auditSheet,
    users: preflight.sheet && preflight.sheet.usersSheet,
  };
  result.driveDiagnostics = {
    status: preflight.drive && preflight.drive.status,
    mode: preflight.drive && preflight.drive.mode,
    referenceOnly: !preflight.drive || preflight.drive.mode === 'REFERENCE_ONLY',
    publicDemoUploadBlocked: preflight.publicDemoProtection && preflight.publicDemoProtection.driveUploadBlocked,
    parserTest: testReadyLoopDriveReference('https://drive.google.com/file/d/1ReadyLoopPilotReferenceOnly/view'),
  };
  result.gmailDiagnostics = {
    mode: preflight.gmail && preflight.gmail.mode,
    status: preflight.gmail && preflight.gmail.status,
    testRecipientConfigured: preflight.gmail && preflight.gmail.testRecipientConfigured,
    publicDemoSendBlocked: preflight.gmail && preflight.gmail.publicDemoSendBlocked,
    previewSubject: 'ReadyLoop pilot receipt preview',
  };
  result.nextSteps = preflight.readyForStaffPilot
    ? ['Run staff UAT with sample users and RL-PILOT rows before real students use the system.']
    : ['Resolve preflight warnings, confirm roles, then rerun diagnostics before seeding pilot sample data.'];
  return result;
}

function setupReadyLoopSchoolInternalPilot(options) {
  var actor = actorEmail_();
  var opts = ReadyLoop_pilotOptions_(options);
  var result = ReadyLoop_pilotBaseResult_('setup_school_internal_pilot', actor);
  ReadyLoop_markDryRun_(result, opts);
  if (result.mode === 'PUBLIC_DEMO') {
    result.warnings.push('PUBLIC_DEMO is read-only for pilot setup. No Sheet, Drive, or Gmail changes were made.');
    if (opts.dryRun) {
      result.wouldWrite = [];
      result.wouldCreate = [];
      result.wouldUpdate = [];
    }
    result.nextSteps.push('Configure SCHOOL_INTERNAL in Apps Script properties and rerun preflight from an admin account.');
    return result;
  }
  Auth_requireRole_(actor, 'admin');
  if (!ReadyLoop_canWritePilotSamples_(result.preflight)) {
    result.errors.push('Staff pilot setup is blocked until preflight is ready and dangerous warnings are cleared.');
    result.nextSteps.push('Fix Sheet, Drive, Gmail, role, and audit warnings, then run setup again.');
    return result;
  }
  try {
    result.wouldUpdate.push('Verify Jobs, Audit, and Users sheets/header rows');
    result.wouldWrite.push('Append readyloop_pilot_setup_checked audit event');
    if (opts.dryRun) {
      result.ok = true;
      result.nextSteps.push('Dry-run passed. Run real setup only after staff approve the configuration.');
      return result;
    }
    ensureSheets_();
    Audit_append({ action: 'readyloop_pilot_setup_checked', meta: { mode: result.mode, readyForStaffPilot: true } }, actor);
    result.ok = true;
    result.actions.push('Verified Sheets and headers');
    result.actions.push('Wrote pilot setup audit event');
    result.nextSteps.push('Seed RL-PILOT sample submissions, then run the staff UAT checklist.');
  } catch (err) {
    result.errors.push(String(err));
  }
  return result;
}

function seedReadyLoopPilotSampleData(options) {
  var actor = actorEmail_();
  var opts = ReadyLoop_pilotOptions_(options);
  var result = ReadyLoop_pilotBaseResult_('seed_pilot_sample_data', actor);
  ReadyLoop_markDryRun_(result, opts);
  if (result.mode === 'PUBLIC_DEMO') {
    result.warnings.push('PUBLIC_DEMO cannot seed Sheet rows. Public visitors keep session-only demo records.');
    result.wouldCreate = [];
    result.wouldWrite = [];
    result.nextSteps.push('Use DEMO_SHEET or SCHOOL_INTERNAL with approved config for staff-pilot sample rows.');
    return result;
  }
  Auth_requireRole_(actor, 'admin');
  try {
    if (ReadyLoop_demoSheetReady_()) {
      var demoSh = ReadyLoop_demoSubmissionSheet_();
      var id = ReadyLoop_pilotSampleId_();
      result.wouldCreate.push(id);
      result.wouldWrite.push('Append one RL-PILOT sample row to the configured demo/test Sheet');
      if (opts.dryRun) {
        result.ok = true;
        result.sampleIds = [id];
        result.nextSteps.push('Dry-run passed. Real seed would create only this RL-PILOT sample row.');
        return result;
      }
      var row = {
        id: id,
        timestamp: new Date().toISOString(),
        data_mode: 'PILOT_SAMPLE',
        student_display: 'Pilot Sample Student',
        year: 'Y9',
        'class': '9D-DT',
        project_title: '[PILOT SAMPLE] Laser-cut tolerance card',
        machine: 'laser_epilog',
        material: '3 mm plywood',
        file_reference: 'https://drive.google.com/file/d/1ReadyLoopPilotReferenceOnly/view',
        file_url: 'https://drive.google.com/file/d/1ReadyLoopPilotReferenceOnly/view',
        design_intention: 'Sample pilot row for staff UAT only.',
        pre_submit_issue_codes: JSON.stringify(['LC_OPEN_PATHS']),
        ai_summary: 'Pilot sample used to test queue, send-back, revision, and reflection flow.',
        status: 'submitted',
        reviewer_notes: '',
        email_preview_status: 'Pilot preview only — no real email sent',
      };
      demoSh.appendRow(READYLOOP_DEMO_SUBMISSION_COLS.map(function (col) { return row[col] || ''; }));
      result.ok = true;
      result.actions.push('Seeded one RL-PILOT row in the configured demo/test sheet.');
      result.sampleIds = [id];
      result.nextSteps.push('Open Technician queue and verify the pilot sample review path.');
      return result;
    }
    if (!ReadyLoop_canWritePilotSamples_(result.preflight)) {
      result.errors.push('Sample seeding blocked: SCHOOL_INTERNAL is not fully ready for staff pilot.');
      result.nextSteps.push('Run preflight, fix missing config, and confirm UAT policy before seeding.');
      return result;
    }
    var sh = getSheet_(SHEET_NAMES.JOBS);
    ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
    var sampleId = ReadyLoop_pilotSampleId_();
    var sampleJob = ReadyLoop_samplePilotJob_(sampleId, 'submitted');
    result.wouldCreate.push(sampleId);
    result.wouldWrite.push('Append one RL-PILOT sample row to the school-internal submissions Sheet');
    result.wouldWrite.push('Append readyloop_pilot_sample_seeded audit event');
    if (opts.dryRun) {
      result.ok = true;
      result.sampleIds = [sampleId];
      result.nextSteps.push('Dry-run passed. Real seed would add one RL-PILOT sample row and one audit event.');
      return result;
    }
    sh.appendRow(jobToRow_(sampleJob));
    Audit_append({ action: 'readyloop_pilot_sample_seeded', jobId: sampleId, after: { state: sampleJob.state }, meta: { sample: true } }, actor);
    result.ok = true;
    result.actions.push('Seeded one RL-PILOT sample row in the configured school-internal submissions sheet.');
    result.actions.push('Wrote pilot seed audit event.');
    result.sampleIds = [sampleId];
    result.nextSteps.push('Run staff UAT with technician review, student revision, teacher monitoring, and admin audit checks.');
  } catch (err) {
    result.errors.push(String(err));
  }
  return result;
}

function clearReadyLoopPilotSampleData(options) {
  var actor = actorEmail_();
  var opts = ReadyLoop_pilotOptions_(options);
  var result = ReadyLoop_pilotBaseResult_('clear_pilot_sample_data', actor);
  ReadyLoop_markDryRun_(result, opts);
  if (result.mode === 'PUBLIC_DEMO') {
    result.warnings.push('PUBLIC_DEMO has no Sheet pilot rows to clear. Browser-session demo records clear when the session ends.');
    result.wouldDelete = [];
    result.nextSteps.push('Only RL-PILOT sample rows in configured demo/test or school-internal sheets can be cleared.');
    return result;
  }
  Auth_requireRole_(actor, 'admin');
  try {
    var cleared = { removed: 0, ids: [] };
    if (ReadyLoop_demoSheetReady_()) {
      var demoSheet = ReadyLoop_demoSubmissionSheet_();
      result.wouldDelete = ReadyLoop_findPilotRowIds_(demoSheet, 1);
      if (opts.dryRun) {
        result.ok = true;
        result.removed = 0;
        result.clearedIds = [];
        result.nextSteps.push('Dry-run passed. Real clear would delete only listed RL-PILOT sample rows.');
        return result;
      }
      cleared = ReadyLoop_clearPilotRows_(demoSheet, 1);
      result.actions.push('Cleared RL-PILOT rows from the configured demo/test sheet only.');
    } else if (ReadyLoop_canWritePilotSamples_(result.preflight)) {
      var sh = getSheet_(SHEET_NAMES.JOBS);
      ReadyLoop_requireSheetHeaders_(sh, JOB_COLS, 'submissions');
      result.wouldDelete = ReadyLoop_findPilotRowIds_(sh, 1);
      result.wouldWrite.push('Append readyloop_pilot_sample_data_cleared audit event');
      if (opts.dryRun) {
        result.ok = true;
        result.removed = 0;
        result.clearedIds = [];
        result.nextSteps.push('Dry-run passed. Real clear would delete only listed RL-PILOT sample rows and append audit.');
        return result;
      }
      cleared = ReadyLoop_clearPilotRows_(sh, 1);
      Audit_append({ action: 'readyloop_pilot_sample_data_cleared', meta: { removed: cleared.removed, ids: cleared.ids, marker: 'RL-PILOT-*' } }, actor);
      result.actions.push('Cleared RL-PILOT rows from the school-internal submissions sheet only.');
      result.actions.push('Wrote pilot clear audit event.');
    } else {
      result.errors.push('Clear blocked: not in DEMO_SHEET or ready SCHOOL_INTERNAL mode.');
      result.nextSteps.push('Fix preflight first; clear only rows whose ID starts RL-PILOT-.');
      return result;
    }
    result.ok = true;
    result.removed = cleared.removed;
    result.clearedIds = cleared.ids;
    result.nextSteps.push('Rerun diagnostics to confirm sample-data status.');
  } catch (err) {
    result.errors.push(String(err));
  }
  return result;
}

function verifyReadyLoopPilotAuditTrail() {
  var actor = actorEmail_();
  var result = ReadyLoop_pilotBaseResult_('verify_pilot_audit_trail', actor);
  var required = [
    'readyloop_pilot_setup_checked',
    'readyloop_pilot_sample_seeded',
    'state_change',
    'readyloop_pilot_sample_data_cleared',
  ];
  result.eventCounts = {};
  result.missingEvents = required.slice();
  result.unexpectedEvents = [];
  result.pilotStarted = false;
  result.auditAvailable = false;
  result.maskedActorStatus = 'public/demo masked';
  if (result.mode === 'PUBLIC_DEMO') {
    result.ok = true;
    result.auditAvailable = false;
    result.maskedActorStatus = 'PUBLIC_DEMO_MASKED';
    result.warnings.push('PUBLIC_DEMO has no production Audit sheet. Audit verification is preview-only and private actors remain masked.');
    result.nextSteps.push('Run audit verification from SCHOOL_INTERNAL after seeding RL-PILOT rows and testing technician actions.');
    return result;
  }
  Auth_requireRole_(actor, 'technician', 'admin');
  try {
    var sh = getSheet_(SHEET_NAMES.AUDIT);
    ReadyLoop_requireSheetHeaders_(sh, AUDIT_COLS, 'audit');
    result.auditAvailable = true;
    var lastRow = sh.getLastRow();
    if (lastRow < 2) {
      result.warnings.push('Audit sheet has headers but no events yet.');
    } else {
      var rows = sh.getRange(2, 1, lastRow - 1, AUDIT_COLS.length).getValues();
      rows.forEach(function (row) {
        var actorEmail = String(row[1] || '');
        var jobId = String(row[2] || '');
        var action = String(row[3] || '');
        if (!action) return;
        result.eventCounts[action] = (result.eventCounts[action] || 0) + 1;
        if ((/^readyloop_pilot/.test(action) || action === 'state_change') && jobId && !/^RL-PILOT-/.test(jobId)) {
          result.unexpectedEvents.push({ action: action, jobId: jobId });
        }
        if (actorEmail && actorEmail.indexOf('@') >= 0 && actorEmail !== ReadyLoop_maskEmail_(actorEmail)) {
          result.maskedActorStatus = 'masked in public UI; raw actor retained in staff Audit sheet';
        }
      });
    }
    result.pilotStarted = required.some(function (name) { return !!result.eventCounts[name]; });
    result.missingEvents = required.filter(function (name) { return !result.eventCounts[name]; });
    result.ok = result.missingEvents.length === 0 && result.unexpectedEvents.length === 0;
    result.actions.push('Verified Audit sheet headers');
    result.actions.push('Counted pilot setup, seed, status-change, and clear events');
    if (!result.pilotStarted) {
      result.warnings.push('No pilot audit events found yet.');
      result.nextSteps.push('Run dry-run rehearsal first, then seed RL-PILOT rows only after config is approved.');
    }
    if (result.unexpectedEvents.length) {
      result.warnings.push('Unexpected pilot-related audit entries reference non-RL-PILOT job IDs.');
      result.nextSteps.push('Review these audit rows before continuing UAT.');
    }
    if (result.missingEvents.length) {
      result.warnings.push('Some pilot events have not happened yet: ' + result.missingEvents.join(', '));
      result.nextSteps.push('Run the staff UAT sequence, then verify audit again.');
    } else {
      result.nextSteps.push('Audit trail contains setup, seed, status-change, and clear event types.');
    }
  } catch (err) {
    result.errors.push(String(err));
    result.nextSteps.push('Fix Audit sheet access/header issues, then rerun verification.');
  }
  return result;
}

function ReadyLoop_rehearsalVerdict_(report) {
  if (report.errors.length) {
    if (report.errors.join(' ').indexOf('Permission') >= 0) return 'BLOCKED_BY_PERMISSION';
    if (report.mode === 'PUBLIC_DEMO' && !report.dryRun) return 'BLOCKED_BY_SAFETY';
    return 'BLOCKED_BY_CONFIG';
  }
  if (report.mode === 'PUBLIC_DEMO') return 'PUBLIC_DEMO_SAFE';
  if (report.dryRun) return 'DRY_RUN_READY';
  if (report.preflight && report.preflight.readyForStaffPilot) return 'READY_FOR_STAFF_PILOT';
  return 'BLOCKED_BY_CONFIG';
}

function ReadyLoop_mergeRehearsalStep_(report, label, result) {
  result = result || {};
  report.steps.push({
    label: label,
    ok: !!result.ok,
    dryRun: !!result.dryRun,
    action: result.action || label,
    actions: result.actions || [],
    warnings: result.warnings || [],
    errors: result.errors || [],
  });
  Array.prototype.push.apply(report.wouldWrite, result.wouldWrite || []);
  Array.prototype.push.apply(report.wouldCreate, result.wouldCreate || result.sampleIds || []);
  Array.prototype.push.apply(report.wouldDelete, result.wouldDelete || []);
  Array.prototype.push.apply(report.seededIds, result.sampleIds || []);
  Array.prototype.push.apply(report.clearedIds, result.clearedIds || []);
  Array.prototype.push.apply(report.warnings, result.warnings || []);
  Array.prototype.push.apply(report.errors, result.errors || []);
  return report;
}

function runReadyLoopStaffPilotRehearsal(options) {
  var opts = ReadyLoop_rehearsalOptions_(options);
  var actor = actorEmail_();
  var preflight = ReadyLoop_preflightStatus_(actor);
  var report = {
    ok: false,
    action: 'staff_pilot_rehearsal',
    mode: preflight.activeMode || 'PUBLIC_DEMO',
    requestedMode: opts.mode || preflight.activeMode || 'PUBLIC_DEMO',
    dryRun: opts.dryRun,
    verdict: 'FAILED_REHEARSAL',
    steps: [],
    wouldWrite: [],
    wouldCreate: [],
    wouldDelete: [],
    seededIds: [],
    clearedIds: [],
    auditVerification: null,
    warnings: [],
    errors: [],
    nextSafeAction: '',
    preflight: preflight,
  };

  if (opts.mode && opts.mode !== report.mode) {
    report.warnings.push('Requested rehearsal mode ' + opts.mode + ' does not match active mode ' + report.mode + '. The runner does not change deployment mode.');
  }
  if (report.mode === 'PUBLIC_DEMO' && !opts.dryRun) {
    report.errors.push('Real rehearsal is blocked in PUBLIC_DEMO. Use dryRun:true or configure a separate DEMO_SHEET/SCHOOL_INTERNAL deployment.');
    report.verdict = 'BLOCKED_BY_SAFETY';
    report.nextSafeAction = 'Run dry-run rehearsal only, or configure approved sample resources.';
    return report;
  }

  try {
    ReadyLoop_mergeRehearsalStep_(report, 'preflight', {
      ok: true,
      action: 'preflight',
      actions: ['Read ReadyLoop preflight status'],
      warnings: preflight.warnings || [],
      errors: preflight.dangerousConfigWarnings || [],
    });

    var diagnostics = getReadyLoopPilotDiagnostics();
    ReadyLoop_mergeRehearsalStep_(report, 'diagnostics', diagnostics);

    var setup = setupReadyLoopSchoolInternalPilot({ dryRun: opts.dryRun });
    ReadyLoop_mergeRehearsalStep_(report, 'setup', setup);

    if (opts.includeSeed) {
      var seed = seedReadyLoopPilotSampleData({ dryRun: opts.dryRun });
      ReadyLoop_mergeRehearsalStep_(report, 'seed', seed);
    }

    if (opts.includeDriveCheck) {
      var drive = testReadyLoopManagedDriveFolder({ dryRun: opts.dryRun });
      ReadyLoop_mergeRehearsalStep_(report, 'drive-check', drive);
    }

    if (opts.includeAuditCheck) {
      report.auditVerification = verifyReadyLoopPilotAuditTrail();
      ReadyLoop_mergeRehearsalStep_(report, 'audit-verification', report.auditVerification);
    }

    if (opts.includeClear) {
      var clear = clearReadyLoopPilotSampleData({ dryRun: opts.dryRun });
      ReadyLoop_mergeRehearsalStep_(report, 'clear', clear);
    }

    report.verdict = ReadyLoop_rehearsalVerdict_(report);
    report.ok = report.verdict === 'PUBLIC_DEMO_SAFE' || report.verdict === 'DRY_RUN_READY' || report.verdict === 'READY_FOR_STAFF_PILOT';
    if (report.verdict === 'PUBLIC_DEMO_SAFE') {
      report.nextSafeAction = 'Keep public demo safe. Configure DEMO_SHEET or SCHOOL_INTERNAL before real staff-pilot writes.';
    } else if (report.verdict === 'DRY_RUN_READY') {
      report.nextSafeAction = 'Review planned writes/deletes, then run real sample actions only in approved staff-pilot config.';
    } else if (report.verdict === 'READY_FOR_STAFF_PILOT') {
      report.nextSafeAction = 'Run sample-user UAT with RL-PILOT rows, then verify audit and clear samples.';
    } else {
      report.nextSafeAction = 'Resolve config, permission, or safety blockers and rerun dry-run rehearsal.';
    }
  } catch (err) {
    report.errors.push(String(err));
    report.verdict = /Permission|Forbidden/i.test(String(err)) ? 'BLOCKED_BY_PERMISSION' : 'FAILED_REHEARSAL';
    report.nextSafeAction = 'Fix the reported error and rerun dry-run rehearsal before any real action.';
  }
  return report;
}

function ReadyLoop_staffPilotSetupSteps_() {
  return [
    'Use a separate school-internal or approved demo/test deployment; do not enable SCHOOL_INTERNAL on the public demo URL.',
    'Set READYLOOP_MODE only after school approval: PUBLIC_DEMO for public visitors, DEMO_SHEET for sample Sheet testing, SCHOOL_INTERNAL for controlled internal UAT.',
    'Configure READYLOOP_SHEET_ID, READYLOOP_SUBMISSIONS_SHEET_NAME, and READYLOOP_AUDIT_SHEET_NAME against approved resources.',
    'Verify Submissions, Audit, and Users sheet headers before any write action.',
    'Configure READYLOOP_DRIVE_FOLDER_ID only for an approved school Drive folder, or keep Drive evidence as reference-only links.',
    'Keep READYLOOP_EMAIL_ENABLED=false until email policy, test recipient, and staff UAT are approved.',
    'Provision sample admin, teacher, technician, and student users before staff pilot.',
    'Run dry-run rehearsal, seed only RL-PILOT-* sample rows, verify audit, then clear only listed RL-PILOT-* rows.',
  ];
}

function ReadyLoop_staffPilotForbiddenActions_() {
  return [
    'Do not use live student data during staff pilot.',
    'Do not write PUBLIC_DEMO submissions into production Sheets.',
    'Do not upload real Drive files from PUBLIC_DEMO.',
    'Do not send real Gmail from PUBLIC_DEMO.',
    'Do not clear rows unless every target ID starts with RL-PILOT-.',
    'Do not enable SCHOOL_INTERNAL on the public demo deployment.',
    'Do not let AI grade, approve, reject, schedule, fabricate, or replace staff judgement.',
  ];
}

function ReadyLoop_staffPilotPropertyChecklist_() {
  return [
    { key: 'READYLOOP_MODE', purpose: 'Selects PUBLIC_DEMO, DEMO_SHEET, or SCHOOL_INTERNAL.', publicDemo: 'required safe default', demoSheet: 'required', schoolInternal: 'required', safeDefault: 'PUBLIC_DEMO', danger: 'Wrong mode can route writes to the wrong workflow.', maskedInUi: false, preflight: 'active mode and dangerous warnings' },
    { key: 'READYLOOP_SHEET_ID', purpose: 'Approved school or staging spreadsheet for submissions/audit/users.', publicDemo: 'not used', demoSheet: 'required for Sheet pilot', schoolInternal: 'required', safeDefault: 'blank', danger: 'Misconfigured ID can write to an unintended Sheet.', maskedInUi: true, preflight: 'Sheet configured/reachable/header status' },
    { key: 'READYLOOP_SUBMISSIONS_SHEET_NAME', purpose: 'Submission tab name.', publicDemo: 'not used', demoSheet: 'required for Sheet pilot', schoolInternal: 'required', safeDefault: 'Jobs', danger: 'Wrong tab can hide or misplace pilot rows.', maskedInUi: false, preflight: 'tab and header diagnostics' },
    { key: 'READYLOOP_AUDIT_SHEET_NAME', purpose: 'Audit tab name.', publicDemo: 'preview only', demoSheet: 'required for pilot audit', schoolInternal: 'required', safeDefault: 'Audit', danger: 'Missing audit weakens rollback and accountability.', maskedInUi: false, preflight: 'Audit tab/header status' },
    { key: 'READYLOOP_DRIVE_FOLDER_ID', purpose: 'Approved Drive evidence folder.', publicDemo: 'not used', demoSheet: 'optional', schoolInternal: 'recommended/required by policy', safeDefault: 'blank/reference-only', danger: 'Wrong folder can expose files or block technician access.', maskedInUi: true, preflight: 'Drive mode and reachability' },
    { key: 'READYLOOP_EMAIL_ENABLED', purpose: 'Allows Gmail sending only in approved SCHOOL_INTERNAL mode.', publicDemo: 'must be false', demoSheet: 'normally false', schoolInternal: 'optional after policy approval', safeDefault: 'false', danger: 'Incorrect true value can send unintended email.', maskedInUi: false, preflight: 'Gmail mode and public-demo send block' },
    { key: 'READYLOOP_TEST_EMAIL_RECIPIENT', purpose: 'Pilot-only test recipient when email testing is approved.', publicDemo: 'not used', demoSheet: 'optional', schoolInternal: 'required for test-send pilot', safeDefault: 'blank', danger: 'Wrong recipient can leak pilot notifications.', maskedInUi: true, preflight: 'configured/not configured only' },
  ];
}

function ReadyLoop_compactPreflightSummary_(preflight) {
  preflight = preflight || {};
  return {
    mode: preflight.activeMode || 'PUBLIC_DEMO',
    verdict: preflight.verdict || (preflight.readyForStaffPilot ? 'READY_FOR_STAFF_PILOT' : 'NEEDS_UAT'),
    readyForStaffPilot: !!preflight.readyForStaffPilot,
    currentUser: preflight.currentUser || { emailMasked: 'anonymous@public', role: 'public' },
    sheet: {
      status: preflight.sheet && preflight.sheet.status || 'Preview only',
      submissions: preflight.sheet && preflight.sheet.submissionsSheet && preflight.sheet.submissionsSheet.status || 'Preview only',
      audit: preflight.sheet && preflight.sheet.auditSheet && preflight.sheet.auditSheet.status || 'Preview only',
      users: preflight.sheet && preflight.sheet.usersSheet && preflight.sheet.usersSheet.status || 'Preview only',
      missingHeaders: []
        .concat(preflight.sheet && preflight.sheet.submissionsSheet && preflight.sheet.submissionsSheet.missingHeaders || [])
        .concat(preflight.sheet && preflight.sheet.auditSheet && preflight.sheet.auditSheet.missingHeaders || [])
        .concat(preflight.sheet && preflight.sheet.usersSheet && preflight.sheet.usersSheet.missingHeaders || [])
        .slice(0, 18),
    },
    roles: {
      status: preflight.roles && preflight.roles.status || 'Preview only',
      admins: preflight.roles && preflight.roles.admins || 0,
      teachers: preflight.roles && preflight.roles.teachers || 0,
      technicians: preflight.roles && preflight.roles.technicians || 0,
      students: preflight.roles && preflight.roles.students || 0,
      missingRoles: preflight.roles && preflight.roles.missingRoles || [],
      provisioningStatus: preflight.roles && preflight.roles.provisioningStatus || 'PUBLIC_DEMO_MASKED',
    },
    drive: {
      status: preflight.drive && preflight.drive.status || 'Preview only',
      mode: preflight.drive && preflight.drive.mode || 'REFERENCE_ONLY',
      reachable: !!(preflight.drive && preflight.drive.reachable),
    },
    gmail: {
      status: preflight.gmail && preflight.gmail.status || 'Preview only',
      mode: preflight.gmail && preflight.gmail.mode || 'PREVIEW_ONLY',
      emailEnabled: !!(preflight.gmail && preflight.gmail.emailEnabled),
      testRecipientConfigured: !!(preflight.gmail && preflight.gmail.testRecipientConfigured),
    },
    publicDemoProtection: preflight.publicDemoProtection || {
      enabled: true,
      productionWritesBlocked: true,
      driveUploadBlocked: true,
      realEmailBlocked: true,
      privateDataMasked: true,
    },
    dangerousWarnings: preflight.dangerousConfigWarnings || [],
    warnings: preflight.warnings || [],
  };
}

function ReadyLoop_staffPilotHandoffText_(pkg) {
  var lines = [
    'ReadyLoop staff-pilot handoff',
    'Public URL: ' + pkg.publicUrl,
    'Apps Script version: ' + pkg.appsScriptVersion,
    'Active mode: ' + pkg.activeMode,
    'Preflight verdict: ' + pkg.preflightVerdict,
    'Rehearsal verdict: ' + pkg.rehearsalVerdict,
    'Next safe action: ' + pkg.nextSafeAction,
    '',
    'Mode and boundary',
    '- PUBLIC_DEMO remains sample/session-only.',
    '- SCHOOL_INTERNAL must be enabled only on approved internal school configuration.',
    '- No live students until UAT, privacy, retention, role, Drive, and email policy are complete.',
    '',
    'Status summary',
    '- Sheet: ' + pkg.sheetStatusSummary,
    '- Users/roles: ' + pkg.usersRoleStatusSummary,
    '- Drive: ' + pkg.driveStatusSummary,
    '- Gmail: ' + pkg.gmailStatusSummary,
    '- Audit: ' + pkg.auditStatusSummary,
    '- Sample data: ' + pkg.sampleDataStatusSummary,
    '',
    'Setup steps'
  ];
  (pkg.requiredSetupSteps || []).forEach(function(step, index) {
    lines.push((index + 1) + '. ' + step);
  });
  lines.push('', 'UAT checklist');
  (pkg.uatChecklist || []).forEach(function(item, index) {
    lines.push((index + 1) + '. ' + item.item + ' — ' + item.status);
  });
  lines.push('', 'Forbidden actions');
  (pkg.forbiddenActions || []).forEach(function(item) { lines.push('- ' + item); });
  lines.push('', 'AI boundary', pkg.aiBoundaryStatement, '', 'Data/privacy statement', pkg.dataPrivacyStatement);
  return lines.join('\n');
}

function buildReadyLoopStaffPilotHandoffPackage(options) {
  var opts = options || {};
  var actor = actorEmail_();
  var preflight = ReadyLoop_preflightStatus_(actor);
  var diagnostics = getReadyLoopPilotDiagnostics();
  var rehearsal = opts.rehearsalReport || runReadyLoopStaffPilotRehearsal({
    dryRun: true,
    mode: preflight.activeMode || 'PUBLIC_DEMO',
    includeSeed: true,
    includeClear: false,
    includeDriveCheck: true,
    includeAuditCheck: true,
  });
  var preflightSummary = ReadyLoop_compactPreflightSummary_(preflight);
  var sampleData = diagnostics.sampleData || {};
  var pkg = {
    ok: true,
    action: 'build_staff_pilot_handoff_package',
    readOnly: true,
    publicUrl: getConfig_('READYLOOP_PUBLIC_URL', 'https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec'),
    appsScriptVersion: getConfig_('READYLOOP_DEPLOYMENT_VERSION', 'runtime-unavailable; confirm in Apps Script deployment list'),
    activeMode: preflight.activeMode || 'PUBLIC_DEMO',
    preflightVerdict: preflight.verdict || (preflight.readyForStaffPilot ? 'READY_FOR_STAFF_PILOT' : 'NEEDS_UAT'),
    rehearsalVerdict: rehearsal.verdict || 'NOT_RUN',
    nextSafeAction: rehearsal.nextSafeAction || 'Run dry-run rehearsal and resolve reported blockers.',
    sheetStatusSummary: preflightSummary.sheet.status + '; missing headers: ' + (preflightSummary.sheet.missingHeaders.length ? preflightSummary.sheet.missingHeaders.join(', ') : 'none reported'),
    usersRoleStatusSummary: preflightSummary.roles.status + '; admins=' + preflightSummary.roles.admins + ', teachers=' + preflightSummary.roles.teachers + ', technicians=' + preflightSummary.roles.technicians + ', students=' + preflightSummary.roles.students,
    driveStatusSummary: preflightSummary.drive.status + ' / ' + preflightSummary.drive.mode,
    gmailStatusSummary: preflightSummary.gmail.status + ' / ' + preflightSummary.gmail.mode + '; test recipient configured=' + preflightSummary.gmail.testRecipientConfigured,
    auditStatusSummary: preflightSummary.sheet.audit,
    sampleDataStatusSummary: (sampleData.status || 'Preview only') + '; count=' + (sampleData.count || 0),
    preflightSummary: preflightSummary,
    rehearsalSummary: {
      verdict: rehearsal.verdict,
      dryRun: !!rehearsal.dryRun,
      steps: (rehearsal.steps || []).map(function(step) {
        return { label: step.label, ok: !!step.ok, action: step.action || step.label };
      }),
      warnings: rehearsal.warnings || [],
      errors: rehearsal.errors || [],
      wouldWrite: rehearsal.wouldWrite || [],
      wouldCreate: rehearsal.wouldCreate || [],
      wouldDelete: rehearsal.wouldDelete || [],
      seededIds: rehearsal.seededIds || [],
      clearedIds: rehearsal.clearedIds || [],
    },
    requiredSetupSteps: ReadyLoop_staffPilotSetupSteps_(),
    uatChecklist: preflight.uatChecklist || [],
    forbiddenActions: ReadyLoop_staffPilotForbiddenActions_(),
    scriptPropertiesChecklist: ReadyLoop_staffPilotPropertyChecklist_(),
    aiBoundaryStatement: 'AI supports explanation, preparation, revision, reflection, and note drafting only. It does not grade, approve, reject, schedule, fabricate, inspect hidden file contents, or replace teachers/technicians.',
    dataPrivacyStatement: 'PUBLIC_DEMO uses sample/session data only. Staff pilot must use sample users and RL-PILOT-* rows only. Live students require approved school configuration, role provisioning, audit policy, retention review, and email policy.',
    warnings: [].concat(preflightSummary.dangerousWarnings || []).concat(preflightSummary.warnings || []).concat(rehearsal.warnings || []),
    errors: rehearsal.errors || [],
  };
  pkg.copyReadyStaffPilotInstructions = ReadyLoop_staffPilotHandoffText_(pkg);
  return pkg;
}

function testReadyLoopDriveReference(url) {
  var value = String(url || '').trim();
  var id = ReadyLoop_extractDriveFileId_(value);
  var isDrive = ReadyLoop_isDriveLink_(value) || !!id;
  return {
    ok: !!id && isDrive,
    inputPresent: !!value,
    referenceOnly: true,
    extractedId: id,
    type: /\/folders\//i.test(value) ? 'folder' : 'file',
    warning: value && !id ? 'No Google Drive file or folder ID could be extracted.' : '',
  };
}

function testReadyLoopManagedDriveFolder(options) {
  var opts = ReadyLoop_pilotOptions_(options);
  var preflight = ReadyLoop_preflightStatus_(actorEmail_());
  var base = {
    dryRun: opts.dryRun,
    wouldCreate: opts.dryRun && preflight.activeMode !== 'PUBLIC_DEMO' ? ['A clearly named ReadyLoop pilot Drive test file, only if explicitly approved'] : [],
    wouldWrite: [],
  };
  if (preflight.activeMode === 'PUBLIC_DEMO') {
    return {
      ok: false,
      dryRun: opts.dryRun,
      mode: preflight.activeMode,
      status: 'Preview only',
      wouldCreate: [],
      wouldWrite: [],
      warnings: ['PUBLIC_DEMO blocks managed Drive tests and file creation.'],
      nextSteps: ['Configure SCHOOL_INTERNAL or DEMO_SHEET with an approved folder before testing managed Drive.'],
    };
  }
  return Object.assign(base, {
    ok: preflight.drive && preflight.drive.status === 'Ready',
    mode: preflight.activeMode,
    status: preflight.drive && preflight.drive.status,
    drive: preflight.drive,
    warnings: preflight.drive && preflight.drive.error ? [preflight.drive.error] : [],
    nextSteps: ['Use reference-only links until managed-folder creation has been explicitly approved for staff UAT.'],
  });
}

// ── User + identity shims ────────────────────────────────────────────────────
function listUsers() { return Auth_listUsers(actorEmail_()); }
function currentUser() {
  var actor = actorEmail_();
  return { email: actor, role: Auth_resolveRole(actor) };
}
function opsContext() { return Ops_context(actorEmail_()); }

// ── AI shims ─────────────────────────────────────────────────────────────────
function ai_paraphraseIssues(input) { return AI_paraphraseIssues(input, actorEmail_()); }
function ai_explainRule(input)      { return AI_explainRule(input, actorEmail_()); }
function ai_askSidekick(input)      { return AI_askSidekick(input, actorEmail_()); }

// ── One-time setup ────────────────────────────────────────────────────────────
/**
 * Run from the Apps Script editor after first deploy, and again after any schema update.
 *
 * Fresh spreadsheet: creates Jobs (25 cols), Audit, and Users sheets with header rows.
 * Existing spreadsheet: appends any missing column headers without touching existing data.
 * Idempotent — safe to run at any time.
 *
 * After running setup(), run preflight() to verify the full configuration.
 *
 * How to run: Apps Script editor → select "setup" in the function picker → ▶ Run
 */
function setup() {
  ensureSheets_();
  Logger.log('Setup complete: Jobs (25 cols), Audit, and Users sheets verified/migrated.');
  Logger.log('Run preflight() next to check script properties and provisioning.');
}

/**
 * Diagnostic helper — run from the Apps Script editor to verify the full configuration.
 * Reports: script properties, sheet presence/headers, provisioning counts, environment.
 *
 * Machine-readable: the return value is consumed by `npm run live:preflight`
 * (requires an API executable deployment — see scripts/live-preflight.mjs).
 *
 * How to run: Apps Script editor → select "preflight" in the function picker → ▶ Run
 *             Then open the Execution log (View → Logs or Ctrl+Enter).
 *             Or from the terminal: npm run live:preflight
 *
 * @return {Object}  Structured diagnostic report.
 */
function preflight() {
  var report = {
    timestamp: new Date().toISOString(),
    scriptProperties: {},
    sheets: {},
    provisioning: {},
    environment: {},
    ready: true,
    warnings: [],
  };

  // ── 1. Script properties ────────────────────────────────────────────────────
  var props = PropertiesService.getScriptProperties();
  var requiredProps = ['DEMO_MODE'];
  var alternateRequiredProps = [
    { label: 'submission Sheet ID', keys: ['READYLOOP_SHEET_ID', 'SHEET_ID_JOBS'] },
    { label: 'Drive evidence folder', keys: ['READYLOOP_DRIVE_FOLDER_ID', 'DRIVE_FOLDER_ID'] },
  ];
  var optionalProps = [
    'ANTHROPIC_API_KEY',
    'READYLOOP_MODE',
    'READYLOOP_EMAIL_ENABLED',
    'READYLOOP_TEST_EMAIL_RECIPIENT',
    'READYLOOP_DEMO_SUBMISSIONS_ENABLED',
  ];

  requiredProps.forEach(function (key) {
    var val = props.getProperty(key);
    var present = val !== null && val !== '';
    report.scriptProperties[key] = { present: present, required: true };
    if (!present) {
      report.ready = false;
      report.warnings.push('Missing required script property: ' + key);
    }
  });
  alternateRequiredProps.forEach(function (group) {
    var presentKey = '';
    group.keys.forEach(function (key) {
      var val = props.getProperty(key);
      var present = val !== null && val !== '';
      report.scriptProperties[key] = { present: present, required: true, alternateGroup: group.label };
      if (present && !presentKey) presentKey = key;
    });
    if (!presentKey) {
      report.ready = false;
      report.warnings.push('Missing required script property group: ' + group.label + ' (' + group.keys.join(' or ') + ')');
    }
  });
  optionalProps.forEach(function (key) {
    var val = props.getProperty(key);
    var present = val !== null && val !== '';
    report.scriptProperties[key] = { present: present, required: false };
    if (!present) {
      report.warnings.push('Optional property not set: ' + key +
        ' (AI falls back to pre-authored responses — still usable)');
    }
  });

  // ── 2. Sheets + header status ───────────────────────────────────────────────
  var ss = null;
  try {
    ss = openSpreadsheet_();
  } catch (e) {
    report.ready = false;
    report.warnings.push('Cannot open spreadsheet: ' + e.message);
    report.sheets = { error: e.message };
  }

  if (ss) {
    var sheetDefs = [
      { name: ReadyLoop_sheetName_(SHEET_NAMES.JOBS),  cols: JOB_COLS },
      { name: ReadyLoop_sheetName_(SHEET_NAMES.AUDIT), cols: AUDIT_COLS },
      { name: SHEET_NAMES.USERS, cols: USER_COLS },
    ];
    sheetDefs.forEach(function (def) {
      var sh = ss.getSheetByName(def.name);
      var shRpt = { present: false, headers: { allPresent: false, missing: [] } };
      if (!sh) {
        report.ready = false;
        report.warnings.push('Sheet not found: ' + def.name + ' — run setup() first');
      } else {
        shRpt.present = true;
        var lastCol = sh.getLastColumn();
        var existing = lastCol > 0
          ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
          : [];
        var missing = def.cols.filter(function (col) { return existing.indexOf(col) < 0; });
        shRpt.headers.allPresent = missing.length === 0;
        shRpt.headers.missing    = missing;
        if (missing.length > 0) {
          report.ready = false;
          report.warnings.push(
            'Sheet ' + def.name + ' missing headers: ' + missing.join(', ') +
            ' — run setup() to append them'
          );
        }
      }
      report.sheets[def.name] = shRpt;
    });

    // ── 3. Provisioning summary ───────────────────────────────────────────────
    var usersSh = ss.getSheetByName(SHEET_NAMES.USERS);
    if (usersSh) {
      var lastRow = usersSh.getLastRow();
      if (lastRow >= 2) {
        var userRows = usersSh.getRange(2, 1, lastRow - 1, USER_COLS.length).getValues();
        var admins = 0, activeTechnicians = 0, activeTeachers = 0;
        var studentsNoYear = 0, studentsNoClass = 0;
        userRows.forEach(function (row) {
          var u = {};
          USER_COLS.forEach(function (col, i) { u[col] = row[i]; });
          var isActive = String(u.active).toLowerCase() !== 'false';
          if (u.role === 'admin'       && isActive) admins++;
          if (u.role === 'technician'  && isActive) activeTechnicians++;
          if (u.role === 'teacher'     && isActive) activeTeachers++;
          if (u.role === 'student') {
            if (!u.year  || String(u.year).trim()  === '') studentsNoYear++;
            if (!u['class'] || String(u['class']).trim() === '') studentsNoClass++;
          }
        });
        report.provisioning = {
          admins: admins,
          activeTechnicians: activeTechnicians,
          activeTeachers: activeTeachers,
          studentsWithoutYear: studentsNoYear,
          studentsWithoutClass: studentsNoClass,
        };
        if (admins === 0) {
          report.ready = false;
          report.warnings.push('No active admins in Users sheet');
        }
        if (activeTechnicians === 0) {
          report.warnings.push('No active technicians — jobs cannot be processed until one is added');
        }
        if (studentsNoYear > 0) {
          report.warnings.push(
            studentsNoYear + ' student row(s) missing year — those students will be rejected when submitting'
          );
        }
        if (studentsNoClass > 0) {
          report.warnings.push(
            studentsNoClass + ' student row(s) missing class — those students will be rejected when submitting'
          );
        }
      } else {
        report.provisioning = {
          admins: 0, activeTechnicians: 0, activeTeachers: 0,
          studentsWithoutYear: 0, studentsWithoutClass: 0,
        };
        report.ready = false;
        report.warnings.push('Users sheet has no data rows — no users provisioned');
      }
    }
  }

  // ── 4. Environment summary ──────────────────────────────────────────────────
  report.environment = {
    demoMode:        String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true',
    readyLoopMode:   ReadyLoop_mode_(),
    sheetIdSet:      !!(props.getProperty('READYLOOP_SHEET_ID') || props.getProperty('SHEET_ID_JOBS')),
    driveFolderSet:  !!(props.getProperty('READYLOOP_DRIVE_FOLDER_ID') || props.getProperty('DRIVE_FOLDER_ID')),
    emailEnabled:    ReadyLoop_emailEnabled_(),
    demoSheetEnabled:String(getConfig_('READYLOOP_DEMO_SUBMISSIONS_ENABLED', 'false')).toLowerCase() === 'true',
    anthropicKeySet: !!(props.getProperty('ANTHROPIC_API_KEY')),
  };
  if (report.environment.demoMode) {
    report.warnings.push('DEMO_MODE=true — set to false and redeploy before term use');
  }

  // ── Log for inspection ──────────────────────────────────────────────────────
  Logger.log('=== PREFLIGHT REPORT ===');
  Logger.log(JSON.stringify(report, null, 2));
  if (report.ready) {
    Logger.log('RESULT: READY — all required checks passed.');
  } else {
    Logger.log('RESULT: NOT READY — ' + report.warnings.length + ' issue(s) to resolve.');
  }

  return report;
}

function Ops_context(actor) {
  Auth_requireRole_(actor, 'technician', 'admin');

  var ss = openSpreadsheet_();
  var jobsSh = ss.getSheetByName(ReadyLoop_sheetName_(SHEET_NAMES.JOBS));
  var auditSh = ss.getSheetByName(ReadyLoop_sheetName_(SHEET_NAMES.AUDIT));
  var usersSh = ss.getSheetByName(SHEET_NAMES.USERS);
  var driveFolderId = getConfig_('READYLOOP_DRIVE_FOLDER_ID', getConfig_('DRIVE_FOLDER_ID', ''));
  var dashboardUrl = getConfig_('DASHBOARD_URL', ScriptApp.getService().getUrl() || '');
  var googleSiteUrl = getConfig_('GOOGLE_SITE_URL', '');
  var configHealth = ReadyLoop_configHealth_(actor);
  var preflightStatus = ReadyLoop_preflightStatus_(actor);

  function sheetInfo_(sh) {
    if (!sh) return null;
    return {
      name: sh.getName(),
      url: ss.getUrl() + '#gid=' + sh.getSheetId(),
      rows: Math.max(sh.getLastRow() - 1, 0),
      headers: sh.getLastColumn(),
    };
  }

  return {
    actor: actor,
    role: Auth_resolveRole(actor),
    demoMode: isDemoMode_(),
    mode: configHealth.mode,
    configHealth: configHealth,
    preflight: preflightStatus,
    storage: {
      spreadsheetUrl: ss.getUrl(),
      jobsSheet: sheetInfo_(jobsSh),
      auditSheet: sheetInfo_(auditSh),
      usersSheet: sheetInfo_(usersSh),
      driveRootUrl: driveFolderId ? ('https://drive.google.com/drive/folders/' + driveFolderId) : '',
      driveFolderId: driveFolderId || '',
    },
    integrations: {
      dashboardUrl: dashboardUrl,
      googleSiteUrl: googleSiteUrl,
      sheetsConnected: !!ss,
      driveConnected: !!driveFolderId,
      driveMode: configHealth.drive.mode,
      mailConnected: ReadyLoop_emailEnabled_(),
      mailMode: configHealth.email.mode,
      aiEnabled: !!getConfig_('ANTHROPIC_API_KEY', ''),
      siteConnected: !!googleSiteUrl,
    },
  };
}
