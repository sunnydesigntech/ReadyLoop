/**
 * live-ops-lib.mjs — shared helpers for live-setup.mjs and live-preflight.mjs.
 *
 * Uses the Google Apps Script Execution API (v1) directly via node:https so
 * no extra npm packages are required.  Credentials come from the file that
 * `clasp login` writes (~/.clasprc.json or ./.clasprc.json).
 *
 * Prerequisites (one-time):
 *   1. npx clasp login
 *   2. https://script.google.com/home/usersettings → turn on "Google Apps Script API"
 *   3. In the Apps Script editor: Deploy → New deployment → type: API executable → Deploy
 *      (devMode: true runs the current saved code, but the project must have at least
 *       one API executable deployment before the Execution API will accept requests.)
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import https from 'node:https';

// ── Errors ──────────────────────────────────────────────────────────────────

export class LiveOpsError extends Error {
  /** @param {string} message  Human-readable message (already formatted). */
  constructor(message) {
    super(message);
    this.name = 'LiveOpsError';
  }
}

// ── Prerequisite resolution ──────────────────────────────────────────────────

/**
 * Load and validate .clasp.json from the repo root.
 * @param {string} repoRoot  Absolute path to repo root.
 * @returns {{ scriptId: string }}
 */
export function loadClaspJson(repoRoot) {
  const p = join(repoRoot, '.clasp.json');
  if (!existsSync(p)) {
    throw new LiveOpsError(
      '.clasp.json not found.\n' +
      'Run:  cd appsscript && npx clasp create --rootDir .'
    );
  }
  const json = JSON.parse(readFileSync(p, 'utf8'));
  if (!json.scriptId) {
    throw new LiveOpsError('.clasp.json has no scriptId field.');
  }
  return json;
}

/**
 * Load the clasp credentials file.  Local (./.clasprc.json) wins over global.
 * @param {string}   repoRoot    Absolute path to repo root.
 * @param {string[]} [candidates] Explicit list of paths to try (for testing).
 * @returns {object}  Parsed clasprc object.
 */
export function loadClasprc(repoRoot, candidates = null) {
  const paths = candidates ?? [
    join(repoRoot, '.clasprc.json'),
    join(homedir(), '.clasprc.json'),
  ];
  for (const p of paths) {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  }
  throw new LiveOpsError(
    'Not logged in to clasp.  Run:\n' +
    '  npx clasp login\n\n' +
    'Then enable the Apps Script API:\n' +
    '  https://script.google.com/home/usersettings  → Google Apps Script API → On'
  );
}

// ── Token management ─────────────────────────────────────────────────────────

/**
 * Low-level HTTPS POST — returns { status, body } (body is parsed JSON).
 * @param {string} hostname
 * @param {string} path
 * @param {Record<string,string>} headers
 * @param {string} body
 * @returns {Promise<{status:number, body:object}>}
 */
export function httpsPost(hostname, path, headers, body) {
  return new Promise((resolve, reject) => {
    const buf = Buffer.from(body);
    const req = https.request(
      { hostname, path, method: 'POST', headers: { ...headers, 'Content-Length': buf.length } },
      (res) => {
        let data = '';
        res.on('data', (c) => { data += c; });
        res.on('end', () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
          catch (e) { reject(new Error('Non-JSON response (' + res.statusCode + '): ' + data.slice(0, 200))); }
        });
      }
    );
    req.on('error', reject);
    req.write(buf);
    req.end();
  });
}

/**
 * Low-level HTTPS GET — returns { status, body } (body is parsed JSON when possible).
 * @param {string} hostname
 * @param {string} path
 * @param {Record<string,string>} headers
 * @returns {Promise<{status:number, body:object}>}
 */
