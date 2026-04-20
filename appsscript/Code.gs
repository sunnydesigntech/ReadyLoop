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
  // IMPORTANT: Do NOT fall back to Session.getEffectiveUser().
  // In a web app deployed "execute as: me", getEffectiveUser() returns the script
  // OWNER — not the visiting user. This would grant owner-level identity (and
  // therefore admin role) to every anonymous public visitor.
  // Return a fixed anonymous sentinel instead.
  return 'anonymous@public';
}

/** True when DEMO_MODE script property is set to 'true'. */
function isDemoMode_() {
  return String(getConfig_('DEMO_MODE', 'false')).toLowerCase() === 'true';
}

function getConfig_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return (v === null || v === undefined || v === '') ? fallback : v;
}

// ── Exposed to client via google.script.run ──
// Thin shims that delegate to the domain-specific .gs files.
// Every one is allow-listed; anything not in this file cannot be called.

// ── Job read shims — role-scoped on the server ──────────────────────────────
function listJobs()  { return Jobs_list(actorEmail_()); }
function getJob(id)  { return Jobs_get(id, actorEmail_()); }

// ── Job write shims — blocked in demo mode + role-gated inside Jobs.gs ──────
function createJob(payload) {
  if (isDemoMode_()) return { id: 'J-DEMO', state: 'submitted', demo: true };
  return Jobs_create(payload, actorEmail_());
}
function updateJobState(id, to, reason) {
  if (isDemoMode_()) return { id: id, state: to, demo: true };
  return Jobs_updateState(id, to, reason, actorEmail_());
}
function setIssues(id, issues) {
  if (isDemoMode_()) return { id: id, issues: issues, demo: true };
  return Jobs_setIssues(id, issues, actorEmail_());
}
function setNote(id, note) {
  if (isDemoMode_()) return { id: id, note: note, demo: true };
  return Jobs_setNote(id, note, actorEmail_());
}
function uploadFile(base64, name) {
  if (isDemoMode_()) return { driveId: 'demo-id', name: name, demo: true };
  return Files_upload(base64, name, actorEmail_());
}

// ── Audit shims ──────────────────────────────────────────────────────────────
function listAudit() { return Audit_read(200, actorEmail_()); }
function appendAudit(record) {
  // Accept client-side AI call logs, but only from authenticated users.
  // Silently drop writes from anonymous/public sessions.
  var actor = actorEmail_();
  if (actor === 'anonymous@public') return null;
  return Audit_append(record, actor);
}

// ── User + identity shims ────────────────────────────────────────────────────
function listUsers() { return Auth_listUsers(actorEmail_()); }
function currentUser() {
  var actor = actorEmail_();
  return { email: actor, role: Auth_resolveRole(actor) };
}

// ── AI shims ─────────────────────────────────────────────────────────────────
function ai_paraphraseIssues(input) { return AI_paraphraseIssues(input, actorEmail_()); }
function ai_explainRule(input)      { return AI_explainRule(input, actorEmail_()); }
function ai_askSidekick(input)      { return AI_askSidekick(input, actorEmail_()); }

// ── One-time setup ────────────────────────────────────────────────────────────
/**
 * Run this ONCE from the Apps Script editor after first deploy.
 * Creates the Jobs, Audit, and Users sheets if they do not already exist.
 * Safe to run again — existing sheets are left untouched.
 *
 * How to run: Apps Script editor → select "setup" in the function picker → ▶ Run
 */
function setup() {
  ensureSheets_();
  Logger.log('Setup complete: Jobs, Audit, and Users sheets verified/created.');
  Logger.log('Next step: open the Users sheet and add yourself with role "admin".');
}
