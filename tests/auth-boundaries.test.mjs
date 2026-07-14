/**
 * Tests for server-side auth boundary logic.
 *
 * We extract and run the pure-JS portions of Auth.gs and Jobs.gs in a
 * Node.js VM context, stubbing the Google Apps Script globals so we can
 * test role resolution and job-scoping rules without a live spreadsheet.
 */

import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";

// ── Build a minimal stub of the Apps Script environment ──────────────────────

function makeCtx(userRows, jobRows) {
  const ctx = {
    // Stub getSheet_: returns a fake sheet whose data we control.
    getSheet_: (name) => ({
      getLastRow: () => (name === "Users" ? userRows.length + 1 : jobRows.length + 1),
      getRange: (startRow, startCol, numRows, numCols) => ({
        getValues: () => {
          const data = name === "Users" ? userRows : jobRows;
          return data.slice(startRow - 2, startRow - 2 + numRows);
        },
      }),
    }),
    // Constants that Config.gs would set
    SHEET_NAMES: { JOBS: "Jobs", AUDIT: "Audit", USERS: "Users" },
    VALID_ROLES: ["student", "teacher", "technician", "admin"],
    USER_COLS:   ["email", "display_name", "role", "year", "class", "active"],
    JOB_COLS: [
      "id", "student_email", "student_name", "year", "class", "title",
      "pathway", "machine", "material", "file_drive_id", "thumbnail_drive_id",
      "submitted_at", "state", "reviewer_email", "issues_json", "note",
      "queue_pos", "progress", "due_back", "updated_at",
      "student_reflection_json",
      "file_analysis_json",
    ],
    // Stub canTransition_
    canTransition_: () => true,
    // Stub Audit_append (no-op)
    Audit_append: () => {},
  };
  return ctx;
}

// ── Inline the pure logic from Auth.gs + Jobs.gs ─────────────────────────────
// We copy only the functions that have NO GS-specific API calls. Any function
// that calls SpreadsheetApp etc. is replaced by the stub above.

const AUTH_SRC = `
function Auth_resolveRole(email) {
  if (!email) return 'student';
  var user = Auth_findUser_(email);
  if (!user) return 'student';
  if (String(user.active).toLowerCase() === 'false') return 'student';
  return VALID_ROLES.indexOf(user.role) >= 0 ? user.role : 'student';
}

function Auth_requireRole_(actor) {
  var allowed = Array.prototype.slice.call(arguments, 1);
  var role = Auth_resolveRole(actor);
  if (allowed.indexOf(role) < 0) {
    throw new Error(
      'Forbidden: ' + actor + ' has role "' + role +
      '" but operation requires one of: ' + allowed.join(', ')
    );
  }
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

const JOBS_SRC = `
function rowToJob_(row) {
  var job = {};
  for (var i = 0; i < JOB_COLS.length; i++) job[JOB_COLS[i]] = row[i];
  try { job.issues = job.issues_json ? JSON.parse(job.issues_json) : []; } catch(e) { job.issues = []; }
  try { job.studentReflection = job.student_reflection_json ? JSON.parse(job.student_reflection_json) : null; } catch(e) { job.studentReflection = null; }
  try { job.fileAnalysis = job.file_analysis_json ? JSON.parse(job.file_analysis_json) : null; } catch(e) { job.fileAnalysis = null; }
  delete job.issues_json;
  delete job.student_reflection_json;
  delete job.file_analysis_json;
  return job;
}

function Jobs_list(actor) {
  var role = Auth_resolveRole(actor);
  if (!actor || actor === 'anonymous@public') return [];
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, JOB_COLS.length).getValues();
  var all = values.map(rowToJob_);
  if (role === 'student') {
    return all.filter(function (j) { return j.student_email === actor; });
  }
  if (role === 'teacher') {
    var user = Auth_findUser_(actor);
    if (!user || !user.class) return [];
    var myClass = String(user.class);
    return all.filter(function (j) { return j.class === myClass; });
  }
  return all;
}

