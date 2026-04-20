/**
 * Mail.gs — state-change notifications.
 * Plain text (not HTML) for deliverability. MailApp.sendEmail is always
 * allowed; GmailApp would be nicer but triggers an extra scope.
 *
 * Every send is audit-logged.
 */

function Mail_notifyStateChange(job, fromState, toState) {
  if (!job || !job.student_email) return;
  var subject = '[DT Fab] ' + (job.title || job.id) + ' — ' + Mail_stateLabel_(toState);
  var body =
    'Hi ' + (job.student_name || 'there') + ',\n\n' +
    'Your fabrication job "' + (job.title || job.id) + '" is now: ' + Mail_stateLabel_(toState) + '.\n\n' +
    (toState === 'needs_fix'
      ? 'There are a few things to sort out before we can cut or print this. Open the dashboard to see the coaching notes.\n\n'
      : '') +
    (toState === 'completed'
      ? 'It\'s on the finished-work shelf — ask your teacher where to collect it.\n\n'
      : '') +
    'Dashboard: ' + (ScriptApp.getService().getUrl() || '(deploy to get a link)') + '\n\n' +
    '— VSA DT Workshop';
  try {
    MailApp.sendEmail({ to: job.student_email, subject: subject, body: body, noReply: true });
    Audit_append({ action: 'mail_sent', jobId: job.id, meta: { to: job.student_email, state: toState } }, 'system');
  } catch (err) {
    Audit_append({ action: 'mail_failed', jobId: job.id, meta: { to: job.student_email, error: String(err) } }, 'system');
  }
}

function Mail_stateLabel_(state) {
  switch (state) {
    case 'submitted':     return 'Submitted';
    case 'needs_fix':     return 'Needs fix';
    case 'approved':      return 'Approved';
    case 'in_queue':      return 'In the queue';
    case 'in_production': return 'In production';
    case 'completed':     return 'Completed';
    case 'rejected':      return 'Rejected';
    default:              return state;
  }
}

/**
 * Notify all active technicians when a new job is submitted.
 * Called from Jobs_create().
 */
function Mail_notifyTechnicians_(job) {
  var technicians = Auth_listByRole_('technician');
  if (!technicians.length) return;
  var dashUrl = ScriptApp.getService().getUrl() || '(deploy to get a link)';
  var subject = '[DT Fab] New job: ' + (job.title || job.id);
  var body =
    'A new fabrication job has been submitted and is waiting for review.\n\n' +
    'Student:  ' + (job.student_name || job.student_email || 'Unknown') + '\n' +
    'Title:    ' + (job.title || job.id) + '\n' +
    'Machine:  ' + (job.machine || '—') + '\n' +
    'Material: ' + (job.material || '—') + '\n' +
    'Year:     ' + (job.year || '—') + '\n\n' +
    'Open the dashboard to review:\n' + dashUrl + '\n\n' +
    '— VSA DT Workshop (automated)';
  technicians.forEach(function (tech) {
    try {
      MailApp.sendEmail({ to: tech.email, subject: subject, body: body, noReply: true });
      Audit_append({ action: 'mail_sent', jobId: job.id, meta: { to: tech.email, type: 'technician_new_job' } }, 'system');
    } catch (err) {
      Audit_append({ action: 'mail_failed', jobId: job.id, meta: { to: tech.email, error: String(err) } }, 'system');
    }
  });
}

/**
 * Notify the matching teacher when a student resubmits after needs_fix.
 * Matches on job.class — if no class match, falls back to all teachers.
 * Called from Jobs_updateState() when toState === 'submitted'.
 */
function Mail_notifyTeacherResubmission_(job) {
  var teachers = Auth_listByRole_('teacher');
  if (!teachers.length) return;
  // Filter to the teacher whose class matches the job's class
  var matching = teachers.filter(function (t) { return t['class'] && t['class'] === job['class']; });
  var recipients = matching.length ? matching : teachers; // fallback: all teachers
  var dashUrl = ScriptApp.getService().getUrl() || '(deploy to get a link)';
  var subject = '[DT Fab] Resubmission: ' + (job.title || job.id);
  var body =
    'A student has resubmitted their fabrication job after making fixes.\n\n' +
    'Student:  ' + (job.student_name || job.student_email || 'Unknown') + '\n' +
    'Title:    ' + (job.title || job.id) + '\n' +
    'Machine:  ' + (job.machine || '—') + '\n' +
    'Class:    ' + (job['class'] || '—') + '\n\n' +
    'The job is now back in the queue awaiting your approval.\n' + dashUrl + '\n\n' +
    '— VSA DT Workshop (automated)';
  recipients.forEach(function (teacher) {
    try {
      MailApp.sendEmail({ to: teacher.email, subject: subject, body: body, noReply: true });
      Audit_append({ action: 'mail_sent', jobId: job.id, meta: { to: teacher.email, type: 'teacher_resubmission' } }, 'system');
    } catch (err) {
      Audit_append({ action: 'mail_failed', jobId: job.id, meta: { to: teacher.email, error: String(err) } }, 'system');
    }
  });
}
