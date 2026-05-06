/**
 * Audit.gs — append-only log to the Audit sheet.
 *
 * Rows are NEVER updated or deleted — the sheet is an immutable event log.
 * Column order: AUDIT_COLS in Config.gs
 *   ['ts', 'actor_email', 'job_id', 'action', 'before_json', 'after_json', 'meta_json']
 */

/**
 * Append one audit record.
 *
 * @param {Object} record  { action, jobId?, before?, after?, meta? }
 * @param {string} actor   caller's email (from actorEmail_())
 */
function Audit_append(record, actor) {
  var sh = getSheet_(SHEET_NAMES.AUDIT);
  ReadyLoop_requireSheetHeaders_(sh, AUDIT_COLS, 'audit');
  var row = [
    new Date().toISOString(),                          // ts
    actor || 'system',                                 // actor_email
    record.jobId  || '',                               // job_id
    record.action || '',                               // action
    record.before ? JSON.stringify(record.before) : '', // before_json
    record.after  ? JSON.stringify(record.after)  : '', // after_json
    record.meta   ? JSON.stringify(record.meta)   : '', // meta_json
  ];
  sh.appendRow(row);
}

/**
 * Read the last N audit rows, returned newest-first.
 *
 * @param  {number} limit  Max rows to return (default: 100)
 * @return {Object[]}
 */
function Audit_read(limit, actor) {
  // Audit log is operational data — technicians and admins only.
  Auth_requireRole_(actor, 'technician', 'admin');
  limit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 1000);
  var sh = getSheet_(SHEET_NAMES.AUDIT);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];

  // Header is row 1; data starts at row 2
  var dataRows = lastRow - 1;
  var fetchCount = Math.min(dataRows, limit);
  var startRow = lastRow - fetchCount + 1;

  var values = sh.getRange(startRow, 1, fetchCount, AUDIT_COLS.length).getValues();

  // Map to objects, reverse so newest is first
  return values.reverse().map(function (row) {
    var obj = {};
    for (var i = 0; i < AUDIT_COLS.length; i++) {
      var key = AUDIT_COLS[i];
      var v = row[i];
      if ((key === 'before_json' || key === 'after_json' || key === 'meta_json') && v) {
        try { v = JSON.parse(v); } catch (e) { /* leave as string */ }
      }
      obj[key] = v;
    }
    return obj;
  });
}