function Jobs_get(id, actor) {
  var list = Jobs_list(actor);
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}
`;

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeUserRow(email, role, cls, active = true) {
  // USER_COLS: ['email', 'display_name', 'role', 'year', 'class', 'active']
  return [email, email.split("@")[0], role, "Y9", cls || "", String(active)];
}

function makeJobRow(id, studentEmail, cls, state) {
  // JOB_COLS position: id=0, student_email=1, class=4, state=12
  const row = new Array(20).fill("");
  row[0]  = id;
  row[1]  = studentEmail;
  row[4]  = cls;
  row[12] = state;
  return row;
}

function buildCtxWith(userRows, jobRows) {
  const ctx = makeCtx(userRows, jobRows);
  runInContext(AUTH_SRC, createContext(ctx));
  runInContext(JOBS_SRC, createContext(ctx));
  return ctx;
}

function run(src, ctx) {
  runInContext(src, createContext(ctx));
}

// ── Test suite ────────────────────────────────────────────────────────────────

export default {

  // ── Auth_resolveRole ──────────────────────────────────────────────────────

  "Auth_resolveRole: unknown email defaults to student"() {
    const ctx = makeCtx([], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("nobody@demo.school"), "student");
  },

  "Auth_resolveRole: null / undefined email defaults to student"() {
    const ctx = makeCtx([], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole(null), "student");
    assert.equal(ctx.Auth_resolveRole(undefined), "student");
    assert.equal(ctx.Auth_resolveRole(""), "student");
  },

  "Auth_resolveRole: anonymous@public sentinel is student"() {
    const ctx = makeCtx([], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("anonymous@public"), "student");
  },

  "Auth_resolveRole: resolves known technician"() {
    const ctx = makeCtx([makeUserRow("tech@demo.school", "technician")], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("tech@demo.school"), "technician");
  },

  "Auth_resolveRole: resolves known admin"() {
    const ctx = makeCtx([makeUserRow("admin@demo.school", "admin")], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("admin@demo.school"), "admin");
  },

  "Auth_resolveRole: inactive user resolves to student"() {
    const ctx = makeCtx([makeUserRow("gone@demo.school", "technician", "", false)], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("gone@demo.school"), "student");
  },

  "Auth_resolveRole: unrecognised role string defaults to student"() {
    const ctx = makeCtx([["weird@demo.school", "Weird", "superadmin", "Y9", "", "true"]], []);
    run(AUTH_SRC, ctx);
    assert.equal(ctx.Auth_resolveRole("weird@demo.school"), "student");
  },

  // ── Auth_requireRole_ ─────────────────────────────────────────────────────

  "Auth_requireRole_: student cannot pass admin check"() {
    const ctx = makeCtx([], []);
    run(AUTH_SRC, ctx);
    assert.throws(
      () => ctx.Auth_requireRole_("nobody@demo.school", "admin"),
      /Forbidden/
    );
  },

  "Auth_requireRole_: admin passes admin check"() {
    const ctx = makeCtx([makeUserRow("admin@demo.school", "admin")], []);
    run(AUTH_SRC, ctx);
    assert.doesNotThrow(() => ctx.Auth_requireRole_("admin@demo.school", "admin"));
  },

  "Auth_requireRole_: technician passes technician|admin check"() {
    const ctx = makeCtx([makeUserRow("tech@demo.school", "technician")], []);
    run(AUTH_SRC, ctx);
    assert.doesNotThrow(() => ctx.Auth_requireRole_("tech@demo.school", "technician", "admin"));
  },

  "Auth_requireRole_: anonymous public cannot pass any privileged check"() {
    const ctx = makeCtx([], []);
    run(AUTH_SRC, ctx);
    for (const role of ["admin", "technician", "teacher"]) {
      assert.throws(
        () => ctx.Auth_requireRole_("anonymous@public", role),
        /Forbidden/,
        `anonymous@public should not pass ${role} check`
      );
    }
  },

  // ── Jobs_list scoping ─────────────────────────────────────────────────────

  "Jobs_list: anonymous@public sees empty list"() {
    const users = [];
    const jobs  = [makeJobRow("J-1", "maya@demo.school", "9D-DT", "submitted")];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("anonymous@public");
    assert.equal(result.length, 0);
  },

  "Jobs_list: student sees only their own jobs"() {
    const users = [makeUserRow("maya@demo.school", "student", "9D-DT")];
    const jobs  = [
      makeJobRow("J-1", "maya@demo.school",  "9D-DT", "submitted"),
      makeJobRow("J-2", "other@demo.school", "9D-DT", "submitted"),
    ];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("maya@demo.school");
    assert.equal(result.length, 1);
    assert.equal(result[0].id, "J-1");
  },

  "Jobs_list: student cannot see other students' jobs"() {
    const users = [
      makeUserRow("maya@demo.school",  "student", "9D-DT"),
      makeUserRow("other@demo.school", "student", "9D-DT"),
    ];
    const jobs = [
      makeJobRow("J-1", "maya@demo.school",  "9D-DT", "submitted"),
      makeJobRow("J-2", "other@demo.school", "9D-DT", "submitted"),
      makeJobRow("J-3", "other@demo.school", "9D-DT", "needs_fix"),
    ];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("maya@demo.school");
    assert.equal(result.length, 1);
    assert.ok(result.every(j => j.student_email === "maya@demo.school"));
  },

  "Jobs_list: teacher sees only their class"() {
    const users = [
      makeUserRow("teacher@demo.school", "teacher", "9D-DT"),
      makeUserRow("maya@demo.school",    "student", "9D-DT"),
      makeUserRow("other@demo.school",   "student", "10A-DT"),
    ];
    const jobs = [
      makeJobRow("J-1", "maya@demo.school",  "9D-DT",  "submitted"),
      makeJobRow("J-2", "other@demo.school", "10A-DT", "submitted"),
    ];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("teacher@demo.school");
    assert.equal(result.length, 1);
    assert.equal(result[0].class, "9D-DT");
  },

  "Jobs_list: technician sees all jobs"() {
    const users = [makeUserRow("tech@demo.school", "technician")];
    const jobs  = [
      makeJobRow("J-1", "maya@demo.school",  "9D-DT",  "submitted"),
      makeJobRow("J-2", "other@demo.school", "10A-DT", "needs_fix"),
    ];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("tech@demo.school");
    assert.equal(result.length, 2);
  },

  "Jobs_list: admin sees all jobs"() {
    const users = [makeUserRow("admin@demo.school", "admin")];
    const jobs  = [
      makeJobRow("J-1", "maya@demo.school",  "9D-DT",  "submitted"),
      makeJobRow("J-2", "other@demo.school", "10A-DT", "completed"),
    ];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_list("admin@demo.school");
    assert.equal(result.length, 2);
  },

  // ── Jobs_get scoping ──────────────────────────────────────────────────────

  "Jobs_get: student cannot retrieve another student's job by ID"() {
    const users = [
      makeUserRow("maya@demo.school",  "student", "9D-DT"),
      makeUserRow("other@demo.school", "student", "9D-DT"),
    ];
    const jobs = [makeJobRow("J-2", "other@demo.school", "9D-DT", "submitted")];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_get("J-2", "maya@demo.school");
    assert.equal(result, null, "cross-student job lookup must return null");
  },

  "Jobs_get: student can retrieve their own job by ID"() {
    const users = [makeUserRow("maya@demo.school", "student", "9D-DT")];
    const jobs  = [makeJobRow("J-1", "maya@demo.school", "9D-DT", "needs_fix")];
    const ctx = makeCtx(users, jobs);
    run(AUTH_SRC, ctx);
    run(JOBS_SRC, ctx);
    const result = ctx.Jobs_get("J-1", "maya@demo.school");
    assert.ok(result !== null);
    assert.equal(result.id, "J-1");
  },

};
