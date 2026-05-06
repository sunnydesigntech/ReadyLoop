/**
 * preflight.test.mjs — v46 diagnostic helper tests
 *
 * Covers:
 *   1. Missing/present required script properties reported correctly
 *   2. Missing/present optional script property (ANTHROPIC_API_KEY) reported
 *   3. Missing sheets reported
 *   4. Missing headers reported per-sheet
 *   5. Provisioning issues (no admin, missing year/class on students)
 *   6. Healthy configuration → ready: true, no warnings that block ready
 */

import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";

// ── Config constants (mirrored from Config.gs) ───────────────────────────────

const JOB_COLS = [
  "id", "student_email", "student_name", "year", "class", "title",
  "pathway", "machine", "material", "file_drive_id", "thumbnail_drive_id",
  "submitted_at", "state", "reviewer_email", "issues_json", "note",
  "queue_pos", "progress", "due_back", "updated_at",
  "brief", "teacher_email", "file_url",
  "issue_pins_json", "student_reflection_json", "file_analysis_json",
];
const AUDIT_COLS = ["ts", "actor_email", "job_id", "action", "before_json", "after_json", "meta_json"];
const USER_COLS  = ["email", "display_name", "role", "year", "class", "active"];

// ── Inline source — preflight() from Code.gs ─────────────────────────────────

const PREFLIGHT_SRC = `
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

  report.environment = {
    demoMode:        String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true',
    sheetIdSet:      !!(props.getProperty('SHEET_ID_JOBS')),
    driveFolderSet:  !!(props.getProperty('DRIVE_FOLDER_ID')),
    anthropicKeySet: !!(props.getProperty('ANTHROPIC_API_KEY')),
  };
  if (report.environment.demoMode) {
    report.warnings.push('DEMO_MODE=true — set to false and redeploy before term use');
  }

  Logger.log('=== PREFLIGHT REPORT ===');
  Logger.log(JSON.stringify(report, null, 2));
  if (report.ready) {
    Logger.log('RESULT: READY — all required checks passed.');
  } else {
    Logger.log('RESULT: NOT READY — ' + report.warnings.length + ' issue(s) to resolve.');
  }

  return report;
}
`;

// ── Context factory ──────────────────────────────────────────────────────────
//
// scriptProps: { SHEET_ID_JOBS: '...', ... } — missing keys return null
// existingSheets: { Jobs: ['col1', 'col2', ...], ... }  (array = headers in row 1)
//                 or null to simulate sheet absent
// userDataRows: array of USER_COLS-aligned arrays for rows 2+

function makeCtx({
  scriptProps = {},
  existingSheets = null,   // null → openSpreadsheet_() throws; else object of name→header[]|null
  userDataRows = [],
} = {}) {
  const sheetByName = existingSheets
    ? (name) => {
        const headers = existingSheets[name];
        if (headers === undefined || headers === null) return null; // sheet absent
        return {
          getLastColumn: () => headers.length,
          getRange: (r, c, rows, cols) => {
            if (r === 1) {
              // Header row
              return { getValues: () => [headers.slice(c - 1, c - 1 + cols)] };
            }
            // User data rows
            return { getValues: () => userDataRows.slice(r - 2, r - 2 + rows) };
          },
          getLastRow: () => (name === "Users" ? userDataRows.length + 1 : 1),
        };
      }
    : () => null;

  return {
    SHEET_NAMES: { JOBS: "Jobs", AUDIT: "Audit", USERS: "Users" },
    JOB_COLS,
    AUDIT_COLS,
    USER_COLS,

    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key) => {
          const v = scriptProps[key];
          return v === undefined ? null : v;
        },
      }),
    },

    openSpreadsheet_: () => {
      if (!existingSheets) throw new Error("SHEET_ID_JOBS script property is not set.");
      return { getSheetByName: sheetByName };
    },

    getConfig_: (key, fallback) => {
      const v = scriptProps[key];
      return (v === undefined || v === null || v === "") ? fallback : v;
    },

    Logger: { log: () => {} },
    Date: Date,
  };
}

