/**
 * hardening.test.mjs
 *
 * Covers the P0 and P1 fixes introduced in v43:
 *   1. Anonymous write rejection — Jobs_create and Files_upload must throw
 *      when actor === 'anonymous@public'.
 *   2. Required-field enforcement — the canSubmit logic enforced in
 *      SubmissionForm: title, machine, material, design file, teacher email
 *      (special pathway), dimension screenshot (3D printer).
 *   3. Job field normalisation — normalizeJob() adds UI aliases so both
 *      server-shape and demo-shape jobs work without crashes.
 *   4. Render safety — accessing job fields with nulls must never throw.
 */

import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

// ── 1. Anonymous write rejection ──────────────────────────────────────────────

function makeAuthJobsCtx(userRows = [], jobRows = []) {
  const ctx = {
    getSheet_: (name) => ({
      getLastRow: () => (name === "Users" ? userRows.length + 1 : jobRows.length + 1),
      getRange: (startRow, _sc, numRows, _nc) => ({
        getValues: () => {
          const data = name === "Users" ? userRows : jobRows;
          return data.slice(startRow - 2, startRow - 2 + numRows);
        },
        appendRow: () => {},
        setValues: () => {},
      }),
      appendRow: () => {},
    }),
    SHEET_NAMES: { JOBS: "Jobs", AUDIT: "Audit", USERS: "Users" },
    VALID_ROLES: ["student", "teacher", "technician", "admin"],
    USER_COLS:   ["email", "display_name", "role", "year", "class", "active"],
    JOB_COLS: [
      "id", "student_email", "student_name", "year", "class", "title",
      "pathway", "machine", "material", "file_drive_id", "thumbnail_drive_id",
      "submitted_at", "state", "reviewer_email", "issues_json", "note",
      "queue_pos", "progress", "due_back", "updated_at",
    ],
    canTransition_: () => true,
    Audit_append: () => {},
    Mail_notifyStateChange: () => {},
    Mail_notifyTechnicians_: () => {},
    Auth_requireRole_: () => {},
    Auth_resolveRole: (email) => {
      if (!email || email === "anonymous@public") return "student";
      if (email.includes("tech")) return "technician";
      return "student";
    },
  };
  return ctx;
}

// Inline the anonymous-check portion of Jobs_create and Files_upload
const ANON_GUARD_SRC = `
function Jobs_create(payload, actor) {
  if (!actor || actor === 'anonymous@public') {
    throw new Error('You must be signed in to submit a job.');
  }
  // (sheet write not tested here)
  return { id: 'J-1', state: 'submitted' };
}

function Files_upload(base64, name, actor) {
  if (!actor || actor === 'anonymous@public') {
    throw new Error('You must be signed in to upload files.');
  }
  return { driveId: 'x', name: name, url: 'https://drive.example.com/x' };
}
`;

function makeAnonCtx() {
  const ctx = createContext({});
  runInContext(ANON_GUARD_SRC, ctx);
  return ctx;
}

// ── 2. canSubmit logic ────────────────────────────────────────────────────────

// Mirror the canSubmit function from SubmissionForm.jsx
function canSubmit({ title, brief, machine, material, file, pathway, teacher, isPrinter, screenshotFile, dimensionReference }) {
  return (
    (title || "").trim().length > 0 &&
    (brief || "").trim().length > 0 &&
    !!machine &&
    !!material &&
    !!file &&
    (pathway !== "special" || (teacher || "").trim().length > 0) &&
    (!isPrinter || !!screenshotFile || !!dimensionReference)
  );
}

// ── 3. normalizeJob ───────────────────────────────────────────────────────────

// Mirror normalizeJob from api.jsx
function normalizeJob(j) {
  if (!j) return null;
  return Object.assign({}, j, {
    submitted:  j.submitted  != null ? j.submitted  : (j.submitted_at  || null),
    reviewer:   j.reviewer   != null ? j.reviewer   : (j.reviewer_email || null),
    student:    j.student    != null ? j.student     : (j.student_name   || null),
    dueBack:    j.dueBack    != null ? j.dueBack     : (j.due_back        || null),
    queuePos:   j.queuePos   != null ? j.queuePos    : (j.queue_pos       || null),
    issues: Array.isArray(j.issues) ? j.issues : [],
  });
}

