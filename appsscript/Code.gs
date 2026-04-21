/**
 * VSA DT Fabrication Dashboard — Apps Script entrypoint.
 *
 * doGet       → serves Index.html (the whole SPA)
 * include()   → <?!= include('name') ?> templating helper
 * actorEmail_ → resolves the current user for audit + role lookup
 *
 * Client ↔ server functions exposed via google.script.run
 * live in the *.gs files: Jobs / Files / Mail / Audit / AI / Auth.
 */

function doGet(e) {
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.actor = actorEmail_();
  var propDemoMode = String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true';
  // Anonymous visitors (no Google login) are automatically treated as competition demo viewers
  // so the role switcher is always visible and no provisioning is required.
  tpl.demoMode = propDemoMode || tpl.actor === 'anonymous@public';
  // In demo mode skip the sheet entirely — use technician so all UI panels are visible.
  tpl.role = tpl.demoMode ? 'technician' : Auth_resolveRole(tpl.actor);
  return tpl.evaluate()
    .setTitle('VSA DT Fabrication')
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
  return String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true';
}

function getConfig_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return (v === null || v === undefined || v === '') ? fallback : v;
}

// ── Exposed to client via google.script.run ──
// Thin shims that delegate to the domain-specific .gs files.
// Every one is allow-listed; anything not in this file cannot be called.

// ── Job read shims — role-scoped on the server ──────────────────────────────
function listJobs()  { return Jobs_list(actorEmail_()); }
function getJob(id)  { return Jobs_get(id, actorEmail_()); }

// ── Job write shims — blocked in demo mode + role-gated inside Jobs.gs ──────
function createJob(payload) {
  if (isDemoMode_()) return { id: 'J-DEMO', state: 'submitted', demo: true };
  return Jobs_create(payload, actorEmail_());
}
function updateJobState(id, to, reason) {
  if (isDemoMode_()) return { id: id, state: to, demo: true };
  return Jobs_updateState(id, to, reason, actorEmail_());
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
  var requiredProps = ['SHEET_ID_JOBS', 'DRIVE_FOLDER_ID', 'DEMO_MODE'];
  var optionalProps = ['ANTHROPIC_API_KEY'];

  requiredProps.forEach(function (key) {
    var val = props.getProperty(key);
    var present = val !== null && val !== '';
    report.scriptProperties[key] = { present: present, required: true };
    if (!present) {
      report.ready = false;
      report.warnings.push('Missing required script property: ' + key);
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
      { name: SHEET_NAMES.JOBS,  cols: JOB_COLS },
      { name: SHEET_NAMES.AUDIT, cols: AUDIT_COLS },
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
    sheetIdSet:      !!(props.getProperty('SHEET_ID_JOBS')),
    driveFolderSet:  !!(props.getProperty('DRIVE_FOLDER_ID')),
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
  var jobsSh = ss.getSheetByName(SHEET_NAMES.JOBS);
  var auditSh = ss.getSheetByName(SHEET_NAMES.AUDIT);
  var usersSh = ss.getSheetByName(SHEET_NAMES.USERS);
  var driveFolderId = getConfig_('DRIVE_FOLDER_ID', '');
  var dashboardUrl = getConfig_('DASHBOARD_URL', ScriptApp.getService().getUrl() || '');
  var googleSiteUrl = getConfig_('GOOGLE_SITE_URL', '');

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
      mailConnected: true,
      aiEnabled: !!getConfig_('ANTHROPIC_API_KEY', ''),
      siteConnected: !!googleSiteUrl,
    },
  };
}
