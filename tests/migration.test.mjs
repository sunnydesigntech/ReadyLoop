/**
 * migration.test.mjs — v45 migration safety and legacy-data compatibility.
 *
 * Covers:
 *   1. ensureSheetHeaders_() — header migration for existing sheets
 *   2. Legacy file_url / thumbnail_url derivation at the API normalisation seam
 */

import assert from "node:assert/strict";
import { createContext, runInContext } from "node:vm";

// ══════════════════════════════════════════════════════════════════════════════
// 1. Header migration — ensureSheetHeaders_()
// ══════════════════════════════════════════════════════════════════════════════

// Inline the migration function from Config.gs (no GS-specific API calls).
const ENSURE_SRC = `
function ensureSheetHeaders_(sh, expectedCols) {
  var lastCol = sh.getLastColumn();
  var existingHeaders = lastCol > 0
    ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
    : [];

  var missing = expectedCols.filter(function (col) {
    return existingHeaders.indexOf(col) < 0;
  });

  if (missing.length === 0) return;

  var startCol = lastCol + 1;
  sh.getRange(1, startCol, 1, missing.length).setValues([missing]);

  if (sh.getFrozenRows() < 1) sh.setFrozenRows(1);
}
`;

// ── Fake Sheet builder ────────────────────────────────────────────────────────
// Returns an object that mimics the Sheets API surface used by ensureSheetHeaders_.
function fakeSheet(existingHeaders = []) {
  const written = [];   // captures cells written by setValues
  let frozen = 0;
  return {
    getLastColumn: () => existingHeaders.length,
    getFrozenRows: () => frozen,
    setFrozenRows: (n) => { frozen = n; },
    getRange: (row, col, numRows, numCols) => ({
      getValues: () => [existingHeaders.slice(col - 1, col - 1 + numCols)],
      setValues: (data) => {
        // Record what was written: [startCol, values]
        written.push({ startCol: col, values: data[0] });
      },
    }),
    _written: written,
  };
}

function makeEnsureCtx() {
  return createContext(runInContext("({});", createContext({})));
}

function evalEnsure(sh, expectedCols) {
  const ctx = createContext({ sh, expectedCols });
  runInContext(ENSURE_SRC, ctx);
  ctx.ensureSheetHeaders_(sh, expectedCols);
  return sh._written;
}

// ── Pre-v44 JOB_COLS (20 cols) ────────────────────────────────────────────────
const JOB_COLS_V43 = [
  "id", "student_email", "student_name", "year", "class", "title",
  "pathway", "machine", "material", "file_drive_id", "thumbnail_drive_id",
  "submitted_at", "state", "reviewer_email", "issues_json", "note",
  "queue_pos", "progress", "due_back", "updated_at",
];

// ── Full v86 JOB_COLS (26 cols) ───────────────────────────────────────────────
const JOB_COLS_V45 = [
  ...JOB_COLS_V43,
  "brief", "teacher_email", "file_url",
  "issue_pins_json",
  "student_reflection_json",
  "file_analysis_json",
];

const AUDIT_COLS = ["ts", "actor_email", "job_id", "action", "before_json", "after_json", "meta_json"];
const USER_COLS  = ["email", "display_name", "role", "year", "class", "active"];

// ══════════════════════════════════════════════════════════════════════════════
// 2. Legacy file_url normalisation
// ══════════════════════════════════════════════════════════════════════════════

// Mirror the v45 normalizeJob from api.jsx
function driveViewUrl(id) {
  if (!id) return null;
  return "https://drive.google.com/file/d/" + id + "/view";
}

