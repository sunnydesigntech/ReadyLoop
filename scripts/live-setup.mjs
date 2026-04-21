#!/usr/bin/env node
/**
 * live-setup.mjs — run setup() against the live Apps Script project.
 *
 * Creates or migrates Jobs (23 cols), Audit, and Users sheets with correct
 * column headers.  Idempotent — safe to run at any time.
 *
 * Uses the Apps Script Execution API directly — no extra npm packages needed.
 *
 * Prerequisites (one-time):
 *   1. npx clasp login          (stores credentials in ~/.clasprc.json)
 *   2. Enable Google Apps Script API:
 *      https://script.google.com/home/usersettings  → turn on "Google Apps Script API"
 *   3. Create an API executable deployment:
 *      Apps Script editor → Deploy → New deployment → type: API executable → Deploy
 *
 * Usage:
 *   node scripts/live-setup.mjs
 *
 * npm shortcut:
 *   npm run live:setup
 */

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadClaspJson,
  loadClasprc,
  getValidToken,
  ensureTokenScopes,
  callScriptFunction,
  LiveOpsError,
} from './live-ops-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  const claspJson = loadClaspJson(ROOT);
  const rc = loadClasprc(ROOT);
  const token = await getValidToken(rc);
  await ensureTokenScopes(
    token,
    ['https://www.googleapis.com/auth/spreadsheets'],
    'live:setup'
  );

  console.log('Running setup() on script:', claspJson.scriptId);

  await callScriptFunction(claspJson.scriptId, 'setup', token);

  console.log('setup() complete.');
  console.log('Next: run live preflight to verify the configuration:');
  console.log('  npm run live:preflight');
}

main().catch((err) => {
  if (err instanceof LiveOpsError) {
    console.error('\nERROR:', err.message, '\n');
  } else {
    console.error('\nUnexpected error:', err);
  }
  process.exit(2);
});
