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
];

var AUDIT_COLS = ['ts', 'actor_email', 'job_id', 'action', 'before_json', 'after_json', 'meta_json'];
var USER_COLS  = ['email', 'display_name', 'role', 'year', 'class', 'active'];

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
  var id = getConfig_('SHEET_ID_JOBS', '');
  if (!id) throw new Error('SHEET_ID_JOBS script property is not set.');
  return SpreadsheetApp.openById(id);
}

function getSheet_(name) {
  var ss = openSpreadsheet_();
  var sh = ss.getSheetByName(name);
  if (!sh) throw new Error('Sheet not found: ' + name);
  return sh;
}

function ensureSheets_() {
  var ss = openSpreadsheet_();
  var need = [
    { name: SHEET_NAMES.JOBS,  cols: JOB_COLS },
    { name: SHEET_NAMES.AUDIT, cols: AUDIT_COLS },
    { name: SHEET_NAMES.USERS, cols: USER_COLS },
  ];
  need.forEach(function (n) {
    var sh = ss.getSheetByName(n.name);
    if (!sh) {
      sh = ss.insertSheet(n.name);
      sh.appendRow(n.cols);
      sh.setFrozenRows(1);
    }
  });
}
