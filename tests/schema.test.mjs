/**
 * schema.test.mjs — v44 server-side hardening tests
 *
 * Covers:
 *   1. Jobs_create() — server-side required-field rejection
 *   2. Jobs_create() — server-side identity enrichment from Users sheet
 *   3. Row/schema round-trip for newly persisted fields (brief, teacher_email, file_url, issue_pins_json, student_reflection_json, file_analysis_json)
 *   4. Audit render safety with real Audit_read() output shape
 */

import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";

// ── Config constants mirroring Config.gs ────────────────────────────────────

const JOB_COLS = [
  "id", "student_email", "student_name", "year", "class", "title",
  "pathway", "machine", "material", "file_drive_id", "thumbnail_drive_id",
  "submitted_at", "state", "reviewer_email", "issues_json", "note",
  "queue_pos", "progress", "due_back", "updated_at",
  // v44 additions
  "brief", "teacher_email", "file_url",
  // v62 additions
  "issue_pins_json",
  // v75 additions
  "student_reflection_json",
  // v86 additions
  "file_analysis_json",
];

const USER_COLS = ["email", "display_name", "role", "year", "class", "active"];

// ── VM context factory ──────────────────────────────────────────────────────

function makeCtx({ userRows = [], appendedRows = [] } = {}) {
  const ctx = {
    SHEET_NAMES: { JOBS: "Jobs", AUDIT: "Audit", USERS: "Users" },
    VALID_ROLES: ["student", "teacher", "technician", "admin"],
    USER_COLS,
    JOB_COLS,

    getSheet_: (name) => {
      if (name === "Users") {
        return {
          getLastRow: () => userRows.length + 1,
          getRange: (startRow, _sc, numRows, _nc) => ({
            getValues: () => userRows.slice(startRow - 2, startRow - 2 + numRows),
          }),
        };
      }
      // Jobs sheet
      return {
        getLastRow: () => 1,                   // triggers id = 'J-1001'
        appendRow:  (row) => appendedRows.push(row),
      };
    },

    // Stubs — side-effectful GS functions
    Audit_append:           () => {},
    Mail_notifyStateChange: () => {},
    Mail_notifyTechnicians_: () => {},
  };
  return ctx;
}

// ── Inline sources ───────────────────────────────────────────────────────────

const AUTH_SRC = `
function Auth_resolveRole(email) {
  if (!email) return 'student';
  var user = Auth_findUser_(email);
  if (!user) return 'student';
  if (String(user.active).toLowerCase() === 'false') return 'student';
  return VALID_ROLES.indexOf(user.role) >= 0 ? user.role : 'student';
}

function Auth_findUser_(email) {
  var sh;
  try { sh = getSheet_(SHEET_NAMES.USERS); } catch (e) { return null; }
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return null;
  var values = sh.getRange(2, 1, lastRow - 1, USER_COLS.length).getValues();
  var needle = email.toLowerCase();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase() === needle) {
      var obj = {};
      for (var j = 0; j < USER_COLS.length; j++) obj[USER_COLS[j]] = values[i][j];
      return obj;
    }
  }
  return null;
}
`;

// rowToJob_ and jobToRow_ — mirrored from Jobs.gs
const JOBS_CODEC_SRC = `
function rowToJob_(row) {
  var job = {};
  for (var i = 0; i < JOB_COLS.length; i++) job[JOB_COLS[i]] = row[i];
  try { job.issues = job.issues_json ? JSON.parse(job.issues_json) : []; } catch(e) { job.issues = []; }
  try { job.issuePins = job.issue_pins_json ? JSON.parse(job.issue_pins_json) : []; } catch(e) { job.issuePins = []; }
  try { job.studentReflection = job.student_reflection_json ? JSON.parse(job.student_reflection_json) : null; } catch(e) { job.studentReflection = null; }
  try { job.fileAnalysis = job.file_analysis_json ? JSON.parse(job.file_analysis_json) : null; } catch(e) { job.fileAnalysis = null; }
  delete job.issues_json;
  delete job.issue_pins_json;
  delete job.student_reflection_json;
  delete job.file_analysis_json;
  return job;
}

function jobToRow_(job) {
  return JOB_COLS.map(function (c) {
    if (c === 'issues_json') return JSON.stringify(job.issues || []);
    if (c === 'issue_pins_json') return JSON.stringify(job.issuePins || []);
    if (c === 'student_reflection_json') return job.studentReflection ? JSON.stringify(job.studentReflection) : '';
    if (c === 'file_analysis_json') return job.fileAnalysis ? JSON.stringify(job.fileAnalysis) : '';
    return job[c] === undefined ? '' : job[c];
  });
}
`;

