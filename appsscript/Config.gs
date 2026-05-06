/**
 * Config — constants + sheet column map.
 * All environment-specific values come from PropertiesService, not here.
 * Change SHEET_COLUMNS if the live v1 master sheet uses different column names.
 */

var SHEET_NAMES = {
  JOBS:  'Jobs',
  AUDIT: 'Audit',
  USERS: 'Users',
};

// Column order in the Jobs sheet. Must match row layout exactly.
// IMPORTANT: only append new columns at the end — inserting mid-list
// shifts every cell in every existing row and corrupts live data.
var JOB_COLS = [
  'id',
  'student_email',
  'student_name',
  'year',
  'class',
  'title',
  'pathway',         // 'dt' | 'special'
  'machine',
  'material',
  'file_drive_id',
  'thumbnail_drive_id',
  'submitted_at',
  'state',
  'reviewer_email',
  'issues_json',
  'note',
  'queue_pos',
  'progress',
  'due_back',
  'updated_at',
  // v44 additions — appended so existing rows keep working (empty string for old rows)
  'brief',          // student's design brief / intention
  'teacher_email',  // required for pathway === 'special'
  'file_url',       // public Drive URL shown as a hyperlink
  // v62 additions — persisted annotation pins for technician review
  'issue_pins_json', // optional JSON array of { code, x, y } preview markers
  // v75 additions — optional student revision reflection captured in the learning clinic
  'student_reflection_json', // optional JSON object with student reflection prompts + updated_at
  // v86 additions — bounded reference/content analysis summary for supported file evidence
  'file_analysis_json', // optional JSON object describing metadata/reference or supported content analysis
];

var AUDIT_COLS = ['ts', 'actor_email', 'job_id', 'action', 'before_json', 'after_json', 'meta_json'];
var USER_COLS  = ['email', 'display_name', 'role', 'year', 'class', 'active'];
var READYLOOP_DEMO_SUBMISSION_COLS = [
  'id',
  'timestamp',
  'data_mode',
  'student_display',
  'year',
  'class',
  'project_title',
  'machine',
  'material',
  'file_reference',
  'file_url',
  'design_intention',
  'pre_submit_issue_codes',
  'ai_summary',
  'status',
  'reviewer_notes',
  'email_preview_status',
  'file_analysis_json'
];

// Anthropic
var ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
var ANTHROPIC_VERSION = '2023-06-01';

// Ask sidekick per-user daily limit
var ASK_DAILY_LIMIT = 20;

// Workflow transitions — MUST match lib/state.jsx
// Server enforces. Client is advisory.
var TRANSITIONS = {
  submitted:     ['needs_fix', 'approved', 'rejected'],
  needs_fix:     ['submitted'],
  approved:      ['in_queue', 'rejected'],
  in_queue:      ['in_production', 'rejected'],
  in_production: ['completed', 'needs_fix'],
  completed:     [],
  rejected:      [],
};

function canTransition_(from, to) {
  return TRANSITIONS[from] && TRANSITIONS[from].indexOf(to) >= 0;
}

function openSpreadsheet_() {
  var id = getConfig_('READYLOOP_SHEET_ID', getConfig_('SHEET_ID_JOBS', ''));
  if (!id) throw new Error('READYLOOP_SHEET_ID or SHEET_ID_JOBS script property is not set.');
  return SpreadsheetApp.openById(id);
}

function ReadyLoop_sheetName_(name) {
  if (name === SHEET_NAMES.JOBS) return getConfig_('READYLOOP_SUBMISSIONS_SHEET_NAME', name);
  if (name === SHEET_NAMES.AUDIT) return getConfig_('READYLOOP_AUDIT_SHEET_NAME', name);
  return name;
}

function getSheet_(name) {
  var ss = openSpreadsheet_();
  var sheetName = ReadyLoop_sheetName_(name);
  var sh = ss.getSheetByName(sheetName);
  if (!sh) throw new Error('Sheet not found: ' + sheetName);
  return sh;
}

/**
 * Ensure all three sheets exist AND have every column in their respective
 * *_COLS arrays.  Safe to run repeatedly — never reorders or deletes columns.
 *
 * Migration behaviour for existing sheets:
 *   1. Read row-1 (header row).
 *   2. Determine which columns are missing (present in *_COLS but not in row-1).
 *   3. Append missing columns to the right of the last existing header.
 *
 * Running this again after the columns have been added is a no-op.
 *
 * Invoke from the Apps Script editor:  select "setup" and click ▶ Run.
 */
function ensureSheets_() {
  var ss = openSpreadsheet_();
  var need = [
    { name: ReadyLoop_sheetName_(SHEET_NAMES.JOBS),  cols: JOB_COLS },
    { name: ReadyLoop_sheetName_(SHEET_NAMES.AUDIT), cols: AUDIT_COLS },
    { name: SHEET_NAMES.USERS, cols: USER_COLS },
  ];
  need.forEach(function (n) {
    var sh = ss.getSheetByName(n.name);
    if (!sh) {
      // Brand new sheet — create and write header in one go.
      sh = ss.insertSheet(n.name);
      sh.appendRow(n.cols);
      sh.setFrozenRows(1);
    } else {
      // Existing sheet — migrate any missing headers.
      ensureSheetHeaders_(sh, n.cols);
    }
  });
}

/**
 * Append any columns that are in `expectedCols` but missing from row 1 of `sh`.
 * Preserves existing column order and all data rows untouched.
 *
 * @param {Sheet}    sh           The Apps Script Sheet object.
 * @param {string[]} expectedCols The full ordered list of column names (e.g. JOB_COLS).
 */
function ensureSheetHeaders_(sh, expectedCols) {
  var lastCol = sh.getLastColumn();

  // Read existing headers (row 1).  If the sheet is completely empty treat as [].
  var existingHeaders = lastCol > 0
    ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
    : [];

  // Collect columns that aren't present at all in row 1.
  var missing = expectedCols.filter(function (col) {
    return existingHeaders.indexOf(col) < 0;
  });

  if (missing.length === 0) return;  // Nothing to do.

  // Write missing headers starting right after the last existing column.
  var startCol = lastCol + 1;
  sh.getRange(1, startCol, 1, missing.length).setValues([missing]);

  // Freeze row 1 if it wasn't already.
  if (sh.getFrozenRows() < 1) sh.setFrozenRows(1);
}

function ReadyLoop_requireSheetHeaders_(sh, expectedCols, label) {
  if (!sh) throw new Error('Sheet is missing: ' + label);
  var lastCol = sh.getLastColumn();
  var existingHeaders = lastCol > 0
    ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
    : [];
  var missing = expectedCols.filter(function (col) {
    return existingHeaders.indexOf(col) < 0;
  });
  if (missing.length) {
    throw new Error('ReadyLoop ' + label + ' sheet missing headers: ' + missing.join(', ') + '. Run setup() before staff pilot.');
  }
}
