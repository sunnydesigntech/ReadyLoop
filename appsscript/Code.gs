/**
 * VSA DT Fabrication Dashboard — Apps Script entrypoint.
 *
 * doGet       → serves Index.html (the whole SPA)
 * include()   → <?!= include('name') ?> templating helper
 * actorEmail_ → resolves the current user for audit + role lookup
 *
 * Client ↔ server functions exposed via google.script.run
 * live in the *.gs files: Jobs / Files / Mail / Audit / AI / Auth.
 */

function doGet(e) {
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.actor = actorEmail_();
  tpl.demoMode = String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true';
  // In demo mode skip the sheet entirely — use technician so all UI panels are visible.
  tpl.role = tpl.demoMode ? 'technician' : Auth_resolveRole(tpl.actor);
  return tpl.evaluate()
    .setTitle('VSA DT Fabrication')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function actorEmail_() {
  try {
    var u = Session.getActiveUser().getEmail();
    if (u) return u;
  } catch (err) {}
  try {
    return Session.getEffectiveUser().getEmail() || 'anonymous@local';
  } catch (err) {
    return 'anonymous@local';
  }
}

function getConfig_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return (v === null || v === undefined || v === '') ? fallback : v;
}

// ── Exposed to client via google.script.run ──
// Thin shims that delegate to the domain-specific .gs files.
// Every one is allow-listed; anything not in this file cannot be called.

function listJobs()                       { return Jobs_list(); }
function getJob(id)                       { return Jobs_get(id); }
function createJob(payload)               { return Jobs_create(payload, actorEmail_()); }
function updateJobState(id, to, reason)   { return Jobs_updateState(id, to, reason, actorEmail_()); }
function setIssues(id, issues)            { return Jobs_setIssues(id, issues, actorEmail_()); }
function setNote(id, note)                { return Jobs_setNote(id, note, actorEmail_()); }
function uploadFile(base64, name)         { return Files_upload(base64, name, actorEmail_()); }
function listAudit()                      { return Audit_read(200); }
function appendAudit(record)              { return Audit_append(record, actorEmail_()); }
function listUsers()                      { return Auth_listUsers(); }
function currentUser()                    { return { email: actorEmail_(), role: Auth_resolveRole(actorEmail_()) }; }

function ai_paraphraseIssues(input)       { return AI_paraphraseIssues(input, actorEmail_()); }
function ai_explainRule(input)            { return AI_explainRule(input, actorEmail_()); }
function ai_askSidekick(input)            { return AI_askSidekick(input, actorEmail_()); }