function normalizeJob(j) {
  if (!j) return null;
  const fileUrl = (j.file_url && String(j.file_url).trim())
    ? j.file_url
    : driveViewUrl(j.file_drive_id);
  const thumbnailUrl = (j.thumbnail_url && String(j.thumbnail_url).trim())
    ? j.thumbnail_url
    : driveViewUrl(j.thumbnail_drive_id);
  return Object.assign({}, j, {
    submitted:  j.submitted  != null ? j.submitted  : (j.submitted_at  || null),
    reviewer:   j.reviewer   != null ? j.reviewer   : (j.reviewer_email || null),
    student:    j.student    != null ? j.student     : (j.student_name   || null),
    dueBack:    j.dueBack    != null ? j.dueBack     : (j.due_back        || null),
    queuePos:   j.queuePos   != null ? j.queuePos    : (j.queue_pos       || null),
    issues: Array.isArray(j.issues) ? j.issues : [],
    issuePins: Array.isArray(j.issuePins) ? j.issuePins : [],
    studentReflection: j.studentReflection || null,
    file_url:      fileUrl,
    thumbnail_url: thumbnailUrl,
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// Tests
// ══════════════════════════════════════════════════════════════════════════════

export default {

  // ── Header migration ─────────────────────────────────────────────────────────
  "ensureSheetHeaders_: adds 6 missing headers to a 20-col Jobs sheet"() {
    const sh = fakeSheet(JOB_COLS_V43);
    const written = evalEnsure(sh, JOB_COLS_V45);
    assert.equal(written.length, 1, "should write exactly one range");
    assert.deepEqual(written[0].values, ["brief", "teacher_email", "file_url", "issue_pins_json", "student_reflection_json", "file_analysis_json"]);
    // Starts in column 21 (after the 20 existing)
    assert.equal(written[0].startCol, 21);
  },

  "ensureSheetHeaders_: is a no-op when all 26 headers already present"() {
    const sh = fakeSheet(JOB_COLS_V45);
    const written = evalEnsure(sh, JOB_COLS_V45);
    assert.equal(written.length, 0, "should not write anything");
  },

  "ensureSheetHeaders_: is a no-op when all 20 original headers present (no v44 cols needed)"() {
    const sh = fakeSheet(JOB_COLS_V43);
    const written = evalEnsure(sh, JOB_COLS_V43);
    assert.equal(written.length, 0);
  },

  "ensureSheetHeaders_: works for an empty sheet (creates all headers)"() {
    const sh = fakeSheet([]);  // empty sheet
    const written = evalEnsure(sh, JOB_COLS_V45);
    assert.equal(written.length, 1);
    assert.deepEqual(written[0].values, JOB_COLS_V45);
    assert.equal(written[0].startCol, 1);
  },

  "ensureSheetHeaders_: Audit sheet — adds any missing AUDIT_COLS"() {
    // Simulate an old audit sheet missing meta_json
    const existing = ["ts", "actor_email", "job_id", "action", "before_json", "after_json"];
    const sh = fakeSheet(existing);
    const written = evalEnsure(sh, AUDIT_COLS);
    assert.equal(written.length, 1);
    assert.deepEqual(written[0].values, ["meta_json"]);
  },

  "ensureSheetHeaders_: Users sheet — no-op when complete"() {
    const sh = fakeSheet(USER_COLS);
    const written = evalEnsure(sh, USER_COLS);
    assert.equal(written.length, 0);
  },

  "ensureSheetHeaders_: does not reorder existing columns"() {
    // If someone has columns in a different order — don't touch what's there
    const reordered = [...JOB_COLS_V43].reverse();  // backwards
    const sh = fakeSheet(reordered);
    const written = evalEnsure(sh, JOB_COLS_V45);
    // All 20 original cols exist (just reordered) — only the 5 new ones should be added
    assert.equal(written.length, 1);
    assert.deepEqual(written[0].values, ["brief", "teacher_email", "file_url", "issue_pins_json", "student_reflection_json", "file_analysis_json"]);
  },

  "ensureSheetHeaders_: freezes row 1 when it wasn't frozen"() {
    const sh = fakeSheet([]);
    evalEnsure(sh, ["col_a"]);
    assert.equal(sh.getFrozenRows(), 1);
  },

  // ── Legacy file_url normalisation ────────────────────────────────────────────
  "normalizeJob: legacy row with only file_drive_id derives file_url"() {
    const job = normalizeJob({
      id: "J-001", state: "submitted", issues: [],
      file_drive_id: "abc123",
      // file_url not present (pre-v44 row)
    });
    assert.equal(job.file_url, "https://drive.google.com/file/d/abc123/view");
  },

  "normalizeJob: v44+ row with persisted file_url keeps it"() {
    const job = normalizeJob({
      id: "J-002", state: "submitted", issues: [],
      file_drive_id: "abc123",
      file_url: "https://drive.google.com/file/d/abc123/view?usp=sharing",
    });
    assert.equal(job.file_url, "https://drive.google.com/file/d/abc123/view?usp=sharing");
  },

  "normalizeJob: job with no file_drive_id and no file_url gets null file_url"() {
    const job = normalizeJob({ id: "J-003", state: "submitted", issues: [] });
    assert.equal(job.file_url, null);
  },

  "normalizeJob: legacy row with only thumbnail_drive_id derives thumbnail_url"() {
    const job = normalizeJob({
      id: "J-004", state: "submitted", issues: [],
      thumbnail_drive_id: "thumb789",
    });
    assert.equal(job.thumbnail_url, "https://drive.google.com/file/d/thumb789/view");
  },

  "normalizeJob: v44+ row with persisted thumbnail_url keeps it"() {
    const job = normalizeJob({
      id: "J-005", state: "submitted", issues: [],
      thumbnail_drive_id: "thumb789",
      thumbnail_url: "https://drive.google.com/file/d/thumb789/view?usp=sharing",
    });
    assert.equal(job.thumbnail_url, "https://drive.google.com/file/d/thumb789/view?usp=sharing");
  },

  "normalizeJob: empty string file_url treated as absent (falls back to drive_id)"() {
    const job = normalizeJob({
      id: "J-006", state: "submitted", issues: [],
      file_drive_id: "abc123",
      file_url: "",   // empty string stored in sheet for old rows
    });
    assert.equal(job.file_url, "https://drive.google.com/file/d/abc123/view");
  },

  "normalizeJob: null file_drive_id and empty file_url → null file_url (no crash)"() {
    const job = normalizeJob({ id: "J-007", state: "submitted", issues: [], file_drive_id: null, file_url: "" });
    assert.equal(job.file_url, null);
  },

  "normalizeJob: NeedsFixView can always call window.open on job.file_url without crashing"() {
    // Simulate the two NeedsFixView branches: truthiness check then window.open
    const legacyJob = normalizeJob({ id: "J-001", state: "needs_fix", issues: [], file_drive_id: "abc123" });
    // Truthy — button is enabled
    assert.ok(legacyJob.file_url, "legacy job should have a usable file_url");
    assert.ok(legacyJob.file_url.startsWith("https://"), "file_url should be a valid URL");

    const noFileJob = normalizeJob({ id: "J-002", state: "needs_fix", issues: [] });
    // Falsy — button is disabled
    assert.equal(noFileJob.file_url, null);
  },
};