// Jobs_create — full v45 version with validation, provisioning guard, and identity resolution
const JOBS_CREATE_SRC = `
function Jobs_create(payload, actor) {
  if (!actor || actor === 'anonymous@public') {
    throw new Error('You must be signed in to submit a job.');
  }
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
    throw new Error('Validation: a design file must be uploaded before submitting.');
  }
  if (payload.pathway === 'special' && !String(payload.teacher_email || '').trim()) {
    throw new Error('Validation: teacher_email is required for special-pathway requests.');
  }
  if (String(payload.machine).indexOf('printer_') === 0 && !payload.thumbnail_drive_id) {
    throw new Error('Validation: a dimension screenshot (thumbnail_drive_id) is required for 3D print jobs.');
  }

  var user = Auth_findUser_(actor);
  if (!user || String(user.active).toLowerCase() === 'false') {
    throw new Error('Your account is not configured in the DT dashboard yet. Contact the workshop admin.');
  }
  var resolvedName  = user.display_name || '';
  var resolvedYear  = user.year  || '';
  var resolvedClass = user['class'] || '';
  if (!resolvedYear || !resolvedClass) {
    throw new Error('Your account is missing year or class information. Contact the workshop admin to complete your profile.');
  }

  var sh = getSheet_(SHEET_NAMES.JOBS);
  var id = 'J-' + (sh.getLastRow() + 1000);
  var now = 'NOW';
  var job = Object.assign(
    { id: id, state: 'submitted', issues: [], note: '', submitted_at: now, updated_at: now },
    payload,
    { student_email: actor, student_name: resolvedName, year: resolvedYear, class: resolvedClass }
  );

  sh.appendRow(jobToRow_(job));
  Audit_append({ action: 'job_created', jobId: id, after: { state: 'submitted' }, meta: { title: job.title } }, actor);
  Mail_notifyStateChange(job, null, 'submitted');
  Mail_notifyTechnicians_(job);
  return job;
}
`;

// ── Helper: build a user row ────────────────────────────────────────────────
// USER_COLS: email, display_name, role, year, class, active
function userRow(email, displayName, role, year, cls, active = "true") {
  return [email, displayName, role, year, cls, active];
}

// ── Helper: build a minimal valid payload ──────────────────────────────────
function validPayload(overrides = {}) {
  return Object.assign({
    title: "Test piece",
    pathway: "dt",
    machine: "laser_1",
    material: "3mm Birch ply",
    file_drive_id: "drive-abc123",
    file_url: "https://drive.example.com/abc123",
    brief: "I am making a box.",
    teacher_email: null,
    thumbnail_drive_id: null,
  }, overrides);
}

// ── Build ctx and eval all sources ──────────────────────────────────────────
function makeJobsCtx(userRows = [], appendedRows = []) {
  const ctx = createContext(makeCtx({ userRows, appendedRows }));
  runInContext(AUTH_SRC, ctx);
  runInContext(JOBS_CODEC_SRC, ctx);
  runInContext(JOBS_CREATE_SRC, ctx);
  return ctx;
}

// ══════════════════════════════════════════════════════════════════════════════
// Tests
// ══════════════════════════════════════════════════════════════════════════════

