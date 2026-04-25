/**
 * Auth.gs — role resolution from the Users sheet.
 *
 * USER_COLS: ['email', 'display_name', 'role', 'year', 'class', 'active']
 *
 * Safe default: if a caller's email is not in the Users sheet,
 * they are treated as 'student' — they can only see their own submissions.
 */

var VALID_ROLES = ['student', 'teacher', 'technician', 'admin'];

/**
 * Resolve the role for an email address.
 * Falls back to 'student' if the user is not found or has an unrecognised role.
 *
 * @param  {string} email
 * @return {string}  'student' | 'teacher' | 'technician' | 'admin'
 */
function Auth_resolveRole(email) {
  if (!email) return 'student';
  var user = Auth_findUser_(email);
  if (!user) return 'student';
  if (String(user.active).toLowerCase() === 'false') return 'student';
  return VALID_ROLES.indexOf(user.role) >= 0 ? user.role : 'student';
}

/**
 * Return all users (admin-only).
 *
 * @param  {string} actor  calling user's email — used for role enforcement
 * @return {Object[]}
 */
function Auth_listUsers(actor) {
  Auth_requireRole_(actor, 'admin');
  var sh = getSheet_(SHEET_NAMES.USERS);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, USER_COLS.length).getValues();
  return values.map(function (row) {
    var obj = {};
    for (var i = 0; i < USER_COLS.length; i++) obj[USER_COLS[i]] = row[i];
    return obj;
  });
}

/**
 * Throw an error if the actor's role is not in the allowed list.
 * Use at the top of any function that should be role-gated.
 *
 * @param {string}    actor   the calling user's email
 * @param {...string} roles   one or more allowed role strings
 */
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

// ── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Find a user row by email (case-insensitive).
 * @return {Object|null}
 */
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

/**
 * Return all active users with a given role.
 * Used internally by Mail.gs for broadcast notifications.
 *
 * @param  {string} role  e.g. 'technician', 'teacher', 'admin'
 * @return {Object[]}  array of user objects (email, display_name, role, year, class, active)
 */
function Auth_listByRole_(role) {
  var sh;
  try { sh = getSheet_(SHEET_NAMES.USERS); } catch (e) { return []; }
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, USER_COLS.length).getValues();
  var result = [];
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][2]).toLowerCase() === role.toLowerCase() &&
        String(values[i][5]).toLowerCase() !== 'false') {
      var obj = {};
      for (var j = 0; j < USER_COLS.length; j++) obj[USER_COLS[j]] = values[i][j];
      result.push(obj);
    }
  }
  return result;
}
