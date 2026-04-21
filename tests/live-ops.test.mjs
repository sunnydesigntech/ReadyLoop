/**
 * live-ops.test.mjs — unit tests for scripts/live-ops-lib.mjs
 *
 * Tests the parts that don't require a live network call:
 *   1. Token management — getValidToken (expired, valid, refresh failure)
 *   2. API response interpretation — interpretApiResponse (each error code)
 *   3. Report formatting — formatPreflightReport (all report shapes)
 *   4. savePreflightReport — file path + content
 *   5. Prerequisite checks — loadClaspJson, loadClasprc (missing files)
 *   6. Error messaging — LiveOpsError instances carry correct message text
 */

import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  LiveOpsError,
  loadClaspJson,
  loadClasprc,
  getValidToken,
  getTokenScopes,
  ensureTokenScopes,
  interpretApiResponse,
  formatPreflightReport,
  savePreflightReport,
} from '../scripts/live-ops-lib.mjs';

// ── Fixtures ─────────────────────────────────────────────────────────────────

const FUTURE = Date.now() + 3_600_000;   // 1 hour from now
const PAST   = Date.now() - 3_600_000;   // 1 hour ago

// Clasp v3 credential format (tokens.default with embedded client_id/secret)
function makeRc(expiryDate, accessToken = 'access-tok') {
  return {
    tokens: {
      default: {
        access_token: accessToken,
        refresh_token: 'refresh-tok',
        client_id: 'client-id',
        client_secret: 'client-secret',
        expiry_date: expiryDate,
      },
    },
  };
}

// Clasp v2 credential format (kept for backward-compat tests)
function makeRcV2(expiryDate, accessToken = 'access-tok') {
  return {
    token: {
      access_token: accessToken,
      refresh_token: 'refresh-tok',
      expiry_date: expiryDate,
    },
    oauth2ClientSettings: {
      clientId: 'client-id',
      clientSecret: 'client-secret',
    },
  };
}

function healthyReport() {
  return {
    timestamp: '2026-04-21T10:00:00.000Z',
    ready: true,
    scriptProperties: {
      SHEET_ID_JOBS:      { present: true,  required: true },
      DRIVE_FOLDER_ID:    { present: true,  required: true },
      DEMO_MODE:          { present: true,  required: true },
      ANTHROPIC_API_KEY:  { present: false, required: false },
    },
    sheets: {
      Jobs:  { present: true,  headers: { allPresent: true,  missing: [] } },
      Audit: { present: true,  headers: { allPresent: true,  missing: [] } },
      Users: { present: true,  headers: { allPresent: true,  missing: [] } },
    },
    provisioning: {
      admins: 1, activeTechnicians: 1, activeTeachers: 1,
      studentsWithoutYear: 0, studentsWithoutClass: 0,
    },
    environment: {
      demoMode: false, sheetIdSet: true, driveFolderSet: true, anthropicKeySet: false,
    },
    warnings: [
      'Optional property not set: ANTHROPIC_API_KEY (AI falls back to pre-authored responses — still usable)',
    ],
  };
}

// ── Temp directory helper ─────────────────────────────────────────────────────

let tmpRoot;
function makeTmp() {
  tmpRoot = join(tmpdir(), 'live-ops-test-' + Date.now());
  mkdirSync(tmpRoot, { recursive: true });
  return tmpRoot;
}
function cleanTmp() {
  if (tmpRoot && existsSync(tmpRoot)) rmSync(tmpRoot, { recursive: true, force: true });
}

// ══════════════════════════════════════════════════════════════════════════════
// Tests
// ══════════════════════════════════════════════════════════════════════════════