export function httpsGet(hostname, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      { hostname, path, method: 'GET', headers },
      (res) => {
        let data = '';
        res.on('data', (c) => { data += c; });
        res.on('end', () => {
          try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
          catch (e) { reject(new Error('Non-JSON response (' + res.statusCode + '): ' + data.slice(0, 200))); }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

/**
 * Return a valid access token, refreshing automatically if within 60 s of expiry.
 *
 * Handles two credential formats written by different clasp versions:
 *   - clasp v2: { token: { access_token, refresh_token, expiry_date },
 *                 oauth2ClientSettings: { clientId, clientSecret } }
 *   - clasp v3: { tokens: { default: { access_token, refresh_token, expiry_date,
 *                                       client_id, client_secret } } }
 *
 * @param {object} rc  Parsed clasprc object.
 * @param {Function} [postFn]  Injected httpsPost (for tests).
 * @returns {Promise<string>}  Bearer access token.
 */
export async function getValidToken(rc, postFn = httpsPost) {
  // Normalise across clasp v2 and v3 credential layouts.
  const tok = rc.tokens?.default ?? rc.token;
  if (!tok) {
    throw new LiveOpsError(
      'Credentials file has no token data.  Run:  npx clasp login'
    );
  }
  const clientId     = tok.client_id     ?? rc.oauth2ClientSettings?.clientId ?? '';
  const clientSecret = tok.client_secret ?? rc.oauth2ClientSettings?.clientSecret ?? '';
  const refreshToken = tok.refresh_token ?? '';

  if (tok.expiry_date && Date.now() < tok.expiry_date - 60_000) {
    return tok.access_token;
  }
  // Token is expired or about to expire — refresh it.
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  }).toString();

  const res = await postFn(
    'oauth2.googleapis.com',
    '/token',
    { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  );

  if (res.status !== 200) {
    throw new LiveOpsError(
      'Token refresh failed (' + res.status + '): ' + JSON.stringify(res.body) +
      '\n\nRun:  npx clasp login'
    );
  }
  return res.body.access_token;
}

/**
 * Resolve the scopes attached to the current access token.
 * @param {string} accessToken
 * @param {Function} [getFn] Injected httpsGet (for tests).
 * @returns {Promise<string[]>}
 */
export async function getTokenScopes(accessToken, getFn = httpsGet) {
  const res = await getFn(
    'oauth2.googleapis.com',
    '/tokeninfo?access_token=' + encodeURIComponent(accessToken),
    {}
  );

  if (res.status !== 200) {
    throw new LiveOpsError(
      'Could not inspect the current access token scopes (' + res.status + ').\n' +
      'Run:  npx clasp login'
    );
  }

  return String(res.body.scope || '')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Ensure the active token carries the scopes needed by a live-ops command.
 * Throws a clear LiveOpsError with an exact re-login command when scopes are missing.
 *
 * @param {string} accessToken
 * @param {string[]} requiredScopes
 * @param {string} label
 * @param {Function} [getFn] Injected httpsGet (for tests).
 * @returns {Promise<string[]>}
 */
export async function ensureTokenScopes(accessToken, requiredScopes, label, getFn = httpsGet) {
  const currentScopes = await getTokenScopes(accessToken, getFn);
  const missing = requiredScopes.filter((scope) => !currentScopes.includes(scope));
  if (missing.length === 0) return currentScopes;

  const merged = Array.from(new Set([...currentScopes, ...requiredScopes])).sort();
  throw new LiveOpsError(
    'The current clasp OAuth token is missing required scopes for ' + label + '.\n\n' +
    'Missing:\n  ' + missing.join('\n  ') + '\n\n' +
    'Must do:\n' +
    '  npx clasp login --scopes "' + merged.join(' ') + '"\n\n' +
    'If clasp keeps reusing stale credentials, run this once first:\n' +
    '  npx clasp logout'
  );
}

// ── Execution API ────────────────────────────────────────────────────────────

/**
 * Call a function in the Apps Script project via the Execution API.
 * Uses devMode: true — runs the most recently saved code without needing
 * a versioned deployment.
 *
 * Prerequisites:
 *   1. Google Apps Script API enabled at https://script.google.com/home/usersettings
 *   2. clasp login done (credentials in ~/.clasprc.json or ./.clasprc.json)
 *
 * @param {string} scriptId
 * @param {string} functionName
 * @param {string} accessToken
 * @param {Function} [postFn]  Injected httpsPost (for tests).
 * @returns {Promise<*>}  The function's return value.
 */
export async function callScriptFunction(scriptId, functionName, accessToken, postFn = httpsPost) {
  const body = JSON.stringify({ function: functionName, devMode: true });

  const res = await postFn(
    'script.googleapis.com',
    '/v1/scripts/' + scriptId + ':run',
    {
      Authorization: 'Bearer ' + accessToken,
      'Content-Type': 'application/json',
    },
    body
  );

  return interpretApiResponse(res);
}

/**
 * Interpret a raw Execution API response and either return the result or
 * throw a LiveOpsError with a clear, actionable message.
 *
 * @param {{ status: number, body: object }} res
 * @returns {*}  The function's return value.
 */
export function interpretApiResponse(res) {
  if (res.status === 401) {
    throw new LiveOpsError(
      'Authentication failed (401).\n\nRun:\n  npx clasp login\nThen retry.'
    );
  }

  if (res.status === 403) {
    throw new LiveOpsError(
      'Forbidden (403) — the Execution API rejected the call.\n\n' +
      'Most common causes:\n' +
      '  1. Google Apps Script API is not enabled at https://script.google.com/home/usersettings\n' +
      '  2. Your clasp OAuth token is missing a required scope (for example spreadsheets)\n' +
      '  3. Your Google account does not have permission to run this Apps Script project\n'
    );
  }

  if (res.body.error) {
    const err = res.body.error;
    const details = err.details || [];
    const d = details[0] || {};

    if (err.code === 404 || d.errorType === 'SCRIPT_TIMEOUT') {
      const msg = d.errorMessage || err.message || JSON.stringify(err);
      const isNotFound = err.code === 404;
      const extra = isNotFound
        ? '\n\nThe Apps Script project needs one "API executable" deployment (one-time):\n' +
          '  1. Open https://script.google.com/home and open the project\n' +
          '  2. Click Deploy → New deployment\n' +
          '  3. Set type to "API executable", click Deploy\n' +
          '  4. Run this script again.\n'
        : '';
      throw new LiveOpsError('API error ' + err.code + ': ' + msg + extra);
    }

    if (d.errorMessage) {
      throw new LiveOpsError('Script threw an error: ' + d.errorMessage);
    }

    throw new LiveOpsError('Execution API error: ' + JSON.stringify(err));
  }

  return res.body.response?.result ?? null;
}

// ── Report formatting ────────────────────────────────────────────────────────

/**
 * Format a preflight() report object into a human-readable string.
 * @param {object} report  Return value of preflight().
 * @returns {string}
 */
export function formatPreflightReport(report) {
  const lines = [];
  const icon = (ok) => ok ? '✓' : '✗';

  lines.push('=== LIVE PREFLIGHT REPORT ===');
  lines.push('Timestamp : ' + (report.timestamp || '—'));
  lines.push('Ready     : ' + (report.ready ? 'YES ✓' : 'NO ✗'));

  lines.push('');
  lines.push('Script properties:');
  for (const [key, val] of Object.entries(report.scriptProperties || {})) {
    const sym = val.present ? '✓' : (val.required ? '✗' : '~');
    const suffix = val.required ? '' : ' (optional)';
    lines.push('  ' + sym + ' ' + key + ': ' + (val.present ? 'present' : 'MISSING') + suffix);
  }

  lines.push('');
  lines.push('Sheets:');
  for (const [name, info] of Object.entries(report.sheets || {})) {
    if (info.error) {
      lines.push('  ✗ ' + name + ': ERROR — ' + info.error);
      continue;
    }
    if (!info.present) {
      lines.push('  ✗ ' + name + ': MISSING');
      continue;
    }
    const hdr = info.headers || {};
    if (!hdr.allPresent) {
      lines.push('  ~ ' + name + ': present, missing headers: ' + (hdr.missing || []).join(', '));
    } else {
      lines.push('  ✓ ' + name + ': present, all headers OK');
    }
  }

  const p = report.provisioning || {};
  lines.push('');
  lines.push('Provisioning:');
  lines.push('  Admins (active):        ' + (p.admins ?? '?'));
  lines.push('  Technicians (active):   ' + (p.activeTechnicians ?? '?'));
  lines.push('  Teachers (active):      ' + (p.activeTeachers ?? '?'));
  lines.push('  Students missing year:  ' + (p.studentsWithoutYear ?? '?'));
  lines.push('  Students missing class: ' + (p.studentsWithoutClass ?? '?'));

  const env = report.environment || {};
  lines.push('');
  lines.push('Environment:');
  lines.push('  DEMO_MODE:       ' + env.demoMode);
  lines.push('  Sheet ID set:    ' + env.sheetIdSet);
  lines.push('  Drive folder:    ' + env.driveFolderSet);
  lines.push('  Anthropic key:   ' + env.anthropicKeySet);

  if (report.warnings?.length) {
    lines.push('');
    lines.push('Warnings:');
    for (const w of report.warnings) lines.push('  ⚠  ' + w);
  }

  lines.push('');
  lines.push('Result: ' + (report.ready ? 'READY' : 'NOT READY'));

  return lines.join('\n');
}

// ── File save ────────────────────────────────────────────────────────────────

/**
 * Save a preflight report to ops/live-preflight-<date>.json.
 * Creates ops/ if it doesn't exist.
 *
 * @param {object} report
 * @param {string} repoRoot
 * @returns {string}  Path of saved file (relative to repoRoot).
 */
export function savePreflightReport(report, repoRoot) {
  const opsDir = join(repoRoot, 'ops');
  if (!existsSync(opsDir)) mkdirSync(opsDir);
  const date = (report.timestamp || new Date().toISOString()).slice(0, 10);
  const relPath = join('ops', 'live-preflight-' + date + '.json');
  const absPath = join(repoRoot, relPath);
  writeFileSync(absPath, JSON.stringify(report, null, 2) + '\n');
  return relPath;
}