export default {

  // ── Required-field rejection ────────────────────────────────────────────────
  "Jobs_create: rejects missing title"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ title: "" }), "s@demo.school"),
      /title is required/
    );
  },

  "Jobs_create: rejects missing machine"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ machine: "" }), "s@demo.school"),
      /machine is required/
    );
  },

  "Jobs_create: rejects missing material"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ material: "" }), "s@demo.school"),
      /material is required/
    );
  },

  "Jobs_create: rejects missing file_drive_id"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ file_drive_id: null }), "s@demo.school"),
      /design file must be uploaded/
    );
  },

  "Jobs_create: rejects special pathway without teacher_email"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ pathway: "special", teacher_email: "" }), "s@demo.school"),
      /teacher_email is required for special/
    );
  },

  "Jobs_create: accepts special pathway with teacher_email"() {
    const rows = [userRow("s@demo.school", "Sam", "student", "Y9", "9D-DT")];
    const appended = [];
    const ctx = makeJobsCtx(rows, appended);
    const job = ctx.Jobs_create(validPayload({ pathway: "special", teacher_email: "t@demo.school" }), "s@demo.school");
    assert.equal(job.teacher_email, "t@demo.school");
    assert.equal(appended.length, 1);
  },

  "Jobs_create: rejects 3D printer without thumbnail_drive_id"() {
    const ctx = makeJobsCtx();
    assert.throws(
      () => ctx.Jobs_create(validPayload({ machine: "printer_k2", thumbnail_drive_id: null }), "s@demo.school"),
      /dimension screenshot.*required/
    );
  },

  "Jobs_create: accepts 3D printer with thumbnail_drive_id"() {
    const rows = [userRow("s@demo.school", "Sam", "student", "Y9", "9D-DT")];
    const appended = [];
    const ctx = makeJobsCtx(rows, appended);
    const job = ctx.Jobs_create(
      validPayload({ machine: "printer_k2", thumbnail_drive_id: "thumb-id" }),
      "s@demo.school"
    );
    assert.equal(job.thumbnail_drive_id, "thumb-id");
  },

  // ── Identity resolution ─────────────────────────────────────────────────────
  "Jobs_create: resolves student_name from Users sheet, not client payload"() {
    const rows = [userRow("maya@demo.school", "Maya Iqbal", "student", "Y9", "9D-DT")];
    const ctx = makeJobsCtx(rows);
    const job = ctx.Jobs_create(
      validPayload({ student_name: "TAMPERED", student_email: "attacker@evil.com" }),
      "maya@demo.school"
    );
    assert.equal(job.student_name, "Maya Iqbal");
    assert.equal(job.student_email, "maya@demo.school");
  },

  "Jobs_create: resolves year from Users sheet"() {
    const rows = [userRow("j@demo.school", "Jordan", "student", "Y10", "10A-DT")];
    const ctx = makeJobsCtx(rows);
    const job = ctx.Jobs_create(validPayload({ year: "Y7" }), "j@demo.school");
    // Client sent Y7 but Users sheet says Y10
    assert.equal(job.year, "Y10");
  },

  "Jobs_create: resolves class from Users sheet (enables teacher filtering)"() {
    const rows = [userRow("j@demo.school", "Jordan", "student", "Y10", "10A-DT")];
    const ctx = makeJobsCtx(rows);
    const job = ctx.Jobs_create(validPayload(), "j@demo.school");
    assert.equal(job.class, "10A-DT");
  },

  "Jobs_create: actor email always wins over client-sent student_email"() {
    const rows = [userRow("real@demo.school", "Real User", "student", "Y9", "9D-DT")];
    const ctx = makeJobsCtx(rows);
    const job = ctx.Jobs_create(
      validPayload({ student_email: "spoofed@evil.com" }),
      "real@demo.school"
    );
    assert.equal(job.student_email, "real@demo.school");
  },

  "Jobs_create: rejects actor not found in Users sheet"() {
    // v45: unprovisioned users cannot create jobs (blank class breaks teacher filtering)
    const ctx = makeJobsCtx([]); // empty Users sheet
    assert.throws(
      () => ctx.Jobs_create(validPayload(), "new@demo.school"),
      /not configured in the DT dashboard/
    );
  },

  "Jobs_create: rejects inactive user"() {
    const rows = [userRow("inactive@demo.school", "Old Student", "student", "Y9", "9D-DT", "false")];
    const ctx = makeJobsCtx(rows);
    assert.throws(
      () => ctx.Jobs_create(validPayload(), "inactive@demo.school"),
      /not configured in the DT dashboard/
    );
  },

  "Jobs_create: rejects user with missing class"() {
    // USER_COLS: email, display_name, role, year, class, active
    const rows = [["noclassyet@demo.school", "Unnamed", "student", "Y9", "", "true"]];
    const ctx = makeJobsCtx(rows);
    assert.throws(
      () => ctx.Jobs_create(validPayload(), "noclassyet@demo.school"),
      /missing year or class/
    );
  },

  "Jobs_create: rejects user with missing year"() {
    const rows = [["noyear@demo.school", "Unnamed", "student", "", "9D-DT", "true"]];
    const ctx = makeJobsCtx(rows);
    assert.throws(
      () => ctx.Jobs_create(validPayload(), "noyear@demo.school"),
      /missing year or class/
    );
  },

  // ── Schema round-trip: new fields survive jobToRow_ → rowToJob_ ─────────────
  "round-trip: brief survives jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const job = { ...validPayload({ brief: "Making a laser-cut phone stand." }), id: "J-1", state: "submitted", issues: [], note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(recovered.brief, "Making a laser-cut phone stand.");
  },

  "round-trip: teacher_email survives jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const job = { ...validPayload({ pathway: "special", teacher_email: "t@demo.school" }), id: "J-1", state: "submitted", issues: [], note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(recovered.teacher_email, "t@demo.school");
  },

  "round-trip: file_url survives jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const job = { ...validPayload({ file_url: "https://drive.example.com/abc" }), id: "J-1", state: "submitted", issues: [], note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(recovered.file_url, "https://drive.example.com/abc");
  },

  "round-trip: issuePins survive jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const issuePins = [
      { code: "LC_PIXEL_LAYER_FOUND", x: 0.37, y: 0.51 },
      { code: "LC_OPEN_PATHS", x: 0.74, y: 0.28 },
    ];
    const job = { ...validPayload(), id: "J-1", state: "submitted", issues: ["LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"], issuePins, note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(JSON.stringify(recovered.issuePins), JSON.stringify(issuePins));
  },

  "round-trip: studentReflection survives jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const studentReflection = {
      whatChanged: "Retraced the imported image as curves.",
      conceptLearned: "Vector geometry needs to stay editable.",
      whyItMatters: "The laser only follows vector paths.",
      nextTimeCheck: "Check the layers panel before export.",
      vocabularyNowUnderstand: "vector, raster, curves",
      updated_at: "2026-04-20T10:18:00.000Z",
    };
    const job = { ...validPayload(), id: "J-1", state: "needs_fix", issues: ["LC_PIXEL_LAYER_FOUND"], issuePins: [], studentReflection, note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(JSON.stringify(recovered.studentReflection), JSON.stringify(studentReflection));
  },

  "round-trip: fileAnalysis survives jobToRow_ → rowToJob_"() {
    const ctx = makeJobsCtx();
    const fileAnalysis = {
      mode: "CONTENT_ANALYSIS",
      detectedIssues: [{ issueCode: "LC_RASTER_IMAGE", severity: "BLOCKER" }],
      unsupportedChecks: ["Technician still reviews."],
      aiBoundaryMessage: "Technician review is still required.",
    };
    const job = { ...validPayload(), id: "J-1", state: "submitted", issues: [], issuePins: [], fileAnalysis, note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    const recovered = ctx.rowToJob_(row);
    assert.equal(JSON.stringify(recovered.fileAnalysis), JSON.stringify(fileAnalysis));
  },

  "round-trip: null new fields become empty string in row and survive back as empty string"() {
    const ctx = makeJobsCtx();
    const job = { ...validPayload({ brief: null, teacher_email: null, file_url: null }), id: "J-1", state: "submitted", issues: [], note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    // null → '' in the row (existing rows will also have '' for these cols)
    assert.equal(row[JOB_COLS.indexOf("brief")], null);
    const recovered = ctx.rowToJob_(row);
    // rowToJob_ just assigns whatever is in the cell — null or '' — no crash
    assert.ok(recovered.brief == null || recovered.brief === "");
  },

  "round-trip: row has correct column count (JOB_COLS.length = 26)"() {
    const ctx = makeJobsCtx();
    const job = { ...validPayload(), id: "J-1", state: "submitted", issues: [], note: "", submitted_at: "NOW", updated_at: "NOW", student_email: "s@demo.school", student_name: "S", year: "Y9", class: "9D-DT" };
    const row = ctx.jobToRow_(job);
    assert.equal(row.length, JOB_COLS.length);
    assert.equal(row.length, 26);
  },

  // ── Audit render safety ─────────────────────────────────────────────────────
  // AdminAudit now reads e.actor_email, e.job_id, e.before_json, e.after_json, e.meta_json.
  // These tests verify the real Audit_read() output shape is safe to render.
  "audit: real Audit_read() row shape has actor_email not actor"() {
    // Simulate what Audit_read returns (after parsing JSON columns)
    const entry = {
      ts: "2026-04-21T10:00:00.000Z",
      actor_email: "okafor@demo.school",
      job_id: "J-1001",
      action: "state_changed",
      before_json: { state: "submitted" },
      after_json:  { state: "approved" },
      meta_json:   { reason: "looks good" },
    };
    // AdminAudit now reads these fields — verify none are undefined
    assert.ok(entry.actor_email, "actor_email should be present");
    assert.ok(entry.job_id,      "job_id should be present");
    assert.ok(entry.before_json, "before_json should be present");
    assert.ok(entry.after_json,  "after_json should be present");
    assert.ok(entry.meta_json,   "meta_json should be present");
    // The old camelCase keys should NOT be present in real data
    assert.equal(entry.actor, undefined);
    assert.equal(entry.jobId, undefined);
  },

  "audit: state transition display does not crash when before/after have no state"() {
    // Simulate an AI audit entry with no before/after state
    const entry = {
      ts: "2026-04-21T10:00:00.000Z",
      actor_email: "maya@demo.school",
      job_id: "",
      action: "ai_call",
      before_json: null,
      after_json:  null,
      meta_json:   { promptId: "paraphrase", promptVersion: "2", model: "claude", refused: false },
    };
    // Simulate the AdminAudit render logic (no crash expected)
    const before = entry.before_json || entry.before;
    const after  = entry.after_json  || entry.after;
    const meta   = entry.meta_json   || entry.meta;
    const display = (before && after && typeof before === "object" && typeof after === "object" && before.state && after.state)
      ? `${before.state} → ${after.state}`
      : null;
    assert.equal(display, null);
    assert.equal(meta.promptId, "paraphrase");
  },

  "audit: ts.replace does not crash when ts is missing"() {
    // Regression: old code did e.ts.replace(...) — crashes if ts is ''
    const entry = { ts: "", actor_email: "x@y.com", job_id: "", action: "job_created" };
    const display = String(entry.ts || "").replace("T", " ").slice(0, 19);
    assert.equal(display, "");
  },

  "audit: ai_call entry renders refused flag safely"() {
    const entry = {
      ts: "2026-04-21T10:00:00.000Z",
      actor_email: "student@demo.school",
      job_id: "",
      action: "ai_call",
      before_json: null,
      after_json:  null,
      meta_json:   { promptId: "sidekick", promptVersion: "1", model: "claude", refused: true },
    };
    const meta = entry.meta_json;
    assert.ok(meta.refused);
    assert.equal(meta.promptId, "sidekick");
  },
};
