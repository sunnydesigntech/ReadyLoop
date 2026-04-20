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