// ── Full healthy sheet header sets ───────────────────────────────────────────

const HEALTHY_SHEETS = {
  Jobs:  JOB_COLS,
  Audit: AUDIT_COLS,
  Users: USER_COLS,
};

// USER_COLS: email, display_name, role, year, class, active
function userRow(email, role, year = "", cls = "", active = "true") {
  return [email, "Display Name", role, year, cls, active];
}

const HEALTHY_PROPS = {
  SHEET_ID_JOBS: "sheet-id-123",
  DRIVE_FOLDER_ID: "folder-id-456",
  DEMO_MODE: "false",
  ANTHROPIC_API_KEY: "sk-ant-test",
};

const HEALTHY_USERS = [
  userRow("admin@demo.school",     "admin",      "",   ""),
  userRow("tech@demo.school",      "technician", "",   ""),
  userRow("teacher@demo.school",   "teacher",    "",   "9D-DT"),
  userRow("student@demo.school",   "student",    "Y9", "9D-DT"),
];

function run(ctx) {
  const vmCtx = createContext(ctx);
  runInContext(PREFLIGHT_SRC, vmCtx);
  return vmCtx.preflight();
}

// ══════════════════════════════════════════════════════════════════════════════
// Tests
// ══════════════════════════════════════════════════════════════════════════════

