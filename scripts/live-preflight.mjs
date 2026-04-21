#!/usr/bin/env node
/**
 * live-preflight.mjs — run preflight() against the live Apps Script project.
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
 *   node scripts/live-preflight.mjs           # print report to stdout
 *   node scripts/live-preflight.mjs --save    # also save to ops/live-preflight-<date>.json
 *
 * npm shortcut:
 *   npm run live:preflight
 *   npm run live:preflight -- --save
 */

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadClaspJson,
  loadClasprc,
  getValidToken,
  ensureTokenScopes,
  callScriptFunction,
  formatPreflightReport,
  savePreflightReport,
  LiveOpsError,
} from './live-ops-lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SAVE = process.argv.includes('--save');

async function main() {
  // Load prerequisites
  const claspJson = loadClaspJson(ROOT);
  const rc = loadClasprc(ROOT);
  const token = await getValidToken(rc);
  await ensureTokenScopes(
    token,
    ['https://www.googleapis.com/auth/spreadsheets'],
    'live:preflight'
  );

  console.log('Running preflight() on script:', claspJson.scriptId);

  const report = await callScriptFunction(claspJson.scriptId, 'preflight', token);

  if (!report || typeof report !== 'object') {
    console.error('ERROR: preflight() returned unexpected data:', report);
    console.error('Check the Apps Script execution log for details.');
    process.exit(1);
  }

  console.log(formatPreflightReport(report));

  if (SAVE) {
    const saved = savePreflightReport(report, ROOT);
    console.log('Saved to:', saved);
  }

  process.exit(report.ready ? 0 : 1);
}

main().catch((err) => {
  if (err instanceof LiveOpsError) {
    console.error('\nERROR:', err.message, '\n');
  } else {
    console.error('\nUnexpected error:', err);
  }
  process.exit(2);
});
