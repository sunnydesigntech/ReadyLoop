/**
 * Jobs.gs — Sheets I/O for the Jobs sheet.
 * Append-only for state changes? No — jobs are rows, updated in place.
 * State history lives in the Audit sheet.
 */

function rowToJob_(row) {
  var job = {};
  for (var i = 0; i < JOB_COLS.length; i++) job[JOB_COLS[i]] = row[i];
  job.issues = job.issues_json ? safeJson_(job.issues_json, []) : [];
  delete job.issues_json;
  return job;
}

function jobToRow_(job) {
  return JOB_COLS.map(function (c) {
    if (c === 'issues_json') return JSON.stringify(job.issues || []);
    return job[c] === undefined ? '' : job[c];
  });
}

function safeJson_(s, fallback) {
  try { return JSON.parse(s); } catch (e) { return fallback; }
}

function Jobs_list() {
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, JOB_COLS.length).getValues();
  return values.map(rowToJob_);
}

function Jobs_get(id) {
  var list = Jobs_list();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function Jobs_create(payload, actor) {
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var id = 'J-' + (sh.getLastRow() + 1000);
  var now = new Date().toISOString();
  var job = Object.assign({
    id: id,
    state: 'submitted',
    issues: [],
    note: '',
    submitted_at: now,
    updated_at: now,
  }, payload);
  sh.appendRow(jobToRow_(job));
  Audit_append({ action: 'job_created', jobId: id, after: { state: 'submitted' }, meta: { title: job.title } }, actor);
  Mail_notifyStateChange(job, null, 'submitted');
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
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var row = sh.getRange(rowIdx, 1, 1, JOB_COLS.length).getValues()[0];
  var job = rowToJob_(row);
  var from = job.state;
  if (!canTransition_(from, to)) throw new Error('Invalid transition: ' + from + ' → ' + to);
  job.state = to;
  job.updated_at = new Date().toISOString();
  if (!job.reviewer_email) job.reviewer_email = actor;
  sh.getRange(rowIdx, 1, 1, JOB_COLS.length).setValues([jobToRow_(job)]);
  Audit_append({ action: 'state_change', jobId: id, before: { state: from }, after: { state: to }, meta: { reason: reason || '' } }, actor);
  Mail_notifyStateChange(job, from, to);
  return job;
}

function Jobs_setIssues(id, issues, actor) {
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var col = JOB_COLS.indexOf('issues_json') + 1;
  sh.getRange(rowIdx, col).setValue(JSON.stringify(issues || []));
  Audit_append({ action: 'issues_set', jobId: id, actor: actor, meta: { issues: issues } }, actor);
  return Jobs_get(id);
}

function Jobs_setNote(id, note, actor) {
  var sh = getSheet_(SHEET_NAMES.JOBS);
  var rowIdx = Jobs_findRow_(sh, id);
  if (rowIdx < 0) throw new Error('Job not found: ' + id);
  var col = JOB_COLS.indexOf('note') + 1;
  sh.getRange(rowIdx, col).setValue(note || '');
  Audit_append({ action: 'note_set', jobId: id, meta: { chars: (note || '').length } }, actor);
  return Jobs_get(id);
}