export default {

  // ── Script properties ───────────────────────────────────────────────────────

  "preflight: missing SHEET_ID_JOBS → not ready, warning present"() {
    const props = { ...HEALTHY_PROPS };
    delete props.SHEET_ID_JOBS;
    // openSpreadsheet_ throws when SHEET_ID_JOBS is missing
    const ctx = makeCtx({ scriptProps: props, existingSheets: null });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.scriptProperties.SHEET_ID_JOBS.present, false);
    assert.ok(r.warnings.some((w) => w.includes("SHEET_ID_JOBS")));
  },

  "preflight: missing DRIVE_FOLDER_ID → not ready, warning present"() {
    const props = { ...HEALTHY_PROPS };
    delete props.DRIVE_FOLDER_ID;
    const ctx = makeCtx({ scriptProps: props, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.scriptProperties.DRIVE_FOLDER_ID.present, false);
    assert.ok(r.warnings.some((w) => w.includes("DRIVE_FOLDER_ID")));
  },

  "preflight: missing DEMO_MODE → not ready"() {
    const props = { ...HEALTHY_PROPS };
    delete props.DEMO_MODE;
    const ctx = makeCtx({ scriptProps: props, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.ok(r.warnings.some((w) => w.includes("DEMO_MODE")));
  },

  "preflight: missing ANTHROPIC_API_KEY → warning only, does not block ready"() {
    const props = { ...HEALTHY_PROPS };
    delete props.ANTHROPIC_API_KEY;
    const ctx = makeCtx({ scriptProps: props, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    // Optional property should still be ready (all required props present, healthy sheets)
    assert.equal(r.scriptProperties.ANTHROPIC_API_KEY.present, false);
    assert.equal(r.scriptProperties.ANTHROPIC_API_KEY.required, false);
    assert.ok(r.warnings.some((w) => w.includes("ANTHROPIC_API_KEY")));
    // Should still be ready — missing optional key is never a blocker
    assert.equal(r.ready, true);
  },

  "preflight: all required properties present → marked present:true"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.scriptProperties.SHEET_ID_JOBS.present, true);
    assert.equal(r.scriptProperties.DRIVE_FOLDER_ID.present, true);
    assert.equal(r.scriptProperties.DEMO_MODE.present, true);
  },

  // ── Sheet presence ──────────────────────────────────────────────────────────

  "preflight: Jobs sheet absent → not ready, warning present"() {
    const sheets = { ...HEALTHY_SHEETS, Jobs: null };
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: sheets, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.sheets.Jobs.present, false);
    assert.ok(r.warnings.some((w) => w.includes("Sheet not found: Jobs")));
  },

  "preflight: Audit sheet absent → not ready, warning present"() {
    const sheets = { ...HEALTHY_SHEETS, Audit: null };
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: sheets, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.sheets.Audit.present, false);
    assert.ok(r.warnings.some((w) => w.includes("Sheet not found: Audit")));
  },

  "preflight: Users sheet absent → not ready"() {
    const sheets = { ...HEALTHY_SHEETS, Users: null };
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: sheets, userDataRows: [] });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.ok(r.warnings.some((w) => w.includes("Sheet not found: Users")));
  },

  // ── Header status ───────────────────────────────────────────────────────────

  "preflight: Jobs sheet missing appended headers → lists them, not ready"() {
    // Simulate pre-v44 sheet with 20 cols (no appended ReadyLoop fields)
    const sheets = {
      ...HEALTHY_SHEETS,
      Jobs: JOB_COLS.slice(0, 20),  // original 20 cols only
    };
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: sheets, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.sheets.Jobs.headers.allPresent, false);
    assert.deepEqual(r.sheets.Jobs.headers.missing, ["brief", "teacher_email", "file_url", "issue_pins_json", "student_reflection_json", "file_analysis_json"]);
    assert.ok(r.warnings.some((w) => w.includes("brief") && w.includes("Jobs")));
  },

  "preflight: Audit sheet missing a header → reports missing header"() {
    const sheets = {
      ...HEALTHY_SHEETS,
      Audit: AUDIT_COLS.slice(0, 4),  // ts, actor_email, job_id, action — missing before_json, after_json, meta_json
    };
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: sheets, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.sheets.Audit.headers.allPresent, false);
    assert.ok(r.sheets.Audit.headers.missing.includes("before_json"));
    assert.ok(r.sheets.Audit.headers.missing.includes("after_json"));
  },

  "preflight: all headers present → allPresent:true for each sheet"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.sheets.Jobs.headers.allPresent, true);
    assert.deepEqual(r.sheets.Jobs.headers.missing, []);
    assert.equal(r.sheets.Audit.headers.allPresent, true);
    assert.equal(r.sheets.Users.headers.allPresent, true);
  },

  // ── Provisioning ────────────────────────────────────────────────────────────

  "preflight: no admins → not ready, warning present"() {
    const users = [
      userRow("tech@demo.school", "technician", "", ""),
      userRow("student@demo.school", "student", "Y9", "9D-DT"),
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.equal(r.provisioning.admins, 0);
    assert.ok(r.warnings.some((w) => w.includes("No active admins")));
  },

  "preflight: no active technicians → warning (not a hard blocker)"() {
    const users = [
      userRow("admin@demo.school",   "admin",      "", ""),
      userRow("teacher@demo.school", "teacher",    "", "9D-DT"),
      userRow("student@demo.school", "student",    "Y9", "9D-DT"),
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.provisioning.activeTechnicians, 0);
    assert.ok(r.warnings.some((w) => w.includes("No active technicians")));
    // Missing technician doesn't block ready on its own
    assert.equal(r.ready, true);
  },

  "preflight: inactive admin is not counted as active admin"() {
    const users = [
      userRow("admin@demo.school",   "admin",      "", "", "false"),  // inactive
      userRow("tech@demo.school",    "technician", "", ""),
      userRow("student@demo.school", "student",    "Y9", "9D-DT"),
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.provisioning.admins, 0);
    assert.equal(r.ready, false);
    assert.ok(r.warnings.some((w) => w.includes("No active admins")));
  },

  "preflight: students missing year → counted, warning present"() {
    const users = [
      userRow("admin@demo.school",    "admin",   "", ""),
      userRow("tech@demo.school",     "technician", "", ""),
      userRow("s1@demo.school",       "student", "",   "9D-DT"),  // missing year
      userRow("s2@demo.school",       "student", "Y9", "9D-DT"),  // ok
      userRow("s3@demo.school",       "student", "",   "10A-DT"), // missing year
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.provisioning.studentsWithoutYear, 2);
    assert.ok(r.warnings.some((w) => w.includes("2 student row(s) missing year")));
  },

  "preflight: students missing class → counted, warning present"() {
    const users = [
      userRow("admin@demo.school",  "admin",      "", ""),
      userRow("tech@demo.school",   "technician", "", ""),
      userRow("s1@demo.school",     "student",    "Y9", ""),  // missing class
      userRow("s2@demo.school",     "student",    "Y9", "9D-DT"),
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.provisioning.studentsWithoutClass, 1);
    assert.ok(r.warnings.some((w) => w.includes("1 student row(s) missing class")));
  },

  "preflight: empty Users sheet → not ready"() {
    // Users sheet exists with headers but no data rows
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: [] });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.ok(r.warnings.some((w) => w.includes("Users sheet has no data rows")));
  },

  "preflight: counts active technicians and teachers correctly"() {
    const users = [
      userRow("admin@demo.school",  "admin",      "", ""),
      userRow("t1@demo.school",     "technician", "", ""),
      userRow("t2@demo.school",     "technician", "", "",       "false"),  // inactive
      userRow("tc1@demo.school",    "teacher",    "", "9D-DT"),
      userRow("tc2@demo.school",    "teacher",    "", "10A-DT"),
    ];
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: users });
    const r = run(ctx);
    assert.equal(r.provisioning.activeTechnicians, 1);  // t2 is inactive
    assert.equal(r.provisioning.activeTeachers, 2);
  },

  // ── Environment ─────────────────────────────────────────────────────────────

  "preflight: DEMO_MODE=true → environment.demoMode:true and warning"() {
    const props = { ...HEALTHY_PROPS, DEMO_MODE: "true" };
    const ctx = makeCtx({ scriptProps: props, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.environment.demoMode, true);
    assert.ok(r.warnings.some((w) => w.includes("DEMO_MODE=true")));
  },

  "preflight: DEMO_MODE=false → environment.demoMode:false"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.environment.demoMode, false);
  },

  // ── Healthy configuration ───────────────────────────────────────────────────

  "preflight: fully healthy config → ready:true"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.ready, true);
    // No warnings that indicate a hard error — only optional ANTHROPIC_API_KEY warning
    const hardWarnings = r.warnings.filter((w) => !w.includes("Optional property"));
    assert.equal(hardWarnings.length, 0,
      "Unexpected hard warnings: " + JSON.stringify(hardWarnings));
  },

  "preflight: healthy config has correct provisioning counts"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.provisioning.admins, 1);
    assert.equal(r.provisioning.activeTechnicians, 1);
    assert.equal(r.provisioning.activeTeachers, 1);
    assert.equal(r.provisioning.studentsWithoutYear, 0);
    assert.equal(r.provisioning.studentsWithoutClass, 0);
  },

  "preflight: healthy config returns all three sheets as present"() {
    const ctx = makeCtx({ scriptProps: HEALTHY_PROPS, existingSheets: HEALTHY_SHEETS, userDataRows: HEALTHY_USERS });
    const r = run(ctx);
    assert.equal(r.sheets.Jobs.present, true);
    assert.equal(r.sheets.Audit.present, true);
    assert.equal(r.sheets.Users.present, true);
  },

  "preflight: spreadsheet open failure → not ready, error in sheets"() {
    const props = { ...HEALTHY_PROPS };
    delete props.SHEET_ID_JOBS;
    const ctx = makeCtx({ scriptProps: props, existingSheets: null });
    const r = run(ctx);
    assert.equal(r.ready, false);
    assert.ok(r.warnings.some((w) => w.includes("Cannot open spreadsheet") ||
                                     w.includes("SHEET_ID_JOBS")));
  },

};
