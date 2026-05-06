/**
 * Mail.gs — workflow notifications.
 * Plain text only for deliverability and low-friction deployment.
 *
 * Drive / Sheets / Mail are already part of the Apps Script runtime:
 *   - DriveApp stores uploaded files
 *   - SpreadsheetApp stores workflow metadata
 *   - MailApp sends notifications
 *
 * Notification drafting:
 *   - If ANTHROPIC_API_KEY is configured, email bodies are AI-drafted from
 *     structured workflow facts.
 *   - If AI is unavailable or fails, we fall back to deterministic templates.
 *   - Subjects always stay deterministic for easy inbox scanning.
 *
 * Every send is audit-logged.
 */

var MAIL_DRAFT_PROMPT_VERSION = '1.0';
var MAIL_DRAFT_SYSTEM_PROMPT = [
  'You draft short operational emails for a school Design & Technology workshop.',
  'The workflow is human-reviewed. Never imply that AI, the system, or the email itself made a decision.',
  'You may only use facts provided in the prompt.',
  'No emojis. No bullet points. Plain text only.',
  'Use a calm, helpful tone. 2 to 4 short paragraphs is ideal.',
  'If the event is negative (needs fix or rejected), be constructive and specific without sounding punitive.',
  'If the audience is a teacher, make it clear this is an awareness / coaching update unless the prompt explicitly says otherwise.',
  'Return only the email body. No subject line, no markdown, no JSON.',
].join('\n');

function Mail_notifyStateChange(job, fromState, toState) {
  if (!job || !job.student_email) return;
  var composed = Mail_compose_('student', toState, job, { fromState: fromState || '' });
  Mail_send_(job.student_email, composed.subject, composed.body, {
    type: 'student_state_change',
    state: toState,
    aiGenerated: composed.aiGenerated,
  }, job.id);
}

function Mail_notifyTechnicians_(job, kind) {
  var technicians = Auth_listByRole_('technician');
  if (!technicians.length) return;

  var eventKey = kind === 'resubmission' ? 'resubmission' : 'new_submission';
  var composed = Mail_compose_('technician', eventKey, job, {});
  technicians.forEach(function (tech) {
    Mail_send_(tech.email, composed.subject, composed.body, {
      type: eventKey === 'resubmission' ? 'technician_resubmission' : 'technician_new_job',
      aiGenerated: composed.aiGenerated,
    }, job.id);
  });
}

function Mail_notifyTeacherResubmission_(job) {
  var recipients = Mail_teacherRecipientsForJob_(job);
  if (!recipients.length) return;
  var composed = Mail_compose_('teacher', 'resubmission', job, {});
  recipients.forEach(function (email) {
    Mail_send_(email, composed.subject, composed.body, {
      type: 'teacher_resubmission',
      aiGenerated: composed.aiGenerated,
    }, job.id);
  });
}

function Mail_notifyTeachersForStage_(job, stage) {
  var recipients = Mail_teacherRecipientsForJob_(job);
  if (!recipients.length) return;
  var composed = Mail_compose_('teacher', stage, job, {});
  recipients.forEach(function (email) {
    Mail_send_(email, composed.subject, composed.body, {
      type: 'teacher_stage_update',
      stage: stage,
      aiGenerated: composed.aiGenerated,
    }, job.id);
  });
}

function Mail_notifySpecialRequestSponsor_(job) {
  if (!job || job.pathway !== 'special' || !job.teacher_email) return;
  var composed = Mail_compose_('teacher', 'special_request_submitted', job, {});
  Mail_send_(job.teacher_email, composed.subject, composed.body, {
    type: 'special_request_submitted',
    aiGenerated: composed.aiGenerated,
  }, job.id);
}

function Mail_compose_(audience, eventKey, job, options) {
  var fallback = Mail_templateBody_(audience, eventKey, job, options || {});
  var aiDraft = Mail_aiDraftBody_(audience, eventKey, job, fallback.body);
  return {
    subject: fallback.subject,
    body: aiDraft.text || fallback.body,
    aiGenerated: !!aiDraft.aiGenerated,
  };
}