export default {

  // ── loadClaspJson ───────────────────────────────────────────────────────────

  'loadClaspJson: throws LiveOpsError when .clasp.json is absent'() {
    const dir = makeTmp();
    try {
      assert.throws(
        () => loadClaspJson(dir),
        (e) => e instanceof LiveOpsError && e.message.includes('.clasp.json not found'),
      );
    } finally { cleanTmp(); }
  },

  'loadClaspJson: throws LiveOpsError when scriptId is missing'() {
    const dir = makeTmp();
    try {
      writeFileSync(join(dir, '.clasp.json'), JSON.stringify({ rootDir: './appsscript' }));
      assert.throws(
        () => loadClaspJson(dir),
        (e) => e instanceof LiveOpsError && e.message.includes('no scriptId'),
      );
    } finally { cleanTmp(); }
  },

  'loadClaspJson: returns parsed object when file is valid'() {
    const dir = makeTmp();
    try {
      writeFileSync(join(dir, '.clasp.json'), JSON.stringify({ scriptId: 'abc123', rootDir: './appsscript' }));
      const result = loadClaspJson(dir);
      assert.equal(result.scriptId, 'abc123');
    } finally { cleanTmp(); }
  },

  // ── loadClasprc ─────────────────────────────────────────────────────────────

  'loadClasprc: throws LiveOpsError when neither local nor global clasprc exists'() {
    const dir = makeTmp();
    try {
      // Pass explicit nonexistent paths so the real ~/.clasprc.json doesn't interfere
      assert.throws(
        () => loadClasprc(dir, [join(dir, 'no-local.json'), join(dir, 'no-global.json')]),
        (e) => e instanceof LiveOpsError && e.message.includes('Not logged in'),
      );
    } finally { cleanTmp(); }
  },

  'loadClasprc: prefers local .clasprc.json over global'() {
    const dir = makeTmp();
    try {
      // Write a local one with a distinguishing value; pass both paths explicitly
      const localPath = join(dir, '.clasprc.json');
      const globalPath = join(dir, 'global.clasprc.json');
      writeFileSync(localPath, JSON.stringify({ token: { access_token: 'local' } }));
      writeFileSync(globalPath, JSON.stringify({ token: { access_token: 'global' } }));
      const rc = loadClasprc(dir, [localPath, globalPath]);
      assert.equal(rc.token.access_token, 'local');
    } finally { cleanTmp(); }
  },

  // ── getValidToken ───────────────────────────────────────────────────────────

  async 'getValidToken: returns existing token if not expired'() {
    const rc = makeRc(FUTURE, 'still-valid');
    const token = await getValidToken(rc);
    assert.equal(token, 'still-valid');
  },

  async 'getValidToken: refreshes token when expired'() {
    const rc = makeRc(PAST);
    const fakePost = async () => ({
      status: 200,
      body: { access_token: 'new-token' },
    });
    const token = await getValidToken(rc, fakePost);
    assert.equal(token, 'new-token');
  },

  async 'getValidToken: throws LiveOpsError when refresh fails (non-200)'() {
    const rc = makeRc(PAST);
    const fakePost = async () => ({
      status: 401,
      body: { error: 'invalid_grant' },
    });
    await assert.rejects(
      () => getValidToken(rc, fakePost),
      (e) => e instanceof LiveOpsError && e.message.includes('Token refresh failed'),
    );
  },

  async 'getValidToken: refreshes when token has no expiry_date (treats as expired)'() {
    const rc = makeRc(null);
    const fakePost = async () => ({ status: 200, body: { access_token: 'refreshed' } });
    const token = await getValidToken(rc, fakePost);
    assert.equal(token, 'refreshed');
  },

  async 'getValidToken: also works with clasp v2 format (token + oauth2ClientSettings)'() {
    const rc = makeRcV2(FUTURE, 'v2-token');
    const token = await getValidToken(rc);
    assert.equal(token, 'v2-token');
  },

  async 'getValidToken: throws LiveOpsError when rc has no token data'() {
    await assert.rejects(
      () => getValidToken({ something: 'else' }),
      (e) => e instanceof LiveOpsError && e.message.includes('Credentials file has no token data'),
    );
  },

  async 'getTokenScopes: returns scope list from tokeninfo response'() {
    const scopes = await getTokenScopes('abc123', async () => ({
      status: 200,
      body: { scope: 'scope.one scope.two' },
    }));
    assert.deepEqual(scopes, ['scope.one', 'scope.two']);
  },

  async 'ensureTokenScopes: throws precise re-login guidance when a required scope is missing'() {
    await assert.rejects(
      () => ensureTokenScopes(
        'abc123',
        ['scope.one', 'scope.missing'],
        'live:preflight',
        async () => ({ status: 200, body: { scope: 'scope.one scope.two' } })
      ),
      (e) => e instanceof LiveOpsError &&
             e.message.includes('missing required scopes') &&
             e.message.includes('scope.missing') &&
             e.message.includes('npx clasp login --scopes'),
    );
  },

  // ── interpretApiResponse ────────────────────────────────────────────────────

  'interpretApiResponse: returns result on success (200, no error)'() {
    const res = {
      status: 200,
      body: { response: { result: { ready: true } } },
    };
    const result = interpretApiResponse(res);
    assert.deepEqual(result, { ready: true });
  },

  'interpretApiResponse: throws LiveOpsError on 401'() {
    assert.throws(
      () => interpretApiResponse({ status: 401, body: {} }),
      (e) => e instanceof LiveOpsError && e.message.includes('Authentication failed'),
    );
  },

  'interpretApiResponse: throws LiveOpsError on 403 with generic permission guidance'() {
    assert.throws(
      () => interpretApiResponse({ status: 403, body: {} }),
      (e) => e instanceof LiveOpsError &&
             e.message.includes('Execution API rejected the call') &&
             e.message.includes('missing a required scope'),
    );
  },

  'interpretApiResponse: throws LiveOpsError with script error message'() {
    const res = {
      status: 200,
      body: { error: { code: 500, details: [{ errorMessage: 'Something went wrong in the script' }] } },
    };
    assert.throws(
      () => interpretApiResponse(res),
      (e) => e instanceof LiveOpsError && e.message.includes('Something went wrong'),
    );
  },

  'interpretApiResponse: throws LiveOpsError on 404 with actionable message'() {
    const res = {
      status: 200,
      body: { error: { code: 404, message: 'Script not found', details: [] } },
    };
    assert.throws(
      () => interpretApiResponse(res),
      (e) => e instanceof LiveOpsError && e.message.includes('API executable'),
    );
  },

  'interpretApiResponse: returns null when response has no result'() {
    const res = { status: 200, body: { response: {} } };
    const result = interpretApiResponse(res);
    assert.equal(result, null);
  },

  // ── formatPreflightReport ───────────────────────────────────────────────────

  'formatPreflightReport: includes READY for healthy config'() {
    const output = formatPreflightReport(healthyReport());
    assert.ok(output.includes('Ready     : YES ✓'));
    assert.ok(output.includes('Result: READY'));
  },

  'formatPreflightReport: marks required missing prop with ✗'() {
    const r = healthyReport();
    r.ready = false;
    r.scriptProperties.SHEET_ID_JOBS.present = false;
    const output = formatPreflightReport(r);
    assert.ok(output.includes('✗ SHEET_ID_JOBS: MISSING'));
  },

  'formatPreflightReport: marks optional missing prop with ~ not ✗'() {
    const output = formatPreflightReport(healthyReport());
    // ANTHROPIC_API_KEY is optional + absent
    assert.ok(output.includes('~ ANTHROPIC_API_KEY: MISSING (optional)'));
    // It should NOT have ✗ for it
    assert.ok(!output.includes('✗ ANTHROPIC_API_KEY'));
  },

  'formatPreflightReport: marks absent sheet with ✗'() {
    const r = healthyReport();
    r.sheets.Jobs = { present: false, headers: { allPresent: false, missing: [] } };
    const output = formatPreflightReport(r);
    assert.ok(output.includes('✗ Jobs: MISSING'));
  },

  'formatPreflightReport: marks sheet with missing headers with ~'() {
    const r = healthyReport();
    r.sheets.Jobs.headers.allPresent = false;
    r.sheets.Jobs.headers.missing = ['brief', 'teacher_email'];
    const output = formatPreflightReport(r);
    assert.ok(output.includes('~ Jobs: present, missing headers: brief, teacher_email'));
  },

  'formatPreflightReport: shows provisioning counts'() {
    const output = formatPreflightReport(healthyReport());
    assert.ok(output.includes('Admins (active):        1'));
    assert.ok(output.includes('Technicians (active):   1'));
    assert.ok(output.includes('Students missing year:  0'));
  },

  'formatPreflightReport: shows warnings section when warnings present'() {
    const r = healthyReport();
    r.warnings = ['Some warning message'];
    const output = formatPreflightReport(r);
    assert.ok(output.includes('Warnings:'));
    assert.ok(output.includes('Some warning message'));
  },

  'formatPreflightReport: shows NOT READY when ready:false'() {
    const r = healthyReport();
    r.ready = false;
    const output = formatPreflightReport(r);
    assert.ok(output.includes('Ready     : NO ✗'));
    assert.ok(output.includes('Result: NOT READY'));
  },

  'formatPreflightReport: handles empty/missing sections without crashing'() {
    // Minimal report with missing keys
    const r = { ready: false, warnings: [] };
    assert.doesNotThrow(() => formatPreflightReport(r));
  },

  'formatPreflightReport: shows DEMO_MODE in environment section'() {
    const r = healthyReport();
    r.environment.demoMode = true;
    const output = formatPreflightReport(r);
    assert.ok(output.includes('DEMO_MODE:       true'));
  },

  // ── savePreflightReport ─────────────────────────────────────────────────────

  'savePreflightReport: creates ops/ dir and writes JSON file'() {
    const dir = makeTmp();
    try {
      const report = healthyReport();
      const relPath = savePreflightReport(report, dir);
      assert.ok(relPath.startsWith('ops/'));
      assert.ok(relPath.endsWith('.json'));
      const written = JSON.parse(readFileSync(join(dir, relPath), 'utf8'));
      assert.equal(written.ready, true);
      assert.equal(written.timestamp, report.timestamp);
    } finally { cleanTmp(); }
  },

  'savePreflightReport: file name contains the date from report.timestamp'() {
    const dir = makeTmp();
    try {
      const report = healthyReport();  // timestamp = '2026-04-21T10:00:00.000Z'
      const relPath = savePreflightReport(report, dir);
      assert.ok(relPath.includes('2026-04-21'), 'Expected date in filename: ' + relPath);
    } finally { cleanTmp(); }
  },

  'savePreflightReport: is idempotent — overwrites existing file'() {
    const dir = makeTmp();
    try {
      const report = healthyReport();
      savePreflightReport(report, dir);
      report.ready = false;
      const relPath = savePreflightReport(report, dir);
      const written = JSON.parse(readFileSync(join(dir, relPath), 'utf8'));
      assert.equal(written.ready, false);
    } finally { cleanTmp(); }
  },

  // ── LiveOpsError ─────────────────────────────────────────────────────────────

  'LiveOpsError: name is LiveOpsError (distinguishable from generic Error)'() {
    const e = new LiveOpsError('something went wrong');
    assert.equal(e.name, 'LiveOpsError');
    assert.ok(e instanceof Error);
    assert.ok(e instanceof LiveOpsError);
  },

};