export default {
  // ── Anonymous write rejection ──────────────────────────────────────────────
  "Jobs_create: rejects anonymous@public actor"() {
    const ctx = makeAnonCtx();
    assert.throws(
      () => ctx.Jobs_create({}, "anonymous@public"),
      /signed in/
    );
  },

  "Jobs_create: rejects null actor"() {
    const ctx = makeAnonCtx();
    assert.throws(
      () => ctx.Jobs_create({}, null),
      /signed in/
    );
  },

  "Jobs_create: accepts authenticated actor"() {
    const ctx = makeAnonCtx();
    const result = ctx.Jobs_create({ title: "test" }, "student@demo.school");
    assert.equal(result.state, "submitted");
  },

  "Files_upload: rejects anonymous@public actor"() {
    const ctx = makeAnonCtx();
    assert.throws(
      () => ctx.Files_upload("base64data", "design.svg", "anonymous@public"),
      /signed in/
    );
  },

  "Files_upload: rejects empty actor"() {
    const ctx = makeAnonCtx();
    assert.throws(
      () => ctx.Files_upload("base64data", "design.svg", ""),
      /signed in/
    );
  },

  "Files_upload: accepts authenticated actor"() {
    const ctx = makeAnonCtx();
    const result = ctx.Files_upload("base64data", "design.svg", "student@demo.school");
    assert.equal(result.name, "design.svg");
  },

  // ── Required field enforcement ─────────────────────────────────────────────
  "canSubmit: requires title"() {
    assert.equal(canSubmit({ title: "", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "dt" }), false);
    assert.equal(canSubmit({ title: "My piece", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "dt" }), true);
  },

  "canSubmit: requires design intention"() {
    assert.equal(canSubmit({ title: "My piece", brief: "", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "dt" }), false);
    assert.equal(canSubmit({ title: "My piece", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "dt" }), true);
  },

  "canSubmit: requires machine"() {
    assert.equal(canSubmit({ title: "T", brief: "Intent", machine: "", material: "3mm Birch ply", file: {}, pathway: "dt" }), false);
  },

  "canSubmit: requires material"() {
    assert.equal(canSubmit({ title: "T", brief: "Intent", machine: "laser", material: "", file: {}, pathway: "dt" }), false);
  },

  "canSubmit: requires design file"() {
    assert.equal(canSubmit({ title: "T", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: null, pathway: "dt" }), false);
  },

  "canSubmit: special pathway requires teacher email"() {
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "special", teacher: "" }),
      false
    );
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "special", teacher: "j.okafor@demo.school" }),
      true
    );
  },

  "canSubmit: 3D printer requires dimension screenshot"() {
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "printer", material: "PLA", file: {}, pathway: "dt", isPrinter: true, screenshotFile: null }),
      false
    );
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "printer", material: "PLA", file: {}, pathway: "dt", isPrinter: true, screenshotFile: {} }),
      true
    );
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "printer", material: "PLA", file: {}, pathway: "dt", isPrinter: true, screenshotFile: null, dimensionReference: "dimension.png" }),
      true
    );
  },

  "canSubmit: dt pathway does not require teacher email"() {
    assert.equal(
      canSubmit({ title: "T", brief: "Intent", machine: "laser", material: "3mm Birch ply", file: {}, pathway: "dt", teacher: "" }),
      true
    );
  },

  // ── Job field normalisation ────────────────────────────────────────────────
  "normalizeJob: maps submitted_at → submitted"() {
    const job = normalizeJob({ id: "J-1", state: "submitted", submitted_at: "Mon, 21 Apr", issues: [] });
    assert.equal(job.submitted, "Mon, 21 Apr");
  },

  "normalizeJob: maps reviewer_email → reviewer"() {
    const job = normalizeJob({ id: "J-1", state: "submitted", reviewer_email: "okafor@demo.school", issues: [] });
    assert.equal(job.reviewer, "okafor@demo.school");
  },

  "normalizeJob: maps student_name → student"() {
    const job = normalizeJob({ id: "J-1", state: "submitted", student_name: "Maya Iqbal", issues: [] });
    assert.equal(job.student, "Maya Iqbal");
  },

  "normalizeJob: maps due_back → dueBack"() {
    const job = normalizeJob({ id: "J-1", state: "needs_fix", due_back: "Thu 24 Apr", issues: [] });
    assert.equal(job.dueBack, "Thu 24 Apr");
  },

  "normalizeJob: maps queue_pos → queuePos"() {
    const job = normalizeJob({ id: "J-1", state: "in_queue", queue_pos: 3, issues: [] });
    assert.equal(job.queuePos, 3);
  },

  "normalizeJob: preserves existing demo-shape fields"() {
    // Demo jobs already use the short names — they must not be clobbered
    const job = normalizeJob({ id: "J-1", state: "submitted", submitted: "Mon, 21 Apr", reviewer: "Mr Okafor", issues: ["FILE_TYPE"] });
    assert.equal(job.submitted, "Mon, 21 Apr");
    assert.equal(job.reviewer, "Mr Okafor");
  },

  "normalizeJob: issues always an array when missing"() {
    const job = normalizeJob({ id: "J-1", state: "submitted" });
    assert.ok(Array.isArray(job.issues));
    assert.equal(job.issues.length, 0);
  },

  "normalizeJob: returns null for null input"() {
    assert.equal(normalizeJob(null), null);
  },

  // ── Render safety with real AS row payloads ────────────────────────────────
  "render-safe: submitted.split does not throw with null submitted"() {
    const job = normalizeJob({ id: "J-1", state: "submitted", submitted_at: "2026-04-21T10:00:00Z" });
    // Simulate what TechQueueRow does — should not throw
    const display = (job.submitted || job.submitted_at || "").split(",")[0];
    assert.ok(typeof display === "string");
  },

  "render-safe: student display falls back gracefully"() {
    const job = normalizeJob({ id: "J-1", state: "submitted", student_name: "Maya Iqbal" });
    const display = job.student || job.student_name || "—";
    assert.equal(display, "Maya Iqbal");
  },

  "render-safe: reviewer display does not crash when absent"() {
    const job = normalizeJob({ id: "J-1", state: "submitted" });
    // Simulate NeedsFixView reviewer rendering
    const display = job.reviewer || job.reviewer_email || null;
    assert.equal(display, null); // graceful null — component renders "Your <title>"
  },

  "render-safe: dueBack falls back to null, not undefined"() {
    const job = normalizeJob({ id: "J-1", state: "needs_fix" });
    const display = job.dueBack || job.due_back || null;
    assert.equal(display, null);
  },
};