function Mail_aiDraftBody_(audience, eventKey, job, fallbackBody) {
  if (typeof getApiKey_ !== 'function' || typeof callAnthropic_ !== 'function') {
    return { text: fallbackBody, aiGenerated: false };
  }
  if (!getApiKey_()) {
    return { text: fallbackBody, aiGenerated: false };
  }

  var dashboardUrl = Mail_dashboardUrl_();
  var siteUrl = Mail_googleSiteUrl_();
  var prompt = [
    'audience=' + audience,
    'event=' + eventKey,
    'job_id=' + (job.id || ''),
    'title=' + (job.title || ''),
    'student_name=' + (job.student_name || ''),
    'student_email=' + (job.student_email || ''),
    'teacher_email=' + (job.teacher_email || ''),
    'reviewer=' + (job.reviewer_email || ''),
    'state=' + (job.state || ''),
    'machine=' + (job.machine || ''),
    'material=' + (job.material || ''),
    'year=' + (job.year || ''),
    'class=' + (job['class'] || ''),
    'issues=' + Mail_issueSummary_(job),
    'note=' + String(job.note || ''),
    'dashboard_url=' + dashboardUrl,
    'google_site_url=' + siteUrl,
    '',
    'Fallback body to improve stylistically if useful:',
    fallbackBody,
  ].join('\n');

  try {
    var resp = callAnthropic_(
      'claude-haiku-4-5-20251001',
      [{ type: 'text', text: MAIL_DRAFT_SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      prompt
    );
    var text = String(resp.text || '').trim();
    if (!text) return { text: fallbackBody, aiGenerated: false };
    if (typeof auditAiCall_ === 'function') {
      auditAiCall_('system', 'mail_notification', MAIL_DRAFT_PROMPT_VERSION, resp.model || 'claude-haiku-4-5-20251001', prompt.length, text.length, 'en', false);
    }
    return { text: text, aiGenerated: true };
  } catch (err) {
    if (typeof auditAiCall_ === 'function') {
      auditAiCall_('system', 'mail_notification', MAIL_DRAFT_PROMPT_VERSION, null, prompt.length, 0, 'en', true);
    }
    return { text: fallbackBody, aiGenerated: false };
  }
}

function Mail_templateBody_(audience, eventKey, job, options) {
  var title = job.title || job.id || 'your job';
  var dashboard = Mail_linkBlock_();
  var issueSummary = Mail_issueSummary_(job);
  var reviewer = job.reviewer_email || 'the technician';
  var studentName = job.student_name || 'there';
  var studentLine = (job.student_name || job.student_email || 'The student');
  var teacherScope = Mail_teacherScopeLine_(job);
  var subject = '';
  var body = '';

  if (audience === 'student') {
    subject = '[DT Fab] ' + title + ' — ' + Mail_stateLabel_(eventKey);
    switch (eventKey) {
      case 'submitted':
        body =
          'Hi ' + studentName + ',\n\n' +
          'Your fabrication submission "' + title + '" has been received and is now waiting for technician review.\n' +
          'We have your machine choice, material, and uploaded file on record.' +
          (job.pathway === 'special' && job.teacher_email ? ' This was submitted as a Special Request with ' + job.teacher_email + ' copied in as the sponsoring teacher.' : '') +
          '\n\n' + dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'needs_fix':
        body =
          'Hi ' + studentName + ',\n\n' +
          reviewer + ' has returned "' + title + '" for revision before it can move forward.\n' +
          (issueSummary ? 'Main issue focus: ' + issueSummary + '.\n' : '') +
          'Open the dashboard to see the marked preview, issue cards, and next steps.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'approved':
        body =
          'Hi ' + studentName + ',\n\n' +
          'Good news — "' + title + '" has been approved for workshop production.\n' +
          'The review is complete and the job can now move into scheduling.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'in_queue':
        body =
          'Hi ' + studentName + ',\n\n' +
          '"' + title + '" is now in the machine queue.\n' +
          'No action is needed from you right now — the workshop will move it forward when the batch is ready.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'in_production':
        body =
          'Hi ' + studentName + ',\n\n' +
          '"' + title + '" is now in production.\n' +
          'The workshop has moved from review into the actual cutting or printing stage.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'completed':
        body =
          'Hi ' + studentName + ',\n\n' +
          '"' + title + '" has been marked completed.\n' +
          'Please check with your teacher about collection or hand-back arrangements.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      case 'rejected':
        body =
          'Hi ' + studentName + ',\n\n' +
          '"' + title + '" has been closed without moving to production.\n' +
          (job.note ? 'Reason recorded: ' + job.note + '\n' : '') +
          'If you need help understanding the outcome, speak with your teacher or the workshop team.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
        break;
      default:
        body =
          'Hi ' + studentName + ',\n\n' +
          'Your fabrication job "' + title + '" is now: ' + Mail_stateLabel_(eventKey) + '.\n\n' +
          dashboard + '\n\n— VSA DT Workshop';
    }
    return { subject: subject, body: body };
  }

  if (audience === 'technician') {
    subject = eventKey === 'resubmission'
      ? '[DT Fab] Resubmission ready: ' + title
      : '[DT Fab] Review needed: ' + title;
    body =
      (eventKey === 'resubmission'
        ? 'A student has resubmitted a job after revising it.\n\n'
        : 'A new fabrication submission is waiting for review.\n\n') +
      'Student:  ' + studentLine + '\n' +
      'Title:    ' + title + '\n' +
      'Machine:  ' + (job.machine || '—') + '\n' +
      'Material: ' + (job.material || '—') + '\n' +
      'Year:     ' + (job.year || '—') + '\n' +
      'Class:    ' + (job['class'] || '—') + '\n' +
      (issueSummary ? 'Recent issue focus: ' + issueSummary + '\n' : '') +
      '\n' + dashboard + '\n\n— VSA DT Workshop (automated)';
    return { subject: subject, body: body };
  }

  subject = '[DT Fab] ' + title + ' — ' + Mail_stateLabel_(eventKey);
  switch (eventKey) {
    case 'special_request_submitted':
      body =
        'Hi,\n\n' +
        studentLine + ' has submitted "' + title + '" as a Special Request and listed you as the sponsoring teacher.\n' +
        'The workshop team will still handle the technical review, but you may want to keep an eye on the student\'s progress.\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
      break;
    case 'resubmission':
      body =
        'Hi,\n\n' +
        studentLine + ' has resubmitted "' + title + '" after making revisions.\n' +
        'This is a coaching update only — the workshop technicians still handle the review decision.\n' +
        teacherScope + '\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
      break;
    case 'needs_fix':
      body =
        'Hi,\n\n' +
        studentLine + '\'s job "' + title + '" has been returned for revision.\n' +
        (issueSummary ? 'Current issue focus: ' + issueSummary + '.\n' : '') +
        'This is a teacher awareness update so you can support the student during the revision loop.\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
      break;
    case 'completed':
      body =
        'Hi,\n\n' +
        studentLine + '\'s job "' + title + '" has been marked completed.\n' +
        'You may want to coordinate collection, evidence capture, or next lesson follow-up.\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
      break;
    case 'rejected':
      body =
        'Hi,\n\n' +
        studentLine + '\'s job "' + title + '" has been rejected.\n' +
        (job.note ? 'Reason recorded: ' + job.note + '\n' : '') +
        'This is shared so teacher follow-up is clear and consistent.\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
      break;
    default:
      body =
        'Hi,\n\n' +
        'There is an update on "' + title + '" for ' + studentLine + '.\n\n' +
        dashboard + '\n\n— VSA DT Workshop';
  }
  return { subject: subject, body: body };
}

function Mail_send_(to, subject, body, meta, jobId) {
  if (!to) return;
  var enabled = typeof ReadyLoop_emailEnabled_ === 'function'
    ? ReadyLoop_emailEnabled_()
    : String(getConfig_('READYLOOP_EMAIL_ENABLED', 'false')).toLowerCase() === 'true';
  var testRecipient = getConfig_('READYLOOP_TEST_EMAIL_RECIPIENT', '');
  var safeMeta = Object.assign({ intended_to: to, subject: subject }, meta || {});

  if (!enabled) {
    Mail_audit_({
      action: 'mail_preview',
      jobId: jobId || '',
      meta: Object.assign({ mode: 'PREVIEW_ONLY', emailSent: false }, safeMeta),
    });
    return { sent: false, preview: true };
  }

  var recipient = testRecipient || to;
  try {
    MailApp.sendEmail({
      to: recipient,
      subject: subject,
      body: body,
      noReply: true,
    });
    Mail_audit_({
      action: 'mail_sent',
      jobId: jobId || '',
      meta: Object.assign({ to: recipient, testRecipient: !!testRecipient }, safeMeta),
    });
    return { sent: true, preview: false, to: recipient };
  } catch (err) {
    Mail_audit_({
      action: 'mail_failed',
      jobId: jobId || '',
      meta: Object.assign({ to: recipient, error: String(err) }, safeMeta),
    });
    return { sent: false, preview: false, error: String(err) };
  }
}

function Mail_audit_(record) {
  try {
    Audit_append(record, 'system');
  } catch (err) {
    // Notification preview/sending should not make the submission save fail
    // only because audit storage is not configured in a setup sandbox.
  }
}

function Mail_teacherRecipientsForJob_(job) {
  var recipients = [];
  if (job && job.teacher_email) recipients.push(job.teacher_email);

  var teachers = Auth_listByRole_('teacher');
  if (job && job['class']) {
    teachers.forEach(function (teacher) {
      if (teacher['class'] && teacher['class'] === job['class']) recipients.push(teacher.email);
    });
  }
  return Mail_dedupeEmails_(recipients);
}

function Mail_dedupeEmails_(emails) {
  var seen = {};
  var out = [];
  (emails || []).forEach(function (email) {
    var clean = String(email || '').trim().toLowerCase();
    if (!clean || seen[clean]) return;
    seen[clean] = true;
    out.push(clean);
  });
  return out;
}

function Mail_dashboardUrl_() {
  return getConfig_('DASHBOARD_URL', ScriptApp.getService().getUrl() || '');
}

function Mail_googleSiteUrl_() {
  return getConfig_('GOOGLE_SITE_URL', '');
}

function Mail_linkBlock_() {
  var lines = [];
  var dashboardUrl = Mail_dashboardUrl_();
  var siteUrl = Mail_googleSiteUrl_();
  if (dashboardUrl) lines.push('Dashboard: ' + dashboardUrl);
  if (siteUrl) lines.push('Google Site: ' + siteUrl);
  return lines.length ? lines.join('\n') : '(deploy to get a dashboard link)';
}

function Mail_teacherScopeLine_(job) {
  if (job && job.teacher_email) {
    return 'Sponsoring teacher on record: ' + job.teacher_email + '.';
  }
  if (job && job['class']) {
    return 'This update is tied to class ' + job['class'] + '.';
  }
  return 'The workshop team still handles all technical review decisions.';
}

function Mail_issueSummary_(job) {
  var issues = (job && job.issues) || [];
  if (!issues.length) return '';
  var titles = issues.slice(0, 3).map(function (issue) {
    if (typeof issue === 'string') return issue.replace(/_/g, ' ').toLowerCase();
    if (issue && issue.title) return String(issue.title);
    if (issue && issue.code) return String(issue.code).replace(/_/g, ' ').toLowerCase();
    return '';
  }).filter(Boolean);
  if (!titles.length) return '';
  return titles.join('; ');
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
    case 'new_submission': return 'New submission';
    case 'resubmission':  return 'Resubmitted';
    case 'special_request_submitted': return 'Special request submitted';
    default:              return state;
  }
}
